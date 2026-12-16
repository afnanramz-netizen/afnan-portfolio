/**
 * Keeps the built engine while the visitor is on another page of the site, so coming back does not build it all again
 * (that rebuild was a visible stall, and a new graphics context, on every return).
 *
 * The parked engine is stopped (nothing is drawn). It is released if its place on the page is really gone, or if the
 * visitor stays away for more than five minutes.
 */

import type { EngineHandle } from "@/lib/aerospace/runtime";

const KEEP_MS = 5 * 60_000;

type Parked = { handle: EngineHandle; key: string; timer: number };

const parked = new Map<HTMLElement, Parked>();

function release(el: HTMLElement) {
  const entry = parked.get(el);
  if (!entry) return;
  parked.delete(el);
  window.clearInterval(entry.timer);
  entry.handle.dispose();
}

export function park(el: HTMLElement, handle: EngineHandle, key: string): void {
  release(el);
  handle.suspend();
  const since = Date.now();
  const timer = window.setInterval(() => {
    if (!el.isConnected || Date.now() - since > KEEP_MS) release(el);
  }, 5000);
  parked.set(el, { handle, key, timer });
}

/** The engine parked here, if it was built with the same settings (otherwise it is released). */
export function unpark(el: HTMLElement, key: string): EngineHandle | null {
  const entry = parked.get(el);
  if (!entry) return null;
  if (entry.key !== key) {
    release(el);
    return null;
  }
  parked.delete(el);
  window.clearInterval(entry.timer);
  return entry.handle;
}

/** Throw away anything parked here (the engine is no longer shown live). */
export function discardParked(el: HTMLElement): void {
  release(el);
}
