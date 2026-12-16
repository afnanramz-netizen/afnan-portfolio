/**
 * Adapted from Afnan Aerospace Titanium (src/scene/engine/build.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { buildBlade, ring } from './airfoil'
import { WINDOW, arc, bead, clamp01, lathe, lerp, rad, smooth, windowArc, type P } from './lathe'

/**
 * The whole engine as data: a list of pieces, each with a geometry, the module it travels with
 * when the engine comes apart, the part it belongs to for hover and inspection, and a material key.
 * Axis is local +Y with the intake facing +Y; the fan plane is y = 0.
 */

export type ModuleId =
  | 'spinner'
  | 'inlet'
  | 'fan'
  | 'case'
  | 'ogv'
  | 'nacelle'
  | 'compressor'
  | 'cowl'
  | 'exhaust'
  | 'stand'

export type PartId = 'fan' | 'compressor' | 'spinner' | 'housing' | 'stand'

export type MatKey =
  | 'turned' // lathe-turned titanium, marks run around the part
  | 'axial' // brushed along the length
  | 'spun' // spun metal, marks run out from the centre
  | 'blade'
  | 'liner'
  | 'rub'
  | 'anodized'
  | 'internal'
  | 'internalDark'
  | 'graphite'

export interface Piece {
  key: string
  module: ModuleId
  part: PartId
  geo: THREE.BufferGeometry
  mat: MatKey
  instances?: THREE.Matrix4[]
  /** which rotor group it turns with, if any */
  spin?: 'fan' | 'compressor'
  cast?: boolean
  receive?: boolean
  /** leave out of picking, so the part behind it can be hovered */
  inert?: boolean
}

export interface Quality {
  tier: 'high' | 'low'
  segments: number
  bladeStations: number
  bladeSurface: number
}

export const QUALITY: Record<Quality['tier'], Quality> = {
  high: { tier: 'high', segments: 176, bladeStations: 36, bladeSurface: 26 },
  low: { tier: 'low', segments: 96, bladeStations: 24, bladeSurface: 16 },
}

/* --------------------------------------------------------------------- */
/* dimensions                                                             */
/* --------------------------------------------------------------------- */

export const ENGINE = {
  fanBlades: 22,
  ogvVanes: 38,
  spinnerBolts: 16,
  compressorStages: 4,
  fanTipR: 0.965,
  fanRootR: 0.345,
  hubFront: 0.125,
  caseInnerR: 0.995,
  /** window cut into the cowls, y range */
  windowTop: -0.6,
  windowBottom: -1.2,
  compressorY: [-0.7, -0.84, -0.98, -1.12],
} as const

/** How far below the axis the floor sits, in engine space (local +Z is down in the world). */
export const STAND_FLOOR = 1.31

/** Offsets along the axis when the engine is pulled apart (explode = 1). */
export const EXPLODE: Record<ModuleId, number> = {
  spinner: 1.35,
  inlet: 0.92,
  fan: 0.5,
  case: 0.05,
  ogv: -0.18,
  nacelle: -0.38,
  compressor: -0.98,
  cowl: -2.25,
  exhaust: -3.3,
  stand: 0,
}

/** Smooth radius along the axis from key points [r, y], sorted by y ascending. */
function radiusFn(keys: P[]) {
  const n = keys.length
  const ys = keys.map((k) => k[1])
  const rs = keys.map((k) => k[0])
  const d: number[] = new Array(n).fill(0)
  const m: number[] = []
  for (let i = 0; i < n - 1; i++) m.push((rs[i + 1] - rs[i]) / (ys[i + 1] - ys[i]))
  d[0] = m[0]
  d[n - 1] = m[n - 2]
  for (let i = 1; i < n - 1; i++) d[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2
  return (y: number) => {
    if (y <= ys[0]) return rs[0]
    if (y >= ys[n - 1]) return rs[n - 1]
    let i = 0
    while (y > ys[i + 1]) i++
    const h = ys[i + 1] - ys[i]
    const t = (y - ys[i]) / h
    const t2 = t * t
    const t3 = t2 * t
    return (
      (2 * t3 - 3 * t2 + 1) * rs[i] +
      (t3 - 2 * t2 + t) * h * d[i] +
      (-2 * t3 + 3 * t2) * rs[i + 1] +
      (t3 - t2) * h * d[i + 1]
    )
  }
}

/** Sample a radius function between two y values, ascending in y (an outer wall, facing out). */
const wallUp = (fn: (y: number) => number, y0: number, y1: number, steps = 40, inset = 0): P[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const y = lerp(y0, y1, i / steps)
    return [fn(y) - inset, y] as P
  })

