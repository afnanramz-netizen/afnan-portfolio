"use client";

import { useEffect } from "react";
import { FadeIn } from "@/components/creator/FadeIn";
import { startLivingPortrait } from "@/lib/creator/living-portrait";
import { PORTRAIT_FALLBACK, PORTRAIT_PROPS } from "@/lib/creator/portrait-markup";

/**
 * The Living Portrait: the floating head in the middle of the hero, from the design brief.
 * This part only puts the brief's own elements on the page and starts its engine (lib/creator/living-portrait.ts);
 * the engine does the rest: gaze, blinks, expressions, the stretchy skin, the idle acts.
 * The ids and class names are the ones the engine looks for, so they must stay as they are.
 */
export function LivingPortrait() {
  useEffect(() => startLivingPortrait(), []);
  return (
    <div className="hero-portrait-wrap" id="magnetWrap">
      <FadeIn delay={0.6} y={30}>
        <div className="hero-portrait-inner" id="magnetInner">
          {/* eslint-disable-next-line @next/next/no-img-element -- the engine hides this exact element once it has drawn */}
          <img id="faceFallback" src={PORTRAIT_FALLBACK} alt="Portrait" />
          <canvas id="faceGl" aria-hidden="true" />
          <div id="faceProps" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PORTRAIT_PROPS }} />
        </div>
      </FadeIn>
    </div>
  );
}
