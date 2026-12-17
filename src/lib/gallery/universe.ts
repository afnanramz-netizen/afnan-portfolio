/**
 * THE AVATAR'S SPACE (Stage 08, revised): the approved 3D avatar at the centre, and twelve separate display
 * screens floating around him at different heights, distances, sizes and angles.
 *
 * It is one real 3D scene. Some screens hang behind the avatar, some beside him, some between him and the
 * camera, so moving the camera a little shows which is in front of which. Every screen is its own object:
 * a thin dark aluminium body with rounded edges, a pane of glass that shows a picture and picks up the lamps,
 * and one short copper inlay. Nothing glows except the displays; no bloom, no outlines, no particles.
 *
 * The avatar is the same approved model, loaded the same way as in the Hero (three.js's own loader, the
 * plain-JavaScript Draco decoder), under the same lamps, with the same small pointer-driven bust and head turn.
 * This file loads the model's files; it does not change them, and it does not touch the avatar's own code.
 * The model has no facial rig, so the face never changes.
 *
 * Movement, all restrained: each screen drifts a few centimetres on its own slow rhythm; the pointer swings
 * the camera a few degrees round the avatar, which is what shows the depth; the screen in focus brightens and
 * comes a little towards the camera while the others dim. With "reduce motion" nothing drifts or swings: a
 * change of focus is simply drawn once.
 *
 * Written with plain three.js. It shares no code with the jet engine.
 */

export type UniverseColors = { obsidian: string; garnet: string; garnetLit: string; ashRose: string; copper: string };
/** One screen: the address of its picture, and whether it is an upright phone screen. */
export type UniverseScreen = { picture: string; tall: boolean };
/** Where the camera stands: degrees round the avatar (0 = in front), degrees above eye level, and how far back (1 = usual). */
export type UniverseView = { turn: number; lift: number; back: number };
/** Where one screen is on the page right now, in CSS pixels from the top-left corner of the scene's host element. */
export type ScreenBox = { left: number; top: number; width: number; height: number };
export type UniverseHandle = {
  dispose: () => void;
  /** May it draw (true) or must it rest (false)? */
  setRunning: (on: boolean) => void;
  /** Where the pointer is: -1 (left / top edge) ... +1 (right / bottom edge). */
  setPointer: (x: number, y: number) => void;
  /** Bring one screen into focus (0 to 11) or none (null). `outlined` draws the keyboard's focus frame round it. */
  setActive: (index: number | null, outlined?: boolean) => void;
  setView: (view: UniverseView) => void;
  /** Which screen is under this point (CSS pixels from the host's top-left corner)? null = none, or the avatar is in the way. */
  pick: (x: number, y: number) => number | null;
};
export type UniverseOptions = {
  modelUrl: string;
  dracoPath: string | null;
  screens: UniverseScreen[];
  /** no drifting, no swinging, no easing (the visitor asked for reduced motion) */
  still: boolean;
  view: UniverseView;
  /** called after every picture with where each screen now is on the page, so the page's links can lie over them */
  onPlaces?: (boxes: ScreenBox[]) => void;
  /** called once if this device draws the scene too slowly or loses its 3D context */
  onStruggle?: () => void;
};

const DEG = Math.PI / 180;
/**
 * Where the twelve screens hang. All lengths are in "bust heights": the avatar's bust is 1 tall and stands at
 * the centre. x = to the right, y = up, z = towards the camera (so a negative z is behind the avatar).
 * `width` is the picture's width; `turn`, `tip` and `lean` are degrees. No two share a height, a depth or an angle.
 */
