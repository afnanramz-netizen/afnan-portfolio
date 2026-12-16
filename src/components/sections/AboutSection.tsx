import { AnimatedText } from "@/components/animations/AnimatedText";
import { Avatar3D } from "@/components/avatar/Avatar3D";
import {
  DecorChrome,
  DecorCursor,
  DecorGlass,
  DecorSphere,
  Floating,
} from "@/components/decor/DecorObjects";
import { SectionBackdrop } from "@/components/scene/SectionBackdrop";
import { SectionStage } from "@/components/scene/SectionStage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { profile } from "@/data/profile";
import { isIntroEngineEnabled } from "@/lib/aerospace/flags";
import { SECTION_IDS } from "@/lib/constants";

/** The soft glow behind a block of About (the same one the section has always had). */
function AboutGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[70%] w-[min(90vw,70rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-deep/15 blur-[140px]"
    />
  );
}

/** Decorative objects: kept to the edges so the text always stays clear. */
function AboutDecor() {
  return (
    <>
      <Floating className="left-[3%] top-[7%] size-14 opacity-60 sm:size-24 sm:opacity-100 lg:left-[8%] lg:top-[10%] lg:size-36" drift={80} duration={8}>
        <DecorSphere />
      </Floating>
      <Floating className="right-[3%] top-[12%] size-16 opacity-60 sm:size-28 sm:opacity-100 lg:right-[9%] lg:top-[16%] lg:size-44" drift={60} duration={9} delay={0.8}>
        <DecorChrome />
      </Floating>
      <Floating className="bottom-[5%] left-[4%] size-16 opacity-60 sm:size-24 sm:opacity-100 lg:bottom-[9%] lg:left-[11%] lg:size-32" drift={70} duration={7.5} delay={0.4}>
        <DecorGlass />
      </Floating>
      <Floating className="bottom-[8%] right-[5%] size-12 opacity-60 sm:size-20 sm:opacity-100 lg:bottom-[12%] lg:right-[12%] lg:size-28" drift={50} duration={6.5} delay={1.2}>
        <DecorCursor />
      </Floating>
    </>
  );
}

/**
 * Your story. The text lights up character by character as you scroll, and
 * four small objects drift around it. Words come from src/data/profile.ts.
 *
 * With the engine switched on (see src/lib/aerospace/flags.ts, local testing only) the interactive jet engine is the
 * landing screen at the very top of the page (see IntroSection), and this section is the story you know, with a small
 * portrait of you added above the text. With it off, the section is exactly what it has always been.
 */
export function AboutSection() {
  if (isIntroEngineEnabled()) {
    return (
      <section
        id={SECTION_IDS.about}
        aria-labelledby="about-heading"
        className="relative isolate overflow-hidden px-5 py-section sm:px-8 md:px-12 lg:px-16"
      >
        <SectionBackdrop variant="wash" tone="blue" />
        <AboutGlow />
        <AboutDecor />
        <SectionStage className="relative mx-auto max-w-4xl">
          <SectionHeading eyebrow="The story so far" align="center" headingId="about-heading">
            About me
          </SectionHeading>
          {/* a small portrait above the story */}
          <div className="relative mx-auto mb-10 mt-12 aspect-[904/1208] h-64 sm:h-72 md:mb-14 md:mt-16 md:h-80">
            <Avatar3D priority={false} />
          </div>
          <AnimatedText
            paragraphs={profile.story}
            className="text-center text-[clamp(1.15rem,2.1vw,1.85rem)] font-normal leading-[1.5] tracking-tight text-foreground"
          />
        </SectionStage>
      </section>
    );
  }

  return (
    <section
      id={SECTION_IDS.about}
      className="relative isolate overflow-hidden px-5 py-section sm:px-8 md:px-12 lg:px-16"
    >
      <SectionBackdrop variant="wash" tone="blue" />
      <AboutGlow />

      {/* Decorative objects: kept to the edges so the text always stays clear */}
      <AboutDecor />

      <SectionStage className="relative mx-auto max-w-4xl">
        <SectionHeading eyebrow="The story so far" align="center">
          About me
        </SectionHeading>
        <AnimatedText
          paragraphs={profile.story}
          className="mt-14 text-center text-[clamp(1.15rem,2.1vw,1.85rem)] font-normal leading-[1.5] tracking-tight text-foreground md:mt-20"
        />
      </SectionStage>
    </section>
  );
}
