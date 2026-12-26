import {
  cursorAlongPath,
  mapPathPoint,
  pathFor,
  pointAtOrAfter,
  pointAtOrBefore,
  type SceneId,
  type SubtitleMetrics,
} from "./coords";
import { lerp, smoothstep, type Timeline } from "./timeline";

export type SceneLocale = "pt" | "en";

export type SceneApi = {
  timeline: Timeline;
  metrics: SubtitleMetrics;
  layerSize: { width: number; height: number };
  locale: SceneLocale;
  reducedMotion: boolean;
  setCursor: (state: {
    x: number;
    y: number;
    visible: boolean;
    labelSide?: "left" | "right";
  }) => void;
  /** Hide semantic subtitle, show absolute clone; returns cleanup helpers. */
  takeoverSubtitle: () => {
    clone: HTMLElement;
    setText: (text: string) => void;
    setOffsetX: (px: number) => void;
    setOpacity: (o: number) => void;
    restore: () => void;
  };
  setSelection: (box: {
    left: number;
    top: number;
    width: number;
    height: number;
    visible: boolean;
  } | null) => void;
  setGuides: (
    state: {
      visible: boolean;
      offsetPx: number;
      boxLeft: number;
      boxTop: number;
      boxWidth: number;
      boxHeight: number;
    } | null,
  ) => void;
  setRedactions: (
    bars: Array<{
      id: string;
      left: number;
      top: number;
      width: number;
      height: number;
      opacity?: number;
    }>,
  ) => void;
  setOverlayText: (
    state: {
      text: string;
      left: number;
      top: number;
      visible: boolean;
      caret?: boolean;
    } | null,
  ) => void;
  setCtrlZ: (visible: boolean, x: number, y: number) => void;
};

function pathMove(
  api: SceneApi,
  id: SceneId,
  fromSec: number,
  toSec: number,
  opts?: { arc?: boolean },
) {
  const path = pathFor(id);
  return api.timeline.tween(fromSec, toSec, (p) => {
    // Recompute from endpoints with same smoothstep already applied as p.
    const a = pointAtOrBefore(path, fromSec);
    const b = pointAtOrBefore(path, toSec);
    const from = mapPathPoint(a[1], a[2], api.metrics, api.layerSize);
    const to = mapPathPoint(b[1], b[2], api.metrics, api.layerSize);
    let x = lerp(from.x, to.x, p);
    let y = lerp(from.y, to.y, p);
    if (opts?.arc) {
      const scale = api.metrics.lineHeight / 22;
      y -= 16 * Math.sin(Math.PI * p) * scale;
    }
    const labelSide =
      x > api.layerSize.width * 0.72 && api.layerSize.width < 560
        ? "left"
        : "right";
    api.setCursor({ x, y, visible: true, labelSide });
  });
}

async function holdAt(api: SceneApi, id: SceneId, sec: number) {
  const pt = pointAtOrBefore(pathFor(id), sec);
  const pos = mapPathPoint(pt[1], pt[2], api.metrics, api.layerSize);
  api.setCursor({
    x: pos.x,
    y: pos.y,
    visible: true,
    labelSide:
      pos.x > api.layerSize.width * 0.72 && api.layerSize.width < 560
        ? "left"
        : "right",
  });
  await api.timeline.waitUntil(sec);
}

/** Reduced-motion: brief static beat, no travel/typing. */
async function reducedBeat(api: SceneApi, labelHint: string) {
  const m = api.metrics;
  api.setCursor({
    x: m.centerX + m.width * 0.35,
    y: m.centerY,
    visible: true,
  });
  const sub = api.takeoverSubtitle();
  sub.setText(labelHint);
  await api.timeline.waitUntil(1.2);
  sub.restore();
  api.setCursor({ x: 0, y: 0, visible: false });
  await api.timeline.waitUntil(1.6);
}

