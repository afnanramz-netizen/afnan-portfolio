"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * A small "scroll" cue on the left edge of the opening screen: a hairline with
 * a dot that slides down it. It fades away as soon as you scroll. Desktop and
 * tablet only, and decorative.
 */
export function ScrollHint() {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 220], [1, 0]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none absolute left-5 top-[56%] z-30 hidden -translate-y-1/2 flex-col items-center gap-5 md:flex lg:left-8"
    >
      <span className="[writing-mode:vertical-rl] rotate-180 text-[12px] font-semibold uppercase tracking-label-wide text-secondary">
        Scroll
      </span>
      <span className="relative block h-16 w-px overflow-hidden bg-white/15">
        <motion.span
          className="absolute left-0 top-0 block h-5 w-px bg-copper"
          animate={reducedMotion ? undefined : { y: [-20, 64] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: [0.65, 0, 0.35, 1], repeatDelay: 0.4 }}
        />
      </span>
    </motion.div>
  );
}
