/**
 * Small helper functions shared across the site.
 */

import { ASSETS } from "@/lib/constants";

/**
 * Joins CSS class names and skips empty ones:
 *   cn("p-4", isActive && "text-white")  ->  "p-4 text-white"
 */
export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Builds the public path of a project screenshot:
 *   projectImage("autovera", "home.webp")  ->  "/images/projects/autovera/home.webp"
 * The file itself must exist in public/images/projects/autovera/.
 */
export function projectImage(slug: string, fileName: string): string {
  return `${ASSETS.projectImagesDir}/${slug}/${fileName}`;
}

/** Builds the public path of a marquee picture. */
export function marqueeImage(fileName: string): string {
  return `${ASSETS.marqueeImagesDir}/${fileName}`;
}

/** 1 -> "01", 12 -> "12". */
export function padNumber(value: number): string {
  return String(value).padStart(2, "0");
}
