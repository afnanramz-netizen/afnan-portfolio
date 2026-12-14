"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Gives a section's content a smooth entrance and exit tied to the scroll
 * position: it rises, grows from 95% and brightens as the section arrives,
 * and while the section leaves it recedes a little (smaller, dimmer, drifting
 * up) as the next one takes over.
 *
 * The recede only starts when the section is already mostly gone, so the
 * words are at full strength for the whole time they are being read.
 * Not used for the Projects stack, which has its own sticky scroll effect.
 */
export function SectionStage({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const hydrated = useHydrated();

  const { scrollYProgress: arriving } = useScroll({
    target: ref,
    offset: ["start end", "start 0.55"],
  });
  const { scrollYProgress: leaving } = useScroll({
    target: ref,
    offset: ["end 0.45", "end start"],
  });

  const opacity = useTransform([arriving, leaving], ([a, l]: number[]) => (0.3 + 0.7 * a) * (1 - 0.7 * l));
  const y = useTransform([arriving, leaving], ([a, l]: number[]) => 60 * (1 - a) - 45 * l);
  const scale = useTransform([arriving, leaving], ([a, l]: number[]) => (0.955 + 0.045 * a) * (1 - 0.035 * l));

  return (
    <motion.div
      ref={ref}
      style={hydrated && !reducedMotion ? { opacity, y, scale } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}
