"use client";

import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";

/** The elements FadeIn can be, each made once with motion.create() so React keeps them stable between renders. */
const TAGS = {
  div: motion.create("div"),
  nav: motion.create("nav"),
  section: motion.create("section"),
  li: motion.create("li"),
  p: motion.create("p"),
  span: motion.create("span"),
};

/**
 * FadeIn: fades and slides its content in the first time it comes on screen.
 * `delay` and `duration` are seconds; `x` and `y` are how far it starts from its place, in pixels.
 * `as` picks the element (a div unless told otherwise).
 */
export function FadeIn({
  as = "div",
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  className,
  style,
  children,
}: {
  as?: keyof typeof TAGS;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const Tag = TAGS[as];
  return (
    <Tag
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "50px", amount: 0 }}
      transition={{ delay, duration, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
      style={style}
    >
      {children}
    </Tag>
  );
}
