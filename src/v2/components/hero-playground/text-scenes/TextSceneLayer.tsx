import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { measureSubtitle, type SceneId } from "./coords";
import { FakeCursor } from "./FakeCursor";
import { createSceneBag, parseDebugParams } from "./shuffle";
import { SCENE_META, type SceneApi, type SceneLocale } from "./scenes";
import { Timeline } from "./timeline";

export type TextSceneHandle = {
  /** @returns true if a scene started */
  requestStart: () => boolean;
  /** Cancel running scene (e.g. user picked another tool). */
  cancel: () => void;
  isRunning: () => boolean;
};

type TextSceneLayerProps = {
  locale: SceneLocale;
  boardRef: React.RefObject<HTMLElement | null>;
  /** Mark T active (e.g. DEV auto-start via ?scene=). */
  onSceneStart: () => void;
  onSceneEnd: (restoreTool: boolean) => void;
  onSceneCancel: () => void;
};

type CursorState = {
  x: number;
  y: number;
  visible: boolean;
  labelSide: "left" | "right";
};

type SelectionState = {
  left: number;
  top: number;
  width: number;
  height: number;
  visible: boolean;
};

type GuideState = {
  visible: boolean;
  offsetPx: number;
  boxLeft: number;
  boxTop: number;
  boxWidth: number;
  boxHeight: number;
};

type RedactionBar = {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
  opacity?: number;
};

type OverlayTextState = {
  text: string;
  left: number;
  top: number;
  visible: boolean;
  caret?: boolean;
  centered?: boolean;
};

/**
 * Decorative text-tool scenes. Absolute, aria-hidden, pointer-events none.
 */
