"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the visitor wants the custom cursor. It is on by default and the
 * choice is remembered in this browser (the switch is in the footer).
 */
const KEY = "afnan-cursor";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function setCursorPreference(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* private mode: the choice just lasts until the page is closed */
  }
  for (const listener of listeners) listener();
}

/** [on, set]. On the server it is `true`. */
export function useCursorPreference(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, read, () => true);
  return [on, setCursorPreference];
}
