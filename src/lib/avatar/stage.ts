/**
 * THE 3D AVATAR: the approved bust, drawn live inside the Hero's portrait frame.
 *
 * What it is: one model (one mesh, one material, three pictures), loaded as separate files with three.js's own
 * loader and the plain-JavaScript Draco decoder. Nothing here needs a looser security policy.
 *
 * What moves, and what does not. The model has NO facial rig: no bones, no face shapes, no separate eyes.
 * So only two things move, both driven by the pointer:
 *   1. the whole bust turns and tips a few degrees, as a statue on a turntable would;
 *   2. the head turns a little further than the shoulders. That is not a bone: the graphics card twists the
 *      neck by height (points above the jaw turn fully, points below the collar not at all, the hoodie never).
 * The face itself never changes. With "reduce motion" nothing moves at all.
 *
 * Like the hall, it only draws while it is told to (setRunning), it draws fewer pixels on a device that
 * struggles, and if that is not enough it stops and says so (onStruggle) so the still picture can take over.
 *
 * Written fresh with plain three.js. It shares no code with the jet engine.
 */

export type AvatarColors = { garnet: string; copper: string };
export type AvatarHandle = {
  dispose: () => void;
  /** Draw (true) or rest (false). A resting avatar costs nothing and keeps its last picture. */
  setRunning: (on: boolean) => void;
  /** Where the pointer is: -1 (left / top edge of the window) ... +1 (right / bottom edge). */
  setPointer: (x: number, y: number) => void;
};
export type AvatarOptions = {
  /** the .gltf file; its shape file and pictures sit beside it */
  modelUrl: string;
  /** folder that holds draco_decoder.js; null = the copy that ships next to three.js's own loader */
  dracoPath: string | null;
  /** no movement at all (the visitor asked for reduced motion) */
  still: boolean;
  /** called once, after the avatar has stopped itself because this device draws it too slowly or lost its 3D context */
  onStruggle?: () => void;
};

/** How far things may move, in degrees. Small on purpose. These are the tested limits: do not raise them. */
const BUST_YAW = 7;
const BUST_PITCH = 3;
const HEAD_YAW = 11; // extra turn of the head above the shoulders. 12 degrees looked natural in the Blender test.
/** The neck twist, in the model's own units (measured on the approved model). */
const NECK_AXIS = { x: -0.0588, z: 0.0422 }; // the upright line through the middle of the neck
const TWIST_FROM = -0.56; // below this height (the collar) nothing turns
const TWIST_TO = -0.4; // above this height (the jaw) everything turns fully
const HOODIE_ROUGHNESS = 0.645; // the cloth is clearly rougher than skin and hair; it is held still
/**
 * Framing, to match the still portrait the Hero was laid out for: the hair starts right under the name, the head
 * is as large in the frame as it was in that portrait, and the shoulders run out of the bottom of the frame, where
 * the page fades them away (so the cut underside of the bust is never seen).
 * FILL is the bust's height as a share of the frame's height (more than 1 = it runs past the bottom), SIDE the
 * most of the frame's width its widest part may take, TOP_ROOM the gap above the hair as a share of the frame.
 *
 * The still picture (ASSETS.heroAvatar) is a snapshot of this exact framing and lighting. If any number here or
 * any lamp below changes, the still picture must be taken again, under a NEW file name.
 */
const FILL = 1.06;
const SIDE = 1.08;
const TOP_ROOM = 0.025;
const FIELD_OF_VIEW = 17;

