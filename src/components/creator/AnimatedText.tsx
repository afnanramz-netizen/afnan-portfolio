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
 * AnimatedText: a paragraph whose letters brighten one after another, from 20% to full, as it is scrolled through
 * (from when its top reaches 80% of the window's height to when its bottom reaches 20%).
 * Screen readers get the plain sentence.
 */
export function AnimatedText({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.2"] });
  const words = text.split(" ");
  const total = text.length;
  const pieces = words.map((word, w) => ({ word, start: words.slice(0, w).reduce((sum, earlier) => sum + earlier.length + 1, 0) }));
  return (
    <p ref={ref} className={className} style={style} aria-label={text}>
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
  );
}
