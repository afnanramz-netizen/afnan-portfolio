import { FadeIn } from "@/components/animations/FadeIn";
import { SectionBackdrop } from "@/components/scene/SectionBackdrop";
import { SectionStage } from "@/components/scene/SectionStage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { skillCategories } from "@/data/skills";
import { SECTION_IDS } from "@/lib/constants";
import { SkillPanel } from "@/components/skills/SkillPanel";

const SPANS: Record<string, string> = {
  frontend: "lg:col-span-7",
  "backend-database": "lg:col-span-5",
  "motion-3d": "lg:col-span-7",
  design: "lg:col-span-5",
  workflow: "lg:col-span-12",
};

/**
 * Your skills as grouped specification panels, not progress bars. Names come from
 * src/data/skills.ts; the "used in" counts come from the project data.
 */
export function SkillsSection() {
  return (
    <section
      id={SECTION_IDS.skills}
      className="relative isolate overflow-hidden px-5 py-section sm:px-8 md:px-12 lg:px-16"
    >
      {/* the solid panel of this section, revealed through an opening circle */}
      <SectionBackdrop variant="surface" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-0 -z-10 size-[36rem] rounded-full bg-accent/10 blur-[140px]"
      />
      <SectionStage className="mx-auto max-w-[1500px]">
        <SectionHeading eyebrow="Skills & capabilities" tone="silver">
          What I work with
        </SectionHeading>

        {/* five panels: two per row on desktop (wide + narrow), the tools strip across the bottom */}
        <div className="mt-12 grid grid-cols-1 gap-4 md:mt-20 lg:grid-cols-12 lg:gap-5">
          {skillCategories.map((category, index) => (
            <FadeIn key={category.id} delay={0.08 * index} className={`relative hover:z-20 focus-within:z-20 ${SPANS[category.id]}`}>
              <SkillPanel category={category} index={index} />
            </FadeIn>
          ))}
        </div>
      </SectionStage>
    </section>
  );
}
