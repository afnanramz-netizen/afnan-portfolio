import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { PhotoCreditLine } from "@/components/case-study/PhotoCredit";
import { ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";
import { getNeighbours, projectPath } from "@/lib/projects";
import { padNumber } from "@/lib/utils";
import { projects } from "@/data/projects";

/**
 * The end of a case study: a large link to the next project (its picture
 * grows into the next page's hero), plain links to the previous project and
 * back to the project list. The list wraps around, so the last project leads
 * to the first.
 */
export function NextProject({ current }: { current: string }) {
  const { previous, next } = getNeighbours(current);
  const nextIndex = projects.findIndex((project) => project.slug === next.slug);
  const cover = next.images.cover;

  return (
    <nav aria-label="More projects" className="py-16 md:py-24">
      <p className="text-[12px] font-semibold uppercase tracking-label text-secondary">Keep exploring</p>

      <Link
        href={projectPath(next.slug)}
        transitionTypes={["nav-forward"]}
        data-cursor="label"
        data-cursor-label="EXPLORE"
        className="group relative mt-6 grid overflow-hidden rounded-card border border-line bg-elevated/70 transition-[border-color] duration-500 hover:border-line-strong lg:grid-cols-12 lg:rounded-surface"
      >
        <div className="flex flex-col justify-between gap-12 p-7 sm:p-10 lg:col-span-6 lg:p-14">
          <p className="text-[12px] font-semibold uppercase tracking-label text-secondary">
            Next project · {padNumber(nextIndex + 1)} / {padNumber(projects.length)}
          </p>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-label text-muted">{next.category}</p>
            <p className="mt-3 text-[clamp(2.4rem,5vw,4.5rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.045em]">
              {next.title}
            </p>
            <span className="mt-8 inline-flex items-center gap-3 text-[12px] font-semibold uppercase tracking-label">
              View Case Study
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-brand text-ink transition-transform duration-300 group-hover:translate-x-1">
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </span>
            </span>
          </div>
        </div>
        <ViewTransition name={`cover-${next.slug}`} share="morph" default="none">
          <div className="skeleton relative aspect-[16/10] overflow-hidden lg:col-span-6 lg:aspect-auto lg:min-h-[22rem]">
            {cover ? (
              <Image
                src={cover.src}
                alt=""
                width={cover.width}
                height={cover.height}
                sizes="(min-width: 1024px) 46vw, 92vw"
                className="size-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <ProjectPlaceholder kind={next.placeholder} title={next.title} />
            )}
          </div>
        </ViewTransition>
      </Link>
      {/* a project credited as a whole (3D models, textures) has no credits on the picture itself */}
      <PhotoCreditLine credits={cover?.credits ?? next.credits} href={`${projectPath(next.slug)}#credits`} className="mt-3" />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
        <Link
          href={projectPath(previous.slug)}
          transitionTypes={["nav-back"]}
          className="group inline-flex min-h-11 items-center gap-3 text-[12px] font-semibold uppercase tracking-label text-secondary transition-colors hover:text-foreground"
        >
          <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-300 group-hover:-translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M13 8H3M7 4L3 8l4 4" />
          </svg>
          Previous: {previous.title}
        </Link>
        <MagneticButton strength={0.3} max={8}>
          <Link
            href="/#projects"
            transitionTypes={["nav-back"]}
            className="glass inline-flex h-12 items-center rounded-full px-7 text-[12px] font-semibold uppercase tracking-label transition-[background-color,border-color,transform] duration-300 hover:border-copper/60 hover:bg-white/[0.1] active:scale-[0.97]"
          >
            Back to Projects
          </Link>
        </MagneticButton>
      </div>
    </nav>
  );
}
