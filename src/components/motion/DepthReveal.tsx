"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/**
 * Brings a block up out of the page as it scrolls into view: it starts a
 * little lower, tipped back in 3D and faint, and settles flat. The motion is
 * tied to the scroll position, so it reverses if you scroll back up.
 */
export function DepthReveal({ children, className }: { children: ReactNode; className?: string }) {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.62"] });
  const y = useTransform(scrollYProgress, [0, 1], [80, 0]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [9, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [0.15, 1]);

  return (
    <motion.div
      ref={ref}
      style={reducedMotion ? undefined : { y, rotateX, opacity, transformPerspective: 1300 }}
      className={cn("origin-bottom", className)}
    >
      {children}
    </motion.div>
  );
}
