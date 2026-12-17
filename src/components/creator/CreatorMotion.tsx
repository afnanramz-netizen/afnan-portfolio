"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Visitors who ask their device for reduced motion get the page without slides and scale effects (fades stay). */
export function CreatorMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
