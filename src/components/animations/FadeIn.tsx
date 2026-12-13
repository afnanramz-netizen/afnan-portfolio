"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE, REVEAL_OFFSET_PX } from "@/lib/animations";

type FadeInProps = {
  children: ReactNode;
  /** Seconds to wait before starting. Use small steps to stagger a list. */
  delay?: number;
  /** Pixels it travels upward while appearing. */
  y?: number;
  className?: string;
};

/**
 * Fades and slides its content in once, the first time it scrolls into view.
 * Timing comes from src/lib/animations.ts. Shows instantly when the visitor
 * prefers reduced motion.
 */
export function FadeIn({
  children,
  delay = 0,
  y = REVEAL_OFFSET_PX,
  className,
}: FadeInProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: DURATION.base, delay, ease: EASE.out }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
