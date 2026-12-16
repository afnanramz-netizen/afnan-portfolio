/**
 * The site's colours for the parts that cannot read CSS variables (the WebGL
 * background scene). Every value mirrors a token in src/app/globals.css,
 * section 1; change a colour there AND here (scripts in the repo do not check it,
 * so keep the two lists side by side when editing).
 *
 * The palette is the Aerospace Titanium one: graphite surfaces, titanium
 * metals, aviation blue. Copper is the one warm accent (instrument markings).
 */
export const PALETTE = {
  /** page, panel and card blacks */
  obsidian: "#090d11",
  graphite: "#111820",
  graphiteUp: "#171f27",
  /** text and metals */
  cloud: "#f2f3f3",
  ice: "#dce3e8",
  titanium: "#aab4be",
  muted: "#8d9aa7",
  /** engineering blues */
  blue: "#668ba5",
  blueLight: "#8eacc2",
  /** warm instrument accent */
  copper: "#c98a5e",
} as const;

/**
 * Lit versions of the palette for the 3D lights, glass and dust. Rim lights and
 * glass read darker on screen than their swatch, so these are a little lighter
 * than the flat colours above. Used only by lib/scene.
 */
export const SCENE = {
  /** the soft key light on the portrait (warm, so skin looks natural) and the cooler one used elsewhere */
  keyWarm: "#fff0e6",
  keyCool: "#eef3f6",
  /** rim lights and glow: lit aviation blue */
  rimBlue: "#8aa9c2",
  rimBlueDeep: "#7ea0bc",
  rimSteel: "#7798b3",
  /** floating dust */
  dustIce: "#c6d5e1",
  dustBlue: "#b2c7d8",
  /** glow colour of the thin rings and glass edges */
  accent: "#9db7cd",
  /** glass shapes */
  glassIce: "#c2d2e0",
  glassBlue: "#c0d1de",
  glassPearl: "#dae1e7",
  /** ambient light: sky and ground */
  hemisphereSky: "#a8bfd2",
  hemisphereGround: "#131619",
  /** inside of the reflection room used by the glass shapes */
  roomFloor: "#060708",
  roomWall: "#0d1012",
} as const;
