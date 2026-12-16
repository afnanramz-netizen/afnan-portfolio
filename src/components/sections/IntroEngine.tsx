"use client";

import Image from "next/image";
import { useCallback, useEffect, type ComponentType, useState } from "react";
import type { EngineStoryProps } from "@/components/aerospace/EngineStory";
import { ScrollHint } from "@/components/motion/ScrollHint";
import type { EngineHandle } from "@/lib/aerospace/runtime";
import { scrollToPosition } from "@/lib/smooth-scroll";
import { SECTION_IDS } from "@/lib/constants";
import { PALETTE } from "@/lib/design/palette";

type EngineStoryComponent = ComponentType<EngineStoryProps>;

/**
 * The landing screen of the site: the interactive jet-engine story, three screens of scrolling with a stage that stays
 * pinned while the engine separates, turns into a wire model and is rebuilt (Stage 6.4). The Hero ("Hi, I'm AFNAN")
 * follows it. Nothing is above it but the navigation bar.
 *
 * It is the first thing on the page, so it starts at once:
 *   - the block has its full height from the first paint (four screens: three of travel plus the stage) and shows the
 *     engine's opening picture on a pinned stage, so the first screen is never empty and nothing moves later;
 *   - as soon as the page is interactive the engine's code is fetched and the engine is built behind that picture; the
 *     opening plays the moment it is ready (it is already on screen, so it does not wait for anything).
 * Visitors on data saver or reduced motion get pictures, never the 3D scene; a very slow connection gets the pictures
 * too. With JavaScript off the block collapses and the page starts with the Hero as it always did.
 */
export function IntroEngine() {
  const [Story, setStory] = useState<EngineStoryComponent | null>(null);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const connection = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection;
    const verySlow = /(^|-)2g$/.test(connection?.effectiveType ?? "");
    void import("@/components/aerospace/EngineStory").then((module) => {
      if (cancelled) return;
      setSlow(verySlow);
      setStory(() => module.EngineStory);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // TEST HANDLE: the test scripts read the engine's numbers through it. Only a build made with NEXT_PUBLIC_AERO_TEST=1
  // has it; a normal (public) build does not expose anything.
  const expose = useCallback((engine: EngineHandle | null) => {
    if (process.env.NEXT_PUBLIC_AERO_TEST === "1") (window as unknown as { __aero?: EngineHandle | null }).__aero = engine;
  }, []);

  return (
    <div id={SECTION_IDS.home} data-intro-engine className="relative" style={{ minHeight: "calc(100svh * 4)" }}>
      <noscript>
        <style>{"[data-intro-engine]{display:none}"}</style>
      </noscript>
      {Story ? (
        <Story
          keepAlive
          openOnVisible
          softEdges
          headingLevel={2}
          scrollTo={scrollToPosition}
          onEngine={expose}
          force={slow ? "poster" : undefined}
        />
      ) : (
        // the engine's opening picture on a pinned stage, until the engine's own stage takes its place
        <div aria-hidden="true" style={{ position: "sticky", top: 0, height: "100svh", minHeight: 520, overflow: "hidden", background: PALETTE.obsidian }}>
          <Image src="/images/aerospace/poster-0-opening.webp" alt="" fill sizes="100vw" priority style={{ objectFit: "cover" }} />
        </div>
      )}
      {/* the site's own "Scroll" cue, pinned on the first screen; it fades as soon as the visitor scrolls */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        <div className="sticky top-0 h-svh">
          <ScrollHint />
        </div>
      </div>
    </div>
  );
}
