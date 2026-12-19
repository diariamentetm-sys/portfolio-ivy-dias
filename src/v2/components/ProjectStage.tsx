import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { Link } from "react-router-dom";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import {
  layoutPostItText,
  POSTIT_TYPO,
} from "../data/postitGlyphs";
import { centerLayout, type LayoutCell, type WordLayout } from "../glyphs/wordLayout";
import {
  lerp,
  lerpColor,
  matchPixels,
  type MatchedPixel,
} from "../motion/pixelMatch";
import {
  getProjectState,
  morphHold,
} from "../motion/morphTimeline";
import { peekCaseReturn } from "../motion/caseReturn";
import { peekHomeOriginReturn } from "../motion/homeOriginReturn";
import {
  clearStageSession,
  readStageSession,
  saveStageSession,
} from "../motion/stageSession";
import { v2Motion } from "../motion/timings";
import {
  paperLook,
  POSTIT_PINK,
  POSTIT_YELLOW,
  PostItTypography,
} from "./PostItTypography";
import { CircleReveal } from "./CircleReveal";

export type StageItem = {
  id: string;
  /** Morph wordmark source (normalized to lowercase glyphs). */
  text: string;
  /** Accessible / list label — may keep brand casing (e.g. go!PAN). */
  label?: string;
  ink: string;
  stageColor: string;
  summary: string;
  /** When set, wordmark is a real case link. */
  slug?: string;
  /** Optional isolated v2 case path (e.g. /cases/claro). */
  v2Path?: string;
};

type ProjectStageProps = {
  stages: StageItem[];
  exploreLabel: string;
  reducedMotionLabel: string;
};

/**
 * One scroll segment per project title:
 * MORPH_IN → HOLD (exact final matrix) → MORPH_OUT.
 * Linear track — last title ends the sequence; scroll up to go back (and to hero).
 */
/** Viewport-heights of scroll budget per project title segment. */
const SEGMENT_SVH = 1.55;
/** Extra dwell at the end so the last title rests fully. */
const FINAL_REST_SVH = 0.9;

type SegmentPlan = {
  pairs: MatchedPixel[];
  fromColor: string;
  toColor: string;
  fromStage: StageItem;
  toStage: StageItem;
};

