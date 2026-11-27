/** WCAG relative luminance for a #RRGGBB (or #RGB) color. */
export function relativeLuminance(hex: string): number {
  const raw = hex.replace("#", "").trim();
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((ch) => `${ch}${ch}`)
          .join("")
      : raw.padStart(6, "0").slice(0, 6);
  const toLin = (channel: number) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const r = toLin(Number.parseInt(full.slice(0, 2), 16));
  const g = toLin(Number.parseInt(full.slice(2, 4), 16));
  const b = toLin(Number.parseInt(full.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

function parseHex(hex: string): [number, number, number] {
  const raw = hex.replace("#", "").trim();
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((ch) => `${ch}${ch}`)
          .join("")
      : raw.padStart(6, "0").slice(0, 6);
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ];
}

function toHex([r, g, b]: [number, number, number]): string {
  const ch = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

/** Mix two hex colors by weight of `a` (0–1). */
export function mixHex(a: string, b: string, weightA: number): string {
  const w = Math.max(0, Math.min(1, weightA));
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  return toHex([
    ar * w + br * (1 - w),
    ag * w + bg * (1 - w),
    ab * w + bb * (1 - w),
  ]);
}

/**
 * Pick readable foreground for a solid stage/post-it fill.
 * Prefers white when it clears WCAG AA for normal text (4.5:1); else ink.
 */
export function readableOn(
  backgroundHex: string,
  inkHex = "#222222",
  whiteHex = "#ffffff",
): string {
  const whiteRatio = contrastRatio(whiteHex, backgroundHex);
  const inkRatio = contrastRatio(inkHex, backgroundHex);
  if (whiteRatio >= 4.5 && whiteRatio >= inkRatio) return whiteHex;
  if (inkRatio >= 4.5) return inkHex;
  return inkRatio >= whiteRatio ? inkHex : whiteHex;
}

/**
 * Case chrome wants white type. When the stage is too light for AA,
 * darken the bar surface (keep hue) until white hits 4.5:1.
 */
export function chromeBarColors(
  stageHex: string,
  whiteHex = "#ffffff",
): { surface: string; foreground: string } {
  const whiteOk = contrastRatio(whiteHex, stageHex) >= 4.5;
  if (whiteOk) {
    return { surface: stageHex, foreground: whiteHex };
  }

  let lo = 0;
  let hi = 1;
  let best = mixHex(stageHex, "#000000", 0.35);
  for (let i = 0; i < 12; i += 1) {
    const mid = (lo + hi) / 2;
    const candidate = mixHex(stageHex, "#000000", 1 - mid);
    if (contrastRatio(whiteHex, candidate) >= 4.5) {
      best = candidate;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return { surface: best, foreground: whiteHex };
}
