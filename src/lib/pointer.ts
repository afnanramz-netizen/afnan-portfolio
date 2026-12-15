/**
 * One shared pointer tracker for the whole site.
 *
 * Several effects need to know where the mouse is (the custom cursor, magnetic
 * buttons). Instead of each one adding its own listener, they all subscribe
 * here: one `pointermove` listener, handled at most once per animation frame,
 * that is added with the first subscriber and removed with the last.
 */

export type PointerSample = {
  x: number;
  y: number;
  /** "mouse", "pen" or "touch"; "leave" when the pointer left the window. */
  type: string;
};

type Listener = (sample: PointerSample) => void;

const listeners = new Set<Listener>();
let attached = false;
let frame = 0;
let last: PointerSample = { x: -1, y: -1, type: "leave" };

function flush() {
  frame = 0;
  for (const listener of listeners) listener(last);
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(flush);
}

function onMove(event: PointerEvent) {
  last = { x: event.clientX, y: event.clientY, type: event.pointerType };
  schedule();
}

function onLeave() {
  last = { x: -1, y: -1, type: "leave" };
  schedule();
}

/** Calls `listener` (at most once a frame) while the pointer moves. Returns the way to stop. */
export function subscribePointer(listener: Listener): () => void {
  listeners.add(listener);
  if (!attached) {
    attached = true;
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && attached) {
      attached = false;
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}