export async function runStakeholder(api: SceneApi) {
  const phrase =
    api.locale === "en"
      ? "Can we just say ‘Designer’?"
      : "Pode deixar só “Designer”?";
  const short = "Designer";

  if (api.reducedMotion) {
    await reducedBeat(api, short);
    return;
  }

  const id: SceneId = "stakeholder";
  const m = api.metrics;

  await api.timeline.waitUntil(2);
  await pathMove(api, id, 2, 2.65, { arc: true });
  await holdAt(api, id, 2.87);

  // Selection drag R→L
  const startSel = mapPathPoint(627, 360, m, api.layerSize);
  const endSel = mapPathPoint(230, 360, m, api.layerSize);
  await api.timeline.tween(2.87, 3.36, (p) => {
    const x = lerp(startSel.x, endSel.x, p);
    const y = lerp(startSel.y, endSel.y, p);
    api.setCursor({ x, y, visible: true });
    const left = Math.min(x, startSel.x);
    const right = Math.max(x, startSel.x);
    api.setSelection({
      left,
      top: m.top - 2,
      width: Math.max(4, right - left),
      height: m.height + 4,
      visible: true,
    });
  });
  await holdAt(api, id, 3.52);
  api.setSelection(null);

  const sub = api.takeoverSubtitle();
  sub.setOpacity(0);
  // Type centered phrase — origin fixed at final centered left.
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const style = window.getComputedStyle(sub.clone);
  if (ctx) {
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  }
  const fullWidth = ctx?.measureText(phrase).width ?? m.width * 0.85;
  const originLeft = m.centerX - fullWidth / 2;
  const originTop = m.top;

  api.setOverlayText({
    text: "",
    left: originLeft,
    top: originTop,
    visible: true,
    caret: true,
  });

  const cps = 24;
  const typeStart = 3.52;
  const typeDur = phrase.length / cps;
  await api.timeline.tween(typeStart, typeStart + typeDur, (_p, u) => {
    const n = Math.min(phrase.length, Math.floor(u * phrase.length));
    const now = api.timeline.now();
    api.setOverlayText({
      text: phrase.slice(0, n),
      left: originLeft,
      top: originTop,
      visible: true,
      caret: now < 4.7,
    });
    // Keep cursor near typing end
    const typed = phrase.slice(0, n);
    const tw = ctx?.measureText(typed).width ?? n * 7;
    api.setCursor({
      x: originLeft + tw + 8,
      y: originTop + m.lineHeight * 0.7,
      visible: true,
    });
  });
  api.setOverlayText({
    text: phrase,
    left: originLeft,
    top: originTop,
    visible: true,
    caret: false,
  });
  await holdAt(api, id, 5.55);

  // Only "Designer"
  const shortW = ctx?.measureText(short).width ?? 70;
  api.setOverlayText({
    text: short,
    left: m.centerX - shortW / 2,
    top: originTop,
    visible: true,
    caret: false,
  });
  await pathMove(api, id, 5.55, 5.85);
  await holdAt(api, id, 6.65);

  // Restore + Ctrl+Z
  api.setOverlayText(null);
  sub.restore();
  api.setCtrlZ(true, m.centerX, m.bottom + 10);
  await pathMove(api, id, 6.85, 7.7, { arc: true });
  api.setCtrlZ(false, 0, 0);
  api.setCursor({ x: 0, y: 0, visible: false });
  await api.timeline.waitUntil(9);
}

