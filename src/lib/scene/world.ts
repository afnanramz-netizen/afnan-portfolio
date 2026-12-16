/**
 * The 3D world behind the page: lights, reflections, floating glass and metal
 * shapes, glowing rings, drifting dust and soft light beams.
 *
 * HOW IT LINES UP WITH THE PAGE
 * The camera looks straight at a flat "page plane". One world unit is
 * `ppu` pixels there, so an object placed at a page position sits exactly
 * where that spot of the page is on screen. The camera moves down as the
 * visitor scrolls. Objects in front of the plane (z > 0) slide past faster
 * than the page and objects behind it (z < 0) slower: that is the parallax.
 *
 * This file is loaded only from the browser, through a dynamic import (see
 * src/components/scene/CinematicBackdrop.tsx), so three.js never slows the
 * first paint of the page.
 */

import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DodecahedronGeometry,
  DoubleSide,
  EdgesGeometry,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  TorusGeometry,
  TorusKnotGeometry,
  Vector2,
  Vector3,
  Vector4,
  type Material,
  type Texture,
  type WebGLRenderer,
} from "three";
import type { Band } from "@/lib/scene/bands";
import { PALETTE, SCENE } from "@/lib/design/palette";
import { MOODS, type Mood, type SectionKey } from "@/lib/scene/moods";
import type { SceneQuality, SceneTier } from "@/lib/scene/quality";
import {
  BEAM_FRAGMENT,
  BEAM_VERTEX,
  BURST_FRAGMENT,
  BURST_VERTEX,
  HALO_FRAGMENT,
  HALO_VERTEX,
  PARTICLE_FRAGMENT,
  PARTICLE_VERTEX,
} from "@/lib/scene/shaders";

/** Camera setup. The page plane is CAMERA_DIST in front of the camera. */
export const CAMERA_FOV = 30;
export const CAMERA_DIST = 14;
/** World height of the screen at the page plane. */
export const VISIBLE_HEIGHT = 2 * CAMERA_DIST * Math.tan(MathUtils.degToRad(CAMERA_FOV / 2));

/** What the world needs to know about the page after every measurement. */
export type View = {
  /** Size of the drawing area in CSS pixels. */
  width: number;
  height: number;
  /** Pixels per world unit at the page plane. */
  ppu: number;
  bands: Band[];
  avatar: { x: number; y: number; width: number; height: number } | null;
};

/** What changes every frame. */
export type FrameState = {
  /** Seconds since the scene started. */
  time: number;
  /** Seconds since the previous frame. */
  dt: number;
  /** Smoothed scroll position in page pixels. */
  scrollY: number;
  /** Smoothed pointer, -1..1 (0 when there is no mouse). */
  pointerX: number;
  pointerY: number;
  /** 0..1: how strongly something interactive is being hovered. */
  hover: number;
  /** 0..1: opening animation progress. */
  intro: number;
};

export type World = {
  scene: Scene;
  camera: PerspectiveCamera;
  /** Strength of the glow for the current section (the runtime scales the bloom with it). */
  glow: number;
  layout(view: View): void;
  update(frame: FrameState): void;
  setPixelRatio(ratio: number): void;
  setParticleShare(share: number): void;
  /** Which lit-up-able shape is under a screen position (-1..1 each way), or -1 for none. */
  pick(ndcX: number, ndcY: number): number;
  /** Lights a shape up (a click) and sends sparkle out from it. The thin rings pulse a little too. */
  trigger(index: number, time: number): void;
  /** Tells the world which shape the pointer is over (-1 for none). */
  setHover(index: number): void;
  /** Starts a ring of sparkle through the stars from a screen position at the given scene time. */
  addWave(ndcX: number, ndcY: number, time: number): void;
  stats(): {
    shapes: number;
    visibleShapes: number;
    particles: number;
    section: string;
    glowing: number;
    activeWaves: number;
    burstTime: number;
    burstA: string;
    burstB: string;
  };
  /** Switches a layer on or off (for measuring what each one costs; development only). */
  debugToggle(layer: "bursts" | "particles" | "beams" | "shapes", on: boolean): void;
  /** Where each shape is on screen right now (for tests). */
  screenPositions(): Array<{ id: string; visible: boolean; x: number; y: number; size: number }>;
  dispose(): void;
};

// ---------------------------------------------------------------- helpers

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** A small, repeatable random number generator, so the dust is the same on every visit. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TIER_RANK: Record<SceneTier, number> = { low: 0, medium: 1, high: 2 };

/** A mood converted to ready-to-use colours, so it can be blended every frame. */
type LiveMood = {
  bg: Color;
  key: Color;
  keyIntensity: number;
  rimLeft: Color;
  rimRight: Color;
  rimIntensity: number;
  dustA: Color;
  dustB: Color;
  accent: Color;
  energy: number;
  glow: number;
  dustGain: number;
};

function parseMood(mood: Mood): LiveMood {
  return {
    bg: new Color(mood.bg),
    key: new Color(mood.key),
    keyIntensity: mood.keyIntensity,
    rimLeft: new Color(mood.rimLeft),
    rimRight: new Color(mood.rimRight),
    rimIntensity: mood.rimIntensity,
    dustA: new Color(mood.dustA),
    dustB: new Color(mood.dustB),
    accent: new Color(mood.accent),
    energy: mood.energy,
    glow: mood.glow,
    dustGain: mood.dustGain,
  };
}

