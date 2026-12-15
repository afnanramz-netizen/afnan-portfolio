"use client";

import { useMotionValue, useSpring, type MotionValue } from "motion/react";
import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { subscribePointer } from "@/lib/pointer";

type MagnetOptions = {
  /** How far it follows the pointer: 0 = not at all, 1 = exactly. */
  strength?: number;
  /** The pull starts this many pixels outside the element. */
  radius?: number;
  /** It never moves further than this many pixels. */
  max?: number;
};

const SPRING = { stiffness: 260, damping: 18, mass: 0.45 } as const;

/**
 * A magnetic pull: the element drifts a little towards the pointer when the
 * pointer comes near, with a springy ease, and settles back when it leaves.
 * Returns the two motion values to put on a `motion` element's style (`x`, `y`).
 * It only moves how the element is painted, so focus, clicks and keyboard use
 * are untouched. Does nothing for touch, or for "reduce motion".
 */
export function useMagnet(
  ref: RefObject<HTMLElement | null>,
  { strength = 0.3, radius = 70, max = 14 }: MagnetOptions = {},
): { x: MotionValue<number>; y: MotionValue<number> } {
  const reducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRING);
  const springY = useSpring(y, SPRING);

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const stop = subscribePointer((pointer) => {
      if (pointer.type === "leave" || pointer.type === "touch") {
        x.set(0);
        y.set(0);
        return;
      }
      const box = element.getBoundingClientRect();
      // the box includes the element's own pull, so take that back out
      const cx = box.left + box.width / 2 - springX.get();
      const cy = box.top + box.height / 2 - springY.get();
      const near =
        pointer.x > box.left - radius &&
        pointer.x < box.right + radius &&
        pointer.y > box.top - radius &&
        pointer.y < box.bottom + radius;
      if (!near) {
        x.set(0);
        y.set(0);
        return;
      }
      x.set(Math.max(-max, Math.min(max, (pointer.x - cx) * strength)));
      y.set(Math.max(-max, Math.min(max, (pointer.y - cy) * strength)));
    });
    return () => {
      stop();
      x.set(0);
      y.set(0);
    };
  }, [ref, reducedMotion, strength, radius, max, x, y, springX, springY]);

  return { x: springX, y: springY };
}