export async function runDesigner(api: SceneApi) {
  if (api.reducedMotion) {
    await reducedBeat(api, api.locale === "en" ? "0 px" : "0 px");
    return;
  }

  const id: SceneId = "designer";
  const m = api.metrics;

  await api.timeline.waitUntil(2);
  await pathMove(api, id, 2, 2.7, { arc: true });
  await holdAt(api, id, 2.9);

  // Keep semantic subtitle intact for the first ~2.9s; clone only while dragging.
  const sub = api.takeoverSubtitle();

  const showGuides = (offsetPx: number) => {
    api.setGuides({
      visible: true,
      offsetPx: Math.round(offsetPx),
      boxLeft: m.left + offsetPx,
      boxTop: m.top - 6,
      boxWidth: m.width,
      boxHeight: m.height + 12,
    });
    sub.setOffsetX(offsetPx);
  };

  showGuides(0);
  await holdAt(api, id, 3);

  await api.timeline.tween(3, 3.45, (p) => {
    const ox = lerp(0, 13, p);
    showGuides(ox);
    const pos = cursorAlongPath(
      pathFor(id),
      3,
      3.45,
      3 + p * 0.45,
      m,
      api.layerSize,
    );
    // Use tween endpoints from path
    const a = mapPathPoint(466, 360, m, api.layerSize);
    const b = mapPathPoint(479, 360, m, api.layerSize);
    api.setCursor({
      x: lerp(a.x, b.x, p),
      y: lerp(a.y, b.y, p),
      visible: true,
    });
    void pos;
  });

  await api.timeline.tween(3.45, 3.89, (p) => {
    const ox = lerp(13, -1, p);
    showGuides(ox);
    const a = mapPathPoint(479, 360, m, api.layerSize);
    const b = mapPathPoint(465, 360, m, api.layerSize);
    api.setCursor({
      x: lerp(a.x, b.x, p),
      y: lerp(a.y, b.y, p),
      visible: true,
    });
  });
  showGuides(-1);
  await holdAt(api, id, 4.27);

  api.setGuides(null);
  // Keep −1 px error without guides
  sub.setOffsetX(-1);

  await pathMove(api, id, 4.27, 4.92, { arc: true });
  await holdAt(api, id, 5.38);

  await pathMove(api, id, 5.38, 5.8);
  showGuides(-1);
  await holdAt(api, id, 6.05);

  await api.timeline.tween(6.05, 6.23, (p) => {
    const ox = lerp(-1, 0, p);
    showGuides(ox);
    const a = mapPathPoint(465, 360, m, api.layerSize);
    const b = mapPathPoint(466, 360, m, api.layerSize);
    api.setCursor({
      x: lerp(a.x, b.x, p),
      y: lerp(a.y, b.y, p),
      visible: true,
    });
  });
  showGuides(0);
  await holdAt(api, id, 6.85);

  api.setGuides(null);
  sub.setOffsetX(0);
  await pathMove(api, id, 6.85, 7.7, { arc: true });
  sub.restore();
  api.setCursor({ x: 0, y: 0, visible: false });
  await api.timeline.waitUntil(9);
}

