/**
 * Starts, runs and cleans up the cinematic 3D background.
 *
 * Loaded only through a dynamic import after the page has finished loading
 * (see src/components/scene/CinematicBackdrop.tsx).
 *
 * ONE LOOP: the scene does not run its own requestAnimationFrame loop. It
 * hooks into the frame loop that `motion` (already used by the whole site)
 * runs, so there is a single place where animation is scheduled.
 *
 * It looks after: the renderer and glow/colour-grade pipeline, scroll and
 * pointer input, re-measuring the page when it changes size, pausing when the
 * tab is hidden, stepping the quality down if the device cannot keep up, and
 * releasing every GPU resource and event listener when it stops.
 */

import { cancelFrame, frame } from "motion/react";
import {
  HalfFloatType,
  NeutralToneMapping,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { measureAvatar, measureBands } from "@/lib/scene/bands";
import type { SceneQuality } from "@/lib/scene/quality";
import { GRADE_SHADER } from "@/lib/scene/shaders";
import { createWorld, VISIBLE_HEIGHT } from "@/lib/scene/world";

export type SceneHooks = {
  /** Called once, after the first 3D frames have been drawn. */
  onReady(): void;
  /** Called when the 3D background cannot (or can no longer) run. The page keeps working without it. */
  onFail(reason: string): void;
};

export type SceneHandle = { dispose(): void };

/** Numbers the browser tests read (development builds only). */
export type SceneDebug = {
  stats(): Record<string, number | string | boolean>;
  /** Runs the scene forward by this many seconds of animation, drawing every step. */
  advance(seconds: number): void;
  /** Average real cost of one frame in ms (waits for the graphics card to finish each frame). */
  benchmark(frames?: number): number;
  /** Turns one layer of the scene on or off, to measure what it costs. */
  toggle(layer: "bursts" | "particles" | "beams" | "shapes", on: boolean): void;
  /** Reads the colour (red, green, blue, alpha) of the drawn picture at some screen positions (CSS pixels). */
  probe(points: Array<[number, number]>): number[][];
  /** Steps the quality down one level, like the performance watchdog does. */
  lower(): void;
  /** Changes the render resolution (device pixel ratio). */
  setDpr(value: number): void;
  shapes(): ReturnType<ReturnType<typeof createWorld>["screenPositions"]>;
};

const BLOOM_STRENGTH = 0.5;
/** Average frame time (ms) above which the scene steps down a quality level. */
const STEP_DOWN_MS = 30;
/**
 * Average frame time above which, if the lowest level still cannot keep up,
 * the 3D background switches itself off. (The animation loop never reports a
 * frame longer than 40 ms, so this means "nearly every frame is that slow".)
 */
const GIVE_UP_MS = 38;

/** Graphics drawn by the processor instead of a graphics chip: far too slow for a live 3D scene. */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|microsoft basic render|apple software/i;

function isSoftwareRendered(renderer: WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    // Firefox and Safari tell the truth here. Chrome hides it behind a generic name, so only then ask the
    // debug extension (which Firefox is retiring, so never call it when it is not needed).
    let name = String(gl.getParameter(gl.RENDERER));
    if (/^(webkit webgl|mozilla|)$/i.test(name.trim())) {
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    }
    return SOFTWARE_RENDERER.test(name);
  } catch {
    return false;
  }
}

