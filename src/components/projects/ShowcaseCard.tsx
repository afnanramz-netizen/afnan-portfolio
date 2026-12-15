"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, ViewTransition, type PointerEvent as ReactPointerEvent } from "react";
import { ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";
import { RevealMask } from "@/components/motion/RevealMask";
import { useLowPower } from "@/hooks/useLowPower";
import { useMagnet } from "@/hooks/useMagnet";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { projectPath } from "@/lib/projects";
import { cn, padNumber } from "@/lib/utils";
import type { Project } from "@/types";

const STATUS_LABEL = { live: "Live", "in-development": "In development" } as const;

/** How the card sits in the desktop grid, and how its picture is cropped. */
export type ShowcaseLayout = {
  /** Tailwind classes for column span and vertical offset (large screens only). */
  placement: string;
  /** Tailwind aspect-ratio class for the picture. */
  aspect: string;
};

const TILT_SPRING = { stiffness: 140, damping: 18, mass: 0.6 } as const;

/**
 * One project card of the showcase. The whole card is one link to the case
 * study (a single stretched link, so keyboard and screen-reader users meet one
 * clear destination).
 *
 * With a mouse the card tilts a few degrees toward the pointer, and its layers
 * slide by different amounts (the picture the most, the arrow next, then the
 * number and the title) so it reads as having depth. A soft copper light
 * follows the pointer, the border turns copper and the arrow swaps for a
 * second one. All of that is off for touch screens and "reduce motion"; the
 * pointer light is also off on modest devices.
 */
export function ShowcaseCard({
  project,
  index,
  layout,
  accent = "#a66bff",
  glow = "rgb(166 107 255 / 0.2)",
}: {
  project: Project;
  index: number;
  layout: ShowcaseLayout;
  /** The project's own colours (from its case study), passed in so this card does not carry every case study's text. */
  accent?: string;
  glow?: string;
}) {
  const reducedMotion = useReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const lowPower = useLowPower();
  const tiltOn = finePointer && !reducedMotion;
  const lightOn = tiltOn && !lowPower;

  const { cover } = project.images;
  const live = project.links.live;

  // Pointer position inside the card, 0 to 1.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-7, 7]), TILT_SPRING);
  const rotateX = useSpring(useTransform(py, [0, 1], [6, -6]), TILT_SPRING);
  // layers: the picture moves most, text least
  const imageX = useSpring(useTransform(px, [0, 1], [14, -14]), TILT_SPRING);
  const imageY = useSpring(useTransform(py, [0, 1], [10, -10]), TILT_SPRING);
  const numberX = useSpring(useTransform(px, [0, 1], [-10, 10]), TILT_SPRING);
  const titleX = useSpring(useTransform(px, [0, 1], [-6, 6]), TILT_SPRING);
  const lightX = useTransform(px, (v) => `${v * 100}%`);
  const lightY = useTransform(py, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(440px circle at ${lightX} ${lightY}, rgb(201 138 94 / 0.17), transparent 62%)`;

  // the round arrow is a little magnet of its own
  const arrowRef = useRef<HTMLSpanElement>(null);
  const arrow = useMagnet(arrowRef, { strength: 0.35, radius: 50, max: 9 });

  function onMove(event: ReactPointerEvent<HTMLElement>) {
    if (!tiltOn) return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width);
    py.set((event.clientY - box.top) / box.height);
  }
  function onLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <div className="h-full [perspective:1400px]">
      <motion.article
        aria-labelledby={`showcase-${project.slug}`}
        data-scene-hover
        data-cursor="label"
        data-cursor-label="VIEW PROJECT"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={tiltOn ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined}
        className="group relative isolate flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-elevated/80 shadow-[0_50px_100px_-50px_var(--shadow-deep)] transition-[border-color,box-shadow] duration-500 hover:border-[var(--copper-line)] hover:shadow-[0_50px_100px_-50px_var(--shadow-deep),0_0_0_1px_var(--copper-soft)] focus-within:border-[var(--copper-line)] lg:rounded-[2.25rem]"
      >
        {/* the picture: unveiled by a mask the first time it scrolls into view */}
        <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
          <div className={cn("relative w-full overflow-hidden bg-surface", layout.aspect)}>
            <RevealMask>
              <motion.div
                style={tiltOn ? { x: imageX, y: imageY, scale: 1.08 } : undefined}
                className="absolute inset-0"
              >
                {cover ? (
                  <Image
                    src={cover.src}
                    alt={cover.alt}
                    width={cover.width}
                    height={cover.height}
                    sizes="(min-width: 1024px) 58vw, 92vw"
                    className="size-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.035]"
                  />
                ) : (
                  <ProjectPlaceholder kind={project.placeholder} title={project.title} />
                )}
              </motion.div>
            </RevealMask>
            {/* the project's own colour on the picture's lower edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ background: `linear-gradient(to top, ${glow}, transparent 45%)` }}
            />
          </div>
        </ViewTransition>

        {/* soft copper light that follows the pointer */}
        {lightOn && (
          <motion.div
            aria-hidden="true"
            style={{ background: light }}
            className="pointer-events-none absolute inset-0 z-[1] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}

        {/* the words (not positioned on purpose: the stretched link below then covers the whole card, picture included) */}
        <div className="flex flex-1 flex-col gap-5 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <motion.span
              aria-hidden="true"
              style={tiltOn ? { x: numberX } : undefined}
              className="text-silver text-5xl font-extrabold leading-none tracking-[-0.05em] md:text-6xl"
            >
              {padNumber(index + 1)}
            </motion.span>
            <div className="flex flex-col items-end gap-2 text-right">
              <p className="max-w-[16rem] text-[11px] font-semibold uppercase leading-relaxed tracking-[0.18em] text-secondary">
                {project.category}
              </p>
              {project.status && (
                <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">
                  <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: accent }} />
                  {STATUS_LABEL[project.status]}
                </span>
              )}
            </div>
          </div>

          <motion.h3
            id={`showcase-${project.slug}`}
            style={tiltOn ? { x: titleX } : undefined}
            className="text-[clamp(2rem,3.6vw,3.5rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.04em]"
          >
            <span className="inline-block transition-transform duration-500 ease-out group-hover:translate-x-2">
              {project.title}
            </span>
          </motion.h3>
          <p className="max-w-xl text-[15px] font-light leading-relaxed text-secondary">
            {project.description}
          </p>

          <ul className="flex flex-wrap gap-2" aria-label="Technologies and tools">
            {project.technologies.map((technology) => (
              <li
                key={technology}
                className="glass rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide text-secondary transition-colors duration-300 group-hover:border-white/20"
              >
                {technology}
              </li>
            ))}
          </ul>

          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-3">
            {/* The one stretched link: it covers the whole card. */}
            <Link
              href={projectPath(project.slug)}
              transitionTypes={["nav-forward"]}
              aria-label={`View case study: ${project.title}`}
              className="inline-flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.16em] text-foreground after:absolute after:inset-0 after:z-[3] after:content-['']"
            >
              View Case Study
              <motion.span
                ref={arrowRef}
                aria-hidden="true"
                style={{ x: arrow.x, y: arrow.y }}
                className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-brand text-[#0b0714] transition-transform duration-500 group-hover:scale-110"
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
              <a
                href={live}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="label"
                data-cursor-label="OPEN"
                className="relative z-[4] inline-flex min-h-6 items-center text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary underline decoration-white/20 underline-offset-4 transition-colors hover:text-foreground hover:decoration-[var(--copper)]"
              >
                {project.links.liveLabel ?? "Visit live site"}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
}
