"use client";

import { motion, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { profile } from "@/data/profile";
import { useMousePosition } from "@/hooks/useMousePosition";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE, HERO_TIMELINE, POINTER_SPRING } from "@/lib/animations";
import { ASSETS } from "@/lib/constants";

/**
 * AvatarImageView: the avatar as a transparent picture. This is the ONLY part
 * that knows the avatar is an image.
 *
 * FUTURE GLB MODEL: write an `AvatarModelView` (a React Three Fiber <Canvas>
 * that loads ASSETS.avatarModel) and render it here instead. The floating
 * motion, pointer reaction and entrance animation below all keep working.
 * Today this is NOT a real-time 3D model: it is a picture that moves like one.
 */
function AvatarImageView() {
  return (
    <Image
      src={profile.avatar.src}
      alt={profile.avatar.alt}
      width={ASSETS.avatarWidth}
      height={ASSETS.avatarHeight}
      priority
      sizes="(min-width: 1024px) 560px, 100vw"
      // object-contain + a fixed frame: the picture is never stretched or cropped.
      className="avatar-fade size-full select-none object-contain object-bottom"
      draggable={false}
    />
  );
}

/**
 * Presents the avatar with three layers of motion, each on its own element so
 * they never fight each other:
 *   1. entrance: scales and rises into place when the page loads
 *   2. float: a slow, gentle up-and-down drift
 *   3. pointer: leans and shifts a little towards the mouse, then eases back
 * Everything is switched off for visitors who prefer reduced motion.
 *
 * The parent decides the size (this fills its parent).
 */
export function Avatar3D({ entranceDelay = HERO_TIMELINE.avatar }: { entranceDelay?: number }) {
  const reducedMotion = useReducedMotion();
  const { x, y } = useMousePosition();
  const smoothX = useSpring(x, POINTER_SPRING);
  const smoothY = useSpring(y, POINTER_SPRING);

  const moveX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const moveY = useTransform(smoothY, [-1, 1], [-8, 8]);
  const rotateY = useTransform(smoothX, [-1, 1], [-6, 6]);
  const rotateX = useTransform(smoothY, [-1, 1], [4, -4]);

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 90, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.05, delay: entranceDelay, ease: EASE.out }}
      className="size-full origin-bottom"
    >
      <motion.div
        animate={reducedMotion ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: DURATION.base }}
        className="size-full"
      >
        <motion.div
          style={
            reducedMotion
              ? undefined
              : { x: moveX, y: moveY, rotateX, rotateY, transformPerspective: 1100 }
          }
          className="size-full origin-bottom will-change-transform"
        >
          <AvatarImageView />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
