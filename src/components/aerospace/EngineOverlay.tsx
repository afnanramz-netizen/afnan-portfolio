"use client";

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import { HINTS, INSPECT_NOTE, SEQUENCES } from "@/lib/aerospace/copy";
import type { EngineHandle } from "@/lib/aerospace/runtime";
import type { AppState } from "@/lib/aerospace/state";
import { MODULE_INFO } from "@/lib/aerospace/story/modules";
import { HOT_PARTS, PARTS } from "@/lib/aerospace/story/parts";
import styles from "./engine-story.module.css";

/** Read part of the engine's app state in React (hover, selection, camera mode ...). */
function useApp<T>(engine: EngineHandle, select: (s: AppState) => T): T {
  return useSyncExternalStore(
    engine.app.subscribe,
    () => select(engine.app.get()),
    () => select(engine.app.get()),
  );
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Everything the visitor can touch or read that sits on top of the 3D canvas, for a running engine:
 * the four component markers (real buttons, so the keyboard reaches them), the hover card, the exploded-view name
 * tags, the scene rail, the control dock, the drag hint and the inspection panel.
 * Positions follow the 3D scene through the engine's own frame loop (no second animation loop).
 */
/**
 * The label that follows the pointer over a component. It listens to "what is hovered" on its own, so moving over the
 * engine redraws only this card, not the whole overlay (markers, rail, name tags).
 */
function HoverCard({ engine, cardRef }: { engine: EngineHandle; cardRef: RefObject<HTMLDivElement | null> }) {
  const hover = useApp(engine, (s) => s.hover);
  const selected = useApp(engine, (s) => s.selected);
  const hovered = hover && !selected ? PARTS[hover] : null;
  return (
    <div className={styles.card} ref={cardRef} data-show={hovered ? "true" : "false"} role="status" aria-live="polite">
      {hovered && (
        <>
          <p className={styles.card__label}>{hovered.label}</p>
          <p className={styles.card__text}>{hovered.short}</p>
          <p className={styles.card__hint}>CLICK TO INSPECT</p>
        </>
      )}
    </div>
  );
}

export function EngineOverlay({ engine, onScene }: { engine: EngineHandle; onScene: (u: number) => void }) {
  const markerRefs = useRef<Partial<Record<(typeof HOT_PARTS)[number], HTMLButtonElement | null>>>({});
  const cardRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const railRef = useRef<HTMLElement>(null);

  const selected = useApp(engine, (s) => s.selected);
  const camMode = useApp(engine, (s) => s.camMode);
  const sequence = useApp(engine, (s) => s.sequence);
  const live = useApp(engine, (s) => s.phase === "live");
  const interactive = camMode === "interactive";

  // follow the 3D frame: markers, card, name tags and the rail meter
  useEffect(() => {
    const stage = engine.canvas.parentElement;
    return engine.onFrame(() => {
      const { motion, app } = engine;
      const st = app.get();
      const show = st.phase === "live" && !st.selected && !st.dragging && motion.u < 1.25 && motion.explode < 0.04;
      for (const part of HOT_PARTS) {
        const el = markerRefs.current[part];
        if (!el) continue;
        const m = motion.markers[part];
        const a = show ? m.facing : 0;
        el.style.opacity = a.toFixed(2);
        el.style.pointerEvents = a > 0.35 ? "auto" : "none";
        el.tabIndex = a > 0.35 ? 0 : -1;
        el.style.transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0)`;
      }
      // the label card sits by the pointer, flipping at the right edge
      const c = cardRef.current;
      if (c && stage) {
        const flip = motion.px > stage.clientWidth - 380;
        c.style.transform = `translate3d(${(flip ? motion.px - 22 : motion.px + 22).toFixed(1)}px, ${(motion.py + 18).toFixed(1)}px, 0)`;
        c.dataset.flip = flip ? "true" : "false";
      }
      // names for the exploded view
      const a = motion.labelA;
      MODULE_INFO.forEach((info, i) => {
        const el = tagRefs.current[i];
        if (!el) return;
        const l = motion.labels[info.module];
        const visible = a > 0.01 && l && l.a > 0;
        el.style.opacity = visible ? a.toFixed(2) : "0";
        if (visible) el.style.transform = `translate3d(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px, 0)`;
      });
      railRef.current?.style.setProperty("--fill", clamp01((motion.u - 1) / 3).toFixed(4));
    });
  }, [engine]);

  // Escape closes the inspection; so does scrolling on through the story, so the picture and the panel never disagree
  useEffect(() => {
    if (!selected) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && engine.selectPart(null);
    window.addEventListener("keydown", key);
    const y0 = window.scrollY;
    const onScroll = () => Math.abs(window.scrollY - y0) > window.innerHeight * 0.35 && engine.selectPart(null);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", onScroll);
    };
  }, [engine, selected]);

  // focus moves into the panel when it opens and back to what opened it when it closes
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  useEffect(() => {
    if (selected) {
      opener.current = document.activeElement;
      closeRef.current?.focus({ preventScroll: true });
    } else if (opener.current instanceof HTMLElement) {
      opener.current.focus({ preventScroll: true });
      opener.current = null;
    }
  }, [selected]);

  const part = selected ? PARTS[selected] : null;

  return (
    <>
      {/* exploded-view names */}
      <div className={styles.layer} aria-hidden="true">
        {MODULE_INFO.map((m, i) => (
          <div key={m.module} className={styles.tag} data-tier={i % 2} data-minor={[1, 3, 4, 5].includes(i)} ref={(el) => void (tagRefs.current[i] = el)}>
            <span className={styles.tag__name}>{m.name}</span>
            <span className={styles.tagLeader} />
          </div>
        ))}
      </div>

      {/* component markers: first in tab order inside the section, so a keyboard visitor reaches them straight away */}
      <div className={styles.layer} role="group" aria-label="Engine components you can inspect">
        {HOT_PARTS.map((p) => (
          <button
            key={p}
            ref={(el) => void (markerRefs.current[p] = el)}
            type="button"
            className={styles.marker}
            aria-label={`Inspect ${PARTS[p].label.toLowerCase()}`}
            onPointerEnter={() => engine.app.set({ hover: p })}
            onPointerLeave={() => engine.app.get().hover === p && engine.app.set({ hover: null })}
            onFocus={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const host = engine.canvas.parentElement?.getBoundingClientRect();
              engine.motion.px = r.left + r.width / 2 - (host?.left ?? 0);
              engine.motion.py = r.top + r.height / 2 - (host?.top ?? 0);
              engine.app.set({ hover: p });
            }}
            onBlur={() => engine.app.get().hover === p && engine.app.set({ hover: null })}
            onClick={() => engine.selectPart(p)}
          >
            <span className={styles.markerDot} />
          </button>
        ))}
        <HoverCard engine={engine} cardRef={cardRef} />
      </div>

      {/* scene rail */}
      <nav className={styles.rail} ref={railRef} aria-label="Story scenes" data-show={live && sequence > 0 && sequence < 5}>
        <span className={styles.railMeter} aria-hidden="true">
          <span />
        </span>
        <ol>
          {SEQUENCES.map((s, i) => (
            <li key={s.n}>
              <button
                type="button"
                onClick={() => onScene(i + 1)}
                aria-current={sequence === i + 1 ? "step" : undefined}
                aria-label={`Scene ${s.n}, ${s.name.toLowerCase()}`}
              >
                <span className={styles.rail__n}>{s.n}</span>
                <span className={styles.rail__name}>{s.name}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {/* controls: camera mode, zoom, reset (no sound, by decision) */}
      <div className={styles.details}>
        <div className={styles.dock} role="group" aria-label="Engine view controls">
          <button type="button" className={styles.dockBtn} aria-pressed={interactive} onClick={() => engine.setCamMode(interactive ? "cinematic" : "interactive")} disabled={!live}>
            <span>CAMERA</span>
            <span className={styles.dockV}>{interactive ? "INTERACTIVE" : "CINEMATIC"}</span>
          </button>
          {interactive && (
            <span className={styles.dockZoom} role="group" aria-label="Zoom">
              <button type="button" className={`${styles.dockBtn} ${styles.dockBtnIcon}`} onClick={() => engine.zoomBy(0.14)} aria-label="Zoom out">
                −
              </button>
              <button type="button" className={`${styles.dockBtn} ${styles.dockBtnIcon}`} onClick={() => engine.zoomBy(-0.14)} aria-label="Zoom in">
                +
              </button>
            </span>
          )}
          <button type="button" className={styles.dockBtn} onClick={() => engine.resetView()} disabled={!live}>
            <span>RESET VIEW</span>
          </button>
        </div>
      </div>
      <p className={`${styles.hint} ${styles.label}`} aria-hidden="true" data-show={sequence <= 1}>
        {interactive ? HINTS.orbit : HINTS.rotate}
      </p>

      {/* inspection panel */}
      <aside className={styles.inspect} ref={panelRef} data-open={!!part} aria-hidden={!part} aria-labelledby="aero-inspect-title">
        {part && (
          <>
            <p className={styles.label}>COMPONENT INSPECTION</p>
            <h3 id="aero-inspect-title">
              {part.label}
            </h3>
            <p className={styles.inspectDetail}>{part.detail}</p>
            <dl className={styles.specs}>
              {part.specs.map(([k, v]) => (
                <div key={k}>
                  <dt>{k.toUpperCase()}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className={styles.actions}>
              <button ref={closeRef} type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => engine.selectPart(null)}>
                CLOSE
              </button>
              <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => engine.resetView()}>
                RESET VIEW
              </button>
            </div>
            <p className={styles.inspectNote}>{INSPECT_NOTE}</p>
          </>
        )}
      </aside>
    </>
  );
}
