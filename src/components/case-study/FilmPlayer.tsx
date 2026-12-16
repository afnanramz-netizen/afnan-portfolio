"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { FilmVideo } from "@/types/case-study";

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * A project's film (ORBIT and LUMI). Nothing of the video is downloaded until the visitor presses
 * play (the picture you see is a still), and it plays with the browser's own
 * controls, which work with keyboard and screen readers. The chapter buttons
 * jump to each scene.
 */
export function FilmPlayer({ video, name }: { video: FilmVideo; name: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(false);

  function play(seconds = 0) {
    const element = ref.current;
    if (!element) return;
    setStarted(true);
    const start = () => {
      element.currentTime = seconds;
      void element.play().catch(() => undefined);
    };
    if (element.readyState >= 1) {
      start();
    } else {
      element.addEventListener("loadedmetadata", start, { once: true });
      element.preload = "auto";
      element.load();
    }
  }

  return (
    <div>
      <div className="skeleton relative aspect-video overflow-hidden rounded-card border border-line shadow-[0_60px_120px_-50px_var(--shadow-deep)]">
        <video
          ref={ref}
          controls={started}
          playsInline
          preload="none"
          poster={video.poster.src}
          onError={() => setError(true)}
          className="size-full bg-black object-cover"
          aria-label={`The ${name} film`}
        >
          <source src={video.src} type="video/mp4" />
        </video>

        {!started && (
          <button
            type="button"
            onClick={() => play(0)}
            aria-label={`Play the film: ${name}`}
            data-cursor="label"
            data-cursor-label="PLAY"
            className="group absolute inset-0 grid place-items-center focus-visible:outline-2 focus-visible:outline-offset-[-6px]"
          >
            <Image
              src={video.poster.src}
              alt={video.poster.alt}
              fill
              sizes="(min-width: 1600px) 1500px, 92vw"
              className="object-cover"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <span className="glass relative inline-flex h-20 items-center gap-4 rounded-full pl-7 pr-9 text-[13px] font-semibold uppercase tracking-label transition-transform duration-300 group-hover:scale-105">
              <span className="grid size-10 place-items-center rounded-full bg-brand text-ink">
                <svg viewBox="0 0 16 16" className="ml-0.5 size-4" fill="currentColor" aria-hidden="true">
                  <path d="M4 2.5v11l9-5.5z" />
                </svg>
              </span>
              Play the film
            </span>
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-[14px] text-secondary">
          The film could not load here.{" "}
          {video.watchUrl && (
            <>
              <a href={video.watchUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                Watch it on the {name} page
              </a>
              .
            </>
          )}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <ul className="flex flex-wrap gap-2" aria-label="Jump to a scene">
          {video.chapters.map((chapter) => (
            <li key={chapter.seconds}>
              <button
                type="button"
                onClick={() => play(chapter.seconds)}
                className={cn(
                  "glass inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-[12px] font-semibold text-secondary transition-colors hover:text-foreground",
                )}
              >
                <span className="tabular-nums text-muted">{clock(chapter.seconds)}</span>
                {chapter.label}
              </button>
            </li>
          ))}
        </ul>
        <p className="max-w-sm text-[13px] leading-relaxed text-muted md:text-right">
          {video.specs}
          {video.watchUrl && (
            <>
              {" "}
              <a href={video.watchUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-secondary">
                Open the {name} page
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
