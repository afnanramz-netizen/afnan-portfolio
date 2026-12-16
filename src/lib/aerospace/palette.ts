/**
 * Adapted from Afnan Aerospace Titanium (src/scene/palette.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
/** The brief's palette, for the WebGL scene. The same values live as CSS tokens in styles/tokens.css. */
export const PALETTE = {
  obsidian: '#090D11',
  graphite: '#111820',
  graphiteUp: '#171F27',
  titanium: '#AAB4BE',
  iceSilver: '#DCE3E8',
  cloudWhite: '#F2F3F3',
  aviationBlue: '#668BA5',
  lightBlue: '#8EACC2',
} as const
