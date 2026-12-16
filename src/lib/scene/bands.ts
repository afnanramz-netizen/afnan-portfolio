/**
 * Where each section of the page is, measured from the real page.
 *
 * Both the 3D scene (to place objects next to the right section and to blend
 * the lighting) and the "you are here" indicator (navigation highlight) read
 * from this, so they always agree with what is actually on screen.
 * All positions are in CSS pixels from the top of the whole page.
 */

import { INTRO_ID, SECTION_IDS } from "@/lib/constants";
import { SECTION_ORDER, type SectionKey } from "@/lib/scene/moods";

export type Band = { key: SectionKey; top: number; bottom: number };

/**
 * The sections as bands that touch each other, top to bottom. The picture
 * strip between the hero and About belongs to "home"; the footer belongs to
 * "contact".
 */
export function measureBands(): Band[] {
  const scrollY = window.scrollY;
  const pageHeight = document.documentElement.scrollHeight;
  // the Hero normally starts at the very top; with the engine intro above it, "home" starts at the Hero, so the
  // floating shapes that belong to the Hero stay around it
  const hero = document.getElementById(INTRO_ID) ?? document.getElementById(SECTION_IDS.home);
  const heroTop = hero ? hero.getBoundingClientRect().top + scrollY : 0;
  const tops = SECTION_ORDER.map((key, index) => {
    if (index === 0) return heroTop;
    const element = document.getElementById(SECTION_IDS[key]);
    return element ? element.getBoundingClientRect().top + scrollY : null;
  });

  const bands: Band[] = [];
  SECTION_ORDER.forEach((key, index) => {
    const top = tops[index];
    if (top === null) return; // section missing from the page: skip it
    const nextTop = tops.slice(index + 1).find((value): value is number => value !== null);
    bands.push({ key, top, bottom: nextTop ?? pageHeight });
  });
  return bands;
}

/** The portrait's box in page coordinates, or null if it is not on the page. */
export function measureAvatar(): { x: number; y: number; width: number; height: number } | null {
  const element = document.querySelector(".hero-avatar");
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + window.scrollY,
    width: rect.width,
    height: rect.height,
  };
}
