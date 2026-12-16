/**
 * Starts, runs and cleans up the engine experience: a plain three.js rebuild of Afnan Aerospace Titanium.
 *
 * Loaded only through a dynamic import, and only when the section is about to appear (see
 * src/components/aerospace/EngineStory.tsx). It looks after the renderer, the time-sliced build of the engine, the
 * frame loop (which stops when the stage is off screen or the tab is hidden), resizing, the original's pixel-ratio
 * step-down, graceful failure, measurements for the test view, and releasing every GPU resource and listener.
 *
 * It does not import React, GSAP, React Three Fiber or drei.
 */

import * as THREE from "three";
import { buildEngine, buildStats, QUALITY, yieldToMain, type EngineBuild } from "./engine/build";
import { MaterialLibrary } from "./engine/materials";
import { Atmosphere, Showcase, Showpiece } from "./scene/finale";
import { Controls } from "./scene/controls";
import type { FrameCtx, SceneModule } from "./scene/context";
import { Director } from "./scene/director";
import { EngineView } from "./scene/engine-view";
import { Rig } from "./scene/rig";
import { Studio } from "./scene/studio";
import { Frames, GridFloor, Guides, Network, Pathways } from "./scene/technical";
import { AppStore, createAppStore, createMotion, detectTier, type Motion } from "./state";
import { EASE, Tweens } from "./tween";
import type { CamMode, HotPart, Tier } from "./types";

export interface EngineOptions {
  /** the element the canvas is placed in; the engine fills it and follows its size */
  host: HTMLElement;
  /** default: the original's own rule (touch, a short side under 600 px, or 2 cores or fewer = "low") */
  tier?: Tier;
  /** "calm" mode of the original: rotors stopped, no pointer drift, the story follows the scroll exactly */
  reducedMotion?: boolean;
  /** how much of the original's 4 second light-up to play: 1 = as the original, 0 = none (immediate) */
  opening?: number;
  /** build the engine and draw it dark, but wait for `beginOpening()` before playing the light-up (the About section starts it when the stage is really on screen) */
  holdOpening?: boolean;
  /** override the canvas pixel ratio (default 1.6 for high, 1.3 for low, like the original) */
  pixelRatio?: number;
  /** draw every part once before showing the engine, one small step at a time, so the first frame and the first appearance of each scene do not stall the page (default on) */
  warmUp?: boolean;
  onProgress?: (progress: number) => void;
  /** after the engine is built and has been drawn a few times */
  onReady?: () => void;
  /** the engine cannot run (or can no longer run); the page should show its poster instead */
  onFail?: (reason: string) => void;
  signal?: AbortSignal;
}

export interface EngineStats {
  tier: Tier;
  pixelRatio: number;
  canvas: string;
  /** renderer.info, last frame (includes the shadow pass on the high tier) */
  triangles: number;
  drawCalls: number;
  geometries: number;
  textures: number;
  shaderPrograms: number;
  /** distinct materials in the scene */
  materials: number;
  sceneObjects: number;
  /** memory held by vertex, index and instance data, MB (counted from the geometries) */
  geometryMB: number;
  /** triangles in the engine's own meshes, one pass, counted from the geometry */
  engineTriangles: number;
  fps: number;
  /** average time to run one frame's update plus render submission on the CPU, ms */
  frameCpuMs: number;
  /** average time between frames, ms */
  frameIntervalMs: number;
  buildMs: number;
  /** time from start to the first drawn frame */
  initMs: number;
  longestBuildSliceMs: number;
  buildYields: number;
  heapMB: number | null;
  network: { nodes: number; edges: number };
  /** how many times the pixel ratio was lowered by the frame-rate watchdog */
  pixelRatioSteps: number;
  running: boolean;
  /** how long each start-up phase took, ms */
  startupPhases: Record<string, number>;
}

export interface DisposeReport {
  before: { geometries: number; textures: number; programs: number };
  /** after the engine's own release (three.js keeps a few internal helper objects until its renderer is disposed) */
  after: { geometries: number; textures: number; programs: number };
  /** after `renderer.dispose()` too */
  afterRenderer: { geometries: number; textures: number; programs: number };
  listenersRemoved: number;
  /** things the modules had not released themselves and the final sweep of the scene found (0 means every module cleaned up after itself) */
  swept: { geometries: number; materials: number; textures: number; shadowMaps: number };
}

