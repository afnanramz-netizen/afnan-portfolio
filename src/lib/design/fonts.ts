import { Instrument_Serif } from "next/font/google";

/**
 * Instrument Serif: the display face of the luxury design system (large
 * headings and selected editorial moments). Regular and italic, the only two
 * styles the family has. There is no bold: never ask for one.
 *
 * Next.js fetches the files from Google Fonts while the site is being built and
 * serves them from this site, so a visitor's browser never contacts Google.
 *
 * `preload: false` matters while no public page uses the face yet: with it, a
 * browser downloads the files only when some text is actually set in the serif.
 * Turn preloading on when a public heading starts using it (Stage 04 or later).
 *
 * The CSS variable is declared on <html> in src/app/layout.tsx. This is a
 * separate copy from the jet engine's own font file (src/lib/aerospace/fonts.ts),
 * which is not touched and uses a different variable name.
 *
 * Licence: SIL Open Font License 1.1. Text in docs/licences/InstrumentSerif-OFL.txt.
 */
export const displaySerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-lx-serif",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Palatino", "Georgia", "Times New Roman", "serif"],
});
