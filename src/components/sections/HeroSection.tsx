"use client";

import { motion, useInView, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { Avatar3D } from "@/components/avatar/Avatar3D";
import { ScrollHint } from "@/components/motion/ScrollHint";
import { Button } from "@/components/ui/Button";
import { profile } from "@/data/profile";
import { useMousePosition } from "@/hooks/useMousePosition";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE, HERO_TIMELINE, POINTER_SPRING } from "@/lib/animations";
import { INTRO_ID, SECTION_IDS } from "@/lib/constants";

/**
 * The portrait screen. Layers, back to front:
 *   wall-wash  ->  oversized name in the display serif  ->  portrait (under the name, never over a letter)  ->  text
 * Sizes and positions are set once in globals.css (".hero").
 */
export function HeroSection({ afterIntro = false }: { afterIntro?: boolean }) {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  // Normally the Hero is the first screen and plays its entrance at once. With the engine intro above it (afterIntro),
  // the entrance waits until the Hero is really on screen, and the heading is level 2 (the intro carries the level-1 title).
  const arrived = useInView(sectionRef, { once: true, amount: 0.35 });
  const play = !afterIntro || reducedMotion || arrived;
  const Heading = afterIntro ? motion.h2 : motion.h1;
  const { x } = useMousePosition();
  const smoothX = useSpring(x, POINTER_SPRING);
  // The heading drifts the opposite way to the avatar, which adds depth.
  const headingX = useTransform(smoothX, [-1, 1], [12, -12]);
  const washX = useTransform(smoothX, [-1, 1], [-26, 26]);

  // As the visitor scrolls away, the opening screen recedes in layers: the
  // heading lags behind, the portrait shrinks and dims, and the text melts away.
  const { scrollYProgress: leaving } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const headingY = useTransform(leaving, [0, 1], [0, 120]);
  const avatarScale = useTransform(leaving, [0, 1], [1, 0.9]);
  const avatarOpacity = useTransform(leaving, [0.35, 1], [1, 0.1]);
  const textOpacity = useTransform(leaving, [0, 0.55], [1, 0]);

  const rise = (delay: number) => ({
    initial: reducedMotion ? (false as const) : { opacity: 0, y: 24 },
    animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: DURATION.base, delay, ease: EASE.out },
  });

  return (
    <section
      ref={sectionRef}
      id={afterIntro ? INTRO_ID : SECTION_IDS.home}
      aria-label="Introduction"
      className="hero relative isolate w-full overflow-hidden"
    >
      {/* The hand-over from the engine landing: its blue-black fades into the page's neutral black over
          the first quarter of the screen, so the seam between the two has no line. */}
      {afterIntro && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[25svh] bg-[linear-gradient(to_bottom,var(--obsidian),transparent)]"
        />
      )}

      {/* One soft Garnet wall-wash behind the figure, as if from a lamp hidden above it */}
      <motion.div
        aria-hidden="true"
        style={reducedMotion ? undefined : { x: washX }}
        className="hero-wash pointer-events-none absolute inset-0 -z-10"
      />

      <ScrollHint />

      {/* Oversized name */}
      <div className="hero-heading absolute inset-x-0 z-10 flex justify-center px-3">
        <motion.div
          style={reducedMotion ? undefined : { x: headingX, y: headingY }}
          className="overflow-hidden pb-[0.14em] pt-[0.04em]"
        >
          <Heading
            initial={reducedMotion ? false : { y: "112%" }}
            animate={{ y: play ? 0 : "112%" }}
            transition={{ duration: DURATION.slow, delay: HERO_TIMELINE.heading, ease: EASE.out }}
            className="hero-name w-fit whitespace-nowrap text-center"
          >
            Hi, I’m{" "}
            <br className="md:hidden" />
            {profile.brand}
            <span className="sr-only">: {profile.name}, {profile.title.toLowerCase()}</span>
          </Heading>
        </motion.div>
      </div>

      {/* The portrait: centred, hanging just under the name */}
      <motion.div
        style={
          reducedMotion
            ? undefined
            : { scale: avatarScale, opacity: avatarOpacity, transformOrigin: "50% 25%" }
        }
        className="hero-avatar pointer-events-none absolute bottom-0 left-1/2 z-20 -translate-x-1/2"
      >
        <Avatar3D variant="hero" live playEntrance={play} />
      </motion.div>

      {/* Supporting text and button */}
      <motion.div
        style={reducedMotion ? undefined : { opacity: textOpacity }}
        className="absolute inset-x-0 bottom-0 z-30 flex flex-col gap-7 px-5 pb-8 pt-16 sm:px-8 md:flex-row md:items-end md:justify-between md:px-12 md:pb-12 md:pt-0 lg:px-16">
        {/* keeps the text readable where it sits over the character on phones */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-full bg-gradient-to-t from-background via-background/75 to-transparent md:hidden"
        />

        <motion.div {...rise(HERO_TIMELINE.supporting)} className="max-w-[22rem] md:max-w-[20rem] xl:max-w-[21rem]">
          {/* availability: words and a small copper mark, no box */}
          <p className="lx-label mb-5 flex items-center gap-3 text-foreground">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-[status-ping_2.4s_ease-out_infinite] rounded-full bg-accent" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            {profile.availability}
          </p>
          <span aria-hidden="true" className="lx-rule mb-5 block w-full" />
          <p className="pr-14 text-[13px] font-semibold uppercase leading-relaxed tracking-label-tight text-foreground sm:text-sm md:pr-0">
            {profile.tagline}
          </p>
          <p className="mt-4 pr-14 text-[15px] font-normal leading-relaxed text-secondary md:pr-0">
            {profile.introduction}
          </p>
        </motion.div>

        {/* the right margin keeps the button clear of the round back-to-top button in the corner */}
        <motion.div {...rise(HERO_TIMELINE.button)} className="md:mr-[4.5rem] md:pb-1">
          <Button scrollTo={SECTION_IDS.contact} size="lg">
            Contact Me
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