type Place = { x: number; y: number; z: number; width: number; turn: number; tip: number; lean: number };
const PLACES: Place[] = [
  { x: -1.88, y: 0.91, z: -1.8, width: 1.32, turn: 15, tip: -3, lean: -1 }, // behind him, upper left
  { x: -1.21, y: 0.89, z: 1.7, width: 0.32, turn: 22, tip: -6, lean: -1.5 }, // close to the camera, upper left corner
  { x: -0.8, y: 0.08, z: 0.6, width: 0.235, turn: 17, tip: 0, lean: -2 }, // a phone, beside him on the left
  { x: -1.35, y: -0.5, z: 0.1, width: 0.8, turn: 21, tip: 3, lean: 1 }, // level with him, lower left
  { x: -0.89, y: 1.53, z: -2.8, width: 0.97, turn: 9, tip: 7, lean: -1.5 }, // far behind, above and left of his head
  { x: 1.37, y: -0.16, z: 1.4, width: 0.175, turn: -24, tip: 2, lean: -2 }, // a phone, close to the camera, far right
  { x: 1.94, y: -0.06, z: -0.9, width: 0.885, turn: -19, tip: 0, lean: 0.5 }, // a little behind him, right
  { x: 1.19, y: -0.46, z: 0.4, width: 0.73, turn: -23, tip: 3, lean: -1 }, // level with him, lower right
  { x: 1.98, y: 0.87, z: -2.0, width: 1.36, turn: -14, tip: -2, lean: 1 }, // behind him, upper right
  { x: -1.16, y: 0.2, z: 1.5, width: 0.47, turn: 27, tip: -3, lean: -1.5 }, // close to the camera, left
  { x: 0.86, y: 1.47, z: -2.6, width: 0.97, turn: -10, tip: 6, lean: 1.5 }, // far behind, above and right of his head
  { x: 0.74, y: 0.08, z: 0.8, width: 0.215, turn: -15, tip: 0, lean: 1.5 }, // a phone, beside him on the right
];
const WIDE = 1.6; // a website screenshot: width / height
const TALL = 780 / 1688; // a phone screenshot
const FRAME = 0.014; // the metal that shows round the glass
const DEPTH = 0.028; // how thick a screen is
/** A display: 82% at rest, 100% in focus, the others at 55% of rest. The one in focus comes 0.14 towards the camera. */
const LEVEL_REST = 0.82;
const LEVEL_ACTIVE = 1;
const LEVEL_DIMMED = LEVEL_REST * 0.55;
const FORWARD = 0.14;
/** The camera: a 32 degree lens, 4.6 bust heights from the avatar, looking just above the middle of the bust. */
const FIELD_OF_VIEW = 32;
const CAMERA_DISTANCE = 4.6;
const LOOK_AT = 0.12;
const SWING = 7; // degrees the pointer swings the camera sideways
const SWING_UP = 3.5;
/** The avatar's own movement: the same tested limits as in the Hero. */
const BUST_YAW = 7;
const BUST_PITCH = 3;
const HEAD_YAW = 11;
const NECK_AXIS = { x: -0.0588, z: 0.0422 };
const TWIST_FROM = -0.56;
const TWIST_TO = -0.4;
const HOODIE_ROUGHNESS = 0.645;
const AVATAR_SIZE = 1.22; // the avatar stands a little larger than one unit, so he stays the main thing in the picture

