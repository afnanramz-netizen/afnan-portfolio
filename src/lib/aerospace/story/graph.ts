/**
 * Adapted from Afnan Aerospace Titanium (src/scene/story/graph.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
import { EXPLODE, ENGINE, type ModuleId } from '../engine/build'
import { PIVOT } from './parts'

/**
 * The network the machine becomes. Every node starts on a real feature of the exploded engine (a blade tip,
 * a bolt circle, a flange), then drifts into a free structure, then wraps into a ring.
 * Three position sets share one topology so the morph never tangles.
 */

interface RingSpec {
  module: ModuleId
  y: number
  r: number
  n: number
}

const RINGS: RingSpec[] = [
  { module: 'spinner', y: 0.22, r: 0.257, n: 16 },
  { module: 'spinner', y: 0.15, r: 0.12, n: 8 },
  { module: 'inlet', y: 0.5, r: 1.03, n: 22 },
  { module: 'inlet', y: 0.29, r: 1.11, n: 22 },
  { module: 'inlet', y: 0.1, r: 1.09, n: 22 },
  { module: 'fan', y: 0.0, r: 0.37, n: 22 },
  { module: 'fan', y: -0.05, r: 0.65, n: 22 },
  { module: 'fan', y: -0.24, r: 0.965, n: 22 },
  { module: 'case', y: 0.04, r: 1.09, n: 22 },
  { module: 'case', y: -0.18, r: 1.09, n: 22 },
  { module: 'case', y: -0.34, r: 1.09, n: 22 },
  { module: 'ogv', y: -0.5, r: 0.58, n: 19 },
  { module: 'ogv', y: -0.5, r: 0.82, n: 19 },
  { module: 'ogv', y: -0.5, r: 1.02, n: 19 },
  { module: 'nacelle', y: -0.62, r: 0.99, n: 20 },
  { module: 'nacelle', y: -0.9, r: 0.88, n: 20 },
  { module: 'nacelle', y: -1.12, r: 0.82, n: 20 },
  ...ENGINE.compressorY.map((y) => ({ module: 'compressor' as ModuleId, y, r: 0.42, n: 14 })),
  { module: 'cowl', y: -0.5, r: 0.54, n: 18 },
  { module: 'cowl', y: -1.0, r: 0.55, n: 18 },
  { module: 'cowl', y: -1.5, r: 0.47, n: 18 },
  { module: 'cowl', y: -2.0, r: 0.4, n: 18 },
  { module: 'exhaust', y: -2.45, r: 0.35, n: 14 },
  { module: 'exhaust', y: -2.35, r: 0.17, n: 10 },
]

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0
    return s / 0xffffffff
  }
}

export interface NetworkData {
  count: number
  A: Float32Array
  B: Float32Array
  C: Float32Array
  edges: Uint16Array
}

export function buildNetwork(torusR = 2.75): NetworkData {
  const rand = rng(7)
  const nodes: { x: number; y: number; z: number; ring: number }[] = []
  const ringRanges: [number, number][] = []

  RINGS.forEach((ring, ri) => {
    const start = nodes.length
    for (let i = 0; i < ring.n; i++) {
      const phi = ring.n === 1 ? 0 : (i / ring.n) * Math.PI * 2 + (ri % 2) * 0.12
      // engine space to world: x stays, world y is minus local z, world z is local y plus offsets
      nodes.push({
        x: ring.r * Math.sin(phi),
        y: -ring.r * Math.cos(phi),
        z: ring.y + PIVOT + EXPLODE[ring.module],
        ring: ri,
      })
    }
    ringRanges.push([start, nodes.length])
  })

  const count = nodes.length
  const A = new Float32Array(count * 3)
  const B = new Float32Array(count * 3)
  const C = new Float32Array(count * 3)

  let zmin = Infinity
  let zmax = -Infinity
  for (const n of nodes) {
    zmin = Math.min(zmin, n.z)
    zmax = Math.max(zmax, n.z)
  }
  const zc = (zmin + zmax) / 2

  nodes.forEach((n, i) => {
    A.set([n.x, n.y, n.z], i * 3)

    // free structure: pushed outward, twisted along the axis, with a little scatter
    const twist = (n.z - zc) * 0.16
    const cos = Math.cos(twist)
    const sin = Math.sin(twist)
    const bx = (n.x * cos - n.y * sin) * 1.28 + (rand() - 0.5) * 0.34
    const by = (n.x * sin + n.y * cos) * 1.28 + (rand() - 0.5) * 0.34
    const bz = zc + (n.z - zc) * 0.82 + (rand() - 0.5) * 0.3
    B.set([bx, by, bz], i * 3)

    // showcase: the same lattice wrapped into a ring that faces the camera
    const alpha = ((n.z - zmin) / (zmax - zmin)) * Math.PI * 2 * 0.985 + 0.2
    const beta = Math.atan2(n.y, n.x)
    const rad = Math.min(1.2, Math.hypot(n.x, n.y))
    const tube = 0.22 + 0.62 * (rad / 1.2) + (rand() - 0.5) * 0.05
    const ring = torusR + tube * Math.cos(beta)
    C.set([ring * Math.cos(alpha), ring * Math.sin(alpha), tube * Math.sin(beta) * 1.1], i * 3)
  })

  // edges: around each ring, then between neighbouring rings along the axis
  const edges: number[] = []
  for (const [s, e] of ringRanges) {
    const n = e - s
    if (n > 2) for (let i = 0; i < n; i++) edges.push(s + i, s + ((i + 1) % n))
  }
  const order = [...RINGS.keys()].sort((a, b) => nodes[ringRanges[b][0]].z - nodes[ringRanges[a][0]].z)
  for (let k = 0; k < order.length - 1; k++) {
    const [s1, e1] = ringRanges[order[k]]
    const [s2, e2] = ringRanges[order[k + 1]]
    const n1 = e1 - s1
    const n2 = e2 - s2
    const big = Math.max(n1, n2)
    const step = big > 16 ? 2 : 1
    for (let j = 0; j < big; j += step) {
      const a = s1 + Math.min(n1 - 1, Math.floor((j / big) * n1))
      const b = s2 + Math.min(n2 - 1, Math.floor((j / big) * n2))
      edges.push(a, b)
    }
  }

  return { count, A, B, C, edges: new Uint16Array(edges) }
}
