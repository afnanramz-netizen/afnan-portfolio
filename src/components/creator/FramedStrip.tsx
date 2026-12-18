"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";

/** One screen in the strip. */
export type FramedTile = {
  src: string;
  alt: string;
  width: number;
  height: number;
  href: string;
  /** the project's name, e.g. "AUTOVÉRA" */
  project: string;
  /** what this screen shows, e.g. "3D configurator" */
  label: string;
  /** what the browser bar shows: the project's live address without https://, or "case study" */
  address: string;
  /** the project's own colour, for the glow under its screens */
  accent: string;
  /** a photo credit the picture's licence requires, if any */
  credit: string | null;
};

/** The screen tilts toward the pointer (a few degrees) and a glass shine follows it; both settle back when it leaves. */
function tilt(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
  el.style.setProperty("--sx", `${((x + 0.5) * 100).toFixed(1)}%`);
}
function untilt(event: PointerEvent<HTMLAnchorElement>) {
  const el = event.currentTarget;
  el.style.setProperty("--rx", "0deg");
  el.style.setProperty("--ry", "0deg");
}

/**
 * The project pictures as framed screens in one calm strip (option "1 + 2", PREVIEW): every picture is shown whole,
 * at its own shape, inside a dark browser window whose bar carries the project's address; a soft glow in the
 * project's colour sits under each; a label names the project and the screen. The strip slides left as the page is
 * scrolled down (more slowly than the old rows) and repeats seamlessly. On a mouse, the screen under the pointer
 * tilts toward it with a glass shine. Every screen opens its case study.
 */
export function FramedStrip({ tiles }: { tiles: FramedTile[] }) {
  const section = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const place = () => {
      const el = row.current;
      if (!el || !section.current) return;
      const copy = el.scrollWidth / 3;                      // the row holds its screens three times over
      const top = section.current.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(0, (window.scrollY - top + window.innerHeight) * 0.22);
      el.style.transform = `translateX(${-(copy * 0.5 + (travel % copy))}px)`;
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
    <section ref={section} aria-label="Project screens" className="strip">
      <div ref={row} className="strip__row">
        {[0, 1, 2].flatMap((copy) =>
          tiles.map((tile, i) => (
            <Link
              key={`${copy}-${i}`}
              href={tile.href}
              transitionTypes={["nav-forward"]}
              tabIndex={copy === 1 ? undefined : -1}
              aria-hidden={copy === 1 ? undefined : true}
              aria-label={copy === 1 ? `${tile.project}: ${tile.label}. Open the case study.` : undefined}
              className="strip__tile"
              style={{ "--glow": tile.accent } as CSSProperties}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <div className="strip__frame">
                <div className="strip__bar" aria-hidden="true">
                  <span className="strip__dots"><i /><i /><i /></span>
                  <span className="strip__address">{tile.address}</span>
                </div>
                <div className="strip__screen" style={{ aspectRatio: `${tile.width} / ${tile.height}` }}>
                  <Image src={tile.src} alt={copy === 1 ? tile.alt : ""} fill sizes="(min-width: 1024px) 540px, 78vw" loading="lazy" />
                  <span className="strip__shine" aria-hidden="true" />
                </div>
              </div>
              <div className="strip__caption">
                <span className="strip__name">{tile.project}</span>
                <span className="strip__label">{tile.label}</span>
              </div>
              {tile.credit && <span className="strip__credit">{tile.credit}</span>}
            </Link>
          )),
        )}
      </div>
    </section>
  );
}
