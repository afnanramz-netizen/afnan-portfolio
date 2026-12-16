import localFont from "next/font/local";

/**
 * Instrument Serif, regular, for the four large story captions ONLY (decision F1). Imported only by the engine
 * components. `preload: false` matters: without it Next.js asks every page that could reach the engine to download
 * this file at once (21 KB on every visit, even with the engine off); with it the file is fetched only when a caption
 * is actually drawn. Licence: ./fonts/InstrumentSerif-OFL-LICENSE.txt
 */
export const instrumentSerif = localFont({
  src: "./fonts/instrument-serif-latin-400-normal.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--font-instrument-serif",
});
