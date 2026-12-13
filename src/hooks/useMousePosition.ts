"use client";

import { useEffect } from "react";
import { useMotionValue, type MotionValue } from "motion/react";

/** Pointer position scaled to -1 (left / top edge) ... +1 (right / bottom edge). */
export type MousePosition = { x: MotionValue<number>; y: MotionValue<number> };

/**
 * Follows the mouse across the window without re-rendering anything: the
 * values change many times a second, and components read them directly
 * (for example the avatar leaning towards the cursor).
 *
 * Touch screens are ignored on purpose, so swiping to scroll never moves
 * anything. The values return to 0 when the pointer leaves the window.
 */
export function useMousePosition(): MousePosition {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    function handleMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      x.set((event.clientX / window.innerWidth) * 2 - 1);
      y.set((event.clientY / window.innerHeight) * 2 - 1);
    }
    function reset() {
      x.set(0);
      y.set(0);
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("mouseleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, [x, y]);

  return { x, y };
}
