/**
 * Shared TypeScript types for the whole site.
 *
 * Every file in src/data/ is checked against these shapes, so a typo (a missing
 * field, a wrong name) shows up as a red underline in the editor and fails the
 * build instead of breaking the page later.
 */

/** A picture on the site. Files live in /public, so `src` starts with "/". */
export type ImageAsset = {
  /** Public path, e.g. "/images/projects/autovera/home.webp". */
  src: string;
  /** Describes the picture for screen readers. Always required. */
  alt: string;
  /** Pixel size of the original file. Needed so the page never jumps while loading. */
  width: number;
  height: number;
  /** Photographs inside this picture whose licence requires a credit. It is shown beside the picture. */
  credits?: ProjectCredit[];
  /** A short name for the picture, e.g. "Airports". Pictures with a label appear in the project card's preview row. */
  label?: string;
};

/** Everything about you that is words. Edited in src/data/profile.ts. */
export type Profile = {
  /** Your full name, e.g. for the page title. */
  name: string;
  /** The short name shown as the site logo, e.g. "AFNAN". */
  brand: string;
  /** Your professional title. */
  title: string;
  /** The line under the big heading in the hero. */
  tagline: string;
  /** One or two sentences under the tagline. */
  introduction: string;
  /** The text of the small availability badge in the hero. */
  availability: string;
  /** Your personal story, one string per paragraph. */
  story: string[];
  /** Short description used by search engines and link previews. */
  siteDescription: string;
  /** The avatar picture. The path comes from lib/constants.ts. */
  avatar: Omit<ImageAsset, "width" | "height">;
  /** The big portrait in the Hero only. It can differ from `avatar`, which is the small About portrait. */
  heroAvatar: ImageAsset;
};

/** "concept" is design work that is not a working product, and says so. */
export type ProjectStatus = "live" | "in-development" | "concept";

export type ProjectLinks = {
  /** Public address of the running project. Leave out until you have one. */
  live?: string;
  /** Public code repository. Leave out if the repository is private. */
  repo?: string;
  /** Wording of the button for `live`, when "Visit live site" is not right (e.g. "Watch the film"). */
  liveLabel?: string;
  /** A film that plays on this site itself, e.g. "/projects/lumi#film". Shows a "Watch the film" link. */
  film?: string;
  /** One honest line shown under the live link, e.g. that the first visit can be slow. */
  liveNote?: string;
};

/** Which abstract artwork to show while a project has no real screenshot. */
export type ProjectPlaceholder = "radar" | "waveform" | "showroom";

/** Attribution that a licence (such as Creative Commons) requires. */
export type ProjectCredit = {
  /** What kind of work it is, shown before its name: "Textures", "Photograph"… Defaults to "3D model". */
  kind?: string;
  /** Name of the work, e.g. "Lamborghini huracan". */
  work: string;
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  /** True if you changed the work. CC BY requires saying so. */
  modified?: boolean;
};

/** One portfolio project. The single source for every project component. */
export type Project = {
  /** Lower-case id, also the name of its image folder under /public/images/projects/. */
  slug: string;
  title: string;
  /** Shown in capitals above the title, e.g. "LUXURY AUTOMOTIVE MARKETPLACE". */
  category: string;
  /** Two or three sentences. */
  description: string;
  /** Only things that are really built. Short phrases. */
  highlights: string[];
  technologies: string[];
  status?: ProjectStatus;
  links: ProjectLinks;
  images: {
    /** Main picture for the project card. Leave out until a real one exists. */
    cover?: ImageAsset;
    /** Extra screenshots, shown in the scrolling marquee. */
    gallery: ImageAsset[];
  };
  /** Artwork shown instead of the cover while there is no real screenshot. */
  placeholder: ProjectPlaceholder;
  /** A featured project gets a large full-width panel in the showcase, with its highlights listed. */
  featured?: boolean;
  credits?: ProjectCredit[];
  /** Credits for pictures that appear only on the case-study page. Listed there and in the footer, not on the home page card. */
  caseStudyCredits?: ProjectCredit[];
};

/** A group of skills, e.g. "Frontend". Edited in src/data/skills.ts. */
export type SkillCategory = {
  id: string;
  title: string;
  skills: string[];
};

export type SocialPlatform =
  | "github"
  | "linkedin"
  | "instagram"
  | "x"
  | "youtube"
  | "other";

export type SocialLink = {
  platform: SocialPlatform;
  /** Text shown on the link, e.g. "GitHub". */
  label: string;
  url: string;
};

/** One item in the navigation bar. */
export type NavLink = {
  label: string;
  /** Page section to scroll to, e.g. "#about". */
  href: string;
  /** The section id without "#", e.g. "about". */
  id: string;
};
