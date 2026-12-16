import type { MetadataRoute } from "next";
import { PALETTE } from "@/lib/design/palette";
import { SITE } from "@/lib/constants";

/** The web app manifest: how browsers and phones describe the site (name, colours, icons). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name}: portfolio`,
    short_name: "AFNAN",
    description: "Portfolio of Afnan Ramz: software engineer and creative developer.",
    start_url: "/",
    display: "browser",
    background_color: PALETTE.obsidian,
    theme_color: PALETTE.obsidian,
    icons: [
      { src: "/icon", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
