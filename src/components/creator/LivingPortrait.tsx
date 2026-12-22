"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FadeIn } from "@/components/creator/FadeIn";
import { startLivingPortrait } from "@/lib/creator/living-portrait";
import { PORTRAIT_FALLBACK, PORTRAIT_PROPS } from "@/lib/creator/portrait-markup";

/**
 * The Living Portrait: the floating head in the middle of the hero, from the design brief.
 * This part only puts the brief's own elements on the page and starts its engine (lib/creator/living-portrait.ts);
 * the engine does the rest: gaze, blinks, expressions, the stretchy skin, the idle acts.
 * The ids and class names are the ones the engine looks for, so they must stay as they are.
 *
 * Every start gets its own, new set of elements (the `key`). The engine ends by shutting its 3D drawing surface (the
 * canvas's WebGL context), and that cannot be opened again. Next.js keeps the home page alive while you visit a
 * project (cacheComponents) and puts it back when you press Back: the same canvas, with a dead surface, which the
 * browser paints as a white block over the hero. A new canvas has a new surface. The same is done when the browser
 * takes the surface away by itself (a graphics reset, a phone short of memory), a few times at most.
 */
export function LivingPortrait() {
  const [run, setRun] = useState(0);
  const usedRun = useRef(-1);
  const restarts = useRef<number[]>([]);

  // Back on the page with elements an engine has already used: build new ones before anything is painted.
  useLayoutEffect(() => {
    if (usedRun.current === run) setRun(run + 1);
  }, [run]);

  useEffect(() => {
    if (usedRun.current === run) return;
    usedRun.current = run;
    return startLivingPortrait(() => {
      const now = Date.now();
      restarts.current = [...restarts.current.filter((t) => now - t < 30_000), now];
      if (restarts.current.length <= 3) {
        setRun((n) => n + 1);
      } else {
        // more than three in half a minute means the graphics are really gone: hide the dead canvas (it would show
        // as a white block) and leave the still picture showing
        const canvas = document.getElementById("faceGl");
        const still = document.getElementById("faceFallback");
        if (canvas) canvas.style.display = "none";
        if (still) still.style.visibility = "visible";
      }
    });
  }, [run]);

  return (
    <div className="hero-portrait-wrap" id="magnetWrap">
      <FadeIn delay={0.6} y={30}>
        <div className="hero-portrait-inner" id="magnetInner" key={run}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the engine hides this exact element once it has drawn */}
          <img id="faceFallback" src={PORTRAIT_FALLBACK} alt="Stylized 3D cartoon portrait of Afnan Ramz" />
          <canvas id="faceGl" aria-hidden="true" />
          <div id="faceProps" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PORTRAIT_PROPS }} />
        </div>
      </FadeIn>
    </div>
  );
}
