"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ReactNode } from "react";
import { FadeIn } from "@/components/animations/FadeIn";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE } from "@/lib/animations";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  /** Small label above the heading, e.g. "02 / Skills". */
  eyebrow?: string;
  children: ReactNode;
  align?: "left" | "center";
  /** Colour of the big heading: the purple brand gradient (default) or a cool silver. */
  tone?: "brand" | "silver";
  /** Id for the heading itself, so a section can name itself with aria-labelledby. */
  headingId?: string;
  className?: string;
};

/**
 * The consistent title block at the top of each section: a small label and an
 * oversized gradient heading that rises into view.
 */
export function SectionHeading({
  eyebrow,
  children,
  align = "left",
  tone = "brand",
  headingId,
  className,
}: SectionHeadingProps) {
  const reducedMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const revealed = useInView(wrapperRef, { once: true, amount: 0.6 });

  return (
    <header
      className={cn(
        "flex flex-col gap-5",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow && (
        <FadeIn>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-accent">
            {eyebrow}
          </p>
        </FadeIn>
      )}
      {/* The wrapper (not the heading) is watched: the heading starts below the
          wrapper's clip, where the browser would count it as not visible. */}
      <div ref={wrapperRef} className="overflow-hidden pb-[0.1em]">
        <motion.h2
          id={headingId}
          initial={reducedMotion ? false : { y: "110%" }}
          animate={{ y: revealed || reducedMotion ? 0 : "110%" }}
          transition={{ duration: DURATION.slow, ease: EASE.out }}
          className={cn(
            tone === "silver" ? "text-silver" : "text-gradient",
            "w-fit text-[clamp(2.6rem,8vw,8.5rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.045em] [word-spacing:0.14em]",
          )}
        >
          {children}
        </motion.h2>
      </div>
    </header>
  );
}
