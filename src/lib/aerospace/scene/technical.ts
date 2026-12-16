/**
 * The technical environment that appears as the machine becomes a drawing: exploded-view guides, CAD boxes, the grid
 * floor, buses of circuit traces and the network that wraps into a ring. Ported from the original's
 * Guides / Frames / GridFloor / Pathways / Network components. Shaders, numbers and colours are the original's.
 */

import * as THREE from "three";
import { STAND_FLOOR } from "../engine/build";
import { PALETTE } from "../palette";
import { moduleOffset } from "../story/drivers";
import { buildNetwork } from "../story/graph";
import { MODULE_INFO } from "../story/modules";
import { PIVOT } from "../story/parts";
import type { FrameCtx, SceneModule } from "./context";

/* ------------------------------------------------------------------------------------------------------------- */
/* exploded-view guides                                                                                           */
/* ------------------------------------------------------------------------------------------------------------- */

/**
 * The drawing language of an exploded view: a ring around each module, a centre line through them all, and for each
 * module the path it has travelled, with a tick where it started and where it is now.
 */
export class Guides implements SceneModule {
  readonly group = new THREE.Group();
  private readonly rings: THREE.Group[] = [];
  private readonly mats: THREE.LineBasicMaterial[] = [];
  private readonly ringGeo: THREE.BufferGeometry;
  private readonly axis = new THREE.BufferGeometry();
  private readonly paths: THREE.BufferGeometry[] = [];

  constructor(private readonly scene: THREE.Scene) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a), Math.sin(a), 0));
    }
    this.ringGeo = new THREE.BufferGeometry().setFromPoints(pts);
    this.axis.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3).setUsage(THREE.DynamicDrawUsage));
    const material = (color: string) => {
      const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false });
      this.mats.push(m);
      return m;
    };
    const axisLines = new THREE.LineSegments(this.axis, material(PALETTE.aviationBlue));
    axisLines.frustumCulled = false;
    this.group.add(axisLines);
    for (const m of MODULE_INFO) {
      const ring = new THREE.Group();
      ring.scale.set(m.r + 0.1, m.r + 0.1, 1);
      ring.add(new THREE.LineLoop(this.ringGeo, material(PALETTE.lightBlue)));
      this.rings.push(ring);
      const pathGeo = new THREE.BufferGeometry();
      pathGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(18), 3).setUsage(THREE.DynamicDrawUsage));
      this.paths.push(pathGeo);
      const path = new THREE.LineSegments(pathGeo, material(PALETTE.iceSilver));
      path.frustumCulled = false;
      const holder = new THREE.Group();
      holder.add(ring, path);
      this.group.add(holder);
    }
    this.group.visible = false;
    scene.add(this.group);
  }

  update({ motion }: FrameCtx): void {
    const a = motion.guides;
    this.group.visible = a > 0.005;
    if (!this.group.visible) return;

    let zMin = Infinity;
    let zMax = -Infinity;
    MODULE_INFO.forEach((m, i) => {
      const z0 = m.y + PIVOT;
      const z1 = z0 + moduleOffset(m.module, motion.explode);
      zMin = Math.min(zMin, z1);
      zMax = Math.max(zMax, z1);
      this.rings[i].position.z = z1;
      // path from where the module started to where it is, drawn just above it, with a tick at each end
      const top = m.r + 0.2;
      const t = 0.07;
      const p = this.paths[i].attributes.position as THREE.BufferAttribute;
      p.array.set([0, top, z0, 0, top, z1, 0, top - t, z0, 0, top + t, z0, 0, top - t, z1, 0, top + t, z1]);
      p.needsUpdate = true;
      this.paths[i].setDrawRange(0, Math.abs(z1 - z0) > 0.03 ? 6 : 0);
    });
    const ap = this.axis.attributes.position as THREE.BufferAttribute;
    ap.array.set([0, 0, zMax + 0.8, 0, 0, zMin - 0.8]);
    ap.needsUpdate = true;
    // the original's opacity table gives 0.5 to every one of these lines
    for (const m of this.mats) m.opacity = a * 0.5;
  }

  dispose(): void {
    this.scene.remove(this.group);
    this.ringGeo.dispose();
    this.axis.dispose();
    this.paths.forEach((g) => g.dispose());
    this.mats.forEach((m) => m.dispose());
  }
}

