import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ContrastTable } from "@/components/design-system/ContrastTable";
import { DsSection, DsSpecimen } from "@/components/design-system/Section";
import { ColorSwatch } from "@/components/design-system/Swatch";
import { projects } from "@/data/projects";
import { contrastRatio } from "@/lib/design/luxury";
import { readLuxuryColors } from "@/lib/design/luxury-values";
import type { ProjectStatus } from "@/types";

/** The colour values, read from the stylesheet (globals.css, section 9.1) when the site is built. */
const LUXURY = readLuxuryColors();

/**
 * The second button is found by its outline, so the outline must stand out from
 * whatever it sits on by 3 to 1 or more. Worked out here from the real values.
 */
const OUTLINE_GROUNDS = [
  ["Obsidian", LUXURY.obsidian],
  ["Surface 1", LUXURY.surface1],
  ["Surface 2", LUXURY.surface2],
  ["Surface 3", LUXURY.surface3],
] as const;
const OUTLINE_RATIOS = OUTLINE_GROUNDS.map(([name, ground]) => ({ name, ratio: contrastRatio(LUXURY.ashRose, ground) }));
const OUTLINE_LOWEST = OUTLINE_RATIOS.reduce((lowest, entry) => (entry.ratio < lowest.ratio ? entry : lowest));

/**
 * A PRIVATE PREVIEW of the luxury design system (Stage 03 of the luxury 3D
 * redesign): the colours, type and parts that later stages will use.
 *
 * Hidden three ways: nothing on the site links to it, it is left out of the
 * sitemap, and search engines are told not to list it. On the published site
 * (Vercel's production deployment) the address is an ordinary "not found" page;
 * it answers only on a developer's computer and on Vercel's preview copies.
 *
 * Every sample of project text and every picture below is read from
 * src/data/projects.ts: nothing about a project is written here.
 */
export const metadata: Metadata = {
  title: "Design system (private preview)",
  robots: { index: false, follow: false },
  // Without this the page would inherit the home page's address as its own.
  alternates: { canonical: "/design-system" },
};

/** The width and side padding every block of the page shares. */
const CONTAINER = "mx-auto max-w-[var(--lx-content)] px-[var(--lx-gutter)]";

const SECTIONS = [
  ["colour", "Colour"],
  ["tints", "Tints"],
  ["contrast", "Contrast"],
  ["display-type", "Display type"],
  ["text-type", "Text type"],
  ["controls", "Controls"],
  ["surfaces", "Surfaces"],
  ["case-study", "Case-study parts"],
  ["shape", "Shape and space"],
  ["motion", "Motion"],
  ["light", "Light"],
  ["rules", "Rules"],
] as const;

const STATUS: Record<ProjectStatus, { label: string; className: string }> = {
  live: { label: "Live", className: "lx-status-live" },
  "in-development": { label: "In development", className: "lx-status-development" },
  concept: { label: "Concept", className: "lx-status-concept" },
};

/** The names the five project rooms carry in the redesign, in the site's project order. */
const ROOMS = [
  "Crimson Orbital Observatory",
  "Obsidian Automotive Atelier",
  "Immersive Sound Chamber",
  "Deep-Space Observatory",
  "Dream Destination World",
] as const;

/** The seven chapters every case study will follow. */
const CHAPTERS = [
  "Cinematic project hero",
  "Project overview and objectives",
  "Design and development process",
  "Actual screenshots and implemented features",
  "Technologies and technical implementation",
  "Verified outcomes",
  "Related projects and navigation",
] as const;

const SHARES = [
  { name: "Obsidian", token: "--lx-obsidian", share: 75 },
  { name: "Garnet", token: "--lx-garnet", share: 15 },
  { name: "Ash Rose", token: "--lx-ash-rose", share: 8 },
  { name: "Copper", token: "--lx-copper", share: 2 },
] as const;

const SPACES = [
  ["1", "0.25rem", 4],
  ["2", "0.5rem", 8],
  ["3", "0.75rem", 12],
  ["4", "1rem", 16],
  ["5", "1.5rem", 24],
  ["6", "2rem", 32],
  ["7", "3rem", 48],
  ["8", "4.5rem", 72],
  ["9", "7rem", 112],
] as const;

