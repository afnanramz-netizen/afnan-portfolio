"use client";

import type { ReactNode } from "react";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { scrollToSection } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";

type ButtonProps = {
  children: ReactNode;
  /** "primary" = filled brand gradient, "ghost" = frosted glass. */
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

const base =
  "group/btn relative inline-flex select-none items-center justify-center gap-3 rounded-full font-bold uppercase tracking-[0.16em] whitespace-nowrap transition-[transform,box-shadow,background-color,border-color,filter] duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-highlight";

const variants = {
  primary:
    "bg-brand text-[#0b0714] shadow-[0_12px_40px_-12px_rgb(166_107_255/0.75)] hover:brightness-110 hover:shadow-[0_16px_50px_-10px_rgb(166_107_255/0.95)]",
  ghost: "glass text-foreground hover:border-white/30 hover:bg-white/[0.08]",
} as const;

const sizes = {
  md: "h-12 pl-7 pr-3 text-[12px]",
  lg: "h-16 pl-10 pr-4 text-[13px] md:h-[4.5rem] md:text-sm",
} as const;

const disabledStyles =
  "cursor-not-allowed border border-line bg-white/[0.03] text-muted shadow-none";

function Arrow({ external }: { external?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-7 place-items-center rounded-full bg-black/20 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 md:size-8"
    >
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {external ? <path d="M4.5 11.5l7-7M5.5 4.5h6v6" /> : <path d="M3 8h10M9 4l4 4-4 4" />}
      </svg>
    </span>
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
  const classes = cn(
    base,
    sizes[size],
    disabled ? disabledStyles : variants[variant],
    !disabled && "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]",
    className,
  );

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
