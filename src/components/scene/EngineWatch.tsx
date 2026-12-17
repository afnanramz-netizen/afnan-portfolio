"use client";

import { useLayoutEffect } from "react";

/**
 * Tells the page when the jet-engine landing is not on screen.
 *
 * While any part of the engine is on screen, the parts drawn over it (header,
 * progress line, section dots, custom cursor, back-to-top button) keep the look
 * they have always had there. Once the engine is gone they take the site's
 * luxury colours. This component only raises the flag; the two looks are
 * written in src/app/globals.css (sections 1b and 1c).
 *
 * The flag is data-engine="past" on <html>: set when the engine block is not
 * on screen, removed when it is. It is worked out before the first paint, so
 * the parts never flash the wrong look. When the visitor leaves the home page
 * the flag is set as well: the framework may keep the home page in memory,
 * hidden, and a hidden engine is not on screen. With scripts switched off the
 * flag is never set, and the engine simply counts as on screen.
 *
 * It reads nothing from the engine and changes nothing in it.
 */
export function EngineWatch() {
  useLayoutEffect(() => {
    const engine = document.querySelector("[data-intro-engine]");
    if (!engine) return;
    const root = document.documentElement;
    const mark = (onScreen: boolean) => {
      if (onScreen) root.removeAttribute("data-engine");
      else root.setAttribute("data-engine", "past");
    };

    // straight away, from where the block is now
    const box = engine.getBoundingClientRect();
    mark(box.height > 0 && box.bottom > 0 && box.top < window.innerHeight);

    // then on every change, as the page scrolls
    const observer = new IntersectionObserver(([entry]) => mark(entry.isIntersecting));
    observer.observe(engine);
    return () => {
      observer.disconnect();
      mark(false);
    };
  }, []);

  return null;
}
