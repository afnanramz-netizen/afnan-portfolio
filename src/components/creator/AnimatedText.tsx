"use client";

import { useScroll } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * AnimatedText: paragraphs whose letters brighten one after another, from 20% to full, as they are scrolled through
 * (one sweep from the top of the first reaching 80% of the window's height to the bottom of the last reaching 20%).
 * Screen readers get the plain sentences.
 *
 * One element per letter, and only the letters whose brightness changes are touched: with hundreds of letters, giving
 * each its own scroll-linked animation made scrolling heavy on phones.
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

  useEffect(() => {
    const letters = Array.from(ref.current?.querySelectorAll<HTMLElement>("[data-at]") ?? [], (el) => ({ el, at: Number(el.dataset.at), shown: 0.2 }));
    const paint = (progress: number) => {
      const front = progress * total;
      for (const letter of letters) {
        const opacity = 0.2 + 0.8 * Math.min(1, Math.max(0, front - letter.at));
        if (opacity !== letter.shown) {
          letter.shown = opacity;
          letter.el.style.opacity = String(opacity);
        }
      }
    };
    paint(scrollYProgress.get());
    return scrollYProgress.on("change", paint);
  }, [paragraphs, scrollYProgress, total]);

  return (
    <div ref={ref} className={`flex flex-col gap-5 ${className ?? ""}`} style={style}>
      {blocks.map(({ text, pieces }, p) => (
        <p key={p} aria-label={text}>
          {pieces.map(({ word, start }, w) => (
            <span key={w} aria-hidden="true">
              <span className="inline-block whitespace-nowrap">
                {[...word].map((char, c) => (
                  <span key={c} data-at={start + c} className="inline-block" style={{ opacity: 0.2 }}>
                    {char}
                  </span>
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
