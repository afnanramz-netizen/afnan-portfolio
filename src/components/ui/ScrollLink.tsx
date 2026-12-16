"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { scrollToSection } from "@/lib/smooth-scroll";

type ScrollLinkProps = {
  /** Id of the section to glide to, without "#", e.g. "about". */
  to: string;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
  "aria-current"?: "location" | "page" | undefined;
  /** Called when the link is used (for example to close a menu). */
  onNavigate?: () => void;
};

/**
 * A normal link that glides smoothly to a section of the home page.
 *
 * On the home page it is an in-page link (it still works without JavaScript
 * and can be opened in a new tab). On any other page, such as a case study, the
 * same link takes the visitor back to that section of the home page.
 */
export function ScrollLink({
  to,
  children,
  className,
  "aria-label": ariaLabel,
  "aria-current": ariaCurrent,
  onNavigate,
}: ScrollLinkProps) {
  const pathname = usePathname();

  if (pathname !== "/") {
    return (
      <Link
        href={to === "home" ? "/" : `/#${to}`}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
        transitionTypes={["nav-back"]}
        onClick={onNavigate}
        className={className}
      >
        {children}
      </Link>
    );
  }

  return (
    <a
      href={to === "home" ? "/" : `#${to}`}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      onClick={(event) => {
        event.preventDefault();
        onNavigate?.();
        scrollToSection(to);
      }}
      className={className}
    >
      {children}
    </a>
  );
}
