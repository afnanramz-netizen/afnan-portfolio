"use client";

import { useSyncExternalStore } from "react";

/**
 * True while the browser window matches a CSS media query, for example
 * useMediaQuery("(min-width: 1024px)"). Updates when the window is resized.
 * On the server it returns `false`.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
