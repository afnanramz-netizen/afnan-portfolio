"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False while the server renders and while the browser first hydrates the
 * page, true afterwards. Scroll-linked effects wait for it, so the HTML the
 * server sends is always the plain, fully visible version of the page.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
