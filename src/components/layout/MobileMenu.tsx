"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { contactEmail } from "@/data/social-links";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE } from "@/lib/animations";
import { NAV_LINKS, SECTION_IDS } from "@/lib/constants";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/smooth-scroll";
import { cn, padNumber } from "@/lib/utils";

const ITEMS = [{ label: "Home", id: SECTION_IDS.home }, ...NAV_LINKS.map(({ label, id }) => ({ label, id }))];

/**
 * The full-screen menu for phones and small tablets. It opens over the page
 * with a soft wipe and the links rise in one after another. While it is open
 * the page behind cannot be scrolled or tabbed into, Escape closes it, and
 * focus goes back to the menu button.
 */
export function MobileMenu({
  open,
  onClose,
  activeId,
  returnFocusTo,
}: {
  open: boolean;
  onClose: () => void;
  activeId: string;
  returnFocusTo: React.RefObject<HTMLButtonElement | null>;
}) {
  const reducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    pauseSmoothScroll();
    const behind = document.querySelectorAll("#main, footer");
    behind.forEach((element) => element.setAttribute("inert", ""));
    const button = returnFocusTo.current;
    // the first link, once it is on screen
    const timer = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>("a")?.focus(), 120);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      // keep Tab inside the header and the menu
      const focusable = [
        ...document.querySelectorAll<HTMLElement>("header a[href], header button, [data-mobile-menu] a[href]"),
      ].filter((element) => !element.hasAttribute("disabled"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      behind.forEach((element) => element.removeAttribute("inert"));
      resumeSmoothScroll();
      button?.focus({ preventScroll: true });
    };
  }, [open, onClose, returnFocusTo]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mobile-menu"
          id="mobile-menu"
          data-mobile-menu
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          ref={panelRef}
          initial={reducedMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          animate={reducedMotion ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
          exit={reducedMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: reducedMotion ? 0.15 : 0.65, ease: EASE.inOut }}
          className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-background/[0.97] px-6 pb-10 pt-28 backdrop-blur-xl md:hidden"
        >
          <nav aria-label="Menu">
            <ul className="space-y-1">
              {ITEMS.map((item, index) => (
                <li key={item.id} className="overflow-hidden">
                  <motion.div
                    initial={reducedMotion ? false : { y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, delay: 0.18 + index * 0.06, ease: EASE.out }}
                  >
                    <ScrollLink
                      to={item.id}
                      onNavigate={() => {
                        // wake the scroll engine first, or it would refuse to glide to the section
                        resumeSmoothScroll();
                        onClose();
                      }}
                      aria-current={activeId === item.id ? "location" : undefined}
                      className={cn(
                        "flex items-baseline gap-4 py-2 text-[clamp(2.6rem,13vw,4.5rem)] font-extrabold uppercase leading-[1] tracking-[-0.04em] transition-colors",
                        activeId === item.id ? "text-foreground" : "text-secondary hover:text-foreground",
                      )}
                    >
                      <span aria-hidden="true" className="text-[11px] font-semibold tracking-[0.2em] text-copper">
                        {padNumber(index + 1)}
                      </span>
                      {item.label}
                    </ScrollLink>
                  </motion.div>
                </li>
              ))}
            </ul>
          </nav>
          {contactEmail && (
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6, ease: EASE.out }}
              className="mt-12 text-[13px] text-muted"
            >
              Say hello
              <a href={`mailto:${contactEmail}`} className="mt-2 block text-lg text-foreground underline decoration-[var(--copper-line)] underline-offset-8">
                {contactEmail}
              </a>
            </motion.p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