export async function startAvatar(host: HTMLElement, colors: AvatarColors, options: AvatarOptions): Promise<AvatarHandle | null> {
  const { modelUrl, dracoPath, still, onStruggle } = options;
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const { DRACOLoader } = await import("three/addons/loaders/DRACOLoader.js");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");

  let renderer: import("three").WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null; // no WebGL here: the still picture simply stays
  }
  const small = window.innerWidth < 768;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "display:block;width:100%;height:100%";

  const scene = new THREE.Scene();
  const disposables: { dispose: () => void }[] = [];
  // soft light from all round, so no part of the face falls into black
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();
  disposables.push(environment);
  // one warm lamp from above the camera's left, and the room's own Garnet from behind as a thin edge light
  const key = new THREE.DirectionalLight("#fff1e6", 1.35);
  key.position.set(-2.2, 3.0, 4.5);
  const fill = new THREE.DirectionalLight("#dfe6f0", 0.28);
  fill.position.set(3.5, 0.5, 3.0);
  const rim = new THREE.DirectionalLight(colors.garnet, 2.4);
  rim.position.set(3.2, 2.6, -4.0);
  const rimLeft = new THREE.DirectionalLight(colors.copper, 0.55);
  rimLeft.position.set(-3.6, 1.4, -3.2);
  scene.add(key, fill, rim, rimLeft);

  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 0.748, 0.1, 60);

  // ---- load: three.js's default loader; Draco unpacked by the plain-JavaScript decoder in a background worker
  const draco = new DRACOLoader();
  if (dracoPath) draco.setDecoderPath(dracoPath);
  draco.setDecoderConfig({ type: "js" }); // WebAssembly is not allowed by the site's security policy, and fails silently
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  let gltf: Awaited<ReturnType<typeof loader.loadAsync>>;
  try {
    gltf = await loader.loadAsync(modelUrl);
  } catch {
    draco.dispose();
    disposables.forEach((thing) => thing.dispose());
    renderer.dispose();
    return null;
  }
  draco.dispose();

  let mesh: import("three").Mesh | null = null;
  gltf.scene.traverse((thing) => {
    if (!mesh && (thing as import("three").Mesh).isMesh) mesh = thing as import("three").Mesh;
  });
  if (!mesh) {
    disposables.forEach((thing) => thing.dispose());
    renderer.dispose();
    return null;
  }
  const bust = mesh as import("three").Mesh;
  const geometry = bust.geometry;
  const material = bust.material as import("three").MeshStandardMaterial;
  disposables.push(geometry, material);
  for (const slot of ["map", "normalMap", "roughnessMap"] as const) {
    const texture = material[slot];
    if (!texture) continue;
    disposables.push(texture);
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }

  // ---- the neck twist: a weight per point (0 = never turns, 1 = turns fully), worked out once
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const weights = new Float32Array(position.count);
  let roughness: { data: Uint8ClampedArray; width: number; height: number } | null = null;
  try {
    const picture = material.roughnessMap?.image as CanvasImageSource & { width: number; height: number };
    const pad = document.createElement("canvas");
    pad.width = picture.width;
    pad.height = picture.height;
    const pen = pad.getContext("2d", { willReadFrequently: true });
    if (pen) {
      pen.drawImage(picture, 0, 0);
      roughness = { data: pen.getImageData(0, 0, pad.width, pad.height).data, width: pad.width, height: pad.height };
    }
  } catch {
    roughness = null; // without the picture the hoodie is found by height alone
  }
  for (let i = 0; i < position.count; i++) {
    const t = Math.min(1, Math.max(0, (position.getY(i) - TWIST_FROM) / (TWIST_TO - TWIST_FROM)));
    let weight = t * t * (3 - 2 * t);
    if (weight > 0 && roughness && uv) {
      const px = Math.min(roughness.width - 1, Math.max(0, Math.floor(uv.getX(i) * roughness.width)));
      const py = Math.min(roughness.height - 1, Math.max(0, Math.floor(uv.getY(i) * roughness.height)));
      if (roughness.data[(py * roughness.width + px) * 4 + 1] / 255 > HOODIE_ROUGHNESS) weight = 0; // cloth stays put
    }
    weights[i] = weight;
  }
  geometry.setAttribute("headWeight", new THREE.BufferAttribute(weights, 1));
  const headYaw = { value: 0 };
  const neckAxis = { value: new THREE.Vector2(NECK_AXIS.x, NECK_AXIS.z) };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHeadYaw = headYaw;
    shader.uniforms.uNeckAxis = neckAxis;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
