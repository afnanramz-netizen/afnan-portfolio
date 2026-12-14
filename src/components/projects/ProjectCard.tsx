import { Button } from "@/components/ui/Button";
import { ProjectVisual } from "@/components/projects/ProjectVisual";
import { cn, padNumber } from "@/lib/utils";
import type { Project, ProjectCredit } from "@/types";

const STATUS_LABEL = {
  live: "Live",
  "in-development": "In development",
} as const;

/** Where the soft purple lights sit, rotated per card so each feels distinct. */
const GLOWS = [
  ["-left-24 -top-32", "-bottom-40 right-0"],
  ["-right-24 -top-32", "-bottom-40 left-0"],
  ["left-1/3 -top-40", "-bottom-48 -right-10"],
] as const;

function CreditLine({ credit }: { credit: ProjectCredit }) {
  return (
    <p className="text-[11px] leading-relaxed text-muted">
      {credit.kind ?? "3D model"} “{credit.work}” by {credit.author} ·{" "}
      <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-secondary">
        source
      </a>{" "}
      ·{" "}
      <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-secondary">
        {credit.license}
      </a>
      {credit.modified ? ", modified" : ""}
    </p>
  );
}

/**
 * How ONE project looks. It only displays the `Project` it is given (from
 * src/data/projects.ts) and never contains project text of its own.
 */
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { live } = project.links;
  const [glowA, glowB] = GLOWS[index % GLOWS.length];

  return (
    <article
      aria-labelledby={`project-${project.slug}`}
      data-scene-hover
      className="group stack-card relative isolate flex w-full flex-col gap-8 overflow-hidden rounded-[1.75rem] border border-line bg-elevated p-6 shadow-[0_50px_100px_-40px_rgb(0_0_0/0.9)] transition-colors duration-500 hover:border-white/20 sm:p-8 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:rounded-[2.25rem] lg:p-12"
    >
      {/* Background treatment: two soft lights and a faint sheen */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className={cn("absolute size-96 rounded-full bg-accent/20 blur-[110px]", glowA)} />
        <div className={cn("absolute size-[28rem] rounded-full bg-accent-deep/25 blur-[130px]", glowB)} />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgb(255_255_255/0.06),transparent_38%)]" />
      </div>

      {/* Left: number, category, title, description, technologies, button */}
      <div className="flex min-h-0 flex-col">
        <div className="flex items-start justify-between gap-4">
          <span
            aria-hidden="true"
            className="text-silver text-[clamp(4rem,7vw,7.5rem)] font-extrabold leading-[0.85] tracking-[-0.06em]"
          >
            {padNumber(index + 1)}
          </span>
          <div className="flex max-w-[15rem] flex-col items-end gap-3 text-right">
            <p className="text-[11px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-secondary">
              {project.category}
            </p>
            {project.status && (
              <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-highlight">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-highlight" />
                {STATUS_LABEL[project.status]}
              </span>
            )}
          </div>
        </div>

        <h3
          id={`project-${project.slug}`}
          className="mt-7 text-[clamp(2.5rem,4.6vw,4.75rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.04em]"
        >
          {project.title}
        </h3>
        <p className="mt-5 max-w-md text-[15px] font-light leading-relaxed text-secondary lg:text-base">
          {project.description}
        </p>

        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
          {project.technologies.map((technology) => (
            <li
              key={technology}
              className="glass rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-secondary"
            >
              {technology}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 lg:mt-auto lg:pt-8">
          {live ? (
            <Button href={live} external>
              View Project
            </Button>
          ) : (
            <>
              <Button disabled>View Project</Button>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                Link coming soon
              </span>
            </>
          )}
        </div>
      </div>

      {/* Right: the large visual, then what is really built */}
      <div className="flex min-h-0 flex-col gap-6">
        <ProjectVisual project={project} />
        <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2" aria-label="What is built">
          {project.highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-3 text-[13px] leading-snug text-secondary">
              <span aria-hidden="true" className="mt-[0.4em] size-1.5 shrink-0 rounded-full bg-brand" />
              {highlight}
            </li>
          ))}
        </ul>
        {project.credits?.map((credit) => <CreditLine key={credit.work} credit={credit} />)}
      </div>
    </article>
  );
}
