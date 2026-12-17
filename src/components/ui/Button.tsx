"use client";

import type { ReactNode } from "react";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { scrollToSection } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";

type ButtonProps = {
  children: ReactNode;
  /** "primary" = the main button (Garnet), "ghost" = the second button (an Ash Rose outline). */
  variant?: "primary" | "ghost";
  size?: "md" | "lg";
  /** Id of a page section to glide to, e.g. "contact". */
  scrollTo?: string;
  /** Any other address. Use `external` to open it in a new tab. */
  href?: string;
  external?: boolean;
  /** Shows the button switched off (for example when a link does not exist yet). */
  disabled?: boolean;
  /** Pulls gently towards the pointer as it approaches. On by default. */
  magnetic?: boolean;
  /** A word shown in the custom cursor over this button, e.g. "OPEN". */
  cursorLabel?: string;
  className?: string;
};

/** The two looks and the two sizes are the luxury design system's buttons (globals.css, section 9.5). */
const variants = {
  primary: "lx-btn-primary",
  ghost: "lx-btn-secondary",
} as const;

const sizes = {
  md: "",
  lg: "lx-btn-lg",
} as const;

function Arrow({ external }: { external?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn(
        "size-3.5 shrink-0 transition-transform duration-300 ease-out",
        external ? "group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" : "group-hover/btn:translate-x-1",
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {external ? <path d="M4.5 11.5l7-7M5.5 4.5h6v6" /> : <path d="M3 8h10M9 4l4 4-4 4" />}
    </svg>
  );
}

/**
 * The one button style used across the site. Renders a link when it has a
 * destination (a section, or an address) and a plain button otherwise.
 */
export function Button({
  children,
  variant = "primary",
  size = "md",
  scrollTo,
  href,
  external,
  disabled,
  magnetic = true,
  cursorLabel,
  className,
}: ButtonProps) {
  const classes = cn("lx-btn group/btn", sizes[size], variants[variant], className);

  const content = (
    <>
      {children}
      <Arrow external={external} />
    </>
  );

  const cursorProps = cursorLabel ? { "data-cursor": "label", "data-cursor-label": cursorLabel } : {};
  const wrap = (node: ReactNode) => (magnetic ? <MagneticButton>{node}</MagneticButton> : node);

  if (disabled || (!scrollTo && !href)) {
    return (
      <button type="button" disabled aria-disabled="true" className={classes}>
        {content}
      </button>
    );
  }

  if (scrollTo) {
    return wrap(
      <a
        href={`#${scrollTo}`}
        onClick={(event) => {
          event.preventDefault();
          scrollToSection(scrollTo);
        }}
        className={classes}
        data-scene-hover
        {...cursorProps}
      >
        {content}
      </a>,
    );
  }

  return wrap(
    <a
      href={href}
      data-scene-hover
      {...cursorProps}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={classes}
    >
      {content}
    </a>,
  );
}
