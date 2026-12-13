"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { registerSmoothScroll } from "@/lib/smooth-scroll";

/**
 * Makes the whole page scroll smoothly (a gentle glide instead of steps).
 * Renders nothing. Switched off for visitors who prefer reduced motion.
 */
export function SmoothScroll(): null {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, smoothWheel: true });
    registerSmoothScroll(lenis);
    return () => {
      registerSmoothScroll(null);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return null;
}