export interface EngineHandle {
  readonly app: AppStore;
  readonly motion: Motion;
  readonly canvas: HTMLCanvasElement;
  /** the story position the page wants (0 hero, 1 to 4 the scenes, 5 the closing frame); eased like the original */
  setStoryPosition(u: number, opts?: { snap?: boolean }): void;
  selectPart(part: HotPart | null): void;
  resetView(): void;
  setCamMode(mode: CamMode): void;
  zoomBy(step: number): void;
  /** stop or start the rotors */
  setPaused(paused: boolean): void;
  setPixelRatio(value: number): void;
  /** skip the light-up */
  skipOpening(): void;
  /** play the opening now (only meaningful when the engine was started with `holdOpening`); safe to call more than once: it plays once */
  beginOpening(): void;
  /** run something right after the 3D frame has been updated and just before it is drawn (markers, labels, meters) */
  onFrame(cb: (dt: number) => void): () => void;
  stats(): EngineStats;
  /** renders a few frames and waits for the graphics card to finish each: the true cost of one frame, ms */
  gpuMs(frames?: number): number;
  /** draw one frame now (used by tests that hold the story at a fixed position) */
  renderNow(): void;
  /** every mesh of the engine with its instance count and triangles */
  describe(): { name: string; part: string; instances: number; triangles: number }[];
  /** stop drawing but keep everything built (the page is being left; `resume` brings it back at once) */
  suspend(): void;
  /** carry on after `suspend`, reporting to the page that has it now */
  resume(callbacks: Pick<EngineOptions, "onFail">): void;
  dispose(): DisposeReport;
}

/** Graphics drawn by the processor instead of a graphics chip: far too slow for a live 3D scene. */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|microsoft basic render|apple software/i;