function copyMood(out: LiveMood, from: LiveMood): void {
  out.bg.copy(from.bg);
  out.key.copy(from.key);
  out.keyIntensity = from.keyIntensity;
  out.rimLeft.copy(from.rimLeft);
  out.rimRight.copy(from.rimRight);
  out.rimIntensity = from.rimIntensity;
  out.dustA.copy(from.dustA);
  out.dustB.copy(from.dustB);
  out.accent.copy(from.accent);
  out.energy = from.energy;
  out.glow = from.glow;
  out.dustGain = from.dustGain;
}

/** out = out * (1 - t) + to * t */
function mixMood(out: LiveMood, to: LiveMood, t: number): void {
  out.bg.lerp(to.bg, t);
  out.key.lerp(to.key, t);
  out.keyIntensity = MathUtils.lerp(out.keyIntensity, to.keyIntensity, t);
  out.rimLeft.lerp(to.rimLeft, t);
  out.rimRight.lerp(to.rimRight, t);
  out.rimIntensity = MathUtils.lerp(out.rimIntensity, to.rimIntensity, t);
  out.dustA.lerp(to.dustA, t);
  out.dustB.lerp(to.dustB, t);
  out.accent.lerp(to.accent, t);
  out.energy = MathUtils.lerp(out.energy, to.energy, t);
  out.glow = MathUtils.lerp(out.glow, to.glow, t);
  out.dustGain = MathUtils.lerp(out.dustGain, to.dustGain, t);
}

// ------------------------------------------------------------- shape list

type ShapeKind = "ring" | "glassIco" | "glassOct" | "glassDodeca" | "glassTorus" | "glassKnot" | "metalIco" | "metalOct";

type ShapeSpec = {
  id: string;
  /** Which part of the page it belongs to. "avatar" = around the portrait. */
  anchor: SectionKey | "avatar";
  /** Across the screen: -1 = left edge, 0 = centre, 1 = right edge. */
  fx: number;
  /** Down the section: 0 = top, 1 = bottom (the opening screen uses screen heights). */
  fy: number;
  /** Depth: 0 = on the page, negative = behind it, positive = in front. */
  z: number;
  /** Radius in world units (rings around the portrait use the portrait's width instead). */
  size: number;
  kind: ShapeKind;
  /** Lightest device that still gets this shape. */
  tier: SceneTier;
  /** Turning speed around x, y, z in radians per second. */
  spin: [number, number, number];
  /** Starting tilt. */
  tilt?: [number, number, number];
  /** How far it bobs up and down, in world units. */
  bob: number;
  /** Thin rings: 1 = bright, lower = dimmer. */
  glow?: number;
};

/**
 * Every object has a job: the rings halo the portrait, the glass and metal
 * shapes sit at the edges of each section so they never cover text, and the
 * Projects section stays nearly empty so the screenshots are the focus.
 */
