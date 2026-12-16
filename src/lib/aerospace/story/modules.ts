/**
 * Adapted from Afnan Aerospace Titanium (src/data/modules.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
import type { ModuleId } from '../engine/build'

/**
 * The nine real modules of the engine model, with a size for each so guides, boxes and labels can wrap it.
 * y is the middle of the module along the axis (assembled), r its outer radius, len its length.
 */
export interface ModuleInfo {
  module: Exclude<ModuleId, 'stand'>
  name: string
  y: number
  r: number
  len: number
}

export const MODULE_INFO: ModuleInfo[] = [
  { module: 'spinner', name: 'SPINNER', y: 0.3, r: 0.34, len: 0.46 },
  { module: 'inlet', name: 'INLET', y: 0.3, r: 1.16, len: 0.55 },
  { module: 'fan', name: 'FAN ROTOR', y: -0.12, r: 1.0, len: 0.52 },
  { module: 'case', name: 'FAN CASE', y: -0.16, r: 1.16, len: 0.45 },
  { module: 'ogv', name: 'OUTLET VANES', y: -0.5, r: 1.08, len: 0.2 },
  { module: 'nacelle', name: 'NACELLE', y: -0.85, r: 1.04, len: 0.76 },
  { module: 'compressor', name: 'COMPRESSOR', y: -0.91, r: 0.6, len: 0.62 },
  { module: 'cowl', name: 'CORE COWL', y: -1.26, r: 0.62, len: 1.8 },
  { module: 'exhaust', name: 'EXHAUST', y: -2.52, r: 0.44, len: 0.9 },
]
