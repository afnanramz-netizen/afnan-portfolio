"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/**
 * Decorative 3D-style objects for the About section. They are drawn with CSS
 * and SVG only (no images, no 3D engine), carry no information, and are
 * hidden from screen readers.
 */

type FloatingProps = {
  children: ReactNode;
  /** Position and size, e.g. "left-[6%] top-[12%] size-28". */
  className?: string;
  /** How far (px) it drifts up and down as the page scrolls. */
  drift?: number;
  /** Seconds for one idle bob. */
  duration?: number;
  delay?: number;
};

/** Gives an object a slow idle bob plus a drift that follows the scroll. */
export function Floating({
  children,
  className,
  drift = 60,
  duration = 7,
  delay = 0,
}: FloatingProps) {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [drift, -drift]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      style={reducedMotion ? undefined : { y, rotate }}
      className={cn("pointer-events-none absolute", className)}
    >
      <motion.div
        animate={reducedMotion ? undefined : { y: [0, -14, 0] }}
        transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
        className="size-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** A glossy titanium-blue sphere. */
export function DecorSphere({ className }: { className?: string }) {
  return (
    <div
      className={cn("size-full rounded-full", className)}
      style={{
        background:
          "radial-gradient(circle at 32% 26%, var(--cloud) 0%, var(--ice) 14%, var(--blue-light) 40%, color-mix(in srgb, var(--blue) 55%, #000) 72%, color-mix(in srgb, var(--blue) 16%, #000) 100%)",
        boxShadow:
          "inset -14px -18px 36px color-mix(in srgb, var(--obsidian) 60%, transparent), inset 8px 8px 24px rgb(255 255 255 / 0.18), 0 34px 90px -16px color-mix(in srgb, var(--blue-light) 55%, transparent)",
      }}
    />
  );
}

/** A polished chrome ring. */
export function DecorChrome({ className }: { className?: string }) {
  return (
    <div className={cn("relative size-full", className)}>
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 200deg, var(--cloud), var(--muted), var(--graphite), var(--titanium), #fff, color-mix(in srgb, var(--muted) 68%, #000), var(--obsidian), var(--ice), var(--cloud))",
          WebkitMask: "radial-gradient(circle farthest-side, transparent 55%, #000 57%)",
          mask: "radial-gradient(circle farthest-side, transparent 55%, #000 57%)",
          boxShadow: "0 24px 60px -12px rgb(0 0 0 / 0.8)",
        }}
      />
      {/* soft highlight sliding over the metal */}
      <div
        className="absolute inset-0 rounded-full opacity-60 mix-blend-overlay"
        style={{
          background:
            "linear-gradient(135deg, rgb(255 255 255 / 0.9) 0%, transparent 38%, transparent 62%, color-mix(in srgb, var(--blue-light) 50%, transparent) 100%)",
          WebkitMask: "radial-gradient(circle farthest-side, transparent 55%, #000 57%)",
          mask: "radial-gradient(circle farthest-side, transparent 55%, #000 57%)",
        }}
      />
    </div>
  );
}

/** A faceted glass gem. */
export function DecorGlass({ className }: { className?: string }) {
  const facets: Array<{ clip: string; fill: string }> = [
    { clip: "polygon(50% 0%, 100% 36%, 50% 100%, 0% 36%)", fill: "rgb(255 255 255 / 0.08)" },
    { clip: "polygon(0% 36%, 50% 0%, 50% 100%)", fill: "color-mix(in srgb, var(--blue-light) 22%, transparent)" },
    { clip: "polygon(50% 0%, 100% 36%, 50% 100%)", fill: "color-mix(in srgb, var(--blue) 16%, transparent)" },
    { clip: "polygon(0% 36%, 50% 0%, 100% 36%, 50% 54%)", fill: "rgb(255 255 255 / 0.2)" },
  ];
  return (
    <div className={cn("relative size-full", className)}>
      {facets.map((facet, index) => (
        <div
          key={index}
          className="absolute inset-0"
          style={{
            clipPath: facet.clip,
            backgroundColor: facet.fill,
            ...(index === 0
              ? { backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }
              : {}),
          }}
        />
      ))}
      {/* thin bright edge so it reads as glass */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <polygon
          points="50,0 100,36 50,100 0,36"
          fill="none"
          style={{ stroke: "color-mix(in srgb, var(--ice) 55%, transparent)" }}
          strokeWidth="0.8"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M0 36 L50 54 L100 36 M50 54 L50 100"
          fill="none"
          style={{ stroke: "color-mix(in srgb, var(--ice) 30%, transparent)" }}
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/** A glowing digital cursor. */
export function DecorCursor({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 28"
      className={cn("size-full", className)}
      style={{ filter: "drop-shadow(0 14px 28px color-mix(in srgb, var(--blue-light) 55%, transparent))" }}
    >
      <defs>
        <linearGradient id="decor-cursor-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--cloud)" }} />
          <stop offset="55%" style={{ stopColor: "var(--blue-light)" }} />
          <stop offset="100%" style={{ stopColor: "var(--blue)" }} />
        </linearGradient>
      </defs>
      <path
        d="M3 2 L3 21 L8 16.6 L11.6 24.6 L15 23 L11.4 15.2 L18.4 15 Z"
        fill="url(#decor-cursor-fill)"
        style={{ stroke: "var(--foreground)" }}
        strokeOpacity="0.85"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
