/**
 * Adapted from Afnan Aerospace Titanium (src/data/parts.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
import type { HotPart } from '../types'

/**
 * The four components that can be hovered and inspected. Each is a real group of meshes in the scene.
 * Descriptions are about the model on screen, not claims about a real engine.
 */
export interface PartInfo {
  id: HotPart
  label: string
  short: string
  detail: string
  specs: [string, string][]
  /** where the marker sits, in the module's own coordinates (axis is Y, intake faces +Y) */
  anchor: { module: 'fan' | 'spinner' | 'inlet' | 'compressor'; pos: [number, number, number]; normal: [number, number, number] }
  /** close-up camera: degrees around the engine, elevation, distance, and the point it looks at in the engine's world frame */
  focus: { az: number; el: number; dist: number; target: [number, number, number] }
}

const deg = (d: number) => (d * Math.PI) / 180
const radial = (phi: number): [number, number, number] => [Math.sin(deg(phi)), 0, Math.cos(deg(phi))]
const at = (r: number, phi: number, y: number): [number, number, number] => [r * Math.sin(deg(phi)), y, r * Math.cos(deg(phi))]

export const PIVOT = 1.05 // engine-local y that sits at the world origin's opposite: local y = 0 is the fan plane, world z = PIVOT

export const PARTS: Record<HotPart, PartInfo> = {
  fan: {
    id: 'fan',
    label: 'FAN ASSEMBLY',
    short: 'Twenty-two wide-chord blades.',
    detail:
      'Each blade is swept back and twisted along its length, so every section meets the air at its own angle. The blades share one hub and run inside a tip-rub liner.',
    specs: [
      ['Blades', '22'],
      ['Section', 'Cambered airfoil, tapered'],
      ['Finish', 'Brushed titanium'],
    ],
    anchor: { module: 'fan', pos: at(0.7, 215, -0.03), normal: [0, 1, 0] },
    focus: { az: 24, el: 7, dist: 3.5, target: [0, 0, PIVOT - 0.05] },
  },
  spinner: {
    id: 'spinner',
    label: 'CENTRAL SPINNER',
    short: 'Spun-metal nose cone.',
    detail:
      'A domed nose cone with a separate front plate. Sixteen fasteners in anodised titanium clamp the plate to the cone, and the brushed marks fan out from the centre.',
    specs: [
      ['Fasteners', '16'],
      ['Finish', 'Spun, brushed radially'],
      ['Fastener colour', 'Anodised blue'],
    ],
    anchor: { module: 'spinner', pos: [0, 0.5, 0], normal: [0, 1, 0] },
    focus: { az: 20, el: 10, dist: 2.3, target: [0, 0, PIVOT + 0.3] },
  },
  housing: {
    id: 'housing',
    label: 'TITANIUM HOUSING',
    short: 'Inlet, fan case and cowls.',
    detail:
      'A rolled inlet lip, a ribbed fan case with a bolted flange at each end, and a core cowl with a cutaway panel. Conduits and clamps run along the rear cowl.',
    specs: [
      ['Inlet lip', 'Rolled, polished throat'],
      ['Flange bolts', '64 at each end'],
      ['Cutaway', 'One panel, open'],
    ],
    anchor: { module: 'inlet', pos: at(1.08, 140, 0.5), normal: radial(140) },
    focus: { az: 58, el: 14, dist: 4.4, target: [0.5, 0.25, PIVOT + 0.3] },
  },
  compressor: {
    id: 'compressor',
    label: 'COMPRESSOR STAGE',
    short: 'Four rotor rows, three stator rows.',
    detail:
      'Rotor blades push the air rearward and fixed stator vanes straighten it. The rows get shorter and more numerous toward the back as the passage narrows. The casing is cut away here.',
    specs: [
      ['Rotor rows', '4'],
      ['Stator rows', '3'],
      ['Rotor blades', '46 to 64 per row'],
    ],
    anchor: { module: 'compressor', pos: at(0.5, 128, -0.9), normal: radial(128) },
    focus: { az: 62, el: 20, dist: 3.1, target: [0.3, 0.15, PIVOT - 0.9] },
  },
}

export const HOT_PARTS = Object.keys(PARTS) as HotPart[]
