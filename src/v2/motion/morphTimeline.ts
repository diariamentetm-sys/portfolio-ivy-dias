/**
 * Pixel Morphing scroll phases per project title.
 * HOLD is an independent interval after formation reaches 100% — never a
 * frozen mid-lerp. Transitions are split across adjacent segments so
 * MORPH_OUT(i) and MORPH_IN(i+1) share one continuous morph (no double-play).
 */

export type MorphPhase = "MORPH_IN" | "HOLD" | "MORPH_OUT";

export type MorphPhaseState = {
  phase: MorphPhase;
  /** 0..1 formation / exit progress. Always 1 during HOLD. */
  morphProgress: number;
  /**
   * Absolute morph t across the shared transition:
   * - MORPH_OUT of i: 0 → 0.5
   * - MORPH_IN of i+1: 0.5 → 1
   * Null during HOLD or when there is no neighbor transition.
   */
  transitionT: number | null;
};

/** Configurable hold window inside each project scroll segment. */
export const morphHold = {
  /** Segment local progress where HOLD begins (MORPH_IN ends). */
  start: 0.15,
  /** Segment local progress where HOLD ends (MORPH_OUT begins). */
  end: 0.85,
} as const;

export function getProjectState(
  progress: number,
  options?: { holdStart?: number; holdEnd?: number },
): MorphPhaseState {
  const holdStart = options?.holdStart ?? morphHold.start;
  const holdEnd = options?.holdEnd ?? morphHold.end;
  const p = Math.min(Math.max(progress, 0), 1);

  if (p < holdStart) {
    const morphProgress = holdStart <= 0 ? 1 : p / holdStart;
    return {
      phase: "MORPH_IN",
      morphProgress,
      transitionT: 0.5 + 0.5 * morphProgress,
    };
  }

  if (p <= holdEnd) {
    return {
      phase: "HOLD",
      morphProgress: 1,
      transitionT: null,
    };
  }

  const span = Math.max(1 - holdEnd, 1e-6);
  const morphProgress = (p - holdEnd) / span;
  return {
    phase: "MORPH_OUT",
    morphProgress,
    transitionT: 0.5 * morphProgress,
  };
}
