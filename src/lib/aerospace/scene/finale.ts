/**
 * The creation scene and the room around it: the polished showpiece on its plinth (the engine's own fan and spinner,
 * reusing the engine's geometry), the five small studies hanging behind the ring (decoration, not claims about any
 * project), and the two banks of haze. Ported from the original's Showpiece / Showcase / Atmosphere components.
 */

import * as THREE from "three";
import type { EngineBuild, ModuleId, Piece } from "../engine/build";
import { MaterialLibrary } from "../engine/materials";
import { PALETTE } from "../palette";
import type { FrameCtx, SceneModule } from "./context";

const { smoothstep, lerp } = THREE.MathUtils;

/* ------------------------------------------------------------------------------------------------------------- */
/* showpiece                                                                                                      */
/* ------------------------------------------------------------------------------------------------------------- */

/**
 * The closing object: the engine's own fan and spinner, polished, rebuilt on a plinth at the centre of the ring.
 * The spinner docks onto the hub as the scene arrives. It reuses the engine's geometry; only the finish differs.
 */
export class Showpiece implements SceneModule {
  private readonly root = new THREE.Group();
  private readonly spin = new THREE.Group();
  private readonly spinner = new THREE.Group();
  private readonly fan = new THREE.Group();
  private readonly lib = new MaterialLibrary({ digital: false, polish: 0.85 });
  private readonly plinth: THREE.BufferGeometry;
  private readonly plinthMat: THREE.MeshPhysicalMaterial;
  private readonly glowGeo = new THREE.RingGeometry(1.12, 1.135, 128);
  private readonly glowMat = new THREE.MeshBasicMaterial({ color: PALETTE.lightBlue, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  private readonly spot = new THREE.SpotLight(PALETTE.cloudWhite, 1, 30, 0.5, 1, 1.5);
  private lastOpacity = -1;
  private angle = 0;

  constructor(
    private readonly scene: THREE.Scene,
    build: EngineBuild,
  ) {
    const pieces = build.pieces.filter((p) => p.module === "fan" || p.module === "spinner");
    const byModule = (m: ModuleId) => pieces.filter((p) => p.module === m);
    const make = (piece: Piece): THREE.Mesh => {
      const material = this.lib.get(piece.part, piece.mat);
      let mesh: THREE.Mesh;
      if (piece.instances) {
        const inst = new THREE.InstancedMesh(piece.geo, material, piece.instances.length);
        piece.instances.forEach((m, i) => inst.setMatrixAt(i, m));
        inst.instanceMatrix.needsUpdate = true;
        inst.computeBoundingSphere();
        inst.frustumCulled = false;
        mesh = inst;
      } else mesh = new THREE.Mesh(piece.geo, material);
      mesh.castShadow = piece.cast ?? true;
      mesh.raycast = () => undefined;
      return mesh;
    };
    byModule("spinner").forEach((p) => this.spinner.add(make(p)));
    byModule("fan").forEach((p) => this.fan.add(make(p)));
    this.spin.add(this.spinner, this.fan);
    const upright = new THREE.Group();
    upright.rotation.x = Math.PI / 2;
    upright.scale.setScalar(1.16);
    upright.add(this.spin);
    const lifted = new THREE.Group();
    lifted.position.y = 0.2;
    lifted.add(upright);

    // profile runs along the surface with the solid on its left: bottom outward, then the top back to the axis
    const prof: [number, number][] = [
      [0, -1.4], [1.75, -1.4], [1.75, -1.3], [1.68, -1.27], [1.68, -1.235],
      [1.5, -1.235], [1.49, -1.242], [1.44, -1.242], [1.43, -1.235],
      [1.1, -1.235], [1.09, -1.242], [1.04, -1.242], [1.03, -1.235],
      [0.7, -1.235], [0.69, -1.242], [0.64, -1.242], [0.63, -1.235],
      [0, -1.235],
    ];
    this.plinth = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 128);
    this.plinthMat = new THREE.MeshPhysicalMaterial({ color: PALETTE.iceSilver, metalness: 1, roughness: 0.24 });
    const plinthMesh = new THREE.Mesh(this.plinth, this.plinthMat);
    plinthMesh.receiveShadow = true;
    const glow = new THREE.Mesh(this.glowGeo, this.glowMat);
    glow.position.set(0, -1.228, 0);
    glow.rotation.x = -Math.PI / 2;
    this.spot.position.set(2.8, 5, 6);

    this.root.add(lifted, plinthMesh, glow, this.spot);
    this.root.visible = false;
    scene.add(this.root);
  }

  /**
   * For the start-up warm-up only: show the whole showpiece, semi-transparent and lit by its own spotlight, so the shader
   * variants for "one more light" and "transparent" are compiled before the story first needs them. `endWarm` undoes it.
   */
  beginWarm(): void {
    this.lib.setOpacity(0.5);
    this.plinthMat.transparent = true;
    this.plinthMat.opacity = 0.5;
    this.spot.intensity = 1;
    this.root.visible = true;
  }

  endWarm(): void {
    this.root.visible = false;
    this.lib.setOpacity(1);
    this.plinthMat.transparent = false;
    this.plinthMat.opacity = 1;
    this.spot.intensity = 1;
    this.lastOpacity = -1;
  }

  update({ motion, dt }: FrameCtx): void {
    const k = smoothstep(motion.show, 0.35, 0.9);
    const o = k * (1 - motion.outro);
    this.root.visible = o > 0.01;
    if (!this.root.visible) return;

    if (Math.abs(o - this.lastOpacity) > 0.004) {
      this.lastOpacity = o;
      this.lib.setOpacity(o);
      this.plinthMat.transparent = o < 0.995;
      this.plinthMat.opacity = o;
    }
    this.glowMat.opacity = o * 0.8;
    this.spot.intensity = 150 * o;

    this.angle += dt * 0.3 * (1 - 0.8 * motion.outro);
    this.spin.rotation.y = this.angle;
    // the spinner docks onto the hub, the fan settles forward
    this.spinner.position.y = (1 - k) * 1.1;
    this.fan.position.y = -(1 - k) * 0.18;

    this.root.scale.setScalar(lerp(0.84, 1, k));
    this.root.rotation.y = -0.42 + motion.sx * 0.14;
    this.root.rotation.x = motion.sy * 0.05;
  }

  dispose(): void {
    this.scene.remove(this.root);
    this.root.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.lib.dispose();
    this.plinth.dispose();
    this.plinthMat.dispose();
    this.glowGeo.dispose();
    this.glowMat.dispose();
    this.spot.dispose();
  }
}

/* ------------------------------------------------------------------------------------------------------------- */
/* five studies                                                                                                   */
/* ------------------------------------------------------------------------------------------------------------- */

const STUDY_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Five small studies in code, each its own pattern. They are decoration, not claims about any project. */
const STUDY_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uAlpha;
  uniform float uVar;
  uniform vec3 uBase;
  uniform vec3 uInk;

