"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

/** One picture in the moving rows. */
export type MarqueeTile = { src: string; alt: string; href: string; credit: string | null };

/** One row: its pictures three times over, so the row never runs out while it slides. */
function Row({ tiles, rowRef, className }: { tiles: MarqueeTile[]; rowRef: React.RefObject<HTMLDivElement | null>; className: string }) {
  return (
    <div ref={rowRef} className={`flex gap-3 ${className}`} style={{ willChange: "transform" }}>
      {[0, 1, 2].flatMap((copy) =>
        tiles.map((tile, i) => (
          <Link
            key={`${copy}-${i}`}
            href={tile.href}
            transitionTypes={["nav-forward"]}
            tabIndex={copy === 0 ? undefined : -1}
            aria-hidden={copy === 0 ? undefined : true}
            className="relative block h-[270px] w-[420px] shrink-0 overflow-hidden rounded-2xl"
          >
            <Image src={tile.src} alt={copy === 0 ? tile.alt : ""} width={420} height={270} sizes="420px" loading="lazy" className="h-[270px] w-[420px] rounded-2xl object-cover" />
            {tile.credit && <span className="absolute bottom-2 left-3 text-[11px] font-light text-white/80 [text-shadow:0_1px_4px_rgb(0_0_0/0.9)]">{tile.credit}</span>}
          </Link>
        )),
      )}
    </div>
  );
}

/**
 * Two rows of project pictures that slide sideways as the page is scrolled: the first to the right, the second to
 * the left. They move only with the scroll, never on their own.
 */
export function CreatorMarquee({ rows }: { rows: [MarqueeTile[], MarqueeTile[]] }) {
  const section = useRef<HTMLElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const place = () => {
      const top = section.current ? section.current.getBoundingClientRect().top + window.scrollY : 0;
      const offset = (window.scrollY - top + window.innerHeight) * 0.3;
      if (first.current) first.current.style.transform = `translateX(${offset - 200}px)`;
      if (second.current) second.current.style.transform = `translateX(${-(offset - 200)}px)`;
    };
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, []);
  return (
    <section ref={section} aria-label="Project pictures" className="overflow-hidden bg-[#0C0C0C] pb-10 pt-24 sm:pt-32 md:pt-40">
      <div className="flex flex-col gap-3">
        {/* The first row hangs from the right edge and reaches far to the left, so sliding right never shows its end.
            Each row also starts one picture beyond its edge, because the slide begins 200 px the other way. */}
        <div className="flex justify-end">
          <Row tiles={rows[0]} rowRef={first} className="-mr-[432px]" />
        </div>
        <Row tiles={rows[1]} rowRef={second} className="-ml-[432px]" />
      </div>
    </section>
  );
}
