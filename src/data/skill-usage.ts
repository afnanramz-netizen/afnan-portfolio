/**
 * WHERE EACH SKILL WAS USED. Shown on the Skills panels as "3 projects"; hovering a skill names them.
 *
 * Only list what is true. Checked on 2026-12-16 against each project's real code (imports, dependencies, database
 * migrations) and your own corrections. Names must match the project titles in src/data/projects.ts.
 *
 * ORBIT and LUMI are UI/UX design films, so they are listed for design and for HTML and CSS only (your call), not for
 * the libraries used to render the films. SONORA and AeroTrack have no GSAP; AeroTrack installs Three.js but does not use it.
 */
const WEB_APPS = ["AeroTrack", "AUTOVÉRA", "SONORA"];

export const skillUsage: Record<string, string[]> = {
  HTML: [...WEB_APPS, "ORBIT", "LUMI"],
  CSS: [...WEB_APPS, "ORBIT", "LUMI"],
  TypeScript: WEB_APPS,
  React: WEB_APPS,
  "Next.js": WEB_APPS,
  "Tailwind CSS": WEB_APPS,
  Supabase: WEB_APPS,
  PostgreSQL: WEB_APPS,
  Authentication: WEB_APPS,
  "Three.js / React Three Fiber": ["AUTOVÉRA", "SONORA"],
  GSAP: ["AUTOVÉRA"],
  "Framer Motion": WEB_APPS,
  "UI/UX Design": ["ORBIT", "LUMI"],
};
