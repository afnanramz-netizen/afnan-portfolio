import { AnimatedText } from "@/components/animations/AnimatedText";
import { Avatar3D } from "@/components/avatar/Avatar3D";
import { SectionBackdrop } from "@/components/scene/SectionBackdrop";
import { SectionStage } from "@/components/scene/SectionStage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { profile } from "@/data/profile";
import { isIntroEngineEnabled } from "@/lib/aerospace/flags";
import { SECTION_IDS } from "@/lib/constants";

const STORY = "text-center text-[clamp(1.15rem,2.1vw,1.85rem)] font-light leading-[1.55] tracking-tight text-foreground";

/**
 * Your story, on bare Obsidian with one soft Garnet wall-wash. The text lights
 * up character by character as you scroll. Words come from src/data/profile.ts.
 *
 * With the engine switched on (see src/lib/aerospace/flags.ts) the interactive jet engine is the landing screen at the
 * very top of the page (see IntroSection), and this section carries a small portrait of you above the text. With it
 * off, the section is the story alone.
 *
 * The four floating ornaments this section used to have (a sphere, a chrome ring, a glass gem and a cursor) are no
 * longer shown: the luxury direction keeps the air still. Their code is untouched in src/components/decor.
 */
export function AboutSection() {
  const withPortrait = isIntroEngineEnabled();
  return (
    <section
      id={SECTION_IDS.about}
      aria-labelledby={withPortrait ? "about-heading" : undefined}
      className="relative isolate overflow-hidden px-5 py-section sm:px-8 md:px-12 lg:px-16"
    >
      <SectionBackdrop variant="wash" side="left" />
      <SectionStage className="relative mx-auto max-w-4xl">
        <SectionHeading eyebrow="The story so far" align="center" headingId={withPortrait ? "about-heading" : undefined}>
          About <em>me</em>
        </SectionHeading>
        {withPortrait ? (
          <>
            {/* a small portrait above the story: the same neutral-lit picture the Hero uses */}
            <div className="relative mx-auto mb-10 mt-12 aspect-[904/1208] h-64 sm:h-72 md:mb-14 md:mt-16 md:h-80">
              <Avatar3D priority={false} variant="hero" />
            </div>
            <AnimatedText paragraphs={profile.story} className={STORY} />
          </>
        ) : (
          <AnimatedText paragraphs={profile.story} className={`mt-14 md:mt-20 ${STORY}`} />
        )}
      </SectionStage>
    </section>
  );
}
