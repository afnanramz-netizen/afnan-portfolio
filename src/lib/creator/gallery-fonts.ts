import { Geist, Newsreader } from "next/font/google";

/**
 * The two typefaces of the Gallery sphere section (GallerySphere.tsx), as its brief gives them: Geist (variable,
 * 100-900) for labels and Newsreader (300-500, upright and italic) for the serif lines. Loaded by Next.js's own font
 * loader at build time and served from the site itself; used only inside that section.
 */
export const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

export const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});
