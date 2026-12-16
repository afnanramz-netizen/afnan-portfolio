/**
 * Shapes for the case-study pages (src/data/case-studies.ts).
 *
 * The short card text of each project stays in src/data/projects.ts; these
 * types describe the longer story shown on /projects/<slug>. Every case study
 * is checked against them, so a missing field fails the build.
 */

import type { ImageAsset } from "@/types";

/** Which painted-with-CSS atmosphere sits behind a project's page. */
export type AtmosphereKind = "aviation" | "automotive" | "audio" | "space" | "travel";

/**
 * How honest the label on a feature is:
 *  - "checked": built, and seen working live by the owner
 *  - "built": built and tested on the developer's machine, not yet seen working live with real people
 *  - "planned": not built yet
 */
export type FeatureStatus = "checked" | "built" | "planned";

export type Feature = {
  title: string;
  text: string;
  status: FeatureStatus;
};

/** One project's own colours. They complement the portfolio purple, never replace it. */
export type CaseTheme = {
  atmosphere: AtmosphereKind;
  /** Main accent: links, lines, the glow on cards. */
  accent: string;
  /** A softer tint of the accent for large washes (use an rgb() with alpha). */
  glow: string;
  /** The page ground behind everything on this project's pages. */
  ground: string;
};

export type RoleInfo = {
  /** One sentence. */
  summary: string;
  points: string[];
};

export type StackGroup = { label: string; items: string[] };

type CaseStudyBase = {
  slug: string;
  /** One line under the title in the hero. */
  tagline: string;
  theme: CaseTheme;
  /** Short facts shown beside the overview ("Type", "Status", …). */
  facts: { label: string; value: string }[];
  /** Paragraphs of the overview / concept. */
  overview: string[];
  objectives: string[];
  role: RoleInfo;
  stack: StackGroup[];
  learnings: string[];
};

/** AeroTrack, AUTOVÉRA and SONORA. */
export type SoftwareCaseStudy = CaseStudyBase & {
  kind: "software";
  problem: string[];
  approach: { title: string; text: string }[];
  features: Feature[];
  /** Said out loud under the features when some of them are not built. */
  featuresNote?: string;
  outcomes: string[];
  /** One caption per gallery picture, in order. */
  galleryCaptions: string[];
  /** Text of the labelled placeholder shown while there are no screenshots. */
  galleryPlaceholder?: string;
};

export type Swatch = { name: string; hex: string; use: string; share: string };

/** ORBIT: a design and motion film, so it has its own shape. */
export type FilmCaseStudy = CaseStudyBase & {
  kind: "film";
  /** Said at the top of the page: what ORBIT is and is not. */
  honesty: string;
  direction: {
    palette: Swatch[];
    type: { name: string; role: string }[];
    principles: { title: string; text: string }[];
  };
  exploration: { image: ImageAsset; title: string; text: string }[];
  interfaces: { image: ImageAsset; title: string; text: string }[];
  scenes: { time: string; title: string; text: string }[];
  motion: { title: string; text: string }[];
  techniques: { title: string; text: string }[];
  video: FilmVideo;
};

/** A film shown on a case study. */
export type FilmVideo = {
  src: string;
  poster: ImageAsset;
  /** Where the same film can be watched or downloaded elsewhere, if anywhere. */
  watchUrl?: string;
  specs: string;
  chapters: { seconds: number; label: string }[];
};

/** LUMI: an app concept, told through its screens and its film's storyboard. Not a working product. */
export type ConceptCaseStudy = CaseStudyBase & {
  kind: "concept";
  /** Said at the top of the page: what LUMI is and is not. */
  honesty: string;
  /** The design challenge. Say so if no user problem was researched. */
  challenge: string[];
  features: { title: string; text: string }[];
  featuresNote: string;
  process: { title: string; text: string }[];
  storyboard: { image: ImageAsset; time: string; title: string; text: string }[];
  screens: { image: ImageAsset; title: string; text: string }[];
  direction: {
    palette: { name: string; hex: string; use: string }[];
    type: { name: string; role: string }[];
    principles: { title: string; text: string }[];
  };
  deliverables: string[];
  outcome: string;
  /** Shown under the cover picture. */
  coverNote: string;
  video: FilmVideo;
};

export type CaseStudy = SoftwareCaseStudy | FilmCaseStudy | ConceptCaseStudy;
