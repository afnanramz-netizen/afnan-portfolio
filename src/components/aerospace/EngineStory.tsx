"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SEQUENCES } from "@/lib/aerospace/copy";
import { instrumentSerif } from "@/lib/aerospace/fonts";
import { discardParked, park, unpark } from "@/lib/aerospace/park";
import { markEngineSettled } from "@/lib/engine-settled";
import type { DisposeReport, EngineHandle } from "@/lib/aerospace/runtime";
import type { Tier } from "@/lib/aerospace/types";
import { EngineOverlay } from "./EngineOverlay";
import styles from "./engine-story.module.css";

/** How far along the story the three screens of scrolling carry the visitor: hero pose (0) to the creation scene (4) and a little past it. */
const STORY_END = 4.3;

/**
 * Where the original's page glow sits for each story position. In the original the soft glow behind the engine is part of
 * the whole page's background, so it slides as the visitor scrolls (measured: the page was about 27.8 screens tall and the
 * story position u was reached at these scroll distances, in screens of 1080 px). The rebuild reproduces the same slide.
 */
const GLOW_SCROLL: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [0.55, 802], [1, 1458], [1.2, 1825], [1.3, 2009], [1.5, 2376], [1.7, 2743], [1.9, 3110], [2, 3294], [2.2, 3661],
  [2.35, 3937], [2.45, 4120], [2.6, 4396], [2.75, 4671], [2.9, 4946], [3, 5130], [3.2, 5497], [3.4, 5864], [3.5, 6048],
  [3.7, 6415], [3.85, 6691], [4, 6966], [4.25, 7371], [4.5, 7776], [4.75, 8181], [5, 8586],
];

/** the page glow's offset in screens for a story position (piecewise linear through the measured table) */
function glowShift(u: number): number {
  const t = GLOW_SCROLL;
  if (u <= 0) return 0;
  for (let i = 1; i < t.length; i++) {
    if (u <= t[i][0]) {
      const [u0, y0] = t[i - 1];
      const [u1, y1] = t[i];
      return (y0 + ((u - u0) / (u1 - u0)) * (y1 - y0)) / 1080;
    }
  }
  return t[t.length - 1][1] / 1080;
}

const POSTERS = [
  { src: "/images/aerospace/poster-0-opening.webp", alt: "A titanium jet engine at rest, seen from the front and a little above." },
  { src: "/images/aerospace/poster-1-engineering.webp", alt: "Close view into the engine's fan: twenty-two swept titanium blades around a spun nose cone." },
  { src: "/images/aerospace/poster-2-transformation.webp", alt: "The engine pulled apart along its axis into nine labelled modules, from spinner to exhaust." },
  { src: "/images/aerospace/poster-3-software.webp", alt: "The engine's modules turned into an engineering wire grid on a precision floor." },
  { src: "/images/aerospace/poster-4-creation.webp", alt: "A polished fan on a plinth inside a ring of connected points, with five small pattern studies behind it." },
] as const;

const beatFor = (u: number) => (u < 0.5 ? 0 : u < 1.5 ? 1 : u < 2.5 ? 2 : u < 3.5 ? 3 : 4);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export type EngineMode = "live" | "poster" | "loop";

export interface EngineStoryProps {
  /** keep the built engine while the visitor is on another page of the site (the landing screen does; the test view does not) */
  keepAlive?: boolean;
  /** force a way of showing it (for testing); normally decided from the device */
  force?: EngineMode;
  tier?: Tier;
  /** 1 plays the original's whole light-up, 0 none */
  opening?: number;
  /** hold the story at this position instead of following the scroll (test view) */
  lockU?: number | null;
  /** hand the running engine to a parent (the test view's measurements); on release, the report of what was freed */
  onEngine?: (engine: EngineHandle | null, released?: DisposeReport) => void;
  /** show the stage at a fixed height instead of three screens of scrolling (the test view's side-by-side) */
  fixedHeight?: string;
  /** draw every part once before showing the engine (default on); the test view can switch it off to measure the difference */
  warmUp?: boolean;
  /** hide every interface layer (captions, markers, rail, dock): the 3D scene alone, for plate comparisons */
  hideUi?: boolean;
  /** tell the parent why the engine fell back */
  onFallback?: (reason: string) => void;
  /** how the scene rail moves the page: the About section passes the site's smooth-scroll (Lenis); default is the browser's own */
  scrollTo?: (y: number, immediate?: boolean) => void;
  /**
   * About-section behaviour. The engine is built early (when the stage is about a screen away) but kept dark; the opening
   * plays when about a third of the stage is really on screen, and only ONCE per page visit: scrolling away and back, or
   * the engine being rebuilt, never replays it.
   */
  openOnVisible?: boolean;
  /** the level of the four scene headings: 3 under a page heading (default); the About section passes 2 because the engine comes first there */
  headingLevel?: 2 | 3;
  /** how far ahead of the screen the engine starts building (an IntersectionObserver margin); the About section starts earlier so it is ready on arrival */
  prepareMargin?: string;
  /** About-section behaviour: the stage's top and bottom edges blend into the page while it arrives and leaves (never while pinned), and the stage has no panel of its own */
  softEdges?: boolean;
}

