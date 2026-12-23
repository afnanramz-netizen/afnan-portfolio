/**
 * Shapes for the case-study pages (src/data/case-studies.ts).
 *
 * The short card text of each project stays in src/data/projects.ts; these
 * types describe the longer story shown on /projects/<slug>. Every case study
 * is checked against them, so a missing field fails the build.
 */

import type { ImageAsset, ProjectCredit } from "@/types";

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

/** One technology and the job it actually does in this project. */
export type TechRole = { name: string; role: string };

/** Something written down before or during the build, and the record it comes from. */
export type PlanningItem = { title: string; text: string; record: string };

export type Planning = {
  /** One or two sentences: how this project was planned. */
  summary: string;
  items: PlanningItem[];
  /** Said plainly: what was not done, or not written down. */
  notDone: string;
};

/** A problem met while building, how it was dealt with, and the record that supports both. */
export type Challenge = { problem: string; solution: string; record: string };

/** One of a software project’s own colours. */
export type Tone = { name: string; hex: string; use: string };

/** A software project’s own look: its real colours and typefaces, read from its code. */
export type DesignSystem = { note: string; palette: Tone[]; type: { name: string; role: string }[] };

/** The one diagram that belongs to a single project. Every figure in it comes from that project’s records. */
export type Signature =
  | { kind: "data-path"; title: string; note: string; steps: { name: string; where: string; points: string[] }[] }
  | { kind: "weights"; title: string; note: string; rows: { name: string; before: number; after: number }[] }
  | { kind: "timeline"; title: string; note: string; rows: { label: string; title: string; status: string; text: string }[] };

/** A feature told with its own screenshot. */
export type Spotlight = { image: ImageAsset; title: string; text: string; /** 3D models by other makers visible in the picture. */ credits?: ProjectCredit[] };

type CaseStudyBase = {
  slug: string;
  /** For search engines and link previews: one plain sentence, 160 characters at most. */
  metaDescription: string;
  /**
   * The page title search engines show, without the site name (that is added after it). Name the project and say what
   * it is in the words people search, about 50 characters or fewer. Without it the title is "<project>: <category> case study".
   */
  seoTitle?: string;
  /**
   * Live web apps only: the schema.org category of the app (for example "TravelApplication"). When it is set, the page's
   * structured data also describes the project as a WebApplication, pointing at its live address.
   */
  appCategory?: string;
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
  /** What each main technology does here. Shown instead of a bare list of names. */
  techRoles: TechRole[];
  planning: Planning;
  /** Only problems and fixes that the project’s own records support. */
  challenges: Challenge[];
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
  /** Said under Screens when some screens are not pictured, and why. */
  galleryNote?: string;
  /**
   * Gallery pictures that belong to the case study only. They are kept out of src/data/projects.ts on purpose:
   * every picture listed there also joins the home page's moving strip.
   */
  extraShots?: { image: ImageAsset; caption: string }[];
  designSystem: DesignSystem;
  signature: Signature;
  /** Key features shown large with their own screenshot. */
  spotlights: Spotlight[];
  /** How the spotlights are laid out, so the three software pages do not look alike. */
  spotlightStyle: "console" | "lookbook" | "stage";
  /** Phone-size screenshots, shown as their own row. */
  phoneScreens?: { image: ImageAsset; title: string; text: string }[];
};

export type Swatch = { name: string; hex: string; use: string; share: string };

/** ORBIT: a design and motion film, so it has its own shape. */
export type FilmCaseStudy = CaseStudyBase & {
  kind: "film";
  /** Where the film stands: what is published, and what is not. */
  outcomes: string[];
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
