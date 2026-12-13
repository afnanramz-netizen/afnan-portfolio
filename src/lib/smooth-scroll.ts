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
