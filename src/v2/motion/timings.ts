/** Proposed timings from MOTION_SYSTEM — validate on device. */
export const v2Motion = {
  easeImmersive: "cubic-bezier(.77, 0, .18, 1)",
  easeSoft: "cubic-bezier(.33, 1, .68, 1)",
  /** Springy expand for Depoimentos Post-it zoom-in. */
  easeElastic: "cubic-bezier(0.22, 1.2, 0.36, 1)",
  /** Post-it Focus (Depoimentos) — no overshoot. */
  easeFocus: "cubic-bezier(0.22, 1, 0.36, 1)",
  /** North Magnetic circle wipe (open/close). */
  easeCircle: "cubic-bezier(0.65, 0, 0.25, 1)",
  zoomMs: 1100,
  quoteZoomMs: 880,
  circleRevealMs: 800,
  contentEnterDelayMs: 160,
  contentEnterMs: 280,
  hoverMs: 150,
  legendFadeMs: 160,
  introMs: 780,
  mediaZoomMs: 240,
  caseCrossfadeMs: 280,
  reducedMaxMs: 150,
  /** Post-it Focus — mural → reading surface. */
  postitFocusInMs: 800,
  postitFocusOutMs: 700,
  postitFocusSwitchMs: 450,
  postitFocusBackdropMs: 600,
  postitFocusContentMs: 250,
  postitFocusBackdropBlurPx: 8,
  postitFocusBackdropScale: 1.05,
} as const;

export const V2_FROM_ZOOM_KEY = "ivydc-v2-from-zoom";
export const V2_EXIT_ZOOM_KEY = "ivydc-v2-exit-zoom";
export const V2_EXIT_ORIGIN_KEY = "ivydc-v2-exit-origin";

export function markCameFromZoom(color: string) {
  try {
    sessionStorage.setItem(V2_FROM_ZOOM_KEY, color);
  } catch {
    // ignore
  }
}

export function consumeCameFromZoom(): string | null {
  try {
    const value = sessionStorage.getItem(V2_FROM_ZOOM_KEY);
    if (value) sessionStorage.removeItem(V2_FROM_ZOOM_KEY);
    return value;
  } catch {
    return null;
  }
}

export function markExitOrigin(origin: { x: number; y: number }) {
  try {
    sessionStorage.setItem(V2_EXIT_ORIGIN_KEY, JSON.stringify(origin));
  } catch {
    // ignore
  }
}

export function consumeExitOrigin(): { x: number; y: number } | null {
  try {
    const raw = sessionStorage.getItem(V2_EXIT_ORIGIN_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(V2_EXIT_ORIGIN_KEY);
    const parsed = JSON.parse(raw) as { x?: number; y?: number };
    if (typeof parsed?.x !== "number" || typeof parsed?.y !== "number") {
      return null;
    }
    return { x: parsed.x, y: parsed.y };
  } catch {
    return null;
  }
}

export function markExitZoom(
  color: string,
  origin?: { x: number; y: number },
) {
  try {
    sessionStorage.setItem(
      V2_EXIT_ZOOM_KEY,
      JSON.stringify({ color, at: Date.now(), origin }),
    );
  } catch {
    // ignore
  }
}

export function consumeExitZoom(
  maxAgeMs = 8000,
): { color: string; origin?: { x: number; y: number } } | null {
  try {
    const raw = sessionStorage.getItem(V2_EXIT_ZOOM_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(V2_EXIT_ZOOM_KEY);
    const parsed = JSON.parse(raw) as {
      color?: string;
      at?: number;
      origin?: { x: number; y: number };
    };
    if (!parsed?.color || typeof parsed.at !== "number") return null;
    if (Date.now() - parsed.at > maxAgeMs) return null;
    return {
      color: parsed.color,
      origin:
        parsed.origin &&
        typeof parsed.origin.x === "number" &&
        typeof parsed.origin.y === "number"
          ? parsed.origin
          : undefined,
    };
  } catch {
    return null;
  }
}
