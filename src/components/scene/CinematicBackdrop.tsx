"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { chooseQuality, type SceneQuality } from "@/lib/scene/quality";
import type { SceneHandle } from "@/lib/scene/runtime";
import { ENGINE_SETTLED_EVENT, engineStillStarting } from "@/lib/engine-settled";

type BackdropState = "waiting" | "ready" | "off";

/**
 * The cinematic background of the whole site: a fixed layer behind the page.
 *
 * It has three parts, back to front:
 *   1. the 3D scene (a canvas), which fades in once it is ready
 *   2. a soft colour wash that changes with the section you are in (pure CSS,
 *      so the page changes mood even where 3D is not available)
 *   3. a vignette that darkens the corners (only while there is no 3D scene;
 *      the 3D scene draws its own)
 *
 * The 3D part is never part of the first load: this component waits until the
 * page has finished loading and the browser is idle, and only then fetches
 * three.js and starts the scene. If WebGL is missing, the device is too slow,
 * reduced motion or data saving is on, or anything fails, the page simply
 * keeps the CSS layers.
 */
export function CinematicBackdrop() {
  const reducedMotion = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<BackdropState>("waiting");

  useEffect(() => {
    const host = hostRef.current;
    if (!host || reducedMotion) return;
    let quality: SceneQuality | null = chooseQuality();
    if (!quality) return;

    let cancelled = false;
    let handle: SceneHandle | null = null;
    let idleId = 0;
    let timerId = 0;
    let resizeTimer = 0;
    let started = false;

    const begin = async () => {
      if (!quality) return;
      started = true;
      performance.mark("scene-start");
      try {
        const { startScene } = await import("@/lib/scene/runtime");
        if (cancelled) return;
        handle = startScene(host, quality, {
          onReady: () => {
            if (!cancelled) setState("ready");
          },
          onFail: (reason) => {
            console.warn(`[scene] 3D background not used: ${reason}`);
            handle?.dispose();
            handle = null;
            if (!cancelled) setState("off");
          },
        });
      } catch (error) {
        console.warn("[scene] 3D background could not start", error);
        if (!cancelled) setState("off");
      }
    };

    // Start once the page has loaded, painted and gone quiet: a short pause after the load event, then
    // the next idle moment (at most 1.5 s later). Building the scene is the heaviest work on the site,
    // so it must never compete with the first picture, the first click or the first scroll.
    let scheduled = false;
    let frameId = 0;
    let fallbackId = 0;
    let settleId = 0;
    // the landing engine goes first: the background scene starts once it is running (or once the visitor has scrolled
    // past it, or after 12 seconds whatever happens), never in the middle of its setup
    let waiting = false;
    let waitTimer = 0;
    const stopWaiting = () => {
      window.removeEventListener(ENGINE_SETTLED_EVENT, resume);
      window.removeEventListener("scroll", onScrolledPast);
      window.clearTimeout(waitTimer);
    };
    const resume = () => {
      stopWaiting();
      waiting = false;
      startSoon(true);
    };
    const onScrolledPast = () => {
      if (window.scrollY > window.innerHeight * 1.5) resume();
    };
    const startSoon = (force?: boolean | Event) => {
      if (scheduled || cancelled) return;
      if (force !== true && engineStillStarting()) {
        if (!waiting) {
          waiting = true;
          window.addEventListener(ENGINE_SETTLED_EVENT, resume);
          window.addEventListener("scroll", onScrolledPast, { passive: true });
          waitTimer = window.setTimeout(resume, 12000);
        }
        return;
      }
      scheduled = true;
      settleId = window.setTimeout(() => {
        frameId = requestAnimationFrame(() => {
          if (typeof window.requestIdleCallback === "function") {
            idleId = window.requestIdleCallback(() => void begin(), { timeout: 1500 });
          } else {
            timerId = window.setTimeout(() => void begin(), 100);
          }
        });
      }, 800);
    };
    if (document.readyState === "complete") {
      startSoon();
    } else {
      window.addEventListener("load", startSoon, { once: true });
      fallbackId = window.setTimeout(startSoon, 1200); // slow pictures never hold the background back
    }

    // Turning a tablet, or resizing the window, can move the visitor into a
    // different quality tier: restart the scene with the settings that fit.
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const next = chooseQuality();
        if (!started || cancelled || !next || next.tier === quality?.tier) return;
        handle?.dispose();
        handle = null;
        quality = next;
        void begin();
      }, 700);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", startSoon);
      stopWaiting();
      cancelAnimationFrame(frameId);
      window.clearTimeout(settleId);
      window.clearTimeout(fallbackId);
      if (idleId) window.cancelIdleCallback(idleId);
      window.clearTimeout(timerId);
      handle?.dispose();
      handle = null;
    };
  }, [reducedMotion]);

  return (
    <div aria-hidden="true" data-scene={state} className="scene-layer">
      <div ref={hostRef} className="scene-host" />
      <div className="scene-wash" />
      <div className="scene-vignette" />
    </div>
  );
}
