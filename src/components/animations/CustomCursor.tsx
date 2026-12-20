"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useCursorPreference } from "@/lib/cursor-preference";
import { PROJECT_CURSORS } from "@/lib/project-cursors";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { subscribePointer } from "@/lib/pointer";

type Kind = "default" | "link" | "label" | "drag";

const INTERACTIVE = "a[href], button, [role='button'], [role='switch'], summary, input, textarea, select, label";

/**
 * The site's own cursor: a small dot that sticks to the pointer and a larger
 * ring that follows a moment later. The ring grows and turns copper over links
 * and buttons, and over project cards and pictures it becomes a round label
 * (VIEW PROJECT, OPEN, DRAG ...) taken from the element's `data-cursor` and
 * `data-cursor-label` attributes.
 *
 * On the case studies of the projects in lib/project-cursors.ts all of that gives way to the project's own picture
 * (data-skin, styled in globals.css).
 *
 * It exists only for a mouse or trackpad. On touch screens, with "reduce
 * motion" on, or when the visitor turns it off in the footer, the normal
 * cursor stays. It gives the real cursor back whenever a full-screen dialog
 * is open (those sit above everything else on the page).
 *
 * The ring is moved by one animation frame loop that sleeps when it has caught
 * up, and nothing here causes React to re-render.
 */
export function CustomCursor() {
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reducedMotion = useReducedMotion();
  const highContrast = useMediaQuery("(forced-colors: active)");
  const [preferred] = useCursorPreference();
  const skin = PROJECT_CURSORS[usePathname().replace(/^\/projects\//, "")];
  const enabled = fine && !reducedMotion && !highContrast && preferred;

  const layerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!enabled || !layer || !dot || !ring || !label) return;

    const root = document.documentElement;
    let targetX = 0;
    let targetY = 0;
    let ringX = 0;
    let ringY = 0;
    let frame = 0;
    let seen = false;

    function loop() {
      ringX += (targetX - ringX) * 0.17;
      ringY += (targetY - ringY) * 0.17;
      ring!.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      frame =
        Math.abs(targetX - ringX) + Math.abs(targetY - ringY) > 0.1 ? requestAnimationFrame(loop) : 0;
    }

    function setKind(kind: Kind, text: string) {
      if (layer!.dataset.kind !== kind) layer!.dataset.kind = kind;
      if (label!.textContent !== text) label!.textContent = text;
    }

    function modalOpen(): boolean {
      return document.querySelector("dialog[open]") !== null;
    }

    const stop = subscribePointer((pointer) => {
      if (pointer.type === "leave" || pointer.type === "touch") {
        layer.dataset.visible = "false";
        return;
      }
      targetX = pointer.x;
      targetY = pointer.y;
      // `translate`, not `transform`: the dot's `scale` (over links) would otherwise scale its position too
      dot.style.translate = `${pointer.x}px ${pointer.y}px`;
      if (!seen) {
        seen = true;
        ringX = targetX;
        ringY = targetY;
      }
      const hidden = modalOpen();
      layer.dataset.visible = hidden ? "false" : "true";
      root.classList.toggle("has-custom-cursor", !hidden);
      if (!frame) frame = requestAnimationFrame(loop);
    });

    function onOver(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const target = event.target as Element | null;
      const marked = target?.closest?.("[data-cursor]");
      if (marked) {
        const kind = marked.getAttribute("data-cursor");
        if (kind === "label" || kind === "drag") {
          setKind(kind, marked.getAttribute("data-cursor-label") ?? (kind === "drag" ? "DRAG" : ""));
          return;
        }
        if (kind === "none") {
          setKind("default", "");
          return;
        }
      }
      setKind(target?.closest?.(INTERACTIVE) ? "link" : "default", "");
    }
    function onDown() {
      layer!.dataset.pressed = "true";
    }
    function onUp() {
      layer!.dataset.pressed = "false";
    }

    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointercancel", onUp, { passive: true });

    return () => {
      stop();
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      root.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={layerRef} aria-hidden="true" data-kind="default" data-visible="false" data-skin={skin} className="cursor-layer">
      <div ref={ringRef} className="cursor-ring">
        <span ref={labelRef} className="cursor-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}
