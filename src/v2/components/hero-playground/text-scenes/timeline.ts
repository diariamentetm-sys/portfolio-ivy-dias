/** Cancelable absolute timeline: times are seconds from scene start (click). */

export type TimelineOptions = {
  signal: AbortSignal;
  /** 1 = realtime. Debug may seek/pause. */
  timeScale?: number;
  /** If set, freeze the clock at this second (debug `t=`). */
  freezeAt?: number | null;
};

export class Timeline {
  private readonly startedAt: number;
  private readonly signal: AbortSignal;
  private readonly timeScale: number;
  private readonly freezeAt: number | null;
  private clockRaf = 0;
  private tweenRaf = 0;
  private waiters: Array<{ at: number; resolve: () => void; reject: (e: unknown) => void }> =
    [];

  constructor(options: TimelineOptions) {
    this.signal = options.signal;
    this.timeScale = options.timeScale ?? 1;
    this.freezeAt =
      options.freezeAt == null || Number.isNaN(options.freezeAt)
        ? null
        : Math.max(0, options.freezeAt);
    this.startedAt = performance.now();
    this.signal.addEventListener("abort", this.onAbort, { once: true });
    this.tick();
  }

  now(): number {
    if (this.freezeAt != null) return this.freezeAt;
    const elapsed = (performance.now() - this.startedAt) / 1000;
    return elapsed * this.timeScale;
  }

  /** Wait until absolute scene time (seconds from click). */
  waitUntil(seconds: number): Promise<void> {
    if (this.signal.aborted) return Promise.reject(new DOMException("aborted", "AbortError"));
    if (this.freezeAt != null) {
      // Frozen debug frame: resolve immediately once target ≤ freeze.
      if (seconds <= this.freezeAt) return Promise.resolve();
      return new Promise(() => {
        /* park until abort */
      });
    }
    if (this.now() >= seconds) return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      this.waiters.push({ at: seconds, resolve, reject });
      this.waiters.sort((a, b) => a.at - b.at);
    });
  }

  /**
   * Animate from `fromSec` to `toSec` with smoothstep progress on both axes.
   * Calls `onUpdate(p, u)` each frame where p = smoothstep(u).
   */
  async tween(
    fromSec: number,
    toSec: number,
    onUpdate: (p: number, u: number) => void,
  ): Promise<void> {
    if (this.signal.aborted) throw new DOMException("aborted", "AbortError");
    const span = Math.max(0.001, toSec - fromSec);

    if (this.freezeAt != null) {
      // Frozen before this segment — do not apply endpoint side effects later.
      if (this.freezeAt < fromSec) {
        return new Promise(() => {
          /* park until abort */
        });
      }
      const u = Math.max(0, Math.min(1, (this.freezeAt - fromSec) / span));
      onUpdate(smoothstep(u), u);
      // Frozen inside the segment — park so later scene commits do not run.
      if (this.freezeAt < toSec) {
        return new Promise(() => {
          /* park until abort */
        });
      }
      return;
    }

    await this.waitUntil(fromSec);
    await new Promise<void>((resolve, reject) => {
      const step = () => {
        if (this.signal.aborted) {
          reject(new DOMException("aborted", "AbortError"));
          return;
        }
        const u = Math.max(0, Math.min(1, (this.now() - fromSec) / span));
        onUpdate(smoothstep(u), u);
        if (u >= 1) {
          resolve();
          return;
        }
        this.tweenRaf = window.requestAnimationFrame(step);
      };
      this.tweenRaf = window.requestAnimationFrame(step);
    });
  }

  dispose() {
    window.cancelAnimationFrame(this.clockRaf);
    window.cancelAnimationFrame(this.tweenRaf);
    this.signal.removeEventListener("abort", this.onAbort);
    for (const w of this.waiters) {
      w.reject(new DOMException("aborted", "AbortError"));
    }
    this.waiters = [];
  }

  private onAbort = () => {
    this.dispose();
  };

  private tick = () => {
    if (this.signal.aborted) return;
    const t = this.now();
    while (this.waiters.length && this.waiters[0].at <= t) {
      this.waiters.shift()!.resolve();
    }
    if (this.freezeAt == null) {
      this.clockRaf = window.requestAnimationFrame(this.tick);
    }
  };
}

export function smoothstep(u: number) {
  const x = Math.max(0, Math.min(1, u));
  return x * x * (3 - 2 * x);
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
