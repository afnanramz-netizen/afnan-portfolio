"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { PhotoCredit } from "@/components/case-study/PhotoCredit";
import type { ImageAsset } from "@/types";

export type PhoneScreen = { image: ImageAsset; title: string; text: string };

/**
 * Tall phone screens in a grid, each with its caption and photo credits. A screen opens large in a real <dialog>:
 * arrow keys move between screens, Escape or the backdrop closes it.
 */
export function ScreenGallery({ screens, label }: { screens: PhoneScreen[]; label: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = index !== null;
  const shot = screens[index ?? 0];
  const go = (step: number) => setIndex((current) => ((current ?? 0) + step + screens.length) % screens.length);

  // Closed again whenever this page is hidden or left, so it can never be left covering the next page.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 lg:grid-cols-5 lg:gap-x-6" aria-label={label}>
        {screens.map((item, i) => (
          <li key={item.image.src}>
            <figure>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Open the ${item.title} screen large`}
                aria-haspopup="dialog"
                data-cursor="label"
                data-cursor-label="OPEN"
                className="skeleton relative block aspect-[390/844] w-full cursor-zoom-in overflow-hidden rounded-[1.75rem] border border-line-strong shadow-[0_40px_70px_-45px_var(--shadow-deep)] transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-[var(--cs-accent)] motion-reduce:hover:translate-y-0"
              >
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  sizes="(min-width: 1024px) 20vw, 46vw"
                  className="size-full object-cover"
                />
              </button>
              <figcaption className="mt-4">
                <p className="text-[14px] font-semibold text-foreground">{item.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-secondary">{item.text}</p>
                <PhotoCredit credits={item.image.credits} className="mt-3" />
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setIndex(null)}
        onKeyDown={onKeyDown}
        onClick={(event) => {
          if (event.target === event.currentTarget) setIndex(null);
        }}
        aria-label={`${label}, large view`}
        className="m-auto max-h-[94vh] w-[min(94vw,30rem)] overflow-y-auto rounded-card border border-line bg-background p-0 text-foreground backdrop:bg-black/85 backdrop:backdrop-blur-sm"
      >
        {shot && (
          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p aria-live="polite" className="text-[12px] font-semibold uppercase tracking-label text-secondary">
                {shot.title} · {(index ?? 0) + 1} / {screens.length}
              </p>
              <button
                type="button"
                onClick={() => setIndex(null)}
                className="glass inline-flex h-11 items-center rounded-full px-5 text-[12px] font-semibold uppercase tracking-label"
              >
                Close
              </button>
            </div>
            <Image
              src={shot.image.src}
              alt={shot.image.alt}
              width={shot.image.width}
              height={shot.image.height}
              sizes="(min-width: 640px) 28rem, 90vw"
              className="mx-auto mt-4 h-auto max-h-[62vh] w-auto rounded-[1.75rem] border border-line-strong"
            />
            <div className="mt-4 flex items-center justify-between gap-3">
              <button type="button" onClick={() => go(-1)} className="glass inline-flex h-11 items-center rounded-full px-5 text-[12px] font-semibold uppercase tracking-label">
                Previous
              </button>
              <button type="button" onClick={() => go(1)} className="glass inline-flex h-11 items-center rounded-full px-5 text-[12px] font-semibold uppercase tracking-label">
                Next
              </button>
            </div>
            <p className="mt-4 text-[14px] leading-relaxed text-secondary">{shot.text}</p>
            <PhotoCredit credits={shot.image.credits} className="mt-3" />
          </div>
        )}
      </dialog>
    </>
  );
}
