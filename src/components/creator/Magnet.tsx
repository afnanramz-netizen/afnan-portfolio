"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Magnet: its content leans towards the pointer when the pointer comes within `padding` pixels of its edge.
 * `strength` divides the pull (larger = gentler). Part of the design's kit; the portrait no longer uses it.
 */
export function Magnet({ children, padding = 100, strength = 2, className }: { children: ReactNode; padding?: number; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pull, setPull] = useState<{ x: number; y: number; on: boolean }>({ x: 0, y: 0, on: false });
  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const near = Math.abs(event.clientX - cx) < box.width / 2 + padding && Math.abs(event.clientY - cy) < box.height / 2 + padding;
      setPull(near ? { x: (event.clientX - cx) / strength, y: (event.clientY - cy) / strength, on: true } : { x: 0, y: 0, on: false });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [padding, strength]);
  return (
    <div ref={ref} className={className} style={{ position: "relative", display: "inline-block" }}>
      <div style={{ transform: `translate3d(${pull.x}px, ${pull.y}px, 0)`, transition: pull.on ? "transform 0.3s ease-out" : "transform 0.6s ease-in-out", willChange: "transform" }}>{children}</div>
    </div>
  );
}
