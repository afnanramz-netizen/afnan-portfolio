"use client";

import type { ReactNode } from "react";
import { scrollToSection } from "@/lib/smooth-scroll";

type ScrollLinkProps = {
  /** Id of the section to glide to, without "#", e.g. "about". */
  to: string;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
  "aria-current"?: "location" | "page" | undefined;
};

/**
 * A normal in-page link (so it still works without JavaScript and can be
 * opened in a new tab) that glides smoothly to its section when clicked.
 */
export function ScrollLink({
  to,
  children,
  className,
  "aria-label": ariaLabel,
  "aria-current": ariaCurrent,
}: ScrollLinkProps) {
  return (
    <a
      href={`#${to}`}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      onClick={(event) => {
        event.preventDefault();
        scrollToSection(to);
      }}
      className={className}
    >
      {children}
    </a>
  );
}
