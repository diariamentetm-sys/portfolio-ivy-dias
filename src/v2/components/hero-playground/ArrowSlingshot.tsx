import { useEffect, useMemo, useRef } from "react";
import { v2Theme } from "../../tokens/theme";

type ConnectorSlingshotProps = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  durationMs: number;
  ink?: string;
  strokeWidth?: number;
  onComplete: () => void;
};

type Vec = { x: number; y: number };

const POINT_COUNT = 88;

const PHASE = {
  contractEnd: 200,
  unrollEnd: 500,
  waveEnd: 750,
  tensionEnd: 1200,
  /** Spec: single ~400ms elliptic pirouette */
  pirouetteEnd: 1600,
  escapeEnd: 2300,
} as const;

/** Off in production. Enable with `?arrowDebug=1` to inspect the tip trail. */
function isArrowDebug() {
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).has("arrowDebug");
  } catch {
    return false;
  }
}

function clamp01(t: number) {
  return Math.max(0, Math.min(1, t));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutCubic(t: number) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInCubic(t: number) {
  const x = clamp01(t);
  return x * x * x;
}

function easeInOutQuad(t: number) {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function mixPoints(a: Vec[], b: Vec[], t: number): Vec[] {
  const out: Vec[] = new Array(a.length);
  for (let i = 0; i < a.length; i += 1) {
    out[i] = {
      x: lerp(a[i].x, b[i].x, t),
      y: lerp(a[i].y, b[i].y, t),
    };
  }
  return out;
}

function localToBoard(local: Vec[], mid: Vec, forward: Vec, up: Vec): Vec[] {
  return local.map((p) => ({
    x: mid.x + forward.x * p.x + up.x * p.y,
    y: mid.y + forward.y * p.x + up.y * p.y,
  }));
}

function localPointToBoard(p: Vec, mid: Vec, forward: Vec, up: Vec): Vec {
  return {
    x: mid.x + forward.x * p.x + up.x * p.y,
    y: mid.y + forward.y * p.x + up.y * p.y,
  };
}

function buildRestLocal(length: number, count: number): Vec[] {
  const half = length / 2;
  const pts: Vec[] = [];
  for (let i = 0; i < count; i += 1) {
    const u = i / (count - 1);
    const x = lerp(-half, half, u);
    const loop = Math.exp(-Math.pow((u - 0.42) / 0.11, 2)) * length * 0.09;
    const wobble = Math.sin(u * Math.PI * 3.2) * length * 0.012;
    pts.push({ x, y: loop + wobble });
  }
  return pts;
}

function buildContractLocal(rest: Vec[], amount = 0.15): Vec[] {
  const scale = 1 - amount;
  return rest.map((p) => ({ x: p.x * scale, y: p.y * (1 + amount * 0.85) }));
}

function buildUnrollLocal(length: number, count: number, t: number): Vec[] {
  const half = length / 2;
  const stretch = lerp(1, 1.22, easeOutCubic(t));
  const pts: Vec[] = [];
  for (let i = 0; i < count; i += 1) {
    const u = i / (count - 1);
    const delay = u * 0.35;
    const localT = clamp01((t - delay) / Math.max(0.001, 1 - delay));
    const open = easeOutCubic(localT);
    const x = lerp(-half, half, u) * stretch;
    const loop =
      Math.exp(-Math.pow((u - 0.42) / 0.12, 2)) * length * 0.1 * (1 - open);
    const wave =
      Math.sin(u * Math.PI * 2.5 + t * Math.PI) *
      length *
      0.045 *
      open *
      (1 - open * 0.35);
    const lag = (1 - u) * length * 0.04 * (1 - open);
    pts.push({ x: x - lag, y: loop + wave });
  }
  return pts;
}

function buildWaveLocal(length: number, count: number, t: number): Vec[] {
  const half = length / 2;
  const stretch = lerp(1.22, 1.42, easeInOutQuad(t));
  const amp = length * 0.16 * (1 - easeInOutQuad(t));
  const pts: Vec[] = [];
  for (let i = 0; i < count; i += 1) {
    const u = i / (count - 1);
    const x = lerp(-half, half, u) * stretch;
    const travel = t * Math.PI * 2.4;
    const waves = Math.sin(u * Math.PI * 3.6 - travel) * amp * (0.4 + 0.6 * u);
    pts.push({ x, y: waves });
  }
  return pts;
}

function buildTensionLocal(length: number, count: number): Vec[] {
  const half = (length * 1.5) / 2;
  const pts: Vec[] = [];
  for (let i = 0; i < count; i += 1) {
    const u = i / (count - 1);
    pts.push({ x: lerp(-half, half, u), y: 0 });
  }
  return pts;
}

/**
 * Single elliptic pirouette in local space (+X tip-forward, +Y choreography-up).
 * Progress eases on ONE parameter so sin/cos stay phase-locked (no square path).
 */
function ellipticPirouetteTip(length: number, progress: number): Vec {
  const p = easeInOutCubic(clamp01(progress));
  const tip0 = length * 0.75;
  const radiusX = length * 0.3;
  const radiusY = length * 0.24;
  const theta = p * Math.PI * 2;
  return {
    x: tip0 + radiusX * Math.sin(theta),
    y: radiusY * (1 - Math.cos(theta)),
  };
}

function ellipticPirouetteTangent(length: number, progress: number): Vec {
  const p = easeInOutCubic(clamp01(progress));
  const radiusX = length * 0.3;
  const radiusY = length * 0.24;
  const theta = p * Math.PI * 2;
  // d/dθ of the ellipse; chain rule with dp cancels for direction.
  const dx = radiusX * Math.cos(theta);
  const dy = radiusY * Math.sin(theta);
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

/** Cubic Bezier escape: P1 follows pirouette exit tangent exactly. */
function escapeBezierTip(
  length: number,
  progress: number,
  start: Vec,
  exitTangent: Vec,
): Vec {
  const t = easeInCubic(clamp01(progress));
  const handle = length * 1.15;
  const p0 = start;
  const p1 = {
    x: start.x + exitTangent.x * handle,
    y: start.y + exitTangent.y * handle,
  };
  // Diagonal up-forward exit in local choreography space.
  const p3 = {
    x: start.x + length * 9.5,
    y: start.y + length * 6.8,
  };
  const p2 = {
    x: start.x + exitTangent.x * handle * 2.4 + length * 2.2,
    y: start.y + exitTangent.y * handle * 2.4 + length * 3.4,
  };
  const u = 1 - t;
  return {
    x:
      u * u * u * p0.x +
      3 * u * u * t * p1.x +
      3 * u * t * t * p2.x +
      t * t * t * p3.x,
    y:
      u * u * u * p0.y +
      3 * u * u * t * p1.y +
      3 * u * t * t * p2.y +
      t * t * t * p3.y,
  };
}

function dist(a: Vec, b: Vec) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** Seed tip trail with the stretched body (tail → tip) before the pirouette. */
function seedTrailFromBody(body: Vec[]): Vec[] {
  return body.map((p) => ({ ...p }));
}

function appendTipSample(trail: Vec[], tip: Vec, minStep: number) {
  if (trail.length === 0) {
    trail.push({ ...tip });
    return;
  }
  const last = trail[trail.length - 1];
  const gap = dist(last, tip);
  if (gap < minStep * 0.35) {
    trail[trail.length - 1] = { ...tip };
    return;
  }
  // Subdivide large jumps so the ribbon never shows corners.
  const steps = Math.max(1, Math.ceil(gap / minStep));
  for (let s = 1; s <= steps; s += 1) {
    const u = s / steps;
    trail.push({
      x: lerp(last.x, tip.x, u),
      y: lerp(last.y, tip.y, u),
    });
  }
  if (trail.length > 480) trail.splice(0, trail.length - 480);
}

/** Equidistant samples along tip trail by arc length (ribbon / whip body). */
function bodyFromTipTrail(
  trail: Vec[],
  count: number,
  bodyLength: number,
): Vec[] {
  if (trail.length === 0) {
    return Array.from({ length: count }, () => ({ x: 0, y: 0 }));
  }
  if (trail.length === 1) {
    return Array.from({ length: count }, () => ({ ...trail[0] }));
  }

  const segLens: number[] = [0];
  let total = 0;
  for (let i = 1; i < trail.length; i += 1) {
    total += dist(trail[i - 1], trail[i]);
    segLens.push(total);
  }

  const pts: Vec[] = new Array(count);
  for (let i = 0; i < count; i += 1) {
    const u = i / (count - 1);
    const distFromTip = (1 - u) * bodyLength;
    const target = Math.max(0, total - distFromTip);

    let s = 0;
    while (s < segLens.length - 1 && segLens[s + 1] < target) s += 1;
    if (s >= trail.length - 1) {
      pts[i] = { ...trail[trail.length - 1] };
      continue;
    }
    const a = trail[s];
    const b = trail[s + 1];
    const span = segLens[s + 1] - segLens[s] || 1;
    const tt = (target - segLens[s]) / span;
    pts[i] = { x: lerp(a.x, b.x, tt), y: lerp(a.y, b.y, tt) };
  }
  return pts;
}

/**
 * Centripetal Catmull-Rom (α=0.5) sampled densely, then cubic-smoothed.
 * Avoids polygonal corners from straight trail segments.
 */
function catmullRomToPath(pts: Vec[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  if (pts.length === 2) {
    return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;
  }

  const alpha = 0.5;
  const tj = (ti: number, a: Vec, b: Vec) =>
    ti + Math.pow(Math.max(dist(a, b), 1e-6), alpha);

  const sampleCR = (p0: Vec, p1: Vec, p2: Vec, p3: Vec, t: number): Vec => {
    const t0 = 0;
    const t1 = tj(t0, p0, p1);
    const t2 = tj(t1, p1, p2);
    const t3 = tj(t2, p2, p3);
    const tt = t1 + (t2 - t1) * t;

    const a1 = {
      x: (t1 - tt) / (t1 - t0) * p0.x + (tt - t0) / (t1 - t0) * p1.x,
      y: (t1 - tt) / (t1 - t0) * p0.y + (tt - t0) / (t1 - t0) * p1.y,
    };
    const a2 = {
      x: (t2 - tt) / (t2 - t1) * p1.x + (tt - t1) / (t2 - t1) * p2.x,
      y: (t2 - tt) / (t2 - t1) * p1.y + (tt - t1) / (t2 - t1) * p2.y,
    };
    const a3 = {
      x: (t3 - tt) / (t3 - t2) * p2.x + (tt - t2) / (t3 - t2) * p3.x,
      y: (t3 - tt) / (t3 - t2) * p2.y + (tt - t2) / (t3 - t2) * p3.y,
    };
    const b1 = {
      x: (t2 - tt) / (t2 - t0) * a1.x + (tt - t0) / (t2 - t0) * a2.x,
      y: (t2 - tt) / (t2 - t0) * a1.y + (tt - t0) / (t2 - t0) * a2.y,
    };
    const b2 = {
      x: (t3 - tt) / (t3 - t1) * a2.x + (tt - t1) / (t3 - t1) * a3.x,
      y: (t3 - tt) / (t3 - t1) * a2.y + (tt - t1) / (t3 - t1) * a3.y,
    };
    return {
      x: (t2 - tt) / (t2 - t1) * b1.x + (tt - t1) / (t2 - t1) * b2.x,
      y: (t2 - tt) / (t2 - t1) * b1.y + (tt - t1) / (t2 - t1) * b2.y,
    };
  };

  const dense: Vec[] = [{ ...pts[0] }];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 1; s <= 4; s += 1) {
      dense.push(sampleCR(p0, p1, p2, p3, s / 4));
    }
  }

  // Smooth cubic through dense samples (finite-difference tangents).
  let d = `M ${dense[0].x} ${dense[0].y}`;
  for (let i = 0; i < dense.length - 1; i += 1) {
    const p0 = dense[Math.max(0, i - 1)];
    const p1 = dense[i];
    const p2 = dense[i + 1];
    const p3 = dense[Math.min(dense.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y} ${c2x} ${c2y} ${p2.x} ${p2.y}`;
  }
  return d;
}

function tipTangentFromTrail(trail: Vec[]): Vec {
  const n = trail.length;
  if (n < 2) return { x: 1, y: 0 };
  const a = trail[n - 2];
  const b = trail[n - 1];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

function unwrapAngle(prev: number, next: number) {
  let d = next - prev;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return prev + d;
}

function headPolygon(tip: Vec, angle: number, size: number): string {
  const tx = Math.cos(angle);
  const ty = Math.sin(angle);
  const px = -ty;
  const py = tx;
  const base = {
    x: tip.x - tx * size,
    y: tip.y - ty * size,
  };
  const left = {
    x: base.x + px * size * 0.62,
    y: base.y + py * size * 0.62,
  };
  const right = {
    x: base.x - px * size * 0.62,
    y: base.y - py * size * 0.62,
  };
  return `${tip.x},${tip.y} ${left.x},${left.y} ${right.x},${right.y}`;
}

function allPointsOutside(pts: Vec[], pad = 18) {
  return pts.every(
    (p) => p.x < -pad || p.x > 100 + pad || p.y < -pad || p.y > 100 + pad,
  );
}

/**
 * Path-morphing slingshot with elliptic pirouette + ribbon trail following.
 */
export function ConnectorSlingshot({
  x1,
  y1,
  x2,
  y2,
  durationMs,
  ink = v2Theme.colors.ink,
  strokeWidth = 1.9,
  onComplete,
}: ConnectorSlingshotProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGPolygonElement>(null);
  const debugTrailRef = useRef<SVGPolylineElement>(null);
  const debugDotsRef = useRef<SVGGElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const debug = isArrowDebug();

  const initial = useMemo(() => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.max(6, Math.hypot(dx, dy));
    const mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
    const forward = { x: dx / length, y: dy / length };
    const up = { x: forward.y, y: -forward.x };
    const rest = buildRestLocal(length, POINT_COUNT);
    const boardPts = localToBoard(rest, mid, forward, up);
    const tip = boardPts[boardPts.length - 1];
    const tan = tipTangentFromTrail(boardPts);
    const angle = Math.atan2(tan.y, tan.x);
    const headSize = Math.min(4.2, Math.max(2.4, length * 0.12));
    return {
      d: catmullRomToPath(boardPts),
      head: headPolygon(tip, angle, headSize),
    };
  }, [x1, x2, y1, y2]);

  useEffect(() => {
    const pathEl = pathRef.current;
    const headEl = headRef.current;
    if (!pathEl || !headEl) return;

    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.max(6, Math.hypot(dx, dy));
    const mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
    const forward = { x: dx / length, y: dy / length };
    const up = { x: forward.y, y: -forward.x };

    const rest = buildRestLocal(length, POINT_COUNT);
    const contracted = buildContractLocal(rest, 0.15);
    const tension = buildTensionLocal(length, POINT_COUNT);

    const tipTrail: Vec[] = [];
    let raf = 0;
    let completed = false;
    let lastAngle = Math.atan2(forward.y, forward.x);
    let lastNow = performance.now();
    let elapsed = 0;
    const timeScale = debug ? 0.25 : 1;
    const duration = Math.max(16, durationMs);
    const minTipStep = Math.max(0.08, length * 0.012);
    let exitTangent: Vec = { x: 1, y: 0 };
    let escapeStart: Vec = { x: length * 0.75, y: 0 };
    let escapeArmed = false;
    let lastCurveProgress = 0;
    let trailSeeded = false;

    const finish = () => {
      if (completed) return;
      completed = true;
      onCompleteRef.current();
    };

    const ensureTrailSeeded = () => {
      if (trailSeeded) return;
      tipTrail.length = 0;
      tipTrail.push(...seedTrailFromBody(tension));
      trailSeeded = true;
      lastCurveProgress = 0;
    };

    const paint = (local: Vec[]) => {
      const boardPts = localToBoard(local, mid, forward, up);
      pathEl.setAttribute("d", catmullRomToPath(boardPts));

      const tip = boardPts[boardPts.length - 1];
      const prev = boardPts[Math.max(0, boardPts.length - 2)];
      const raw = Math.atan2(tip.y - prev.y, tip.x - prev.x);
      lastAngle = unwrapAngle(lastAngle, raw);
      const headSize = Math.min(4.2, Math.max(2.4, length * 0.12));
      headEl.setAttribute("points", headPolygon(tip, lastAngle, headSize));

      if (debug && debugTrailRef.current) {
        const trailBoard = tipTrail.map((p) =>
          localPointToBoard(p, mid, forward, up),
        );
        debugTrailRef.current.setAttribute(
          "points",
          trailBoard.map((p) => `${p.x},${p.y}`).join(" "),
        );
      }
      if (debug && debugDotsRef.current) {
        debugDotsRef.current.innerHTML = boardPts
          .filter((_, i) => i % 4 === 0)
          .map(
            (p) =>
              `<circle cx="${p.x}" cy="${p.y}" r="0.35" fill="#FA08FB" fill-opacity="0.7" />`,
          )
          .join("");
      }

      return boardPts;
    };

    const sampleTipProgress = (
      toProgress: number,
      tipAt: (p: number) => Vec,
    ) => {
      const from = lastCurveProgress;
      const to = Math.max(from, clamp01(toProgress));
      const span = to - from;
      if (span <= 1e-6) {
        appendTipSample(tipTrail, tipAt(to), minTipStep);
        lastCurveProgress = to;
        return;
      }
      const steps = Math.max(1, Math.ceil(span * 56));
      for (let s = 1; s <= steps; s += 1) {
        const p = from + (span * s) / steps;
        appendTipSample(tipTrail, tipAt(p), minTipStep);
      }
      lastCurveProgress = to;
    };

    const frame = (now: number) => {
      const rawDt = Math.min(48, Math.max(0, now - lastNow));
      lastNow = now;
      elapsed = Math.min(duration, elapsed + rawDt * timeScale);

      let local: Vec[];

      if (elapsed <= PHASE.contractEnd) {
        const t = elapsed / PHASE.contractEnd;
        local = mixPoints(rest, contracted, easeInOutCubic(t));
      } else if (elapsed <= PHASE.unrollEnd) {
        const t =
          (elapsed - PHASE.contractEnd) / (PHASE.unrollEnd - PHASE.contractEnd);
        const unroll = buildUnrollLocal(length, POINT_COUNT, t);
        local = mixPoints(
          contracted,
          unroll,
          easeOutCubic(Math.min(1, t * 1.15)),
        );
      } else if (elapsed <= PHASE.waveEnd) {
        const t =
          (elapsed - PHASE.unrollEnd) / (PHASE.waveEnd - PHASE.unrollEnd);
        const wave = buildWaveLocal(length, POINT_COUNT, t);
        const unrollEnd = buildUnrollLocal(length, POINT_COUNT, 1);
        local = mixPoints(unrollEnd, wave, easeInOutQuad(t));
      } else if (elapsed <= PHASE.tensionEnd) {
        const t = (elapsed - PHASE.waveEnd) / (PHASE.tensionEnd - PHASE.waveEnd);
        const waveEnd = buildWaveLocal(length, POINT_COUNT, 1);
        const settle = easeOutCubic(Math.min(1, t / 0.35));
        local = mixPoints(waveEnd, tension, settle);
        if (t >= 0.98) ensureTrailSeeded();
      } else if (elapsed <= PHASE.pirouetteEnd) {
        ensureTrailSeeded();
        const t =
          (elapsed - PHASE.tensionEnd) /
          (PHASE.pirouetteEnd - PHASE.tensionEnd);
        sampleTipProgress(t, (p) => ellipticPirouetteTip(length, p));
        exitTangent = ellipticPirouetteTangent(length, t);
        const bodyLen = lerp(length * 1.5, length * 1.2, easeInOutQuad(t));
        local = bodyFromTipTrail(tipTrail, POINT_COUNT, bodyLen);
      } else {
        if (!escapeArmed) {
          ensureTrailSeeded();
          // Finish elliptic samples up to 1 before switching curves.
          sampleTipProgress(1, (p) => ellipticPirouetteTip(length, p));
          escapeStart = tipTrail[tipTrail.length - 1];
          exitTangent = ellipticPirouetteTangent(length, 1);
          escapeArmed = true;
          lastCurveProgress = 0;
        }
        const t =
          (elapsed - PHASE.pirouetteEnd) /
          (PHASE.escapeEnd - PHASE.pirouetteEnd);
        sampleTipProgress(t, (p) =>
          escapeBezierTip(length, p, escapeStart, exitTangent),
        );
        const bodyLen = lerp(length * 1.2, length * 1.85, easeInCubic(t));
        local = bodyFromTipTrail(tipTrail, POINT_COUNT, bodyLen);
      }

      const boardPts = paint(local);
      const escaped =
        elapsed >= PHASE.escapeEnd * 0.9 && allPointsOutside(boardPts, 22);
      if (escaped || elapsed >= duration) {
        finish();
        return;
      }
      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(raf);
      completed = true;
    };
  }, [debug, durationMs, x1, x2, y1, y2]);

  return (
    <svg
      className="v2-connector-slingshot"
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      width="100%"
      height="100%"
    >
      {debug ? (
        <>
          <polyline
            ref={debugTrailRef}
            fill="none"
            stroke="#FA08FB"
            strokeWidth="0.35"
            strokeOpacity="0.55"
            vectorEffect="non-scaling-stroke"
          />
          <g ref={debugDotsRef} />
        </>
      ) : null}
      <path
        ref={pathRef}
        className="v2-connector-slingshot__stroke"
        d={initial.d}
        fill="none"
        stroke={ink}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <polygon
        ref={headRef}
        className="v2-connector-slingshot__head"
        points={initial.head}
        fill={ink}
        stroke={ink}
        strokeWidth={strokeWidth * 0.85}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
