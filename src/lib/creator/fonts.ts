import { Kanit } from "next/font/google";

/**
 * Kanit, weights 300 to 900: the one typeface of the home page's design.
 * Next.js fetches the files from Google Fonts while the site is being built and serves them from this site,
 * so a visitor's browser never contacts Google and the security policy does not need to allow it.
 */
export const kanit = Kanit({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800", "900"], variable: "--font-kanit", display: "swap" });
