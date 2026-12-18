"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { geist, newsreader } from "@/lib/creator/gallery-fonts";

/** One screen on the sphere: a project screenshot and what the overview says about it. */
export type SphereItem = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** the project's name */
  title: string;
  /** what this screen shows (or the project's category) */
  label: string;
  /** "Category, Status" */
  meta: string;
  description: string;
  tags: string[];
  href: string;
  live: string | null;
  /** a photo credit the picture's licence requires, if any */
  credit: string | null;
};

/* GSAP's curves, written out (the site does not load GSAP). */
const ease = {
  power1Out: (t: number) => 1 - (1 - t) ** 2,
  power2In: (t: number) => t ** 3,
  power2InOut: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  power3Out: (t: number) => 1 - (1 - t) ** 4,
  power4Out: (t: number) => 1 - (1 - t) ** 5,
  backOut: (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
};
const HOUSE = "cubic-bezier(.16,1,.3,1)";
const POWER4 = "cubic-bezier(.165,.84,.44,1)";

/** The picture at a given width, through the site's own image optimiser (smaller files, AVIF or WebP). */
const sized = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

/**
 * The Gallery: a WebGL sphere of the project screenshots (the "Gallery" view of the brief Afnan pasted, with his own
 * pictures instead of its videos). It spins slowly on its own until touched, drags with inertia, shows the screen's
 * name under the pointer, zooms a clicked screen to the middle, and a second click opens its overview. The first time
 * the section comes on screen it plays the brief's intro: a counter, ten screens on a spinning circle, a collapse into
 * the middle and a burst into the sphere.
 *
 * Fitted to a page that scrolls (the brief's was a full-screen view of its own): the wheel scrolls the page instead of
 * spinning the sphere, a vertical swipe on a phone scrolls too (a sideways drag spins), and the sphere draws only
 * while it is on screen. Reduced motion: no intro, no spin of its own.
 */
export function GallerySphere({ items, wordmark, left, right }: { items: SphereItem[]; wordmark: string; left: string; right: string }) {
  const section = useRef<HTMLElement>(null);
  const backdrop = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const sideL = useRef<HTMLSpanElement>(null);
  const sideR = useRef<HTMLSpanElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const api = useRef<{ close: () => void } | null>(null);
  const [active, setActive] = useState<SphereItem | null>(null);

  useEffect(() => {
    const host = stage.current;
    const sec = section.current;
    if (!host || !sec || !items.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none)").matches;

    // ---------- tweens (run inside the drawing loop) ----------
    type Tween = { t0: number; dur: number; ease: (t: number) => number; step: (k: number, t: number) => void; done?: () => void };
    let tweens: Tween[] = [];
    let now = performance.now();
    const tween = (dur: number, delay: number, e: (t: number) => number, step: (k: number, t: number) => void, done?: () => void) => {
      const tw: Tween = { t0: now + delay * 1000, dur: dur * 1000, ease: e, step, done };
      tweens.push(tw);
      return tw;
    };
    const wait = (s: number, fn: () => void) => tween(0.0001, s, (t) => t, () => undefined, fn);
    const runTweens = () => {
      const live: Tween[] = [];
      for (const tw of tweens) {
        if (now < tw.t0) { live.push(tw); continue; }
        const t = Math.min(1, (now - tw.t0) / tw.dur);
        tw.step(tw.ease(t), t);
        if (t < 1) live.push(tw); else tw.done?.();
      }
      // tweens added while this ran (by a step or a done) were appended to the list and visited above
      tweens = live;
    };
    const animate = (el: Element | null, frames: Keyframe[], ms: number, delay = 0, easing = HOUSE) =>
      el?.animate(frames, { duration: reduced ? 0 : ms, delay: reduced ? 0 : delay, easing, fill: "forwards" });

    // ---------- scene ----------
    let W = host.clientWidth, H = host.clientHeight;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !touch });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, touch ? 1.5 : 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 200);
    camera.position.z = 12;
    const scene = new THREE.Scene();
    /** holds only the sphere's turn; each screen's place is computed from it every frame (see homes()) */
    const group = new THREE.Object3D();
    const px = (v: number) => (v * (2 * 12 * Math.tan(THREE.MathUtils.degToRad(30)))) / H;

    // Sizes (Afnan asked for bigger screens, spread over the whole section rather than packed in a ball): each screen
    // is about 200 px wide on a 1440 x 900 screen, up to 270 px on a big one, 110 px on a phone; the cloud is an oval
    // that reaches the section's full width and height (keeping clear of the caption at the bottom), so the screens
    // have room between them.
    const dims = () => {
      const phone = W <= 640;
      const base = Math.min(W, H * 1.5);
      const plane = phone ? 110 : Math.min(270, Math.max(120, base * 0.15));
      const rx = Math.max(60, (W - plane) / 2 - (phone ? 16 : 48));
      const ry = Math.max(60, (H - plane - (phone ? 200 : 180)) / 2);
      const rz = Math.min(rx, ry);
      return { plane, rx, ry, rz, center: (plane * 120) / 82, circleR: Math.min(rx, ry) * 0.9, circlePlane: plane * 0.68, phone };
    };
    let D = dims();

    const N = items.length;
    const geometry = new THREE.PlaneGeometry(1, 1);
    const loader = new THREE.TextureLoader();
    type Plane = {
      item: SphereItem; mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; aspect: number;
      /** its point on the turning ball (radius 1), its place in the oval now, and how far back it is (-1 back, 1 front) */
      unit: THREE.Vector3; home: THREE.Vector3; depth: number;
      pos: THREE.Vector3; w: number; h: number; opacity: number; loaded: boolean; big: boolean;
    };
    const fib = (i: number) => {
      const y = i * (2 / N) - 1 + 1 / N, r = Math.sqrt(1 - y * y), a = Math.PI * (3 - Math.sqrt(5)) * i;
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    };
    const planes: Plane[] = items.map((item, i) => {
      const mat = new THREE.MeshBasicMaterial({ color: 0x1b1b1d, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, opacity: 0 });
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.userData.index = i;
      scene.add(mesh);
      return { item, mesh, mat, aspect: item.width / item.height, unit: fib(i), home: new THREE.Vector3(), depth: 0, pos: new THREE.Vector3(), w: 0, h: 0, opacity: 0, loaded: false, big: false };
    });
    /** the plane's width and height (CSS px) when its longer side is `size` */
    const box = (p: Plane, size: number) => (p.aspect >= 1 ? [size, size / p.aspect] : [size * p.aspect, size]);
    /** each screen's place: its point on the ball, turned with the ball, then stretched to the oval (the oval keeps its
        shape however the ball turns) */
    const turned = new THREE.Vector3();
    const homes = () => {
      for (const p of planes) {
        turned.copy(p.unit).applyQuaternion(group.quaternion);
        p.home.set(turned.x * px(D.rx), turned.y * px(D.ry), turned.z * px(D.rz));
        p.depth = turned.z;
      }
    };
    homes();
    /** screens at the back are dimmer, so the ones in front read clearly */
    const depthFade = (d: number) => { const t = Math.min(1, Math.max(0, (d + 1) / 1.25)); return 0.4 + 0.6 * t * t * (3 - 2 * t); };

    let loaded = 0;
    const load = (p: Plane, w: number, then?: () => void) =>
      loader.load(sized(p.item.src, w), (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        p.mat.map?.dispose();
        p.mat.map = tex;
        p.mat.color.set(0xffffff);
        p.mat.needsUpdate = true;
        then?.();
      });
    const loadAll = () => planes.forEach((p) => load(p, 640, () => { if (!p.loaded) { p.loaded = true; loaded++; } }));

    // ---------- state ----------
    let phase: "wait" | "intro" | "sphere" = "wait";
    let introRing = false;            // true while the intro's ten screens turn on their circle
    let circleAngle = 0, circleSpeed = 1;
    let velYaw = 0, velPitch = 0, accYaw = 0, accPitch = 0, smYaw = 0, smPitch = 0;
    let touched = false;
    const autoAxis = new THREE.Vector3(Math.sin(THREE.MathUtils.degToRad(23)), Math.cos(THREE.MathUtils.degToRad(23)), 0).normalize();
    const qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
    const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
    let zoomed: Plane | null = null, expand = 0, band = 0, overviewOpen = false;
    let hovered: Plane | null = null;
    let counterShown = 1, counterTarget = 1;

    // ---------- intro ----------
    const showSides = (inOut: "in" | "out", delay: number) => {
      [sideL.current, sideR.current].forEach((el, i) => animate(el, inOut === "in" ? [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }] : [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], 900, delay + i * 70));
    };
    const finish = () => {
      phase = "sphere";
      planes.forEach((p) => { p.pos.copy(p.home); [p.w, p.h] = box(p, D.plane); p.opacity = 1; });
    };
    const startIntro = () => {
      if (reduced) {
        phase = "sphere";
        loadAll();
        finish();
        if (mark.current) mark.current.style.opacity = "0";
        [sideL.current, sideR.current].forEach((el) => el && (el.style.transform = "translateY(0)"));
        if (hint.current) hint.current.style.opacity = "1";
        return;
      }
      phase = "intro";
      animate(mark.current, [{ opacity: 0 }, { opacity: 1 }], 600, 200);
      showSides("in", 500);
      animate(counter.current, [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], 750, 500, POWER4);
      wait(0.2, loadAll);
      const started = now;
      const ready = () => {
        const firstTen = planes.slice(0, 10).every((p) => p.loaded);
        if ((now - started > 2000 && firstTen) || now - started > 30000) {
          counterTarget = 100;
          wait(0.55, () => { animate(counter.current, [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], 600, 0, POWER4); circle(); });
        } else wait(0.1, ready);
      };
      ready();
    };
    const circle = () => {
      const ring = planes.slice(0, 10);
      ring.forEach((p, i) => {
        p.pos.set(0, 0, 0);
        tween(1, i * 0.1, ease.power3Out, (k) => { p.opacity = k; });
        tween(1, i * 0.1, ease.backOut, (k) => { [p.w, p.h] = box(p, 0.01 + (D.circlePlane - 0.01) * k); });
      });
      phase = "intro";
      introRing = true;
      wait(1.3, () => tween(1, 0, ease.power2In, (k) => { circleSpeed = 1 + 6.3 * k; }, () => wait(0.8, collapse)));
    };
    const collapse = () => {
      animate(mark.current, [{ opacity: 1 }, { opacity: 0 }], 750, 0, "cubic-bezier(.65,0,.35,1)");
      showSides("out", 0);
      const ring = planes.slice(0, 10);
      ring.forEach((p, i) => {
        const from = p.pos.clone(), w0 = p.w, h0 = p.h;
        const to = new THREE.Vector3(0, 0, px(i * 1.5));
        const [w1, h1] = box(p, D.center);
        tween(1.25, i * 0.05, ease.power2InOut, (k) => {
          if (k > 0) introRing = false;
          p.pos.lerpVectors(from, to, k);
          p.w = w0 + (w1 - w0) * k;
          p.h = h0 + (h1 - h0) * k;
        });
      });
      wait(1.25 + 0.45 + 0.2, explode);
    };
    const explode = () => {
      group.quaternion.identity();
      planes.forEach((p, i) => {
        const from = i < 10 ? p.pos.clone() : new THREE.Vector3(0, 0, 0);
        const [w0, h0] = i < 10 ? [p.w, p.h] : box(p, D.center);
        const [w1, h1] = box(p, D.plane);
        const o0 = i < 10 ? 1 : 0;
        tween(1, 0, ease.power3Out, (k, t) => {
          p.pos.lerpVectors(from, p.home, k).multiplyScalar(1 + 0.1 * Math.sin(Math.PI * t));
          p.w = w0 + (w1 - w0) * k;
          p.h = h0 + (h1 - h0) * k;
          p.opacity = o0 + (depthFade(p.depth) - o0) * Math.min(1, k * 1.6);
        });
      });
      showSides("in", 100);
      animate(hint.current, [{ opacity: 0 }, { opacity: 1 }], 900, 300);
      wait(1, () => { phase = "sphere"; });
    };

    // ---------- pointer ----------
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let pointer: { x: number; y: number } | null = null;
    let down: { x: number; y: number; path: number; lx: number; ly: number } | null = null;
    let cur = { x: 0, y: 0 }, curTarget = { x: 0, y: 0 }, cursorOn = false;
    const pick = (x: number, y: number) => {
      ndc.set((x / W) * 2 - 1, -(y / H) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(planes.filter((p) => p.opacity > 0.3).map((p) => p.mesh), false);
      return hits.length ? planes[hits[0].object.userData.index as number] : null;
    };
    const local = (e: PointerEvent) => { const r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const setCaption = (p: Plane | null) => {
      const el = caption.current;
      if (!el) return;
      const [title, sub] = el.children as unknown as HTMLElement[];
      if (!p) { animate(el, [{ transform: "translateY(0)" }, { transform: "translateY(-110%)" }], 250, 0, "cubic-bezier(.55,0,1,.45)"); return; }
      title.textContent = p.item.title;
      sub.textContent = p.item.label;
      animate(el, [{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], 600);
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer = p;
      curTarget = p;
      if (down) {
        const dx = p.x - down.lx, dy = p.y - down.ly;
        down.path += Math.hypot(dx, dy);
        down.lx = p.x; down.ly = p.y;
        if (phase === "sphere" && !zoomed) { velYaw += dx * 0.001; velPitch += dy * 0.001; touched = true; }
      }
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      down = { x: p.x, y: p.y, path: 0, lx: p.x, ly: p.y };
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const p = local(e);
      const click = Math.hypot(p.x - down.x, p.y - down.y) < 6 && down.path < 10;
      down = null;
      if (click) handleClick(p.x, p.y);
    };
    const onCancel = () => { down = null; };
    const onLeave = () => { pointer = null; };

    const handleClick = (x: number, y: number) => {
      if (phase !== "sphere") return;
      const hit = pick(x, y);
      if (!zoomed) { if (hit) zoomIn(hit); return; }
      if (hit === zoomed) { if (overviewOpen) closeOverview(); else openOverview(); return; }
      zoomOut();
    };
    const zoomIn = (p: Plane) => {
      zoomed = p;
      touched = true;
      velYaw = velPitch = 0;
      p.mesh.renderOrder = 10;
      p.mat.depthTest = false;
      tween(0.8, 0, ease.power4Out, (k) => { expand = k; });
      if (!p.big) { p.big = true; load(p, 1920); }
      setCaption(null);
      hovered = null;
    };
    const zoomOut = () => {
      const p = zoomed;
      if (!p) return;
      if (overviewOpen) closeOverview();
      const e0 = expand;
      tween(0.8, 0, ease.power4Out, (k) => { expand = e0 * (1 - k); }, () => {
        if (zoomed === p) { zoomed = null; p.mesh.renderOrder = 0; p.mat.depthTest = true; }
      });
    };
    const openOverview = () => {
      if (!zoomed) return;
      overviewOpen = true;
      setActive(zoomed.item);
      const b0 = band;
      tween(0.8, 0, ease.power4Out, (k) => { band = b0 + (1 - b0) * k; });
      animate(panel.current, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }], 700, 120);
      if (panel.current) panel.current.style.pointerEvents = "auto";
    };
    const closeOverview = () => {
      overviewOpen = false;
      const b0 = band;
      tween(0.8, 0, ease.power4Out, (k) => { band = b0 * (1 - k); });
      animate(panel.current, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(16px)" }], 300, 0, "ease-in");
      if (panel.current) panel.current.style.pointerEvents = "none";
    };
    api.current = { close: zoomOut };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && zoomed) zoomOut(); };

    const cvs = renderer.domElement;
    cvs.addEventListener("pointermove", onMove);
    cvs.addEventListener("pointerdown", onDown);
    cvs.addEventListener("pointerup", onUp);
    cvs.addEventListener("pointercancel", onCancel);
    cvs.addEventListener("pointerleave", onLeave);
    window.addEventListener("keydown", onKey);

    // ---------- each frame ----------
    const worldTarget = new THREE.Vector3();
    let frame = 0, running = false, last = performance.now();
    let sidesAt = -1;
    const draw = () => {
      if (!running) return;
      frame = requestAnimationFrame(draw);
      now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // spin (the ball turns), then every screen's place in the oval
      if (phase === "sphere" && !zoomed) {
        velYaw *= 0.94; velPitch *= 0.94;
        accYaw += velYaw; accPitch += velPitch;
        const pYaw = smYaw, pPitch = smPitch;
        smYaw += (accYaw - smYaw) * 0.11; smPitch += (accPitch - smPitch) * 0.11;
        group.quaternion.premultiply(qA.setFromAxisAngle(Y, smYaw - pYaw)).premultiply(qB.setFromAxisAngle(X, smPitch - pPitch));
        if (!touched && !reduced) group.quaternion.premultiply(qA.setFromAxisAngle(autoAxis, 0.001 * dt * 60));
      }
      homes();
      runTweens();

      // counter
      if (phase === "intro" || phase === "wait") {
        if (counterTarget < 100) counterTarget = Math.min(99, Math.max(1, Math.round((loaded / Math.min(10, N)) * 99)));
        counterShown += (counterTarget - counterShown) * Math.min(1, dt * 6);
        if (counter.current) counter.current.textContent = String(Math.round(counterShown)).padStart(3, "0");
      }

      // the intro's circle
      if (introRing) {
        circleAngle += THREE.MathUtils.degToRad(0.5) * circleSpeed * dt * 60;
        planes.slice(0, 10).forEach((p, i) => {
          const a = THREE.MathUtils.degToRad(-90 + i * 36) + circleAngle;
          p.pos.set(Math.cos(a) * px(D.circleR), Math.sin(a) * px(D.circleR), 0);
        });
      }

      // the screens on the oval (and the zoomed one in the middle)
      if (phase === "sphere") {
        const [zw, zh] = (() => {
          if (!zoomed) return [0, 0];
          let h = 0.7 * (H - 290 * band), w = h * zoomed.aspect;
          if (D.phone && w > W - 16) { w = W - 16; h = w / zoomed.aspect; }
          return [w, h];
        })();
        for (const p of planes) {
          const [bw, bh] = box(p, D.plane);
          if (p === zoomed) {
            worldTarget.set(0, px((290 * band) / 2), 0);
            p.pos.lerpVectors(p.home, worldTarget, expand);
            p.w = bw + (zw - bw) * expand;
            p.h = bh + (zh - bh) * expand;
            p.opacity = 1;
          } else {
            p.pos.copy(p.home).multiplyScalar(1 + 0.8 * expand);
            p.w = bw; p.h = bh;
            p.opacity = depthFade(p.depth) * (1 - 0.9 * expand);
          }
        }
      }

      // the side labels step aside while a screen is zoomed (it would run under them)
      if (phase === "sphere" && expand !== sidesAt) { sidesAt = expand; for (const el of [sideL.current?.parentElement, sideR.current?.parentElement]) if (el) el.style.opacity = String(1 - expand); }

      // apply (every screen faces the viewer: the camera looks straight down the z axis)
      for (const p of planes) {
        p.mesh.position.copy(p.pos);
        p.mesh.scale.set(Math.max(1e-4, px(p.w)), Math.max(1e-4, px(p.h)), 1);
        p.mat.opacity = p.opacity;
        p.mesh.visible = p.opacity > 0.001;
      }

      // hover (once per frame, against this frame's positions)
      scene.updateMatrixWorld();
      if (pointer && phase === "sphere" && !down) {
        const hit = pick(pointer.x, pointer.y);
        if (!zoomed && hit !== hovered) { hovered = hit; setCaption(hit); }
        const onZoomed = zoomed !== null && hit === zoomed;
        cvs.style.cursor = hit ? "pointer" : ((pointer.x - W / 2) / (D.rx + D.plane / 2)) ** 2 + ((pointer.y - H / 2) / (D.ry + D.plane / 2)) ** 2 < 1 ? "grab" : "default";
        if (onZoomed !== cursorOn) {
          cursorOn = onZoomed;
          cursor.current?.classList.toggle("is-on", onZoomed);
        }
        const word = overviewOpen ? "Close" : "Overview";
        if (cursor.current && cursor.current.textContent !== word) cursor.current.textContent = word;
      } else if (!pointer && hovered) { hovered = null; setCaption(null); }
      if (down && phase === "sphere") cvs.style.cursor = "grabbing";
      if (!pointer && cursorOn) { cursorOn = false; cursor.current?.classList.remove("is-on"); }
      cur = { x: cur.x + (curTarget.x - cur.x) * 0.18, y: cur.y + (curTarget.y - cur.y) * 0.18 };
      // the label that follows the mouse: phones have none
      if (cursor.current && !touch && cursorOn) cursor.current.style.translate = `${cur.x + 14}px ${cur.y + 14}px`;

      renderer.render(scene, camera);
    };
    // the background video plays only while the section is on screen (and never for reduced motion: its still shows)
    const video = backdrop.current;
    const start = () => {
      if (running) return;
      running = true; last = performance.now(); frame = requestAnimationFrame(draw);
      if (video && !reduced) void video.play().catch(() => undefined);
    };
    const stop = () => { running = false; cancelAnimationFrame(frame); video?.pause(); };

    // draw only while the section is on screen; the intro starts the first time it is well in view
    const io = new IntersectionObserver((entries) => {
      const e = entries[0];
      if (e.isIntersecting) start(); else stop();
      if (phase === "wait" && e.intersectionRatio >= 0.4) { now = performance.now(); startIntro(); }
    }, { threshold: [0, 0.4] });
    io.observe(sec);

    const ro = new ResizeObserver(() => {
      W = host.clientWidth; H = host.clientHeight;
      if (!W || !H) return;
      renderer.setSize(W, H);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      D = dims();
      if (phase === "sphere" && !zoomed) planes.forEach((p) => { [p.w, p.h] = box(p, D.plane); });
    });
    ro.observe(host);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("keydown", onKey);
      cvs.removeEventListener("pointermove", onMove);
      cvs.removeEventListener("pointerdown", onDown);
      cvs.removeEventListener("pointerup", onUp);
      cvs.removeEventListener("pointercancel", onCancel);
      cvs.removeEventListener("pointerleave", onLeave);
      planes.forEach((p) => { p.mat.map?.dispose(); p.mat.dispose(); });
      geometry.dispose();
      renderer.dispose();
      cvs.remove();
      api.current = null;
    };
  }, [items]);

  return (
    <section ref={section} aria-label="Project gallery" className={`gsphere ${geist.variable} ${newsreader.variable}`}>
      {/* the background: Afnan's wave-of-spheres video (luxury-3d/frontend-restart/source/gallery-video/), behind the screens */}
      <video
        ref={backdrop}
        className="gsphere__backdrop"
        src="/video/gallery/background-lit-1600.mp4"
        poster="/images/gallery/background-lit-poster.jpg"
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="gsphere__fade" aria-hidden="true" />
      <div ref={stage} className="gsphere__stage" />
      <div ref={mark} className="gsphere__mark" aria-hidden="true">{wordmark}</div>
      <div className="gsphere__side gsphere__side--l" aria-hidden="true"><span ref={sideL}>{left}</span></div>
      <div className="gsphere__side gsphere__side--r" aria-hidden="true">
        {/* a long title wraps before its "&" so it stays clear of the sphere */}
        <span ref={sideR}>{right.includes(" & ") ? <>{right.split(" & ")[0]}<br />&amp; {right.split(" & ").slice(1).join(" & ")}</> : right}</span>
      </div>
      <div className="gsphere__counter" aria-hidden="true"><span ref={counter}>001</span></div>
      <div className="gsphere__caption-mask" aria-hidden="true">
        <div ref={caption} className="gsphere__caption"><span className="gsphere__caption-title" /><span className="gsphere__caption-sub" /></div>
      </div>
      <p ref={hint} className="gsphere__hint" aria-hidden="true">Drag to explore</p>
      <div ref={cursor} className="gsphere__cursor" aria-hidden="true">Overview</div>
      <div ref={panel} className="gsphere__overview" aria-live="polite">
        {active && (
          <>
            <div className="gsphere__overview-head">
              <p>
                <span className="gsphere__overview-title">{active.title}</span> <span className="gsphere__overview-meta">{active.meta}</span>
              </p>
              <button type="button" className="gsphere__close" onClick={() => api.current?.close()}>Close</button>
            </div>
            <p className="gsphere__overview-text">{active.description}</p>
            <div className="gsphere__tags">
              {active.tags.map((tag) => <span key={tag} className="gsphere__tag">{tag}</span>)}
              <a className="gsphere__tag gsphere__tag--link" href={active.href}>Case study →</a>
              {active.live && <a className="gsphere__tag gsphere__tag--link" href={active.live} target="_blank" rel="noopener noreferrer">Live site ↗</a>}
            </div>
            {active.credit && <p className="gsphere__credit">{active.credit}</p>}
          </>
        )}
      </div>
      {/* for keyboards and screen readers: the same projects as plain links */}
      <ul className="sr-only">
        {[...new Map(items.map((item) => [item.href, item])).values()].map((item) => (
          <li key={item.href}><a href={item.href}>{item.title}: {item.meta}</a></li>
        ))}
      </ul>
    </section>
  );
}
