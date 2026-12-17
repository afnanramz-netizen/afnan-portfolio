"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/** Where the hidden lamp of a wall-wash sits: above the left edge, the right edge or the middle. */
type Side = "left" | "right" | "centre";

type SectionBackdropProps = {
  /**
   * "surface": the solid raised plane of a section (Surface 1 with a hairline along its top).
   * "wash": the one soft Garnet wall-wash a section may have.
   */
  variant: "surface" | "wash";
  side?: Side;
  className?: string;
};

/**
 * One light per section. Its colour and strength are set once (--lx-wash-garnet). The pool of light has a
 * fixed size and sits a little below the section's top edge, so it fades out before it reaches any edge
 * and a tall section is not lit all the way down.
 */
const WASH: Record<Side, string> = {
  left: "bg-[radial-gradient(min(52rem,105vw)_42rem_at_0%_27rem,var(--lx-wash-garnet),transparent_72%)]",
  right: "bg-[radial-gradient(min(52rem,105vw)_42rem_at_100%_25rem,var(--lx-wash-garnet),transparent_72%)]",
  centre: "bg-[radial-gradient(min(56rem,130vw)_38rem_at_50%_24rem,var(--lx-wash-garnet),transparent_72%)]",
};

/**
 * The background layer of a section. As the section arrives it is revealed
 * through a circle that opens from the top centre, so each section "opens
 * up" rather than just scrolling into place. The words in the section are
 * never inside the circle: they sit above this layer and stay readable.
 *
 * Without JavaScript, or with reduced motion, it is simply shown in full.
 */
export function SectionBackdrop({ variant, side = "left", className }: SectionBackdropProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const hydrated = useHydrated();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.3"] });
  const radius = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const clipPath = useTransform(radius, (r) => `circle(${r}% at 50% 0%)`);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      style={hydrated && !reducedMotion ? { clipPath } : undefined}
      className={cn(
        "pointer-events-none absolute inset-0 -z-10",
        // the two class names are hooks only: the hall behind the home page addresses them (globals.css, 6h)
        variant === "surface" ? "section-surface border-t border-line bg-surface" : `section-wash ${WASH[side]}`,
        className,
      )}
    />
  );
}
