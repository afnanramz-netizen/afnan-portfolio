"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { profile } from "@/data/profile";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE, HERO_TIMELINE } from "@/lib/animations";
import { NAV_LINKS, SECTION_IDS } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * The fixed top bar. Behaviour:
 *  - transparent at the top of the page, a little more solid once you scroll;
 *  - slides away while you scroll down and returns the moment you scroll up
 *    (or when something in it takes keyboard focus);
 *  - a thin line glides from link to link as you move through sections (Garnet Light; copper over
 *    the engine landing, where the bar keeps its titanium look: see globals.css 1c);
 *  - on phones the links collapse into a Menu button that opens a full-screen menu.
 */
export function Navbar() {
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();
  // On a case-study page the "Projects" link is the current place.
  const active = useActiveSection();
  const onProjectPage = pathname.startsWith("/projects");
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  // The menu is open "for" the page it was opened on, so a new page always starts with it closed.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const menuOpen = openFor === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 24);
    const delta = y - (scrollY.getPrevious() ?? y);
    if (y < 160 || delta < -6) setHidden(false);
    else if (delta > 6) setHidden(true);
  });

  const closeMenu = useCallback(() => setOpenFor(null), []);

  const currentId = onProjectPage ? "projects" : active;
  const slideAway = hidden && !menuOpen && !reducedMotion;

  return (
    <>
      <a
        href="#main"
        className="skip-link sr-only z-[60] rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <motion.header
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1, y: slideAway ? "-105%" : 0 }}
        transition={{ duration: DURATION.base * 0.7, delay: hidden ? 0 : HERO_TIMELINE.nav, ease: EASE.out }}
        onFocusCapture={() => setHidden(false)}
        className={cn(
          "site-header fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md transition-[background-color,border-color] duration-500",
          scrolled || menuOpen ? "border-line bg-[var(--header-fill)]" : "border-transparent bg-background/0",
        )}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex h-[4.5rem] max-w-[1800px] items-center justify-between gap-3 px-4 sm:px-8 md:px-12 lg:px-16"
        >
          <MagneticButton strength={0.2} max={5}>
            <ScrollLink
              to={SECTION_IDS.home}
              aria-label={`${profile.brand}, back to the top`}
              className="block text-base font-extrabold tracking-label-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus sm:text-lg sm:tracking-label"
            >
              {profile.brand}
            </ScrollLink>
          </MagneticButton>

          <ul className="hidden items-center gap-8 md:flex md:gap-12">
            {NAV_LINKS.map((link) => {
              const isActive = currentId === link.id;
              return (
                <li key={link.id}>
                  <MagneticButton strength={0.22} max={6}>
                    <ScrollLink
                      to={link.id}
                      aria-current={isActive ? (onProjectPage ? "page" : "location") : undefined}
                      className={cn(
                        "group relative block py-2 text-xs font-semibold uppercase tracking-label transition-colors duration-300 hover:text-foreground focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus",
                        isActive ? "text-foreground" : "text-secondary",
                      )}
                    >
                      <span className="inline-block transition-transform duration-300 group-hover:-translate-y-px">
                        {link.label}
                      </span>
                      {/* a thin copper line grows under a link you point at ... */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0.5 h-px origin-left scale-x-0 bg-copper/70 transition-transform duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                      />
                      {/* ... and one line glides to wherever you are */}
                      {isActive && (
                        <motion.span
                          aria-hidden="true"
                          layoutId="nav-current"
                          transition={{ duration: reducedMotion ? 0 : 0.55, ease: EASE.out }}
                          className="absolute inset-x-0 bottom-0.5 h-px bg-[var(--nav-current)]"
                        />
                      )}
                    </ScrollLink>
                  </MagneticButton>
                </li>
              );
            })}
          </ul>

          <button
            ref={menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setOpenFor(menuOpen ? null : pathname)}
            className="group -mr-2 flex h-11 items-center gap-3 rounded-full px-3 text-[12px] font-semibold uppercase tracking-label text-secondary transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:hidden"
          >
            <span>{menuOpen ? "Close" : "Menu"}</span>
            <span aria-hidden="true" className="relative block h-3 w-6">
              <span
                className={cn(
                  "absolute left-0 h-px w-6 bg-current transition-[transform,top] duration-500 ease-out",
                  menuOpen ? "top-1.5 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 h-px bg-current transition-[transform,top,width] duration-500 ease-out",
                  menuOpen ? "top-1.5 w-6 -rotate-45" : "top-3 w-4",
                )}
              />
            </span>
          </button>
        </nav>
      </motion.header>
      <MobileMenu open={menuOpen} onClose={closeMenu} activeId={currentId} returnFocusTo={menuButton} />
    </>
  );
}
