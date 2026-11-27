import { postitUnit } from "./postit";

/**
 * Physical Post-it material matched to the yellow-paper reference (POC B).
 * Clear glyph + hand-placed micro irregularity. Deterministic per index.
 */
export const postitPhysical = {
  /**
   * Paper slightly smaller than step so most neighbors show a thin gap;
   * offset then closes some gaps / creates soft overlaps (reference look).
   */
  sizeBoost: -0.35,
  rotateMaxDeg: 2.4,
  offsetMax: 1.15,
  brightnessMax: 0.035,
  scaleJitter: 0.045,
  shadow: {
    dx: 0.55,
    dy: 0.85,
    blur: 0.7,
    opacity: 0.18,
  },
  filterId: "v2-postit-physical",
} as const;

export type PostitPhysicalVariation = {
  rotate: number;
  dx: number;
  dy: number;
  brightness: number;
  scale: number;
};

export function postitPhysicalVariation(index: number): PostitPhysicalVariation {
  const r = postitUnit(index * 7 + 1);
  const x = postitUnit(index * 7 + 2);
  const y = postitUnit(index * 7 + 3);
  const b = postitUnit(index * 7 + 4);
  const s = postitUnit(index * 7 + 5);
  return {
    rotate: (r * 2 - 1) * postitPhysical.rotateMaxDeg,
    dx: (x * 2 - 1) * postitPhysical.offsetMax,
    dy: (y * 2 - 1) * postitPhysical.offsetMax,
    brightness: (b * 2 - 1) * postitPhysical.brightnessMax,
    scale: 1 + (s * 2 - 1) * postitPhysical.scaleJitter,
  };
}

export function postitPhysicalSize(unit = 10) {
  return unit + postitPhysical.sizeBoost;
}

/** Translate + rotate + scale around paper center. */
export function postitPhysicalTransform(
  x: number,
  y: number,
  size: number,
  variation: PostitPhysicalVariation,
): string {
  const cx = x + size / 2;
  const cy = y + size / 2;
  return [
    `translate(${variation.dx} ${variation.dy})`,
    `rotate(${variation.rotate} ${cx} ${cy})`,
    `translate(${cx} ${cy}) scale(${variation.scale}) translate(${-cx} ${-cy})`,
  ].join(" ");
}
