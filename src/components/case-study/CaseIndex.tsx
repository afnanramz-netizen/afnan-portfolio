"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type CaseIndexItem = { id: string; label: string };

/**
 * Two small guides for a long page: a thin progress line along the top, and
 * (on wide screens) a column of dots on the right, one per section, with the
 * current one lit. Each dot is a real link to its section.
 */
export function CaseIndex({ items }: { items: CaseIndexItem[] }) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length === 0) return;
        // the section closest to the top of the screen wins
        visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -55% 0px" },
    );
    for (const item of items) {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress, background: "var(--cs-accent)" }}
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left"
      />
      <nav aria-label="Sections of this case study" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 2xl:block">
        <ul className="flex flex-col items-end gap-1">
          {items.map((item) => {
            const isActive = item.id === active;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className="group flex items-center gap-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]"
                >
                  <span
                    className={cn(
                      "transition-[opacity,transform] duration-300",
                      isActive ? "translate-x-0 text-foreground opacity-100" : "translate-x-1 text-secondary opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
                    )}
                  >
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn("block rounded-full transition-[transform,background-color] duration-500", isActive ? "size-2.5 bg-[var(--cs-accent)]" : "size-2.5 scale-[0.6] bg-white/30 group-hover:bg-white/70")}
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
