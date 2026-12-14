import { ProjectStack } from "@/components/projects/ProjectStack";
import { SectionBackdrop } from "@/components/scene/SectionBackdrop";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projects } from "@/data/projects";
import { SECTION_IDS } from "@/lib/constants";

/**
 * The section heading plus the sticky stack of project cards. Every project
 * comes from src/data/projects.ts.
 */
export function ProjectsSection() {
  return (
    <section
      id={SECTION_IDS.projects}
      className="relative isolate px-5 pb-16 pt-28 sm:px-8 md:px-12 md:pb-24 md:pt-44 lg:px-16"
    >
      <SectionBackdrop variant="wash" tone="violet" />
      <div className="mx-auto max-w-[1500px]">
        <SectionHeading eyebrow="Selected work">Selected projects</SectionHeading>
        <div className="mt-14 md:mt-24">
          <ProjectStack projects={projects} />
        </div>
      </div>
    </section>
  );
}
