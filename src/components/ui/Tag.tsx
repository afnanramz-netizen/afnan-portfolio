import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

type TagProps = {
  children: ReactNode;
  /** "label" = uppercase and wide-tracked (a category, a count); "text" = plain wording (technologies, features). */
  variant?: "label" | "text";
  /** "sm" = compact; "md" = roomier. */
  size?: "sm" | "md";
  tone?: "secondary" | "foreground";
  /** The element to draw: a span, a list item, a paragraph... */
  as?: ElementType;
  className?: string;
};

/**
 * The one small tag used for technologies, counts and names on pictures: the
 * luxury design system's tag (globals.css, section 9.6), a hairline box with
 * nearly square corners. The size, spacing, weight and colour of a tag are
 * decided here only.
 */
export function Tag({
  children,
  variant = "label",
  size = "sm",
  tone = "secondary",
  as: Component = "span",
  className,
}: TagProps) {
  return (
    <Component
      className={cn(
        "lx-tag gap-2",
        size === "md" && "px-4 py-2",
        variant === "label" ? "whitespace-nowrap" : "text-[12px] normal-case tracking-[0.02em]",
        tone === "foreground" && "text-foreground",
        className,
      )}
    >
      {children}
    </Component>
  );
}