const SHAPES: ShapeSpec[] = [
  // --- opening screen: the character's halo and a few objects around it
  { id: "halo", anchor: "avatar", fx: 0, fy: 0.3, z: -0.9, size: 0.56, kind: "ring", tier: "low", spin: [0, 0, 0.12], tilt: [1.15, 0.2, 0], bob: 0.05 },
  { id: "halo-outer", anchor: "avatar", fx: 0, fy: 0.3, z: -1.9, size: 0.7, kind: "ring", tier: "medium", spin: [0, 0, -0.07], tilt: [1.3, -0.35, 0.4], bob: 0.06, glow: 0.45 },
  { id: "home-glass", anchor: "home", fx: -0.78, fy: 0.5, z: 0.7, size: 0.5, kind: "glassIco", tier: "low", spin: [0.25, 0.35, 0.1], bob: 0.12 },
  { id: "home-gem-left", anchor: "home", fx: -0.62, fy: 0.37, z: 0.3, size: 0.55, kind: "glassDodeca", tier: "low", spin: [0.14, 0.22, 0.06], bob: 0.1 },
  { id: "home-gem-right", anchor: "home", fx: 0.63, fy: 0.4, z: -0.4, size: 0.46, kind: "glassDodeca", tier: "medium", spin: [-0.12, 0.2, 0.05], bob: 0.12 },
  { id: "home-metal", anchor: "home", fx: 0.84, fy: 0.5, z: -0.6, size: 0.36, kind: "metalOct", tier: "low", spin: [0.3, -0.4, 0.15], bob: 0.1 },
  { id: "home-torus", anchor: "home", fx: 0.7, fy: 0.66, z: 1.1, size: 0.4, kind: "glassTorus", tier: "medium", spin: [0.35, 0.2, 0], bob: 0.14 },
  { id: "home-metal-small", anchor: "home", fx: -0.9, fy: 0.27, z: -1.4, size: 0.26, kind: "metalIco", tier: "medium", spin: [-0.3, 0.3, 0.2], bob: 0.1 },
  { id: "home-shard", anchor: "home", fx: -0.44, fy: 0.64, z: 1.7, size: 0.2, kind: "glassOct", tier: "high", spin: [0.5, 0.6, 0.2], bob: 0.15 },
  // --- about: far, large and calm
  { id: "about-far", anchor: "about", fx: 0.9, fy: 0.55, z: -2.6, size: 0.7, kind: "glassDodeca", tier: "low", spin: [0.1, 0.16, 0.05], bob: 0.1 },
  { id: "about-ring", anchor: "about", fx: -0.66, fy: 0.72, z: -2, size: 1, kind: "ring", tier: "medium", spin: [0.08, 0.05, 0.1], tilt: [1.0, 0.4, 0.2], bob: 0.08, glow: 0.7 },
  // --- skills: crystalline accents
  { id: "skills-knot", anchor: "skills", fx: 0.8, fy: 0.18, z: -0.4, size: 0.5, kind: "glassKnot", tier: "medium", spin: [0.18, 0.28, 0.05], bob: 0.1 },
  { id: "skills-metal", anchor: "skills", fx: -0.84, fy: 0.52, z: 0.3, size: 0.34, kind: "metalOct", tier: "low", spin: [0.3, 0.4, 0], bob: 0.12 },
  { id: "skills-glass", anchor: "skills", fx: 0.84, fy: 0.8, z: -1.2, size: 0.5, kind: "glassIco", tier: "medium", spin: [0.2, -0.25, 0.1], bob: 0.1 },
  // --- projects: almost empty on purpose
  { id: "projects-ring", anchor: "projects", fx: -0.86, fy: 0.3, z: -3.2, size: 1.3, kind: "ring", tier: "low", spin: [0.05, 0.08, 0.08], tilt: [1.1, 0.3, 0], bob: 0.06, glow: 0.4 },
  { id: "projects-glass", anchor: "projects", fx: 0.88, fy: 0.7, z: -3, size: 0.7, kind: "glassIco", tier: "medium", spin: [0.1, 0.14, 0], bob: 0.08 },
  // --- contact: everything gathers around the call to action
  { id: "contact-orbit", anchor: "contact", fx: 0, fy: 0.452, z: -2.4, size: 2.8, kind: "ring", tier: "low", spin: [0, 0, 0.06], tilt: [1.0, 0.15, 0], bob: 0.05, glow: 0.8 },
  { id: "contact-glass", anchor: "contact", fx: -0.72, fy: 0.34, z: 0.4, size: 0.6, kind: "glassDodeca", tier: "low", spin: [0.2, 0.3, 0.1], bob: 0.12 },
  { id: "contact-metal", anchor: "contact", fx: 0.74, fy: 0.6, z: 0.9, size: 0.42, kind: "metalIco", tier: "low", spin: [-0.25, 0.35, 0.1], bob: 0.12 },
  { id: "contact-torus", anchor: "contact", fx: 0.66, fy: 0.2, z: -1, size: 0.38, kind: "glassTorus", tier: "high", spin: [0.3, 0.25, 0], bob: 0.12 },
];

type ShapeRole = "glass" | "metal" | "ring";
type ShapeMaterial = MeshPhysicalMaterial | MeshStandardMaterial | MeshBasicMaterial;

type LiveShape = {
  index: number;
  spec: ShapeSpec;
  role: ShapeRole;
  /** Placed, scaled and bobbed, but never turned (so the glow halo can always face the screen). */
  group: Group;
  /** Turns inside the group. Holds the mesh and its glowing edges. */
  spinner: Group;
  material: ShapeMaterial;
  edgeMaterial: LineBasicMaterial | null;
  /** Soft round glow behind the shape, only drawn while it is lit up. */
  halo: Mesh;
  haloMaterial: ShaderMaterial;
  /** Brightness of a thin ring when it is not lit up. */
  ringBase: number;
  /** 1 right after a click, fading to 0. */
  pulse: number;
  /** Gentle glow while the pointer is over it. */
  hoverGlow: number;
  /** Page position of the anchor, in CSS pixels. */
  docY: number;
  baseX: number;
  baseY: number;
  baseSize: number;
  angles: [number, number, number];
  phase: number;
  /** When this shape starts to appear in the opening animation (seconds). */
  introDelay: number;
};

// ------------------------------------------------------------- the world

