"use client";

import { motion } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useMagnet } from "@/hooks/useMagnet";
import { cn } from "@/lib/utils";

type MagneticButtonProps = {
  children: ReactNode;
  /** How far it follows the cursor: 0 = not at all, 1 = exactly. */
  strength?: number;
  /** Largest pull in pixels. */
  max?: number;
  className?: string;
};

/**
 * Wraps a button or link so it is gently pulled towards the cursor as it
 * approaches, then springs back. All the maths is in useMagnet().
 */
export function MagneticButton({ children, strength = 0.3, max = 14, className }: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { x, y } = useMagnet(ref, { strength, max });

  return (
    <motion.div ref={ref} style={{ x, y }} className={cn("inline-block", className)}>
      {children}
    </motion.div>
  );
}