/** True once the opening has played in this page visit (module state: it survives the component being unmounted and mounted again by a page navigation). */
let openingPlayedThisVisit = false;

/** True when the visitor asked the browser to save data: then nothing heavy loads on its own. */
function useSaveData(): boolean {
  return useSyncExternalStore(
    () => () => undefined,
    () => (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData === true,
    () => false,
  );
}

/**
 * The engine story: three screens of scrolling with a sticky stage, four scenes, and a live 3D rebuild of
 * Afnan Aerospace Titanium (plain three.js). It starts only when it is about to appear, and falls back to the approved
 * posters or the recorded loop when 3D is unavailable, motion is reduced, data saving is on, or the device cannot cope.
 *
 * NOT used anywhere on the public site yet: only the private test view mounts it.
 */
export function EngineStory({ keepAlive = false, force, tier, opening = 1, lockU = null, onEngine, onFallback, fixedHeight, hideUi, warmUp, scrollTo, openOnVisible = false, softEdges = false, headingLevel = 3, prepareMargin = "100% 0px" }: EngineStoryProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<(HTMLElement | null)[]>([]);
  const uRef = useRef(0);
  const engineRef = useRef<EngineHandle | null>(null);
  const [engine, setEngine] = useState<EngineHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [beat, setBeat] = useState(0);
  // with openOnVisible the opening waits for the stage to be on screen; a rebuilt engine (opening already played) starts revealed
  const holdOpening = openOnVisible && !openingPlayedThisVisit;
  const [opened, setOpened] = useState(!holdOpening);
  const [onScreen, setOnScreen] = useState(false);
  const openedRef = useRef(!holdOpening);
  const reduced = useReducedMotion();
  const saveData = useSaveData();
  const narrow = useMediaQuery("(max-width: 52rem)");

  const mode: EngineMode = force ?? (reduced || saveData ? "poster" : failed ? "loop" : "live");

  /** caption reveal: each scene has an entering stretch and a leaving stretch around its own position */
  const applyCaptions = useCallback((u: number) => {
    sceneRefs.current.forEach((el, i) => {
      if (!el) return;
      const s = i + 1;
      const enter = clamp01((u - (s - 0.62)) / 0.5);
      const exit = s < 4 ? clamp01((u - (s + 0.22)) / 0.34) : 0;
      el.style.setProperty("--enter", enter.toFixed(3));
      el.style.setProperty("--exit", exit.toFixed(3));
    });
    stage.current?.style.setProperty("--glow-s", glowShift(u).toFixed(3));
  }, []);

  /** story position from the scroll (or the test view's lock) */
  useEffect(() => {
    const update = () => {
      const el = scroller.current;
      if (!el) return;
      let u: number;
      if (lockU !== null) u = lockU;
      else {
        const r = el.getBoundingClientRect();
        const range = r.height - window.innerHeight;
        u = (range > 0 ? clamp01(-r.top / range) : 0) * STORY_END;
      }
      uRef.current = u;
      if (softEdges && stage.current) {
        // the stage's edges are soft only while they are on screen (arriving or leaving), and gone while it is pinned
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const t = clamp01(r.top / (0.6 * vh));
        const b = clamp01((vh - r.bottom) / (0.6 * vh));
        const st = stage.current;
        st.style.setProperty("--seam-t", t.toFixed(3));
        st.style.setProperty("--seam-b", b.toFixed(3));
        const on = t > 0.001 || b > 0.001 ? "true" : "false";
        if (st.dataset.seam !== on) st.dataset.seam = on;
        // pinned = the stage fills the whole screen: tells the site's background scene it can rest (nothing behind is visible)
        const pinned = r.top <= 0 && r.bottom >= vh;
        const root = document.documentElement;
        if (pinned) root.dataset.engineStage = "pinned";
        else if (root.dataset.engineStage) delete root.dataset.engineStage;
      }
      if (lockU === null) engineRef.current?.setStoryPosition(u);
      if (!engineRef.current) applyCaptions(u);
      setBeat((b) => (b === beatFor(u) ? b : beatFor(u)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      if (softEdges) delete document.documentElement.dataset.engineStage;
    };
  }, [applyCaptions, lockU, softEdges]);

  // a locked position (test view): hold the engine there
  useEffect(() => {
    if (lockU === null) return;
    uRef.current = lockU;
    engineRef.current?.setStoryPosition(lockU, { snap: true });
    if (!engineRef.current) applyCaptions(lockU);
  }, [lockU, applyCaptions, engine]);

  /** with a live engine the captions follow its eased story position (the same one the camera uses) */
  useEffect(() => {
    if (!engine) return;
    return engine.onFrame(() => applyCaptions(engine.motion.u));
  }, [engine, applyCaptions]);

  /** tell the rest of the page once the engine is live (or is not going to run), so the background scene can start */
  useEffect(() => {
    if (!keepAlive) return;
    if (mode !== "live") {
      markEngineSettled();
      return;
    }
    if (!engine) return;
    const check = () => {
      if (engine.app.get().phase === "live") markEngineSettled();
    };
    check();
    return engine.app.subscribe(check);
  }, [keepAlive, mode, engine]);

  /** start the engine when the stage is about to appear; stop and release everything when it goes away */
  useEffect(() => {
    const el = host.current;
    const root = stage.current;
    if (mode !== "live" || !el || !root) {
      if (el) discardParked(el);
      return;
    }
    let disposed = false;
    let started = false;
    let handle: EngineHandle | null = null;
    const controller = new AbortController();
    const settings = `${tier ?? "auto"}|${warmUp ?? "warm"}`;
    const fail = (reason: string) => {
      setFailed(reason);
      onFallback?.(reason);
    };
    const attach = (built: EngineHandle) => {
      handle = built;
      engineRef.current = built;
      built.setStoryPosition(uRef.current, { snap: true });
      setEngine(built);
      onEngine?.(built);
    };

    const boot = async () => {
      const { startEngine } = await import("@/lib/aerospace/runtime");
      if (disposed) return;
      const built = await startEngine({
        host: el,
        tier,
        opening: openOnVisible && openingPlayedThisVisit ? 0 : opening,
        holdOpening,
        warmUp,
        signal: controller.signal,
        onReady: () => setReady(true),
        onFail: fail,
      });
      if (!built) return;
      if (disposed) {
        built.dispose();
        return;
      }
      attach(built);
    };

    // coming back to this page: the engine built last time is still here, so carry on with it (no rebuild, no stall)
    const kept = keepAlive ? unpark(el, settings) : null;
    if (kept) {
      kept.resume({ onFail: fail });
      setReady(true);
      attach(kept);
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((e) => e.isIntersecting)) return;
        started = true;
        io.disconnect();
        void boot();
      },
      { rootMargin: prepareMargin },
    );
    if (!kept) io.observe(root);

    return () => {
      disposed = true;
      controller.abort();
      io.disconnect();
      engineRef.current = null;
      // a page that is only being left keeps its engine (stopped) for next time; otherwise everything is released now
      let released: DisposeReport | undefined;
      if (keepAlive && handle) park(el, handle, settings);
      else released = handle?.dispose();
      setEngine(null);
      setReady(false);
      onEngine?.(null, released);
    };
    // the engine is (re)started only when the way of showing it, or its quality, changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, tier, opening, warmUp]); // prepareMargin is read once, at start

  /** About: note when about a third of the stage is on screen (once) */
  useEffect(() => {
    const root = stage.current;
    if (!openOnVisible || !root || openedRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOnScreen(true);
          io.disconnect();
        }
      },
      { threshold: 0.33 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, [openOnVisible]);

  /** About: the stage is on screen and the engine is built: play the opening, once */
  useEffect(() => {
    if (!engine || !onScreen || openedRef.current) return;
    openedRef.current = true;
    openingPlayedThisVisit = true;
    engine.beginOpening();
    // the picture that stood in for the engine gives way as the lights come up
    setOpened(true);
  }, [engine, onScreen]);

  /**
   * About: when keyboard focus first enters the stage from above, bring the stage into its pinned place at the start of the
   * story. Otherwise the browser scrolls the page a little more for every marker, which moves the story on and hides the
   * markers that have not been reached yet (they are only offered at the start).
   */
  useEffect(() => {
    const root = stage.current;
    if (!softEdges || !root) return;
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.matches?.(":focus-visible")) return; // a mouse or touch click must never move the page
      const el = scroller.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top > 4) {
        const y = window.scrollY + top;
        if (scrollTo) scrollTo(y, true);
        else window.scrollTo({ top: y, behavior: "auto" });
      }
    };
    root.addEventListener("focusin", onFocusIn);
    return () => root.removeEventListener("focusin", onFocusIn);
  }, [softEdges, scrollTo]);

  /** jump the page to a scene (the rail) */
  const goToScene = useCallback((s: number) => {
    const el = scroller.current;
    if (!el) return;
    const range = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + (s / STORY_END) * range;
    if (scrollTo) scrollTo(top);
    else window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [scrollTo]);

  // the recorded loop plays only while it is on screen
  const loopRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = loopRef.current;
    if (!v || mode !== "loop") return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => undefined) : v.pause()), { threshold: 0.1 });
    io.observe(v);
    return () => io.disconnect();
  }, [mode]);

  const Heading = headingLevel === 2 ? "h2" : "h3";
  const shownBeat = lockU !== null ? beatFor(lockU) : beat;
  const posterHidden = mode === "live" && ready && opened;

  return (
    <section className={`${styles.story} ${softEdges ? styles.embedded : ""} ${instrumentSerif.variable}`} aria-label="From aircraft engineering to software: an interactive jet engine">
      <div className={styles.scroller} ref={scroller} style={fixedHeight ? { height: fixedHeight } : undefined}>
        <div className={styles.stage} ref={stage} style={fixedHeight ? { position: "relative", height: "100%", minHeight: 0 } : undefined}>
          <div className={styles.host} ref={host} data-cursor="drag" />

          {/* the picture shown before the engine is ready, and instead of it when it cannot run */}
          <div className={styles.poster} data-hidden={posterHidden} aria-hidden={posterHidden}>
            {mode === "loop" ? (
              <video ref={loopRef} muted loop playsInline preload="metadata" poster={POSTERS[0].src} aria-label="A silent recording of the engine story: assembled, pulled apart, turned into a wire grid, then rebuilt on a plinth.">
                <source src={narrow ? "/video/aerospace/engine-story-loop-854x480.mp4" : "/video/aerospace/engine-story-loop-1280x720.mp4"} type="video/mp4" />
              </video>
            ) : (
              // with the live engine only the opening picture is ever needed (it stands in until the engine is ready);
              // the other four are for the picture-only version, so they are not even requested here
              (mode === "live" ? POSTERS.slice(0, 1) : POSTERS).map((p, i) => {
                const show = mode === "live" ? i === 0 : i === shownBeat;
                return <Image key={p.src} src={p.src} alt={show ? p.alt : ""} fill sizes="100vw" priority={i === 0} data-on={show} />;
              })
            )}
          </div>

          {/* the four scenes: real text, always in the page */}
          <div className={styles.layer} style={hideUi ? { display: "none" } : undefined}>
            {SEQUENCES.map((s, i) => (
              <article key={s.n} ref={(el) => void (sceneRefs.current[i] = el)} className={styles.scene} data-s={i + 1}>
                <div className={styles.sceneHead}>
                  <span className={styles.rule} aria-hidden="true" />
                  <p className={`${styles.label} ${styles.sceneLabel}`}>
                    SCENE {s.n} / {s.name}
                  </p>
                </div>
                <Heading className={`${styles.display} ${styles.title}`}>
                  {s.lines.map((l, k) => (
                    <span className={styles.line} key={l}>
                      <span className={styles.lineIn} style={{ "--i": k } as React.CSSProperties}>
                        {l}
                      </span>
                    </span>
                  ))}
                </Heading>
                <p className={styles.support}>{s.support}</p>
              </article>
            ))}
          </div>

          {engine && !hideUi && <EngineOverlay engine={engine} onScene={goToScene} />}
          {failed && mode !== "live" && (
            <p className={`${styles.status} ${styles.label}`} role="status">
              The 3D engine is not available here, so a recording is shown.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
