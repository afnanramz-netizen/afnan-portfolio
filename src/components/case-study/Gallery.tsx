"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { RevealMask } from "@/components/motion/RevealMask";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types";

export type GalleryShot = { image: ImageAsset; caption: string };

/**
 * An interactive gallery: one large picture with its caption, arrows, a
 * strip of thumbnails, and a full-screen view. It works with a mouse, with
 * touch and with the keyboard (arrow keys move, Enter opens the full-screen
 * view, Escape closes it).
 */
export function Gallery({ shots, label = "Project gallery" }: { shots: GalleryShot[]; label?: string }) {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const drag = useRef({ down: false, startX: 0, startScroll: 0, moved: false });
  const [overflowing, setOverflowing] = useState(false);
  const total = shots.length;

  const go = useCallback((step: number) => setIndex((current) => (current + step + total) % total), [total]);

  // The full-screen view is a real <dialog>: focus stays inside it and Escape closes it.
  // It is always closed again when this page is hidden or left, so it can never
  // be left behind, covering the next page.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [open]);

  // the strip can be dragged with a mouse, but only when it is wider than the screen
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const observer = new ResizeObserver(() => setOverflowing(strip.scrollWidth > strip.clientWidth + 1));
    observer.observe(strip);
    return () => observer.disconnect();
  }, [total]);

  function onStripDown(event: ReactPointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse" || !stripRef.current) return;
    drag.current = { down: true, startX: event.clientX, startScroll: stripRef.current.scrollLeft, moved: false };
  }
  function onStripMove(event: ReactPointerEvent<HTMLUListElement>) {
    const state = drag.current;
    if (!state.down || !stripRef.current) return;
    const dx = event.clientX - state.startX;
    if (Math.abs(dx) > 4) state.moved = true;
    stripRef.current.scrollLeft = state.startScroll - dx;
  }
  function onStripUp() {
    drag.current.down = false;
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  }

  const shot = shots[index];

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} onKeyDown={onKeyDown}>
      <figure>
        <RevealMask className="rounded-[1.5rem]">
        <div className="skeleton relative aspect-[16/10] overflow-hidden rounded-[1.5rem] border border-line">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={index}
              initial={reducedMotion ? false : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={shot.image.src}
                alt={shot.image.alt}
                width={shot.image.width}
                height={shot.image.height}
                sizes="(min-width: 1280px) 1100px, 92vw"
                priority={index === 0}
                className="size-full object-cover"
              />
            </motion.div>
          </AnimatePresence>

          {/* one big invisible button: open the full-screen view */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Open picture ${index + 1} of ${total} full screen`}
            data-cursor="label"
            data-cursor-label="OPEN"
            className="absolute inset-0 z-[1] cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-6px]"
          />

          {total > 1 && (
            <>
              <ArrowButton direction="previous" onClick={() => go(-1)} className="left-3 md:left-5" />
              <ArrowButton direction="next" onClick={() => go(1)} className="right-3 md:right-5" />
            </>
          )}
        </div>
        </RevealMask>
        <figcaption className="mt-4 flex items-start justify-between gap-6 text-[14px] leading-relaxed text-secondary">
          <span aria-live="polite">{shot.caption}</span>
          <span className="shrink-0 font-semibold tabular-nums text-muted">
            {index + 1} / {total}
          </span>
        </figcaption>
      </figure>

      {total > 1 && (
        <ul
          ref={stripRef}
          onPointerDown={onStripDown}
          onPointerMove={onStripMove}
          onPointerUp={onStripUp}
          onPointerLeave={onStripUp}
          onClickCapture={(event) => {
            // a drag must not count as a click on the picture under the pointer
            if (drag.current.moved) {
              event.preventDefault();
              event.stopPropagation();
              drag.current.moved = false;
            }
          }}
          {...(overflowing ? { "data-cursor": "drag" } : {})}
          className="mt-6 flex gap-3 overflow-x-auto pb-2"
          aria-label="Choose a picture"
        >
          {shots.map((item, i) => (
            <li key={item.image.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show picture ${i + 1}: ${item.caption}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "relative block aspect-[16/10] w-24 overflow-hidden rounded-xl border transition-[border-color,opacity,transform] duration-300 sm:w-32",
                  i === index ? "border-[var(--cs-accent)] opacity-100" : "border-line opacity-55 hover:opacity-100",
                )}
              >
                <Image src={item.image.src} alt="" width={320} height={200} sizes="128px" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* full-screen view */}
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
        aria-label={`${label}, full screen`}
        className="m-auto w-[min(96vw,1500px)] max-w-none rounded-[1.5rem] border border-line bg-[#06060a] p-0 text-foreground backdrop:bg-black/85 backdrop:backdrop-blur-sm"
      >
        {/* arrow keys here reach the group's own key handler, because the dialog sits inside it */}
        <div className="relative">
          <Image
            src={shot.image.src}
            alt={shot.image.alt}
            width={shot.image.width}
            height={shot.image.height}
            sizes="96vw"
            className="max-h-[80vh] w-full rounded-t-[1.5rem] object-contain"
          />
          <div className="flex items-start justify-between gap-6 p-5 text-[14px] leading-relaxed text-secondary">
            <p>{shot.caption}</p>
            <p className="shrink-0 font-semibold tabular-nums text-muted">
              {index + 1} / {total}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="glass absolute right-4 top-4 inline-flex h-11 items-center rounded-full px-5 text-[11px] font-bold uppercase tracking-[0.18em]"
          >
            Close
          </button>
          {total > 1 && (
            <>
              <ArrowButton direction="previous" onClick={() => go(-1)} className="left-4 top-[40%]" />
              <ArrowButton direction="next" onClick={() => go(1)} className="right-4 top-[40%]" />
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}

function ArrowButton({
  direction,
  onClick,
  className,
}: {
  direction: "previous" | "next";
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "next" ? "Next picture" : "Previous picture"}
      className={cn(
        "glass absolute top-1/2 z-[2] grid size-11 -translate-y-1/2 place-items-center rounded-full transition-[background-color,transform] duration-300 hover:bg-white/[0.12] md:size-12",
        className,
      )}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {direction === "next" ? <path d="M6 3l5 5-5 5" /> : <path d="M10 3L5 8l5 5" />}
      </svg>
    </button>
  );
}

/**
 * Shown while a project has no screenshots I can share. It says so in words
 * instead of pretending: three empty frames and a sentence.
 */
export function GalleryPlaceholder({ text }: { text: string }) {
  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <li
            key={i}
            className="grid aspect-[16/10] place-items-center rounded-[1.25rem] border border-dashed border-white/20 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-[0.2em] text-muted"
          >
            Screenshot not captured yet
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-secondary">{text}</p>
    </div>
  );
}
