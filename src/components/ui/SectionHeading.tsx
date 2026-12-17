"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ReactNode } from "react";
import { FadeIn } from "@/components/animations/FadeIn";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE } from "@/lib/animations";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  /** Small label above the heading, e.g. "Selected work". */
  eyebrow?: string;
  /** The heading. Wrap a word in <em> for the serif's italic. */
  children: ReactNode;
  align?: "left" | "center";
  /** Id for the heading itself, so a section can name itself with aria-labelledby. */
  headingId?: string;
  className?: string;
};

/**
 * The consistent title block at the top of each section: a small label with a
 * short copper line, and a large heading in the display serif that rises into
 * view. Type comes from the luxury design system (globals.css, section 9.4).
 */
export function SectionHeading({ eyebrow, children, align = "left", headingId, className }: SectionHeadingProps) {
  const reducedMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const revealed = useInView(wrapperRef, { once: true, amount: 0.6 });

  return (
    <header
      className={cn(
        "flex flex-col gap-6",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow && (
        <FadeIn>
          <p className="lx-label flex items-center gap-4">
            <motion.span
              aria-hidden="true"
              initial={reducedMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: revealed || reducedMotion ? 1 : 0 }}
              transition={{ duration: 0.9, delay: 0.25, ease: EASE.out }}
              className="lx-inlay origin-left"
            />
            {eyebrow}
          </p>
        </FadeIn>
      )}
      {/* The wrapper (not the heading) is watched: the heading starts below the
          wrapper's clip, where the browser would count it as not visible. The
          padding keeps the serif's tall letters and tails inside the clip. */}
      <div ref={wrapperRef} className="overflow-hidden pb-[0.16em] pt-[0.06em]">
        <motion.h2
          id={headingId}
          initial={reducedMotion ? false : { y: "112%" }}
          animate={{ y: revealed || reducedMotion ? 0 : "112%" }}
          transition={{ duration: DURATION.slow, ease: EASE.out }}
          className="lx-section-title w-fit"
        >
          {children}
        </motion.h2>
      </div>
    </header>
  );
}