function clamp01(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

/** Same glyph atlas as ivy.dc — fill comes from each stage's Post-it ink. */
function postitWordLayout(text: string, ink: string): WordLayout {
  const word = layoutPostItText(text);
  return {
    cells: word.tiles.map((tile) => ({
      x: tile.col,
      y: tile.row,
      fill: tile.letter === "." ? POSTIT_PINK : ink,
    })),
    width: word.gridWidth,
    height: word.gridHeight,
  };
}

function buildPlans(stages: StageItem[]): {
  plans: SegmentPlan[];
  boxW: number;
  boxH: number;
  poolSize: number;
  centered: LayoutCell[][];
  canvasW: number;
  canvasH: number;
  tileSize: number;
  /** Grid size per stage — frame each title to fill the stage slot. */
  wordWidths: number[];
  wordHeights: number[];
} {
  const layouts = stages.map((stage) =>
    postitWordLayout(stage.text, stage.ink),
  );
  const wordWidths = layouts.map((layout) => layout.width);
  const wordHeights = layouts.map((layout) => layout.height);
  const boxW = Math.max(...wordWidths, 1);
  const boxH = Math.max(...wordHeights, 1);
  const centered = layouts.map((layout) => centerLayout(layout, boxW, boxH));
  const poolSize = Math.max(...centered.map((cells) => cells.length), 1);
  const tileSize = POSTIT_TYPO.tileSize;
  const canvasW = boxW * tileSize + POSTIT_TYPO.padX * 2;
  const canvasH = boxH * tileSize + POSTIT_TYPO.padY * 2;

  /** Linear: title[i] → title[i+1]. No wrap — user scrolls up to return. */
  const plans: SegmentPlan[] = [];
  for (let i = 0; i < stages.length - 1; i++) {
    plans.push({
      pairs: matchPixels(centered[i], centered[i + 1]),
      fromColor: stages[i].ink,
      toColor: stages[i + 1].ink,
      fromStage: stages[i],
      toStage: stages[i + 1],
    });
  }

  return {
    plans,
    boxW,
    boxH,
    poolSize,
    centered,
    canvasW,
    canvasH,
    tileSize,
    wordWidths,
    wordHeights,
  };
}

/**
 * Soft assemble for the first work title (petrobras): tiles start slightly
 * scattered from the final matrix and settle during MORPH_IN of segment 0.
 */
function buildEntrancePairs(cells: LayoutCell[]): MatchedPixel[] {
  if (cells.length === 0) return [];

  let sumX = 0;
  let sumY = 0;
  for (const cell of cells) {
    sumX += cell.x;
    sumY += cell.y;
  }
  const cx = sumX / cells.length;
  const cy = sumY / cells.length;

  return cells.map((cell) => {
    const dx = cell.x - cx;
    const dy = cell.y - cy;
    return {
      from: {
        x: cell.x + dx * 0.5,
        y: cell.y + dy * 0.5 + 1.1,
        fill: cell.fill,
      },
      to: cell,
    };
  });
}

function applyPaperStyle(
  el: HTMLDivElement,
  gridX: number,
  gridY: number,
  fill: string,
  index: number,
  opacity: number,
  canvasW: number,
  canvasH: number,
  tileSize: number,
  dampenJitter: boolean,
) {
  const look = paperLook(index);
  const originX = POSTIT_TYPO.padX;
  const originY = POSTIT_TYPO.padY;
  const leftPct = ((originX + gridX * tileSize) / canvasW) * 100;
  const topPct = ((originY + gridY * tileSize) / canvasH) * 100;
  const sizePct = (tileSize / canvasW) * 100;
  /* Rest must stay readable — full paperLook twist makes titles ilegíveis. */
  const rotate = dampenJitter ? look.rotate * 0.25 : look.rotate * 0.15;
  const scale = dampenJitter
    ? 1 + (look.scale - 1) * 0.25
    : 1 + (look.scale - 1) * 0.15;

  el.style.left = `${leftPct}%`;
  el.style.top = `${topPct}%`;
  el.style.width = `${sizePct}%`;
  el.style.opacity = String(opacity);
  el.style.background = fill;
  el.style.boxShadow = `${look.shadowX}px ${look.shadowY}px ${look.shadowBlur}px rgba(0,0,0,${look.shadowAlpha})`;
  el.style.transform = `rotate(${rotate}deg) scale(${scale})`;
  el.style.filter = `brightness(${look.shade})`;
  el.style.visibility = opacity <= 0.01 ? "hidden" : "visible";
}

/**
 * @description Sticky scroll stage: ivy.dc post-it tiles morph between names.
 */
export function ProjectStage({
  stages,
  exploreLabel,
  reducedMotionLabel,
}: ProjectStageProps) {
  const lp = useLocalizedPath();
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeIndexRef = useRef(0);
  const restoredSessionRef = useRef(false);
  const hoverLiftRef = useRef(0);
  const hoverTargetRef = useRef(0);
  const hoverFrameRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [caption, setCaption] = useState(stages[0]);
  const [captionOpacity, setCaptionOpacity] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [zoom, setZoom] = useState<{
    color: string;
    to?: string;
    origin: { x: number; y: number };
  } | null>(null);
  const [exploreHover, setExploreHover] = useState(false);

  const {
    plans,
    poolSize,
    centered,
    canvasW,
    canvasH,
    tileSize,
    boxW,
    wordWidths,
  } = useMemo(() => buildPlans(stages), [stages]);

  const entrancePairs = useMemo(
    () => buildEntrancePairs(centered[0] ?? []),
    [centered],
  );

  /** One segment per title so each project owns its HOLD window. */
  const segmentCount = Math.max(stages.length, 1);

  const setActiveSafe = (index: number) => {
    if (activeIndexRef.current === index) return;
    activeIndexRef.current = index;
    setActiveIndex(index);
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const saved = readStageSession();
    if (!saved) return;
    restoredSessionRef.current = true;
    const index = Math.min(Math.max(saved.activeIndex, 0), stages.length - 1);

    /* Case-return and Sobre/Contato origin own scroll — only seed active index. */
    const originReturnOwnsScroll = peekHomeOriginReturn();
    const caseReturnOwnsScroll = peekCaseReturn();

    const id = window.requestAnimationFrame(() => {
      if (!caseReturnOwnsScroll && !originReturnOwnsScroll) {
        let top = saved.scrollY;
        if (top < 0) {
          const work = document.getElementById("work");
          const workTop = work
            ? work.getBoundingClientRect().top + window.scrollY
            : window.scrollY;
          top = workTop + (index + 0.5) * SEGMENT_SVH * window.innerHeight;
        }
        window.scrollTo({ top, behavior: "auto" });
      }
      setActiveSafe(index);
      clearStageSession();
    });
    return () => window.cancelAnimationFrame(id);
  }, [stages.length]);

  useEffect(() => {
    const next = stages[activeIndex] ?? stages[0];
    if (!next || next.id === caption?.id) return;
    setCaptionOpacity(0);
    const timer = window.setTimeout(() => {
      setCaption(next);
      setCaptionOpacity(1);
    }, v2Motion.legendFadeMs);
    return () => window.clearTimeout(timer);
  }, [activeIndex, caption?.id, stages]);

  const persistBeforeLeave = () => {
    saveStageSession({
      scrollY: window.scrollY,
      activeIndex: activeIndexRef.current,
    });
  };

  const resolveCaseHref = (stage: StageItem) =>
    stage.v2Path ?? (stage.slug ? `/cases/${stage.slug}` : "/");

  const tickHover = () => {
    hoverFrameRef.current = 0;
    const current = hoverLiftRef.current;
    const target = hoverTargetRef.current;
    const next = current + (target - current) * 0.28;
    hoverLiftRef.current = Math.abs(target - next) < 0.01 ? target : next;
    if (Math.abs(hoverLiftRef.current - target) > 0.01) {
      hoverFrameRef.current = window.requestAnimationFrame(tickHover);
    }
  };

  const setHoverTarget = (value: number) => {
    hoverTargetRef.current = value;
    setExploreHover(value > 0.5);
    if (!hoverFrameRef.current) {
      hoverFrameRef.current = window.requestAnimationFrame(tickHover);
    }
  };

  const openCase = (stage: StageItem, event: MouseEvent<HTMLAnchorElement>) => {
    persistBeforeLeave();
    if (!stage.v2Path || reducedMotion) return;
    event.preventDefault();
    setZoom({
      color: stage.stageColor,
      to: lp(resolveCaseHref(stage)),
      origin: { x: event.clientX, y: event.clientY },
    });
  };

  useEffect(() => {
    if (reducedMotion) return;

    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky) return;

    let frame = 0;
    let visible = true;

    /**
     * Interpolate a shared title→title transition.
     * t=0 → from layout, t=1 → to layout (exact targets, no residual lift at ends).
     */
    const paintTransition = (pairs: MatchedPixel[], tRaw: number) => {
      const t = clamp01(tRaw);
      const atStart = t <= 0.001;
      const atEnd = t >= 0.999;
      const midLift =
        atStart || atEnd ? 0 : Math.sin(Math.PI * t) * 0.08;
      let unsettled = 0;

      for (let i = 0; i < poolSize; i++) {
        const el = tileRefs.current[i];
        if (!el) continue;
        const pair = pairs[i];
        if (!pair) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }

        const from = pair.from;
        const to = pair.to;
        let x: number;
        let y: number;
        let fill: string;
        let opacity = 1;

        if (from && to) {
          if (atEnd) {
            x = to.x;
            y = to.y;
            fill = to.fill;
          } else if (atStart) {
            x = from.x;
            y = from.y;
            fill = from.fill;
          } else {
            x = lerp(from.x, to.x, t);
            y = lerp(from.y, to.y, t) - midLift;
            fill = lerpColor(from.fill, to.fill, t);
            if (
              Math.abs(x - to.x) > 0.02 ||
              Math.abs(y - to.y) > 0.02
            ) {
              unsettled += 1;
            }
          }
        } else if (from && !to) {
          if (atEnd) {
            opacity = 0;
            x = from.x;
            y = from.y;
            fill = from.fill;
          } else {
            x = from.x;
            y = from.y + t * 0.55;
            fill = from.fill;
            opacity = 1 - t;
            if (opacity > 0.02) unsettled += 1;
          }
        } else if (!from && to) {
          if (atEnd) {
            x = to.x;
            y = to.y;
            fill = to.fill;
            opacity = 1;
          } else if (atStart) {
            opacity = 0;
            x = to.x;
            y = to.y;
            fill = to.fill;
          } else {
            x = to.x;
            y = to.y - (1 - t) * 0.55;
            fill = to.fill;
            opacity = t;
            if (Math.abs(y - to.y) > 0.02 || opacity < 0.98) unsettled += 1;
          }
        } else {
          opacity = 0;
          x = 0;
          y = 0;
          fill = POSTIT_YELLOW;
        }

        applyPaperStyle(
          el,
          x,
          y,
          fill,
          i,
          opacity,
          canvasW,
          canvasH,
          tileSize,
          true,
        );
      }

      return unsettled;
    };

    /** Exact final matrix — no lerp, no stagger, no per-tile hover nudge. */
    const paintHold = (cells: LayoutCell[]) => {
      for (let i = 0; i < poolSize; i++) {
        const el = tileRefs.current[i];
        if (!el) continue;
        const cell = cells[i];
        if (!cell) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }
        applyPaperStyle(
          el,
          cell.x,
          cell.y,
          cell.fill,
          i,
          1,
          canvasW,
          canvasH,
          tileSize,
          true,
        );
      }
      return 0;
    };

    const update = () => {
      frame = 0;
      if (!visible) return;

      const rect = track.getBoundingClientRect();
      const viewH = window.innerHeight || 1;
      const total = Math.max(track.offsetHeight - viewH, 1);
      const scrolledPx = Math.max(-rect.top, 0);
      const pinned = rect.top <= 1;

      sticky.style.opacity = "1";
      sticky.style.pointerEvents = pinned ? "auto" : "none";

      if (!pinned || scrolledPx <= 0) {
        /* Seed state — first title waits to assemble on MORPH_IN. */
        paintTransition(entrancePairs, 0);
        setActiveSafe(0);
        return;
      }

      const scrollProgress = clamp01(scrolledPx / total);
      const rawSegment = scrollProgress * segmentCount;
      const segmentIndex = Math.min(
        Math.floor(rawSegment),
        segmentCount - 1,
      );
      const local = Math.min(Math.max(rawSegment - segmentIndex, 0), 1);
      const state = getProjectState(local, {
        holdStart: morphHold.start,
        holdEnd: morphHold.end,
      });

      let phase = state.phase;

      if (phase === "HOLD") {
        paintHold(centered[segmentIndex]);
        setActiveSafe(segmentIndex);
      } else if (phase === "MORPH_IN") {
        if (segmentIndex === 0) {
          /* First work title (petrobras): small assemble morph into the HOLD matrix. */
          const t = state.morphProgress;
          paintTransition(entrancePairs, t);
          setActiveSafe(0);
          if (t >= 0.999) {
            paintHold(centered[0]);
          }
        } else {
          const plan = plans[segmentIndex - 1];
          const t = state.transitionT ?? 1;
          if (!plan || t >= 0.999) {
            paintHold(centered[segmentIndex]);
          } else {
            paintTransition(plan.pairs, t);
          }
          setActiveSafe(t < 0.5 ? segmentIndex - 1 : segmentIndex);
        }
      } else {
        /* MORPH_OUT */
        if (segmentIndex >= stages.length - 1) {
          paintHold(centered[segmentIndex]);
          setActiveSafe(segmentIndex);
        } else {
          const plan = plans[segmentIndex];
          const t = state.transitionT ?? 0;
          if (!plan || t <= 0.001) {
            paintHold(centered[segmentIndex]);
          } else {
            paintTransition(plan.pairs, t);
          }
          setActiveSafe(t < 0.5 ? segmentIndex : segmentIndex + 1);
        }
      }

      if (
        hoverLiftRef.current !== hoverTargetRef.current &&
        !hoverFrameRef.current
      ) {
        hoverFrameRef.current = window.requestAnimationFrame(tickHover);
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) onScroll();
      },
      { threshold: 0.01 },
    );
    io.observe(track);

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (hoverFrameRef.current) window.cancelAnimationFrame(hoverFrameRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io.disconnect();
    };
  }, [
    canvasH,
    canvasW,
    centered,
    plans,
    poolSize,
    reducedMotion,
    segmentCount,
    stages,
    tileSize,
    entrancePairs,
  ]);

  const active = stages[activeIndex] ?? stages[0];
  const shown = caption ?? active;
  const workStages = stages.filter((stage) => Boolean(stage.slug));
  const workOrdinal = workStages.findIndex((stage) => stage.id === active.id);

  if (reducedMotion) {
    return (
      <section
        id="work"
        style={{
          padding: "var(--v2-space-5) var(--v2-gutter) var(--v2-space-6)",
          scrollMarginTop: 72,
          background: "transparent",
        }}
      >
        <p style={{ marginBottom: "var(--v2-space-4)", fontSize: 13, opacity: 0.7 }}>
          {reducedMotionLabel}
        </p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 32 }}>
          {stages.map((stage) => (
            <li key={stage.id}>
              {stage.slug ? (
                <Link
                  to={lp(resolveCaseHref(stage))}
                  data-case-stage-title={stage.slug}
                  onClick={(event) => openCase(stage, event)}
                  aria-label={`${exploreLabel.replace(/\s*↗\s*$/, "")}: ${stage.label ?? stage.text}`}
                  style={{
                    display: "block",
                    margin: "0 0 8px",
                    minHeight: 44,
                  }}
                >
                  <PostItTypography
                    text={stage.text}
                    color={stage.ink}
                    aria-label={stage.label ?? stage.text}
                    style={{ width: "100%", maxWidth: "100%" }}
                  />
                </Link>
              ) : (
                <div style={{ margin: "0 0 8px" }}>
                  <PostItTypography
                    text={stage.text}
                    color={stage.ink}
                    aria-label={stage.label ?? stage.text}
                    style={{ width: "100%", maxWidth: "100%" }}
                  />
                </div>
              )}
              <p
                style={{
                  margin: "0 0 12px",
                  maxWidth: "42ch",
                  paddingInline: 50,
                  boxSizing: "border-box",
                }}
              >
                {stage.summary}
              </p>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  /**
   * Shared morph canvas is sized to the longest name. Short titles only occupy a
   * fraction of that canvas — zoom so that fraction fills the stage slot.
   */
  /** Fit longest name to the stage slot, then shrink titles 15% for breathing room. */
  const fillScale =
    (boxW / Math.max(wordWidths[activeIndex] ?? boxW, 1)) * 0.85;

  const titleBoard = (
    <div
      style={{
        width: "100%",
        maxWidth: 1400,
        height: "min(46svh, 420px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div
        role="img"
        aria-hidden={active.slug ? true : undefined}
        aria-label={active.slug ? undefined : (active.label ?? active.text)}
        style={{
          position: "relative",
          width: "100%",
          maxHeight: "100%",
          aspectRatio: `${canvasW} / ${canvasH}`,
          marginInline: "auto",
          pointerEvents: "none",
          transform: `scale(${fillScale})`,
          transformOrigin: "center center",
          transition: `transform 280ms ${v2Motion.easeSoft}`,
        }}
      >
        {Array.from({ length: poolSize }, (_, index) => (
          <div
            key={index}
            ref={(el) => {
              tileRefs.current[index] = el;
            }}
            className="v2-postit"
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: `${(tileSize / canvasW) * 100}%`,
              aspectRatio: "1",
              background: POSTIT_YELLOW,
              borderRadius: 0,
              opacity: 0,
              visibility: "hidden",
              zIndex: 1 + (index % 3),
              willChange: "transform, left, top, opacity",
            }}
          />
        ))}
      </div>
    </div>
  );

  const shellStyle = {
    width: "100%" as const,
    maxWidth: 1400,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 0,
    lineHeight: 0,
    transition: `transform ${v2Motion.hoverMs}ms ${v2Motion.easeSoft}`,
    transform: exploreHover ? "translateY(-2px)" : "none",
  };

  return (
    <section
      id="work"
      ref={trackRef}
      style={{
        height: `${(segmentCount * SEGMENT_SVH + FINAL_REST_SVH + 1) * 100}svh`,
        position: "relative",
        background: "transparent",
        transition: "none",
        scrollMarginTop: 72,
      }}
    >
      <div
        ref={stickyRef}
        className="v2-frame v2-frame--work"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          display: "grid",
          gridTemplateRows: "minmax(0, 1fr) auto",
          padding:
            "clamp(72px, 12vh, 96px) var(--v2-gutter) var(--v2-space-4)",
          background: "transparent",
          overflow: "visible",
        }}
      >
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "clamp(12px, 2.5vh, 28px)",
            minHeight: 0,
            minWidth: 0,
            width: "100%",
            maxWidth: "100%",
            overflow: "hidden",
          }}
        >
          {!active.slug ? (
            <div style={shellStyle}>{titleBoard}</div>
          ) : (
            <Link
              to={lp(resolveCaseHref(active))}
              data-case-stage-title={active.slug}
              onClick={(event) => openCase(active, event)}
              onMouseEnter={() => setHoverTarget(1)}
              onMouseLeave={() => setHoverTarget(0)}
              onFocus={() => setHoverTarget(1)}
              onBlur={() => setHoverTarget(0)}
              aria-label={`${exploreLabel.replace(/\s*↗\s*$/, "")}: ${active.label ?? active.text}`}
              style={{
                ...shellStyle,
                minHeight: 44,
              }}
            >
              {titleBoard}
            </Link>
          )}

          <p
            style={{
              margin: 0,
              maxWidth: "36rem",
              width: "100%",
              paddingInline: 50,
              boxSizing: "border-box",
              textAlign: "center",
              fontSize: "clamp(14px, 1.8vw, 18px)",
              fontWeight: 400,
              lineHeight: 1.45,
              letterSpacing: "0.01em",
              opacity: captionOpacity,
              transition: `opacity ${v2Motion.legendFadeMs}ms ${v2Motion.easeSoft}`,
            }}
          >
            {shown.summary}
          </p>
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            width: "100%",
            paddingTop: "var(--v2-space-3)",
          }}
        >
          <p
            aria-live="polite"
            style={{
              margin: 0,
              fontSize: 14,
              fontWeight: 500,
              letterSpacing: "0.04em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {`${String(Math.max(workOrdinal, 0) + 1).padStart(2, "0")} / ${String(workStages.length).padStart(2, "0")}`}
          </p>

          {/* Color dots — one Post-it swatch per title in the morph sequence */}
          <ol
            aria-label="Projetos"
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            {workStages.map((stage, index) => {
              const isActive = stage.id === active.id;
              return (
                <li key={stage.id}>
                  <span
                    className="v2-postit"
                    title={stage.label ?? stage.text}
                    aria-current={isActive ? "true" : undefined}
                    style={{
                      display: "block",
                      width: isActive ? 12 : 8,
                      height: isActive ? 12 : 8,
                      background: stage.ink,
                      opacity: isActive ? 1 : 0.45,
                      boxShadow: isActive
                        ? "1px 1px 3px rgba(34,34,34,0.18)"
                        : "none",
                      transition: `width ${v2Motion.hoverMs}ms ${v2Motion.easeSoft}, height ${v2Motion.hoverMs}ms ${v2Motion.easeSoft}, opacity ${v2Motion.hoverMs}ms ${v2Motion.easeSoft}`,
                    }}
                  >
                    <span className="sr-only">
                      {`${index + 1}. ${stage.label ?? stage.text}`}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {zoom ? (
        <CircleReveal
          color={zoom.color}
          to={zoom.to}
          origin={zoom.origin}
          mode="expand"
          onDone={() => setZoom(null)}
        />
      ) : null}
    </section>
  );
}
