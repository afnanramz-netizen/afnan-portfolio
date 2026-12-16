/**
 * State of the engine experience. Two kinds, as in the original Afnan Aerospace Titanium:
 *  - `AppState`: coarse and React-visible (hover, selection, camera mode). Changes a few times a second at most.
 *  - `Motion`: per-frame numbers written by the scene (a plain object, so 60 fps updates never go through React).
 * Unlike the original, nothing here is a module-level singleton: every running engine owns its own copy, so it can be
 * mounted, unmounted and mounted again without leaking state.
 */

import type { CamMode, HotPart, Tier } from "./types";

export type Phase = "loading" | "intro" | "live";

export interface AppState {
  phase: Phase;
  /** 0 to 1, how much of the engine has been built */
  progress: number;
  hover: HotPart | null;
  selected: HotPart | null;
  /** the fan and the compressor stop turning */
  paused: boolean;
  /** which story sequence is in view: 0 hero, 1 to 4 the scenes, 5 the closing frame */
  sequence: number;
  dragging: boolean;
  reducedMotion: boolean;
  tier: Tier;
  camMode: CamMode;
}

export interface MarkerPose {
  x: number;
  y: number;
  /** 0 to 1, how squarely the part faces the camera */
  facing: number;
}

export interface Motion {
  /** story position the scene is heading for (already eased like the original's scrubbed scroll), and its smoothed twin */
  target: number;
  u: number;
  /** opening: light and reveal ramp from 0 to 1 */
  light: number;
  reveal: number;
  /** 0 = opening playing, 1 = immediate control */
  control: number;
  /** turntable yaw from dragging, and its momentum */
  yaw: number;
  yawVel: number;
  /** vertical drag moves the camera's elevation, within limits */
  elev: number;
  elevVel: number;
  /** pointer, normalised -1..1, and its smoothed twin */
  mx: number;
  my: number;
  sx: number;
  sy: number;
  /** pointer in pixels, relative to the engine's stage */
  px: number;
  py: number;
  dragging: boolean;
  /** interactive camera: orbit offsets applied on top of the story pose, blended in and out by camBlend */
  camBlend: number;
  orbitAz: number;
  orbitEl: number;
  orbitDist: number;
  orbitAzVel: number;
  orbitElVel: number;
  /** 0..1 toward a selected part's close-up */
  focus: number;
  /** story drivers, derived from `u` each frame */
  explode: number;
  mech: number;
  net: number;
  soft: number;
  show: number;
  digital: number;
  /** world Z of the front that turns metal into grid */
  scan: number;
  /** dissolve of the grid into the ring */
  fade: number;
  guides: number;
  labelA: number;
  floor: number;
  paths: number;
  outro: number;
  /** how fast the story is moving, in scenes per second */
  uVel: number;
  /** rotor angles and speed */
  fanAngle: number;
  compAngle: number;
  fanSpin: number;
  /** module label and marker positions on screen (CSS pixels inside the stage), written by the engine each frame */
  labels: Record<string, { x: number; y: number; a: number }>;
  markers: Record<HotPart, MarkerPose>;
}

export function createMotion(): Motion {
  return {
    target: 0, u: 0, light: 0, reveal: 0, control: 0,
    yaw: 0, yawVel: 0, elev: 0, elevVel: 0,
    mx: 0, my: 0, sx: 0, sy: 0, px: -999, py: -999, dragging: false,
    camBlend: 0, orbitAz: 0, orbitEl: 0, orbitDist: 0, orbitAzVel: 0, orbitElVel: 0,
    focus: 0,
    explode: 0, mech: 1, net: 0, soft: 0, show: 0, digital: 0, scan: 99, fade: 0, guides: 0, labelA: 0, floor: 0, paths: 0, outro: 0, uVel: 0,
    fanAngle: 0, compAngle: 0, fanSpin: 0,
    labels: {},
    markers: {
      fan: { x: 0, y: 0, facing: 0 },
      compressor: { x: 0, y: 0, facing: 0 },
      spinner: { x: 0, y: 0, facing: 0 },
      housing: { x: 0, y: 0, facing: 0 },
    },
  };
}

/** A tiny observable store for AppState (what React reads through useSyncExternalStore). */
export class AppStore {
  private state: AppState;
  private listeners = new Set<() => void>();

  constructor(initial: AppState) {
    this.state = initial;
  }

  get = (): AppState => this.state;

  set(patch: Partial<AppState>): void {
    let changed = false;
    for (const k of Object.keys(patch) as (keyof AppState)[]) {
      if (this.state[k] !== patch[k]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}

export function createAppStore(opts: { tier: Tier; reducedMotion: boolean }): AppStore {
  return new AppStore({
    phase: "loading",
    progress: 0,
    hover: null,
    selected: null,
    paused: opts.reducedMotion,
    sequence: 0,
    dragging: false,
    reducedMotion: opts.reducedMotion,
    tier: opts.tier,
    camMode: "cinematic",
  });
}

/** The original's rule for which quality level a device gets: touch, a short side under 600 px, or 2 cores or fewer = low. */
export function detectTier(): Tier {
  if (typeof window === "undefined") return "high";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const cores = navigator.hardwareConcurrency ?? 4;
  return coarse || small || cores <= 2 ? "low" : "high";
}
