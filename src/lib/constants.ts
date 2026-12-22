/**
 * Fixed values used in more than one place.
 *
 * If you move or rename a file in /public, this is the ONLY place the avatar,
 * 3D model and resume paths need to change.
 */

import type { NavLink } from "@/types";

/**
 * The real address of the published site: the "www" form. afnanramz.com (no www) redirects to it, and the canonical
 * links, the sitemap, robots.txt, the share pictures and the structured data all use it. It is written out here, rather
 * than read from Vercel, so that a change of the main domain in Vercel can never silently change every canonical link.
 */
export const PRODUCTION_URL = "https://www.afnanramz.com";

export const SITE = {
  /**
   * Public address of the site, used for link previews and the canonical link.
   * In order of preference:
   *   1. NEXT_PUBLIC_SITE_URL, if you set one (see .env.example)
   *   2. on any Vercel deployment (production, preview or branch), PRODUCTION_URL above
   *   3. the local address, while developing
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_ENV ? PRODUCTION_URL : "http://localhost:3000"),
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
  /**
   * The still picture of the approved 3D avatar, shown in the Hero (big) and in the About section (small).
   * It is a snapshot of the 3D model itself in its rest pose, with the same camera and lamps, so in the Hero the
   * picture and the live model that fades in over it line up exactly. The picture is what a visitor sees first,
   * and all they see with reduced motion, on a modest device, without 3D in the browser, or if a download fails.
   * The previous Hero picture (afnan-portrait-hero.webp) is still in the folder, unused and untouched.
   *
   * If this picture is ever taken again (the camera or lamps in src/lib/avatar/stage.ts changed), give the new
   * file a NEW NAME: the site keeps optimised pictures for 30 days (next.config.ts), so a changed picture under
   * an old name goes on being served in its old form. Keep width/height in step with the new file, and
   * --avatar-ar in globals.css (width / height).
   */
  heroAvatar: "/images/avatar/afnan-avatar-3d-still-v2.webp",
  heroAvatarWidth: 904,
  heroAvatarHeight: 1208,
  /**
   * The approved 3D avatar: the .gltf description (200,000 triangles). Its shape file and its three pictures
   * sit beside it in /public/models/avatar and are named inside it. Loaded only in the Hero, and only after the
   * jet engine has left the screen (see src/components/avatar/AvatarModelView.tsx).
   */
  avatarModel: "/models/avatar/avatar-200k.gltf",
  /** Folder that holds draco_decoder.js (the plain-JavaScript Draco decoder); null = the copy beside three.js's own loader. */
  avatarDracoPath: null as string | null,
  resume: "/resume/resume.pdf",
  /** Project screenshots go in <projectImagesDir>/<project slug>/. */
  projectImagesDir: "/images/projects",
  /** Extra pictures for the scrolling marquee. */
  marqueeImagesDir: "/images/marquee",
} as const;

/** The id of each page section. Sections and the navbar both read from here. */
/**
 * The anchor of the avatar Hero ("Hi, I'm AFNAN") when the engine intro sits above it. "home" (below) is the very top
 * of the page: the engine when it is on, otherwise the Hero.
 */
export const INTRO_ID = "intro";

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
