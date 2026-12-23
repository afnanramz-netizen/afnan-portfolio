/**
 * Small helpers for search-engine and social-sharing information.
 * The words themselves live in src/data (profile.ts, projects.ts, case-studies.ts).
 */

import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";
import { socialLinks } from "@/data/social-links";
import { SITE } from "@/lib/constants";
import { projectPath } from "@/lib/projects";
import type { Project } from "@/types";

/** The positioning line, as written by the site's owner. */
export const POSITIONING =
  "Software Engineer | Creative Developer | UI/UX Enthusiast | 3D Web Experience Developer";

/** The job title search engines see: the same words as the home page's title tag, so every place says it one way. */
export const ROLE = "Software Engineer & Creative Developer";

/** Turns "/projects/orbit" into "https://your-site/projects/orbit". */
export function absoluteUrl(path = "/"): string {
  const url = new URL(path, SITE.url).toString();
  return path === "/" ? url.replace(/\/$/, "") : url;
}

/** Stable ids so the structured data can refer to the person and the website. */
export const PERSON_ID = `${SITE.url}/#person`;
export const WEBSITE_ID = `${SITE.url}/#website`;
export const PROFILE_PAGE_ID = `${SITE.url}/#profile`;
export const PROJECT_LIST_ID = `${SITE.url}/#projects`;

type JsonLdNode = Record<string, unknown>;

/**
 * The website. Written the same on every page, so a page's structured data never points at something it does not
 * describe: the name is the plain "Afnan Ramz" (as og:site_name and the application name say), with the other ways
 * people write it as alternate names.
 */
export function websiteNode(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE.url,
    name: SITE.name,
    alternateName: [`${SITE.name} Portfolio`, "afnanramz.com"],
    description: profile.siteDescription,
    inLanguage: "en",
    publisher: { "@id": PERSON_ID },
  };
}

/** The person, in full: used once, on the home page (the page that is about them). Only facts the site already states. */
export function personNode(): JsonLdNode {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: SITE.name,
    url: SITE.url,
    image: absoluteUrl(profile.avatar.src),
    jobTitle: ROLE,
    description: profile.siteDescription,
    sameAs: socialLinks.map((link) => link.url),
    // each skill once ("Supabase" is listed under two headings on the page)
    knowsAbout: [...new Set(skillCategories.flatMap((category) => category.skills))],
  };
}

/** The person, in short: so a case study can name its author inside its own structured data (the same @id as above). */
export function personSummaryNode(): JsonLdNode {
  return { "@type": "Person", "@id": PERSON_ID, name: SITE.name, url: SITE.url, jobTitle: ROLE };
}

/** The home page as a profile page: a page whose main subject is one person. */
export function profilePageNode(): JsonLdNode {
  return {
    "@type": "ProfilePage",
    "@id": PROFILE_PAGE_ID,
    url: SITE.url,
    name: `${SITE.name} | ${ROLE}`,
    description: profile.siteDescription,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: personNode(),
  };
}

/**
 * The portfolio's projects as one list, for the home page: each item is the project's name and the address of its case
 * study. Nothing is said about a project here that its own page does not say.
 */
export function projectListNode(): JsonLdNode {
  return {
    "@type": "ItemList",
    "@id": PROJECT_LIST_ID,
    name: `Projects by ${SITE.name}`,
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(projectPath(project.slug)),
      name: project.title,
    })),
  };
}

/**
 * A project that runs as a web app, described as one (case-study pages of live apps only). It repeats facts the case
 * study already states: the name, the card description (which says when a project is still in development or uses demo
 * content), the live address and the built features. There is deliberately no rating, price, review or date: none is
 * recorded for these projects.
 */
export function webApplicationNode(project: Project, caseStudyUrl: string, category: string): JsonLdNode | null {
  const live = project.links?.live;
  if (!live) return null;
  return {
    "@type": "WebApplication",
    "@id": `${caseStudyUrl}#app`,
    name: project.title,
    url: live,
    description: project.description,
    applicationCategory: category,
    operatingSystem: "Web browser",
    inLanguage: "en",
    featureList: project.highlights,
    author: { "@id": PERSON_ID },
    creator: { "@id": PERSON_ID },
    ...(project.images.cover ? { image: absoluteUrl(project.images.cover.src) } : {}),
  };
}