export function createWorld(renderer: WebGLRenderer, quality: SceneQuality): World {
  const scene = new Scene();
  const background = new Color(MOODS.home.bg);
  scene.background = background;
  const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 80);
  camera.position.set(0, 0, CAMERA_DIST);
  const disposables: Array<{ dispose(): void }> = [];
  const track = <T extends { dispose(): void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // ---- reflections: a tiny studio of coloured light panels, baked once
  const environment = buildEnvironment(renderer);
  disposables.push(environment);
  scene.environment = environment.texture;
  scene.environmentIntensity = 1;
  scene.fog = new Fog(PALETTE.obsidian, 13, 32);

  // ---- lights (they ride along with the camera so the lighting never changes as you scroll)
  const rig = new Group();
  scene.add(rig);
  const keyLight = new DirectionalLight(0xffffff, 2);
  keyLight.position.set(3, 4, 8);
  const rimLeft = new DirectionalLight(SCENE.rimBlue, 3);
  rimLeft.position.set(-6, 2, -6);
  const rimRight = new DirectionalLight(SCENE.rimBlueDeep, 3);
  rimRight.position.set(6, 1, -6);
  const hemisphere = new HemisphereLight(SCENE.hemisphereSky, SCENE.hemisphereGround, 0.35);
  for (const light of [keyLight, rimLeft, rimRight]) {
    rig.add(light);
    rig.add(light.target); // aim at the rig's own centre, so the angle stays constant
  }
  rig.add(hemisphere);

  // ---- materials, shared by all shapes
  const glassBase = {
    metalness: 0.05,
    roughness: 0.05,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.7,
    ior: 1.5,
    side: DoubleSide,
    depthWrite: false,
  } as const;
  const glassIce = track(new MeshPhysicalMaterial({ ...glassBase, color: SCENE.glassIce }));
  const glassBlue = track(new MeshPhysicalMaterial({ ...glassBase, color: SCENE.glassBlue }));
  const metal = track(
    new MeshStandardMaterial({
      color: SCENE.glassPearl,
      metalness: 1,
      roughness: 0.2,
      envMapIntensity: 1.5,
      flatShading: true,
    }),
  );
  const ringBright = track(new MeshBasicMaterial({ color: new Color(1, 1, 1), fog: false }));
  const ringDim = track(new MeshBasicMaterial({ color: new Color(1, 1, 1), fog: false }));
  const edgeLines = track(
    new LineBasicMaterial({ color: new Color(1, 1, 1), transparent: true, opacity: 0.55, fog: false }),
  );

  // ---- geometry, shared by all shapes
  const geo = {
    ico: track(new IcosahedronGeometry(1, 0)),
    oct: track(new OctahedronGeometry(1, 0)),
    dodeca: track(new DodecahedronGeometry(1, 0)),
    torus: track(new TorusGeometry(1, 0.34, 18, 52)),
    knot: track(new TorusKnotGeometry(1, 0.24, 120, 16, 2, 3)),
    ring: track(new TorusGeometry(1, 0.011, 8, 128)),
  };
  const edgeGeo = new Map<BufferGeometry, EdgesGeometry>();
  const edgesOf = (geometry: BufferGeometry) => {
    let edges = edgeGeo.get(geometry);
    if (!edges) {
      edges = track(new EdgesGeometry(geometry, 25));
      edgeGeo.set(geometry, edges);
    }
    return edges;
  };

  // ---- the shapes (each has its own materials, so one can light up without the others)
  const allowed = SHAPES.filter((spec) => TIER_RANK[spec.tier] <= TIER_RANK[quality.tier]);
  const random = seededRandom(7);
  const haloGeometry = track(new PlaneGeometry(2, 2));
  const white = new Color(1, 1, 1);

  const recipe = (spec: ShapeSpec): { geometry: BufferGeometry; material: ShapeMaterial; role: ShapeRole; edges: boolean } => {
    switch (spec.kind) {
      case "ring":
        return {
          geometry: geo.ring,
          material: ((spec.glow ?? 1) >= 0.99 ? ringBright : ringDim).clone(),
          role: "ring",
          edges: false,
        };
      case "glassIco":
        return { geometry: geo.ico, material: glassIce.clone(), role: "glass", edges: true };
      case "glassOct":
        return { geometry: geo.oct, material: glassBlue.clone(), role: "glass", edges: true };
      case "glassDodeca":
        return { geometry: geo.dodeca, material: glassIce.clone(), role: "glass", edges: true };
      case "glassTorus":
        return { geometry: geo.torus, material: glassBlue.clone(), role: "glass", edges: false };
      case "glassKnot":
        return { geometry: geo.knot, material: glassBlue.clone(), role: "glass", edges: false };
      case "metalOct":
        return { geometry: geo.oct, material: metal.clone(), role: "metal", edges: false };
      case "metalIco":
        return { geometry: geo.ico, material: metal.clone(), role: "metal", edges: false };
    }
  };

  const shapes: LiveShape[] = allowed.map((spec, index) => {
    const { geometry, material, role, edges } = recipe(spec);
    track(material);
    const group = new Group();
    const spinner = new Group();
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = role === "glass" ? 2 : 1;
    mesh.frustumCulled = false;
    spinner.add(mesh);

    let edgeMaterial: LineBasicMaterial | null = null;
    if (edges && quality.edges) {
      edgeMaterial = track(edgeLines.clone());
      const lines = new LineSegments(edgesOf(geometry), edgeMaterial);
      lines.scale.setScalar(1.002);
      lines.frustumCulled = false;
      lines.renderOrder = 3;
      spinner.add(lines);
    }
    group.add(spinner);

    const haloMaterial = track(
      new ShaderMaterial({
        vertexShader: HALO_VERTEX,
        fragmentShader: HALO_FRAGMENT,
        uniforms: { uColor: { value: new Color(SCENE.accent) }, uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    const halo = new Mesh(haloGeometry, haloMaterial);
    halo.position.z = -0.3;
    halo.renderOrder = 1;
    halo.frustumCulled = false;
    halo.visible = false;
    group.add(halo);

    group.visible = false;
    scene.add(group);
    const tilt = spec.tilt ?? [random() * 3, random() * 3, random() * 3];
    return {
      index,
      spec,
      role,
      group,
      spinner,
      material,
      edgeMaterial,
      halo,
      haloMaterial,
      ringBase: (spec.glow ?? 1) >= 0.99 ? 1.7 : 0.7,
      pulse: 0,
      hoverGlow: 0,
      docY: 0,
      baseX: 0,
      baseY: 0,
      baseSize: spec.size,
      angles: [tilt[0], tilt[1], tilt[2]],
      phase: random() * Math.PI * 2,
      introDelay: 0.15 + index * 0.07,
    };
  });

  // ---- dust and light specks (one draw call)
  const maxParticles = quality.particles;
  const particleGeometry = track(new BufferGeometry());
  {
    const positions = new Float32Array(maxParticles * 3);
    const data = new Float32Array(maxParticles * 4);
    const bokehShare = quality.tier === "low" ? 0 : 0.1;
    for (let i = 0; i < maxParticles; i++) {
      const bokeh = random() < bokehShare;
      positions[i * 3] = random() * 2 - 1;
      positions[i * 3 + 1] = random();
      positions[i * 3 + 2] = bokeh ? 0.8 + random() * 3.2 : -12 + random() * 14;
      data[i * 4] = random(); // seed
      data[i * 4 + 1] = bokeh ? 16 + random() * 22 : 1.8 + random() * 2.6; // size in px
      data[i * 4 + 2] = 0.04 + random() * 0.16; // slow upward drift
      data[i * 4 + 3] = bokeh ? 1 : 0;
    }
    particleGeometry.setAttribute("position", new BufferAttribute(positions, 3));
    particleGeometry.setAttribute("aData", new BufferAttribute(data, 4));
  }
  const particleMaterial = track(
    new ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uCamY: { value: 0 },
        uWindow: { value: VISIBLE_HEIGHT * 3 },
        uHalfW: { value: 4 },
        uDist: { value: CAMERA_DIST },
        uPx: { value: 1 },
        uIntro: { value: 0 },
        uGain: { value: 1 },
        uAspect: { value: 1.6 },
        uWaveA: { value: new Vector4(0, 0, 0, 0) },
        uWaveB: { value: new Vector4(0, 0, 0, 0) },
        uColorA: { value: new Color(SCENE.dustIce) },
        uColorB: { value: new Color(SCENE.dustBlue) },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  const particles = new Points(particleGeometry, particleMaterial);
  particles.frustumCulled = false;
  particles.renderOrder = 0;
  scene.add(particles);

  // ---- sparks that fly out when something is clicked (two click slots, 56 sparks each)
  const SPARKS = 56;
  const burstGeometry = track(new BufferGeometry());
  {
    const data = new Float32Array(SPARKS * 2 * 4);
    const positions = new Float32Array(SPARKS * 2 * 3); // unused by the shader, but a position attribute is required
    for (let i = 0; i < SPARKS * 2; i++) {
      data[i * 4] = random() * Math.PI * 2; // direction
      data[i * 4 + 1] = 0.14 + Math.pow(random(), 1.3) * 0.6; // speed
      data[i * 4 + 2] = 7 + Math.pow(random(), 1.5) * 15; // size in px
      data[i * 4 + 3] = i < SPARKS ? 0 : 1; // click slot
    }
    burstGeometry.setAttribute("position", new BufferAttribute(positions, 3));
    burstGeometry.setAttribute("aBurst", new BufferAttribute(data, 4));
  }
  const burstMaterial = track(
    new ShaderMaterial({
      vertexShader: BURST_VERTEX,
      fragmentShader: BURST_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPx: { value: 1 },
        uAspect: { value: 1.6 },
        uBurstA: { value: new Vector4(0, 0, 0, 0) },
        uBurstB: { value: new Vector4(0, 0, 0, 0) },
        uColor: { value: new Color(SCENE.dustIce) },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: AdditiveBlending,
    }),
  );
  const bursts = new Points(burstGeometry, burstMaterial);
  bursts.frustumCulled = false;
  bursts.renderOrder = 10;
  scene.add(bursts);

  // ---- light beams behind the portrait
  const beamGeometry = track(new PlaneGeometry(1, 1));
  const beams = [
    { x: -0.34, w: 1.7, tilt: 0.2, seed: 0.1, strength: 0.7, side: 0 },
    { x: 0.02, w: 2.4, tilt: -0.02, seed: 0.5, strength: 1, side: 2 },
    { x: 0.36, w: 1.5, tilt: -0.22, seed: 0.9, strength: 0.6, side: 1 },
  ].map((spec) => {
    const material = track(
      new ShaderMaterial({
        vertexShader: BEAM_VERTEX,
        fragmentShader: BEAM_FRAGMENT,
        uniforms: {
          uColor: { value: new Color(SCENE.rimBlue) },
          uTime: { value: 0 },
          uIntensity: { value: 0 },
          uSeed: { value: spec.seed },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
      }),
    );
    const mesh = new Mesh(beamGeometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = 0;
    mesh.rotation.z = spec.tilt;
    mesh.visible = false;
    scene.add(mesh);
    return { spec, mesh, material };
  });

  // ---- state
  const parsed = Object.fromEntries(
    (Object.keys(MOODS) as SectionKey[]).map((key) => [key, parseMood(MOODS[key])]),
  ) as Record<SectionKey, LiveMood>;
  const mood: LiveMood = parseMood(MOODS.home);
  let view: View | null = null;
  let narrow = 1;
  let currentSection: SectionKey = "home";
  let visibleShapes = 0;
  let glowing = 0;
  let hoveredIndex = -1;
  let waveSlot = 0;
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const world: World = {
    scene,
    camera,
    glow: 1,
    layout,
    update,
    setPixelRatio(ratio) {
      particleMaterial.uniforms.uPx.value = ratio;
      burstMaterial.uniforms.uPx.value = ratio;
    },
    setParticleShare(share) {
      particleGeometry.setDrawRange(0, Math.max(0, Math.floor(maxParticles * share)));
    },
    pick(ndcX, ndcY) {
      pointer.set(ndcX, ndcY);
      raycaster.setFromCamera(pointer, camera);
      let best = -1;
      let bestDistance = Infinity;
      for (const shape of shapes) {
        // thin rings are decoration only; the solid shapes are the ones you can light up
        if (shape.role === "ring" || !shape.group.visible) continue;
        // a generous target: a little bigger than the shape, and never tiny
        const radius = Math.max(shape.group.scale.x * 1.3, 0.2);
        if (raycaster.ray.distanceSqToPoint(shape.group.position) > radius * radius) continue;
        const distance = raycaster.ray.origin.distanceToSquared(shape.group.position);
        if (distance < bestDistance) {
          best = shape.index;
          bestDistance = distance;
        }
      }
      return best;
    },
    trigger(index, time) {
      const target = shapes[index];
      if (!target) return;
      target.pulse = 1;
      // the sparkle starts at the shape itself, wherever the click landed on it
      const centre = new Vector3().copy(target.group.position).project(camera);
      world.addWave(centre.x, centre.y, time);
      // the thin rings answer with a softer pulse of their own
      for (const shape of shapes) if (shape.role === "ring") shape.pulse = Math.max(shape.pulse, 0.5);
    },
    setHover(index) {
      hoveredIndex = index;
    },
    addWave(ndcX, ndcY, time) {
      const uniform = waveSlot === 0 ? particleMaterial.uniforms.uWaveA : particleMaterial.uniforms.uWaveB;
      (uniform.value as Vector4).set(ndcX, ndcY, time, 1);
      const burst = waveSlot === 0 ? burstMaterial.uniforms.uBurstA : burstMaterial.uniforms.uBurstB;
      (burst.value as Vector4).set(ndcX, ndcY, time, 1);
      waveSlot = 1 - waveSlot;
    },
    stats() {
      const now = particleMaterial.uniforms.uTime.value as number;
      const active = [particleMaterial.uniforms.uWaveA, particleMaterial.uniforms.uWaveB].filter((u) => {
        const wave = u.value as Vector4;
        return wave.w > 0.5 && now - wave.z < 2.6;
      }).length;
      return {
        shapes: shapes.length,
        visibleShapes,
        particles: particleGeometry.drawRange.count === Infinity ? maxParticles : particleGeometry.drawRange.count,
        section: currentSection,
        glowing,
        activeWaves: active,
        burstTime: Math.round((burstMaterial.uniforms.uTime.value as number) * 100) / 100,
        burstA: (burstMaterial.uniforms.uBurstA.value as Vector4).toArray().map((n: number) => Math.round(n * 100) / 100).join(","),
        burstB: (burstMaterial.uniforms.uBurstB.value as Vector4).toArray().map((n: number) => Math.round(n * 100) / 100).join(","),
      };
    },
    debugToggle(layer, on) {
      if (layer === "bursts") bursts.visible = on;
      else if (layer === "particles") particles.visible = on;
      else if (layer === "beams") for (const beam of beams) beam.mesh.userData.off = !on;
      else for (const shape of shapes) shape.group.userData.off = !on;
    },
    screenPositions() {
      const out: Array<{ id: string; visible: boolean; x: number; y: number; size: number }> = [];
      if (!view) return out;
      const point = new Vector3();
      for (const shape of shapes) {
        point.copy(shape.group.position).project(camera);
        out.push({
          id: shape.spec.id,
          visible: shape.group.visible,
          x: Math.round(((point.x + 1) / 2) * view.width),
          y: Math.round(((1 - point.y) / 2) * view.height),
          size: Math.round(shape.group.scale.x * 1000) / 1000,
        });
      }
      return out;
    },
    dispose() {
      for (const item of disposables) item.dispose();
      for (const beam of beams) beam.material.dispose();
      scene.clear();
    },
  };
  particleGeometry.setDrawRange(0, maxParticles);

  /** Where the Hero starts on the page: 0 normally; lower when the engine intro sits above it. The light beams hang from here. */
  let heroTop = 0;

  /** Page pixels -> world, at the page plane. */
  function layout(next: View): void {
    view = next;
    const { width, height, ppu, bands, avatar } = next;
    heroTop = bands.find((band) => band.key === "home")?.top ?? 0;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    narrow = MathUtils.clamp(width / 1100, 0.45, 1);
    particleMaterial.uniforms.uHalfW.value = width / 2 / ppu;
    particleMaterial.uniforms.uAspect.value = width / height;
    burstMaterial.uniforms.uAspect.value = width / height;

    for (const shape of shapes) {
      const { spec } = shape;
      const depthScale = (CAMERA_DIST - spec.z) / CAMERA_DIST;
      // narrow screens push shapes towards the edges so they never sit on the text
      const fx = width < 768 ? Math.sign(spec.fx || 1) * (0.62 + 0.38 * Math.abs(spec.fx)) : spec.fx;
      let docX = width / 2 + fx * (width / 2);
      let docY = 0;
      let size = spec.size * narrow;

      if (spec.anchor === "avatar") {
        if (!avatar) {
          shape.group.visible = false;
          shape.docY = -1e6;
          continue;
        }
        docX = avatar.x + fx * avatar.width * 0.5;
        docY = avatar.y + spec.fy * avatar.height;
        size = (avatar.width * spec.size) / ppu;
      } else {
        const band = bands.find((b) => b.key === spec.anchor);
        if (!band) {
          shape.docY = -1e6;
          continue;
        }
        const span = spec.anchor === "home" ? height : band.bottom - band.top;
        docY = band.top + spec.fy * span;
      }
      shape.docY = docY;
      shape.baseX = ((docX - width / 2) / ppu) * depthScale;
      shape.baseY = -docY / ppu;
      shape.baseSize = size;
    }

    // light beams start above the top of the screen and hang down behind the portrait
    for (const beam of beams) {
      const spread = avatar ? avatar.width : width * 0.6;
      const centre = avatar ? avatar.x : width / 2;
      const z = -3;
      const depthScale = (CAMERA_DIST - z) / CAMERA_DIST;
      beam.mesh.position.set(
        (((centre + beam.spec.x * spread) - width / 2) / ppu) * depthScale,
        -(heroTop + height * 0.375) / ppu,
        z,
      );
      beam.mesh.scale.set(beam.spec.w * Math.max(narrow, 0.7), (height * 1.25) / ppu, 1);
    }
  }

  function update(frame: FrameState): void {
    if (!view) return;
    const { time, dt, scrollY, pointerX, pointerY, hover, intro } = frame;
    const { height, ppu, bands } = view;
    const centerY = scrollY + height / 2;

    // ---- which mood are we in? Blend across each section boundary.
    const first = bands[0];
    if (first) {
      copyMood(mood, parsed[first.key]);
      currentSection = first.key;
      const zone = height * 0.45;
      for (let i = 1; i < bands.length; i++) {
        const weight = smoothstep(bands[i].top - zone, bands[i].top + zone, centerY);
        if (weight <= 0) break;
        mixMood(mood, parsed[bands[i].key], weight);
        if (weight > 0.5) currentSection = bands[i].key;
      }
    }
    const energy = mood.energy;
    world.glow = mood.glow;

    // ---- camera: follows the scroll, with a gentle dolly and a little pointer parallax
    const camY = -centerY / ppu;
    const dolly = Math.sin(scrollY / (height * 5)) * 0.35 + (1 - intro) * 1.6;
    camera.position.set(pointerX * 0.2, camY - pointerY * 0.1, CAMERA_DIST + dolly);
    camera.rotation.set(0, -pointerX * 0.012, Math.sin(scrollY / (height * 3.2)) * 0.006);
    rig.position.y = camY;

    // ---- lighting follows the mood and the pointer
    const lift = 1 + hover * 0.3;
    const introLight = 0.35 + 0.65 * intro;
    keyLight.color.copy(mood.key);
    keyLight.intensity = mood.keyIntensity * lift * introLight;
    keyLight.position.x = 3 + pointerX * 1.6;
    keyLight.position.y = 4 - pointerY * 1.2;
    rimLeft.color.copy(mood.rimLeft);
    rimRight.color.copy(mood.rimRight);
    rimLeft.intensity = mood.rimIntensity * (1 + hover * 0.4) * introLight;
    rimRight.intensity = mood.rimIntensity * (1 + hover * 0.4) * introLight;
    rimLeft.position.x = -6 + pointerX * 1.2;
    rimRight.position.x = 6 + pointerX * 1.2;
    hemisphere.intensity = 0.2 + 0.25 * energy;
    scene.environmentIntensity = 0.45 + 0.75 * energy;

    background.copy(mood.bg);
    scene.fog?.color.copy(mood.bg);

    // ---- shapes
    visibleShapes = 0;
    glowing = 0;
    const speed = 1 + hover * 0.7;
    const fade = Math.exp(-dt * 1.3);
    const accent = mood.accent;
    for (const shape of shapes) {
      const { spec, group, spinner } = shape;

      // lit up by a click (fades out) or gently by the pointer being over it
      shape.pulse = shape.pulse < 0.01 ? 0 : shape.pulse * fade;
      const hoverTarget = shape.index === hoveredIndex ? 0.35 : 0;
      shape.hoverGlow += (hoverTarget - shape.hoverGlow) * (1 - Math.exp(-dt * 8));
      const lit = Math.max(shape.pulse, shape.hoverGlow);

      // appear as they near the screen, shrink away as they leave it
      const distancePx = Math.abs(shape.docY - centerY);
      const near = 1 - smoothstep(height * 0.5, height * 1.05, distancePx);
      const opening = smoothstep(0, 1, MathUtils.clamp((time - shape.introDelay) / 1.0, 0, 1));
      const scale = shape.baseSize * near * opening * (1 + lit * 0.16);
      if (scale < 0.003 || group.userData.off) {
        group.visible = false;
        continue;
      }
      group.visible = true;
      visibleShapes++;
      if (lit > 0.05) glowing++;
      group.scale.setScalar(scale);
      group.position.set(
        shape.baseX + Math.sin(time * 0.4 + shape.phase) * spec.bob * 0.6,
        shape.baseY + Math.sin(time * 0.55 + shape.phase * 1.3) * spec.bob,
        spec.z,
      );
      shape.angles[0] += spec.spin[0] * dt * speed * (1 + lit * 2);
      shape.angles[1] += spec.spin[1] * dt * speed * (1 + lit * 2);
      shape.angles[2] += spec.spin[2] * dt * speed * (1 + lit * 2);
      // shapes in front lean more towards the pointer than the ones far behind
      const lean = 0.1 + Math.max(0, spec.z) * 0.06;
      spinner.rotation.set(
        shape.angles[0] + pointerY * lean,
        shape.angles[1] + pointerX * lean,
        shape.angles[2],
      );

      // colour and glow (values above 1 are picked up by the glow pass)
      if (shape.role === "ring") {
        const material = shape.material as MeshBasicMaterial;
        const base = shape.ringBase + (shape.ringBase > 1 ? hover * 0.5 : 0);
        material.color.copy(accent).multiplyScalar(base + lit * 2.4);
      } else if (shape.role === "glass") {
        const material = shape.material as MeshPhysicalMaterial;
        material.opacity = Math.min(1, 0.3 + 0.18 * energy + lit * 0.3);
        material.emissive.copy(accent);
        material.emissiveIntensity = lit * 3.2;
      } else {
        const material = shape.material as MeshStandardMaterial;
        material.emissive.copy(accent);
        material.emissiveIntensity = lit * 1.6;
      }
      if (shape.edgeMaterial) {
        shape.edgeMaterial.color.copy(accent).multiplyScalar(1.2 + lit * 3);
        shape.edgeMaterial.opacity = Math.min(1, 0.25 + 0.4 * energy + lit * 0.5);
      }
      const haloOn = shape.role !== "ring" && lit > 0.02;
      shape.halo.visible = haloOn;
      if (haloOn) {
        shape.haloMaterial.uniforms.uOpacity.value = lit * 0.9;
        (shape.haloMaterial.uniforms.uColor.value as Color).copy(accent).lerp(white, 0.35);
        shape.halo.scale.setScalar(2.3 + lit * 1.1);
      }
    }

    // ---- dust and beams
    const uniforms = particleMaterial.uniforms;
    uniforms.uTime.value = time;
    uniforms.uCamY.value = camY;
    uniforms.uIntro.value = smoothstep(0, 0.45, intro);
    uniforms.uGain.value = mood.dustGain;
    burstMaterial.uniforms.uTime.value = time;
    (burstMaterial.uniforms.uColor.value as Color).copy(mood.accent).lerp(white, 0.4);
    (uniforms.uColorA.value as Color).copy(mood.dustA);
    (uniforms.uColorB.value as Color).copy(mood.dustB);

    const heroFade = 1 - smoothstep(height * 0.25, height * 0.95, Math.max(0, scrollY - heroTop));
    for (const beam of beams) {
      const strength = heroFade * beam.spec.strength * smoothstep(0.1, 1, intro);
      beam.mesh.visible = strength > 0.01 && !beam.mesh.userData.off;
      const beamUniforms = beam.material.uniforms;
      beamUniforms.uTime.value = time;
      beamUniforms.uIntensity.value = strength * 0.55;
      (beamUniforms.uColor.value as Color).copy(beam.spec.side === 1 ? mood.rimRight : mood.rimLeft);
    }
  }

  return world;
}

// ------------------------------------------------------------ reflections

/**
 * Builds the reflection map: a dark room lit by a few coloured light panels
 * (violet and electric blue from the sides, a white strip on top, a warm lamp
 * in front). Glass and metal reflect these, which is where their purple and
 * blue highlights come from. It is baked once into a small texture.
 */
function buildEnvironment(renderer: WebGLRenderer): { texture: Texture; dispose(): void } {
  const room = new Scene();
  room.background = new Color(SCENE.roomFloor);
  const trash: Array<{ dispose(): void }> = [];

  const wall = new Mesh(
    new BoxGeometry(24, 24, 24),
    new MeshBasicMaterial({ color: SCENE.roomWall, side: BackSide }),
  );
  room.add(wall);
  trash.push(wall.geometry, wall.material as Material);

  const panel = (
    width: number,
    height: number,
    color: string,
    intensity: number,
    position: [number, number, number],
  ) => {
    const geometry = new PlaneGeometry(width, height);
    const material = new MeshBasicMaterial({
      color: new Color(color).multiplyScalar(intensity),
      side: DoubleSide,
      toneMapped: false,
    });
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
    trash.push(geometry, material);
  };
  panel(7, 11, SCENE.rimBlue, 3.2, [-8, 3, -3]); // blue, left
  panel(6, 11, SCENE.rimBlueDeep, 3.2, [8, 2, -4]); // steel blue, right
  panel(12, 1.4, "#ffffff", 4.5, [0, 9, 2]); // soft white strip on top
  panel(9, 2.4, SCENE.accent, 1.6, [0, -7, 3]); // soft blue glow from below
  panel(3.5, 3.5, "#ffe9d6", 2.6, [3, 1, 10]); // warm lamp in front

  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.02, 0.1, 60);
  generator.dispose();
  for (const item of trash) item.dispose();

  return { texture: target.texture, dispose: () => target.dispose() };
}
