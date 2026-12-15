import { DepthReveal } from "@/components/motion/DepthReveal";
import { getCaseStudy } from "@/data/case-studies";
import { ShowcaseCard, type ShowcaseLayout } from "@/components/projects/ShowcaseCard";
import type { Project } from "@/types";

/**
 * Where each of the four cards sits on a large screen. The grid has twelve
 * columns; the cards take 7, 5, 5 and 7, and are pushed down by different
 * amounts, so the composition zig-zags instead of being four equal boxes.
 * On a phone the cards simply stack; on a tablet they sit two across.
 */
const LAYOUTS: ShowcaseLayout[] = [
  { placement: "lg:col-span-7", aspect: "aspect-[16/10]" },
  { placement: "lg:col-span-5 lg:mt-28", aspect: "aspect-[16/10] lg:aspect-[16/11]" },
  { placement: "lg:col-span-5 lg:-mt-6", aspect: "aspect-[16/10] lg:aspect-[16/11]" },
  { placement: "lg:col-span-7 lg:mt-24", aspect: "aspect-[16/10]" },
];

/**
 * The four projects as an asymmetric showcase. Pure layout: every word and
 * picture comes from the `projects` list in src/data/projects.ts.
 */
export function ProjectShowcase({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-20">
      {projects.map((project, index) => {
        const layout = LAYOUTS[index % LAYOUTS.length];
        const theme = getCaseStudy(project.slug)?.theme;
        return (
          <li key={project.slug} className={layout.placement}>
            <DepthReveal className="h-full">
              <ShowcaseCard project={project} index={index} layout={layout} accent={theme?.accent} glow={theme?.glow} />
            </DepthReveal>
          </li>
        );
      })}
    </ul>
  );
}
