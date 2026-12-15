import { FadeIn } from "@/components/animations/FadeIn";
import { ProjectShowcase } from "@/components/projects/ProjectShowcase";
import { SectionBackdrop } from "@/components/scene/SectionBackdrop";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projects } from "@/data/projects";
import { SECTION_IDS } from "@/lib/constants";

/**
 * The Projects section: a heading, a short introduction and the four-project
 * showcase. Every project comes from src/data/projects.ts, and every card
 * opens that project's case study.
 */
export function ProjectsSection() {
  return (
    <section
      id={SECTION_IDS.projects}
      aria-labelledby="projects-heading"
      className="relative isolate px-5 pb-24 pt-28 sm:px-8 md:px-12 md:pb-36 md:pt-44 lg:px-16"
    >
      <SectionBackdrop variant="wash" tone="violet" />
      <div className="mx-auto max-w-[1500px]">
        <SectionHeading eyebrow="Selected work" headingId="projects-heading">
          Projects &amp; Case Studies
        </SectionHeading>
        <FadeIn>
          <p className="mt-8 max-w-2xl text-lg font-light leading-relaxed text-secondary md:text-xl">
            A collection of digital experiences, creative experiments and interactive products combining
            engineering, technology and design.
          </p>
        </FadeIn>
        <div className="mt-14 md:mt-24">
          <ProjectShowcase projects={projects} />
        </div>
      </div>
    </section>
  );
}
