/**
 * Runs first every frame. Reads the eased story position, the pointer and the opening, and turns them into the plain
 * numbers the rest of the scene reads from `motion`. It is the only place story drivers are computed.
 * Ported from the original's Director.tsx. One change of mechanism: the original's scroll was eased by GSAP's
 * ScrollTrigger (scrub 1.0 s, power3.out); here the same easing is done by `StoryScrub` below, with no library.
 */

import * as THREE from "three";
import { digitalUniforms } from "../engine/materials";
import { spinAt, story } from "../story/drivers";
import { EASE } from "../tween";
import type { FrameCtx, SceneModule } from "./context";

const { damp, clamp, smoothstep } = THREE.MathUtils;

/**
 * GSAP's `scrub: 1` restarts a one-second power3.out tween toward the newest scroll position every time the scroll
 * changes. This does the same, so the story lags the scroll exactly as the original's did.
 */
export class StoryScrub {
  private from = 0;
  private to = 0;
  private t = 1;
  private value = 0;
  /** length of the catch-up tween in seconds (1.0 in the original; 0 with reduced motion = follow exactly) */
  seconds = 1;

  /** newest raw story position (0 to 5) */
  set(raw: number): void {
    if (Math.abs(raw - this.to) > 1e-5) {
      this.from = this.value;
      this.to = raw;
      this.t = 0;
    }
  }

  step(dt: number): number {
    if (this.seconds <= 0) {
      this.value = this.to;
      this.t = 1;
      return this.value;
    }
    this.t = Math.min(1, this.t + dt / this.seconds);
    this.value = this.from + (this.to - this.from) * EASE.power3Out(this.t);
    return this.value;
  }

  /** jump without easing (first position, or a locked test position) */
  snap(raw: number): void {
    this.from = this.to = this.value = raw;
    this.t = 1;
  }
}

export class Director implements SceneModule {
  readonly scrub = new StoryScrub();

  update({ motion, app, dt, tweens }: FrameCtx): void {
    const st = app.get();
    const calm = st.reducedMotion;

    // story position: the scrubbed position, then a touch more smoothing keeps it free of steps
    this.scrub.seconds = calm ? 0 : 1;
    const eased = this.scrub.step(dt);
    motion.target = st.phase === "live" ? eased : 0;
    const prev = motion.u;
    motion.u = damp(motion.u, motion.target, calm ? 60 : 16, dt);
    motion.uVel = (motion.u - prev) / Math.max(dt, 1e-3);
    const u = motion.u;

    const seq = u < 0.5 ? 0 : Math.min(5, Math.round(u));
    if (seq !== st.sequence) app.set({ sequence: seq });

    motion.explode = story.explode(u);
    motion.mech = story.mech(u);
    motion.scan = story.scan(u);
    motion.fade = story.fade(u);
    motion.guides = story.guides(u);
    motion.labelA = story.labels(u);
    motion.floor = story.floor(u);
    motion.paths = story.paths(u);
    motion.net = story.net(u);
    motion.soft = story.soft(u);
    motion.show = story.show(u);
    motion.outro = story.outro(u);
    motion.digital = motion.guides;

    // shared shader uniforms, written once for every material
    digitalUniforms.uScan.value = motion.scan;
    digitalUniforms.uFade.value = motion.fade;

    // nothing to hover once the machine has come apart
    if (st.hover && (u > 1.5 || motion.mech < 0.5)) app.set({ hover: null });

    // pointer, eased, and only once the visitor has control
    const mouseOn = motion.control > 0.5 && !calm;
    const drift = st.camMode === "interactive" ? 0.35 : 1;
    motion.sx = damp(motion.sx, mouseOn ? motion.mx * drift : 0, 2.6, dt);
    motion.sy = damp(motion.sy, mouseOn ? motion.my * drift : 0, 2.6, dt);

    // the two camera modes: the visitor's orbit is blended in and out, never switched
    const interactive = st.camMode === "interactive";
    motion.camBlend = damp(motion.camBlend, interactive ? 1 : 0, calm ? 40 : 3.2, dt);
    if (!interactive && motion.camBlend < 0.002) {
      motion.orbitAz = motion.orbitEl = motion.orbitDist = 0;
      motion.orbitAzVel = motion.orbitElVel = 0;
    }

    // turntable drag momentum (cinematic mode), then rest where it was left
    if (!motion.dragging) {
      motion.yaw += motion.yawVel * dt;
      motion.yawVel *= Math.exp(-4.4 * dt);
      motion.elev = clamp(motion.elev + motion.elevVel * dt, -0.2, 0.26);
      motion.elevVel *= Math.exp(-4 * dt);
      if (Math.abs(motion.yawVel) < 0.0004) motion.yawVel = 0;
      if (Math.abs(motion.elevVel) < 0.0004) motion.elevVel = 0;

      // orbit momentum (interactive mode)
      motion.orbitAz += motion.orbitAzVel * dt;
      motion.orbitEl = clamp(motion.orbitEl + motion.orbitElVel * dt, -12, 40);
      motion.orbitAzVel *= Math.exp(-4.2 * dt);
      motion.orbitElVel *= Math.exp(-4.2 * dt);
    }
    // moving on through the story lets an orbit relax, so each scene still arrives composed
    if (interactive) {
      const relax = Math.exp(-2.4 * Math.abs(u - prev));
      motion.orbitAz *= relax;
      motion.orbitEl *= relax;
      motion.orbitDist *= relax;
    }

    // the turntable eases home as the story moves on, or when a part is inspected
    const away = smoothstep(u, 0.35, 1.15);
    const homeRate = Math.max(away * 1.5, motion.focus * 3);
    if (homeRate > 0 && !motion.dragging) {
      const turn = Math.round(motion.yaw / (Math.PI * 2)) * Math.PI * 2;
      motion.yaw = damp(motion.yaw, turn, homeRate, dt);
      motion.elev = damp(motion.elev, 0, homeRate, dt);
    }

    // inspection close-up, eased
    motion.focus = damp(motion.focus, st.selected ? 1 : 0, calm ? 40 : 3.4, dt);

    // rotors: the speed follows the story
    const base = st.paused || calm ? 0 : spinAt(u) * smoothstep(motion.control, 0, 1);
    motion.fanSpin = damp(motion.fanSpin, base, 2.4, dt);
    motion.fanAngle += motion.fanSpin * dt;
    motion.compAngle += motion.fanSpin * 1.9 * dt;

    tweens.update(dt);
  }

  dispose(): void {
    /* nothing to release */
  }
}
