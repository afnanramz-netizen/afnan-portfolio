/**
 * The "mood" of each part of the page: the colour and strength of the light,
 * the colour of the background and dust, and how strong the glow is.
 *
 * While scrolling, the 3D scene blends from one mood to the next, so the
 * lighting changes gradually (never in a jump). Change a colour here and the
 * lighting of that section changes. Colours are hex strings.
 */

import { SECTION_IDS } from "@/lib/constants";

export type SectionKey = keyof typeof SECTION_IDS;

/** The page, top to bottom. */
export const SECTION_ORDER: SectionKey[] = ["home", "about", "skills", "projects", "contact"];

export type Mood = {
  /** Background colour of the scene (kept very close to the site's own black). */
  bg: string;
  /** Main light, from the front. */
  key: string;
  keyIntensity: number;
  /** Rim lights from behind: one on the left, one on the right. */
  rimLeft: string;
  rimRight: string;
  rimIntensity: number;
  /** The two colours the floating dust is mixed from. */
  dustA: string;
  dustB: string;
  /** Glow colour of the thin rings and glass edges. */
  accent: string;
  /** 0..1: how bright the floating objects are overall. */
  energy: number;
  /** Multiplier for the glow (bloom) strength. */
  glow: number;
  /** How bright the floating stars are (1 = normal). */
  dustGain: number;
};

export const MOODS: Record<SectionKey, Mood> = {
  // Opening screen: warm key light on the character, violet and electric-blue rims.
  home: {
    bg: "#080818",
    key: "#fff0e6",
    keyIntensity: 2.3,
    rimLeft: "#8d4dff",
    rimRight: "#3b82ff",
    rimIntensity: 3.2,
    dustA: "#c9a8ff",
    dustB: "#8bb4ff",
    accent: "#a66bff",
    energy: 1,
    glow: 1,
    dustGain: 1.55,
  },
  // About: cooler and calmer, indigo and blue.
  about: {
    bg: "#07091a",
    key: "#e6ecff",
    keyIntensity: 1.7,
    rimLeft: "#5f6dff",
    rimRight: "#34a3ff",
    rimIntensity: 2.6,
    dustA: "#9db2ff",
    dustB: "#6fd0ff",
    accent: "#6f8cff",
    energy: 0.8,
    glow: 0.85,
    dustGain: 1,
  },
  // Skills: deep violet with a cyan edge, crisp and crystalline.
  skills: {
    bg: "#0a0817",
    key: "#f1e8ff",
    keyIntensity: 1.9,
    rimLeft: "#a35cff",
    rimRight: "#27d3ff",
    rimIntensity: 2.9,
    dustA: "#d2b3ff",
    dustB: "#6fe6ff",
    accent: "#58d6ff",
    energy: 0.9,
    glow: 0.95,
    dustGain: 1,
  },
  // Projects: dim and neutral, so the screenshots are the star.
  projects: {
    bg: "#08080d",
    key: "#efeaff",
    keyIntensity: 1.2,
    rimLeft: "#7b52d8",
    rimRight: "#3b6fd6",
    rimIntensity: 1.7,
    dustA: "#b9a2f2",
    dustB: "#8fa8ec",
    accent: "#8a63e8",
    energy: 0.45,
    glow: 0.5,
    dustGain: 0.7,
  },
  // Contact: the light rises, warm violet and blue converge.
  contact: {
    bg: "#0b0717",
    key: "#fff0f6",
    keyIntensity: 2.2,
    rimLeft: "#b66bff",
    rimRight: "#4f80ff",
    rimIntensity: 3.4,
    dustA: "#e2c8ff",
    dustB: "#9bb8ff",
    accent: "#c08bff",
    energy: 1.1,
    glow: 1.15,
    dustGain: 1.15,
  },
};
