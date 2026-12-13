/**
 * Shared animation settings.
 *
 * Every animated component reads its timing from here, so the whole site moves
 * with one consistent feel. Change a number here and it changes everywhere.
 */

/** Durations in seconds. */
export const DURATION = {
  fast: 0.25,
  base: 0.7,
  slow: 1.1,
} as const;

/** A CSS cubic-bezier curve: [x1, y1, x2, y2]. */
export type Bezier = [number, number, number, number];

/** Easing curves. */
export const EASE: { out: Bezier; inOut: Bezier } = {
  /** Quick start, soft landing. Good default for things appearing. */
  out: [0.22, 1, 0.36, 1],
  /** Slow start and slow end. Good for large, cinematic moves. */
  inOut: [0.65, 0, 0.35, 1],
};

/** Delay in seconds between items that animate one after another. */
export const STAGGER = {
  tight: 0.05,
  base: 0.1,
} as const;

/** How far (in pixels) an element travels while fading in. */
export const REVEAL_OFFSET_PX = 28;

/**
 * The order things appear in when the page first loads, as delays in seconds:
 * navigation, then heading, supporting text, button, and last the avatar.
 */
export const HERO_TIMELINE = {
  nav: 0,
  heading: 0.1,
  supporting: 0.45,
  button: 0.6,
  avatar: 0.7,
} as const;

/** A spring that follows the pointer smoothly and settles without wobble. */
export const POINTER_SPRING = { stiffness: 70, damping: 18, mass: 0.7 } as const;