export async function startUniverse(host: HTMLElement, colors: UniverseColors, options: UniverseOptions): Promise<UniverseHandle | null> {
  const { modelUrl, dracoPath, still, onPlaces, onStruggle } = options;
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const { DRACOLoader } = await import("three/addons/loaders/DRACOLoader.js");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
  const { RoundedBoxGeometry } = await import("three/addons/geometries/RoundedBoxGeometry.js");
  const { mergeGeometries } = await import("three/addons/utils/BufferGeometryUtils.js");

  let renderer: import("three").WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch {
    return null; // no WebGL here: the flat gallery stays
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "display:block;width:100%;height:100%";

  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(thing: T): T => {
    disposables.push(thing);
    return thing;
  };
  const tearDown = () => {
    disposables.forEach((thing) => thing.dispose());
    renderer.dispose();
  };

  // ---- everything it needs is fetched together: the avatar, and the twelve pictures (ordinary images from this site)
  const draco = new DRACOLoader();
  if (dracoPath) draco.setDecoderPath(dracoPath);
  draco.setDecoderConfig({ type: "js" }); // WebAssembly is not allowed by the site's security policy, and fails silently
  const modelLoader = new GLTFLoader();
  modelLoader.setDRACOLoader(draco);
  const pictureLoader = new THREE.TextureLoader();
  let gltf: Awaited<ReturnType<typeof modelLoader.loadAsync>>;
  let textures: import("three").Texture[];
  try {
    [gltf, textures] = await Promise.all([modelLoader.loadAsync(modelUrl), Promise.all(options.screens.map((screen) => pictureLoader.loadAsync(screen.picture)))]);
  } catch {
    draco.dispose();
    tearDown();
    return null; // something did not arrive: the flat gallery stays
  }
  draco.dispose();
  const sharpest = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const texture of textures) {
    keep(texture);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = sharpest;
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(colors.obsidian, 6.5, 19); // the farthest screens sink a little into the dark

  // ---- the dark around them: Obsidian, with a low band of Garnet far behind, like a lit wall out of sight
  const sky = document.createElement("canvas");
  sky.width = 4;
  sky.height = 256;
  const pen = sky.getContext("2d");
  if (pen) {
    const garnetHaze = new THREE.Color(colors.obsidian).lerp(new THREE.Color(colors.garnet), 0.13);
    const fade = pen.createLinearGradient(0, 0, 0, 256);
    fade.addColorStop(0, colors.obsidian);
    fade.addColorStop(0.41, colors.obsidian);
    fade.addColorStop(0.52, `#${garnetHaze.getHexString()}`);
    fade.addColorStop(0.6, colors.obsidian);
    fade.addColorStop(1, colors.obsidian);
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 4, 256);
  }
  const skyPicture = keep(new THREE.CanvasTexture(sky));
  skyPicture.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(keep(new THREE.SphereGeometry(40, 32, 24)), keep(new THREE.MeshBasicMaterial({ map: skyPicture, side: THREE.BackSide, fog: false, toneMapped: false })));
  scene.add(dome);

  // ---- light: the avatar's own lamps, exactly as in the Hero. The screens' metal and glass pick them up too.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = keep(pmrem.fromScene(room, 0.04));
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();
  const key = new THREE.DirectionalLight("#fff1e6", 1.35);
  key.position.set(-2.2, 3.0, 4.5);
  const fill = new THREE.DirectionalLight("#dfe6f0", 0.28);
  fill.position.set(3.5, 0.5, 3.0);
  const rim = new THREE.DirectionalLight(colors.garnetLit, 2.4);
  rim.position.set(3.2, 2.6, -4.0);
  const rimLeft = new THREE.DirectionalLight(colors.copper, 0.55);
  rimLeft.position.set(-3.6, 1.4, -3.2);
  scene.add(key, fill, rim, rimLeft);

  // ---- the avatar: the approved model, one bust height tall, at the centre
  let mesh: import("three").Mesh | null = null;
  gltf.scene.traverse((thing) => {
    if (!mesh && (thing as import("three").Mesh).isMesh) mesh = thing as import("three").Mesh;
  });
  if (!mesh) {
    tearDown();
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
    texture.anisotropy = sharpest;
  }
  // the neck twist, as in the Hero: a weight per point (0 = never turns, 1 = turns fully), the hoodie held still
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const weights = new Float32Array(position.count);
  let roughness: { data: Uint8ClampedArray; width: number; height: number } | null = null;
  try {
    const picture = material.roughnessMap?.image as CanvasImageSource & { width: number; height: number };
    const pad = document.createElement("canvas");
    pad.width = picture.width;
    pad.height = picture.height;
    const reader = pad.getContext("2d", { willReadFrequently: true });
    if (reader) {
      reader.drawImage(picture, 0, 0);
      roughness = { data: reader.getImageData(0, 0, pad.width, pad.height).data, width: pad.width, height: pad.height };
    }
  } catch {
    roughness = null;
  }
  for (let i = 0; i < position.count; i++) {
    const t = Math.min(1, Math.max(0, (position.getY(i) - TWIST_FROM) / (TWIST_TO - TWIST_FROM)));
    let weight = t * t * (3 - 2 * t);
    if (weight > 0 && roughness && uv) {
      const px = Math.min(roughness.width - 1, Math.max(0, Math.floor(uv.getX(i) * roughness.width)));
      const py = Math.min(roughness.height - 1, Math.max(0, Math.floor(uv.getY(i) * roughness.height)));
      if (roughness.data[(py * roughness.width + px) * 4 + 1] / 255 > HOODIE_ROUGHNESS) weight = 0;
    }
    weights[i] = weight;
  }
  geometry.setAttribute("headWeight", new THREE.BufferAttribute(weights, 1));
  geometry.computeBoundingBox();
  const box = geometry.boundingBox as import("three").Box3;
  const centre = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const headYaw = { value: 0 };
  const neckAxis = { value: new THREE.Vector2(NECK_AXIS.x, NECK_AXIS.z) };
  // The bust is cut off under the shoulders. In the Hero the page fades that edge away; here the model's lowest
  // part sinks into the dark instead, so the cut is never seen from any side. Its colours above that are untouched.
  const sinkFrom = { value: box.min.y + size.y * 0.02 };
  const sinkTo = { value: box.min.y + size.y * 0.3 };
  const dark = { value: new THREE.Color(colors.obsidian) };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHeadYaw = headYaw;
    shader.uniforms.uNeckAxis = neckAxis;
    shader.uniforms.uSinkFrom = sinkFrom;
    shader.uniforms.uSinkTo = sinkTo;
    shader.uniforms.uDark = dark;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
attribute float headWeight;
uniform float uHeadYaw;
uniform vec2 uNeckAxis;
varying float vHeight;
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
vHeight = position.y;
transformed.xz -= uNeckAxis;
transformed = turnHead(transformed, uHeadYaw * headWeight);
transformed.xz += uNeckAxis;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uSinkFrom;
uniform float uSinkTo;
uniform vec3 uDark;
varying float vHeight;`,
      )
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
gl_FragColor.rgb = mix(uDark, gl_FragColor.rgb, smoothstep(uSinkFrom, uSinkTo, vHeight));`,
      );
  };
  material.customProgramCacheKey = () => "avatar-in-space";
  const turntable = new THREE.Group();
  gltf.scene.position.copy(centre).multiplyScalar(-1);
  turntable.add(gltf.scene);
  turntable.scale.setScalar(AVATAR_SIZE / size.y);
  scene.add(turntable);

  // ---- the twelve screens
  const aluminium = keep(new THREE.MeshStandardMaterial({ color: "#1a1919", metalness: 1, roughness: 0.42, envMapIntensity: 1.3 }));
  const copper = keep(new THREE.MeshStandardMaterial({ color: colors.copper, metalness: 1, roughness: 0.34 }));
  const outline = keep(new THREE.MeshBasicMaterial({ color: colors.copper, toneMapped: false, fog: false }));
  // the back of a screen: a satin plate, so that seen from behind it catches the room's light instead of being a black hole
  const satin = keep(new THREE.MeshStandardMaterial({ color: "#2a2526", metalness: 0, roughness: 0.58 }));
  type Screen = {
    group: import("three").Group;
    glass: import("three").Mesh;
    display: import("three").MeshPhysicalMaterial;
    frame: import("three").Mesh;
    home: import("three").Vector3;
    place: Place;
    half: [number, number];
    level: number;
    forward: number;
    rhythm: number;
    start: number;
  };
  const screens: Screen[] = options.screens.slice(0, PLACES.length).map((entry, i) => {
    const place = PLACES[i];
    const width = place.width;
    const height = width / (entry.tall ? TALL : WIDE);
    const group = new THREE.Group();
    const body = new THREE.Mesh(keep(new RoundedBoxGeometry(width + FRAME * 2, height + FRAME * 2, DEPTH, 3, 0.011)), aluminium);
    // the glass: it shows the picture, and its clear coat picks up the lamps and the room as real glass would
    const display = keep(
      new THREE.MeshPhysicalMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: textures[i], emissiveIntensity: LEVEL_REST, metalness: 0, roughness: 0.24, clearcoat: 0.55, clearcoatRoughness: 0.1, envMapIntensity: 0.22 }), // reflections kept low: a glint at a slant, never a glare over the picture
    );
    const glass = new THREE.Mesh(keep(new THREE.PlaneGeometry(width, height)), display);
    glass.position.z = DEPTH / 2 + 0.0008;
    // one short copper inlay in the frame's lower left corner
    const inlay = new THREE.Mesh(keep(new THREE.BoxGeometry(Math.min(0.16, width * 0.3), 0.0045, 0.002)), copper);
    inlay.position.set(-width / 2 + Math.min(0.16, width * 0.3) / 2, -height / 2 - FRAME / 2, DEPTH / 2 + 0.0006);
    // the keyboard's focus frame: a thin copper line round the screen, a little outside it. Hidden until it is needed.
    const gap = 0.024;
    const line = 0.007;
    const outerWidth = width + FRAME * 2 + gap * 2;
    const outerHeight = height + FRAME * 2 + gap * 2;
    const bars = [
      new THREE.BoxGeometry(outerWidth + line, line, line).translate(0, outerHeight / 2, 0),
      new THREE.BoxGeometry(outerWidth + line, line, line).translate(0, -outerHeight / 2, 0),
      new THREE.BoxGeometry(line, outerHeight, line).translate(-outerWidth / 2, 0, 0),
      new THREE.BoxGeometry(line, outerHeight, line).translate(outerWidth / 2, 0, 0),
    ];
    const frame = new THREE.Mesh(keep(mergeGeometries(bars) as import("three").BufferGeometry), outline);
    bars.forEach((bar) => bar.dispose());
    frame.visible = false;
    const back = new THREE.Mesh(keep(new THREE.PlaneGeometry(width + FRAME * 2 - 0.024, height + FRAME * 2 - 0.024)), satin);
    back.rotation.y = Math.PI;
    back.position.z = -(DEPTH / 2 + 0.0008);
    const backLine = new THREE.Mesh(keep(new THREE.BoxGeometry(Math.min(0.16, width * 0.3), 0.0045, 0.002)), copper);
    backLine.position.set(width / 2 - Math.min(0.16, width * 0.3) / 2 - 0.02, -height / 2 + 0.03, -(DEPTH / 2 + 0.0016));
    group.add(body, glass, inlay, frame, back, backLine);
    group.position.set(place.x, place.y, place.z);
    group.rotation.set(place.tip * DEG, place.turn * DEG, place.lean * DEG, "YXZ");
    scene.add(group);
    return { group, glass, display, frame, home: new THREE.Vector3(place.x, place.y, place.z), place, half: [width / 2 + FRAME, height / 2 + FRAME], level: LEVEL_REST, forward: 0, rhythm: 0.55 + ((i * 37) % 11) * 0.035, start: (i * 2.399) % (Math.PI * 2) };
  });

  // ---- the camera
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1.6, 0.1, 120);
  const target = new THREE.Vector3(0, LOOK_AT, 0);
  const view = { turn: options.view.turn, lift: options.view.lift, back: options.view.back }; // where it is
  const wanted = { ...view }; // where it is asked to be
  const pointer = { x: 0, y: 0, toX: 0, toY: 0 };
  const pose = { x: 0, y: 0 };
  function standCamera() {
    const turn = (view.turn + pointer.x * SWING) * DEG;
    const lift = Math.max(-20, Math.min(70, view.lift - pointer.y * SWING_UP)) * DEG;
    // an upright or narrow picture needs the camera further back to keep the screens beside him in view
    const narrow = Math.max(1, 1.45 / camera.aspect);
    const distance = CAMERA_DISTANCE * view.back * narrow;
    camera.position.set(target.x + distance * Math.sin(turn) * Math.cos(lift), target.y + distance * Math.sin(lift), target.z + distance * Math.cos(turn) * Math.cos(lift));
    camera.lookAt(target);
  }

  host.appendChild(canvas);
  function resize() {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  let active: number | null = null;
  let outlined = false;
  let clock = 0;
  const toCamera = new THREE.Vector3();
  const goal = (i: number) => (active === null ? { level: LEVEL_REST, forward: 0 } : active === i ? { level: LEVEL_ACTIVE, forward: FORWARD } : { level: LEVEL_DIMMED, forward: 0 });
  function draw() {
    standCamera();
    turntable.rotation.y = pose.x * BUST_YAW * DEG;
    turntable.rotation.x = pose.y * BUST_PITCH * DEG;
    headYaw.value = pose.x * HEAD_YAW * DEG;
    screens.forEach((screen, i) => {
      const drift = still ? 0 : Math.sin(clock * screen.rhythm + screen.start);
      const sway = still ? 0 : Math.sin(clock * screen.rhythm * 0.7 + screen.start * 1.7);
      toCamera.copy(camera.position).sub(screen.home).normalize();
      screen.group.position.copy(screen.home).addScaledVector(toCamera, screen.forward);
      screen.group.position.y += drift * 0.022; // a couple of centimetres, on its own slow rhythm
      screen.group.rotation.set((screen.place.tip + sway * 0.5) * DEG, (screen.place.turn + drift * 0.7) * DEG, (screen.place.lean + sway * 0.35) * DEG, "YXZ");
      screen.display.emissiveIntensity = screen.level;
      screen.frame.visible = outlined && active === i;
    });
    renderer.render(scene, camera);
    if (onPlaces) onPlaces(measure());
  }
  /** Where each screen is on the page: the box round its four corners as the camera sees them now. */
  const corner = new THREE.Vector3();
  function measure(): ScreenBox[] {
    const width = host.clientWidth;
    const height = host.clientHeight;
    return screens.map((screen) => {
      let left = Infinity;
      let right = -Infinity;
      let top = Infinity;
      let bottom = -Infinity;
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          corner.set(sx * screen.half[0], sy * screen.half[1], DEPTH / 2);
          screen.group.localToWorld(corner).project(camera);
          const px = ((corner.x + 1) / 2) * width;
          const py = ((1 - corner.y) / 2) * height;
          left = Math.min(left, px);
          right = Math.max(right, px);
          top = Math.min(top, py);
          bottom = Math.max(bottom, py);
        }
      }
      return { left, top, width: right - left, height: bottom - top };
    });
  }
  function settleAtOnce() {
    screens.forEach((screen, i) => Object.assign(screen, goal(i)));
    Object.assign(view, wanted);
    pointer.x = pointer.toX;
    pointer.y = pointer.toY;
  }

  let frame = 0;
  let allowed = false;
  let lost = false;
  let last = 0;
  let stale = true;
  // The same guard as the hall and the avatar: 2.5 seconds at a time; under 25 pictures a second it first draws
  // fewer pixels, and if the next 2.5 seconds are no better it stops and asks for the flat gallery.
  const guard = { time: 0, frames: 0, eased: false };
  function tick(now: number) {
    const took = last ? Math.min(100, now - last) : 16;
    last = now;
    guard.time += took;
    guard.frames++;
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
          frame = 0;
          onStruggle?.();
          return;
        }
      }
    }
    clock += took / 1000;
    const quick = 1 - Math.exp(-took / 120);
    const slow = 1 - Math.exp(-took / 260);
    screens.forEach((screen, i) => {
      const to = goal(i);
      screen.level += (to.level - screen.level) * quick;
      screen.forward += (to.forward - screen.forward) * quick;
    });
    pointer.x += (pointer.toX - pointer.x) * slow;
    pointer.y += (pointer.toY - pointer.y) * slow;
    pose.x += (pointer.toX - pose.x) * slow;
    pose.y += (pointer.toY - pose.y) * slow;
    view.turn += (wanted.turn - view.turn) * slow;
    view.lift += (wanted.lift - view.lift) * slow;
    view.back += (wanted.back - view.back) * slow;
    draw();
    frame = allowed ? requestAnimationFrame(tick) : 0;
  }
  /** Something changed. While it runs the next picture shows it; with reduced motion one picture is drawn now. */
  function changed() {
    if (lost) return;
    if (!allowed) {
      stale = true;
      return;
    }
    if (still) {
      settleAtOnce();
      draw();
    }
  }
  function run() {
    if (lost || frame || !allowed) return;
    if (still) {
      settleAtOnce();
      draw();
      stale = false;
      return;
    }
    last = 0;
    frame = requestAnimationFrame(tick);
  }
  const observer = new ResizeObserver(() => {
    resize();
    if (frame) return;
    if (allowed) draw();
    else stale = true;
  });
  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    onStruggle?.();
  };
  const onVisibility = () => {
    if (document.hidden) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    } else run();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  document.addEventListener("visibilitychange", onVisibility);
  observer.observe(host);

  resize();
  settleAtOnce();
  draw(); // one picture, so there is something to show; after that it waits to be told it may run

  // finding the screen under a point: the nearest glass the line of sight meets, unless the avatar is in front of it
  const caster = new THREE.Raycaster();
  const spot = new THREE.Vector2();
  const head = new THREE.Sphere(new THREE.Vector3(0, 0.16 * AVATAR_SIZE, 0), 0.4 * AVATAR_SIZE);
  const shoulders = new THREE.Sphere(new THREE.Vector3(0, -0.4 * AVATAR_SIZE, 0), 0.44 * AVATAR_SIZE);
  const hit = new THREE.Vector3();
  const panes = screens.map((screen) => screen.glass);

  return {
    setRunning(on) {
      if (on === allowed) return;
      allowed = on;
      if (!on) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        return;
      }
      if (stale && still) {
        settleAtOnce();
        draw();
        stale = false;
      }
      run();
    },
    setPointer(x, y) {
      if (still) return; // with reduced motion the camera and the avatar stand still
      pointer.toX = Math.max(-1, Math.min(1, x));
      pointer.toY = Math.max(-1, Math.min(1, y));
    },
    setActive(index, withOutline = false) {
      const next = index === null || index < 0 || index >= screens.length ? null : index;
      if (next === active && withOutline === outlined) return;
      active = next;
      outlined = withOutline;
      changed();
    },
    setView(next) {
      wanted.turn = next.turn;
      wanted.lift = next.lift;
      wanted.back = next.back;
      changed();
    },
    pick(x, y) {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return null;
      spot.set((x / width) * 2 - 1, 1 - (y / height) * 2);
      camera.updateMatrixWorld();
      caster.setFromCamera(spot, camera);
      const found = caster.intersectObjects(panes, false)[0];
      if (!found) return null;
      for (const body of [head, shoulders]) {
        if (caster.ray.intersectSphere(body, hit) && hit.distanceTo(caster.ray.origin) < found.distance) return null; // the avatar is in the way
      }
      return panes.indexOf(found.object as import("three").Mesh);
    },
    dispose() {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", onVisibility);
      tearDown();
      canvas.remove();
    },
  };
}
