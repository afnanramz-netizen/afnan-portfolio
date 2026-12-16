"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { PhotoCreditLine } from "@/components/case-study/PhotoCredit";
import { ProjectMotif } from "@/components/projects/ProjectMotif";
import { ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";
import { Tag } from "@/components/ui/Tag";
import { useLowPower } from "@/hooks/useLowPower";
import { useMagnet } from "@/hooks/useMagnet";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { projectPath } from "@/lib/projects";
import { cn, padNumber } from "@/lib/utils";
import type { CaseTheme } from "@/types/case-study";
import type { ImageAsset, Project, ProjectCredit } from "@/types";

const STATUS_LABEL = { live: "Live", "in-development": "In development", concept: "Concept" } as const;

/**
 * How a card is built:
 *  "feature" = a full-width panel, picture stage beside the words, with the project's highlights;
 *  "wide"    = the same shape, quieter: no highlights;
 *  "card"    = an upright card, picture stage above the words.
 */
export type ShowcaseVariant = "feature" | "wide" | "card";

const FLOAT_SPRING = { stiffness: 120, damping: 20, mass: 0.7 } as const;

const ACTION =
  "relative z-[4] inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-[12px] font-semibold uppercase tracking-label text-secondary transition-colors duration-300 hover:border-[var(--copper-line)] hover:text-foreground";

/** One line for work whose licence asks for a credit, when it is not a photograph inside the picture. */
function creditLine(credits: ProjectCredit[] | undefined): string | null {
  if (!credits || credits.length === 0) return null;
  const kinds = [...new Set(credits.map((credit) => credit.kind ?? "3D model"))].join(" and ");
  const authors = [...new Set(credits.map((credit) => credit.author.split(" / ")[0]))].join(", ");
  return `${kinds}, CC BY: ${authors}. Titles and sources in the case study and the footer.`;
}

/**
 * One project in the showcase.
 *
 * The picture sits on a "stage" painted in the project's own colours, with a
 * line drawing behind it. Under the picture is a row of small previews: point
 * at one, tap it or press it, and the big picture changes to that view. Only
 * the cover is downloaded at first; a preview's full picture is fetched the
 * first time it is asked for.
 *
 * The whole card is one link to the case study (a single stretched link, so
 * keyboard and screen-reader users meet one clear destination). The preview
 * buttons and the "Live demo" link sit above it.
 *
 * With a mouse, the picture drifts a few pixels with the pointer and the
 * drawing behind it drifts the other way, so the stage has depth. That is off
 * for touch screens and "reduce motion". The card rises into place once, the
 * first time it scrolls into view; with "reduce motion", or with scripts
 * blocked, it is simply there.
 */
export function ShowcaseCard({
  project,
  index,
  variant,
  flip = false,
  theme,
}: {
  project: Project;
  index: number;
  variant: ShowcaseVariant;
  /** Side-by-side cards only: put the words on the left and the picture on the right. */
  flip?: boolean;
  /** The project's own colours (from its case study), passed in so this card does not carry every case study's text. */
  theme?: CaseTheme;
}) {
  const reducedMotion = useReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const lowPower = useLowPower();
  const floatOn = finePointer && !reducedMotion && !lowPower;

  const { cover } = project.images;
  const previews: ImageAsset[] = cover ? [cover, ...project.images.gallery.filter((image) => image.label)] : [];
  const hasRail = previews.length > 1;
  const [active, setActive] = useState(0);
  // which previews have been asked for (only those are downloaded at full size)
  const [asked, setAsked] = useState<number[]>([]);
  const current = previews[active];

  function show(next: number) {
    setActive(next);
    if (next > 0) setAsked((list) => (list.includes(next) ? list : [...list, next]));
  }

  // Rise into place the first time the card scrolls into view, and run the drawing's movement only while on screen.
  const cardRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    let first = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // a card already on screen when the page opens is left alone; one below the fold is armed, then revealed
        if (first) card.dataset.reveal = entry.isIntersecting ? "shown" : "armed";
        else if (entry.isIntersecting) card.dataset.reveal = "shown";
        first = false;
        card.dataset.live = String(entry.isIntersecting);
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.06 },
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  // Pointer position inside the card, 0 to 1.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const screenX = useSpring(useTransform(px, [0, 1], [-9, 9]), FLOAT_SPRING);
  const screenY = useSpring(useTransform(py, [0, 1], [-7, 7]), FLOAT_SPRING);
  const motifX = useSpring(useTransform(px, [0, 1], [10, -10]), FLOAT_SPRING);
  const motifY = useSpring(useTransform(py, [0, 1], [8, -8]), FLOAT_SPRING);

  // the round arrow is a little magnet of its own
  const arrowRef = useRef<HTMLSpanElement>(null);
  const arrow = useMagnet(arrowRef, { strength: 0.35, radius: 50, max: 9 });

  function onMove(event: ReactPointerEvent<HTMLElement>) {
    if (!floatOn) return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width);
    py.set((event.clientY - box.top) / box.height);
  }
  function onLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  const sideBySide = variant !== "card";
  const feature = variant === "feature";
  const live = project.links.live;
  const credit = cover?.credits ? null : creditLine(project.credits);
  const colours = {
    "--sc-accent": theme?.accent ?? "var(--accent)",
    "--sc-glow": theme?.glow ?? "transparent",
    "--sc-ground": theme?.ground ?? "var(--surface)",
  } as CSSProperties;

  return (
    <article
      ref={cardRef}
      aria-labelledby={`showcase-${project.slug}`}
      data-scene-hover
      data-cursor="label"
      data-cursor-label="VIEW PROJECT"
      data-variant={variant}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={colours}
      className={cn(
        "sc group relative isolate flex h-full flex-col overflow-hidden rounded-card border border-line bg-elevated/80 shadow-[0_50px_100px_-50px_var(--shadow-deep)] transition-[border-color,box-shadow] duration-500 hover:border-[var(--copper-line)] focus-within:border-[var(--copper-line)] lg:rounded-surface",
        sideBySide && "lg:grid",
        sideBySide && (flip ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.62fr)]" : "lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]"),
      )}
    >
      {/* ---- the stage: the project's colours, its drawing, and the picture ---- */}
      <div
        className={cn(
          "sc-stage relative flex flex-col justify-center overflow-hidden p-4 sm:p-7",
          feature ? "lg:p-10 xl:p-12" : "lg:p-9",
          "border-b border-line",
          !sideBySide && "flex-1",
          sideBySide && (flip ? "lg:order-2 lg:border-b-0 lg:border-l" : "lg:border-b-0 lg:border-r"),
        )}
      >
        <motion.div style={floatOn ? { x: motifX, y: motifY } : undefined} className="absolute -inset-4">
          <ProjectMotif kind={theme?.atmosphere} />
        </motion.div>

        {/* which view is showing (a project with no picture yet says so inside its frame instead) */}
        {cover && (
          <div data-rise className="relative mb-3 flex items-center justify-between gap-4 sm:mb-4">
            <p className="flex min-w-0 items-center gap-2.5 text-label text-secondary" aria-live="polite">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[var(--sc-accent)]" />
              <span className="truncate">{current?.label ?? "Preview"}</span>
            </p>
            {hasRail && (
              <p aria-hidden="true" className="shrink-0 text-label tabular-nums text-muted">
                {padNumber(active + 1)} / {padNumber(previews.length)}
              </p>
            )}
          </div>
        )}

        <motion.div data-rise style={{ ...(floatOn ? { x: screenX, y: screenY } : {}), ["--rise" as string]: 1 }} className="relative">
          <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
            <div
              className="sc-screen relative overflow-hidden rounded-panel border border-white/10 bg-surface"
              style={{ aspectRatio: cover ? `${cover.width} / ${cover.height}` : "16 / 10" }}
            >
              {cover ? (
                <>
                  <Image
                    src={cover.src}
                    alt={cover.alt}
                    width={cover.width}
                    height={cover.height}
                    sizes={sideBySide ? "(min-width: 1024px) 56vw, 92vw" : "(min-width: 1024px) 52vw, (min-width: 768px) 46vw, 92vw"}
                    className="size-full object-cover"
                  />
                  {previews.map((image, i) =>
                    i > 0 && asked.includes(i) ? (
                      <Image
                        key={image.src}
                        src={image.src}
                        alt={active === i ? image.alt : ""}
                        aria-hidden={active === i ? undefined : true}
                        width={image.width}
                        height={image.height}
                        sizes={sideBySide ? "(min-width: 1024px) 56vw, 92vw" : "(min-width: 1024px) 52vw, (min-width: 768px) 46vw, 92vw"}
                        className={cn("absolute inset-0 size-full object-cover transition-opacity duration-500", active === i ? "opacity-100" : "opacity-0")}
                      />
                    ) : null,
                  )}
                </>
              ) : (
                <ProjectPlaceholder kind={project.placeholder} title={project.title} />
              )}
            </div>
          </ViewTransition>
        </motion.div>

        {/* the preview row */}
        {hasRail && (
          <div
            data-rise
            role="group"
            aria-label={`Preview pictures of ${project.title}`}
            style={{ ["--rise" as string]: 2 }}
            className="relative z-[4] mt-3 flex gap-1.5 min-[360px]:gap-2 sm:mt-5 lg:gap-3"
          >
            {previews.map((image, i) => (
              <button
                key={image.src}
                type="button"
                aria-pressed={active === i}
                aria-label={`Show picture: ${image.label}`}
                data-cursor="label"
                data-cursor-label="PREVIEW"
                onClick={() => show(i)}
                onPointerEnter={(event) => event.pointerType === "mouse" && show(i)}
                className="sc-thumb group/thumb flex min-w-0 flex-1 flex-col gap-2 text-left"
              >
                <span className="sc-thumb-frame relative block aspect-[16/10] min-h-11 w-full overflow-hidden rounded-[10px] border border-white/10 bg-surface">
                  <Image src={image.src} alt="" width={image.width} height={image.height} sizes="(min-width: 1024px) 150px, 22vw" className="size-full object-cover" />
                </span>
                <span className="hidden truncate text-[12px] font-semibold tracking-wide text-muted transition-colors duration-300 group-hover/thumb:text-foreground group-aria-pressed/thumb:text-foreground sm:block">
                  {image.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ---- the words (not positioned on purpose: the stretched link below then covers the whole card) ---- */}
      <div
        className={cn(
          "flex flex-col gap-5 p-6 sm:p-8",
          feature ? "lg:justify-center lg:p-10 xl:p-12" : sideBySide ? "lg:justify-center lg:p-10" : "",
          sideBySide && flip && "lg:order-1",
        )}
      >
        <div data-rise style={{ ["--rise" as string]: 1 }} className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-3">
            {feature && (
              <p className="flex items-center gap-3 whitespace-nowrap text-label text-secondary">
                {/* the short rule is left out where the column is too narrow for it and the status tag on one line */}
                <span aria-hidden="true" className="hidden h-px w-8 bg-[var(--copper-line)] sm:block lg:hidden xl:block" />
                Featured project
              </p>
            )}
            <span aria-hidden="true" className="text-silver text-5xl font-extrabold leading-none tracking-[-0.05em] md:text-6xl">
              {padNumber(index + 1)}
            </span>
          </div>
          {project.status && (
            <Tag tone="foreground">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--sc-accent)]" />
              {STATUS_LABEL[project.status]}
            </Tag>
          )}
        </div>

        <div data-rise style={{ ["--rise" as string]: 2 }} className="flex flex-col gap-3">
          <p className="text-label text-secondary">{project.category}</p>
          <h3
            id={`showcase-${project.slug}`}
            className={cn("font-extrabold uppercase leading-[0.95] tracking-[-0.04em]", feature ? "text-[clamp(2.25rem,3.4vw,3.75rem)]" : "text-[clamp(2rem,3vw,3.25rem)]")}
          >
            <span className="inline-block transition-transform duration-500 ease-out group-hover:translate-x-2">{project.title}</span>
          </h3>
        </div>

        <p data-rise style={{ ["--rise" as string]: 3 }} className="max-w-xl text-[15px] font-normal leading-relaxed text-secondary">
          {project.description}
        </p>

        {feature && (
          <ul data-rise style={{ ["--rise" as string]: 4 }} aria-label="Highlights" className="hidden flex-col gap-2.5 border-t border-line pt-5 md:flex">
            {project.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-3 text-[14px] leading-snug text-secondary">
                <span aria-hidden="true" className="mt-[0.5em] size-[5px] shrink-0 rounded-full bg-[var(--sc-accent)]" />
                {highlight}
              </li>
            ))}
          </ul>
        )}

        <div data-rise style={{ ["--rise" as string]: 5 }} className="flex flex-col gap-4">
          <PhotoCreditLine credits={cover?.credits} />
          {credit && <p className="text-[12px] leading-relaxed text-muted">{credit}</p>}
          <ul className="flex flex-wrap gap-2" aria-label="Technologies and tools">
            {project.technologies.map((technology) => (
              <Tag as="li" variant="text" key={technology} className="transition-colors duration-300 group-hover:border-line-strong">
                {technology}
              </Tag>
            ))}
          </ul>
        </div>

        <div data-rise="fade" style={{ ["--rise" as string]: 6 }} className={cn("flex flex-wrap items-center gap-x-5 gap-y-3 pt-2", !sideBySide && "mt-auto")}>
          {/* The one stretched link: it covers the whole card. */}
          <Link
            href={projectPath(project.slug)}
            transitionTypes={["nav-forward"]}
            aria-label={`View case study: ${project.title}`}
            className="inline-flex min-h-11 items-center gap-3 text-[12px] font-semibold uppercase tracking-label text-foreground after:absolute after:inset-0 after:z-[3] after:content-['']"
          >
            View Case Study
            <motion.span
              ref={arrowRef}
              aria-hidden="true"
              style={{ x: arrow.x, y: arrow.y }}
              className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-brand text-ink transition-transform duration-500 group-hover:scale-110"
            >
              {/* two arrows: the first leaves to the right as the second arrives from the left */}
              <svg viewBox="0 0 16 16" className="size-3.5 transition-transform duration-500 ease-out group-hover:translate-x-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
              <svg viewBox="0 0 16 16" className="absolute size-3.5 -translate-x-6 transition-transform duration-500 ease-out group-hover:translate-x-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </motion.span>
          </Link>
          {live && (
            <a href={live} target="_blank" rel="noopener noreferrer" data-cursor="label" data-cursor-label="OPEN" className={ACTION}>
              {project.links.liveLabel ?? "Live Demo"}
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
              </svg>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {project.links.film && (
            <Link href={project.links.film} transitionTypes={["nav-forward"]} data-cursor="label" data-cursor-label="PLAY" className={ACTION}>
              Watch the film
              <span className="sr-only">: {project.title}</span>
            </Link>
          )}
        </div>
        {project.links.liveNote && (
          <p data-rise style={{ ["--rise" as string]: 6 }} className="-mt-2 text-[12px] leading-relaxed text-muted">
            {project.links.liveNote}
          </p>
        )}
      </div>
    </article>
  );
}
