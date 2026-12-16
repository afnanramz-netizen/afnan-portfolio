/**
 * A small tween runner, standing in for the handful of GSAP tweens the original uses (the opening, reset view, zoom).
 * Time-based, driven by the engine's own frame loop, so it stops when the engine stops. No dependency.
 */

export type Ease = (t: number) => number;

/** The same curves GSAP calls power1.out, power2.out, power3.inOut (and "none"). */
export const EASE = {
  none: (t: number) => t,
  power1Out: (t: number) => 1 - (1 - t),
  power2Out: (t: number) => 1 - (1 - t) * (1 - t),
  power3Out: (t: number) => 1 - Math.pow(1 - t, 3),
  power3InOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
} as const;

interface Job {
  obj: Record<string, number>;
  key: string;
  from: number;
  to: number;
  duration: number;
  delay: number;
  ease: Ease;
  t: number;
  onComplete?: () => void;
}

export class Tweens {
  private jobs: Job[] = [];

  /** Animate numbers on `obj`. Starting a tween on a key that is already animating replaces it (like GSAP's overwrite: "auto"). */
  to<T extends object>(
    obj: T,
    props: Partial<Record<keyof T, number>>,
    opts: { duration: number; delay?: number; ease?: Ease; onComplete?: () => void },
  ): void {
    const target = obj as unknown as Record<string, number>;
    const keys = Object.keys(props);
    keys.forEach((key, i) => {
      this.kill(obj, key);
      this.jobs.push({
        obj: target,
        key,
        from: target[key],
        to: (props as Record<string, number>)[key],
        duration: Math.max(1e-6, opts.duration),
        delay: opts.delay ?? 0,
        ease: opts.ease ?? EASE.none,
        t: 0,
        onComplete: i === keys.length - 1 ? opts.onComplete : undefined,
      });
    });
  }

  kill(obj: object, key?: string): void {
    this.jobs = this.jobs.filter((j) => !(j.obj === (obj as unknown) && (key === undefined || j.key === key)));
  }

  /** Jump every running tween to its end (used to skip the opening). */
  finishAll(): void {
    const done = this.jobs;
    this.jobs = [];
    for (const j of done) {
      j.obj[j.key] = j.to;
      j.onComplete?.();
    }
  }

  get active(): number {
    return this.jobs.length;
  }

  update(dt: number): void {
    if (!this.jobs.length) return;
    const finished: Job[] = [];
    for (const j of this.jobs) {
      if (j.delay > 0) {
        j.delay -= dt;
        if (j.delay > 0) continue;
        j.t += -j.delay;
        j.delay = 0;
      } else {
        j.t += dt;
      }
      const k = Math.min(1, j.t / j.duration);
      j.obj[j.key] = j.from + (j.to - j.from) * j.ease(k);
      if (k >= 1) finished.push(j);
    }
    if (finished.length) {
      this.jobs = this.jobs.filter((j) => !finished.includes(j));
      finished.forEach((j) => j.onComplete?.());
    }
  }

  clear(): void {
    this.jobs = [];
  }
}
