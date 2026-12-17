import { getCaseStudy } from "@/data/case-studies";
import { ShowcaseCard, type ShowcaseVariant } from "@/components/projects/ShowcaseCard";
import type { Project } from "@/types";

/** Where a card sits in the twelve-column desktop grid, and which way round a side-by-side card is. */
type Slot = { placement: string; variant: ShowcaseVariant; flip?: boolean };

const FULL = "md:col-span-2 lg:col-span-12";

/**
 * The composition, from the top:
 *   two featured projects, each a full-width panel, mirrored (picture left, then picture right);
 *   two upright cards side by side, 5 and 7 columns wide, the second set lower;
 *   one wide card to close.
 * A project marked `featured` in src/data/projects.ts takes a featured panel.
 * On a phone everything is one column; on a tablet the upright cards sit two across.
 */
function slots(projects: Project[]): Slot[] {
  let features = 0;
  let cards = 0;
  const lastIndex = projects.length - 1;
  return projects.map((project, index) => {
    if (project.featured) return { placement: FULL, variant: "feature", flip: features++ % 2 === 1 };
    // an upright card left without a partner would leave a hole, so the last project closes the grid as a wide card
    if (index === lastIndex && cards % 2 === 0) return { placement: FULL, variant: "wide" };
    return cards++ % 2 === 0
      ? { placement: "lg:col-span-5 lg:mb-20", variant: "card" }
      : { placement: "lg:col-span-7 lg:mt-20", variant: "card" };
  });
}

/**
 * The projects as an editorial showcase. Pure layout: every word and picture
 * comes from the `projects` list in src/data/projects.ts.
 */
export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const layout = slots(projects);
  return (
    <ul className="grid grid-cols-1 gap-y-10 md:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-16">
      {projects.map((project, index) => (
        <li key={project.slug} className={layout[index].placement}>
          <ShowcaseCard
            project={project}
            index={index}
            total={projects.length}
            variant={layout[index].variant}
            flip={layout[index].flip}
            motif={getCaseStudy(project.slug)?.theme.atmosphere}
          />
        </li>
      ))}
    </ul>
  );
}
