export type PaperTone = "lavender" | "lime";

export type PaperVariation = {
  rotate: number;
  scale: number;
  lift: number;
  variant: number;
};

function unit(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/** Deterministic paper variation. Same tile index always renders the same way. */
export function paperVariation(seed: number): PaperVariation {
  const a = unit(seed + 1);
  const b = unit(seed + 2);
  const d = unit(seed + 4);
  return {
    rotate: -1.15 + a * 2.3,
    scale: 1.02 + b * 0.03,
    lift: d * 0.8,
    variant: Math.floor(unit(seed + 5) * 7),
  };
}

export const PAPER_LAVENDER = "#C5B0F4";
export const PAPER_LIME = "#C6F21A";
export const PAPER_SHADOW =
  "0 1px 0 rgba(72, 52, 128, 0.16), 1px 3px 0 rgba(8, 16, 70, 0.12), 2px 7px 10px rgba(4, 10, 48, 0.18)";
