"use client";

import { useSyncExternalStore } from "react";

type NavigatorHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

function detect(): boolean {
  const nav = navigator as NavigatorHints;
  return (
    (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4) ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    nav.connection?.saveData === true
  );
}

const noop = () => () => undefined;

/**
 * True on devices that look modest (four or fewer processor cores, two gigabytes
 * of memory or less, or "data saver" on). The most expensive effects, such as
 * the light that follows the pointer, switch themselves off there.
 */
export function useLowPower(): boolean {
  return useSyncExternalStore(noop, detect, () => false);
}
