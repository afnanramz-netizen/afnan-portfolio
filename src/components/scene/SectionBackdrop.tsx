"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

type Tone = "titanium" | "blue" | "ice";

type SectionBackdropProps = {
  /**
   * "surface": the solid panel of a section (rounded top, hairline border).
   * "wash": a wide soft glow of colour.
   */
  variant: "surface" | "wash";
  tone?: Tone;
  className?: string;
};

const WASH: Record<Tone, string> = {
  titanium:
    "bg-[radial-gradient(70%_55%_at_50%_30%,color-mix(in_srgb,var(--blue-light)_13%,transparent),transparent_72%),radial-gradient(45%_40%_at_85%_80%,color-mix(in_srgb,var(--blue)_10%,transparent),transparent_70%)]",
  blue: "bg-[radial-gradient(70%_55%_at_50%_35%,color-mix(in_srgb,var(--blue)_16%,transparent),transparent_72%),radial-gradient(40%_40%_at_10%_80%,color-mix(in_srgb,var(--blue-light)_9%,transparent),transparent_70%)]",
  ice: "bg-[radial-gradient(70%_55%_at_50%_30%,color-mix(in_srgb,var(--ice)_9%,transparent),transparent_72%)]",
};

/**
 * The background layer of a section. As the section arrives it is revealed
 * through a circle that opens from the top centre, so each section "opens
 * up" rather than just scrolling into place. The words in the section are
 * never inside the circle: they sit above this layer and stay readable.
 *
 * Without JavaScript, or with reduced motion, it is simply shown in full.
 */
export function SectionBackdrop({ variant, tone = "titanium", className }: SectionBackdropProps) {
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
        variant === "surface"
          ? "rounded-t-[2rem] border-t border-line bg-surface/80 md:rounded-t-[3rem]"
          : WASH[tone],
        className,
      )}
    />
  );
}
