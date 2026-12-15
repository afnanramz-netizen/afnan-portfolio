"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE } from "@/lib/animations";

/**
 * Text that rises into place one word after another, each word coming up from
 * behind its own line, the first time it scrolls into view. Screen readers get
 * the sentence once, in one piece. Plain text for "reduce motion".
 *
 * (It watches the whole block, not the words: a word that starts hidden below
 * its own line would never count as "in view".)
 */
export function WordReveal({
  text,
  className,
  delay = 0,
  id,
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  delay?: number;
  id?: string;
  as?: "span" | "p" | "h2" | "h3";
}) {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });

  if (reducedMotion) {
    return (
      <Tag id={id} className={className}>
        {text}
      </Tag>
    );
  }

  const words = text.split(" ");
  return (
    <Tag id={id} className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" className="block">
        {words.map((word, index) => (
          <span key={index} className="inline-block overflow-hidden pb-[0.12em] align-top">
            <motion.span
              className="inline-block"
              initial={{ y: "115%" }}
              animate={{ y: inView ? 0 : "115%" }}
              transition={{ duration: 0.8, delay: delay + index * 0.045, ease: EASE.out }}
            >
              {word}
              {index < words.length - 1 ? "\u00a0" : ""}
            </motion.span>
          </span>
        ))}
      </span>
    </Tag>
  );
}
