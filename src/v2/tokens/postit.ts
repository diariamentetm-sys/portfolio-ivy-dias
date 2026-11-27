import { v2Theme } from "./theme";

/** Configurable Post-it material tokens (From Post-it to Pixel). */
export const postitTokens = {
  /**
   * Extra size beyond grid unit.
   * Keep ≤ 0 so papers stay separated by pixelGap (reference look).
   */
  sizeBoost: 0,
  /** Max rotation in degrees (deterministic per index). */
  rotateMaxDeg: 1.5,
  /** Max x/y jitter in SVG user units (must stay under half the gap). */
  offsetMax: 0.65,
  /** Max relative brightness delta (−/+). */
  brightnessMax: 0.03,
  /** Soft paper shadow (SVG / CSS) — more visible with separation. */
  shadow: {
    dx: 0.55,
    dy: 1,
    blur: 0.85,
    opacity: 0.32,
  },
  /** CSS shadow for HTML post-its (nav, zoom seed). */
  cssShadow:
    "0.7px 1.4px 2.2px rgba(34, 34, 34, 0.24), 0 0.5px 0 rgba(255,255,255,0.14) inset",
  filterId: "v2-postit-paper",
  filterIdLift: "v2-postit-paper-lift",
} as const;

export type PostitVariation = {
  rotate: number;
  dx: number;
  dy: number;
  brightness: number;
};

/** Deterministic 0..1 from integer seed (stable across renders). */
export function postitUnit(seed: number): number {
  let t = (seed + 1) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function postitVariation(index: number): PostitVariation {
  const r = postitUnit(index * 3 + 1);
  const x = postitUnit(index * 3 + 2);
  const y = postitUnit(index * 3 + 3);
  const b = postitUnit(index * 3 + 4);
  return {
    rotate: (r * 2 - 1) * postitTokens.rotateMaxDeg,
    dx: (x * 2 - 1) * postitTokens.offsetMax,
    dy: (y * 2 - 1) * postitTokens.offsetMax,
    brightness: (b * 2 - 1) * postitTokens.brightnessMax,
  };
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
  return Math.min(255, Math.max(0, Math.round(n)))
    .toString(16)
    .padStart(2, "0");
}

/** Discrete luminance nudge — no artificial gradients. */
export function postitFill(base: string, brightness: number): string {
  const parsed = parseHex(base);
  if (!parsed) return base;
  const lift = brightness >= 0;
  const t = Math.abs(brightness);
  const target = lift ? 255 : 0;
  return `#${toHex(parsed.r + (target - parsed.r) * t)}${toHex(
    parsed.g + (target - parsed.g) * t,
  )}${toHex(parsed.b + (target - parsed.b) * t)}`;
}

export function postitCellStep(unit = 10) {
  return unit + v2Theme.pixelGap;
}

export function postitRectSize(unit = 10) {
  return unit + postitTokens.sizeBoost;
}

/** SVG transform: rotate + jitter around the rect’s center. */
export function postitTransform(
  x: number,
  y: number,
  size: number,
  variation: PostitVariation,
): string {
  const cx = x + size / 2;
  const cy = y + size / 2;
  return `translate(${variation.dx} ${variation.dy}) rotate(${variation.rotate} ${cx} ${cy})`;
}
