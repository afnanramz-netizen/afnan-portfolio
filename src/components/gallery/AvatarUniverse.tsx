"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { useLowPower } from "@/hooks/useLowPower";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { UniverseHandle, UniverseView } from "@/lib/gallery/universe";
import { projectPath } from "@/lib/projects";
import { cn, padNumber } from "@/lib/utils";
import styles from "./universe.module.css";

/** One screen as the scene shows it. Everything here comes from the site's own project data. */
export type UniverseItem = {
  slug: string;
  /** the project's name */
  project: string;
  category: string;
  /** "Live", "In development" or "Concept" */
  status: string | null;
  description: string;
  /** what this picture shows, in a word or two */
  label: string;
  /** one of the project's own screenshots */
  picture: { src: string; alt: string; width: number; height: number };
  /** the credit line the picture's licence asks for, if any */
  credit: string | null;
};
type Still = { src: string; alt: string; width: number; height: number };

/**
 * The jet-engine landing must never be disturbed. Like the avatar in the Hero, the scene fetches nothing, builds
 * nothing and draws nothing while any part of the engine landing is on screen. On a page without the engine this
 * is simply true. Nothing is read from the engine's own code and nothing in it is changed.
 */
const findEngine = () => document.querySelector("[data-intro-engine]");
function engineIsClear() {
  const box = findEngine()?.getBoundingClientRect();
  if (!box || box.height === 0) return true;
  return box.bottom <= 1 || box.top >= window.innerHeight - 1;
}
function watchEngine(onChange: () => void) {
  const engine = findEngine();
  if (!engine) return () => {};
  const watcher = new IntersectionObserver(onChange, { rootMargin: "-1px 0px" });
  watcher.observe(engine);
  window.addEventListener("resize", onChange);
  return () => {
    watcher.disconnect();
    window.removeEventListener("resize", onChange);
  };
}

/** The scene needs a reasonably wide, landscape window: twelve screens round the avatar do not fit an upright phone. */
const ROOM_FOR_SPACE = "(min-width: 900px) and (min-aspect-ratio: 5/4)";
/** The picture a screen shows: the site's own optimised copy. A phone screenshot is narrow, so it needs fewer pixels across. */
const screenPicture = (item: UniverseItem) => `/_next/image?url=${encodeURIComponent(item.picture.src)}&w=${item.picture.height > item.picture.width ? 640 : 828}&q=75`;

/**
 * Where the camera stands. The visitor's view is "front". The others exist so the scene can be looked at from
 * the side, from behind and from above (a private preview can ask for them with ?view=left and so on).
 */
const VIEWS: Record<string, UniverseView> = {
  front: { turn: 0, lift: 4, back: 1 },
  left: { turn: -76, lift: 9, back: 1.3 },
  right: { turn: 76, lift: 9, back: 1.3 },
  rear: { turn: 180, lift: 11, back: 1.35 },
  full: { turn: 24, lift: 15, back: 1.72 },
};
const noop = () => () => undefined;
const readView = () => new URLSearchParams(window.location.search).get("view");

/**
 * AvatarUniverse: the avatar inside a 3D space, with twelve separate screens floating round him (Stage 08, revised).
 *
 * The scene itself is drawn by lib/gallery/universe.ts. This part puts it on the page and makes it usable:
 *   - mouse: moving the pointer swings the camera a few degrees, which shows the depth; the screen under the
 *     pointer comes into focus (brighter, a little closer, the others dimmer); a click opens its case study;
 *   - keyboard: the twelve screens are twelve real links. Tab moves through them, the scene draws a copper frame
 *     round the one in focus, Enter opens it, Escape lets them rest;
 *   - touch: the first tap brings a screen into focus, a second tap or the caption's button opens it;
 *   - screen readers: the links and their descriptions are read; the 3D picture is hidden from them.
 * A caption along the bottom says what the screen in focus is.
 *
 * Where the scene cannot be shown (no 3D in the browser, a modest device, a small or upright window, a scene
 * that draws too slowly) the same twelve links are shown as a grid of framed pictures, with `children` (the
 * avatar) above them. With "reduce motion" the scene is drawn, but nothing drifts, swings or eases.
 */
