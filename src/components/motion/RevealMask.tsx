import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Unveils a picture as it scrolls into view: a curtain the colour of the card
 * drops away from the top while the picture inside settles from slightly
 * zoomed in. It is pure CSS tied to the scroll position (see ".reveal-mask" in
 * globals.css), so it needs no script, it reverses if you scroll back, and the
 * picture is never hidden from the browser, which means it still loads lazily.
 * Where scroll-linked CSS is not supported, or for "reduce motion", the
 * picture is simply shown.
 */
export function RevealMask({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("reveal-mask h-full w-full", className)}>
      <div className="reveal-inner h-full w-full">{children}</div>
    </div>
  );
}
