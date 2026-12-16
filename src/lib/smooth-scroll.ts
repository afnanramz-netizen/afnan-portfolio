/**
 * Smooth scrolling to a section of the page.
 *
 * <SmoothScroll /> registers the smooth-scroll engine here when it starts.
 * Everything that needs to scroll (navbar, buttons, back-to-top) calls
 * scrollToSection(), so there is exactly one way to do it. If the engine is
 * off (for example reduced motion), it falls back to the browser's own scroll.
 */

import type Lenis from "lenis";

let engine: Lenis | null = null;

export function registerSmoothScroll(lenis: Lenis | null): void {
  engine = lenis;
}

export function scrollToSection(id: string): void {
  // "Home" is the very top of the page: when the engine intro is switched on it sits above the Hero, and the logo, the
  // Home link and "Back to top" must still take the visitor to the top (without the intro the Hero is at the top anyway).
  if (id === "home") {
    scrollToTop();
    // a clean address (no "#home"), so refreshing or sharing it always opens at the very top
    history.replaceState(null, "", window.location.pathname + window.location.search);
    return;
  }
  const target = document.getElementById(id);
  if (!target) return;

  if (engine) {
    engine.scrollTo(target, {
      offset: 0,
      duration: 1.4,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  history.replaceState(null, "", `#${id}`);
}

/** Stops page scrolling while a full-screen menu is open. */
export function pauseSmoothScroll(): void {
  engine?.stop();
  document.documentElement.style.overflow = "hidden";
}

export function resumeSmoothScroll(): void {
  engine?.start();
  document.documentElement.style.overflow = "";
}

/**
 * Glides to a vertical position (in pixels from the top of the page); used by the About engine's scene rail.
 * With `immediate` it jumps there at once (used to bring the engine's stage into place when keyboard focus enters it).
 */
export function scrollToPosition(y: number, immediate = false): void {
  if (engine) {
    engine.scrollTo(y, immediate ? { immediate: true } : { duration: 1.4, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  } else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: reduce || immediate ? "auto" : "smooth" });
  }
}

/** Glides back to the very top of whatever page this is. */
export function scrollToTop(): void {
  if (engine) {
    engine.scrollTo(0, { duration: 1.4, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  } else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }
}
