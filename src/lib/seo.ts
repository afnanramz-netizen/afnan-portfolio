/**
 * Small helpers for search-engine and social-sharing information.
 * The words themselves live in src/data (profile.ts, projects.ts, case-studies.ts).
 */

import { SITE } from "@/lib/constants";

/** The positioning line, as written by the site's owner. */
export const POSITIONING =
  "Software Engineer | Creative Developer | UI/UX Enthusiast | 3D Web Experience Developer";

/** Turns "/projects/orbit" into "https://your-site/projects/orbit". */
export function absoluteUrl(path = "/"): string {
  const url = new URL(path, SITE.url).toString();
  return path === "/" ? url.replace(/\/$/, "") : url;
}

/** Stable ids so the structured data can refer to the person and the website. */
export const PERSON_ID = `${SITE.url}/#person`;
export const WEBSITE_ID = `${SITE.url}/#website`;
