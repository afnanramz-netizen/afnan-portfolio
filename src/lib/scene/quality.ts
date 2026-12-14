/**
 * How much 3D work this visitor's device should be asked to do.
 *
 * The cinematic background is the heaviest thing on the site, so it scales
 * with the screen and the device:
 *   high   - laptops and desktops: full lighting, glow (bloom), colour grading
 *   medium - tablets: fewer particles, no bloom
 *   low    - phones: a light version (few particles, no post-processing)
 * Visitors who asked for reduced motion or data saving get no 3D at all; the
 * page keeps its plain dark background and CSS glows (still fully usable).
 *
 * This file has no 3D code in it, so it is cheap to load with the page.
 */

export type SceneTier = "high" | "medium" | "low";

export type SceneQuality = {
  tier: SceneTier;
  /**
   * Highest device pixel ratio to render at. Retina screens are capped on purpose:
   * the scene is soft (dust, glow, glass), so a lower resolution looks almost the
   * same but costs far less (measured: 1.5 -> 1.0 cuts the frame cost by ~45%).
   */
  maxDpr: number;
  /** Floating dust and light specks. */
  particles: number;
  /** Soft glow around bright things. Needs the post-processing pipeline. */
  bloom: boolean;
  /** Cinematic colour grading + vignette. Needs the post-processing pipeline. */
  grade: boolean;
  /** Draw thin glowing edges on the glass shapes. */
  edges: boolean;
};

const TIERS: Record<SceneTier, SceneQuality> = {
  high: { tier: "high", maxDpr: 1.25, particles: 520, bloom: true, grade: true, edges: true },
  medium: { tier: "medium", maxDpr: 1, particles: 260, bloom: false, grade: true, edges: true },
  low: { tier: "low", maxDpr: 1, particles: 120, bloom: false, grade: false, edges: false },
};

const ORDER: SceneTier[] = ["low", "medium", "high"];

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/** Returns the settings to use, or null when no 3D should run at all. */
export function chooseQuality(): SceneQuality | null {
  if (typeof window === "undefined") return null;
  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData) return null;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

  const width = window.innerWidth;
  let level = width >= 1200 ? 2 : width >= 768 ? 1 : 0;
  // touch-first devices (big tablets, phones in desktop mode) never get the heaviest tier
  if (window.matchMedia("(pointer: coarse)").matches) level = Math.min(level, 1);
  if ((nav.hardwareConcurrency ?? 8) <= 4) level -= 1;
  if ((nav.deviceMemory ?? 8) <= 2) level -= 1;
  return TIERS[ORDER[Math.max(0, level)]];
}

/** The next lighter settings, used when the device cannot keep up. */
export function lighter(quality: SceneQuality): SceneQuality | null {
  const index = ORDER.indexOf(quality.tier);
  return index > 0 ? TIERS[ORDER[index - 1]] : null;
}
