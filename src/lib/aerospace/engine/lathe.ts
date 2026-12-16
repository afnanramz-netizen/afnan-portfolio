/**
 * Adapted from Afnan Aerospace Titanium (src/scene/engine/lathe.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
import * as THREE from 'three'

/** A profile point: [radius, height along the axis]. The engine axis is local +Y, the intake faces +Y. */
export type P = [number, number]

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
export const smooth = (t: number) => {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}
export const rad = (d: number) => (d * Math.PI) / 180

/** Split long segments so a lathe's V coordinate follows arc length and details stay round. */
export function resample(points: P[], maxLen: number): P[] {
  const out: P[] = [points[0]]
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]
    const [x1, y1] = points[i]
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / maxLen))
    for (let k = 1; k <= n; k++) out.push([lerp(x0, x1, k / n), lerp(y0, y1, k / n)])
  }
  return out
}

/**
 * Revolve a profile about Y.
 * Normals face the way the profile's left-hand side points: travel up (+Y) on an outer
 * wall for an outward-facing surface, travel down (-Y) on an inner wall for one that faces the axis.
 */
export function lathe(points: P[], segments = 160, maxLen = 0.02, phiStart = 0, phiLength = Math.PI * 2) {
  const fine = maxLen > 0 ? resample(points, maxLen) : points
  return new THREE.LatheGeometry(
    fine.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
    phiStart,
    phiLength,
  )
}

/** A circular bead around the axis: a ring, a seal lip, a bolt-flange edge. */
export function bead(R: number, y: number, t: number, segments = 160, n = 14, phiStart = 0, phiLength = Math.PI * 2) {
  const pts: P[] = []
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    pts.push([R + t * Math.cos(a), y + t * Math.sin(a)])
  }
  return lathe(pts, segments, 0, phiStart, phiLength)
}

/** A rounded lip: half a circle swept from angle a0 to a1 about (cr, cy). */
export function arc(cr: number, cy: number, R: number, a0: number, a1: number, steps = 14): P[] {
  const out: P[] = []
  for (let i = 0; i <= steps; i++) {
    const a = lerp(a0, a1, i / steps)
    out.push([cr + R * Math.cos(a), cy + R * Math.sin(a)])
  }
  return out
}

/** The angular window cut out of the cowls so the compressor shows. All angles in radians, lathe convention. */
export const WINDOW = {
  center: rad(128),
  length: rad(112),
}
export const windowArc = (extra = 0) => ({
  phiStart: WINDOW.center + WINDOW.length / 2 - extra,
  phiLength: Math.PI * 2 - WINDOW.length + extra * 2,
})
