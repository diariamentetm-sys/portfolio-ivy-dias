import trajetorias from "./trajetorias.json";
import { lerp, smoothstep } from "./timeline";

export type SceneId = "stakeholder" | "designer" | "juridico";

export type PathPoint = readonly [number, number, number];

export const TRAJETORIAS = trajetorias;

const REF_CX = trajetorias.subtitleCenter[0];
const REF_CY = trajetorias.subtitleCenter[1];
const REF_W = trajetorias.subtitleWidth;
const REF_LINE = 22;
const LABEL_PAD = 96;

export type SubtitleMetrics = {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  lineHeight: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export type LayerSize = { width: number; height: number };

export function measureSubtitle(
  el: HTMLElement,
  layer: HTMLElement,
): SubtitleMetrics {
  const sr = el.getBoundingClientRect();
  const lr = layer.getBoundingClientRect();
  const left = sr.left - lr.left;
  const top = sr.top - lr.top;
  const width = sr.width;
  const height = sr.height;
  const styles = window.getComputedStyle(el);
  const lineHeight =
    parseFloat(styles.lineHeight) ||
    parseFloat(styles.fontSize) * 1.2 ||
    REF_LINE;
  return {
    centerX: left + width / 2,
    centerY: top + height / 2,
    width,
    height,
    lineHeight,
    left,
    top,
    right: left + width,
    bottom: top + height,
  };
}

/** Map a reference path point into the decorative layer. */
export function mapPathPoint(
  x: number,
  y: number,
  metrics: SubtitleMetrics,
  layer: LayerSize,
): { x: number; y: number } {
  const internalX =
    x >= REF_CX - REF_W * 0.55 && x <= REF_CX + REF_W * 0.55;
  const internalY = y >= REF_CY - 80 && y <= REF_CY + 80;

  let mappedX: number;
  let mappedY: number;

  if (internalX || internalY) {
    mappedX = metrics.centerX + (x - REF_CX) * (metrics.width / REF_W);
    mappedY =
      metrics.centerY + (y - REF_CY) * (metrics.lineHeight / REF_LINE);
  } else {
    // Anchor external points to the equivalent hero edge.
    const nx = x / trajetorias.referenceSize[0];
    const ny = y / trajetorias.referenceSize[1];
    mappedX = nx * layer.width;
    mappedY = ny * layer.height;
  }

  // Keep exit labels on-screen: clamp with label width.
  mappedX = Math.max(-LABEL_PAD, Math.min(layer.width + LABEL_PAD, mappedX));
  mappedY = Math.max(-40, Math.min(layer.height + 40, mappedY));

  // Narrow screens: keep label on free side when near edges.
  if (layer.width < 520 && mappedX > layer.width * 0.72) {
    mappedX = Math.min(mappedX, layer.width - 8);
  }

  return { x: mappedX, y: mappedY };
}

export function pathFor(id: SceneId): PathPoint[] {
  return trajetorias.paths[id] as unknown as PathPoint[];
}

/** Interpolate cursor along path keypoints between fromSec and toSec. */
export function cursorAlongPath(
  path: PathPoint[],
  fromSec: number,
  toSec: number,
  nowSec: number,
  metrics: SubtitleMetrics,
  layer: LayerSize,
  opts?: { arc?: boolean },
): { x: number; y: number } {
  const a = pointAtOrBefore(path, fromSec);
  const b = pointAtOrBefore(path, toSec);
  const u =
    toSec <= fromSec
      ? 1
      : Math.max(0, Math.min(1, (nowSec - fromSec) / (toSec - fromSec)));
  const p = smoothstep(u);
  const from = mapPathPoint(a[1], a[2], metrics, layer);
  const to = mapPathPoint(b[1], b[2], metrics, layer);
  let x = lerp(from.x, to.x, p);
  let y = lerp(from.y, to.y, p);
  if (opts?.arc) {
    const scale = metrics.lineHeight / REF_LINE;
    y -= 16 * Math.sin(Math.PI * p) * scale;
  }
  return { x, y };
}

export function pointAtOrBefore(path: PathPoint[], sec: number): PathPoint {
  let best = path[0];
  for (const pt of path) {
    if (pt[0] <= sec + 1e-6) best = pt;
    else break;
  }
  return best;
}

export function pointAtOrAfter(path: PathPoint[], sec: number): PathPoint {
  for (const pt of path) {
    if (pt[0] >= sec - 1e-6) return pt;
  }
  return path[path.length - 1];
}
