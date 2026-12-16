/**
 * The one camera controller. Every frame it builds the camera in layers, each easing in and out on its own:
 *   1. the cinematic track, read at the eased story position
 *   2. an inspection close-up when a part is selected
 *   3. the opening move, while the room is lit
 *   4. a small pointer drift
 *   5. the visitor's orbit and zoom, blended in only while the camera is in interactive mode
 * Nothing else writes to the camera, so the two modes can never fight. Ported from the original's Rig.tsx.
 */

import * as THREE from "three";
import { INTRO, blend, sampleTrack, type Pose } from "../story/track";
import { PARTS } from "../story/parts";
import type { HotPart } from "../types";
import type { FrameCtx, SceneModule } from "./context";

const { degToRad, smoothstep, clamp } = THREE.MathUtils;

function focusPose(part: HotPart): Pose {
  const f = PARTS[part].focus;
  return { az: f.az, el: f.el, dist: f.dist, target: f.target, fov: 30, shift: [0.16, 0] };
}

export class Rig implements SceneModule {
  private lastPart: HotPart = "fan";

  update({ motion, app, camera, width, height, time }: FrameCtx): void {
    const st = app.get();
    if (st.selected) this.lastPart = st.selected;

    let pose = sampleTrack(motion.u);
    if (motion.focus > 0.001) pose = blend(pose, focusPose(this.lastPart), smoothstep(motion.focus, 0, 1));
    const reveal = smoothstep(motion.reveal, 0, 1);
    if (reveal < 1) pose = blend(INTRO, pose, reveal);

    const drift = motion.control;
    const b = motion.camBlend;
    const calm = st.reducedMotion;
    // a slow breath in the distance keeps a held frame alive
    const breath = calm ? 0 : Math.sin(time * 0.35) * 0.008;

    const az = pose.az + motion.sx * 5.5 * drift + motion.orbitAz * b;
    const el = pose.el - motion.sy * 3.2 * drift + (motion.elev * 180) / Math.PI + motion.orbitEl * b;
    const tx = pose.target[0] + motion.sx * 0.1 * drift;
    const ty = pose.target[1] - motion.sy * 0.07 * drift;
    const tz = pose.target[2];

    // fit the composition to the window
    const aspect = width / height;
    let [sx, sy] = pose.shift;
    let dist = pose.dist * (1 + breath) * Math.exp(motion.orbitDist * b);
    if (aspect < 1.05) {
      sx = 0;
      sy = -0.2;
      // the pulled-apart machine and the wide finale need more room on a narrow screen
      dist *= (1 + (1.15 - aspect) * 1.25) * (1 + 0.32 * smoothstep(motion.explode, 0.2, 1) + 0.18 * motion.show);
    } else if (aspect < 1.55) {
      sx *= clamp((aspect - 1.05) / 0.5, 0, 1);
      dist *= 1 + (1.55 - aspect) * 0.3;
    }

    const a = degToRad(az);
    const e = degToRad(clamp(el, -4, 70));
    camera.position.set(tx + dist * Math.sin(a) * Math.cos(e), ty + dist * Math.sin(e), tz + dist * Math.cos(a) * Math.cos(e));
    camera.lookAt(tx, ty, tz);
    camera.fov = pose.fov;
    camera.setViewOffset(width, height, -sx * width, sy * height, width, height);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  dispose(): void {
    /* nothing to release */
  }
}
