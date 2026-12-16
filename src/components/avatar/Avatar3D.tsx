"use client";

import { motion, useMotionTemplate, useSpring, useTransform, type MotionValue } from "motion/react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { profile } from "@/data/profile";
import { useLowPower } from "@/hooks/useLowPower";
import { useMousePosition } from "@/hooks/useMousePosition";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, POINTER_SPRING } from "@/lib/animations";
import { ASSETS } from "@/lib/constants";

/** One avatar picture: where it is, how big it is, and what to say about it. */
type AvatarPicture = { src: string; alt: string; width: number; height: number };

const PORTRAIT: AvatarPicture = { ...profile.avatar, width: ASSETS.avatarWidth, height: ASSETS.avatarHeight };

/**
 * AvatarImageView: the avatar as a transparent picture. This is the ONLY part
 * that knows the avatar is an image.
 *
 * FUTURE GLB MODEL: write an `AvatarModelView` (a React Three Fiber <Canvas>
 * that loads ASSETS.avatarModel) and render it here instead. The floating
 * motion, pointer reaction and entrance animation below all keep working.
 * Today this is NOT a real-time 3D model: it is a picture that moves like one.
 */
function AvatarImageView({ priority, picture }: { priority: boolean; picture: AvatarPicture }) {
  return (
    <Image
      src={picture.src}
      alt={picture.alt}
      width={picture.width}
      height={picture.height}
      priority={priority}
      sizes="(min-width: 1024px) 560px, 100vw"
      // object-contain + a fixed frame: the picture is never stretched or cropped.
      className="avatar-fade size-full select-none object-contain object-bottom"
      draggable={false}
    />
  );
}

/** A soft highlight that follows the pointer, clipped to the shape of the portrait. */
function AvatarLight({ x, y, picture, neutral }: { x: MotionValue<number>; y: MotionValue<number>; picture: AvatarPicture; neutral: boolean }) {
  const lightX = useTransform(x, [-1, 1], ["24%", "76%"]);
  const lightY = useTransform(y, [-1, 1], ["10%", "52%"]);
  // the Hero's light is a soft neutral silver-white to match its graded picture; the About portrait keeps its warm one
  const tint = neutral ? "rgb(236 240 244 / 0.28)" : "rgb(255 238 224 / 0.3)";
  const background = useMotionTemplate`radial-gradient(58% 46% at ${lightX} ${lightY}, ${tint}, transparent 72%)`;
  const mask = `url(${picture.src})`;
  return (
    <motion.div
      aria-hidden="true"
      style={{
        background,
        maskImage: mask,
        WebkitMaskImage: mask,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskPosition: "center bottom",
        WebkitMaskPosition: "center bottom",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        mixBlendMode: "soft-light",
      }}
      className="pointer-events-none absolute inset-0"
    />
  );
}

/**
 * Presents the avatar with four layers of motion, each on its own element so
 * they never fight each other:
 *   1. entrance: scales and rises into place when the page loads
 *   2. idle: a slow float with a faint "breathing" swell
 *   3. pointer: leans and shifts a little towards the mouse, then eases back
 *   4. light: a soft warm highlight that slides across the figure as the mouse
 *      moves (only over the figure itself, never the empty space around it)
 * The picture is flat, so there is no gaze or face movement: it only moves and
 * is lit like a layered object. Everything is switched off for visitors who
 * prefer reduced motion, and the light also on modest devices.
 *
 * The parent decides the size (this fills its parent).
 *
 * `variant` picks the picture: "portrait" (default: the small About portrait) or "hero" (the big Hero picture, kept separate so the two can differ).
 * `playEntrance` (default true) lets a parent hold the entrance back: the portrait stays hidden until it turns true.
 * `priority` (default true, which is what the hero needs) asks the browser to fetch the picture at once; the smaller
 * portrait further down the page passes false so it never competes with the first screen.
 */
export function Avatar3D({
  entranceDelay = 0.12,
  priority = true,
  playEntrance = true,
  variant = "portrait",
}: {
  variant?: "portrait" | "hero";
  entranceDelay?: number;
  priority?: boolean;
  /** false keeps the portrait hidden until true (the Hero uses it to play its entrance when it arrives on screen) */
  playEntrance?: boolean;
}) {
  const picture = variant === "hero" ? profile.heroAvatar : PORTRAIT;
  const reducedMotion = useReducedMotion();
  const lowPower = useLowPower();
  const { x, y } = useMousePosition();
  const smoothX = useSpring(x, POINTER_SPRING);
  const smoothY = useSpring(y, POINTER_SPRING);

  const moveX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const moveY = useTransform(smoothY, [-1, 1], [-8, 8]);
  const rotateY = useTransform(smoothX, [-1, 1], [-6, 6]);
  const rotateX = useTransform(smoothY, [-1, 1], [4, -4]);

  return (
    // The entrance is a plain CSS animation (".avatar-enter" in globals.css) instead of a script one,
    // so the portrait appears as soon as the page paints, without waiting for the JavaScript to load.
    <div
      style={{ "--avatar-delay": `${entranceDelay}s`, ...(playEntrance ? null : { opacity: 0 }) } as CSSProperties}
      className={playEntrance ? "avatar-enter size-full origin-bottom" : "size-full origin-bottom"}
    >
      <motion.div
        animate={reducedMotion ? undefined : { y: [0, -10, 0], scaleY: [1, 1.007, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: DURATION.base }}
        className="size-full origin-bottom"
      >
        <motion.div
          style={
            reducedMotion
              ? undefined
              : { x: moveX, y: moveY, rotateX, rotateY, transformPerspective: 1100 }
          }
          className="relative size-full origin-bottom will-change-transform"
        >
          <AvatarImageView priority={priority} picture={picture} />
          {!reducedMotion && !lowPower && <AvatarLight x={smoothX} y={smoothY} picture={picture} neutral={variant === "hero"} />}
        </motion.div>
      </motion.div>
    </div>
  );
}