const MOTION = [
  ["--lx-dur-quick", "160 ms", "Colour changing under the pointer"],
  ["--lx-dur-base", "260 ms", "Underlines, borders, small moves"],
  ["--lx-dur-slow", "520 ms", "Panels and pictures arriving"],
  ["--lx-dur-light", "2,400 ms", "Lights coming up in a 3D scene"],
  ["--lx-ease-out", "cubic-bezier(0.16, 1, 0.3, 1)", "Arrive quickly, settle softly. The default"],
  ["--lx-ease-in-out", "cubic-bezier(0.65, 0, 0.35, 1)", "Things that travel and stop"],
] as const;

const DO = [
  "Body text in Bone, Mist or Smoke. All three pass on every ground, Garnet included.",
  "Garnet as a surface or as a light: buttons, lacquer, one wall-wash.",
  "Copper for small marks only: index numbers, the focus ring, the active dot, an inlay line.",
  "Ash Rose for hairlines, borders and large quiet labels.",
  "The serif for display headings and a rare italic line. Manrope for everything else.",
  "One soft shadow under a raised panel, as if it stood on the floor.",
];

const DO_NOT = [
  "No glow, bloom or neon outline around anything.",
  "No gradient text and no gradient fill on buttons. The wall-wash and the caption plate are the only gradients.",
  "Garnet is never text on black: 1.9 to 1 cannot be read.",
  "Copper text never on Surface 3 or on Garnet.",
  "The serif is never bold. The family has no bold and a faked one looks cheap.",
  "No frosted glass. A panel is solid.",
];

