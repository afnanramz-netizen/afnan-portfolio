"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { Avatar3D } from "@/components/avatar/Avatar3D";
import { ScrollHint } from "@/components/motion/ScrollHint";
import { Button } from "@/components/ui/Button";
import { profile } from "@/data/profile";
import { useMousePosition } from "@/hooks/useMousePosition";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE, HERO_TIMELINE, POINTER_SPRING } from "@/lib/animations";
import { SECTION_IDS } from "@/lib/constants";

/**
 * The cinematic opening screen. Layers, back to front:
 *   glow  ->  oversized heading  ->  avatar (overlapping the heading)  ->  text
 * Sizes and the amount of overlap are set once in globals.css (".hero").
 */
export function HeroSection() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { x } = useMousePosition();
  const smoothX = useSpring(x, POINTER_SPRING);
  // The heading drifts the opposite way to the avatar, which adds depth.
  const headingX = useTransform(smoothX, [-1, 1], [12, -12]);
  const glowX = useTransform(smoothX, [-1, 1], [-26, 26]);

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
    animate: { opacity: 1, y: 0 },
    transition: { duration: DURATION.base, delay, ease: EASE.out },
  });

  return (
    <section
      ref={sectionRef}
      id={SECTION_IDS.home}
      aria-label="Introduction"
      className="hero relative isolate w-full overflow-hidden"
    >
      {/* Purple and violet light behind the character */}
      <motion.div
        aria-hidden="true"
        style={reducedMotion ? undefined : { x: glowX }}
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute bottom-[6%] left-1/2 h-[72%] w-[min(95vw,78svh)] -translate-x-1/2 rounded-full bg-accent/30 blur-[130px]" />
        <div className="absolute bottom-[-8%] left-1/2 h-[46%] w-[min(120vw,110svh)] -translate-x-1/2 rounded-full bg-accent-deep/40 blur-[150px]" />
      </motion.div>

      <ScrollHint />

      {/* Oversized heading */}
      <div className="hero-heading absolute inset-x-0 z-10 flex justify-center px-3">
        <motion.div
          style={reducedMotion ? undefined : { x: headingX, y: headingY }}
          className="overflow-hidden pb-[0.1em]"
        >
          <motion.h1
            initial={reducedMotion ? false : { y: "112%" }}
            animate={{ y: 0 }}
            transition={{ duration: DURATION.slow, delay: HERO_TIMELINE.heading, ease: EASE.out }}
            className="text-gradient w-fit whitespace-nowrap text-center font-extrabold uppercase leading-[0.92] tracking-[-0.05em] [word-spacing:0.08em]"
          >
            Hi, I’m{" "}
            <br className="md:hidden" />
            {profile.brand}
            <span className="sr-only">: {profile.name}, {profile.title.toLowerCase()}</span>
          </motion.h1>
        </motion.div>
      </div>

      {/* The portrait: centred, hanging from the heading (its hair overlaps the heading) */}
      <motion.div
        style={
          reducedMotion
            ? undefined
            : { scale: avatarScale, opacity: avatarOpacity, transformOrigin: "50% 25%" }
        }
        className="hero-avatar pointer-events-none absolute bottom-0 left-1/2 z-20 -translate-x-1/2"
      >
        <Avatar3D />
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

        <motion.div {...rise(HERO_TIMELINE.supporting)} className="max-w-[22rem] md:max-w-[17rem] xl:max-w-[21rem]">
          <p className="glass mb-5 inline-flex items-center gap-3 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-[status-ping_2.4s_ease-out_infinite] rounded-full bg-accent" />
              <span className="relative inline-flex size-2 rounded-full bg-highlight" />
            </span>
            {profile.availability}
          </p>
          <p className="text-[13px] font-bold uppercase leading-relaxed tracking-[0.14em] text-foreground sm:text-sm">
            {profile.tagline}
          </p>
          <p className="mt-4 text-[15px] font-light leading-relaxed text-secondary">
            {profile.introduction}
          </p>
        </motion.div>

        <motion.div {...rise(HERO_TIMELINE.button)} className="md:pb-1">
          <Button scrollTo={SECTION_IDS.contact} size="lg">
            Contact Me
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
