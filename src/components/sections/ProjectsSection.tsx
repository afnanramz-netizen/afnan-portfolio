import { WordReveal } from "@/components/motion/WordReveal";
import { ProjectShowcase } from "@/components/projects/ProjectShowcase";
import { SectionBackdrop } from "@/components/scene/SectionBackdrop";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projects } from "@/data/projects";
import { SECTION_IDS } from "@/lib/constants";
import { padNumber } from "@/lib/utils";

const STATUSES = [
  { status: "live", label: "Live" },
  { status: "in-development", label: "In development" },
  { status: "concept", label: "Concept" },
] as const;

/**
 * The Projects section: a heading, a short introduction, a small count of the
 * work (worked out from the list, never typed by hand) and the five-project
 * showcase. Every project comes from src/data/projects.ts, and every card
 * opens that project's case study.
 */
export function ProjectsSection() {
  const counts = STATUSES.map(({ status, label }) => ({
    label,
    count: projects.filter((project) => project.status === status).length,
  })).filter(({ count }) => count > 0);

  return (
    <section
      id={SECTION_IDS.projects}
      aria-labelledby="projects-heading"
      className="relative isolate px-5 pt-section pb-[calc(var(--section-y)*0.9)] sm:px-8 md:px-12 lg:px-16"
    >
      <SectionBackdrop variant="wash" side="right" />
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div>
            <SectionHeading eyebrow="Selected work" headingId="projects-heading">
              Projects &amp; <em>Case Studies</em>
            </SectionHeading>
            <WordReveal
              as="p"
              text="A collection of digital experiences, creative experiments and interactive products combining engineering, technology and design."
              className="mt-8 block max-w-2xl text-lg font-light leading-relaxed text-secondary md:text-xl"
            />
          </div>
          <dl className="grid w-full max-w-[17rem] shrink-0 grid-cols-[1fr_auto] gap-x-10 gap-y-2.5 border-t border-line pt-5 text-label">
            <dt className="text-foreground">Projects</dt>
            <dd className="tabular-nums text-foreground">{padNumber(projects.length)}</dd>
            {counts.map(({ label, count }) => (
              <div key={label} className="contents text-secondary">
                <dt>{label}</dt>
                <dd className="tabular-nums">{padNumber(count)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-14 md:mt-20">
          <ProjectShowcase projects={projects} />
        </div>
      </div>
    </section>
  );
}
