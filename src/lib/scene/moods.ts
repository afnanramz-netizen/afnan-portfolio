/**
 * The "mood" of each part of the page: the colour and strength of the light,
 * the colour of the background and dust, and how strong the glow is.
 *
 * While scrolling, the 3D scene blends from one mood to the next, so the
 * lighting changes gradually (never in a jump). Change a colour here and the
 * lighting of that section changes. Colours are hex strings.
 */

import { SECTION_IDS } from "@/lib/constants";
import { PALETTE, SCENE } from "@/lib/design/palette";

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
  // Opening screen: warm key light on the character, aviation-blue rims on a graphite stage.
  home: {
    bg: PALETTE.obsidian,
    key: SCENE.keyWarm,
    keyIntensity: 2.3,
    rimLeft: SCENE.rimBlue,
    rimRight: SCENE.rimBlueDeep,
    rimIntensity: 3.2,
    dustA: SCENE.dustIce,
    dustB: SCENE.dustBlue,
    accent: SCENE.accent,
    energy: 1,
    glow: 1,
    dustGain: 1.55,
  },
  // About: cooler and calmer.
  about: {
    bg: PALETTE.obsidian,
    key: SCENE.keyCool,
    keyIntensity: 1.7,
    rimLeft: SCENE.rimBlue,
    rimRight: SCENE.rimBlueDeep,
    rimIntensity: 2.6,
    dustA: SCENE.dustIce,
    dustB: SCENE.dustBlue,
    accent: SCENE.accent,
    energy: 0.8,
    glow: 0.85,
    dustGain: 1,
  },
  // Skills: crisp and crystalline, a touch more light.
  skills: {
    bg: PALETTE.obsidian,
    key: SCENE.keyCool,
    keyIntensity: 1.9,
    rimLeft: SCENE.rimBlue,
    rimRight: SCENE.rimBlueDeep,
    rimIntensity: 2.9,
    dustA: SCENE.dustIce,
    dustB: SCENE.dustBlue,
    accent: PALETTE.blueLight,
    energy: 0.9,
    glow: 0.95,
    dustGain: 1,
  },
  // Projects: dim and neutral, so the screenshots are the star.
  projects: {
    bg: PALETTE.obsidian,
    key: SCENE.keyCool,
    keyIntensity: 1.2,
    rimLeft: SCENE.rimSteel,
    rimRight: PALETTE.blue,
    rimIntensity: 1.7,
    dustA: SCENE.dustIce,
    dustB: SCENE.dustBlue,
    accent: SCENE.accent,
    energy: 0.45,
    glow: 0.5,
    dustGain: 0.7,
  },
  // Contact: the light rises, the blues converge.
  contact: {
    bg: PALETTE.obsidian,
    key: SCENE.keyCool,
    keyIntensity: 2.2,
    rimLeft: SCENE.accent,
    rimRight: SCENE.rimBlue,
    rimIntensity: 3.4,
    dustA: PALETTE.ice,
    dustB: SCENE.dustIce,
    accent: SCENE.dustBlue,
    energy: 1.1,
    glow: 1.15,
    dustGain: 1.15,
  },
};