/* ------------------------------------------------------------------------------------------------------------- */
/* CAD boxes                                                                                                      */
/* ------------------------------------------------------------------------------------------------------------- */

/** A CAD-style bounding box around each module, once the machine has become a drawing. */
export class Frames implements SceneModule {
  readonly group = new THREE.Group();
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.LineBasicMaterial[] = [];

  constructor(private readonly scene: THREE.Scene) {
    for (const m of MODULE_INFO) {
      const box = new THREE.BoxGeometry((m.r + 0.12) * 2, (m.r + 0.12) * 2, m.len + 0.1);
      const edges = new THREE.EdgesGeometry(box);
      box.dispose();
      this.geos.push(edges);
      const mat = new THREE.LineBasicMaterial({ color: PALETTE.aviationBlue, transparent: true, opacity: 0, depthWrite: false });
      this.mats.push(mat);
      const lines = new THREE.LineSegments(edges, mat);
      lines.position.set(0, 0, m.y + PIVOT + moduleOffset(m.module, 1));
      this.group.add(lines);
    }
    this.group.visible = false;
    scene.add(this.group);
  }

  update({ motion }: FrameCtx): void {
    const a = motion.floor * (1 - motion.fade);
    this.group.visible = a > 0.005;
    if (!this.group.visible) return;
    for (const m of this.mats) m.opacity = a * 0.3;
  }

  dispose(): void {
    this.scene.remove(this.group);
    this.geos.forEach((g) => g.dispose());
    this.mats.forEach((m) => m.dispose());
  }
}

/* ------------------------------------------------------------------------------------------------------------- */
/* grid floor                                                                                                     */
/* ------------------------------------------------------------------------------------------------------------- */

const GRID_Y = -STAND_FLOOR - 0.0225 + 0.004;