  float line(float x, float w) { return smoothstep(w, 0.0, abs(x)); }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    p.x *= 1.6;
    float v = 0.0;

    if (uVar < 0.5) {
      float r = length(p);
      v = line(fract(r * 5.0 - uTime * 0.12) - 0.5, 0.05) * smoothstep(1.5, 0.2, r);
    } else if (uVar < 1.5) {
      float a = atan(p.y, p.x);
      float r = length(p);
      v = line(fract(a * 3.4 + r * 2.4 - uTime * 0.08) - 0.5, 0.09) * smoothstep(1.25, 0.18, r) * step(0.16, r);
    } else if (uVar < 2.5) {
      vec2 g = p + 0.14 * vec2(sin(p.y * 4.0 + uTime * 0.35), cos(p.x * 4.0 + uTime * 0.35));
      v = max(line(fract(g.x * 3.5) - 0.5, 0.035), line(fract(g.y * 3.5) - 0.5, 0.035)) * 0.9;
    } else if (uVar < 3.5) {
      float f = sin(p.x * 3.0 + uTime * 0.25) * cos(p.y * 3.0 - uTime * 0.18) + 0.5 * sin((p.x + p.y) * 4.5);
      v = line(fract(f * 1.8) - 0.5, 0.07) * 0.9;
    } else {
      vec2 g = fract(p * 5.0) - 0.5;
      float pulse = 0.5 + 0.5 * sin(uTime * 0.5 + length(floor(p * 5.0)) * 1.3);
      v = smoothstep(0.25 * pulse + 0.06, 0.0, length(g));
    }

    float edge = smoothstep(0.0, 0.03, vUv.x) * smoothstep(0.0, 0.03, 1.0 - vUv.x) * smoothstep(0.0, 0.05, vUv.y) * smoothstep(0.0, 0.05, 1.0 - vUv.y);
    vec3 col = mix(uBase, uInk, v * 0.85);
    gl_FragColor = vec4(col, uAlpha * edge);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const STUDY_FRAMES = [
  { x: -4.6, z: -2.0, ry: 0.32, y: 0.25, v: 0 },
  { x: -2.3, z: -2.7, ry: 0.16, y: -0.15, v: 1 },
  { x: 0, z: -3.0, ry: 0, y: 0.2, v: 2 },
  { x: 2.3, z: -2.7, ry: -0.16, y: -0.15, v: 3 },
  { x: 4.6, z: -2.0, ry: -0.32, y: 0.25, v: 4 },
];

/** A shallow arc of five framed studies hanging behind the ring and the machine. */
export class Showcase implements SceneModule {
  private readonly group = new THREE.Group();
  private readonly plane = new THREE.PlaneGeometry(1.5, 0.94);
  private readonly edge: THREE.BufferGeometry;
  private readonly mats: THREE.ShaderMaterial[] = [];
  private readonly edgeMats: THREE.LineBasicMaterial[] = [];

