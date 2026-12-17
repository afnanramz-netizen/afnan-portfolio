"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import styles from "./backdrops.module.css";

/**
 * BACKGROUND OPTION C (preview only): the hybrid. No 3D engine: flat layers painted with CSS (the lit far wall,
 * a distant row of columns, the floor, a near row of columns with its reflection, two columns at the edges)
 * that move at different speeds as the page scrolls and shift a little with the pointer, which is what gives
 * them depth. The page keeps its own soft wall-washes on top.
 *
 * The only script is a few lines that pass the scroll position and the pointer to the layers. With "reduce
 * motion" the layers stand still.
 */
export function DepthBackdrop() {
  const layerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || reducedMotion) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      layer.style.setProperty("--p", range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)).toFixed(4) : "0");
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      layer.style.setProperty("--mx", ((event.clientX / window.innerWidth) * 2 - 1).toFixed(3));
      layer.style.setProperty("--my", ((event.clientY / window.innerHeight) * 2 - 1).toFixed(3));
    };

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("pointermove", onPointer, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("pointermove", onPointer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  return (
    <div ref={layerRef} aria-hidden="true" className={cn(styles.layer, styles.depth)}>
      <div className={styles.far} />
      <div className={styles.rowFar} />
      <div className={styles.floor} />
      <div className={styles.mirror} />
      <div className={styles.rowNear} />
      <div className={styles.near} />
    </div>
  );
}