export function startScene(
  host: HTMLElement,
  initial: SceneQuality,
  hooks: SceneHooks,
): SceneHandle | null {
  const quality = { ...initial };
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      antialias: !quality.grade, // with the glow pipeline, anti-aliasing is done inside it
      alpha: false,
      stencil: false,
      powerPreference: "high-performance",
      // Ask the browser to refuse a slow, software-drawn context instead of freezing the page with it.
      failIfMajorPerformanceCaveat: true,
    });
  } catch {
    hooks.onFail("WebGL is not available on this device (or only in slow software mode)");
    return null;
  }
  if (isSoftwareRendered(renderer)) {
    renderer.dispose();
    hooks.onFail("the graphics are drawn by software, which is too slow for the 3D background");
    return null;
  }

  let disposed = false;
  let dpr = Math.min(window.devicePixelRatio || 1, quality.maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.info.autoReset = false; // count draw calls over the whole frame (every pass), not just the last pass
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const canvas = renderer.domElement;
  canvas.className = "block size-full";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const world = createWorld(renderer, quality);
  world.setPixelRatio(dpr);
  world.setParticleShare(1);

  // ---- post-processing: render -> glow -> colour grade -> output
  let composer: EffectComposer | null = null;
  let bloom: UnrealBloomPass | null = null;
  if (quality.grade) {
    const target = new WebGLRenderTarget(2, 2, {
      type: HalfFloatType,
      samples: 2,
    });
    composer = new EffectComposer(renderer, target);
    composer.setPixelRatio(dpr);
    composer.addPass(new RenderPass(world.scene, world.camera));
    if (quality.bloom) {
      bloom = new UnrealBloomPass(new Vector2(256, 256), BLOOM_STRENGTH, 0.7, 0.82);
      // A glow is soft by nature, so it is worked out at half the size of the picture (a quarter of
      // the pixels): visually the same, and it saves a good part of the frame time.
      const fullSize = bloom.setSize.bind(bloom);
      bloom.setSize = (w: number, h: number) => fullSize(Math.round(w / 2), Math.round(h / 2));
      composer.addPass(bloom);
    }
    composer.addPass(new ShaderPass(GRADE_SHADER));
    composer.addPass(new OutputPass());
  }

  // ---- measuring
  let width = 0;
  let height = 0;
  const measure = () => {
    if (disposed) return;
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    composer?.setSize(width, height);
    world.layout({
      width,
      height,
      ppu: height / VISIBLE_HEIGHT,
      bands: measureBands(),
      avatar: measureAvatar(),
    });
  };
  let measureQueued = 0;
  const queueMeasure = () => {
    if (measureQueued || disposed) return;
    measureQueued = requestAnimationFrame(() => {
      measureQueued = 0;
      measure();
    });
  };
  const hostObserver = new ResizeObserver(queueMeasure);
  hostObserver.observe(host);
  // the page itself changes height as pictures and fonts load
  const pageObserver = new ResizeObserver(queueMeasure);
  pageObserver.observe(document.body);
  window.addEventListener("load", queueMeasure);
  void document.fonts?.ready.then(queueMeasure);
  measure();

  // ---- input: scroll is read directly, the pointer and hover are listened for
  let scrollY = window.scrollY;
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let hoverTarget = 0;
  let hover = 0;
  // the pointer in client pixels (null when there is no mouse over the page), used to find the shape under it
  let pointerClient: { x: number; y: number } | null = null;
  let hoveredShape = -1;
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointerTargetX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerTargetY = (event.clientY / window.innerHeight) * 2 - 1;
    pointerClient = { x: event.clientX, y: event.clientY };
  };
  const onPointerLeave = () => {
    pointerTargetX = 0;
    pointerTargetY = 0;
    hoverTarget = 0;
    pointerClient = null;
  };
  /**
   * Screen position inside the 3D layer, as -1..1 in both directions. The layer is fixed
   * to the top-left corner of the window, so the measured size is all that is needed
   * (asking the browser for the layer's box on every frame would be wasteful).
   */
  const toNdc = (clientX: number, clientY: number): [number, number] => [
    (clientX / width) * 2 - 1,
    -((clientY / height) * 2 - 1),
  ];
  // A click (or tap) anywhere sends a ring of sparkle through the stars, and lights up a
  // shape if one was clicked. Buttons, links and form fields are left alone, and so is
  // selecting text.
  const onClick = (event: MouseEvent) => {
    if (disposed || !width) return;
    const target = event.target as Element | null;
    if (target?.closest?.("a, button, input, textarea, select, summary, label, [role='button'], [data-no-sparkle]")) return;
    if (window.getSelection()?.toString()) return;
    const [x, y] = toNdc(event.clientX, event.clientY);
    const hit = world.pick(x, y);
    if (hit >= 0) world.trigger(hit, time);
    else world.addWave(x, y, time);
  };
  // anything marked data-scene-hover makes the lighting respond a little
  const onPointerOver = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    hoverTarget = (event.target as Element | null)?.closest?.("[data-scene-hover]") ? 1 : 0;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("click", onClick);
  document.addEventListener("pointerover", onPointerOver, { passive: true });
  document.documentElement.addEventListener("mouseleave", onPointerLeave);
  window.addEventListener("blur", onPointerLeave);

  // ---- quality watchdog: if the device cannot keep up, do less (never stutter)
  let averageMs = 16;
  let sampled = 0;
  let level = 0;
  const stepDown = (slowestAverage: number) => {
    if (level >= 2 && slowestAverage < GIVE_UP_MS) return; // slow, but still usable at the lowest level
    level += 1;
    if (level === 1) {
      if (bloom && composer) {
        composer.removePass(bloom);
        bloom.dispose();
        bloom = null;
      }
      dpr = Math.min(dpr, 1);
    } else if (level === 2) {
      world.setParticleShare(0.4);
      dpr = Math.min(dpr, 0.85);
    } else {
      console.info("[scene] this device is too slow for the 3D background, using the plain background instead");
      stop();
      hooks.onFail("The device is too slow for the 3D background");
      return;
    }
    applyPixelRatio();
    console.info(`[scene] slow frames detected, 3D quality lowered to level ${level}`);
  };
  function applyPixelRatio() {
    renderer.setPixelRatio(dpr);
    composer?.setPixelRatio(dpr);
    world.setPixelRatio(dpr);
    measure();
  }

  // ---- the frame loop (shared with motion)
  let time = 0;
  let frames = 0;
  let running = false;
  let ready = false;
  const tick = (data: { delta: number }) => {
    if (disposed || !width) return;
    const dt = Math.min(Math.max(data.delta / 1000, 0), 0.05);
    time += dt;
    frames += 1;

    scrollY += (window.scrollY - scrollY) * (1 - Math.exp(-12 * dt));
    pointerX += (pointerTargetX - pointerX) * (1 - Math.exp(-5 * dt));
    pointerY += (pointerTargetY - pointerY) * (1 - Math.exp(-5 * dt));
    hover += (hoverTarget - hover) * (1 - Math.exp(-6 * dt));
    const introLinear = Math.min(time / 1.6, 1);
    const intro = 1 - Math.pow(1 - introLinear, 3);

    // While the engine stage is pinned it covers the whole screen, so nothing of this background can be seen: do not
    // draw it (the smoothing above keeps running, so it is in step when the stage lets go). Exception: the first few
    // frames (the scene's first draw uploads everything to the graphics card) are drawn right away: the scene starts only
    // after the engine is live, so that first draw never lands on the engine's setup or on the moment the stage lets go.
    if (document.documentElement.dataset.engineStage === "pinned" && ready) return;

    // the shape under the mouse gets a gentle glow, and the pointer turns into a hand over it
    // (checked every third frame: plenty for a hover, and cheaper)
    if (frames % 3 === 0) {
      const under = pointerClient ? world.pick(...toNdc(pointerClient.x, pointerClient.y)) : -1;
      if (under !== hoveredShape) {
        hoveredShape = under;
        world.setHover(under);
        document.body.style.cursor = under >= 0 ? "pointer" : "";
      }
    }

    renderer.info.reset();
    world.update({ time, dt, scrollY, pointerX, pointerY, hover, intro });
    if (bloom) bloom.strength = BLOOM_STRENGTH * world.glow;
    if (composer) composer.render(dt);
    else renderer.render(world.scene, world.camera);

    if (!ready && frames >= 3) {
      ready = true;
      performance.mark("scene-ready");
      hooks.onReady();
    }
    // Only judge frames the visitor can actually see: a tab or window that is in the
    // background is throttled by the browser, which says nothing about the device.
    if (time > 3.5 && document.hasFocus() && !document.hidden) {
      averageMs = averageMs * 0.96 + dt * 1000 * 0.04;
      sampled += 1;
      if (sampled >= 150 && averageMs > STEP_DOWN_MS) {
        const measured = averageMs;
        sampled = 0;
        averageMs = 16;
        stepDown(measured);
      }
    }
  };
  const start = () => {
    if (running || disposed) return;
    running = true;
    frame.update(tick, true);
  };
  const stop = () => {
    running = false;
    cancelFrame(tick);
  };
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVisibility);

  const onContextLost = (event: Event) => {
    event.preventDefault();
    stop();
    hooks.onFail("The graphics context was lost");
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  // Compile the shaders without freezing the page (in parallel where the browser can), then begin.
  // The timer is only a safety net: the scene never waits more than 2.5 s for this.
  const begin = () => {
    window.clearTimeout(compileGuard);
    start();
  };
  const compileGuard = window.setTimeout(begin, 2500);
  if (renderer.extensions.has("KHR_parallel_shader_compile")) {
    renderer.compileAsync(world.scene, world.camera).then(begin, begin);
  } else {
    // Firefox and some others cannot compile in parallel: just start, the first frames compile as they draw.
    begin();
  }

  if (process.env.NODE_ENV !== "production") {
    (window as unknown as { __scene?: SceneDebug }).__scene = {
      benchmark: (frames = 30) => {
        const gl = renderer.getContext();
        const pixel = new Uint8Array(4);
        const start = performance.now();
        for (let i = 0; i < frames; i++) {
          tick({ delta: 1000 / 60 });
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); // waits for the GPU
        }
        return Math.round(((performance.now() - start) / frames) * 100) / 100;
      },
      probe: (points) => {
        tick({ delta: 1000 / 60 });
        renderer.setRenderTarget(null); // read what is on the screen, not an off-screen buffer
        const gl = renderer.getContext();
        const scale = canvas.width / width;
        return points.map(([x, y]) => {
          const pixel = new Uint8Array(4);
          gl.readPixels(Math.round(x * scale), Math.round(canvas.height - y * scale), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          return Array.from(pixel);
        });
      },
      lower: () => stepDown(99),
      toggle: (layer, on) => world.debugToggle(layer, on),
      setDpr: (value) => {
        dpr = value;
        applyPixelRatio();
      },
      shapes: () => world.screenPositions(),
      advance: (seconds) => {
        for (let i = 0; i < Math.round(seconds * 60); i++) tick({ delta: 1000 / 60 });
      },
      stats: () => ({
        tier: quality.tier,
        level,
        bloom: Boolean(bloom),
        pixelRatio: dpr,
        frames,
        hoveredShape,
        pointerX: Math.round(pointerX * 100) / 100,
        pointerY: Math.round(pointerY * 100) / 100,
        hover: Math.round(hover * 100) / 100,
        averageFrameMs: Math.round(averageMs * 10) / 10,
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        ...world.stats(),
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
      }),
    };
  }

  function teardown() {
    if (disposed) return;
    disposed = true;
    stop();
    cancelAnimationFrame(measureQueued);
    hostObserver.disconnect();
    pageObserver.disconnect();
    window.removeEventListener("load", queueMeasure);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("click", onClick);
    document.body.style.cursor = "";
    document.removeEventListener("pointerover", onPointerOver);
    document.documentElement.removeEventListener("mouseleave", onPointerLeave);
    window.removeEventListener("blur", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    world.dispose();
    composer?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    delete (window as unknown as { __scene?: SceneDebug }).__scene;
  }

  return { dispose: teardown };
}
