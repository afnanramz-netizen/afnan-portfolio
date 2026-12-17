"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE } from "@/lib/animations";
import { scrollToTop } from "@/lib/smooth-scroll";

/**
 * A round button that appears in the corner once you are well down the page
 * and glides you back to the top. It shows how far down you are with a ring
 * that fills as you scroll.
 */
export function BackToTop() {
  const reducedMotion = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  const ring = useRef<SVGCircleElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > window.innerHeight * 1.1));
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    ring.current?.setAttribute("stroke-dashoffset", String(100 - Math.min(1, Math.max(0, progress)) * 100));
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.8 }}
          transition={{ duration: 0.45, ease: EASE.out }}
          className="back-to-top fixed bottom-5 right-5 z-40 sm:bottom-8 sm:right-8"
        >
          <MagneticButton strength={0.3} max={8}>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              data-cursor="label"
              data-cursor-label="TOP"
              className="glass group relative grid size-12 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-300 hover:bg-[var(--glass-hover)] active:scale-95 sm:size-14"
            >
              <svg viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
                <circle cx="18" cy="18" r="16" fill="none" stroke="var(--track)" strokeWidth="1" />
                <circle
                  ref={ring}
                  cx="18"
                  cy="18"
                  r="16"
                  fill="none"
                  stroke="var(--copper)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset="100"
                />
              </svg>
              <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 13V3M4 7l4-4 4 4" />
              </svg>
            </button>
          </MagneticButton>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
