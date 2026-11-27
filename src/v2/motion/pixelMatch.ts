import type { LayoutCell } from "../glyphs/wordLayout";

export type MatchedPixel = {
  from: LayoutCell | null;
  to: LayoutCell | null;
};

/**
 * Stable spatial pairing for word morphs.
 * Sort both layouts, then nearest-neighbor with a short-range preference
 * so paths don’t cross and scramble the letterforms.
 */
export function matchPixels(
  fromCells: LayoutCell[],
  toCells: LayoutCell[],
): MatchedPixel[] {
  const sortedFrom = [...fromCells].sort((a, b) => a.y - b.y || a.x - b.x);
  const sortedTo = [...toCells].sort((a, b) => a.y - b.y || a.x - b.x);
  const usedTo = new Set<number>();
  const pairs: MatchedPixel[] = [];

  for (let i = 0; i < sortedFrom.length; i++) {
    const from = sortedFrom[i];
    // Prefer a nearby unused target around the same rank (keeps strokes coherent).
    const windowStart = Math.max(0, i - 8);
    const windowEnd = Math.min(sortedTo.length, i + 9);
    let best: { index: number; dist: number } | null = null;

    for (let j = windowStart; j < windowEnd; j++) {
      if (usedTo.has(j)) continue;
      const to = sortedTo[j];
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const dist = dx * dx + dy * dy;
      if (!best || dist < best.dist) best = { index: j, dist };
    }

    if (!best) {
      for (let j = 0; j < sortedTo.length; j++) {
        if (usedTo.has(j)) continue;
        const to = sortedTo[j];
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = dx * dx + dy * dy;
        if (!best || dist < best.dist) best = { index: j, dist };
      }
    }

    if (best) {
      usedTo.add(best.index);
      pairs.push({ from, to: sortedTo[best.index] });
    } else {
      pairs.push({ from, to: null });
    }
  }

  for (let j = 0; j < sortedTo.length; j++) {
    if (usedTo.has(j)) continue;
    pairs.push({ from: null, to: sortedTo[j] });
  }

  return pairs;
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function lerpColor(a: string, b: string, t: number) {
  const pa = parseHex(a);
  const pb = parseHex(b);
  if (!pa || !pb) return t < 0.5 ? a : b;
  const r = Math.round(lerp(pa.r, pb.r, t));
  const g = Math.round(lerp(pa.g, pb.g, t));
  const bl = Math.round(lerp(pa.b, pb.b, t));
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

function parseHex(value: string) {
  const hex = value.replace("#", "");
  if (hex.length !== 6) return null;
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
  };
}

function toHex(n: number) {
  return n.toString(16).padStart(2, "0");
}

/** Smoothstep for morph easing within a segment. */
export function smoothstep(t: number) {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
}

/** Smootherstep — softer acceleration for title morphs. */
export function smootherstep(t: number) {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
