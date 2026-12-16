"use client";

import { motion, MotionConfig, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, ViewTransition, type ReactNode } from "react";
import { PhotoCredit } from "@/components/case-study/PhotoCredit";
import { ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE } from "@/lib/animations";
import { cn, padNumber } from "@/lib/utils";
import type { Project } from "@/types";
import type { CaseStudy } from "@/types/case-study";

const STATUS_LABEL = { live: "Live", "in-development": "In development", concept: "Concept" } as const;

/**
 * The top of a case study: a way back, the title and tagline, the project's
 * facts and buttons, and its picture in a frame that drifts a little as you
 * scroll. The picture carries the same transition name as the card it came
 * from, so it grows out of the card when you arrive.
 */
export function CaseHero({
  project,
  study,
  position,
  jumpTo,
  mark,
  coverNote,
}: {
  project: Project;
  study: CaseStudy;
  position: { index: number; total: number };
  /** Id of the section the "Jump" button scrolls to. */
  jumpTo: { id: string; label: string };
  /** A project's own logo mark, shown above its name. */
  mark?: ReactNode;
  /** A line under the picture saying what it is. */
  coverNote?: string;
}) {
  const reducedMotion = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [-10, 10]);
  const frameRotate = useTransform(scrollYProgress, [0, 0.5, 1], [2.2, 0, -2.2]);

  const { cover } = project.images;
  const live = project.links.live;
  const repo = project.links.repo;
  const isFilm = study.kind === "film";
  const note = coverNote ?? (isFilm ? "A frame from the film. Everything on screen is designed for the camera." : null);

  /*
   * Every piece of this block arrives the same way. The same three settings are
   * always passed, whatever the visitor's motion setting: the page is first drawn
   * on the server with the pieces faded out, so they must always be told to end
   * visible. (Dropping these settings for "reduce motion" once left the whole
   * block invisible on a direct visit or a refresh.) The no-movement part is
   * handled by <MotionConfig reducedMotion="user"> below: with "reduce motion"
   * on, the pieces fade in where they stand and do not rise.
   */
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: DURATION.base, delay, ease: EASE.out },
  });

  return (
    <MotionConfig reducedMotion="user">
    <header className="relative px-5 pb-12 pt-32 sm:px-8 md:px-12 md:pb-20 md:pt-40 lg:px-16">
      <div className="mx-auto grid max-w-[1500px] items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <motion.div {...rise(0)}>
            <MagneticButton strength={0.25} max={6}>
            <Link
              href="/#projects"
              transitionTypes={["nav-back"]}
              className="group inline-flex min-h-11 items-center gap-3 py-2 text-[12px] font-semibold uppercase tracking-label text-secondary transition-colors hover:text-foreground"
            >
              <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-300 group-hover:-translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M13 8H3M7 4L3 8l4 4" />
              </svg>
              Back to Projects
            </Link>
            </MagneticButton>
          </motion.div>

          <motion.p {...rise(0.08)} className="mt-10 text-[12px] font-semibold uppercase leading-relaxed tracking-label" style={{ color: "var(--cs-accent)" }}>
            {padNumber(position.index)} / {padNumber(position.total)} · {project.category}
          </motion.p>
          {mark && (
            <motion.div {...rise(0.1)} className="mt-6" style={{ color: "var(--cs-accent)" }}>
              {mark}
            </motion.div>
          )}
          <motion.h1
            {...rise(0.14)}
            className={cn(
              "mt-4 break-words text-foreground",
              mark
                ? "font-serif text-[clamp(3.6rem,13vw,7.5rem)] font-normal uppercase leading-[0.95] tracking-[0.16em] lg:text-[clamp(3.4rem,6.4vw,7rem)]"
                : "text-[clamp(3rem,11vw,6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.05em] lg:text-[clamp(2.6rem,4.7vw,5.4rem)]",
            )}
          >
            {project.title}
          </motion.h1>
          <motion.p {...rise(0.22)} className="mt-6 max-w-lg text-lg font-light leading-relaxed text-secondary md:text-xl">
            {study.tagline}
          </motion.p>

          <motion.dl {...rise(0.3)} className="mt-9 grid max-w-xl grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3">
            {study.facts.map((fact) => (
              <div key={fact.label} className="border-t border-line pt-3">
                <dt className="text-[12px] font-semibold uppercase tracking-label text-muted">{fact.label}</dt>
                <dd className="mt-1 text-[14px] leading-snug text-foreground">{fact.value}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.div {...rise(0.38)} className="mt-10 flex flex-wrap items-center gap-4">
            {live && (
              <Button href={live} external cursorLabel="OPEN">
                {project.links.liveLabel ?? "Visit live site"}
              </Button>
            )}
            {project.links.film && (
              <Button href="#film" cursorLabel="PLAY">
                Watch the film
              </Button>
            )}
            {repo && (
              <Button href={repo} external variant="ghost" cursorLabel="OPEN">
                Source code
              </Button>
            )}
            <a
              href={`#${jumpTo.id}`}
              className="inline-flex min-h-11 items-center text-[12px] font-semibold uppercase tracking-label text-secondary underline decoration-line-strong underline-offset-4 transition-colors hover:text-foreground"
            >
              {jumpTo.label}
            </a>
            {!live && project.status === "in-development" && (
              <span className="text-[12px] font-semibold uppercase tracking-label text-muted">
                {STATUS_LABEL["in-development"]}: no public link yet
              </span>
            )}
          </motion.div>
        </div>

        {/* the picture */}
        <motion.div
          {...rise(0.18)}
          ref={frameRef}
          style={reducedMotion ? undefined : { rotate: frameRotate }}
          className="lg:col-span-7"
        >
          <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
            <div
              className="skeleton relative aspect-[16/10] overflow-hidden rounded-card border border-line shadow-[0_60px_120px_-50px_var(--shadow-deep)] lg:rounded-surface"
              style={{ boxShadow: `0 0 0 1px color-mix(in srgb, var(--cs-accent) 18%, transparent), 0 60px 120px -50px var(--shadow-deep), 0 0 90px -30px var(--cs-glow)` }}
            >
              <motion.div style={reducedMotion ? undefined : { y: imageY, scale: 1.05 }} className="absolute inset-0">
                {cover ? (
                  <Image
                    src={cover.src}
                    alt={cover.alt}
                    width={cover.width}
                    height={cover.height}
                    sizes="(min-width: 1024px) 58vw, 92vw"
                    priority
                    className="size-full object-cover"
                  />
                ) : (
                  <ProjectPlaceholder kind={project.placeholder} title={project.title} />
                )}
              </motion.div>
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-line" />
            </div>
          </ViewTransition>
          {note && <p className="mt-4 text-[13px] leading-relaxed text-muted">{note}</p>}
          <PhotoCredit credits={cover?.credits} className="mt-3" />
        </motion.div>
      </div>
    </header>
    </MotionConfig>
  );
}