const GRID_VERT = /* glsl */ `
  varying vec2 vXZ;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vXZ = w.xz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const GRID_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vXZ;
  uniform float uTime;
  uniform float uA;
  uniform vec3 uColor;
  uniform vec3 uMajor;

  float grid(vec2 p, float cell, float w) {
    vec2 q = p / cell;
    vec2 fw = max(fwidth(q), vec2(1e-4));
    vec2 d = abs(fract(q - 0.5) - 0.5) / fw;
    return 1.0 - smoothstep(w - 0.5, w + 0.5, min(d.x, d.y));
  }

  void main() {
    float r = length(vXZ - vec2(0.0, -1.2));
    float fade = smoothstep(22.0, 2.0, r);
    float minor = grid(vXZ, 0.5, 0.7);
    float major = grid(vXZ, 2.5, 0.9);
    // a slow ring of light leaves the machine along the floor
    float wave = exp(-pow(r - mod(uTime * 1.6, 24.0), 2.0) * 0.8) * 0.9;
    float a = (minor * 0.07 + major * 0.24 + wave * (minor * 0.3 + major * 0.35)) * fade * uA;
    vec3 col = mix(uColor, uMajor, clamp(major + wave * 0.6, 0.0, 1.0));
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** The floor as a precision grid: fine cells, heavier every fifth, a slow ring moving out from the machine. */
export class GridFloor implements SceneModule {
  private readonly mat: THREE.ShaderMaterial;
  private readonly geo = new THREE.PlaneGeometry(70, 70);
  private readonly mesh: THREE.Mesh;

  constructor(private readonly scene: THREE.Scene) {
    this.mat = new THREE.ShaderMaterial({
      vertexShader: GRID_VERT,
      fragmentShader: GRID_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uA: { value: 0 },
        uColor: { value: new THREE.Color(PALETTE.aviationBlue) },
        uMajor: { value: new THREE.Color(PALETTE.lightBlue) },
      },
    });
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.set(0, GRID_Y, 0);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1;
    scene.add(this.mesh);
  }

  update({ motion, time }: FrameCtx): void {
    const a = motion.floor * (1 - 0.35 * motion.show) * (1 - 0.55 * motion.outro);
    this.mat.uniforms.uA.value = a;
    this.mat.uniforms.uTime.value = time;
    this.mat.visible = a > 0.005;
  }

  dispose(): void {
    this.scene.remove(this.mesh);
    this.geo.dispose();
    this.mat.dispose();
  }
}

/* ------------------------------------------------------------------------------------------------------------- */
/* circuit traces                                                                                                 */
/* ------------------------------------------------------------------------------------------------------------- */

const TRACE_Y = -STAND_FLOOR - 0.0225 + 0.012;

/** Buses of parallel traces across the floor, routed at right angles like a board, with pulses travelling along them. */
const BUSES: { lanes: number; points: [number, number][] }[] = [
  { lanes: 5, points: [[1.9, 3.2], [1.9, -7.4], [5.6, -7.4], [5.6, -12]] },
  { lanes: 4, points: [[-1.9, 3.2], [-1.9, -6.2], [-5.2, -6.2], [-5.2, -12]] },
  { lanes: 3, points: [[3.9, 3.4], [3.9, -2.6], [8.2, -2.6]] },
  { lanes: 3, points: [[-3.9, 3.4], [-3.9, -1.2], [-8.0, -1.2]] },
];
const SPACING = 0.1;

/** Offset an axis-aligned polyline sideways by d, keeping right-angle corners square. */
function offsetPath(points: [number, number][], d: number): [number, number][] {
  const normals = points.slice(0, -1).map(([x0, z0], i) => {
    const [x1, z1] = points[i + 1];
    const dx = Math.sign(x1 - x0);
    const dz = Math.sign(z1 - z0);
    return [-dz, dx] as [number, number];
  });
  return points.map((p, i) => {
    const nIn = normals[i - 1];
    const nOut = normals[i];
    const nx = (nIn?.[0] ?? 0) + (nOut?.[0] ?? 0);
    const nz = (nIn?.[1] ?? 0) + (nOut?.[1] ?? 0);
    return [p[0] + nx * d, p[1] + nz * d];
  });
}

const TRACE_VERT = /* glsl */ `
  attribute float aT;
  attribute float aPhase;
  varying float vT;
  varying float vPhase;
  void main() {
    vT = aT;
    vPhase = aPhase;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const TRACE_FRAG = /* glsl */ `
  precision highp float;
  varying float vT;
  varying float vPhase;
  uniform float uTime;
  uniform float uA;
  uniform vec3 uBase;
  uniform vec3 uPulse;
  void main() {
    float pulse = smoothstep(0.82, 1.0, fract(vT * 0.16 - uTime * 0.32 + vPhase));
    vec3 col = mix(uBase, uPulse, pulse);
    gl_FragColor = vec4(col, uA * (0.24 + 0.76 * pulse));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export class Pathways implements SceneModule {
  private readonly group = new THREE.Group();
  private readonly geo = new THREE.BufferGeometry();
  private readonly dots = new THREE.BufferGeometry();
  private readonly mat: THREE.ShaderMaterial;
  private readonly dotMat: THREE.PointsMaterial;

  constructor(private readonly scene: THREE.Scene) {
    const pos: number[] = [];
    const t: number[] = [];
    const phase: number[] = [];
    const ends: number[] = [];
    BUSES.forEach((bus, bi) => {
      for (let lane = 0; lane < bus.lanes; lane++) {
        const d = (lane - (bus.lanes - 1) / 2) * SPACING;
        const pts = offsetPath(bus.points, d);
        let run = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, z0] = pts[i];
          const [x1, z1] = pts[i + 1];
          const len = Math.hypot(x1 - x0, z1 - z0);
          pos.push(x0, TRACE_Y, z0, x1, TRACE_Y, z1);
          t.push(run, run + len);
          phase.push(lane * 0.17 + bi * 0.31, lane * 0.17 + bi * 0.31);
          run += len;
        }
        const last = pts[pts.length - 1];
        ends.push(last[0], TRACE_Y, last[1]);
      }
    });
    this.geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    this.geo.setAttribute("aT", new THREE.Float32BufferAttribute(t, 1));
    this.geo.setAttribute("aPhase", new THREE.Float32BufferAttribute(phase, 1));
    this.dots.setAttribute("position", new THREE.Float32BufferAttribute(ends, 3));
    this.mat = new THREE.ShaderMaterial({
      vertexShader: TRACE_VERT,
      fragmentShader: TRACE_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uA: { value: 0 },
        uBase: { value: new THREE.Color(PALETTE.aviationBlue) },
        uPulse: { value: new THREE.Color(PALETTE.iceSilver) },
      },
    });
    this.dotMat = new THREE.PointsMaterial({ color: PALETTE.lightBlue, size: 0.1, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false });
    const lines = new THREE.LineSegments(this.geo, this.mat);
    lines.frustumCulled = false;
    const points = new THREE.Points(this.dots, this.dotMat);
    points.frustumCulled = false;
    this.group.add(lines, points);
    scene.add(this.group);
  }

  update({ motion, time }: FrameCtx): void {
    const a = motion.paths * (1 - motion.outro);
    this.mat.uniforms.uA.value = a * 0.9;
    this.mat.uniforms.uTime.value = time;
    this.mat.visible = a > 0.005;
    this.dotMat.opacity = a * 0.85;
    this.dotMat.visible = a > 0.005;
  }

  dispose(): void {
    this.scene.remove(this.group);
    this.geo.dispose();
    this.dots.dispose();
    this.mat.dispose();
    this.dotMat.dispose();
  }
}

/* ------------------------------------------------------------------------------------------------------------- */
/* network ring                                                                                                   */
/* ------------------------------------------------------------------------------------------------------------- */

function dotTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas context unavailable");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.9)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.18)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/** The machine's features, as a graph: they lift off the engine, drift apart, then wrap into a ring. */
export class Network implements SceneModule {
  private readonly group = new THREE.Group();
  private readonly data = buildNetwork();
  private readonly sprite = dotTexture();
  private readonly pointGeo = new THREE.BufferGeometry();
  private readonly lineGeo = new THREE.BufferGeometry();
  private readonly pos: Float32Array;
  private readonly linePos: Float32Array;
  private readonly pointMat: THREE.PointsMaterial;
  private readonly lineMat: THREE.LineBasicMaterial;

  constructor(private readonly scene: THREE.Scene) {
    this.pos = new Float32Array(this.data.count * 3);
    this.pos.set(this.data.A);
    this.pointGeo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.linePos = new Float32Array(this.data.edges.length * 3);
    this.lineGeo.setAttribute("position", new THREE.BufferAttribute(this.linePos, 3).setUsage(THREE.DynamicDrawUsage));
    this.lineMat = new THREE.LineBasicMaterial({ color: PALETTE.aviationBlue, transparent: true, opacity: 0, depthWrite: false });
    this.pointMat = new THREE.PointsMaterial({
      map: this.sprite,
      color: PALETTE.lightBlue,
      size: 0.17,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      alphaTest: 0.01,
    });
    const lines = new THREE.LineSegments(this.lineGeo, this.lineMat);
    lines.frustumCulled = false;
    const points = new THREE.Points(this.pointGeo, this.pointMat);
    points.frustumCulled = false;
    this.group.add(lines, points);
    this.group.visible = false;
    scene.add(this.group);
  }

  /** Number of nodes and edges (reported by the test view). */
  get size(): { nodes: number; edges: number } {
    return { nodes: this.data.count, edges: this.data.edges.length / 2 };
  }

  update({ motion, rawDt }: FrameCtx): void {
    const visible = motion.net > 0.005;
    this.group.visible = visible;
    if (!visible) return;

    const t1 = motion.soft;
    const t2 = motion.show;
    const { A, B, C, edges, count } = this.data;
    const pos = this.pos;
    for (let i = 0; i < count * 3; i++) {
      const ab = A[i] + (B[i] - A[i]) * t1;
      pos[i] = ab + (C[i] - ab) * t2;
    }
    this.pointGeo.attributes.position.needsUpdate = true;
    for (let e = 0; e < edges.length; e++) {
      const n = edges[e] * 3;
      this.linePos[e * 3] = pos[n];
      this.linePos[e * 3 + 1] = pos[n + 1];
      this.linePos[e * 3 + 2] = pos[n + 2];
    }
    this.lineGeo.attributes.position.needsUpdate = true;

    // the ring turns slowly once it has formed
    this.group.rotation.z += rawDt * 0.05 * t2;
    const keep = 1 - motion.outro * 0.85;
    this.pointMat.opacity = motion.net * 0.95 * keep;
    this.lineMat.opacity = motion.net * (0.3 + 0.1 * t2) * keep * (0.35 + 0.65 * Math.max(t1, motion.fade));
  }

  dispose(): void {
    this.scene.remove(this.group);
    this.pointGeo.dispose();
    this.lineGeo.dispose();
    this.sprite.dispose();
    this.pointMat.dispose();
    this.lineMat.dispose();
  }
}