export const TextSceneLayer = forwardRef<TextSceneHandle, TextSceneLayerProps>(
  function TextSceneLayer(
    { locale, boardRef, onSceneStart, onSceneEnd, onSceneCancel },
    ref,
  ) {
    const layerRef = useRef<HTMLDivElement>(null);
    const bagRef = useRef(createSceneBag());
    const abortRef = useRef<AbortController | null>(null);
    const timelineRef = useRef<Timeline | null>(null);
    const runningRef = useRef(false);
    const activeIdRef = useRef<SceneId | null>(null);

    const [cursor, setCursorState] = useState<CursorState>({
      x: 0,
      y: 0,
      visible: false,
      labelSide: "right",
    });
    const [selection, setSelection] = useState<SelectionState | null>(null);
    const [guides, setGuides] = useState<GuideState | null>(null);
    const [redactions, setRedactions] = useState<RedactionBar[]>([]);
    const [overlayText, setOverlayText] = useState<OverlayTextState | null>(
      null,
    );
    const [ctrlZ, setCtrlZState] = useState<{
      visible: boolean;
      x: number;
      y: number;
    }>({ visible: false, x: 0, y: 0 });
    const [activeMeta, setActiveMeta] = useState<{
      color: string;
      label: string;
    } | null>(null);

    const clearDecor = useCallback(() => {
      setCursorState({ x: 0, y: 0, visible: false, labelSide: "right" });
      setSelection(null);
      setGuides(null);
      setRedactions([]);
      setOverlayText(null);
      setCtrlZState({ visible: false, x: 0, y: 0 });
      setActiveMeta(null);
      const roles = document.querySelector<HTMLElement>("[data-scene-subtitle], .v2-hero-roles");
      if (roles) {
        roles.style.opacity = "";
        roles.style.transform = "";
      }
      document
        .querySelectorAll(".v2-text-scene__subtitle-clone")
        .forEach((n) => n.remove());
    }, []);

    const cancel = useCallback(() => {
      abortRef.current?.abort();
      abortRef.current = null;
      timelineRef.current?.dispose();
      timelineRef.current = null;
      runningRef.current = false;
      activeIdRef.current = null;
      clearDecor();
      onSceneCancel();
    }, [clearDecor, onSceneCancel]);

    const runScene = useCallback(
      async (id: SceneId, freezeAt: number | null) => {
        const layer = layerRef.current;
        const board = boardRef.current;
        const subtitle = document.querySelector<HTMLElement>("[data-scene-subtitle], .v2-hero-roles");
        if (!layer || !board || !subtitle) return;

        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        abortRef.current?.abort();
        const ac = new AbortController();
        abortRef.current = ac;
        runningRef.current = true;
        activeIdRef.current = id;
        clearDecor();
        onSceneStart();

        const meta = SCENE_META[id];
        setActiveMeta({ color: meta.color, label: meta.label(locale) });

        const typography = window.getComputedStyle(subtitle);
        layer.style.setProperty("--scene-color", typography.color);
        layer.style.setProperty("--scene-size", typography.fontSize);
        const metrics = measureSubtitle(subtitle, layer);
        const layerSize = {
          width: layer.clientWidth,
          height: layer.clientHeight,
        };

        const timeline = new Timeline({
          signal: ac.signal,
          freezeAt,
        });
        timelineRef.current = timeline;

        const api: SceneApi = {
          timeline,
          metrics,
          layerSize,
          locale,
          reducedMotion,
          setCursor: (s) =>
            setCursorState({
              x: s.x,
              y: s.y,
              visible: s.visible,
              labelSide: s.labelSide ?? "right",
            }),
          takeoverSubtitle: () => {
            const computed = window.getComputedStyle(subtitle);
            subtitle.style.opacity = "0";
            let clone = layer.querySelector<HTMLElement>(
              ".v2-text-scene__subtitle-clone",
            );
            if (!clone) {
              clone = document.createElement("p");
              clone.className = "v2-text-scene__subtitle-clone";
              clone.setAttribute("aria-hidden", "true");
              layer.appendChild(clone);
            }
            clone.textContent = subtitle.textContent;
            Object.assign(clone.style, {
              position: "absolute",
              left: `${metrics.left}px`,
              top: `${metrics.top}px`,
              width: `${metrics.width}px`,
              height: `${metrics.height}px`,
              margin: "0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              fontFamily: computed.fontFamily,
              fontSize: computed.fontSize,
              fontWeight: computed.fontWeight,
              letterSpacing: computed.letterSpacing,
              lineHeight: computed.lineHeight,
              color: computed.color,
              pointerEvents: "none",
              zIndex: "2",
              transform: "translateX(0px)",
              opacity: "1",
            });
            return {
              clone,
              setText: (text: string) => {
                clone!.textContent = text;
              },
              setOffsetX: (px: number) => {
                clone!.style.transform = `translateX(${px}px)`;
              },
              setOpacity: (o: number) => {
                clone!.style.opacity = String(o);
              },
              restore: () => {
                clone?.remove();
                subtitle.style.opacity = "";
                subtitle.style.transform = "";
              },
            };
          },
          setSelection: (box) => setSelection(box),
          setGuides: (state) => setGuides(state),
          setRedactions: (bars) => setRedactions(bars),
          setOverlayText: (state) =>
            setOverlayText(
              state
                ? {
                    ...state,
                    centered: state.text.startsWith("[") || undefined,
                  }
                : null,
            ),
          setCtrlZ: (visible, x, y) => setCtrlZState({ visible, x, y }),
        };

        try {
          await meta.run(api);
          if (!ac.signal.aborted) {
            runningRef.current = false;
            activeIdRef.current = null;
            clearDecor();
            onSceneEnd(true);
          }
        } catch {
          if (!ac.signal.aborted) {
            runningRef.current = false;
            activeIdRef.current = null;
            clearDecor();
            onSceneEnd(true);
          }
        } finally {
          timeline.dispose();
          if (timelineRef.current === timeline) timelineRef.current = null;
        }
      },
      [boardRef, clearDecor, locale, onSceneEnd, onSceneStart],
    );

    const requestStart = useCallback(() => {
      if (runningRef.current || !layerRef.current || !boardRef.current ||
          !document.querySelector("[data-scene-subtitle], .v2-hero-roles")) return false;
      const debug = parseDebugParams();
      const id = debug.scene ?? bagRef.current.next();
      void runScene(id, debug.t);
      return true;
    }, [boardRef, runScene]);

    useImperativeHandle(
      ref,
      () => ({
        requestStart,
        cancel,
        isRunning: () => runningRef.current,
      }),
      [cancel, requestStart],
    );

    // Auto-start debug scene once on mount in DEV.
    useEffect(() => {
      const debug = parseDebugParams();
      if (!debug.scene) return;
      const frame = window.requestAnimationFrame(() => {
        void runScene(debug.scene!, debug.t);
      });
      return () => window.cancelAnimationFrame(frame);
    }, [runScene]);

    // Abort only on real unmount — avoid cancel identity churn killing the scene.
    useEffect(() => {
      return () => {
        abortRef.current?.abort();
        timelineRef.current?.dispose();
        runningRef.current = false;
      };
    }, []);

    return (
      <div
        ref={layerRef}
        className="v2-text-scene"
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 130,
          pointerEvents: "none",
          overflow: "visible",
        }}
      >
        {selection?.visible ? (
          <div
            className="v2-text-scene__selection"
            style={{
              left: selection.left,
              top: selection.top,
              width: selection.width,
              height: selection.height,
              background: "rgba(156,76,255,0.35)",
            }}
          />
        ) : null}

        {guides?.visible ? (
          <>
            <div
              className="v2-text-scene__guide-line"
              style={{
                left: measureGuideX(layerRef.current, boardRef.current),
              }}
            />
            <div
              className="v2-text-scene__guide-box"
              style={{
                left: guides.boxLeft,
                top: guides.boxTop,
                width: guides.boxWidth,
                height: guides.boxHeight,
              }}
            >
              <span className="v2-text-scene__guide-handle v2-text-scene__guide-handle--tl" />
              <span className="v2-text-scene__guide-handle v2-text-scene__guide-handle--tr" />
              <span className="v2-text-scene__guide-handle v2-text-scene__guide-handle--bl" />
              <span className="v2-text-scene__guide-handle v2-text-scene__guide-handle--br" />
            </div>
            <div
              className="v2-text-scene__guide-pill"
              style={{
                left: measureGuideX(layerRef.current, boardRef.current),
                top: guides.boxTop - 22,
              }}
            >
              {guides.offsetPx} px
            </div>
          </>
        ) : null}

        {redactions.map((bar) => (
          <div
            key={bar.id}
            className="v2-text-scene__redaction"
            style={{
              left: bar.left,
              top: bar.top,
              width: bar.width,
              height: bar.height,
              opacity: bar.opacity ?? 1,
            }}
          />
        ))}

        {overlayText?.visible ? (
          <div
            className="v2-text-scene__overlay-text"
            style={{
              color: "var(--scene-color)",
              fontSize: "var(--scene-size, 16px)",
              fontWeight: 600,
              letterSpacing: "normal",
              zIndex: 2,
              left: overlayText.centered
                ? overlayText.left
                : overlayText.left,
              top: overlayText.top,
              transform: overlayText.text.startsWith("[")
                ? "translateX(-50%)"
                : undefined,
            }}
          >
            {overlayText.text}
            {overlayText.caret ? (
              <span className="v2-text-scene__caret" />
            ) : null}
          </div>
        ) : null}

        {ctrlZ.visible ? (
          <div
            className="v2-text-scene__ctrlz"
            style={{ left: ctrlZ.x, top: ctrlZ.y }}
          >
            Ctrl + Z
          </div>
        ) : null}

        {activeMeta ? (
          <FakeCursor
            color={activeMeta.color}
            label={activeMeta.label}
            x={cursor.x}
            y={cursor.y}
            visible={cursor.visible}
            labelSide={cursor.labelSide}
          />
        ) : null}
      </div>
    );
  },
);

function measureGuideX(
  layer: HTMLElement | null,
  board: HTMLElement | null,
): number {
  const name =
    board?.querySelector<HTMLElement>(".v2-hero-name-slot") ??
    document.querySelector<HTMLElement>(".v2-hero-name-slot");
  if (!layer || !name) return layer ? layer.clientWidth / 2 : 0;
  const nr = name.getBoundingClientRect();
  const lr = layer.getBoundingClientRect();
  return nr.left + nr.width / 2 - lr.left;
}
