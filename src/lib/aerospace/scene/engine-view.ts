/**
 * The engine in the scene: one group per module (so the modules can slide apart along the axis), rotor groups inside
 * them, the hover / selection glow, and where the four component markers and the module name tags sit on screen.
 * Ported from the original's Engine.tsx.
 */

import * as THREE from "three";
import { moduleOffset } from "../story/drivers";
import { MODULE_INFO } from "../story/modules";
import { HOT_PARTS, PARTS, PIVOT } from "../story/parts";
import type { EngineBuild, ModuleId, Piece } from "../engine/build";
import type { MaterialLibrary } from "../engine/materials";
import { pickProxy } from "./pick-proxy";
import type { HotPart } from "../types";
import type { FrameCtx, SceneModule } from "./context";

export const MODULES: ModuleId[] = ["spinner", "inlet", "fan", "case", "ogv", "nacelle", "compressor", "cowl", "exhaust", "stand"];

const noRaycast = () => undefined;

/** One mesh of the engine, remembered so the pointer can pick it. */
export interface HotMesh {
  mesh: THREE.Mesh;
  part: HotPart;
  /** the cheap stand-in the pointer is tested against (see pick-proxy.ts); made during the warm-up, a few at a time */
  proxy: THREE.Mesh | null;
  make: () => THREE.Mesh;
}

export class EngineView implements SceneModule {
  readonly root = new THREE.Group();
  /** the meshes the pointer can hover and click (everything except the stand and parts marked inert) */
  readonly hot: HotMesh[] = [];
  private readonly yaw = new THREE.Group();
  private readonly moduleGroups = new Map<ModuleId, THREE.Group>();
  private readonly fanSpin: THREE.Group[] = [];
  private readonly compSpin: THREE.Group[] = [];
  private readonly meshes: THREE.Mesh[] = [];
  private readonly labelAnchors = new Map<ModuleId, THREE.Object3D>();
  private readonly partAnchors = new Map<HotPart, THREE.Object3D>();
  private readonly glow: Record<HotPart, number> = { fan: 0, compressor: 0, spinner: 0, housing: 0 };
  private readonly tmp = { p: new THREE.Vector3(), n: new THREE.Vector3(), q: new THREE.Quaternion(), c: new THREE.Vector3(), w: new THREE.Vector3() };

  constructor(
    private readonly scene: THREE.Scene,
    build: EngineBuild,
    private readonly lib: MaterialLibrary,
  ) {
    // the axis is local Y; stand it along world Z so the intake faces the camera
    const upright = new THREE.Group();
    upright.rotation.x = Math.PI / 2;
    const pivot = new THREE.Group();
    pivot.position.y = PIVOT;
    upright.add(pivot);
    this.yaw.add(upright);
    this.root.add(this.yaw);

    const grouped = new Map<ModuleId, { still: Piece[]; fan: Piece[]; comp: Piece[] }>();
    for (const m of MODULES) grouped.set(m, { still: [], fan: [], comp: [] });
    for (const p of build.pieces) {
      const g = grouped.get(p.module);
      if (!g) continue;
      (p.spin === "fan" ? g.fan : p.spin === "compressor" ? g.comp : g.still).push(p);
    }

    for (const m of MODULES) {
      const g = new THREE.Group();
      this.moduleGroups.set(m, g);
      pivot.add(g);
      const parts = grouped.get(m);
      if (!parts) continue;
      parts.still.forEach((p) => g.add(this.mesh(p)));
      if (parts.fan.length) {
        const fg = new THREE.Group();
        parts.fan.forEach((p) => fg.add(this.mesh(p)));
        g.add(fg);
        this.fanSpin.push(fg);
      }
      if (parts.comp.length) {
        const cg = new THREE.Group();
        parts.comp.forEach((p) => cg.add(this.mesh(p)));
        g.add(cg);
        this.compSpin.push(cg);
      }
      for (const info of MODULE_INFO.filter((i) => i.module === m)) {
        const a = new THREE.Object3D();
        a.position.set(0, info.y, -(info.r + 0.08));
        g.add(a);
        this.labelAnchors.set(info.module, a);
      }
      for (const part of HOT_PARTS.filter((p) => PARTS[p].anchor.module === m)) {
        const a = new THREE.Object3D();
        a.position.set(...PARTS[part].anchor.pos);
        g.add(a);
        this.partAnchors.set(part, a);
      }
    }
    scene.add(this.root);
  }

