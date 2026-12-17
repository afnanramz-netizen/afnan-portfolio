"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { HallHandle } from "@/lib/backdrops/hall";
import styles from "./backdrops.module.css";

/**
 * Two questions about the jet-engine landing, which the hall must never disturb.
 *
 * 1. Is it off the screen? Then the hall may be SEEN. EngineWatch keeps this flag on <html>.
 * 2. Has it stopped drawing? Then the hall may MOVE. The engine goes on drawing until it is 120 px beyond the
 *    screen (its own rule, in its own files); the hall waits until it is 160 px beyond, to be on the safe side.
 *
 * On a page without the engine both answers are yes.
 */
const ENGINE_STOPS_BEYOND = 160;
const findEngine = () => document.querySelector("[data-intro-engine]");

function engineIsOffScreen() {
  return !findEngine() || document.documentElement.dataset.engine === "past";
}
function watchEngineFlag(onChange: () => void) {
  const watcher = new MutationObserver(onChange);
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-engine"] });
  return () => watcher.disconnect();
}
function engineHasStopped() {
  const box = findEngine()?.getBoundingClientRect();
  if (!box || box.height === 0) return true;
  return box.bottom < -ENGINE_STOPS_BEYOND || box.top > window.innerHeight + ENGINE_STOPS_BEYOND;
}
function watchEngineDistance(onChange: () => void) {
  const engine = findEngine();
  if (!engine) return () => {};
  const watcher = new IntersectionObserver(onChange, { rootMargin: `${ENGINE_STOPS_BEYOND}px 0px` });
  watcher.observe(engine);
  return () => watcher.disconnect();
}

/**
 * THE HALL, as a fixed layer behind the page: the home page's background.
 *
 * It never shares the screen with the jet engine, and never moves while the engine is drawing. While any part
 * of the engine landing is on screen the hall does not exist yet, or rests and is invisible, and the page has
 * its plain ground with painted washes, exactly as without the hall. The hall is built the first time the
 * engine has left the screen and comes up slowly as one still picture; it starts to move once the engine has
 * stopped drawing, a little further down the page.
 *
 * While it is showing, <html> carries data-hall="on" (the washes step back: globals.css, section 6h).
 * The flag is absent, and the page keeps its plain look, whenever the hall is not showing: the engine is on
 * screen, the browser cannot draw 3D, or the device proved too slow for it.
 *
 * The 3D code is fetched only when the hall is first needed. Its colours are read from the page's own luxury
 * variables, so they are never typed a second time. With "reduce motion" the camera stands still.
 */
export function HallBackdrop() {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HallHandle | null>(null);
  const building = useRef(false);
  const round = useRef(0); // goes up whenever the hall is torn down, so a build that finishes late knows it is stale
  const reducedMotion = useReducedMotion();
  const offScreen = useSyncExternalStore(watchEngineFlag, engineIsOffScreen, () => false);
  const stopped = useSyncExternalStore(watchEngineDistance, engineHasStopped, () => false);
  const now = useRef({ offScreen, stopped }); // the latest answers, for a build that finishes later
  const wasOffScreen = useRef(false);
  const [state, setState] = useState<"waiting" | "ready" | "off">("waiting");

  // tear down on leaving the page, and rebuild if the visitor's motion setting changes
  useEffect(() => {
    return () => {
      round.current += 1;
      building.current = false;
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, [reducedMotion]);

  // build once the engine is off the screen; from then on only rest and wake
  useEffect(() => {
    now.current = { offScreen, stopped };
    const hall = handleRef.current;
    if (hall) {
      if (offScreen && !wasOffScreen.current) hall.settle(); // it was out of sight: come back where the page is now
      hall.setRunning(offScreen && stopped);
      wasOffScreen.current = offScreen;
      return;
    }
    const host = hostRef.current;
    if (!offScreen || building.current || !host) return;
    building.current = true;
    const mine = round.current;

    const page = getComputedStyle(document.documentElement);
    const read = (name: string) => page.getPropertyValue(name).trim();
    const colors = {
      obsidian: read("--lx-obsidian"),
      garnet: read("--lx-garnet"),
      surface1: read("--lx-surface-1"),
      surface2: read("--lx-surface-2"),
      copper: read("--lx-copper"),
    };
    const giveUp = () => {
      if (mine !== round.current) return;
      handleRef.current?.dispose();
      handleRef.current = null;
      setState("off"); // "building" stays set, so it is not tried again on this visit
    };

    void import("@/lib/backdrops/hall")
      .then(({ startHall }) =>
        startHall(host, colors, { still: reducedMotion, from: document.getElementById("intro"), onStruggle: giveUp }),
      )
      .then((started) => {
        if (mine !== round.current) {
          started?.dispose();
          return;
        }
        if (!started) {
          setState("off");
          return;
        }
        handleRef.current = started; // it has drawn one picture of where the page is now
        wasOffScreen.current = now.current.offScreen;
        started.setRunning(now.current.offScreen && now.current.stopped);
        setState("ready");
      })
      .catch(() => {
        if (mine === round.current) setState("off");
      });
  }, [offScreen, stopped, reducedMotion]);

  // the flag the page's washes listen to
  const shown = state === "ready" && offScreen;
  useEffect(() => {
    const root = document.documentElement;
    if (shown) root.dataset.hall = "on";
    else delete root.dataset.hall;
    return () => {
      delete root.dataset.hall;
    };
  }, [shown]);

  return (
    <div aria-hidden="true" data-state={state} data-shown={shown} className={styles.layer}>
      <div ref={hostRef} className={styles.host} />
    </div>
  );
}
