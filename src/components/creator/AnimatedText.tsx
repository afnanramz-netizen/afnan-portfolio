"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

/** One letter: a see-through copy keeps its place, and a second copy on top brightens as the page scrolls. */
function Letter({ char, progress, from, to }: { char: string; progress: MotionValue<number>; from: number; to: number }) {
  const opacity = useTransform(progress, [from, to], [0.2, 1]);
  return (
    <span className="relative inline-block">
      <span className="invisible">{char}</span>
      <motion.span aria-hidden="true" className="absolute left-0 top-0" style={{ opacity }}>
        {char}
      </motion.span>
    </span>
  );
}

/**
 * AnimatedText: paragraphs whose letters brighten one after another, from 20% to full, as they are scrolled through
 * (one sweep from the top of the first reaching 80% of the window's height to the bottom of the last reaching 20%).
 * Screen readers get the plain sentences.
 */
export function AnimatedText({ paragraphs, className, style }: { paragraphs: string[]; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.2"] });
  const total = paragraphs.reduce((sum, text) => sum + text.length, 0);
  // where each paragraph, and each word in it, starts within the whole run of letters
  const blocks = paragraphs.map((text, p) => {
    const first = paragraphs.slice(0, p).reduce((sum, earlier) => sum + earlier.length, 0);
    const words = text.split(" ");
    return { text, pieces: words.map((word, w) => ({ word, start: first + words.slice(0, w).reduce((sum, earlier) => sum + earlier.length + 1, 0) })) };
  });
  return (
    <div ref={ref} className={`flex flex-col gap-5 ${className ?? ""}`} style={style}>
      {blocks.map(({ text, pieces }, p) => (
        <p key={p} aria-label={text}>
          {pieces.map(({ word, start }, w) => (
            <span key={w} aria-hidden="true">
              <span className="inline-block whitespace-nowrap">
                {[...word].map((char, c) => (
                  <Letter key={c} char={char} progress={scrollYProgress} from={(start + c) / total} to={(start + c + 1) / total} />
                ))}
              </span>
              {w < pieces.length - 1 ? " " : ""}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
