/**
 * Which section of the page the visitor is in right now.
 *
 * One shared answer for everything that needs it: the navbar highlight, the
 * side indicator and the page's colour mood. It is computed from the real
 * position of each section (not guessed from a timer), and the listeners only
 * run while something is actually using the answer.
 */

import { measureBands } from "@/lib/scene/bands";
import type { SectionKey } from "@/lib/scene/moods";

let current: SectionKey = "home";
const listeners = new Set<() => void>();
let queued = 0;

function compute(): void {
  queued = 0;
  const bands = measureBands();
  if (bands.length === 0) return;
  // the section that covers a line a little above the middle of the screen
  const probe = window.scrollY + window.innerHeight * 0.45;
  let next = bands[0].key;
  for (const band of bands) if (probe >= band.top) next = band.key;
  const atBottom =
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  if (atBottom) next = bands[bands.length - 1].key;

  // the colour mood of the page follows the section (see globals.css)
  if (document.documentElement.dataset.section !== next) {
    document.documentElement.dataset.section = next;
  }
  if (next !== current) {
    current = next;
    listeners.forEach((listener) => listener());
  }
}

function queue(): void {
  if (!queued) queued = requestAnimationFrame(compute);
}

export function subscribeToActiveSection(onChange: () => void): () => void {
  listeners.add(onChange);
  if (listeners.size === 1) {
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    queue();
  }
  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0) {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(queued);
      queued = 0;
    }
  };
}

export function getActiveSection(): SectionKey {
  return current;
}
