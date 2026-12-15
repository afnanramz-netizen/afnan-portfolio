import { FadeIn } from "@/components/animations/FadeIn";
import { SectionBackdrop } from "@/components/scene/SectionBackdrop";
import { SectionStage } from "@/components/scene/SectionStage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { skillCategories } from "@/data/skills";
import { SECTION_IDS } from "@/lib/constants";
import { padNumber } from "@/lib/utils";

/**
 * Your skills as a numbered editorial list, not progress bars. Everything
 * comes from src/data/skills.ts.
 */
export function SkillsSection() {
  return (
    <section
      id={SECTION_IDS.skills}
      className="relative isolate overflow-hidden px-5 py-28 sm:px-8 md:px-12 md:py-40 lg:px-16"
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

        <ul className="mt-16 border-t border-line md:mt-24">
          {skillCategories.map((category, index) => (
            <li key={category.id} className="border-b border-line">
              <article data-scene-hover className="group relative grid gap-6 py-10 transition-colors duration-500 hover:bg-white/[0.015] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 md:px-4 md:py-14">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-[var(--copper-line)] transition-transform duration-700 ease-out group-hover:scale-x-100"
                />
                <FadeIn delay={0.05}>
                  <header className="flex items-baseline gap-5 md:gap-8">
                    <span className="text-silver inline-block text-5xl font-extrabold leading-none tracking-[-0.05em] transition-transform duration-500 ease-out group-hover:translate-x-1.5 md:text-7xl">
                      {padNumber(index + 1)}
                    </span>
                    <h3 className="text-base font-bold uppercase tracking-[0.14em] text-foreground md:text-xl">
                      {category.title}
                    </h3>
                  </header>
                </FadeIn>

                <ul className="flex flex-wrap content-center gap-x-8 gap-y-3 md:gap-x-10">
                  {category.skills.map((skill, skillIndex) => (
                    <li key={skill}>
                      <FadeIn delay={0.1 + skillIndex * 0.06} y={16}>
                        <span className="group/skill inline-flex items-center gap-3 bg-[linear-gradient(var(--copper),var(--copper))] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat pb-1 text-xl font-light text-secondary transition-[color,transform,background-size] duration-500 ease-out hover:translate-x-1 hover:bg-[length:100%_1px] hover:text-foreground md:text-[1.7rem]">
                          <span
                            aria-hidden="true"
                            className="size-1.5 scale-50 rounded-full bg-brand opacity-40 transition-[transform,opacity] duration-300 group-hover/skill:scale-100 group-hover/skill:opacity-100"
                          />
                          {skill}
                        </span>
                      </FadeIn>
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ul>
      </SectionStage>
    </section>
  );
}
