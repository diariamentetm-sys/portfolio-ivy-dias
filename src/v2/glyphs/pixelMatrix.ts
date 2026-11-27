/**
 * Binary glyph matrices for PixelWordmark — lowercase only.
 * 8 rows: ascender (0–1), x-height (2–5), descender (6–7).
 * Rows top→bottom; 1 = filled Post-it.
 */
export type PixelMatrix = readonly (readonly number[])[];

/** Shared blank row helpers keep matrices aligned. */
const _ = 0;
const X = 1;

const a: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [_, X, X, X, _],
  [_, _, _, _, X],
  [_, X, X, X, X],
  [X, _, _, _, X],
  [_, X, X, X, X],
  [_, _, _, _, _],
];

const b: PixelMatrix = [
  [X, _, _, _, _],
  [X, _, _, _, _],
  [X, X, X, X, _],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, X, X, X, _],
  [_, _, _, _, _],
];

const c: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [_, X, X, X, _],
  [X, _, _, _, X],
  [X, _, _, _, _],
  [X, _, _, _, X],
  [_, X, X, X, _],
  [_, _, _, _, _],
];

const d: PixelMatrix = [
  [_, _, _, _, X],
  [_, _, _, _, X],
  [_, X, X, X, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [_, X, X, X, X],
  [_, _, _, _, _],
];

const e: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [_, X, X, X, _],
  [X, _, _, _, X],
  [X, X, X, X, X],
  [X, _, _, _, _],
  [_, X, X, X, _],
  [_, _, _, _, _],
];

const f: PixelMatrix = [
  [_, _, X, X, _],
  [_, X, _, _, _],
  [X, X, X, X, _],
  [_, X, _, _, _],
  [_, X, _, _, _],
  [_, X, _, _, _],
  [_, X, _, _, _],
  [_, _, _, _, _],
];

const g: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [_, X, X, X, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [_, X, X, X, X],
  [_, _, _, _, X],
  [_, X, X, X, _],
];

const h: PixelMatrix = [
  [X, _, _, _, _],
  [X, _, _, _, _],
  [X, X, X, X, _],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [_, _, _, _, _],
];

/** i — pink brand dot on row 0 (handled in wordLayout). */
const i: PixelMatrix = [
  [_, X, _],
  [_, _, _],
  [_, X, _],
  [_, X, _],
  [_, X, _],
  [_, X, _],
  [_, X, _],
  [_, _, _],
];

const k: PixelMatrix = [
  [X, _, _, _, _],
  [X, _, _, _, _],
  [X, _, _, X, _],
  [X, _, X, _, _],
  [X, X, _, _, _],
  [X, _, X, _, _],
  [X, _, _, X, _],
  [_, _, _, _, _],
];

const l: PixelMatrix = [
  [X, _],
  [X, _],
  [X, _],
  [X, _],
  [X, _],
  [X, _],
  [X, X],
  [_, _],
];

const m: PixelMatrix = [
  [_, _, _, _, _, _, _],
  [_, _, _, _, _, _, _],
  [X, X, X, _, X, X, _],
  [X, _, _, X, _, _, X],
  [X, _, _, X, _, _, X],
  [X, _, _, X, _, _, X],
  [X, _, _, X, _, _, X],
  [_, _, _, _, _, _, _],
];

const n: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [X, X, X, X, _],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [_, _, _, _, _],
];

const o: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [_, X, X, X, _],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [_, X, X, X, _],
  [_, _, _, _, _],
];

const p: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [X, X, X, X, _],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, X, X, X, _],
  [X, _, _, _, _],
  [X, _, _, _, _],
];

const r: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [X, _, X, X, _],
  [X, X, _, _, X],
  [X, _, _, _, _],
  [X, _, _, _, _],
  [X, _, _, _, _],
  [_, _, _, _, _],
];

const s: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [_, X, X, X, X],
  [X, _, _, _, _],
  [_, X, X, X, _],
  [_, _, _, _, X],
  [X, X, X, X, _],
  [_, _, _, _, _],
];

const t: PixelMatrix = [
  [_, X, _, _],
  [_, X, _, _],
  [X, X, X, X],
  [_, X, _, _],
  [_, X, _, _],
  [_, X, _, _],
  [_, _, X, X],
  [_, _, _, _],
];

const u: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [_, X, X, X, X],
  [_, _, _, _, _],
];

const v: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [_, X, _, X, _],
  [_, _, X, _, _],
  [_, _, _, _, _],
];

const x: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [X, _, _, _, X],
  [_, X, _, X, _],
  [_, _, X, _, _],
  [_, X, _, X, _],
  [X, _, _, _, X],
  [_, _, _, _, _],
];

const y: PixelMatrix = [
  [_, _, _, _, _],
  [_, _, _, _, _],
  [X, _, _, _, X],
  [X, _, _, _, X],
  [_, X, _, X, _],
  [_, _, X, _, _],
  [_, _, X, _, _],
  [_, X, _, _, _],
];

const SPACE: PixelMatrix = [
  [_],
  [_],
  [_],
  [_],
  [_],
  [_],
  [_],
  [_],
];

const HYPHEN: PixelMatrix = [
  [_, _, _],
  [_, _, _],
  [_, _, _],
  [_, _, _],
  [X, X, X],
  [_, _, _],
  [_, _, _],
  [_, _, _],
];

/** Exclamation for brands like go!PAN. */
const BANG: PixelMatrix = [
  [_, X, _],
  [_, X, _],
  [_, X, _],
  [_, X, _],
  [_, _, _],
  [_, X, _],
  [_, _, _],
  [_, _, _],
];

/** Characters for "ivy dc" + current project display names. */
export const PIXEL_GLYPHS: Record<string, PixelMatrix> = {
  a,
  b,
  c,
  d,
  e,
  f,
  g,
  h,
  i,
  k,
  l,
  m,
  n,
  o,
  p,
  r,
  s,
  t,
  u,
  v,
  x,
  y,
  " ": SPACE,
  "-": HYPHEN,
  "!": BANG,
};

/** Dot on the letter i — brand accent (row 0 of glyph). */
export const I_DOT_COLOR_KEY = "pink" as const;

export function normalizeWordmarkText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
