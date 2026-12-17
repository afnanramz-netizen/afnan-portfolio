"use client";

import { usePathname } from "next/navigation";
import { CustomCursor } from "@/components/animations/CustomCursor";
import { BackToTop } from "@/components/motion/BackToTop";

/**
 * The custom cursor and the back-to-top button belong to the earlier design. The home page has its own design and
 * needs the browser's own cursor (the portrait shows a grabbing hand), so they are left off there and kept on every
 * other page.
 */
export function OldPageExtras() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <>
      <BackToTop />
      <CustomCursor />
    </>
  );
}