export default function DesignSystemPage() {
  // Never on the published site. Vercel sets VERCEL_ENV to "production" only there.
  if (process.env.VERCEL_ENV === "production") notFound();

  const aerotrack = projects.find((project) => project.slug === "aerotrack");
  const lumi = projects.find((project) => project.slug === "lumi");
  if (!aerotrack || !lumi) notFound();
  const aerotrackCover = aerotrack.images.cover;
  const lumiCover = lumi.images.cover;
  const aerotrackStatus = aerotrack.status ? STATUS[aerotrack.status] : null;

  return (
    <div className="lx-scope min-h-dvh">
      <main id="main">
        <div className="lx-wash">
          <div className={CONTAINER}>
            <div className="flex flex-wrap items-baseline justify-between gap-4 pt-10">
              <p className="lx-label">Afnan&rsquo;s Portfolio · Design system</p>
              <p className="lx-index">Stage 03 · Private preview</p>
            </div>
            <div className="pb-[var(--lx-space-8)] pt-[var(--lx-space-9)]">
              <h1 className="lx-hero max-w-[12ch]">
                <span className="sr-only">Design system: </span>Dark stone, <em>quiet light.</em>
              </h1>
              <hr className="lx-inlay mt-10" />
              <p className="lx-lead mt-8">
                The colours, type and parts that the next stages of the redesign will use. This page is private: nothing
                on the site links to it, search engines are asked not to list it, and no public page uses any of this
                yet.
              </p>
              <nav aria-label="Sections of this page" className="mt-12">
                <ol className="flex flex-wrap gap-x-8 gap-y-3">
                  {SECTIONS.map(([id, name], index) => (
                    <li key={id} className="flex items-baseline gap-2">
                      <span aria-hidden="true" className="lx-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <a href={`#${id}`} className="lx-link lx-label text-lx-bone">
                        {name}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </div>
        </div>

        <div className={CONTAINER}>
            {/* 01 ------------------------------------------------------------ */}
            <DsSection
              index="01"
              id="colour"
              title="Colour"
              note="Four approved colours. The bar shows roughly how much of any view each one takes: mostly stone, a little lacquer, a trace of metal."
            >
              <div
                className="flex h-20 overflow-hidden rounded-[var(--lx-radius-panel)] border border-lx-line"
                role="img"
                aria-label="Share of a view: Obsidian about 75%, Garnet about 15%, Ash Rose about 8%, Copper about 2%"
              >
                {SHARES.map((item) => (
                  <div key={item.name} style={{ flexGrow: item.share, backgroundColor: `var(${item.token})` }} />
                ))}
              </div>
              <ul className="lx-small mt-3 flex flex-wrap gap-x-6 gap-y-1">
                {SHARES.map((item) => (
                  <li key={item.name}>
                    {item.name}, about {item.share}%
                  </li>
                ))}
              </ul>

              <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 xl:grid-cols-4">
                <ColorSwatch
                  name="Obsidian Black"
                  hex={LUXURY.obsidian}
                  token="--lx-obsidian"
                  role="The building: page ground, stone, shadow."
                />
                <ColorSwatch
                  name="Garnet"
                  hex={LUXURY.garnet}
                  token="--lx-garnet"
                  role="Lacquer, main buttons, and one hidden wall light per room."
                />
                <ColorSwatch
                  name="Ash Rose"
                  hex={LUXURY.ashRose}
                  token="--lx-ash-rose"
                  role="Plaster and felt; hairlines, borders, large quiet labels."
                />
                <ColorSwatch
                  name="Warm Copper"
                  hex={LUXURY.copper}
                  token="--lx-copper"
                  role="Small metal only: inlay lines, index numbers, the focus ring."
                />
              </div>
            </DsSection>

            {/* 02 ------------------------------------------------------------ */}
            <DsSection
              index="02"
              id="tints"
              title="Tints"
              note="The four colours cannot carry body text on black, so nine tints are mixed from them: with white for text, with Obsidian for surfaces. No new hue enters."
            >
              <h3 className="lx-label">Text</h3>
              <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3">
                <ColorSwatch name="Bone" hex={LUXURY.bone} token="--lx-bone" recipe="white + 9% Ash Rose" role="Headings and main text." />
                <ColorSwatch name="Mist" hex={LUXURY.mist} token="--lx-mist" recipe="white + 30% Ash Rose" role="Body text." />
                <ColorSwatch name="Smoke" hex={LUXURY.smoke} token="--lx-smoke" recipe="white + 52% Ash Rose" role="Captions and labels." />
              </div>

              <h3 className="lx-label mt-14">Surfaces</h3>
              <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3">
                <ColorSwatch name="Surface 1" hex={LUXURY.surface1} token="--lx-surface-1" recipe="Obsidian + 6% Ash Rose" role="Raised panels." />
                <ColorSwatch name="Surface 2" hex={LUXURY.surface2} token="--lx-surface-2" recipe="Obsidian + 12% Ash Rose" role="Cards and menus." />
                <ColorSwatch name="Surface 3" hex={LUXURY.surface3} token="--lx-surface-3" recipe="Obsidian + 20% Ash Rose" role="Hovered cards." />
              </div>

              <h3 className="lx-label mt-14">Garnet steps</h3>
              <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3">
                <ColorSwatch name="Garnet Deep" hex={LUXURY.garnetDeep} token="--lx-garnet-deep" recipe="Garnet + 40% Obsidian" role="A pressed button." />
                <ColorSwatch name="Garnet Lit" hex={LUXURY.garnetLit} token="--lx-garnet-lit" recipe="Garnet + 14% white" role="A hovered button; a button's lit top edge." />
                <ColorSwatch name="Garnet Light" hex={LUXURY.garnetLight} token="--lx-garnet-light" recipe="Garnet + 34% white" role="Small marks that must show on black." />
              </div>
            </DsSection>

            {/* 03 ------------------------------------------------------------ */}
            <DsSection
              index="03"
              id="contrast"
              title="Contrast"
              note="Every text colour on every ground, calculated from the colour values when the site is built. Each cell is painted in the two colours it describes."
            >
              <ContrastTable />
            </DsSection>

            {/* 04 ------------------------------------------------------------ */}
            <DsSection
              index="04"
              id="display-type"
              title="Display type"
              note="Instrument Serif, in the only two styles it has: regular and italic. For display headings and a rare editorial line. Never bold."
            >
              <DsSpecimen label="Hero name" facts={[".lx-hero", "64 to 208 px", "About 11.5% of the screen width"]}>
                <p className="lx-hero">Afnan Ramz</p>
              </DsSpecimen>
              <DsSpecimen label="Room and project titles" facts={[".lx-display", "40 to 72 px"]}>
                <p className="lx-display">{ROOMS[0]}</p>
                <p className="lx-display mt-4">
                  <em>{ROOMS[2]}</em>
                </p>
              </DsSpecimen>
              <DsSpecimen label="Chapter titles" facts={[".lx-title", "30 to 48 px"]}>
                <p className="lx-title">{CHAPTERS[1]}</p>
              </DsSpecimen>
              <DsSpecimen label="Editorial line" facts={[".lx-editorial", "22 to 28 px, italic", "Use rarely"]}>
                <p className="lx-editorial max-w-[30ch]">Make everything feel real.</p>
              </DsSpecimen>
              <DsSpecimen label="Characters" facts={["Regular, then italic", "Latin letters and figures"]}>
                <p className="lx-title break-words">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789</p>
                <p className="lx-title mt-3 break-words">
                  <em>ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789</em>
                </p>
              </DsSpecimen>
            </DsSection>

            {/* 05 ------------------------------------------------------------ */}
            <DsSection
              index="05"
              id="text-type"
              title="Text type"
              note="Manrope, the font the site already uses, for body text, navigation, labels and interface. The sample words are real project text."
            >
              <DsSpecimen label="Section heading" facts={[".lx-heading", "28 to 44 px, weight 600"]}>
                <p className="lx-heading">{CHAPTERS[2]}</p>
              </DsSpecimen>
              <DsSpecimen label="Subheading" facts={[".lx-subheading", "18 to 22 px, weight 600"]}>
                <p className="lx-subheading">{CHAPTERS[4]}</p>
              </DsSpecimen>
              <DsSpecimen label="Opening paragraph" facts={[".lx-lead", "17 to 20 px, Bone"]}>
                <p className="lx-lead">{aerotrack.description}</p>
              </DsSpecimen>
              <DsSpecimen label="Body" facts={[".lx-body", "15 to 17 px, Mist", "Lines up to 62 characters"]}>
                <p className="lx-body">{lumi.description}</p>
              </DsSpecimen>
              <DsSpecimen label="Caption" facts={[".lx-small", "13 px, Smoke"]}>
                <p className="lx-small">{aerotrack.links.liveNote ?? aerotrack.category}</p>
              </DsSpecimen>
              <DsSpecimen label="Label" facts={[".lx-label", "12 px capitals, Smoke"]}>
                <p className="lx-label">{aerotrack.category}</p>
              </DsSpecimen>
              <DsSpecimen label="Index number" facts={[".lx-index", "12 px, Copper", "Obsidian, Surface 1 or 2 only"]}>
                <p className="lx-index">01 / {String(projects.length).padStart(2, "0")}</p>
              </DsSpecimen>
            </DsSection>

            {/* 06 ------------------------------------------------------------ */}
            <DsSection
              index="06"
              id="controls"
              title="Controls"
              note="Square-edged buttons with wide capitals. The states are frozen side by side so they can be compared; the first button in each row is live, so the pointer and the Tab key can be tried on it."
            >
              <DsSpecimen label="Main button" facts={[".lx-btn .lx-btn-primary", "Garnet, Bone label", "Lit top edge, no glow"]}>
                <div className="flex flex-wrap gap-x-5 gap-y-8">
                  <ButtonState caption="Rest (live)" kind="primary" />
                  <ButtonState caption="Hover" kind="primary" state="hover" />
                  <ButtonState caption="Pressed" kind="primary" state="pressed" />
                  <ButtonState caption="Keyboard focus" kind="primary" state="focus" />
                  <ButtonState caption="Switched off" kind="primary" disabled />
                </div>
              </DsSpecimen>
              <DsSpecimen
                label="Second button"
                facts={[
                  ".lx-btn .lx-btn-secondary",
                  `Solid Ash Rose outline, ${OUTLINE_RATIOS[0].ratio.toFixed(2)} to 1 on Obsidian`,
                  `Lowest: ${OUTLINE_LOWEST.ratio.toFixed(2)} to 1 on ${OUTLINE_LOWEST.name} (3 needed)`,
                  "Hover: Smoke outline, Surface 2 fill",
                  "Never on Garnet",
                ]}
              >
                <div className="flex flex-wrap gap-x-5 gap-y-8">
                  <ButtonState caption="Rest (live)" kind="secondary" />
                  <ButtonState caption="Hover" kind="secondary" state="hover" />
                  <ButtonState caption="Pressed" kind="secondary" state="pressed" />
                  <ButtonState caption="Keyboard focus" kind="secondary" state="focus" />
                  <ButtonState caption="Switched off" kind="secondary" disabled />
                </div>
              </DsSpecimen>
              <DsSpecimen label="Large size" facts={[".lx-btn-lg", "56 px tall", "For the one main action of a view"]}>
                <div className="flex flex-wrap gap-5">
                  <button type="button" className="lx-btn lx-btn-lg lx-btn-primary">
                    View project
                  </button>
                  <button type="button" className="lx-btn lx-btn-lg lx-btn-secondary">
                    Contact
                  </button>
                </div>
              </DsSpecimen>
              <DsSpecimen label="Link on its own" facts={[".lx-link", "A Copper line draws in", "Navigation, calls to read more"]}>
                <div className="flex flex-wrap gap-x-10 gap-y-4">
                  <Link href={`/projects/${aerotrack.slug}`} className="lx-link lx-label text-lx-bone">
                    View case study
                  </Link>
                  <span data-lx-state="hover" className="lx-link lx-label text-lx-bone">
                    Hover, frozen
                  </span>
                </div>
              </DsSpecimen>
              <DsSpecimen label="Link in a sentence" facts={[".lx-link-inline", "Always underlined", "Colour alone must not mark a link"]}>
                <p className="lx-body">
                  The full story of {aerotrack.title} is in its{" "}
                  <Link href={`/projects/${aerotrack.slug}`} className="lx-link-inline">
                    case study
                  </Link>
                  .
                </p>
              </DsSpecimen>
            </DsSection>

            {/* 07 ------------------------------------------------------------ */}
            <DsSection
              index="07"
              id="surfaces"
              title="Surfaces"
              note="Panels are solid, like lacquered board, with a hairline border and nearly square corners. The panel below is the project information panel a room will show, filled with real project text."
            >
              <div className="grid gap-10 xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]">
                <article className="lx-panel lx-panel-raised p-8 md:p-10">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="lx-index">01 / {String(projects.length).padStart(2, "0")}</p>
                    {aerotrackStatus ? <p className={`lx-status ${aerotrackStatus.className}`}>{aerotrackStatus.label}</p> : null}
                  </div>
                  <p className="lx-label mt-8">{ROOMS[0]}</p>
                  <h3 className="lx-display mt-3">{aerotrack.title}</h3>
                  <p className="lx-label mt-3">{aerotrack.category}</p>
                  <p className="lx-body mt-6">{aerotrack.description}</p>
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Built with">
                    {aerotrack.technologies.map((technology) => (
                      <li key={technology} className="lx-tag">
                        {technology}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link href={`/projects/${aerotrack.slug}`} className="lx-btn lx-btn-primary">
                      View case study
                    </Link>
                    {aerotrack.links.live ? (
                      <a href={aerotrack.links.live} target="_blank" rel="noopener noreferrer" className="lx-btn lx-btn-secondary">
                        Live site<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : null}
                  </div>
                </article>

                <div className="space-y-10">
                  <div>
                    <h3 className="lx-label">Three steps of height</h3>
                    <div className="mt-5 space-y-3">
                      <div className="lx-panel flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4">
                        <p className="lx-subheading">Surface 1</p>
                        <p className="lx-small">.lx-panel</p>
                      </div>
                      <div className="lx-panel lx-panel-raised flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4">
                        <p className="lx-subheading">Surface 2</p>
                        <p className="lx-small">.lx-panel-raised</p>
                      </div>
                      <div className="lx-panel flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 bg-lx-surface-3 px-5 py-4">
                        <p className="lx-subheading">Surface 3</p>
                        <p className="lx-small">A hovered card</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="lx-label">Project status</h3>
                    <p className="lx-small mt-2 max-w-[48ch]">
                      Words and a small mark, no box. The mark changes shape as well as colour: a filled dot, an open
                      ring, a dashed ring.
                    </p>
                    <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
                      {(Object.keys(STATUS) as ProjectStatus[]).map((status) => (
                        <li key={status} className={`lx-status ${STATUS[status].className}`}>
                          {STATUS[status].label}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="lx-label">Tags</h3>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {lumi.technologies.map((technology) => (
                        <li key={technology} className="lx-tag">
                          {technology}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </DsSection>

            {/* 08 ------------------------------------------------------------ */}
            <DsSection
              index="08"
              id="case-study"
              title="Case-study parts"
              note="The pieces the seven-chapter case studies will be built from, in a later step. Nothing on the case-study pages has changed."
            >
              <DsSpecimen label="Chapter heading" facts={[".lx-chapter-head", "Hairline, index, label, title"]}>
                <div className="lx-chapter-head">
                  <div className="flex items-baseline gap-4">
                    <p className="lx-index">02</p>
                    <p className="lx-label">Chapter 2 of {CHAPTERS.length}</p>
                  </div>
                  <h3 className="lx-display">{CHAPTERS[1]}</h3>
                </div>
              </DsSpecimen>

              {lumiCover ? (
                <DsSpecimen label="Picture, caption, credit" facts={[".lx-figure-frame", ".lx-caption", ".lx-credit (11.5 px)"]}>
                  <figure className="max-w-[44rem]">
                    <div className="lx-figure-frame">
                      <Image
                        src={lumiCover.src}
                        alt={lumiCover.alt}
                        width={lumiCover.width}
                        height={lumiCover.height}
                        sizes="(min-width: 1024px) 704px, 100vw"
                        className="h-auto w-full"
                      />
                    </div>
                    <figcaption>
                      <p className="lx-caption">
                        {lumi.title}: {lumiCover.label ?? lumi.category}.
                      </p>
                      {lumiCover.credits && lumiCover.credits.length > 0 ? (
                        <ul className="lx-credit" aria-label="Photo credits for this picture">
                          {lumiCover.credits.map((credit) => (
                            <li key={credit.work}>
                              &ldquo;{credit.work}&rdquo; by {credit.author},{" "}
                              <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer">
                                {credit.license}
                              </a>
                              ,{" "}
                              <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
                                source<span className="sr-only"> of {credit.work}</span>
                              </a>
                              {credit.modified ? " (cropped, with interface on top)" : ""}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </figcaption>
                  </figure>
                </DsSpecimen>
              ) : null}

              <DsSpecimen label="Facts row" facts={[".lx-facts", "A list of short facts", "Wraps to fit the width"]}>
                <dl className="lx-facts">
                  <div>
                    <dt>Project</dt>
                    <dd>{aerotrack.title}</dd>
                  </div>
                  <div>
                    <dt>Kind</dt>
                    <dd>{aerotrack.category}</dd>
                  </div>
                  {aerotrackStatus ? (
                    <div>
                      <dt>Status</dt>
                      <dd>{aerotrackStatus.label}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>Built with</dt>
                    <dd>{aerotrack.technologies.slice(0, 3).join(", ")}</dd>
                  </div>
                </dl>
              </DsSpecimen>

              <DsSpecimen label="Reading progress" facts={[".lx-progress", "Ash Rose track, Garnet read", "Copper dot at the reader"]}>
                <p className="lx-label">Chapter 3 of {CHAPTERS.length}</p>
                <div
                  className="lx-progress mt-4"
                  role="img"
                  aria-label={`Sample: chapter 3 of ${CHAPTERS.length}`}
                  style={{ "--lx-progress": `${Math.round((3 / CHAPTERS.length) * 100)}%` } as CSSProperties}
                />
              </DsSpecimen>
            </DsSection>

            {/* 09 ------------------------------------------------------------ */}
            <DsSection
              index="09"
              id="shape"
              title="Shape and space"
              note="Nearly square corners, thin lines, and the page rhythm the site already has, so nothing shifts when the colours change."
            >
              <DsSpecimen label="Corners" facts={["Three sizes", "No pills, no large rounding"]}>
                <div className="grid max-w-[36rem] grid-cols-3 gap-5">
                  {(
                    [
                      ["2 px", "Buttons", "--lx-radius-control"],
                      ["4 px", "Tags, thumbnails", "--lx-radius-chip"],
                      ["6 px", "Panels, picture frames", "--lx-radius-panel"],
                    ] as const
                  ).map(([size, use, token]) => (
                    <div key={token}>
                      <div className="h-20 border border-lx-line-strong bg-lx-surface-2" style={{ borderRadius: `var(${token})` }} />
                      <p className="lx-subheading mt-3">{size}</p>
                      <p className="lx-small">{use}</p>
                    </div>
                  ))}
                </div>
              </DsSpecimen>
              <DsSpecimen label="Lines" facts={["Ash Rose at four strengths", "Copper as a short inlay"]}>
                <dl className="max-w-[36rem] space-y-5">
                  {(
                    [
                      ["Faint, 14%", "Dividers inside a panel", "--lx-line-faint"],
                      ["Regular, 24%", "Panel borders, section rules", "--lx-line"],
                      ["Strong, 45%", "Hovered borders, the reading-progress track", "--lx-line-strong"],
                      ["Control, solid", "The outline that shows where a control is: the second button", "--lx-line-control"],
                    ] as const
                  ).map(([name, use, token]) => (
                    <div key={token}>
                      <div className="h-px" style={{ backgroundColor: `var(${token})` }} />
                      <dt className="lx-label mt-2">{name}</dt>
                      <dd className="lx-small">{use}</dd>
                    </div>
                  ))}
                  <div>
                    <hr className="lx-inlay" />
                    <dt className="lx-label mt-2">Copper inlay</dt>
                    <dd className="lx-small">One short line per heading group at most</dd>
                  </div>
                </dl>
              </DsSpecimen>
              <DsSpecimen label="Spacing steps" facts={["--lx-space-1 to 9", "4 to 112 px"]}>
                <ul className="space-y-2">
                  {SPACES.map(([step, rem, px]) => (
                    <li key={step} className="flex items-center gap-4">
                      <span className="lx-index w-6">{step}</span>
                      <span aria-hidden="true" className="h-3 bg-lx-ash-rose" style={{ width: `var(--lx-space-${step})` }} />
                      <span className="lx-small">
                        {px} px ({rem})
                      </span>
                    </li>
                  ))}
                </ul>
              </DsSpecimen>
              <DsSpecimen label="Page rhythm" facts={["The same values the site uses today"]}>
                <dl className="lx-facts">
                  <div>
                    <dt>Section padding</dt>
                    <dd>112 px; 160 px from 768 px wide</dd>
                  </div>
                  <div>
                    <dt>Side padding</dt>
                    <dd>32, 48, then 64 px</dd>
                  </div>
                  <div>
                    <dt>Widest content</dt>
                    <dd>1500 px</dd>
                  </div>
                  <div>
                    <dt>Longest text line</dt>
                    <dd>62 characters</dd>
                  </div>
                </dl>
              </DsSpecimen>
            </DsSection>

            {/* 10 ------------------------------------------------------------ */}
            <DsSection
              index="10"
              id="motion"
              title="Motion"
              note="One thing moves at a time, and the visitor caused it. Visitors who ask their device for less motion get almost none: the site's existing rule already covers everything here."
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[36rem] text-left">
                  <caption className="sr-only">Timing values of the design system</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="lx-label pb-3 pr-6 font-semibold">
                        Name
                      </th>
                      <th scope="col" className="lx-label pb-3 pr-6 font-semibold">
                        Value
                      </th>
                      <th scope="col" className="lx-label pb-3 font-semibold">
                        Used for
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOTION.map(([token, value, use]) => (
                      <tr key={token}>
                        <th scope="row" className="border-t border-lx-line-faint py-3 pr-6 font-mono text-[12px] font-normal text-lx-smoke">
                          {token}
                        </th>
                        <td className="border-t border-lx-line-faint py-3 pr-6 text-lx-bone">{value}</td>
                        <td className="border-t border-lx-line-faint py-3">{use}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="lx-small mt-6">
                To see them, move the pointer over the live buttons and the &ldquo;View case study&rdquo; link in
                section 06.
              </p>
            </DsSection>

            {/* 11 ------------------------------------------------------------ */}
            <DsSection
              index="11"
              id="light"
              title="Light"
              note="Light comes from a hidden lamp and lands on a surface. Nothing glows. These are the only two gradients in the system."
            >
              <DsSpecimen label="Wall-wash" facts={[".lx-wash", "One per section at most", "Drawn once, never animated"]}>
                <div className="lx-panel lx-wash p-8 md:p-12">
                  <p className="lx-index">Garnet at 34%</p>
                  <p className="lx-display mt-5 max-w-[16ch]">
                    A hidden lamp, <em>top left.</em>
                  </p>
                  <p className="lx-body mt-5">
                    The top of this page carries the same wash. It fades to bare Obsidian well before the text ends.
                  </p>
                </div>
              </DsSpecimen>

              {aerotrackCover ? (
                <DsSpecimen label="Caption plate" facts={[".lx-plate", "Behind words over a picture or 3D", "Bone text only"]}>
                  <figure className="lx-figure-frame relative max-w-[44rem]">
                    <Image
                      src={aerotrackCover.src}
                      alt={aerotrackCover.alt}
                      width={aerotrackCover.width}
                      height={aerotrackCover.height}
                      sizes="(min-width: 1024px) 704px, 100vw"
                      className="h-auto w-full"
                    />
                    <figcaption className="lx-plate absolute inset-x-0 bottom-0 px-6 pb-5 pt-16">
                      <p className="lx-index">01 / {String(projects.length).padStart(2, "0")}</p>
                      <p className="lx-title mt-2">{aerotrack.title}</p>
                    </figcaption>
                  </figure>
                </DsSpecimen>
              ) : null}
            </DsSection>

            {/* 12 ------------------------------------------------------------ */}
            <DsSection
              index="12"
              id="rules"
              title="Rules"
              note="The short version of the creative direction: make everything feel real, not glowing."
            >
              <div className="grid gap-10 md:grid-cols-2">
                <div>
                  <h3 className="lx-subheading">Do</h3>
                  <ul className="mt-4">
                    {DO.map((rule) => (
                      <li key={rule} className="lx-body border-t border-lx-line-faint py-3">
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="lx-subheading">Do not</h3>
                  <ul className="mt-4">
                    {DO_NOT.map((rule) => (
                      <li key={rule} className="lx-body border-t border-lx-line-faint py-3">
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </DsSection>
        </div>
      </main>

      <footer className={CONTAINER}>
        <div className="border-t border-lx-line py-10">
            <p className="lx-small max-w-[70ch]">
              The public site still uses its current colours. Stage 04 changes them, after approval. The jet engine at
              the top of the home page keeps its own colours and type and is not part of this system.
            </p>
            <p className="mt-4">
              <Link href="/" className="lx-link lx-label text-lx-bone">
                Back to the site
              </Link>
            </p>
        </div>
      </footer>
    </div>
  );
}

/** One button with one state frozen for comparison, and its name underneath. Only the "rest" sample can be focused. */
function ButtonState({
  caption,
  kind,
  state,
  disabled,
}: {
  caption: string;
  kind: "primary" | "secondary";
  state?: "hover" | "pressed" | "focus";
  disabled?: boolean;
}) {
  return (
    <div>
      <button
        type="button"
        className={`lx-btn lx-btn-${kind}`}
        data-lx-state={state}
        disabled={disabled}
        tabIndex={state ? -1 : undefined}
      >
        View project
      </button>
      <p className="lx-small mt-3">{caption}</p>
    </div>
  );
}
