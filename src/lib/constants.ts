/**
 * Fixed values used in more than one place.
 *
 * If you move or rename a file in /public, this is the ONLY place the avatar,
 * 3D model and resume paths need to change.
 */

import type { NavLink } from "@/types";

export const SITE = {
  /**
   * Public address of the site, used for link previews and the canonical link.
   * In order of preference:
   *   1. NEXT_PUBLIC_SITE_URL, if you set one (use it for a custom domain,
   *      see .env.example)
   *   2. the production address Vercel sets automatically
   *      (VERCEL_PROJECT_PRODUCTION_URL, no setup needed)
   *   3. the local address, while developing
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  /** The name of the person the site is about (used in titles and structured data). */
  name: "Afnan Ramz",
  /**
   * Search engines may index a deployment only when it is the real, published
   * (production) one. Preview and development copies, and a copy you run on
   * your own computer, tell search engines to stay away. To allow indexing
   * somewhere else (for example a different host), set ALLOW_INDEXING=true.
   */
  indexable: process.env.VERCEL_ENV === "production" || process.env.ALLOW_INDEXING === "true",
} as const;

/** Where files live inside /public. Paths start with "/" and never include "public". */
export const ASSETS = {
  /** THE canonical avatar path: a transparent WebP. */
  avatar: "/images/avatar/afnan-portrait.webp",
  /** Pixel size of the avatar file (keeps the layout stable while it loads). */
  avatarWidth: 904,
  avatarHeight: 1208,
  /** Reserved name for the future interactive 3D avatar. Nothing loads it yet. */
  avatarModel: "/models/avatar/afnan-avatar.glb",
  resume: "/resume/resume.pdf",
  /** Project screenshots go in <projectImagesDir>/<project slug>/. */
  projectImagesDir: "/images/projects",
  /** Extra pictures for the scrolling marquee. */
  marqueeImagesDir: "/images/marquee",
} as const;

/** The id of each page section. Sections and the navbar both read from here. */
export const SECTION_IDS = {
  home: "home",
  about: "about",
  skills: "skills",
  projects: "projects",
  contact: "contact",
} as const;

export const NAV_LINKS: NavLink[] = [
  { label: "About", id: SECTION_IDS.about, href: `#${SECTION_IDS.about}` },
  { label: "Skills", id: SECTION_IDS.skills, href: `#${SECTION_IDS.skills}` },
  {
    label: "Projects",
    id: SECTION_IDS.projects,
    href: `#${SECTION_IDS.projects}`,
  },
  {
    label: "Contact",
    id: SECTION_IDS.contact,
    href: `#${SECTION_IDS.contact}`,
  },
];

/** Year shown in the footer. Fixed when the site is built. */
export const COPYRIGHT_YEAR = 2026;
