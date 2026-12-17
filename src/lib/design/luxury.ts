/**
 * THE LUXURY PALETTE: its names, and the colour arithmetic.
 *
 * This file holds NO colour values. Each value is written once, in
 * src/app/globals.css (section 9.1), because that is where the pages read it.
 * Code that needs a value takes it from that stylesheet:
 *
 *   - while the site is built (server components, such as the contrast table
 *     on /design-system): readLuxuryColors() in ./luxury-values.ts
 *   - in the browser (3D scenes, in later stages): from the page itself, with
 *     getComputedStyle(document.documentElement).getPropertyValue("--lx-garnet")
 *
 * This file sits beside palette.ts and does not replace it. palette.ts holds
 * the current titanium colours, and the jet engine reads `PALETTE.obsidian`
 * from it: leave that file alone.
 */

/**
 * Every colour of the system: its name in code, and the CSS variable that
 * holds its value. luxury-values.ts stops the build if this list and the
 * stylesheet ever disagree about which colours exist.
 */
export const LUXURY_TOKENS = {
  // The four approved colours.
  /** the building: page ground, stone, shadow (about 75% of any view) */
  obsidian: "--lx-obsidian",
  /** lacquer, velvet, main buttons, one hidden wall light per room (about 15%) */
  garnet: "--lx-garnet",
  /** plaster, felt, suede, quiet borders, the outline of a control (about 8%) */
  ashRose: "--lx-ash-rose",
  /** small metal only: inlay lines, index numbers, the focus ring (about 2%) */
  copper: "--lx-copper",

  // Tints: one approved colour mixed with white or with Obsidian, so no new hue enters the palette.
  /** headings and main text: white + 9% Ash Rose */
  bone: "--lx-bone",
  /** body text: white + 30% Ash Rose */
  mist: "--lx-mist",
  /** quiet text and captions: white + 52% Ash Rose */
  smoke: "--lx-smoke",
  /** raised panels: Obsidian + 6% Ash Rose */
  surface1: "--lx-surface-1",
  /** cards and menus: Obsidian + 12% Ash Rose */
  surface2: "--lx-surface-2",
  /** hovered cards: Obsidian + 20% Ash Rose */
  surface3: "--lx-surface-3",
  /** pressed buttons: Garnet + 40% Obsidian */
  garnetDeep: "--lx-garnet-deep",
  /** hovered buttons: Garnet + 14% white */
  garnetLit: "--lx-garnet-lit",
  /** small marks that must show on black: Garnet + 34% white */
  garnetLight: "--lx-garnet-light",
} as const;

/** The name of one colour, for example "garnetDeep". */
export type LuxuryColor = keyof typeof LUXURY_TOKENS;

/** Every colour with its value as "#rrggbb", as readLuxuryColors() returns it. */
export type LuxuryColors = Readonly<Record<LuxuryColor, string>>;

/** "#rrggbb" to three numbers from 0 to 255. */
function channels(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((start) => parseInt(value.slice(start, start + 2), 16)) as [number, number, number];
}

/** How bright a colour is to the eye, from 0 (black) to 1 (white), as WCAG 2 defines it. */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = channels(hex).map((channel) => {
    const share = channel / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * The WCAG 2 contrast ratio between two colours, from 1 (the same) to 21
 * (black on white). Normal text needs 4.5 or more; large text (24 px, or
 * 18.66 px bold) and interface marks need 3 or more.
 */
export function contrastRatio(first: string, second: string): number {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** One colour laid over another at a given strength (0 to 1), as a "#rrggbb" value. For checking recipes. */
export function mix(base: string, over: string, share: number): string {
  const from = channels(base);
  const to = channels(over);
  return `#${from.map((channel, index) => Math.round(channel * (1 - share) + to[index] * share).toString(16).padStart(2, "0")).join("")}`;
}
