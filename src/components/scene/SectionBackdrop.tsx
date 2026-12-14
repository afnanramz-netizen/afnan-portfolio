"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

type Tone = "violet" | "blue" | "cyan";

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
  violet:
    "bg-[radial-gradient(70%_55%_at_50%_30%,rgb(166_107_255/0.13),transparent_72%),radial-gradient(45%_40%_at_85%_80%,rgb(59_130_255/0.08),transparent_70%)]",
  blue: "bg-[radial-gradient(70%_55%_at_50%_35%,rgb(79_110_255/0.14),transparent_72%),radial-gradient(40%_40%_at_10%_80%,rgb(166_107_255/0.08),transparent_70%)]",
  cyan: "bg-[radial-gradient(70%_55%_at_50%_30%,rgb(88_214_255/0.1),transparent_72%)]",
};

/**
 * The background layer of a section. As the section arrives it is revealed
 * through a circle that opens from the top centre, so each section "opens
 * up" rather than just scrolling into place. The words in the section are
 * never inside the circle: they sit above this layer and stay readable.
 *
 * Without JavaScript, or with reduced motion, it is simply shown in full.
 */
export function SectionBackdrop({ variant, tone = "violet", className }: SectionBackdropProps) {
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
