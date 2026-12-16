/**
 * Adapted from Afnan Aerospace Titanium (src/scene/engine/airfoil.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
import * as THREE from 'three'
import { lerp } from './lathe'

/**
 * One blade or vane, lofted from airfoil sections along +X (radial).
 * Section frame: Y is axial (intake side is +Y), Z is tangential.
 * The blade is built at angle 0; instance it around Y.
 */
export interface BladeSpec {
  rootR: number
  tipR: number
  /** stations along the span, including the embedded root */
  stations?: number
  /** points per airfoil surface */
  surface?: number
  chord: (s: number) => number
  /** thickness over chord */
  thick: (s: number) => number
  camber: (s: number) => number
  /** angle of the chord line from the axis, radians */
  stagger: (s: number) => number
  /** axial shift of the section, positive is toward the intake */
  sweep?: (s: number) => number
  /** tangential shift of the section */
  lean?: (s: number) => number
  /** root fillet: how far up the span it fades, and how much it fattens */
  flare?: { span: number; chord: number; thick: number }
  /** how far the first station sits inside the hub */
  embed?: number
  /** > 1 packs stations near the root, where the fillet needs them */
  cluster?: number
  /** round the tip off over the last two stations */
  roundTip?: boolean
}

const halfThickness = (x: number, t: number) =>
  5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4)

const camberLine = (x: number, m: number, p = 0.42) =>
  x < p
    ? (m / (p * p)) * (2 * p * x - x * x)
    : (m / (1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x)

export function buildBlade(spec: BladeSpec): THREE.BufferGeometry {
  const NA = spec.surface ?? 24
  const count = spec.stations ?? 28
  const embed = spec.embed ?? 0.03
  const cluster = spec.cluster ?? 1.3
  const ringSize = NA * 2 - 1

  const xs: number[] = []
  for (let i = 0; i <= NA; i++) xs.push(0.5 * (1 - Math.cos((Math.PI * i) / NA)))
  const ring: { x: number; side: 1 | -1 }[] = []
  for (let i = 0; i <= NA; i++) ring.push({ x: xs[i], side: 1 })
  for (let i = NA - 1; i >= 1; i--) ring.push({ x: xs[i], side: -1 })

  const r0 = spec.rootR - embed
  const span = spec.tipR - r0
  const rows: { r: number; s: number; chordK: number; thickK: number }[] = []
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1)
    const r = r0 + Math.pow(t, cluster) * span
    const s = Math.min(1, Math.max(0, (r - spec.rootR) / (spec.tipR - spec.rootR)))
    const d = Math.max(0, r - spec.rootR)
    const f = spec.flare ? Math.exp(-d / spec.flare.span) : 0
    rows.push({
      r,
      s,
      chordK: 1 + (spec.flare?.chord ?? 0) * f,
      thickK: 1 + (spec.flare?.thick ?? 0) * f,
    })
  }
  if (spec.roundTip) {
    const tip = rows[rows.length - 1]
    rows.push({ ...tip, r: tip.r + 0.004, chordK: tip.chordK * 0.985, thickK: tip.thickK * 0.55 })
    rows.push({ ...tip, r: tip.r + 0.008, chordK: tip.chordK * 0.96, thickK: tip.thickK * 0.16 })
  }

  const positions: number[] = []
  const uvs: number[] = []
  const centers: THREE.Vector3[] = []

  rows.forEach((row, si) => {
    const s = row.s
    const beta = spec.stagger(s)
    const cosB = Math.cos(beta)
    const sinB = Math.sin(beta)
    const chord = spec.chord(s) * row.chordK
    const thick = spec.thick(s) * row.thickK
    const camber = spec.camber(s)
    const sweep = spec.sweep?.(s) ?? 0
    const lean = spec.lean?.(s) ?? 0
    const center = new THREE.Vector3()
    ring.forEach((pt, ri) => {
      const yc = camberLine(pt.x, camber)
      const yt = halfThickness(pt.x, thick)
      const cx = (pt.x - 0.4) * chord
      const cy = (yc + pt.side * yt) * chord
      // the chord runs from the leading edge (toward the intake) to the trailing edge (downstream)
      const y = -cx * cosB + cy * sinB + sweep
      const z = cx * sinB + cy * cosB + lean
      positions.push(row.r, y, z)
      uvs.push(ri / ringSize, si / (rows.length - 1))
      center.add(new THREE.Vector3(row.r, y, z))
    })
    centers.push(center.divideScalar(ring.length))
  })

  const indices: number[] = []
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < ringSize; j++) {
      const a = i * ringSize + j
      const b = i * ringSize + ((j + 1) % ringSize)
      const c = (i + 1) * ringSize + j
      const d = (i + 1) * ringSize + ((j + 1) % ringSize)
      indices.push(a, c, b, b, c, d)
    }
  }

  // face outward, whatever the handedness of the construction
  const vec = (k: number) => new THREE.Vector3(positions[k * 3], positions[k * 3 + 1], positions[k * 3 + 2])
  const mid = Math.floor(rows.length / 2)
  const probe = (mid * ringSize + 3) * 6
  const n = new THREE.Vector3()
    .subVectors(vec(indices[probe + 1]), vec(indices[probe]))
    .cross(new THREE.Vector3().subVectors(vec(indices[probe + 2]), vec(indices[probe])))
  if (n.dot(new THREE.Vector3().subVectors(vec(indices[probe]), centers[mid])) < 0) {
    for (let k = 0; k < indices.length; k += 3) {
      const t = indices[k + 1]
      indices[k + 1] = indices[k + 2]
      indices[k + 2] = t
    }
  }

  // flat cap on the tip
  const lastBase = (rows.length - 1) * ringSize
  const capCenter = positions.length / 3
  const cc = centers[centers.length - 1]
  positions.push(cc.x, cc.y, cc.z)
  uvs.push(0.5, 1)
  const capStart = positions.length / 3
  for (let j = 0; j < ringSize; j++) {
    const v = vec(lastBase + j)
    positions.push(v.x, v.y, v.z)
    uvs.push(j / ringSize, 1)
  }
  const cap: number[] = []
  for (let j = 0; j < ringSize; j++) cap.push(capCenter, capStart + j, capStart + ((j + 1) % ringSize))
  const cn = new THREE.Vector3()
    .subVectors(vec(cap[1]), vec(cap[0]))
    .cross(new THREE.Vector3().subVectors(vec(cap[2]), vec(cap[0])))
  if (cn.x < 0) {
    for (let k = 0; k < cap.length; k += 3) {
      const t = cap[k + 1]
      cap[k + 1] = cap[k + 2]
      cap[k + 2] = t
    }
  }
  indices.push(...cap)

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

/** Place `count` copies around the axis, optionally lifted along it. Returns instance matrices. */
export function ring(count: number, opts: { y?: number; phase?: number; scale?: number } = {}) {
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  const s = opts.scale ?? 1
  const out: THREE.Matrix4[] = []
  for (let i = 0; i < count; i++) {
    q.setFromAxisAngle(up, (i / count) * Math.PI * 2 + (opts.phase ?? 0))
    out.push(m.clone().compose(new THREE.Vector3(0, opts.y ?? 0, 0), q, new THREE.Vector3(s, s, s)))
  }
  return out
}

export const bladeLerp = lerp
