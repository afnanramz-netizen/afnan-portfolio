"use client";

import { useCursorPreference } from "@/lib/cursor-preference";
import { cn } from "@/lib/utils";

/**
 * A switch for the custom cursor. Only shown where there is a mouse (it would
 * do nothing on a phone). The choice is remembered in this browser.
 */
export function CursorToggle() {
  const [on, setOn] = useCursorPreference();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      className="group hidden min-h-8 items-center gap-3 text-[12px] font-semibold uppercase tracking-label text-secondary transition-colors hover:text-foreground [@media(hover:hover)_and_(pointer:fine)]:inline-flex"
    >
      Custom cursor
      <span
        aria-hidden="true"
        className={cn(
          "relative h-5 w-9 rounded-full border transition-colors duration-300",
          on ? "border-copper bg-copper/25" : "border-line-strong bg-white/[0.04]",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-3.5 rounded-full transition-[left,background-color] duration-300 ease-out",
            on ? "left-[1.1rem] bg-copper" : "left-0.5 bg-secondary",
          )}
        />
      </span>
      <span className="sr-only">{on ? "on" : "off"}</span>
    </button>
  );
}