/* body shapes ---------------------------------------------------------- */

/** The bypass nacelle behind the fan case. */
export const nacelleR = radiusFn([
  [0.82, -1.14],
  [0.835, -1.06],
  [0.87, -0.95],
  [0.93, -0.8],
  [0.995, -0.65],
  [1.045, -0.51],
  [1.074, -0.41],
  [1.078, -0.385],
])

/** The core cowl, from its front lip to the tail. */
export const coreR = radiusFn([
  [0.385, -2.15],
  [0.4, -2.0],
  [0.44, -1.75],
  [0.49, -1.45],
  [0.53, -1.18],
  [0.552, -0.9],
  [0.55, -0.7],
  [0.538, -0.5],
  [0.512, -0.36],
])

/** Hub flow path behind the spinner. */
export const hubR = radiusFn([
  [0.47, -0.36],
  [0.445, -0.28],
  [0.405, -0.16],
  [0.37, -0.05],
  [0.35, 0.04],
  [0.335, ENGINE.hubFront],
])

/* --------------------------------------------------------------------- */
/* small parts                                                             */
/* --------------------------------------------------------------------- */

function boltGeometry(size: number) {
  const washer = new THREE.CylinderGeometry(size * 1.18, size * 1.18, size * 0.36, 14)
  washer.translate(0, size * 0.18, 0)
  const head = new THREE.SphereGeometry(size, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2)
  head.scale(1, 0.62, 1)
  head.translate(0, size * 0.36, 0)
  const merged = mergeGeometries([washer.toNonIndexed(), head.toNonIndexed()])
  washer.dispose()
  head.dispose()
  return merged
}

/** Bolt heads around a circle. dir +1 faces the intake, -1 faces aft. */
function boltRing(count: number, r: number, y: number, dir: 1 | -1, phase = 0): THREE.Matrix4[] {
  const out: THREE.Matrix4[] = []
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  const flip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI)
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + phase
    q.setFromAxisAngle(up, a + (i * 0.7) % 1)
    if (dir < 0) q.premultiply(flip)
    out.push(m.clone().compose(new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a)), q, new THREE.Vector3(1, 1, 1)))
  }
  return out
}

/** A thin rail along the edge of a cut, so the shell does not end in nothing. */
function rail(phi: number, r: number, y0: number, y1: number, w = 0.022) {
  const g = new THREE.BoxGeometry(w, Math.abs(y1 - y0), w * 0.8)
  g.translate(0, (y0 + y1) / 2, 0)
  g.rotateY(phi)
  g.translate(r * Math.sin(phi), 0, r * Math.cos(phi))
  return g
}

/* --------------------------------------------------------------------- */
/* the build                                                               */
/* --------------------------------------------------------------------- */

export interface EngineBuild {
  pieces: Piece[]
  dispose: () => void
}

/**
 * PORTFOLIO CHANGE (the only behavioural one in this file): the original waited for a whole animation frame between
 * big sections, so each section was one long task (measured up to 160 ms, and 0.7 to 1.0 s with a 4x to 6x slower CPU).
 * Here every piece yields to the browser as soon as it has used up a small time budget, so the page stays responsive
 * while the engine is built. The pieces, their numbers and their order are untouched.
 */
let sliceBudgetMs = 8
let sliceStart = 0
/** Longest stretch of work done without yielding, in ms (reported by the test view). */
export const buildStats = { longestSliceMs: 0, yields: 0 }

export function yieldToMain(): Promise<void> {
  const g = globalThis as unknown as { scheduler?: { yield?: () => Promise<void> } }
  if (g.scheduler?.yield) return g.scheduler.yield()
  return new Promise<void>((resolve) => {
    const channel = new MessageChannel()
    channel.port1.onmessage = () => {
      channel.port1.close()
      resolve()
    }
    channel.port2.postMessage(0)
  })
}

