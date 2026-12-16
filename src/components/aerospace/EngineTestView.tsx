"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { DisposeReport, EngineHandle, EngineStats } from "@/lib/aerospace/runtime";
import { EngineStory, type EngineMode } from "./EngineStory";

/**
 * PRIVATE, LOCAL-ONLY test view of the rebuilt engine (the route 404s unless src/lib/aerospace/flags.ts allows it).
 * It shows the original's reference pictures and recording beside the rebuild, lets you switch scenes, hold a position
 * to compare, force the fallbacks and the quality level, and reads live measurements next to the Stage 6.2 baseline.
 * Query switches (for scripted checks): ?view=scroll|compare|stage  ?ui=0 (stage only: no interface)  ?mode=live|poster|loop  ?tier=high|low  ?lock=2.0
 * ?opening=0..1  ?hud=0  ?mounted=0
 */

/* ---- tiny URL-backed settings (the server renders the defaults; the browser then reads the address) ---- */
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("popstate", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("popstate", cb);
  };
};
function useQuery(): URLSearchParams {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  return useMemo(() => new URLSearchParams(search), [search]);
}
function setParam(key: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value === null || value === "") url.searchParams.delete(key);
  else url.searchParams.set(key, value);
  window.history.replaceState(null, "", url);
  listeners.forEach((l) => l());
}

const REFS = [
  { u: 0, label: "0 Opening", src: "/images/aerospace/poster-0-opening.webp" },
  { u: 1, label: "1 Engineering", src: "/images/aerospace/poster-1-engineering.webp" },
  { u: 2, label: "2 Transformation", src: "/images/aerospace/poster-2-transformation.webp" },
  { u: 3, label: "3 Software", src: "/images/aerospace/poster-3-software.webp" },
  { u: 4, label: "4 Creation", src: "/images/aerospace/poster-4-creation.webp" },
];

/** What the ORIGINAL measured at Stage 6.2 (Apple M1 Pro, Chrome 159, 1920 x 1080), for the comparison column. */
const BASELINE = {
  triangles: "1,509,548 (1,832,898 at creation)",
  drawCalls: "125 to 156",
  geometries: "84",
  textures: "12",
  shaderPrograms: "14",
  engineTriangles: "818,787",
  fps: "60",
  buildLongestTask: "160 ms (739 ms at 4x slower CPU)",
  heap: "92 MB (dev build)",
};

const fmt = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

const box: React.CSSProperties = { border: "1px solid rgba(170,180,190,.28)", background: "rgba(9,13,17,.9)", color: "#dce3e8", font: "12px/1.45 ui-monospace, Menlo, monospace" };
const plain: React.CSSProperties = { ...box, border: 0, background: "none" };
const btn: React.CSSProperties = { ...box, padding: "6px 10px", cursor: "pointer", color: "#f2f3f3" };
const on: React.CSSProperties = { ...btn, background: "#dce3e8", color: "#090d11" };

