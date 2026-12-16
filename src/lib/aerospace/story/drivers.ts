/**
 * Adapted from Afnan Aerospace Titanium (src/cinematic/drivers.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
import * as THREE from 'three'
import { EXPLODE, type ModuleId } from '../engine/build'

const { smoothstep, lerp } = THREE.MathUtils
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Story drivers: plain functions of the story position u.
 *   0 hero · 1 engineering · 2 transformation · 3 software · 4 creation · 5 closing frame
 * Everything the scene does between scenes is a number from here, so the camera, the machine,
 * the digital layers, the light and the sound all stay in step.
 */
export const story = {
  /** overall separation 0..1; each module takes its own slice of it, see moduleOffset */
  explode: (u: number) => smoothstep(u, 1.12, 2.05),
  /** world Z of the front that turns metal into grid: starts ahead of the intake, ends behind the exhaust */
  scan: (u: number) => {
    const t = smoothstep(u, 2.3, 3.0)
    if (t <= 0) return 99
    if (t >= 1) return -99
    return lerp(3.6, -6.6, ease(t))
  },
  /** the grid dissolves into the ring */
  fade: (u: number) => smoothstep(u, 3.3, 3.95),
  /** the machine is still solid enough to be hovered and inspected */
  mech: (u: number) => 1 - smoothstep(u, 1.2, 1.5),
  /** exploded-view guides and module labels */
  guides: (u: number) => smoothstep(u, 1.35, 1.8) * (1 - smoothstep(u, 2.95, 3.4)),
  labels: (u: number) => smoothstep(u, 1.5, 1.85) * (1 - smoothstep(u, 2.3, 2.6)),
  /** the digital floor, boxes and pathways */
  floor: (u: number) => smoothstep(u, 2.35, 3.05),
  paths: (u: number) => smoothstep(u, 2.7, 3.2) * (1 - 0.65 * smoothstep(u, 3.7, 4.2)),
  /** nodes, their drift into a free structure, and their wrap into the ring */
  net: (u: number) => smoothstep(u, 2.45, 3.0),
  soft: (u: number) => smoothstep(u, 3.0, 3.5),
  show: (u: number) => smoothstep(u, 3.55, 4.15),
  /** the closing frame: everything quietens */
  outro: (u: number) => smoothstep(u, 4.55, 5.0),
}

/**
 * Modules leave in a controlled order, front to back, each over its own stretch of the separation,
 * so the eye can follow one piece at a time while the camera travels along the assembly.
 */
const WINDOWS: Record<ModuleId, [number, number]> = {
  spinner: [0.0, 0.34],
  inlet: [0.08, 0.44],
  fan: [0.18, 0.56],
  case: [0.28, 0.62],
  ogv: [0.34, 0.7],
  nacelle: [0.44, 0.8],
  compressor: [0.52, 0.88],
  cowl: [0.62, 0.96],
  exhaust: [0.7, 1.0],
  stand: [0, 1],
}

export function moduleProgress(m: ModuleId, e: number) {
  if (m === 'stand') return 0
  const [a, b] = WINDOWS[m]
  return ease(THREE.MathUtils.clamp((e - a) / (b - a), 0, 1))
}

/** Where a module sits along the axis for a separation e, in engine units. */
export const moduleOffset = (m: ModuleId, e: number) => EXPLODE[m] * moduleProgress(m, e)

/** How fast the rotors turn at a point in the story. The machine winds down as it comes apart. */
export function spinAt(u: number) {
  const base = 0.5
  const apart = smoothstep(u, 1.2, 1.9)
  const digital = smoothstep(u, 2.45, 3.0)
  return base * (1 - 0.78 * apart + 0.7 * digital * (1 - smoothstep(u, 3.5, 4.0)))
}