  private mesh(piece: Piece): THREE.Mesh {
    const material = this.lib.get(piece.part, piece.mat);
    const hot = piece.part !== "stand" && !piece.inert;
    let mesh: THREE.Mesh;
    if (piece.instances) {
      const inst = new THREE.InstancedMesh(piece.geo, material, piece.instances.length);
      piece.instances.forEach((m, i) => inst.setMatrixAt(i, m));
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      inst.frustumCulled = false;
      mesh = inst;
    } else {
      mesh = new THREE.Mesh(piece.geo, material);
    }
    mesh.castShadow = piece.cast ?? true;
    mesh.receiveShadow = piece.receive ?? true;
    mesh.name = piece.key;
    if (hot) this.hot.push({ mesh, part: piece.part as HotPart, proxy: null, make: () => pickProxy(piece.geo, piece.instances) });
    mesh.raycast = noRaycast;
    this.meshes.push(mesh);
    return mesh;
  }

  /** make the pointer's stand-in shapes, giving the browser a turn whenever `breathe` says so */
  async preparePicking(breathe: () => Promise<void>): Promise<void> {
    for (const h of this.hot) {
      h.proxy ??= h.make();
      await breathe();
    }
  }

  update({ motion, app, dt, camera, width, height }: FrameCtx): void {
    const st = app.get();
    this.yaw.rotation.y = motion.yaw;

    // modules slide apart along the axis, one after another
    for (const m of MODULES) {
      const g = this.moduleGroups.get(m);
      if (g) g.position.y = moduleOffset(m, motion.explode);
    }
    // rotors
    for (const g of this.fanSpin) g.rotation.y = motion.fanAngle;
    for (const g of this.compSpin) g.rotation.y = motion.compAngle;

    // hover and selection glow, eased
    for (const part of HOT_PARTS) {
      const target = st.selected === part ? 0.16 : st.hover === part ? 0.1 : 0;
      const next = THREE.MathUtils.damp(this.glow[part], target, 9, dt);
      if (Math.abs(next - this.glow[part]) > 0.0005) {
        this.glow[part] = next;
        this.lib.setGlow(part, next);
      }
    }

    const { p, n, q, c, w } = this.tmp;
    camera.updateMatrixWorld();
    this.root.updateMatrixWorld(true);

    // where the module name tags sit on screen, for the exploded view
    for (const info of MODULE_INFO) {
      const obj = this.labelAnchors.get(info.module);
      if (!obj) continue;
      obj.getWorldPosition(p);
      p.project(camera);
      const l = (motion.labels[info.module] ??= { x: 0, y: 0, a: 0 });
      l.x = (p.x * 0.5 + 0.5) * width;
      l.y = (-p.y * 0.5 + 0.5) * height;
      l.a = p.z < 1 ? 1 : 0;
    }

    // where the component markers sit on screen, and how squarely each faces the camera
    for (const part of HOT_PARTS) {
      const obj = this.partAnchors.get(part);
      if (!obj) continue;
      obj.getWorldPosition(w);
      n.set(...PARTS[part].anchor.normal).applyQuaternion(obj.getWorldQuaternion(q));
      c.copy(camera.position).sub(w).normalize();
      const facing = THREE.MathUtils.smoothstep(n.dot(c), 0.02, 0.38);
      w.project(camera);
      const mk = motion.markers[part];
      mk.x = (w.x * 0.5 + 0.5) * width;
      mk.y = (-w.y * 0.5 + 0.5) * height;
      mk.facing = w.z < 1 ? facing : 0;
    }
  }

  /** The module groups, for the start-up warm-up (each is drawn once, alone, so its data reaches the graphics card in small steps). */
  moduleGroupList(): THREE.Object3D[] {
    return [...this.moduleGroups.values()];
  }

  /** Every mesh of the engine with its instance count and triangles, for the test view's cross-check with the original. */
  describe(): { name: string; part: string; instances: number; triangles: number }[] {
    return this.meshes.map((m) => {
      const g = m.geometry;
      const per = (g.index ? g.index.count : g.attributes.position.count) / 3;
      const inst = (m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh).count : 1;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      return { name: m.name, part: String(mat.userData?.part ?? ""), instances: inst, triangles: Math.round(per * inst) };
    });
  }

  /** Triangles in the engine's own meshes (one pass), for the test view's cross-check against the original. */
  countTriangles(): number {
    let total = 0;
    for (const m of this.meshes) {
      const g = m.geometry;
      const count = g.index ? g.index.count : g.attributes.position.count;
      total += (count / 3) * ((m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh).count : 1);
    }
    return Math.round(total);
  }

  dispose(): void {
    this.scene.remove(this.root);
    for (const m of this.meshes) {
      if ((m as THREE.InstancedMesh).isInstancedMesh) (m as THREE.InstancedMesh).dispose();
    }
    this.meshes.length = 0;
    this.hot.length = 0;
    // geometries are owned by the EngineBuild; materials by the MaterialLibrary (both disposed by the runtime)
  }
}
