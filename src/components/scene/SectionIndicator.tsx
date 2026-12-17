"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { useActiveSection } from "@/hooks/useActiveSection";
import { SECTION_IDS } from "@/lib/constants";
import { SECTION_ORDER, type SectionKey } from "@/lib/scene/moods";
import { cn } from "@/lib/utils";

const LABELS: Record<SectionKey, string> = {
  home: "Home",
  about: "About",
  skills: "Skills",
  projects: "Projects",
  contact: "Contact",
};

/**
 * "You are here": a thin progress line across the top of the screen, and on
 * large screens a column of dots down the right edge. The dot of the current
 * section is lit. Names show on hover, and the current one also shows by
 * itself on very wide screens (below that it would sit on top of the page's
 * text; the navbar underline still names the current section). Every dot
 * glides to its section.
 *
 * Colours come from tokens (globals.css 1b): a Garnet progress line, Ash Rose
 * dots and a Copper dot for the current section. Over the engine landing the
 * same tokens hold their titanium values (1c), so nothing changes there.
 */
export function SectionIndicator() {
  const active = useActiveSection();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="site-progress pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-brand"
      />
      <nav
        aria-label="Page sections"
        className="site-dots fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 lg:block xl:right-5"
      >
        <ul className="flex flex-col items-end gap-1">
          {SECTION_ORDER.map((key, index) => {
            const isActive = key === active;
            return (
              <li key={key}>
                <ScrollLink
                  to={SECTION_IDS[key]}
                  aria-label={`Go to ${LABELS[key]}`}
                  // Only the dot itself reacts to the mouse: the name next to it is invisible until you
                  // hover or focus, and must never swallow clicks meant for the page behind it.
                  className="group pointer-events-none flex items-center justify-end gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <span
                    className={cn(
                      "rounded-full bg-background/60 px-3 py-1 text-[12px] font-semibold uppercase tracking-label transition-[opacity,transform,color] duration-500 [text-shadow:0_0_10px_var(--background),0_0_3px_var(--background)]",
                      "group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                      isActive
                        ? "translate-x-0 text-foreground opacity-0 min-[1700px]:opacity-100"
                        : "translate-x-1 text-secondary opacity-0",
                    )}
                  >
                    <span className="mr-2 text-accent">{String(index + 1).padStart(2, "0")}</span>
                    {LABELS[key]}
                  </span>
                  <span className="pointer-events-auto grid size-7 place-items-center">
                    <span
                      aria-hidden="true"
                      className={cn(
                        // One fixed size that scales, so the dot never animates its width or height.
                        "block size-2.5 rounded-full transition-[transform,background-color,box-shadow] duration-500",
                        isActive
                          ? "scale-100 [background-image:var(--dot-active)] shadow-[0_0_14px_var(--glow-accent)]"
                          : "scale-[0.6] bg-[var(--dot-rest)] group-hover:bg-[var(--dot-hover)]",
                      )}
                    />
                  </span>
                </ScrollLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
