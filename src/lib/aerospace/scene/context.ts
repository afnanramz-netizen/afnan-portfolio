import type * as THREE from "three";
import type { AppStore, Motion } from "../state";
import type { Tweens } from "../tween";

/** What every part of the scene receives each frame. */
export interface FrameCtx {
  motion: Motion;
  app: AppStore;
  /** seconds since the last frame, capped at 0.05 like the original */
  dt: number;
  /** the same, uncapped */
  rawDt: number;
  /** seconds since the engine started (drives shader time) */
  time: number;
  /** size of the stage in CSS pixels */
  width: number;
  height: number;
  camera: THREE.PerspectiveCamera;
  tweens: Tweens;
}

/** Everything in the scene that draws or animates implements this. */
export interface SceneModule {
  update(ctx: FrameCtx): void;
  dispose(): void;
}
