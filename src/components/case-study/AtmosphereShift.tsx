"use client";

import { motion, useScroll, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { useLowPower } from "@/hooks/useLowPower";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Slides a project's background slowly upwards as the page scrolls, so it
 * moves more slowly than the content in front of it (parallax). Still on
 * modest devices and for "reduce motion".
 */
export function AtmosphereShift({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const lowPower = useLowPower();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -110]);
  return (
    <motion.div style={reducedMotion || lowPower ? undefined : { y }} className="atmo-shift">
      {children}
    </motion.div>
  );
}