export function AvatarUniverse({
  items,
  modelUrl,
  dracoPath,
  still,
  viewSwitch = false,
  children,
}: {
  items: UniverseItem[];
  modelUrl: string;
  dracoPath: string | null;
  /** the avatar's still picture, shown until the scene has drawn */
  still: Still;
  /** let ?view=front|left|right|rear|full choose where the camera stands (private preview only) */
  viewSwitch?: boolean;
  /** shown above the flat grid: the avatar */
  children?: ReactNode;
}) {
  const hydrated = useHydrated();
  const reducedMotion = useReducedMotion();
  const lowPower = useLowPower();
  const roomy = useMediaQuery(ROOM_FOR_SPACE);
  const clear = useSyncExternalStore(watchEngine, engineIsClear, () => false);
  const asked = useSyncExternalStore(noop, readView, () => null);
  const view = (viewSwitch && asked && VIEWS[asked]) || VIEWS.front;
  const [gone, setGone] = useState(false); // the scene gave up: no 3D here, something failed to load, or it drew too slowly
  const [built, setBuilt] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [byKeyboard, setByKeyboard] = useState(false); // the screen in focus was reached with the keyboard
  const [over, setOver] = useState(false); // the pointer is on a screen
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const stageRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<UniverseHandle | null>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const cells = useRef<(HTMLLIElement | null)[]>([]); // the twelve list items: each is kept lying over its screen
  const touch = useRef(false); // was the last press a finger or a pen?
  const before = useRef<number | null>(null); // which screen was in focus when that press began
  const quiet = useRef(false); // true while Escape puts focus back: that must not bring a screen into focus again

  const space = hydrated && roomy && !lowPower && !gone;

  // is the scene near the window (build it) or in it (let it draw)?
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const nearby = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "50% 0px" });
    const seen = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    nearby.observe(stage);
    seen.observe(stage);
    return () => {
      nearby.disconnect();
      seen.disconnect();
    };
  }, []);

  // Build the scene once: when it may be shown, the engine is off the screen and the stage is near.
  // Take it down only when it may no longer be shown, or the stage leaves the page.
  const wanted = space && clear && near;
  const building = useRef(false);
  const round = useRef(0); // goes up when the scene is taken down, so a load that finishes late knows it is stale
  const startTimer = useRef(0);
  useEffect(() => {
    if (!space) return;
    return () => {
      round.current += 1;
      building.current = false;
      window.clearTimeout(startTimer.current);
      handleRef.current?.dispose();
      handleRef.current = null;
      setBuilt(false);
    };
  }, [space]);
  useEffect(() => {
    const host = hostRef.current;
    if (!wanted || building.current || !host) return;
    building.current = true;
    const mine = round.current;
    const page = getComputedStyle(document.documentElement);
    const read = (name: string) => page.getPropertyValue(name).trim();
    const colors = { obsidian: read("--lx-obsidian"), garnet: read("--lx-garnet"), garnetLit: read("--lx-garnet-lit") || read("--lx-garnet"), ashRose: read("--lx-ash-rose"), copper: read("--lx-copper") };
    // Started one tick later: the framework may set a page up, take it down and set it up again in one go,
    // and a start that is taken down at once should never begin downloading.
    startTimer.current = window.setTimeout(() => {
      if (mine !== round.current) return;
      void import("@/lib/gallery/universe")
        .then(({ startUniverse }) =>
          startUniverse(host, colors, {
            modelUrl,
            dracoPath,
            screens: items.map((item) => ({ picture: screenPicture(item), tall: item.picture.height > item.picture.width })),
            still: reducedMotion,
            view,
            // Each link is kept lying over its own screen, picture by picture, so a screen reader that explores by
            // touch finds it there. Written straight to the page: twelve small moves a picture need no re-render.
            onPlaces: (boxes) => {
              boxes.forEach((box, i) => {
                const cell = cells.current[i];
                if (!cell) return;
                cell.style.transform = `translate(${box.left.toFixed(1)}px, ${box.top.toFixed(1)}px)`;
                cell.style.width = `${box.width.toFixed(1)}px`;
                cell.style.height = `${box.height.toFixed(1)}px`;
              });
            },
            onStruggle: () => {
              if (mine === round.current) setGone(true);
            },
          }),
        )
        .then((handle) => {
          if (mine !== round.current) {
            handle?.dispose(); // the scene was taken down while it was loading
            return;
          }
          if (!handle) {
            setGone(true);
            return;
          }
          handleRef.current = handle;
          setBuilt(true);
        })
        .catch(() => {
          if (mine === round.current) setGone(true);
        });
    }, 0);
    // The scene is built once; what it is built from does not change while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);

  // it may draw only while the engine is off the screen and the stage is on it
  useEffect(() => {
    handleRef.current?.setRunning(clear && inView);
  }, [clear, inView, built]);
  useEffect(() => {
    handleRef.current?.setActive(active, byKeyboard);
  }, [active, byKeyboard, built]);
  useEffect(() => {
    handleRef.current?.setView(view);
  }, [view, built]);

  // Escape lets every screen rest, and keeps the keyboard's place
  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && focused.closest("[aria-live]")) {
        quiet.current = true;
        links.current[active]?.focus();
        quiet.current = false;
      }
      setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  /** Which screen is under this pointer? */
  const under = (event: ReactPointerEvent | React.MouseEvent) => {
    const host = hostRef.current;
    const handle = handleRef.current;
    if (!host || !handle) return null;
    const box = host.getBoundingClientRect();
    return handle.pick(event.clientX - box.left, event.clientY - box.top);
  };

  const shown = active === null ? null : items[active];

  return (
    <section
      ref={stageRef}
      aria-labelledby="universe-title"
      data-universe={space ? "space" : "flat"}
      data-ready={space && built ? "true" : "false"}
      data-over={over ? "true" : "false"}
      data-active={active ?? ""}
      className={cn(styles.stage, space ? styles.space : styles.flat, !hydrated && styles.waiting)}
      onBlur={(event) => {
        if (!stageRef.current?.contains(event.relatedTarget)) {
          setActive(null);
          setByKeyboard(false);
        }
      }}
    >
      <h2 id="universe-title" className="sr-only">
        Selected projects
      </h2>

      {space && (
        <div
          ref={hostRef}
          aria-hidden="true"
          className={styles.canvas}
          onPointerMove={(event) => {
            handleRef.current?.setPointer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
            if (event.pointerType !== "mouse") return;
            const index = under(event);
            setOver(index !== null);
            if (index !== null) {
              setByKeyboard(false);
              setActive(index);
            } else if (!stageRef.current?.contains(document.activeElement)) setActive(null);
          }}
          onPointerLeave={(event) => {
            handleRef.current?.setPointer(0, 0);
            setOver(false);
            if (event.pointerType === "mouse" && !stageRef.current?.contains(document.activeElement)) setActive(null);
          }}
          onPointerDown={(event) => {
            touch.current = event.pointerType !== "mouse";
            before.current = active;
          }}
          onClick={(event) => {
            const index = under(event);
            if (index === null) {
              setActive(null); // a press on the empty space lets every screen rest
              return;
            }
            // a finger first brings the screen into focus; a second tap, or the caption's button, opens the case study
            if (touch.current && before.current !== index) {
              setByKeyboard(false);
              setActive(index);
              return;
            }
            links.current[index]?.click();
          }}
        />
      )}

      {/* until the scene has drawn its first picture: the avatar's still picture, where he will stand */}
      {space && (
        <div aria-hidden="true" className={styles.poster}>
          <Image src={still.src} alt="" width={still.width} height={still.height} sizes="(min-width: 900px) 30vw, 60vw" priority />
        </div>
      )}

      {/* the avatar above the flat grid */}
      {!space && children && <div className={styles.host}>{children}</div>}

      <ol className={styles.list}>
        {items.map((item, i) => (
          <li
            key={`${item.slug}-${item.picture.src}`}
            ref={(element) => {
              cells.current[i] = element;
            }}
            className={styles.item}
          >
            <Link
              ref={(element) => {
                links.current[i] = element;
              }}
              href={projectPath(item.slug)}
              transitionTypes={["nav-forward"]}
              aria-describedby={`universe-about-${i}`}
              className={styles.screen}
              onFocus={() => {
                if (quiet.current) return;
                setByKeyboard(true);
                setActive(i);
              }}
            >
              {!space && hydrated && (
                <span className={styles.frame}>
                  <Image src={item.picture.src} alt={item.picture.alt} width={item.picture.width} height={item.picture.height} sizes="(min-width: 1100px) 22vw, (min-width: 640px) 46vw, 92vw" className={styles.picture} />
                </span>
              )}
              <span className={styles.plate}>
                <span className={styles.name}>
                  <span aria-hidden="true" className={styles.number}>
                    {padNumber(i + 1)}
                  </span>
                  {item.project}
                </span>
                <span className={styles.category}>{item.label}</span>
              </span>
            </Link>
            <p id={`universe-about-${i}`} className="sr-only">
              {item.picture.alt}. {item.category}. {item.description}
            </p>
            {!space && item.credit && <p className={styles.credit}>{item.credit}</p>}
          </li>
        ))}
      </ol>

      {/* the caption: what the screen in focus is. Announced politely to screen readers. */}
      {space && (
        <div className={styles.caption} aria-live="polite">
          {shown && active !== null ? (
            <>
              <div key={`a-${active}`}>
                <p className={styles.count}>
                  <span className={styles.number}>{padNumber(active + 1)}</span>
                  <span aria-hidden="true"> / {padNumber(items.length)}</span>
                  {shown.status && <span className={styles.status}>{shown.status}</span>}
                </p>
                <p className={styles.title}>{shown.project}</p>
              </div>
              <div key={`b-${active}`}>
                <p className={styles.kind}>
                  {shown.label} · {shown.category}
                </p>
                <p className={styles.about}>{shown.description}</p>
                {shown.credit && <p className={styles.credit}>{shown.credit}</p>}
              </div>
              <Link key={`c-${active}`} href={projectPath(shown.slug)} transitionTypes={["nav-forward"]} className={cn("lx-btn lx-btn-primary", styles.open)} aria-label={`View case study: ${shown.project}`}>
                View case study
                <span aria-hidden="true">→</span>
              </Link>
            </>
          ) : (
            <>
              <div>
                <p className={styles.count}>
                  <span className={styles.number}>{padNumber(items.length)}</span> screens
                </p>
                <p className={styles.title}>Selected work</p>
              </div>
              <p className={styles.hint}>Move the pointer to look round. Point at a screen, or press Tab, to bring it into focus.</p>
              <span />
            </>
          )}
        </div>
      )}
    </section>
  );
}
