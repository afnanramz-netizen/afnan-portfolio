import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/components/creator/creator.css";
import { CreatorMarquee, type MarqueeTile } from "@/components/creator/CreatorMarquee";
import { FramedStrip, type FramedTile } from "@/components/creator/FramedStrip";
import { projects } from "@/data/projects";
import { projectPath } from "@/lib/projects";
import type { ImageAsset } from "@/types";

/**
 * A PRIVATE PREVIEW of a new way to show the project pictures on the home page (idea "1 + 2": framed screens in one
 * calm strip), with the strip that is on the live site below it for comparison. Nothing on the home page changes
 * until Afnan approves it (if he does not, the next idea is a fanned deck of cards).
 *
 * Hidden like /design-system, /background-preview and /gallery-preview: nothing links to it, it is not in the
 * sitemap, search engines are told not to list it, and on the published site the address is a "not found" page.
 */
export const metadata: Metadata = {
  title: "Project screens (private preview)",
  robots: { index: false, follow: false },
  alternates: { canonical: "/strip-preview" },
};

/** Each project's own colour, for the glow under its screens. */
const ACCENT: Record<string, string> = {
  aerotrack: "#38bdf8",
  autovera: "#ff6b2c",
  sonora: "#2dd4bf",
  orbit: "#5b7cff",
  lumi: "#f2b56b",
};

const wide = (picture: ImageAsset | undefined): picture is ImageAsset => Boolean(picture) && picture!.width > picture!.height;
const names = (picture: ImageAsset) => [...new Set((picture.credits ?? []).map((credit) => credit.author.split(" / ")[0]))].join(", ");

/** The address shown in a screen's browser bar: the live site without "https://", or the case study's. */
function address(live: string | undefined, slug: string) {
  if (!live) return `afnan-portfolio-ten.vercel.app/projects/${slug}`;
  const url = new URL(live);
  return (url.host + url.pathname).replace(/\/$/, "");
}

/** Two screens per project (its cover and its first other wide picture), alternating between projects. */
function framedTiles(): FramedTile[] {
  const lists = projects.map((project) => {
    const pictures = [project.images.cover, ...project.images.gallery].filter(wide);
    const unique = pictures.filter((picture, i) => pictures.findIndex((other) => other.src === picture.src) === i);
    return unique.slice(0, 2).map((picture) => ({
      src: picture.src,
      alt: picture.alt,
      width: picture.width,
      height: picture.height,
      href: projectPath(project.slug),
      project: project.title,
      label: picture.label ?? project.category,
      address: address(project.links?.live, project.slug),
      accent: ACCENT[project.slug] ?? "#9aa8b4",
      credit: names(picture) ? `Photo, CC BY: ${names(picture)}` : null,
    }));
  });
  const all: FramedTile[] = [];
  for (let i = 0; lists.some((list) => i < list.length); i++) for (const list of lists) if (i < list.length) all.push(list[i]);
  return all;
}

/** The strip on the live site now (the same pictures the home page uses), for comparison. */
function currentRows(): [MarqueeTile[], MarqueeTile[]] {
  const lists = projects.map((project) =>
    [project.images.cover, ...project.images.gallery]
      .filter(wide)
      .map((picture) => ({ src: picture.src, alt: picture.alt, href: projectPath(project.slug), credit: names(picture) ? `Photo, CC BY: ${names(picture)}` : null })),
  );
  const all: MarqueeTile[] = [];
  for (let i = 0; lists.some((list) => i < list.length); i++) for (const list of lists) if (i < list.length) all.push(list[i]);
  const half = Math.ceil(all.length / 2);
  return [all.slice(0, half), all.slice(half)];
}

const LABEL = "px-6 text-xs font-medium uppercase tracking-[0.25em] text-[#D7E2EA]/60 md:px-10";

export default function StripPreviewPage() {
  // Never on the published site. Vercel sets VERCEL_ENV to "production" only there.
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <div className="creator-root min-h-screen">
      <header className="px-6 pb-[28vh] pt-16 md:px-10">
        <p className={LABEL.replace("px-6 ", "").replace(" md:px-10", "")}>Private preview</p>
        <h1 className="hero-heading mt-4 font-black uppercase leading-none tracking-tight" style={{ fontSize: "clamp(2.6rem, 8vw, 120px)" }}>
          Project screens
        </h1>
        <p className="mt-6 max-w-[620px] font-light leading-relaxed text-[#D7E2EA]/80">
          Scroll down. First the new strip: framed screens in one calm row, each picture whole, a glow in each project&apos;s
          colour; move the mouse over a screen. Below it, the strip on your live site now, for comparison.
        </p>
      </header>

      <p className={LABEL}>New · framed screens</p>
      <FramedStrip tiles={framedTiles()} />

      <div className="h-[35vh]" />
      <p className={LABEL}>Now · on the live site</p>
      <CreatorMarquee rows={currentRows()} />
      <div className="h-[70vh]" />
    </div>
  );
}
