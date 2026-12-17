"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { MotionValue } from "motion/react";
import type { AvatarHandle } from "@/lib/avatar/stage";

/**
 * The jet-engine landing must never be disturbed by the avatar.
 *
 * So the avatar fetches nothing, builds nothing and does not move while any part of the engine landing is on
 * screen. "On screen" is measured here directly from where the engine block is, because the page's own flag
 * (data-engine, kept by EngineWatch) still counts the engine as on screen when its lower edge exactly touches
 * the top of the window, which is where the Hero sits when a visitor stops precisely at its top.
 *
 * ENGINE_BEYOND is how far past the screen edge the engine block must be. 0 = not visible at all: the avatar
 * goes live as soon as the Hero reaches the top of the screen. That is the rule chosen for the site.
 * For the first 120 px after that the engine is still drawing, unseen (it does so with or without the avatar).
 * The stricter alternative is 160, which is what the hall waits for: then the two never draw at the same moment,
 * but a visitor resting at the very top of the Hero would see only the still picture.
 * Nothing is read from the engine's own code and nothing in it is changed.
 */
const ENGINE_BEYOND = 0;
const findEngine = () => document.querySelector("[data-intro-engine]");

function engineIsClear() {
  const box = findEngine()?.getBoundingClientRect();
  if (!box || box.height === 0) return true; // no engine on this page, or it is hidden
  return box.bottom <= -ENGINE_BEYOND + 1 || box.top >= window.innerHeight + ENGINE_BEYOND - 1;
}
function watchEngine(onChange: () => void) {
  const engine = findEngine();
  if (!engine) return () => {};
  // shrinking the watched area by one pixel makes "exactly touching the edge" count as gone
  const watcher = new IntersectionObserver(onChange, { rootMargin: `${ENGINE_BEYOND - 1}px 0px` });
  watcher.observe(engine);
  window.addEventListener("resize", onChange);
  return () => {
    watcher.disconnect();
    window.removeEventListener("resize", onChange);
  };
}

/**
 * AvatarModelView: the approved 3D bust, drawn live over the still picture in the same frame.
 *
 * It fetches nothing and builds nothing until the jet engine has left the screen, and it only draws while the
 * engine is off the screen and this frame is on it. It tells its parent when its first picture is ready
 * (onReady), so the still picture can fade out, and when it has given up (onGone: no 3D in this browser, a
 * failed download, or a device that draws it too slowly), so the still picture simply stays.
 *
 * `x` and `y` are the pointer, -1 ... +1. They turn the bust and, a little more, the head (see lib/avatar/stage.ts).
 * There is no face movement, because the model has no facial rig.
 */
export function AvatarModelView({
  modelUrl,
  dracoPath,
  x,
  y,
  still,
  onReady,
  onGone,
}: {
  modelUrl: string;
  dracoPath: string | null;
  x: MotionValue<number>;
  y: MotionValue<number>;
  still: boolean;
  onReady: () => void;
  onGone: () => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<AvatarHandle | null>(null);
  const building = useRef(false);
  const round = useRef(0); // goes up when the frame leaves the page, so a load that finishes late knows it is stale
  const startTimer = useRef(0);
  const clear = useSyncExternalStore(watchEngine, engineIsClear, () => false);
  const [inView, setInView] = useState(false);
  const [built, setBuilt] = useState(false);
  const may = useRef({ run: false });

  // is the frame on screen?
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const watcher = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    watcher.observe(host);
    return () => watcher.disconnect();
  }, []);

  // tear down only when this frame leaves the page
  useEffect(() => {
    return () => {
      round.current += 1;
      building.current = false;
      window.clearTimeout(startTimer.current);
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, []);

  // build once, the first time the engine is off the screen; after that it only rests and wakes
  useEffect(() => {
    const host = hostRef.current;
    if (!clear || building.current || !host) return;
    building.current = true;
    const mine = round.current;
    const page = getComputedStyle(document.documentElement);
    const read = (name: string) => page.getPropertyValue(name).trim();
    const colors = { garnet: read("--lx-garnet-lit") || read("--lx-garnet"), copper: read("--lx-copper") };

    // Started one tick later: the framework may set a page up, take it down and set it up again in one go,
    // and a start that is taken down at once should never begin downloading.
    startTimer.current = window.setTimeout(() => {
      if (mine !== round.current) return;
      void import("@/lib/avatar/stage")
        .then(({ startAvatar }) => startAvatar(host, colors, { modelUrl, dracoPath, still, onStruggle: onGone }))
        .then((handle) => {
          if (mine !== round.current) {
            handle?.dispose(); // the frame left the page while the model was loading
            return;
          }
          if (!handle) {
            onGone();
            return;
          }
          handleRef.current = handle;
          handle.setPointer(x.get(), y.get());
          handle.setRunning(may.current.run);
          setBuilt(true);
          onReady();
        })
        .catch(() => {
          if (mine === round.current) onGone();
        });
    }, 0);
    // The model is built once per visit; its inputs do not change while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clear]);

  // draw only while the engine is off the screen and the frame is on it
  useEffect(() => {
    const run = clear && inView;
    may.current.run = run;
    handleRef.current?.setRunning(run);
  }, [clear, inView, built]);

  // the pointer turns the bust
  useEffect(() => {
    if (!built) return;
    const tell = () => handleRef.current?.setPointer(x.get(), y.get());
    const offX = x.on("change", tell);
    const offY = y.on("change", tell);
    return () => {
      offX();
      offY();
    };
  }, [built, x, y]);

  return <div ref={hostRef} aria-hidden="true" className="avatar-fade pointer-events-none absolute inset-0" />;
}
