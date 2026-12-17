import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Avatar3D } from "@/components/avatar/Avatar3D";
import { AvatarUniverse, type UniverseItem } from "@/components/gallery/AvatarUniverse";
import { caseStudies } from "@/data/case-studies";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { ASSETS } from "@/lib/constants";
import type { ImageAsset, ProjectCredit } from "@/types";

/**
 * A PRIVATE PREVIEW of Stage 08 (revised): the avatar inside a 3D space, with twelve separate display screens
 * floating round him, each showing a real screenshot from one of the five projects.
 *
 * It is here, and not on the home page, on purpose: nothing on the home page changes until this is approved.
 * Add ?view=left, ?view=right, ?view=rear or ?view=full to the address to look at the scene from another side.
 *
 * Hidden like /design-system and /background-preview: nothing links to it, it is not in the sitemap, search
 * engines are told not to list it, and on the published site the address is an ordinary "not found" page.
 */
export const metadata: Metadata = {
  title: "Avatar and project screens (private preview)",
  robots: { index: false, follow: false },
  alternates: { canonical: "/gallery-preview" },
};

/**
 * The twelve screens, in the order the keyboard moves through them (and the order of the scene's twelve places).
 * Each names a real picture in public/images/projects/<project>/. `label` is used only if the site's own data
 * has no short name for that picture.
 */
const SCREENS: { slug: string; file: string; label: string }[] = [
  { slug: "aerotrack", file: "home.webp", label: "Live globe" },
  { slug: "aerotrack", file: "statistics.webp", label: "Statistics" },
  { slug: "aerotrack", file: "phone-map.webp", label: "Map on a phone" },
  { slug: "autovera", file: "home.webp", label: "Home page" },
  { slug: "autovera", file: "3d-configurator.webp", label: "3D configurator" },
  { slug: "autovera", file: "phone-car-page.webp", label: "Car page on a phone" },
  { slug: "sonora", file: "home-universe.webp", label: "Home page" },
  { slug: "sonora", file: "journey-discover.webp", label: "Discover" },
  { slug: "orbit", file: "home.webp", label: "Home screen" },
  { slug: "orbit", file: "satellite-tracking.webp", label: "Satellite tracking" },
  { slug: "lumi", file: "cover.webp", label: "App screens" },
  { slug: "lumi", file: "screen-04-destination.webp", label: "Destination screen" },
];
const STATUS: Record<string, string> = { live: "Live", "in-development": "In development", concept: "Concept" };

/** Is this one of the site's picture records? */
const isPicture = (value: unknown): value is ImageAsset =>
  typeof value === "object" && value !== null && typeof (value as ImageAsset).src === "string" && typeof (value as ImageAsset).alt === "string" && typeof (value as ImageAsset).width === "number";

/**
 * Finds a picture's own record (its description, size, short name and credits) in the site's data: first among
 * the project's cover and gallery, then anywhere in its case study. Nothing is made up: a picture the data does
 * not describe is left out and reported.
 */
function findPicture(slug: string, file: string): { picture: ImageAsset; name: string | null } | null {
  const ends = `/${slug}/${file}`;
  const project = projects.find((entry) => entry.slug === slug);
  const listed = [project?.images?.cover, ...(project?.images?.gallery ?? [])].find((image) => image?.src.endsWith(ends));
  if (listed) return { picture: listed, name: listed.label ?? null };
  let found: { picture: ImageAsset; name: string | null } | null = null;
  const seen = new Set<unknown>();
  const walk = (value: unknown, owner: unknown) => {
    if (found || typeof value !== "object" || value === null || seen.has(value)) return;
    seen.add(value);
    if (isPicture(value) && value.src.endsWith(ends)) {
      const title = typeof owner === "object" && owner !== null ? (owner as { title?: unknown }).title : null;
      found = { picture: value, name: value.label ?? (typeof title === "string" ? title : null) };
      return;
    }
    for (const child of Array.isArray(value) ? value : Object.values(value)) walk(child, value);
  };
  walk(caseStudies[slug], null);
  return found;
}

/** The credit a picture's licence asks for, in the same words the project cards use. */
function creditFor(pictureCredits: ProjectCredit[] | undefined, projectCredits: ProjectCredit[] | undefined): string | null {
  const authors = (credits: ProjectCredit[]) => [...new Set(credits.map((credit) => credit.author.split(" / ")[0]))].join(", ");
  if (pictureCredits && pictureCredits.length > 0) return `Photos, CC BY: ${authors(pictureCredits)}. Titles and sources in the case study and the footer.`;
  if (!projectCredits || projectCredits.length === 0) return null;
  const kinds = [...new Set(projectCredits.map((credit) => credit.kind ?? "3D model"))].join(" and ");
  return `${kinds}, CC BY: ${authors(projectCredits)}. Titles and sources in the case study and the footer.`;
}

export default function GalleryPreviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  const items: UniverseItem[] = [];
  const missing: string[] = [];
  for (const screen of SCREENS) {
    const project = projects.find((entry) => entry.slug === screen.slug);
    const record = findPicture(screen.slug, screen.file);
    if (!project || !record) {
      missing.push(`${screen.slug}/${screen.file}`); // never an invented picture: one the data does not describe is reported, not replaced
      continue;
    }
    items.push({
      slug: project.slug,
      project: project.title,
      category: project.category,
      status: project.status ? (STATUS[project.status] ?? null) : null,
      description: project.description,
      label: record.name ?? screen.label,
      picture: { src: record.picture.src, alt: record.picture.alt, width: record.picture.width, height: record.picture.height },
      credit: creditFor(record.picture.credits, project.credits),
    });
  }
  const still = profile.heroAvatar;

  return (
    <main id="main" tabIndex={-1} className="lx-scope min-h-dvh outline-none">
      <AvatarUniverse items={items} modelUrl={ASSETS.avatarModel} dracoPath={ASSETS.avatarDracoPath} still={{ src: still.src, alt: still.alt, width: still.width, height: still.height }} viewSwitch>
        <Avatar3D variant="hero" live />
      </AvatarUniverse>
      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <p className="lx-label">Private preview · Stage 08, revised</p>
        <p className="lx-small mt-3">
          The avatar with {items.length} floating screens. The home page is unchanged. Every picture is one of the site&apos;s own project screenshots, with its own
          description.
        </p>
        {missing.length > 0 && <p className="lx-small mt-3">No record found for: {missing.join(", ")}.</p>}
      </div>
    </main>
  );
}