function isSoftwareRendered(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    // Firefox and Safari tell the truth here. Chrome hides it behind a generic name, so only then ask the debug extension.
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

/** A breath that lets the browser paint a frame before the next piece of start-up work (the early hidden build uses it so the page behind keeps moving). */
const nextPaint = () => new Promise<void>((resolve) => requestAnimationFrame(() => window.setTimeout(resolve, 0)));

export async function startEngine(opts: EngineOptions): Promise<EngineHandle | null> {
  const { host } = opts;
  // the engine's code has just been read in (that alone is one busy frame); give the page a frame before building anything
  if (opts.holdOpening) await nextPaint();
  const t0 = performance.now();
  const phases: Record<string, number> = {};
  let tp = t0;
  const mark = (name: string) => {
    const n = performance.now();
    phases[name] = +(n - tp).toFixed(1);
    tp = n;
  };
  const tier = opts.tier ?? detectTier();
  const reduced = !!opts.reducedMotion;
  const openingScale = reduced ? 0 : (opts.opening ?? 1);
  let pixelRatio = opts.pixelRatio ?? (tier === "high" ? 1.6 : 1.3);

  /* ---- renderer ---- */
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      // refuse a slow, software-drawn context instead of freezing the page with it
      failIfMajorPerformanceCaveat: true,
    });
  } catch {
    opts.onFail?.("WebGL is not available on this device (or only in slow software mode)");
    return null;
  }
  if (isSoftwareRendered(renderer)) {
    renderer.dispose();
    opts.onFail?.("the graphics are drawn by software, which is too slow for the engine");
    return null;
  }
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block" });
  host.appendChild(canvas);

  mark("renderer");
  if (opts.holdOpening) await nextPaint();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 140);
  camera.position.set(5, 1.5, 8);

  const app = createAppStore({ tier, reducedMotion: reduced });
  const motion = createMotion();
  const tweens = new Tweens();
  let width = Math.max(1, host.clientWidth);
  let height = Math.max(1, host.clientHeight);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;

  let disposed = false;
  let contextLost = false;
  let suspended = false;
  let warming = false;
  // who to tell if something goes wrong later (changes when a parked engine is picked up again)
  let onFailNow = opts.onFail;
  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
    onFailNow?.("the graphics context was lost");
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  /* ---- build the engine, in small slices ---- */
  const lib = new MaterialLibrary();
  const tBuild = performance.now();
  let build: EngineBuild;
  try {
    build = await buildEngine(QUALITY[tier], (p) => {
      app.set({ progress: Math.min(0.88, p * 0.88) });
      opts.onProgress?.(Math.min(0.88, p * 0.88));
    });
  } catch (err) {
    console.error("Could not build the engine.", err);
    lib.dispose();
    canvas.remove();
    renderer.dispose();
    opts.onFail?.("the engine could not be built");
    return null;
  }
  const buildMs = performance.now() - tBuild;
  mark("engine build");
  if (disposed || opts.signal?.aborted) {
    build.dispose();
    lib.dispose();
    canvas.remove();
    renderer.dispose();
    return null;
  }

  /* ---- the scene (built in steps, giving the browser a turn between them) ---- */
  const studio = new Studio(renderer, scene, tier);
  mark("studio and reflections");
  await yieldToMain();
  const engine = new EngineView(scene, build, lib);
  mark("engine meshes");
  await yieldToMain();
  const director = new Director();
  const rig = new Rig();
  const controls = new Controls(canvas, host, () => engine.hot);
  const guides = new Guides(scene);
  const frames = new Frames(scene);
  const gridFloor = new GridFloor(scene);
  const pathways = new Pathways(scene);
  const network = new Network(scene);
  mark("technical environment");
  await yieldToMain();
  const showpiece = new Showpiece(scene, build);
  const showcase = new Showcase(scene);
  const atmosphere = tier === "high" ? new Atmosphere(scene) : null;
  mark("showpiece, studies, haze");
  await yieldToMain();
  // the original's order: director, rig, studio and floor, haze, engine, then the story pieces
  const modules: SceneModule[] = [director, rig, studio, ...(atmosphere ? [atmosphere] : []), engine, guides, frames, gridFloor, pathways, network, showpiece, showcase, controls];

  const ctx: FrameCtx = { motion, app, dt: 0, rawDt: 0, time: 0, width, height, camera, tweens };
  const frameHooks = new Set<(dt: number) => void>();

  /* ---- statistics ---- */
  const cpuMs: number[] = [];
  const intervals: number[] = [];
  let firstFrameAt = 0;
  let framesDrawn = 0;

  /* ---- the loop ---- */
  let running = false;
  let inView = true;
  let raf = 0;
  let last = 0;
  let elapsed = 0;
  let ready = false;
  let lowFpsWindows = 0;
  let govFrames = 0;
  let govTime = 0;
  let declines = 0;

  const finishOpening = () => {
    motion.light = motion.reveal = motion.control = 1;
    app.set({ phase: "live", progress: 1 });
  };

  // the opening plays exactly once: at once when the engine is ready, or (holdOpening) when the page asks for it
  let openingStarted = false;
  let openingAsked = false;
  const startOpening = () => {
    if (openingStarted) return;
    openingStarted = true;
    if (openingScale > 0) {
      // the original's opening: the room lights come up, the engine appears, then the visitor has control
      app.set({ phase: "intro", progress: 1 });
      const s = openingScale;
      tweens.to(motion, { light: 1 }, { duration: 1.7 * s, ease: EASE.power2Out });
      tweens.to(motion, { reveal: 1 }, { duration: 2.6 * s, delay: 0.45 * s, ease: EASE.power3InOut });
      tweens.to(motion, { control: 1 }, { duration: 0.7 * s, delay: 3.2 * s, ease: EASE.power1Out, onComplete: finishOpening });
    } else finishOpening();
  };

  const renderFrame = (rawDt: number) => {
    const t = performance.now();
    elapsed += rawDt;
    ctx.rawDt = Math.min(rawDt, 0.25);
    ctx.dt = Math.min(rawDt, 0.05);
    ctx.time = elapsed;
    ctx.width = width;
    ctx.height = height;
    for (const m of modules) m.update(ctx);
    frameHooks.forEach((h) => h(ctx.dt));
    renderer.render(scene, camera);
    framesDrawn++;
    if (!firstFrameAt) {
      firstFrameAt = performance.now();
      mark("first frame (uploads)");
    }
    cpuMs.push(performance.now() - t);
    if (cpuMs.length > 120) cpuMs.shift();
    if (!ready && framesDrawn === 4) {
      ready = true;
      // held: the engine is drawn dark until the page calls beginOpening(); otherwise it plays straight away
      if (opts.holdOpening && openingScale > 0) {
        app.set({ phase: "intro", progress: 1 });
        if (openingAsked) startOpening();
      } else startOpening();
      opts.onReady?.();
    }
  };

  const tick = (now: number) => {
    raf = 0;
    if (!running || disposed || contextLost) return;
    const raw = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    if (last && raw > 0) {
      intervals.push(raw * 1000);
      if (intervals.length > 120) intervals.shift();
    }
    renderFrame(raw);

    // the original's PerformanceMonitor: if the frame rate stays under 50 fps, lower the pixel ratio by 0.3 (never under 1.0)
    govFrames++;
    govTime += raw;
    if (govTime >= 2.5 && ready) {
      const fps = govFrames / govTime;
      govFrames = 0;
      govTime = 0;
      if (fps < 50 && pixelRatio > 1) {
        declines++;
        pixelRatio = Math.max(1, pixelRatio - 0.3);
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height, false);
        lowFpsWindows = 0;
      } else if (fps < 20 && pixelRatio <= 1) {
        // cannot keep up even at the lowest resolution: hand over to the poster
        if (++lowFpsWindows >= 2) onFailNow?.("this device cannot keep the engine moving");
      } else lowFpsWindows = 0;
    }
    raf = requestAnimationFrame(tick);
  };

  const sync = () => {
    const should = inView && !suspended && !warming && !document.hidden && !disposed && !contextLost;
    if (should && !running) {
      running = true;
      last = 0;
      govFrames = 0;
      govTime = 0;
      raf = requestAnimationFrame(tick);
    } else if (!should && running) {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  /* ---- resize and visibility ---- */
  const resize = new ResizeObserver(() => {
    if (disposed) return;
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (!running) renderNow();
  });
  resize.observe(host);
  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
      sync();
    },
    { rootMargin: "120px 0px" },
  );
  io.observe(host);
  const onVisibility = () => sync();
  document.addEventListener("visibilitychange", onVisibility);

  function renderNow() {
    if (disposed || contextLost) return;
    renderFrame(0.0001);
  }

  const geometryMB = () => {
    const seen = new Set<THREE.BufferGeometry>();
    let bytes = 0;
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry && !seen.has(m.geometry)) {
        seen.add(m.geometry);
        for (const a of Object.values(m.geometry.attributes)) bytes += (a as THREE.BufferAttribute).array.byteLength;
        if (m.geometry.index) bytes += m.geometry.index.array.byteLength;
      }
      const inst = o as THREE.InstancedMesh;
      if (inst.isInstancedMesh) bytes += inst.instanceMatrix.array.byteLength;
    });
    return bytes / 1048576;
  };

  const countMaterials = () => {
    const set = new Set<THREE.Material>();
    let objects = 0;
    scene.traverse((o) => {
      objects++;
      const mat = (o as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => set.add(m));
      else if (mat) set.add(mat);
    });
    return { materials: set.size, objects };
  };

  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

  const handle: EngineHandle = {
    app,
    motion,
    canvas,
    setStoryPosition(u, o) {
      director.scrub.set(u);
      if (o?.snap) {
        director.scrub.snap(u);
        motion.u = motion.target = u;
      }
    },
    selectPart(part) {
      app.set({ selected: part, hover: null });
    },
    resetView() {
      app.set({ selected: null, hover: null });
      motion.orbitAzVel = 0;
      motion.orbitElVel = 0;
      const turn = Math.round(motion.yaw / (Math.PI * 2)) * Math.PI * 2;
      motion.yawVel = 0;
      motion.elevVel = 0;
      if (app.get().reducedMotion) {
        motion.orbitAz = motion.orbitEl = motion.orbitDist = 0;
        motion.yaw = turn;
        motion.elev = 0;
        return;
      }
      tweens.to(motion, { orbitAz: 0, orbitEl: 0, orbitDist: 0 }, { duration: 0.9, ease: EASE.power3InOut });
      tweens.to(motion, { yaw: turn, elev: 0 }, { duration: 0.9, ease: EASE.power3InOut });
    },
    setCamMode(mode) {
      app.set({ camMode: mode });
    },
    zoomBy(step) {
      const target = Math.min(0.45, Math.max(-0.5, motion.orbitDist + step));
      if (app.get().reducedMotion) motion.orbitDist = target;
      else tweens.to(motion, { orbitDist: target }, { duration: 0.6, ease: EASE.power2Out });
    },
    setPaused(paused) {
      app.set({ paused });
    },
    setPixelRatio(value) {
      pixelRatio = value;
      renderer.setPixelRatio(value);
      renderer.setSize(width, height, false);
    },
    skipOpening() {
      openingStarted = true;
      tweens.finishAll();
      finishOpening();
    },
    beginOpening() {
      if (openingStarted) return;
      if (!ready) {
        openingAsked = true; // the engine is not drawn yet: play as soon as it is
        return;
      }
      startOpening();
    },
    onFrame(cb) {
      frameHooks.add(cb);
      return () => void frameHooks.delete(cb);
    },
    stats() {
      const info = renderer.info;
      const { materials, objects } = countMaterials();
      const interval = avg(intervals);
      const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
      return {
        tier,
        pixelRatio,
        canvas: `${canvas.width}x${canvas.height}`,
        triangles: info.render.triangles,
        drawCalls: info.render.calls,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
        shaderPrograms: info.programs?.length ?? 0,
        materials,
        sceneObjects: objects,
        geometryMB: geometryMB(),
        engineTriangles: engine.countTriangles(),
        fps: interval ? 1000 / interval : 0,
        frameCpuMs: avg(cpuMs),
        frameIntervalMs: interval,
        buildMs,
        initMs: firstFrameAt ? firstFrameAt - t0 : 0,
        longestBuildSliceMs: buildStats.longestSliceMs,
        buildYields: buildStats.yields,
        heapMB: mem ? mem.usedJSHeapSize / 1048576 : null,
        network: network.size,
        pixelRatioSteps: declines,
        running,
        startupPhases: { ...phases },
      };
    },
    gpuMs(frames = 24) {
      const gl = renderer.getContext();
      const px = new Uint8Array(4);
      for (let i = 0; i < 3; i++) renderer.render(scene, camera);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const s = performance.now();
      for (let i = 0; i < frames; i++) {
        renderer.render(scene, camera);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      }
      return (performance.now() - s) / frames;
    },
    renderNow,
    describe: () => engine.describe(),
    suspend() {
      suspended = true;
      sync();
    },
    resume(callbacks) {
      onFailNow = callbacks.onFail;
      suspended = false;
      if (contextLost) onFailNow?.("the graphics context was lost");
      sync();
    },
    dispose() {
      const snap = () => ({ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs?.length ?? 0 });
      const before = snap();
      disposed = true;
      running = false;
      if (raf) cancelAnimationFrame(raf);
      resize.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      frameHooks.clear();
      tweens.clear();
      for (const m of modules) m.dispose();
      lib.dispose();
      build.dispose();
      // final sweep: anything still attached to the scene that no module released (a safety net, reported so a leak is visible)
      const swept = { geometries: 0, materials: 0, textures: 0, shadowMaps: 0 };
      const seenTex = new Set<THREE.Texture>();
      const sweepTexture = (t: unknown) => {
        const tex = t as THREE.Texture | null;
        if (tex && (tex as THREE.Texture).isTexture && !seenTex.has(tex)) {
          seenTex.add(tex);
          tex.dispose();
          swept.textures++;
        }
      };
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) {
          m.geometry.dispose();
          swept.geometries++;
        }
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        for (const mat of mats) {
          for (const v of Object.values(mat as unknown as Record<string, unknown>)) sweepTexture(v);
          mat.dispose();
          swept.materials++;
        }
        const light = o as THREE.Light & { shadow?: THREE.LightShadow };
        if (light.isLight && light.shadow?.map) {
          light.shadow.map.dispose();
          swept.shadowMaps++;
        }
      });
      sweepTexture(scene.environment);
      sweepTexture(scene.background);
      scene.environment = null;
      scene.background = null;
      scene.clear();
      const after = snap();
      renderer.dispose();
      const afterRenderer = snap();
      renderer.forceContextLoss();
      canvas.remove();
      return { before, after, afterRenderer, listenersRemoved: 4 + 6, swept };
    },
  };

  /**
   * three.js sends a mesh's data to the graphics card the first time it is drawn, and prepares a shader the first time a
   * material is used. Done all at once, that is a long freeze, worst in browsers that cannot prepare shaders in the
   * background (Firefox). So, with the picture still hidden behind the poster: prepare each mesh's shader on its own,
   * then draw the meshes a few at a time, giving the browser a turn between steps. Every flag is put back as it was.
   */
  const warmUp = async () => {
    const pieces: THREE.Object3D[] = [...engine.moduleGroupList(), ...scene.children.filter((c) => !(c as THREE.Light).isLight && c !== engine.root)];
    const flags = new Map<THREE.Object3D, boolean>();
    const culled = new Map<THREE.Object3D, boolean>();
    for (const p of pieces) flags.set(p, p.visible);
    const everything: THREE.Object3D[] = [];
    scene.traverse((o) => everything.push(o));
    for (const o of everything) culled.set(o, o.frustumCulled);
    camera.updateMatrixWorld();
    for (const o of everything) o.frustumCulled = false;
    for (const p of pieces) p.visible = false;
    const saveShadows = renderer.shadowMap.autoUpdate;
    // an early build that nobody can see yet: draw into a tiny buffer, so the graphics card spends its time compiling
    // and uploading, not filling millions of pixels with anti-aliasing. The full size comes back before anything is shown.
    const hiddenBuild = !!opts.holdOpening;
    if (hiddenBuild) {
      renderer.setPixelRatio(0.1);
      renderer.setSize(width, height, false);
    }

    const stopped = () => disposed || !!opts.signal?.aborted;
    // give the browser a turn whenever a few milliseconds of work have gone by
    let since = performance.now();
    const breathe = async () => {
      if (performance.now() - since < 8) return;
      await yieldToMain();
      since = performance.now();
    };
    const drawable = (piece: THREE.Object3D) => {
      const list: THREE.Object3D[] = [];
      piece.traverse((o) => {
        const d = o as THREE.Object3D & { isMesh?: boolean; isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
        if (d.isMesh || d.isPoints || d.isLine || d.isSprite) list.push(o);
      });
      return list;
    };
    const vertices = (o: THREE.Object3D) => (o as THREE.Mesh).geometry?.getAttribute("position")?.count ?? 0;
    /** ask for each mesh's shader on its own (a browser without background compiling does the work right here) */
    const askFor = async (meshes: THREE.Object3D[]) => {
      for (const m of meshes) {
        if (stopped()) return;
        renderer.compile(m, camera, scene);
        await breathe();
      }
    };
    /** wait until the shaders asked for are ready, at most 1.5 s */
    const shadersReady = () => Promise.race([renderer.compileAsync(scene, camera).catch(() => undefined), new Promise<void>((r) => setTimeout(r, 1500))]);

    for (const piece of pieces) {
      if (stopped()) break;
      piece.visible = true;
      await askFor(drawable(piece));
      piece.visible = false;
    }
    if (!stopped()) await shadersReady();

    for (const piece of pieces) {
      if (stopped()) break;
      const meshes = drawable(piece);
      const own = new Map(meshes.map((m) => [m, m.visible]));
      for (const m of meshes) m.visible = false;
      piece.visible = true;
      // draw a few meshes at a time: at most four, or about 120,000 vertices, per step
      for (let i = 0; i < meshes.length && !stopped(); ) {
        const batch: THREE.Object3D[] = [];
        let count = 0;
        while (i < meshes.length && batch.length < 4 && (batch.length === 0 || count + vertices(meshes[i]) <= 120_000)) {
          count += vertices(meshes[i]);
          batch.push(meshes[i++]);
        }
        for (const m of batch) m.visible = own.get(m) ?? true;
        renderer.render(scene, camera);
        for (const m of batch) m.visible = false;
        await yieldToMain();
      }
      for (const [m, v] of own) m.visible = v;
      piece.visible = false;
    }
    since = performance.now();
    renderer.shadowMap.autoUpdate = saveShadows;
    for (const [p, v] of flags) p.visible = v;
    // the creation scene adds a spotlight (and turns the polished parts translucent), which changes every lit material's
    // shader: prepare that variant now, mesh by mesh, instead of in the middle of the story
    if (!stopped()) {
      showpiece.beginWarm();
      try {
        for (const piece of pieces) {
          if (stopped()) break;
          const was = piece.visible;
          piece.visible = true;
          await askFor(drawable(piece));
          piece.visible = was;
        }
        if (!stopped()) {
          await shadersReady();
          renderer.render(scene, camera);
        }
      } finally {
        showpiece.endWarm();
      }
    }
    // the pointer's stand-in shapes, a few at a time
    if (!stopped()) await engine.preparePicking(breathe);
    for (const [o, c] of culled) o.frustumCulled = c;
    if (hiddenBuild) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
    }
  };

  // with the warm-up (the normal case) shaders are prepared step by step inside it, and the frame loop waits until it is
  // done so it does not compete; without it, compile everything up front where the browser can without stalling
  if (opts.warmUp === false) {
    try {
      await Promise.race([renderer.compileAsync(scene, camera), new Promise<void>((r) => setTimeout(r, 2500))]);
    } catch {
      /* the first frames compile whatever is left */
    }
    mark("shader compile");
  } else {
    warming = true;
    try {
      await warmUp();
    } finally {
      warming = false;
    }
    mark("warm-up draws");
  }
  if (disposed || opts.signal?.aborted) {
    // started and cancelled before it ever ran: clean up through the normal path
    handle.dispose();
    return null;
  }
  app.set({ progress: 0.95 });
  sync();
  return handle;
}

export { QUALITY };