export async function runJuridico(api: SceneApi) {
  const notice =
    api.locale === "en" ? "[ confidential ]" : "[ sigiloso ]";

  if (api.reducedMotion) {
    await reducedBeat(api, notice);
    return;
  }

  const id: SceneId = "juridico";
  const m = api.metrics;
  const barH = Math.max(m.lineHeight + 4, 18);
  const barTop = m.centerY - barH / 2;

  await api.timeline.waitUntil(2);
  await pathMove(api, id, 2, 2.62, { arc: true });
  await holdAt(api, id, 2.8);

  const leftEdge = m.left;
  const rightEdge = m.right;
  await api.timeline.tween(2.8, 3.42, (p) => {
    const width = lerp(8, m.width + 12, p);
    api.setRedactions([
      {
        id: "main",
        left: leftEdge - 6,
        top: barTop,
        width,
        height: barH,
      },
    ]);
    api.setCursor({
      x: leftEdge - 6 + width,
      y: m.centerY,
      visible: true,
    });
  });
  api.setRedactions([
    {
      id: "main",
      left: leftEdge - 6,
      top: barTop,
      width: m.width + 12,
      height: barH,
    },
  ]);

  await api.timeline.waitUntil(3.84);
  const noticeTop = m.centerY + 29 - m.lineHeight / 2;
  api.setOverlayText({
    text: notice,
    left: m.centerX,
    top: noticeTop,
    visible: true,
    caret: false,
  });
  // Center via transform in layer CSS — set left as center
  const noticeElStyle = { center: true as const };

  await pathMove(api, id, 3.86, 4.82);
  await holdAt(api, id, 5.18);
  void noticeElStyle;
  void rightEdge;

  // Measure notice width approximately
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const subtitle = document.querySelector("[data-scene-subtitle], .v2-hero-roles");
    const style = getComputedStyle(subtitle ?? document.body);
    ctx.font = `600 ${style.fontSize} ${style.fontFamily}`;
  }
  const noticeW = (ctx?.measureText(notice).width ?? 110) + 12;
  const noticeLeft = m.centerX - noticeW / 2;

  await holdAt(api, id, 5.38);
  await api.timeline.tween(5.38, 5.68, (p) => {
    const w = lerp(8, noticeW, p);
    api.setRedactions([
      {
        id: "main",
        left: leftEdge - 6,
        top: barTop,
        width: m.width + 12,
        height: barH,
      },
      {
        id: "notice",
        left: noticeLeft,
        top: noticeTop - 2,
        width: w,
        height: barH - 2,
      },
    ]);
    api.setCursor({
      x: noticeLeft + w,
      y: noticeTop + barH / 2,
      visible: true,
    });
  });

  // Exit + collapse run on one clock (timeline has a single tween RAF).
  await api.timeline.tween(6.52, 7.38, (p, u) => {
    const t = 6.52 + u * (7.38 - 6.52);
    const a = pointAtOrBefore(pathFor(id), 6.52);
    const b = pointAtOrBefore(pathFor(id), 7.38);
    const from = mapPathPoint(a[1], a[2], m, api.layerSize);
    const to = mapPathPoint(b[1], b[2], m, api.layerSize);
    const scale = m.lineHeight / 22;
    api.setCursor({
      x: lerp(from.x, to.x, p),
      y: lerp(from.y, to.y, p) - 16 * Math.sin(Math.PI * p) * scale,
      visible: true,
    });

    if (t >= 6.62) {
      api.setOverlayText(null);
    }

    if (t < 6.62) {
      api.setRedactions([
        {
          id: "main",
          left: leftEdge - 6,
          top: barTop,
          width: m.width + 12,
          height: barH,
        },
        {
          id: "notice",
          left: noticeLeft,
          top: noticeTop - 2,
          width: noticeW,
          height: barH - 2,
        },
      ]);
    } else if (t < 6.85) {
      const cp = smoothstep((t - 6.62) / (6.85 - 6.62));
      api.setRedactions([
        {
          id: "main",
          left: leftEdge - 6,
          top: barTop,
          width: m.width + 12,
          height: barH,
        },
        {
          id: "notice",
          left: noticeLeft,
          top: noticeTop - 2,
          width: Math.max(0, lerp(noticeW, 0, cp)),
          height: barH - 2,
        },
      ]);
    } else if (t < 7.1) {
      const cp = smoothstep((t - 6.85) / (7.1 - 6.85));
      api.setRedactions([
        {
          id: "main",
          left: leftEdge - 6,
          top: barTop,
          width: Math.max(0, lerp(m.width + 12, 0, cp)),
          height: barH,
        },
      ]);
    } else {
      api.setRedactions([]);
    }
  });
  api.setRedactions([]);
  api.setOverlayText(null);
  api.setCursor({ x: 0, y: 0, visible: false });
  await api.timeline.waitUntil(9);
}

export const SCENE_META: Record<
  SceneId,
  { color: string; label: (locale: SceneLocale) => string; run: (api: SceneApi) => Promise<void> }
> = {
  stakeholder: {
    color: "#C49AFF",
    label: () => "Product Manager",
    run: runStakeholder,
  },
  designer: {
    color: "#FF91BC",
    label: () => "Designer",
    run: runDesigner,
  },
  juridico: {
    color: "#FFAD69",
    label: (locale) => (locale === "en" ? "Legal" : "Jurídico"),
    run: runJuridico,
  },
};

// silence unused import if tree-shaken oddly
void pointAtOrAfter;