  constructor(private readonly scene: THREE.Scene) {
    const w = 1.5;
    const h = 0.94;
    this.edge = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-w / 2, -h / 2, 0.001),
      new THREE.Vector3(w / 2, -h / 2, 0.001),
      new THREE.Vector3(w / 2, h / 2, 0.001),
      new THREE.Vector3(-w / 2, h / 2, 0.001),
    ]);
    for (const f of STUDY_FRAMES) {
      const holder = new THREE.Group();
      holder.position.set(f.x, f.y, f.z);
      holder.rotation.y = f.ry;
      holder.scale.setScalar(1.3);
      const mat = new THREE.ShaderMaterial({
        vertexShader: STUDY_VERT,
        fragmentShader: STUDY_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uAlpha: { value: 0 },
          uVar: { value: f.v },
          uBase: { value: new THREE.Color(PALETTE.graphite) },
          uInk: { value: new THREE.Color(PALETTE.lightBlue) },
        },
      });
      const edgeMat = new THREE.LineBasicMaterial({ color: PALETTE.titanium, transparent: true, opacity: 0, depthWrite: false });
      this.mats.push(mat);
      this.edgeMats.push(edgeMat);
      holder.add(new THREE.Mesh(this.plane, mat), new THREE.LineLoop(this.edge, edgeMat));
      this.group.add(holder);
    }
    this.group.visible = false;
    scene.add(this.group);
  }

  update({ motion, time }: FrameCtx): void {
    const a = motion.show * (1 - motion.outro);
    this.group.visible = a > 0.01;
    if (!this.group.visible) return;
    STUDY_FRAMES.forEach((_, i) => {
      // a staggered arrival
      const k = smoothstep(a, 0.25 + i * 0.07, 0.75 + i * 0.05);
      this.mats[i].uniforms.uTime.value = time;
      this.mats[i].uniforms.uAlpha.value = k;
      this.edgeMats[i].opacity = k * 0.8;
    });
    // a gentle float
    this.group.children.forEach((c, i) => {
      c.position.y = STUDY_FRAMES[i].y + Math.sin(time * 0.5 + i * 1.3) * 0.04;
    });
  }

  dispose(): void {
    this.scene.remove(this.group);
    this.plane.dispose();
    this.edge.dispose();
    this.mats.forEach((m) => m.dispose());
    this.edgeMats.forEach((m) => m.dispose());
  }
}

/* ------------------------------------------------------------------------------------------------------------- */
/* haze (high tier only)                                                                                          */
/* ------------------------------------------------------------------------------------------------------------- */

/** A soft cloud texture, painted once from overlapping radial gradients. */
function hazeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas context unavailable");
  let s = 21;
  const rnd = () => ((s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0) / 0xffffffff);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const r = 30 + rnd() * 70;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(255,255,255,${0.05 + rnd() * 0.09})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Depth in the room: two slow banks of haze far behind the machine. They thin out as the world turns digital. */
export class Atmosphere implements SceneModule {
  private readonly tex = hazeTexture();
  private readonly geoA = new THREE.PlaneGeometry(46, 24);
  private readonly geoB = new THREE.PlaneGeometry(30, 16);
  private readonly matA = new THREE.MeshBasicMaterial({ map: this.tex, color: PALETTE.aviationBlue, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  private readonly matB = new THREE.MeshBasicMaterial({ map: this.tex, color: PALETTE.titanium, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  private readonly a = new THREE.Mesh(this.geoA, this.matA);
  private readonly b = new THREE.Mesh(this.geoB, this.matB);

  constructor(private readonly scene: THREE.Scene) {
    this.a.position.set(3, 1, -13);
    this.b.position.set(-4, 0.5, -8);
    this.b.scale.set(-1, 1, 1);
    scene.add(this.a, this.b);
  }

  update({ motion, rawDt }: FrameCtx): void {
    const calm = motion.control < 0.5;
    const k = (1 - 0.7 * motion.floor) * (1 - 0.5 * motion.outro);
    this.matA.opacity = 0.2 * k;
    this.matB.opacity = 0.14 * k;
    if (!calm) this.tex.offset.x = (this.tex.offset.x + rawDt * 0.0016) % 1;
  }

  dispose(): void {
    this.scene.remove(this.a, this.b);
    this.tex.dispose();
    this.geoA.dispose();
    this.geoB.dispose();
    this.matA.dispose();
    this.matB.dispose();
  }
}