export function EngineTestView() {
  const q = useQuery();
  const view = q.get("view") === "compare" ? "compare" : q.get("view") === "stage" ? "stage" : "scroll";
  const modeParam = q.get("mode");
  const force: EngineMode | undefined = modeParam === "live" || modeParam === "poster" || modeParam === "loop" ? modeParam : undefined;
  const tier = q.get("tier") === "low" ? "low" : q.get("tier") === "high" ? "high" : undefined;
  const opening = q.has("opening") ? Number(q.get("opening")) : 1;
  const lockU = q.has("lock") ? Number(q.get("lock")) : null;
  const hud = q.get("hud") !== "0";
  const mounted = q.get("mounted") !== "0";
  const warmUp = q.get("warm") !== "0";

  const [engine, setEngine] = useState<EngineHandle | null>(null);
  const [stats, setStats] = useState<EngineStats | null>(null);
  const [gpu, setGpu] = useState("");
  const [fallback, setFallback] = useState("");
  const [leak, setLeak] = useState("");
  const releases = useRef<DisposeReport[]>([]);

  const onEngine = useCallback((e: EngineHandle | null, released?: DisposeReport) => {
    setEngine(e);
    (window as unknown as { __aero?: EngineHandle | null }).__aero = e;
    if (released) releases.current.push(released);
    if (!e) setStats(null);
  }, []);

  // read the numbers twice a second
  useEffect(() => {
    if (!engine) return;
    const id = window.setInterval(() => setStats(engine.stats()), 500);
    return () => window.clearInterval(id);
  }, [engine]);

  /** mount and unmount the engine 20 times and report what was released each time and the JS heap in between */
  const runLeakTest = async () => {
    releases.current = [];
    const heaps: number[] = [];
    const mem = () => (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? 0;
    for (let i = 0; i < 20; i++) {
      setParam("mounted", "1");
      await new Promise((r) => setTimeout(r, 1400));
      setParam("mounted", "0");
      await new Promise((r) => setTimeout(r, 400));
      heaps.push(mem() / 1048576);
    }
    setParam("mounted", "1");
    const rel = releases.current;
    const last = rel[rel.length - 1];
    setLeak(
      `cycles ${rel.length}; geometries ${last?.before.geometries} -> ${last?.after.geometries} on release; heap MB first ${heaps[0]?.toFixed(0)}, last ${heaps[heaps.length - 1]?.toFixed(0)}; canvases left ${document.querySelectorAll("canvas").length}`,
    );
    (window as unknown as { __aeroLeak?: unknown }).__aeroLeak = { releases: rel, heaps, canvases: document.querySelectorAll("canvas").length };
  };

  const choice = (key: string, value: string | null, label: string, current: string | null) => (
    <button type="button" style={current === value ? on : btn} onClick={() => setParam(key, value)} key={`${key}-${label}`}>
      {label}
    </button>
  );

  if (view === "stage") {
    // the engine stage alone, full viewport: for scripted checks and clean comparisons
    return (
      <div style={{ position: "fixed", inset: 0, background: "#090d11" }}>
        {mounted && <EngineStory force={force} tier={tier} opening={opening} lockU={lockU ?? 0} onEngine={onEngine} onFallback={setFallback} fixedHeight="100svh" hideUi={q.get("ui") === "0"} warmUp={warmUp} />}
      </div>
    );
  }

  const lockedBeat = lockU === null ? 0 : Math.min(4, Math.max(0, Math.round(lockU)));

  return (
    <div style={{ background: "#090d11", color: "#dce3e8", minHeight: "100svh" }}>
      <header style={{ padding: "20px 24px", display: "grid", gap: 12, borderBottom: "1px solid rgba(170,180,190,.22)" }}>
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Engine rebuild: private test view (local only, not part of the public site)</h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <span style={plain}>view</span>
          {choice("view", null, "scroll story", view === "scroll" ? null : "x")}
          {choice("view", "compare", "compare at a position", view === "compare" ? "compare" : null)}
          <span style={{ ...plain, marginLeft: 12 }}>show as</span>
          {choice("mode", null, "auto", modeParam)}
          {choice("mode", "live", "live 3D", modeParam)}
          {choice("mode", "poster", "posters", modeParam)}
          {choice("mode", "loop", "recorded loop", modeParam)}
          <span style={{ ...plain, marginLeft: 12 }}>quality</span>
          {choice("tier", null, "auto", q.get("tier"))}
          {choice("tier", "high", "high (desktop)", q.get("tier"))}
          {choice("tier", "low", "low (the original's phone tier)", q.get("tier"))}
          <span style={{ ...plain, marginLeft: 12 }}>opening</span>
          {choice("opening", null, "original", q.get("opening"))}
          {choice("opening", "0", "none", q.get("opening"))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <label style={plain}>
            hold at story position{" "}
            <input type="range" min={0} max={5} step={0.05} value={lockU ?? 0} onChange={(e) => setParam("lock", e.target.value)} style={{ verticalAlign: "middle", width: 260 }} />{" "}
            <b>{lockU === null ? "following the scroll" : lockU.toFixed(2)}</b>
          </label>
          <button type="button" style={btn} onClick={() => setParam("lock", null)}>
            release (follow scroll)
          </button>
          {[0, 1, 2, 2.65, 3, 4, 5].map((u) => (
            <button type="button" key={u} style={lockU === u ? on : btn} onClick={() => setParam("lock", String(u))}>
              u {u}
            </button>
          ))}
        </div>
      </header>

      {/* references from the original */}
      <section style={{ padding: "20px 24px", display: "grid", gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Original reference (Stage 6.2 approved posters and the 14.7 s recording)</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          {REFS.map((r) => (
            <button key={r.src} type="button" onClick={() => setParam("lock", String(r.u))} style={{ ...btn, padding: 0, textAlign: "left" }} aria-label={`Hold the rebuilt engine at ${r.label}`}>
              <Image src={r.src} alt={`Original reference, ${r.label}`} width={640} height={360} sizes="25vw" style={{ width: "100%", height: "auto", display: "block" }} />
              <span style={{ display: "block", padding: "6px 10px" }}>{r.label} (click: hold the rebuild here)</span>
            </button>
          ))}
          <div style={{ ...box, padding: 0 }}>
            <video src="/video/aerospace/engine-story-loop-1280x720.mp4" controls muted loop playsInline preload="metadata" style={{ width: "100%", display: "block" }} aria-label="Original recording of the engine story, 14.7 seconds" />
            <span style={{ display: "block", padding: "6px 10px" }}>original recording, 14.7 s</span>
          </div>
        </div>
      </section>

      {/* the rebuild */}
      {mounted && view === "scroll" && (
        <>
          <p style={{ ...plain, padding: "0 24px 12px", margin: 0 }}>Scroll down: the rebuild below is the real three-screen sticky story.</p>
          <EngineStory force={force} tier={tier} opening={opening} lockU={lockU} onEngine={onEngine} onFallback={setFallback} warmUp={warmUp} />
        </>
      )}
      {mounted && view === "compare" && (
        <section style={{ padding: "0 24px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: 12 }}>
          <figure style={{ margin: 0 }}>
            <figcaption style={{ ...plain, padding: "4px 0" }}>original poster ({REFS[lockedBeat].label})</figcaption>
            <Image src={REFS[lockedBeat].src} alt="" width={1280} height={720} sizes="50vw" style={{ width: "100%", height: "auto", display: "block" }} />
          </figure>
          <figure style={{ margin: 0 }}>
            <figcaption style={{ ...plain, padding: "4px 0" }}>rebuilt, held at u = {(lockU ?? 0).toFixed(2)} (live)</figcaption>
            <div style={{ aspectRatio: "16 / 9" }}>
              <EngineStory force={force} tier={tier} opening={opening} lockU={lockU ?? 0} onEngine={onEngine} onFallback={setFallback} fixedHeight="100%" warmUp={warmUp} />
            </div>
          </figure>
        </section>
      )}
      {fallback && <p style={{ padding: "0 24px", color: "#d9c3a1", font: "12px ui-monospace, monospace" }}>fallback in use: {fallback}</p>}

      {hud && (
        <aside aria-label="Measurements" style={{ ...box, position: "fixed", right: 12, bottom: 12, zIndex: 9999, width: 420, maxHeight: "86svh", overflow: "auto", padding: 12 }}>
          <b>Live measurements</b> vs the original (Stage 6.2)
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 6 }}>
            <thead>
              <tr style={{ textAlign: "left", color: "#8eacc2" }}>
                <th>measure</th>
                <th>rebuild</th>
                <th>original</th>
              </tr>
            </thead>
            <tbody>
              {stats ? (
                <>
                  {row("tier / canvas", `${stats.tier} / ${stats.canvas} @${stats.pixelRatio}`, "high / 3048x1728 @1.6")}
                  {row("triangles per frame", fmt(stats.triangles), BASELINE.triangles)}
                  {row("engine triangles (1 pass)", fmt(stats.engineTriangles), BASELINE.engineTriangles)}
                  {row("draw calls", fmt(stats.drawCalls), BASELINE.drawCalls)}
                  {row("geometries", fmt(stats.geometries), BASELINE.geometries)}
                  {row("materials", fmt(stats.materials), "n/a")}
                  {row("shader programs", fmt(stats.shaderPrograms), BASELINE.shaderPrograms)}
                  {row("textures", fmt(stats.textures), BASELINE.textures)}
                  {row("scene objects", fmt(stats.sceneObjects), "n/a")}
                  {row("geometry memory", `${fmt(stats.geometryMB, 1)} MB`, "n/a")}
                  {row("frames per second", fmt(stats.fps, 1), BASELINE.fps)}
                  {row("frame time (CPU / interval)", `${fmt(stats.frameCpuMs, 2)} / ${fmt(stats.frameIntervalMs, 1)} ms`, "n/a / 16.7 ms")}
                  {row("engine build", `${fmt(stats.buildMs)} ms in ${stats.buildYields} slices`, "~0.9 s in 4 tasks")}
                  {row("longest uninterrupted build slice", `${fmt(stats.longestBuildSliceMs, 1)} ms`, BASELINE.buildLongestTask)}
                  {row("start to first frame", `${fmt(stats.initMs)} ms`, "~1.0 s")}
                  {row("JS heap", stats.heapMB === null ? "n/a" : `${fmt(stats.heapMB)} MB`, BASELINE.heap)}
                  {row("network nodes / edges", `${stats.network.nodes} / ${stats.network.edges}`, "~250 / n/a")}
                  {row("pixel-ratio steps by watchdog", String(stats.pixelRatioSteps), "n/a")}
                </>
              ) : (
                <tr>
                  <td colSpan={3}>{mounted ? "waiting for the engine (it starts when the stage is near the screen) ..." : "unmounted"}</td>
                </tr>
              )}
            </tbody>
          </table>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            <button type="button" style={btn} disabled={!engine} onClick={() => engine && setGpu(`${engine.gpuMs().toFixed(2)} ms per frame (graphics card, synced)`)}>
              measure graphics time
            </button>
            <button type="button" style={btn} onClick={() => void runLeakTest()}>
              mount/unmount x20
            </button>
            <button type="button" style={btn} disabled={!engine} onClick={() => engine?.skipOpening()}>
              skip opening
            </button>
          </div>
          {gpu && <p style={{ margin: "6px 0 0" }}>{gpu}</p>}
          {leak && <p style={{ margin: "6px 0 0" }}>{leak}</p>}
          <p style={{ margin: "8px 0 0", color: "#8eacc2" }}>Original numbers are from the running original on an M1 Pro (Stage 6.2). The rebuild is measured on this computer in this page.</p>
        </aside>
      )}
    </div>
  );
}

function row(name: string, now: string, was: string) {
  return (
    <tr key={name} style={{ borderTop: "1px solid rgba(170,180,190,.15)", verticalAlign: "top" }}>
      <td style={{ padding: "2px 6px 2px 0" }}>{name}</td>
      <td style={{ padding: "2px 6px", color: "#f2f3f3" }}>{now}</td>
      <td style={{ padding: "2px 0 2px 6px", color: "#aab4be" }}>{was}</td>
    </tr>
  );
}
