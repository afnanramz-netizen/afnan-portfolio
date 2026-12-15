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

/** Glides back to the very top of whatever page this is. */
export function scrollToTop(): void {
  if (engine) {
    engine.scrollTo(0, { duration: 1.4, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  } else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }
}
