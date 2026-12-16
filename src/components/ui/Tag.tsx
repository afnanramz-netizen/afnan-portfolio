import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

type TagProps = {
  children: ReactNode;
  /** "label" = uppercase and wide-tracked (status, category); "text" = plain wording (technologies, features). */
  variant?: "label" | "text";
  /** "sm" = compact chip; "md" = roomier pill (the Hero availability note). */
  size?: "sm" | "md";
  tone?: "secondary" | "foreground";
  /** The element to draw: a span, a list item, a paragraph... */
  as?: ElementType;
  className?: string;
};

/**
 * The one small frosted pill used for tags, badges and status notes. It
 * replaces the several hand-written copies the site used to have, so the
 * size, spacing, weight and colour of a tag are decided here only.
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
        "glass inline-flex items-center rounded-full",
        size === "sm" ? "gap-2 px-3 py-1" : "gap-3 px-4 py-2",
        variant === "label" ? "text-label whitespace-nowrap" : "text-[12px] font-semibold tracking-wide",
        tone === "foreground" ? "text-foreground" : "text-secondary",
        className,
      )}
    >
      {children}
    </Component>
  );
}
