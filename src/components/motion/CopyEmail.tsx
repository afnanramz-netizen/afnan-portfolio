"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type State = "idle" | "copied" | "error";

/**
 * Copies the email address. The button says what happened: a tick and
 * "Copied" if it worked, or, if the browser refused, the address is selected
 * for you and the button says to press the copy shortcut. The result is also
 * announced to screen readers.
 */
export function CopyEmail({ email, className }: { email: string; className?: string }) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("error");
      const address = document.getElementById("contact-email");
      if (address) {
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
    timer.current = window.setTimeout(() => setState("idle"), 2600);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={cn(
          "glass inline-flex h-11 items-center gap-3 rounded-full px-5 text-[12px] font-semibold uppercase tracking-label transition-[border-color,color,transform] duration-300 active:scale-[0.97]",
          state === "copied" && "border-copper text-foreground",
          state === "error" && "border-line-strong text-foreground",
          state === "idle" && "text-secondary hover:border-copper/60 hover:text-foreground",
          className,
        )}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {state === "copied" ? (
            <path d="M3 8.5l3.2 3.2L13 4.8" stroke="var(--copper)" />
          ) : (
            <>
              <rect x="5.5" y="5.5" width="8" height="8" rx="1.8" />
              <path d="M10.5 3.5v-.2A1.3 1.3 0 0 0 9.2 2H3.8A1.8 1.8 0 0 0 2 3.8v5.4A1.3 1.3 0 0 0 3.3 10.5h.2" />
            </>
          )}
        </svg>
        {state === "copied" ? "Copied" : state === "error" ? "Press Ctrl or ⌘ + C" : "Copy address"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {state === "copied" ? "Email address copied" : state === "error" ? "Could not copy. The address is selected: press Control or Command and C." : ""}
      </span>
    </>
  );
}
