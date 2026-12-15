"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE } from "@/lib/animations";
import { cn } from "@/lib/utils";

/**
 * A hairline between two blocks of content that draws itself outwards from the
 * middle as it scrolls into view. Decorative. (The line that grows is inside
 * the box that is watched, because a line scaled down to nothing could not be
 * seen entering the screen.)
 */
export function SectionRule({ className }: { className?: string }) {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: "all" });
  return (
    <div ref={ref} aria-hidden="true" className={cn("h-px w-full", className)}>
      <motion.div
        initial={reducedMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: inView || reducedMotion ? 1 : 0 }}
        transition={{ duration: 1.2, ease: EASE.inOut }}
        className="h-full w-full bg-[linear-gradient(to_right,transparent,var(--copper-line),rgb(255_255_255/0.14),var(--copper-line),transparent)]"
      />
    </div>
  );
}
