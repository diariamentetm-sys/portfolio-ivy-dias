export const transitionPalette = {
  lavender: "#d5c9ff",
  lime: "#d6fa19",
  cobalt: "#0728eb",
} as const;

// A pending navigation can outlive a deployment in sessionStorage.
export function transitionColor(input: string): string {
  const color = input.trim().toLowerCase();
  return Object.values(transitionPalette).find(value => value === color)
    ?? transitionPalette.lavender;
}

/** Semantic theme for v2 (values mirror tokens.css). */
export const v2Theme = {
  colors: {
    canvas: "#F3F0E8",
    /** Miro/FigJam-style infinite board surface (work + future hero). */
    board: "#E8E8E6",
    ink: "#222222",
    yellow: "#FFE32B",
    pink: "#FF58A4",
    cyan: "#45CDE2",
    lime: "#C8E66B",
    orange: "#FF8A3D",
  },
  spacing: {
    1: 4,
    2: 8,
    3: 16,
    4: 24,
    5: 48,
    6: 96,
  },
  /** Gutter between Post-its (papers slightly separated, like the reference). */
  pixelGap: 1,
  radius: 0,
  postit: {
    sizeBoost: 0,
    rotateMaxDeg: 1.5,
    offsetMax: 0.65,
    brightnessMax: 0.03,
  },
  nav: {
    about: transitionPalette.lavender,
    testimonials: transitionPalette.lime,
    journal: transitionPalette.lavender,
    contact: transitionPalette.cobalt,
  },
} as const;

export type V2Theme = typeof v2Theme;