attribute float headWeight;
uniform float uHeadYaw;
uniform vec2 uNeckAxis;
vec3 turnHead(vec3 p, float amount) {
  float c = cos(amount);
  float s = sin(amount);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>
objectNormal = turnHead(objectNormal, uHeadYaw * headWeight);`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
transformed.xz -= uNeckAxis;
transformed = turnHead(transformed, uHeadYaw * headWeight);
transformed.xz += uNeckAxis;`,
      );
  };
  material.customProgramCacheKey = () => "avatar-neck-twist";

  // ---- place: the bust turns about the middle of its own box, and the camera frames that box
  geometry.computeBoundingBox();
  const box = geometry.boundingBox as import("three").Box3;
  const centre = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const turntable = new THREE.Group();
  gltf.scene.position.copy(centre).multiplyScalar(-1);
  turntable.add(gltf.scene);
  scene.add(turntable);
  /** Stand the camera so the bust sits in a frame of this shape (width / height) the way the still portrait does. */
  function standCamera(aspect: number) {
    const tall = Math.max(size.y / FILL, size.x / SIDE / aspect); // how much height the camera sees at the bust
    const eye = size.y / 2 + TOP_ROOM * tall - tall / 2; // look a little below the middle, so the hair starts near the top
    camera.aspect = aspect;
    camera.position.set(0, eye, tall / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360)); // measured at the middle of the bust
    camera.lookAt(0, eye, 0);
    camera.updateProjectionMatrix();
  }

  host.appendChild(canvas);
  function resize() {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    standCamera(width / height);
  }

  const DEG = Math.PI / 180;
  const pose = { x: 0, y: 0, toX: 0, toY: 0 };
  function draw() {
    turntable.rotation.y = pose.x * BUST_YAW * DEG;
    turntable.rotation.x = pose.y * BUST_PITCH * DEG;
    headYaw.value = pose.x * HEAD_YAW * DEG;
    renderer.render(scene, camera);
  }

  let frame = 0;
  let running = false;
  let wanted = false;
  let lost = false;
  // The same guard as the hall: 2.5 seconds at a time; under 25 pictures a second it first draws fewer
  // pixels, and if the next 2.5 seconds are no better it stops for good.
  const guard = { last: 0, time: 0, frames: 0, eased: false };
  function tick(now: number) {
    if (guard.last) {
      const took = now - guard.last;
      if (took < 1000) {
        guard.time += took;
        guard.frames++;
      }
    }
    guard.last = now;
    if (guard.time >= 2500) {
      const each = guard.time / guard.frames;
      guard.time = 0;
      guard.frames = 0;
      if (each > 40) {
        if (!guard.eased) {
          guard.eased = true;
          renderer.setPixelRatio(1);
          resize();
        } else {
          stop();
          wanted = false;
          onStruggle?.();
          return;
        }
      }
    }
    // ease towards the pointer so the turn has weight and never jumps
    pose.x += (pose.toX - pose.x) * 0.06;
    pose.y += (pose.toY - pose.y) * 0.06;
    draw();
    // once it has come to rest it stops drawing until the pointer moves again
    const settled = Math.abs(pose.toX - pose.x) < 0.0008 && Math.abs(pose.toY - pose.y) < 0.0008;
    if (running && !settled) frame = requestAnimationFrame(tick);
    else {
      frame = 0;
      guard.last = 0;
    }
  }
  function wake() {
    if (!running || frame || still || lost) return;
    guard.last = 0;
    frame = requestAnimationFrame(tick);
  }
  function start() {
    if (running || still || !wanted || lost) return;
    running = true;
    wake();
  }
  function stop() {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  const onVisibility = () => (document.hidden ? stop() : start());
  const observer = new ResizeObserver(() => {
    resize();
    if (!frame) draw(); // a resized canvas is empty until it is drawn again
  });
  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    stop();
    onStruggle?.();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  document.addEventListener("visibilitychange", onVisibility);
  observer.observe(host);

  resize();
  draw(); // one picture of the rest pose, so there is something to show; after that it rests until told to run

  return {
    setRunning(on) {
      wanted = on;
      if (on) start();
      else stop();
    },
    setPointer(x, y) {
      if (still) return;
      pose.toX = Math.max(-1, Math.min(1, x));
      pose.toY = Math.max(-1, Math.min(1, y));
      wake();
    },
    dispose() {
      stop();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((thing) => thing.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
