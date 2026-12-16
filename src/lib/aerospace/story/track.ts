/**
 * Adapted from Afnan Aerospace Titanium (src/cinematic/track.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
import * as THREE from 'three'

/**
 * The camera track. One list of keyframes along the story (u: 0 hero, 1 to 4 the four scenes, 5 the closing frame).
 * Between keys the camera follows a smooth curve, so there are no cuts and no sudden changes of speed.
 * A key marked `hold` comes to rest there: the picture settles at the centre of each scene.
 *
 * Coordinates: the engine's centre is the origin and its axis runs along world Z, the intake facing +Z.
 * az is degrees around the engine from +Z toward +X, el degrees above the horizon.
 * shift is where the subject sits on screen as a fraction of width and height (+x right, +y up).
 */
export interface Pose {
  az: number
  el: number
  dist: number
  target: [number, number, number]
  fov: number
  shift: [number, number]
}

interface Key extends Pose {
  u: number
  hold?: boolean
}

const key = (u: number, az: number, el: number, dist: number, target: [number, number, number], fov: number, shift: [number, number], hold = false): Key => ({
  u, az, el, dist, target, fov, shift, hold,
})

export const TRACK: Key[] = [
  // hero
  key(0.0, 36, 9, 7.5, [0, -0.02, 0.1], 30, [0.2, -0.01], true),
  // scene 1, engineering: a slow approach toward the fan, settling close
  key(0.55, 27, 7, 6.3, [0, 0, 0.45], 30, [0.2, -0.02]),
  key(1.0, 14, 5, 5.7, [0, 0, 0.75], 30, [0.23, -0.02], true),
  key(1.2, 20, 6, 6.0, [0, 0, 0.8], 30, [0.21, -0.02]),
  // scene 2, transformation: along the assembly as it separates, then round the side and back toward the exhaust
  key(1.55, 40, 8, 9.6, [0, 0, 0.5], 30, [0.12, 0.02]),
  key(2.0, 72, 12, 13.0, [0, -0.1, -1.2], 29, [0.06, 0.13], true),
  key(2.35, 100, 9, 11.8, [0, -0.1, -2.2], 31, [0.02, 0.1]),
  // scene 3, software: swing round to the front, rise and widen into the digital space
  key(2.7, 66, 14, 12.2, [0, 0, -1.4], 33, [0.08, 0.1]),
  key(3.0, 38, 17, 12.6, [0, 0, -1.3], 34, [0.14, 0.12], true),
  key(3.5, 16, 10, 14.6, [0, 0.1, -0.5], 33, [0.06, 0.08]),
  // scene 4, creation: wide and level, the whole environment in view
  key(4.0, 0, 5, 16.2, [0, 0.1, 0], 32, [0, 0.05], true),
  key(4.5, -5, 7, 17.4, [0, 0.1, 0], 32, [0, 0.05]),
  // closing frame
  key(5.0, -9, 11, 19.5, [0, 0.2, 0], 32, [0, 0.1], true),
]

/** Opening move, before the room is lit: far, level, a little to one side. */
export const INTRO: Pose = { az: 8, el: 4, dist: 12.5, target: [0, 0, 0.1], fov: 30, shift: [0.2, 0] }

const CHANNELS = 9
const flat = (k: Pose) => [k.az, k.el, k.dist, k.target[0], k.target[1], k.target[2], k.fov, k.shift[0], k.shift[1]]

/** Tangents that never overshoot, and are zero at held keys. */
const tangents: number[][] = (() => {
  const n = TRACK.length
  const vals = TRACK.map(flat)
  const out: number[][] = TRACK.map(() => new Array(CHANNELS).fill(0))
  for (let c = 0; c < CHANNELS; c++) {
    for (let i = 0; i < n; i++) {
      if (TRACK[i].hold || i === 0 || i === n - 1) continue
      const m0 = (vals[i][c] - vals[i - 1][c]) / (TRACK[i].u - TRACK[i - 1].u)
      const m1 = (vals[i + 1][c] - vals[i][c]) / (TRACK[i + 1].u - TRACK[i].u)
      out[i][c] = m0 * m1 <= 0 ? 0 : (2 * m0 * m1) / (m0 + m1)
    }
  }
  return out
})()
const values = TRACK.map(flat)

export function sampleTrack(u: number): Pose {
  const last = TRACK.length - 1
  if (u <= TRACK[0].u) return { ...TRACK[0], target: [...TRACK[0].target], shift: [...TRACK[0].shift] }
  if (u >= TRACK[last].u) return { ...TRACK[last], target: [...TRACK[last].target], shift: [...TRACK[last].shift] }
  let i = 0
  while (u > TRACK[i + 1].u) i++
  const h = TRACK[i + 1].u - TRACK[i].u
  const t = (u - TRACK[i].u) / h
  const t2 = t * t
  const t3 = t2 * t
  const h00 = 2 * t3 - 3 * t2 + 1
  const h10 = t3 - 2 * t2 + t
  const h01 = -2 * t3 + 3 * t2
  const h11 = t3 - t2
  const v = new Array(CHANNELS)
  for (let c = 0; c < CHANNELS; c++) {
    v[c] = h00 * values[i][c] + h10 * h * tangents[i][c] + h01 * values[i + 1][c] + h11 * h * tangents[i + 1][c]
  }
  return { az: v[0], el: v[1], dist: v[2], target: [v[3], v[4], v[5]], fov: v[6], shift: [v[7], v[8]] }
}

export function blend(a: Pose, b: Pose, t: number): Pose {
  const l = THREE.MathUtils.lerp
  return {
    az: l(a.az, b.az, t),
    el: l(a.el, b.el, t),
    dist: l(a.dist, b.dist, t),
    fov: l(a.fov, b.fov, t),
    target: [l(a.target[0], b.target[0], t), l(a.target[1], b.target[1], t), l(a.target[2], b.target[2], t)],
    shift: [l(a.shift[0], b.shift[0], t), l(a.shift[1], b.shift[1], t)],
  }
}
