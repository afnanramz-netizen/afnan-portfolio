"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { profile } from "@/data/profile";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE, HERO_TIMELINE } from "@/lib/animations";
import { NAV_LINKS, SECTION_IDS } from "@/lib/constants";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { cn } from "@/lib/utils";

/**
 * The fixed top bar: logo on the left, four links on the right. Transparent
 * with a faint blur at the top of the page, a little more solid once you have
 * scrolled. Every link glides to its section.
 */
export function Navbar() {
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();
  // On a case-study page the "Projects" link is the current place.
  const active = useActiveSection();
  const onProjectPage = pathname.startsWith("/projects");
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-foreground px-5 py-3 text-sm font-bold text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <motion.header
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: DURATION.base, delay: HERO_TIMELINE.nav, ease: EASE.out }}
        className={cn(
          "site-header fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md transition-[background-color,border-color] duration-500",
          scrolled
            ? "border-line bg-background/65"
            : "border-transparent bg-background/0",
        )}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex h-[4.5rem] max-w-[1800px] items-center justify-between gap-3 px-4 sm:px-8 md:px-12 lg:px-16"
        >
          <ScrollLink
            to={SECTION_IDS.home}
            aria-label={`${profile.brand}, back to the top`}
            className="text-base font-extrabold tracking-[0.14em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-highlight sm:text-lg sm:tracking-[0.2em]"
          >
            {profile.brand}
          </ScrollLink>
          <ul className="flex items-center gap-3 sm:gap-8 md:gap-12">
            {NAV_LINKS.map((link) => {
              const isActive = onProjectPage ? link.id === "projects" : active === link.id;
              return (
                <li key={link.id}>
                  <ScrollLink
                    to={link.id}
                    aria-current={isActive ? (onProjectPage ? "page" : "location") : undefined}
                    className={cn(
                      "group relative block py-2 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors duration-300 hover:text-foreground focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-highlight sm:text-xs sm:tracking-[0.22em]",
                      isActive ? "text-foreground" : "text-secondary",
                    )}
                  >
                    {link.label}
                    <span
                      className={cn(
                        "absolute inset-x-0 bottom-0.5 h-px origin-left bg-brand transition-transform duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100",
                        isActive ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </ScrollLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </motion.header>
    </>
  );
}
