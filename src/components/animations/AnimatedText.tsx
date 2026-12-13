"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

type AnimatedTextProps = {
  /** One string per paragraph. */
  paragraphs: string[];
  className?: string;
};

/** How dim an unread character is (0 = invisible, 1 = fully visible). */
const DIM = 0.16;
/** How many characters are "mid-fade" at once, giving a soft leading edge. */
const FADE_WINDOW = 14;

/**
 * Reveals text character by character as you scroll: the characters light up
 * from the first to the last while the block moves through the screen.
 *
 * Screen readers get the full text immediately (the animated copy is hidden
 * from them), and visitors who prefer reduced motion see it all at once.
 */
export function AnimatedText({ paragraphs, className }: AnimatedTextProps) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const chars = useRef<Array<HTMLSpanElement | null>>([]);
  const lastOpacity = useRef<number[]>([]);

  // Split into paragraphs -> words -> characters, with a running index.
  const { structure, total } = useMemo(() => {
    let index = 0;
    const structure = paragraphs.map((paragraph) =>
      paragraph.split(" ").map((word) =>
        Array.from(word).map((character) => ({ character, index: index++ })),
      ),
    );
    return { structure, total: index };
  }, [paragraphs]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.82", "end 0.55"],
  });

  const paint = useCallback(
    (progress: number) => {
      const reveal = progress * (total + FADE_WINDOW);
      for (let i = 0; i < total; i++) {
        const element = chars.current[i];
        if (!element) continue;
        const amount = Math.min(1, Math.max(0, (reveal - i) / FADE_WINDOW));
        const opacity = reducedMotion ? 1 : DIM + (1 - DIM) * amount;
        // Skip tiny changes so the browser is not asked to repaint needlessly.
        if (Math.abs((lastOpacity.current[i] ?? -1) - opacity) < 0.01) continue;
        lastOpacity.current[i] = opacity;
        element.style.opacity = String(opacity);
      }
    },
    [total, reducedMotion],
  );

  useMotionValueEvent(scrollYProgress, "change", paint);
  useEffect(() => paint(scrollYProgress.get()), [paint, scrollYProgress]);

  return (
    <div ref={containerRef} className={cn("space-y-[1.1em]", className)}>
      <span className="sr-only">{paragraphs.join(" ")}</span>
      {structure.map((words, paragraphIndex) => (
        <p key={paragraphIndex} aria-hidden="true">
          {words.map((characters, wordIndex) => (
            <span key={wordIndex}>
              <span className="inline-block whitespace-nowrap">
                {characters.map(({ character, index }) => (
                  <span
                    key={index}
                    ref={(element) => {
                      chars.current[index] = element;
                    }}
                    className="transition-opacity duration-150"
                    style={{ opacity: DIM }}
                  >
                    {character}
                  </span>
                ))}
              </span>
              {wordIndex < words.length - 1 ? " " : null}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