async function slice(force = false): Promise<void> {
  const now = performance.now()
  const used = now - sliceStart
  if (!force && used < sliceBudgetMs) return
  buildStats.longestSliceMs = Math.max(buildStats.longestSliceMs, used)
  buildStats.yields++
  await yieldToMain()
  sliceStart = performance.now()
}

const tick = () => slice()

export async function buildEngine(q: Quality, onProgress?: (p: number) => void, budgetMs = 8): Promise<EngineBuild> {
  sliceBudgetMs = budgetMs
  sliceStart = performance.now()
  buildStats.longestSliceMs = 0
  buildStats.yields = 0
  const pieces: Piece[] = []
  const geos: THREE.BufferGeometry[] = []
  const seg = q.segments
  const add = async (p: Omit<Piece, 'cast' | 'receive'> & { cast?: boolean; receive?: boolean }) => {
    pieces.push({ cast: true, receive: true, ...p })
    geos.push(p.geo)
    await slice()
    return p.geo
  }

  /* ---------------- spinner ---------------- */
  onProgress?.(0.05)
  await tick()
  {
    const base = ENGINE.hubFront
    const dome = (r: number) => base + 0.005 + 0.36 * Math.pow(1 - Math.pow(Math.min(r, 0.3) / 0.3, 1.6), 1.05)
    const prof: P[] = [
      [0, base - 0.03],
      [0.31, base - 0.03],
      [0.31, base - 0.006],
      [0.302, base + 0.004],
    ]
    const plateOut = 0.289
    const plateIn = 0.226
    const grooveIn = 0.216
    for (let r = 0.298; r > plateOut; r -= 0.004) prof.push([r, dome(r)])
    prof.push([plateOut, dome(plateOut)], [plateOut, dome(plateOut) + 0.005])
    for (let r = plateOut - 0.006; r > plateIn; r -= 0.008) prof.push([r, dome(r) + 0.005])
    prof.push([plateIn, dome(plateIn) + 0.005], [plateIn, dome(plateIn) - 0.004])
    prof.push([grooveIn, dome(grooveIn) - 0.004], [grooveIn, dome(grooveIn)])
    for (let r = grooveIn - 0.012; r > 0.001; r -= 0.012) prof.push([r, dome(r)])
    prof.push([0, dome(0)])

    await add({ key: 'spinner', module: 'spinner', part: 'spinner', geo: lathe(prof, seg, 0.012), mat: 'spun', spin: 'fan' })

    // sixteen fasteners clamp the front plate
    const rr = 0.257
    const yy = dome(rr) + 0.005
    const slope = (dome(rr + 0.004) - dome(rr - 0.004)) / 0.008
    const n3 = new THREE.Vector3(-slope, 1, 0).normalize()
    const matrices: THREE.Matrix4[] = []
    const m = new THREE.Matrix4()
    for (let i = 0; i < ENGINE.spinnerBolts; i++) {
      const a = (i / ENGINE.spinnerBolts) * Math.PI * 2
      const nq = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(n3.x * Math.sin(a), n3.y, n3.x * Math.cos(a)),
      )
      matrices.push(m.clone().compose(new THREE.Vector3(rr * Math.sin(a), yy, rr * Math.cos(a)), nq, new THREE.Vector3(1, 1, 1)))
    }
    await add({
      key: 'spinner-bolts',
      module: 'spinner',
      part: 'spinner',
      geo: boltGeometry(0.0115),
      mat: 'anodized',
      instances: matrices,
      spin: 'fan',
    })
  }

  /* ---------------- fan rotor ---------------- */
  onProgress?.(0.2)
  await tick()
  {
    const front = ENGINE.hubFront
    const hub: P[] = [[0, -0.36], [0.47, -0.36]]
    for (let i = 0; i <= 26; i++) {
      const y = lerp(-0.36, front, i / 26)
      hub.push([hubR(y), y])
    }
    hub.push([0.3, front], [0, front])
    await add({ key: 'hub', module: 'fan', part: 'fan', geo: lathe(hub, seg, 0.014), mat: 'turned', spin: 'fan' })

    const blade = buildBlade({
      rootR: ENGINE.fanRootR,
      tipR: ENGINE.fanTipR,
      stations: q.bladeStations,
      surface: q.bladeSurface,
      embed: 0.045,
      cluster: 1.35,
      roundTip: true,
      chord: (s) => lerp(0.35, 0.56, Math.pow(s, 0.7)),
      thick: (s) => lerp(0.125, 0.04, Math.pow(s, 0.8)),
      camber: (s) => lerp(0.1, 0.028, s),
      stagger: (s) => rad(lerp(21, 67, Math.pow(s, 1.05))),
      sweep: (s) => -0.22 * Math.pow(s, 1.7),
      lean: (s) => 0.17 * Math.pow(s, 2.1),
      flare: { span: 0.028, chord: 0.22, thick: 0.55 },
    })
    await add({
      key: 'fan-blades',
      module: 'fan',
      part: 'fan',
      geo: blade,
      mat: 'blade',
      instances: ring(ENGINE.fanBlades),
      spin: 'fan',
    })
  }

  /* ---------------- inlet and case ---------------- */
  onProgress?.(0.35)
  await tick()
  {
    // rolled inlet lip, a smooth polished throat, then the outer skin
    const prof: P[] = [
      [1.07, 0.062],
      [1.082, 0.1],
      [1.098, 0.15],
      [1.108, 0.22],
      [1.112, 0.29],
      [1.108, 0.345],
      [1.1, 0.4],
      [1.09, 0.455],
      [1.082, 0.49],
      ...arc(1.032, 0.508, 0.05, 0.12, Math.PI, 16),
      [0.982, 0.5],
      [0.982, 0.44],
      [0.99, 0.3],
      [0.996, 0.15],
      [0.997, 0.062],
      [1.07, 0.062],
    ]
    await add({ key: 'inlet', module: 'inlet', part: 'housing', geo: lathe(prof, seg, 0.012), mat: 'turned' })
    // two panel seams
    for (const y of [0.2, 0.37]) await add({ key: `inlet-seam-${y}`, module: 'inlet', part: 'housing', geo: bead(1.106, y, 0.0035, seg, 6), mat: 'axial', cast: false })

    // dark acoustic liner, then the tip-rub band the blades run in
    const liner: P[] = [
      [0.99, 0.445],
      [0.99, -0.388],
    ]
    await add({ key: 'liner', module: 'case', part: 'housing', geo: lathe(liner, seg, 0.05), mat: 'liner', receive: true, cast: false })
    await add({
      key: 'rub',
      module: 'case',
      part: 'housing',
      geo: lathe(
        [
          [0.9885, -0.07],
          [0.9885, -0.395],
        ],
        seg,
        0.05,
      ),
      mat: 'rub',
      cast: false,
    })

    // fan case, with containment ribs and a flange at each end
    const c = 0.01
    const fc: P[] = [
      [0.997, -0.385],
      [1.112, -0.385],
      [1.112, -0.36],
      [1.1, -0.345],
      [1.076, -0.34],
      [1.076, -0.3],
      [1.092, -0.296],
      [1.092, -0.27],
      [1.076, -0.266],
      [1.076, -0.17],
      [1.092, -0.166],
      [1.092, -0.14],
      [1.076, -0.136],
      [1.076, -0.04],
      [1.092, -0.036],
      [1.092, -0.01],
      [1.076, -0.006],
      [1.076, 0.04],
      [1.1, 0.048],
      [1.114, 0.062 - c],
      [1.114, 0.062],
      [0.997, 0.062],
      [0.997, -0.385],
    ]
    await add({ key: 'case', module: 'case', part: 'housing', geo: lathe(fc, seg, 0.012), mat: 'axial' })
    await add({
      key: 'inlet-bolts',
      module: 'case',
      part: 'housing',
      geo: boltGeometry(0.0095),
      mat: 'anodized',
      instances: boltRing(64, 1.094, 0.062, 1),
    })
    await add({
      key: 'case-bolts',
      module: 'case',
      part: 'housing',
      geo: boltGeometry(0.0095),
      mat: 'anodized',
      instances: boltRing(64, 1.094, -0.385, -1),
    })
  }

  /* ---------------- outlet guide vanes ---------------- */
  onProgress?.(0.5)
  await tick()
  {
    const vane = buildBlade({
      rootR: 0.545,
      tipR: 1.035,
      stations: 8,
      surface: Math.max(12, q.bladeSurface - 8),
      embed: 0.02,
      cluster: 1,
      chord: () => 0.15,
      thick: () => 0.075,
      camber: (s) => lerp(0.07, 0.03, s),
      stagger: (s) => rad(lerp(-24, -8, s)),
    })
    await add({
      key: 'ogv',
      module: 'ogv',
      part: 'fan',
      geo: vane,
      mat: 'internal',
      instances: ring(ENGINE.ogvVanes, { y: -0.5, phase: 0.05 }),
    })
    // inner and outer shroud rings that hold the vanes
    await add({ key: 'ogv-shroud-in', module: 'ogv', part: 'fan', geo: bead(0.545, -0.5, 0.012, seg, 8), mat: 'internal', cast: false })
  }

  /* ---------------- nacelle aft and core cowl, with the cutaway window ---------------- */
  onProgress?.(0.62)
  await tick()
  {
    const wA = windowArc()
    const yTop = ENGINE.windowTop
    const yBot = ENGINE.windowBottom
    const skin = 0.016

    // nacelle: full ring in front of the window, cut shell behind it
    await add({
      key: 'nacelle-front',
      module: 'nacelle',
      part: 'housing',
      geo: lathe(
        [
          ...wallUp(nacelleR, -0.6, -0.385, 20),
          [nacelleR(-0.385) - skin, -0.385],
          ...wallUp(nacelleR, -0.385, -0.6, 20, skin),
        ],
        seg,
        0.012,
      ),
      mat: 'axial',
    })
    await add({
      key: 'nacelle-cut',
      module: 'nacelle',
      part: 'housing',
      geo: lathe(wallUp(nacelleR, -1.14, yTop, 44), seg, 0.012, wA.phiStart, wA.phiLength),
      mat: 'axial',
    })
    await add({
      key: 'nacelle-cut-inner',
      module: 'nacelle',
      part: 'housing',
      geo: lathe(wallUp(nacelleR, yTop, -1.14, 44, 0.03).reverse().reverse(), seg, 0.012, wA.phiStart, wA.phiLength),
      mat: 'liner',
      cast: false,
    })
    // seal the front edge of the cut shell and add a rolled aft edge
    await add({ key: 'nacelle-lip', module: 'nacelle', part: 'housing', geo: bead(nacelleR(-1.14) - 0.012, -1.14, 0.012, seg, 8, wA.phiStart, wA.phiLength), mat: 'turned' })
    await add({ key: 'nacelle-band-a', module: 'nacelle', part: 'housing', geo: bead(nacelleR(-0.8) + 0.002, -0.8, 0.007, seg, 8, wA.phiStart, wA.phiLength), mat: 'turned', cast: false })
    await add({ key: 'nacelle-band-b', module: 'nacelle', part: 'housing', geo: bead(nacelleR(-0.97) + 0.002, -0.97, 0.007, seg, 8, wA.phiStart, wA.phiLength), mat: 'turned', cast: false })
    await add({ key: 'nacelle-band-c', module: 'nacelle', part: 'housing', geo: bead(nacelleR(-0.52) + 0.002, -0.52, 0.007, seg, 8), mat: 'turned', cast: false })

    // frame the cut: two rails down the sides, two arcs across top and bottom
    const edgeA = WINDOW.center + WINDOW.length / 2
    const edgeB = WINDOW.center - WINDOW.length / 2
    for (const [i, phi] of [edgeA, edgeB].entries()) {
      await add({ key: `nacelle-rail-${i}`, module: 'nacelle', part: 'housing', geo: rail(phi, nacelleR(-0.87) - 0.012, yTop, -1.12, 0.026), mat: 'turned' })
    }
    await add({ key: 'nacelle-arc-top', module: 'nacelle', part: 'housing', geo: bead(nacelleR(yTop) - 0.012, yTop, 0.012, seg, 8, edgeB, WINDOW.length), mat: 'turned' })

    // core cowl: full ring at the front, cut shell, full ring behind, then tail
    await add({
      key: 'cowl-front',
      module: 'cowl',
      part: 'housing',
      geo: lathe(
        [
          ...wallUp(coreR, -0.6, -0.36, 14),
          ...arc(coreR(-0.36) - 0.008, -0.36, 0.008, 0, Math.PI, 6),
          ...wallUp(coreR, -0.36, -0.6, 14, 0.02).reverse().reverse(),
        ],
        seg,
        0.012,
      ),
      mat: 'turned',
    })
    await add({
      key: 'cowl-cut',
      module: 'cowl',
      part: 'housing',
      geo: lathe(wallUp(coreR, yBot, yTop, 36), seg, 0.012, wA.phiStart, wA.phiLength),
      mat: 'turned',
    })
    await add({
      key: 'cowl-cut-inner',
      module: 'cowl',
      part: 'housing',
      geo: lathe(wallUp(coreR, yTop, yBot, 36, 0.02), seg, 0.012, wA.phiStart, wA.phiLength),
      mat: 'liner',
      cast: false,
    })
    for (const [i, phi] of [edgeA, edgeB].entries()) {
      await add({ key: `cowl-rail-${i}`, module: 'cowl', part: 'housing', geo: rail(phi, coreR(-0.9) - 0.01, yTop, yBot, 0.02), mat: 'turned' })
    }
    await add({ key: 'cowl-arc-top', module: 'cowl', part: 'housing', geo: bead(coreR(yTop) - 0.01, yTop, 0.011, seg, 8, edgeB, WINDOW.length), mat: 'turned' })
    await add({ key: 'cowl-arc-bottom', module: 'cowl', part: 'housing', geo: bead(coreR(yBot) - 0.01, yBot, 0.011, seg, 8, edgeB, WINDOW.length), mat: 'turned' })

    // rear core cowl, with raised bands and a flange ring of bolts
    const rear: P[] = [
      ...wallUp(coreR, -2.15, -1.2, 40),
      [coreR(-1.2) - 0.018, -1.2],
      ...wallUp(coreR, -1.2, -2.15, 40, 0.018),
    ]
    await add({ key: 'cowl-rear', module: 'cowl', part: 'housing', geo: lathe(rear, seg, 0.014), mat: 'turned' })
    for (const y of [-1.35, -1.55, -1.75, -1.95]) {
      await add({ key: `cowl-band-${y}`, module: 'cowl', part: 'housing', geo: bead(coreR(y) + 0.003, y, 0.008, seg, 8), mat: 'axial', cast: false })
    }
    await add({ key: 'cowl-flange', module: 'cowl', part: 'housing', geo: bead(coreR(-1.2) + 0.004, -1.2, 0.015, seg, 10), mat: 'turned' })
    await add({
      key: 'cowl-flange-bolts',
      module: 'cowl',
      part: 'housing',
      geo: boltGeometry(0.0085),
      mat: 'anodized',
      instances: boltRing(48, coreR(-1.2) + 0.004, -1.2 + 0.014, 1),
    })
    await add({
      key: 'cowl-flange-bolts-2',
      module: 'cowl',
      part: 'housing',
      geo: boltGeometry(0.0085),
      mat: 'anodized',
      instances: boltRing(48, coreR(-1.2) + 0.004, -1.2 - 0.014, -1),
    })

    // service conduits along the rear cowl
    const pipe = async (pts: [number, number, number][], radius: number, mat: MatKey, key: string) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal')
      await add({ key, module: 'cowl', part: 'housing', geo: new THREE.TubeGeometry(curve, 72, radius, 10, false), mat, cast: true })
    }
    const at = (phi: number, y: number, extra = 0.03): [number, number, number] => {
      const r = coreR(y) + extra
      return [r * Math.sin(phi), y, r * Math.cos(phi)]
    }
    const p1 = rad(112)
    const p2 = rad(138)
    await pipe([at(p1, -1.28, 0.02), at(p1, -1.4, 0.034), at(p1 + 0.05, -1.55, 0.036), at(p1 + 0.1, -1.72, 0.036), at(p1 + 0.14, -1.9, 0.034)], 0.0105, 'axial', 'pipe-a')
    await pipe([at(p2, -1.26, 0.02), at(p2 - 0.05, -1.38, 0.04), at(p2 - 0.12, -1.5, 0.046), at(p2 - 0.2, -1.62, 0.048), at(p2 - 0.3, -1.7, 0.046)], 0.0085, 'anodized', 'pipe-b')
    await pipe([at(rad(88), -1.3, 0.02), at(rad(96), -1.3, 0.04), at(rad(108), -1.3, 0.05), at(rad(122), -1.3, 0.05), at(rad(136), -1.3, 0.04)], 0.007, 'anodized', 'pipe-c')
    for (const [phi, y] of [[p1, -1.4], [p1 + 0.1, -1.72], [p2 - 0.12, -1.5]] as [number, number][]) {
      const g = new THREE.BoxGeometry(0.05, 0.026, 0.036)
      g.rotateY(phi)
      const p = at(phi, y, 0.03)
      g.translate(p[0], p[1], p[2])
      await add({ key: `clamp-${y}`, module: 'cowl', part: 'housing', geo: g, mat: 'turned' })
    }
  }

  /* ---------------- compressor ---------------- */
  onProgress?.(0.76)
  await tick()
  {
    const ys = ENGINE.compressorY
    const drumR = (y: number) => lerp(0.32, 0.405, clamp01((-0.62 - y) / 0.58))
    const casingIn = (y: number) => coreR(y) - 0.062
    const casingOut = (y: number) => coreR(y) - 0.042

    // drum with a raised ring under each rotor row
    const drum: P[] = [[0, -1.2], [drumR(-1.2), -1.2]]
    for (let i = 0; i <= 40; i++) {
      const y = lerp(-1.2, -0.62, i / 40)
      let bump = 0
      for (const yk of ys) bump = Math.max(bump, 0.011 * smooth(1 - Math.abs(y - yk) / 0.026))
      drum.push([drumR(y) + bump, y])
    }
    drum.push([0.3, -0.62], [0, -0.62])
    await add({ key: 'drum', module: 'compressor', part: 'compressor', geo: lathe(drum, seg, 0.012), mat: 'internalDark', spin: 'compressor' })

    // rotor rows, shorter and more numerous with each stage
    const counts = [46, 52, 58, 64]
    for (const [k, y] of ys.entries()) {
      const tip = casingIn(y) - 0.006
      const blade = buildBlade({
        rootR: drumR(y) + 0.006,
        tipR: tip,
        stations: 7,
        surface: 11,
        embed: 0.01,
        cluster: 1,
        chord: () => lerp(0.085, 0.062, k / 3),
        thick: () => 0.085,
        camber: () => 0.07,
        stagger: (s) => rad(lerp(34, 52, s)),
      })
      await add({
        key: `rotor-${k}`,
        module: 'compressor',
        part: 'compressor',
        geo: blade,
        mat: 'internal',
        instances: ring(counts[k], { y, phase: k * 0.05 }),
        spin: 'compressor',
      })
    }

    // stator rows between them, fixed to the casing
    const vaneCounts = [40, 46, 52]
    for (let k = 0; k < 3; k++) {
      const y = (ys[k] + ys[k + 1]) / 2
      const vane = buildBlade({
        rootR: drumR(y) + 0.004,
        tipR: casingIn(y) + 0.004,
        stations: 6,
        surface: 11,
        embed: 0.008,
        cluster: 1,
        chord: () => 0.066,
        thick: () => 0.08,
        camber: () => 0.06,
        stagger: () => rad(-22),
      })
      await add({
        key: `stator-${k}`,
        module: 'compressor',
        part: 'compressor',
        geo: vane,
        mat: 'anodized',
        instances: ring(vaneCounts[k], { y }),
      })
      await add({ key: `stator-ring-${k}`, module: 'compressor', part: 'compressor', geo: bead(casingIn(y) + 0.004, y, 0.01, seg, 8), mat: 'turned', cast: false })
    }

    // the module's own casing, cut to match the cowl
    const wA = windowArc()
    await add({
      key: 'casing',
      module: 'compressor',
      part: 'compressor',
      geo: lathe(wallUp(casingOut, -1.2, -0.62, 24), seg, 0.012, wA.phiStart, wA.phiLength),
      mat: 'internal',
      cast: false,
    })
    await add({
      key: 'casing-ring-front',
      module: 'compressor',
      part: 'compressor',
      geo: bead(casingOut(-0.62), -0.62, 0.012, seg, 8),
      mat: 'turned',
    })
    await add({
      key: 'casing-ring-rear',
      module: 'compressor',
      part: 'compressor',
      geo: bead(casingOut(-1.2), -1.2, 0.012, seg, 8),
      mat: 'turned',
    })
  }

  /* ---------------- exhaust ---------------- */
  onProgress?.(0.88)
  await tick()
  {
    const nozzle: P[] = [
      [0.352, -2.55],
      [0.362, -2.45],
      [0.376, -2.3],
      [0.386, -2.15],
      [0.37, -2.15],
      [0.356, -2.4],
      [0.345, -2.55],
      [0.352, -2.55],
    ]
    await add({ key: 'nozzle', module: 'exhaust', part: 'housing', geo: lathe(nozzle, seg, 0.012), mat: 'turned' })
    await add({ key: 'nozzle-lip', module: 'exhaust', part: 'housing', geo: bead(0.349, -2.55, 0.0075, seg, 8), mat: 'turned', cast: false })

    const plug: P[] = [
      [0, -2.95],
      [0.03, -2.86],
      [0.07, -2.72],
      [0.12, -2.52],
      [0.17, -2.32],
      [0.2, -2.18],
      [0.2, -2.1],
      [0, -2.1],
    ]
    await add({ key: 'plug', module: 'exhaust', part: 'housing', geo: lathe(plug, seg, 0.012), mat: 'blade' })

    const strut = buildBlade({
      rootR: 0.19,
      tipR: 0.365,
      stations: 6,
      surface: 14,
      embed: 0.01,
      cluster: 1,
      chord: () => 0.16,
      thick: () => 0.07,
      camber: () => 0.02,
      stagger: () => rad(2),
    })
    await add({ key: 'struts', module: 'exhaust', part: 'housing', geo: strut, mat: 'internal', instances: ring(5, { y: -2.28 }) })
  }

  /* ---------------- stand ---------------- */
  onProgress?.(0.94)
  await tick()
  {
    // local +Z is straight down in the world, so a post is a box stretched along Z
    const addCradle = async (y: number, R: number, thick: number, width: number, key: string) => {
      const arcPhi = rad(64)
      const profile: P[] = [
        [R, y - width / 2],
        [R + thick, y - width / 2],
        [R + thick, y + width / 2],
        [R, y + width / 2],
        [R, y - width / 2],
      ]
      await add({ key: `${key}-ring`, module: 'stand', part: 'stand', geo: lathe(profile, seg, 0, -arcPhi, arcPhi * 2), mat: 'graphite', inert: true })
      const top = R + thick - 0.01
      const h = STAND_FLOOR - top
      const post = new THREE.BoxGeometry(0.3, width * 0.9, h)
      post.translate(0, y, top + h / 2)
      await add({ key: `${key}-post`, module: 'stand', part: 'stand', geo: post, mat: 'graphite', inert: true })
      const foot = new THREE.BoxGeometry(0.86, 0.3, 0.045)
      foot.translate(0, y, STAND_FLOOR + 0.0)
      await add({ key: `${key}-foot`, module: 'stand', part: 'stand', geo: foot, mat: 'graphite', inert: true })
    }
    await addCradle(-0.17, 1.076, 0.06, 0.13, 'front')
    await addCradle(-1.62, coreR(-1.62), 0.05, 0.11, 'rear')
    const railBar = new THREE.BoxGeometry(0.15, 1.45, 0.04)
    railBar.translate(0, -0.895, STAND_FLOOR)
    await add({ key: 'stand-rail', module: 'stand', part: 'stand', geo: railBar, mat: 'graphite', inert: true })
  }

  onProgress?.(1)
  return {
    pieces,
    dispose: () => geos.forEach((g) => g.dispose()),
  }
}
