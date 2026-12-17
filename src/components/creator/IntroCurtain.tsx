"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/** Afnan's red velvet curtain picture (luxury-3d/frontend-restart/source/intro/curtain-original.webp). */
const CURTAIN = "/images/intro/curtain.webp";

/** True once the opening has played in this page visit (module state: it survives a page navigation inside the site). */
let playedThisVisit = false;

/**
 * The opening of the home page, like a theatre: the page opens behind closed red velvet curtains; after a moment they
 * draw apart from the middle, gathering to the sides, and slide away (about 2.6 s in all; the timeline is in
 * creator.css, "The opening"). Each half shows its own half of the same full-screen picture, so closed they look like
 * one curtain. The animation is pure CSS and the picture is fetched first thing (priority), so it is on screen from the
 * start and hides the page while it is still putting itself together. It never blocks a click (pointer-events: none).
 * Once it has played it removes itself from the page: Next.js keeps a page that was left alive but hidden and shows it
 * again on the way back, and the browser would restart the animation then. So it plays when the site is opened (or
 * reloaded), not when a visitor comes back to the home page from a case study.
 * Visitors who ask their device for reduced motion do not get it at all.
 */
export function IntroCurtain() {
  const [show, setShow] = useState(() => !playedThisVisit);
  useEffect(() => {
    playedThisVisit = true;
    // the end of the animation removes it (below); this is the safety net in case that event never comes
    const timer = window.setTimeout(() => setShow(false), 2800);
    return () => window.clearTimeout(timer);
  }, []);
  if (!show) return null;
  return (
    <div className="intro-curtain" aria-hidden="true" onAnimationEnd={(event) => event.animationName === "intro-curtain-done" && setShow(false)}>
      {(["left", "right"] as const).map((side) => (
        <div key={side} className={`intro-curtain__half intro-curtain__half--${side}`}>
          <div className="intro-curtain__cloth">
            <Image src={CURTAIN} alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} />
          </div>
        </div>
      ))}
    </div>
  );
}
