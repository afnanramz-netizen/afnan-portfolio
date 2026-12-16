/**
 * Real pointer control of the scene, ported from the original's Controls.tsx (drag, orbit, pinch, drift) plus the
 * hover and click picking that React Three Fiber did for the original's meshes.
 *  - Move: the camera drifts toward the cursor (read by the rig).
 *  - Drag, cinematic mode: horizontal turns the engine on its turntable, vertical tilts the viewing angle.
 *  - Drag, interactive mode: orbits the camera, and a two-finger pinch zooms it.
 *  - Hover a component: its glow and label card. Click it: the inspection close-up.
 * Touch keeps vertical gestures for the page, so scrolling is never taken away, and nothing here listens to the wheel.
 */

import * as THREE from "three";
import type { HotMesh } from "./engine-view";
import type { FrameCtx, SceneModule } from "./context";
import type { HotPart } from "../types";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Parts can be hovered and inspected only while the engine is whole and the visitor has control. */
export function canInteract(ctx: Pick<FrameCtx, "motion" | "app">): boolean {
  const { motion, app } = ctx;
  return app.get().phase === "live" && motion.u < 1.35 && motion.explode < 0.02 && motion.mech > 0.5 && !motion.dragging;
}

export class Controls implements SceneModule {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private lead = -1;
  private t = 0;
  private pinchStart = 0;
  private zoomStart = 0;
  private downAt: { x: number; y: number } | null = null;
  private pickQueued: { x: number; y: number } | null = null;
  private readonly cleanup: Array<() => void> = [];
  private ctx: FrameCtx | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly host: HTMLElement,
    private readonly hotMeshes: () => HotMesh[],
  ) {
    const on = (el: EventTarget, type: string, fn: (e: never) => void, opts?: AddEventListenerOptions) => {
      el.addEventListener(type, fn as EventListener, opts);
      this.cleanup.push(() => el.removeEventListener(type, fn as EventListener, opts));
    };
    on(window, "pointermove", this.track, { passive: true });
    on(document, "pointerleave", this.leave);
    on(canvas, "pointerdown", this.down);
    on(canvas, "pointermove", this.move);
    on(canvas, "pointerup", this.up);
    on(canvas, "pointercancel", this.up);
    canvas.style.cursor = "grab";
    canvas.style.touchAction = "pan-y";
  }

  private track = (e: PointerEvent): void => {
    const ctx = this.ctx;
    if (!ctx) return;
    const r = this.host.getBoundingClientRect();
    ctx.motion.px = e.clientX - r.left;
    ctx.motion.py = e.clientY - r.top;
    if (e.pointerType !== "mouse") return;
    ctx.motion.mx = (e.clientX / window.innerWidth) * 2 - 1;
    ctx.motion.my = (e.clientY / window.innerHeight) * 2 - 1;
  };

  private leave = (): void => {
    if (!this.ctx) return;
    this.ctx.motion.mx = 0;
    this.ctx.motion.my = 0;
  };

  private spread(): number {
    const [a, b] = [...this.pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private down = (e: PointerEvent): void => {
    const ctx = this.ctx;
    if (!ctx || ctx.motion.control < 0.5) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // not an active pointer (a synthetic or already-released one): there is nothing to drag
      return;
    }
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 1) {
      this.lead = e.pointerId;
      this.t = performance.now();
      this.downAt = { x: e.clientX, y: e.clientY };
      const m = ctx.motion;
      m.dragging = true;
      m.yawVel = m.elevVel = m.orbitAzVel = m.orbitElVel = 0;
      document.documentElement.classList.add("aero-dragging");
      this.canvas.style.cursor = "grabbing";
      ctx.app.set({ dragging: true, hover: null });
    } else if (this.pointers.size === 2) {
      this.pinchStart = this.spread();
      this.zoomStart = ctx.motion.orbitDist;
    }
  };

  private move = (e: PointerEvent): void => {
    const ctx = this.ctx;
    if (!ctx) return;
    const { motion, app } = ctx;
    const p = this.pointers.get(e.pointerId);
    if (!p) {
      // no button held: this is a hover
      if (!motion.dragging && e.pointerType === "mouse") this.pickQueued = { x: e.clientX, y: e.clientY };
      return;
    }
    if (!motion.dragging) return;
    const interactive = app.get().camMode === "interactive";

    if (this.pointers.size >= 2) {
      p.x = e.clientX;
      p.y = e.clientY;
      if (interactive && this.pinchStart > 0) {
        // fingers apart brings the camera closer
        motion.orbitDist = clamp(this.zoomStart + Math.log(this.pinchStart / Math.max(40, this.spread())), -0.5, 0.45);
      }
      return;
    }
    if (e.pointerId !== this.lead) return;

    const now = performance.now();
    const dt = Math.max(1, now - this.t) / 1000;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;

    if (interactive) {
      const dAz = -dx * 0.2;
      const dEl = e.pointerType === "mouse" ? dy * 0.13 : 0;
      motion.orbitAz += dAz;
      motion.orbitEl = clamp(motion.orbitEl + dEl, -12, 40);
      motion.orbitAzVel = motion.orbitAzVel * 0.6 + (dAz / dt) * 0.4;
      motion.orbitElVel = motion.orbitElVel * 0.6 + (dEl / dt) * 0.4;
    } else {
      const yawStep = dx * 0.0058;
      const elevStep = e.pointerType === "mouse" ? dy * 0.0034 : 0; // touch keeps vertical for scrolling
      motion.yaw += yawStep;
      motion.elev = clamp(motion.elev + elevStep, -0.2, 0.26);
      motion.yawVel = motion.yawVel * 0.6 + (yawStep / dt) * 0.4;
      motion.elevVel = motion.elevVel * 0.6 + (elevStep / dt) * 0.4;
    }
    p.x = e.clientX;
    p.y = e.clientY;
    this.t = now;
  };

  private up = (e: PointerEvent): void => {
    const ctx = this.ctx;
    if (!ctx || !this.pointers.has(e.pointerId)) return;
    const { motion, app } = ctx;
    this.pointers.delete(e.pointerId);
    if (this.canvas.hasPointerCapture(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
    if (this.pointers.size > 0) {
      // one finger of a pinch lifted: carry on with the other as the lead
      this.lead = [...this.pointers.keys()][0];
      this.pinchStart = 0;
      return;
    }
    const wasClick =
      e.type === "pointerup" && this.downAt !== null && Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y) <= 6;
    motion.dragging = false;
    // a held pause before release means no glide
    if (performance.now() - this.t > 90) motion.yawVel = motion.elevVel = motion.orbitAzVel = motion.orbitElVel = 0;
    motion.yawVel = clamp(motion.yawVel, -3.2, 3.2);
    motion.orbitAzVel = clamp(motion.orbitAzVel, -140, 140);
    document.documentElement.classList.remove("aero-dragging");
    app.set({ dragging: false });
    this.canvas.style.cursor = app.get().hover ? "pointer" : "grab";

    // a click (not a drag) on a component inspects it
    if (wasClick && canInteract(ctx)) {
      const part = this.pick(e.clientX, e.clientY);
      if (part) app.set({ selected: part, hover: null });
    }
    this.downAt = null;
  };

  /** Which component is under this screen position, if any. */
  private pick(clientX: number, clientY: number): HotPart | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    const r = this.canvas.getBoundingClientRect();
    this.ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, ctx.camera);
    // test the light stand-ins, placed where the real pieces are right now (they move apart during the story)
    const hot = this.hotMeshes();
    const proxies = hot.map((h) => {
      const proxy = (h.proxy ??= h.make()); // normally made already, during the warm-up
      proxy.matrixWorld.copy(h.mesh.matrixWorld);
      return proxy;
    });
    const hits = this.raycaster.intersectObjects(proxies, false);
    if (!hits.length) return null;
    return hot[proxies.indexOf(hits[0].object as THREE.Mesh)]?.part ?? null;
  }

  update(ctx: FrameCtx): void {
    this.ctx = ctx;
    const queued = this.pickQueued;
    if (!queued) return;
    this.pickQueued = null;
    const { app } = ctx;
    const part = canInteract(ctx) ? this.pick(queued.x, queued.y) : null;
    const current = app.get().hover;
    if (part !== current) app.set({ hover: part });
    this.canvas.style.cursor = ctx.motion.dragging ? "grabbing" : part ? "pointer" : "grab";
  }

  dispose(): void {
    this.cleanup.forEach((fn) => fn());
    this.cleanup.length = 0;
    document.documentElement.classList.remove("aero-dragging");
  }
}
