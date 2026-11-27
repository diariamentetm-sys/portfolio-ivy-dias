import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { v2Theme } from "../../tokens/theme";
import { BoardPresence } from "./BoardPresence";
import { buildNamePixelsForBoard } from "./buildNamePixels";
import { HeroStickerClusters } from "./HeroStickerClusters";
import { HeroToolRail } from "./HeroToolRail";
import { isWorkshopPixel, isWorkshopSticky } from "./workshopCluster";
import {
  createId,
  type HeroItem,
  type HeroPoint,
  type HeroTool,
} from "./types";
import { useHeroHistory } from "./useHeroHistory";

/** Sticky slot on V2 home — keeps the rail fixed across hero → work. */
export const BOARD_RAIL_SLOT_ID = "v2-board-rail-slot";

const ACTIVE_INK = "#2B6DE5";

const STICKY_COLORS = [
  v2Theme.colors.yellow,
  v2Theme.colors.pink,
  v2Theme.colors.cyan,
  v2Theme.colors.lime,
] as const;

const PLACEHOLDER = {
  sticky: { pt: "ideia…", en: "idea…" },
  text: { pt: "texto", en: "text" },
} as const;

type HeroPlaygroundProps = {
  locale: "pt" | "en";
};

type DragState = {
  id: string;
  offsetX: number;
  offsetY: number;
};

type Movable = Extract<
  HeroItem,
  { kind: "sticky" | "text" | "shape" | "namePixel" }
>;

/**
 * @description Interactive hero canvas: ivy.DC Post-its + stickies/text/shapes/pen.
 */
export function HeroPlayground({ locale }: HeroPlaygroundProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const {
    items,
    canUndo,
    canRedo,
    commit,
    replaceQuiet,
    commitTransition,
    undo,
    redo,
  } = useHeroHistory([]);
  const [tool, setTool] = useState<HeroTool>("select");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [colorIndex, setColorIndex] = useState(0);
  const [shapeMode, setShapeMode] = useState<"rect" | "circle">("rect");
  const [connectStart, setConnectStart] = useState<HeroPoint | null>(null);
  const [draftStroke, setDraftStroke] = useState<HeroPoint[] | null>(null);
  const [draftConnect, setDraftConnect] = useState<HeroPoint | null>(null);
  const [railSlot, setRailSlot] = useState<HTMLElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const drawingRef = useRef(false);
  const didDragRef = useRef(false);
  const baselineRef = useRef<HeroItem[] | null>(null);
  const nameSeededRef = useRef(false);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    setRailSlot(document.getElementById(BOARD_RAIL_SLOT_ID));
  }, []);

  /**
   * Seed / re-anchor ivy.DC into `.v2-hero-name-slot` so the subtitle gap
   * is real (Post-its stay inside the slot, not over the roles line).
   * Depoimentos notes live in DepoimentosCluster (not board stickies).
   */
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;

    const layoutName = () => {
      const rect = board.getBoundingClientRect();
      if (rect.width < 80 || rect.height < 80) return;
      const pixels = buildNamePixelsForBoard(board);
      if (!nameSeededRef.current) {
        nameSeededRef.current = true;
        replaceQuiet(pixels);
        return;
      }
      replaceQuiet((prev) => {
        const others = prev.filter(
          (item) =>
            item.kind !== "namePixel" &&
            !(item.kind === "sticky" && isWorkshopSticky(item.id)),
        );
        const previousName = prev.filter(
          (item): item is Extract<HeroItem, { kind: "namePixel" }> =>
            item.kind === "namePixel" && !isWorkshopPixel(item.id),
        );

        const nextName =
          previousName.length === pixels.length
            ? pixels.map((pixel, index) => {
                const prior = previousName[index];
                const dragged =
                  prior &&
                  (Math.abs(prior.x - prior.homeX) > 0.15 ||
                    Math.abs(prior.y - prior.homeY) > 0.15);
                if (dragged && prior) {
                  return {
                    ...prior,
                    homeX: pixel.homeX,
                    homeY: pixel.homeY,
                    size: pixel.size,
                  };
                }
                return {
                  ...pixel,
                  id: prior?.id ?? pixel.id,
                };
              })
            : pixels;

        return [...others, ...nextName];
      });
    };

    const frame = window.requestAnimationFrame(layoutName);
    const lateA = window.setTimeout(layoutName, 100);
    const lateB = window.setTimeout(layoutName, 350);
    const ro = new ResizeObserver(() => layoutName());
    ro.observe(board);
    const slot = document.querySelector(".v2-hero-name-slot");
    if (slot) ro.observe(slot);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(lateA);
      window.clearTimeout(lateB);
      ro.disconnect();
    };
  }, [replaceQuiet]);

  const labels =
    locale === "en"
      ? {
          rail: "Board tools",
          select: "Select",
          text: "Text",
          sticky: "Sticky note",
          shapes: "Shapes",
          connect: "Connector",
          pen: "Pen",
          add: "Quick sticky",
          undo: "Undo",
          redo: "Redo",
          board: "Playground board",
          hint: "Click the board to place. Drag with Select. Delete removes.",
        }
      : {
          rail: "Ferramentas do board",
          select: "Selecionar",
          text: "Texto",
          sticky: "Post-it",
          shapes: "Formas",
          connect: "Conector",
          pen: "Caneta",
          add: "Post-it rápido",
          undo: "Desfazer",
          redo: "Refazer",
          board: "Board interativo",
          hint: "Clique no board para colocar. Arraste com Selecionar. Delete remove.",
        };

  const toLocal = useCallback((clientX: number, clientY: number): HeroPoint | null => {
    const board = boardRef.current;
    if (!board) return null;
    const rect = board.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  }, []);

  const nextStickyColor = useCallback(() => {
    const color = STICKY_COLORS[colorIndex % STICKY_COLORS.length];
    setColorIndex((value) => value + 1);
    return color;
  }, [colorIndex]);

  const placeSticky = useCallback(
    (point: HeroPoint) => {
      const item: HeroItem = {
        id: createId("sticky"),
        kind: "sticky",
        x: point.x,
        y: point.y,
        text: PLACEHOLDER.sticky[locale],
        color: nextStickyColor(),
        rotate: Math.random() * 6 - 3,
      };
      commit((prev) => [...prev, item]);
      baselineRef.current = [...itemsRef.current, item];
      setSelectedId(item.id);
      setEditingId(item.id);
      setTool("select");
    },
    [commit, locale, nextStickyColor],
  );

  const placeText = useCallback(
    (point: HeroPoint) => {
      const item: HeroItem = {
        id: createId("text"),
        kind: "text",
        x: point.x,
        y: point.y,
        text: PLACEHOLDER.text[locale],
      };
      commit((prev) => [...prev, item]);
      baselineRef.current = [...itemsRef.current, item];
      setSelectedId(item.id);
      setEditingId(item.id);
      setTool("select");
    },
    [commit, locale],
  );

  const placeShape = useCallback(
    (point: HeroPoint) => {
      const item: HeroItem = {
        id: createId("shape"),
        kind: "shape",
        x: point.x,
        y: point.y,
        shape: shapeMode,
        color: v2Theme.colors.ink,
      };
      commit((prev) => [...prev, item]);
      setSelectedId(item.id);
      setShapeMode((mode) => (mode === "rect" ? "circle" : "rect"));
      setTool("select");
    },
    [commit, shapeMode],
  );

  const handleToolChange = (next: HeroTool) => {
    if (next === "add") {
      placeSticky({
        x: 18 + Math.random() * 18,
        y: 28 + Math.random() * 30,
      });
      return;
    }
    setTool(next);
    setConnectStart(null);
    setDraftConnect(null);
    setEditingId(null);
  };

  const updateItemText = (id: string, text: string) => {
    replaceQuiet((prev) =>
      prev.map((item) =>
        item.id === id && (item.kind === "sticky" || item.kind === "text")
          ? { ...item, text }
          : item,
      ),
    );
  };

  const beginEdit = (id: string) => {
    baselineRef.current = itemsRef.current;
    setSelectedId(id);
    setEditingId(id);
  };

  const finishTextEdit = () => {
    if (baselineRef.current) {
      commitTransition(baselineRef.current, itemsRef.current);
      baselineRef.current = null;
    }
    setEditingId(null);
  };

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    commit((prev) => prev.filter((item) => item.id !== selectedId));
    setSelectedId(null);
    setEditingId(null);
  }, [commit, selectedId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
        return;
      }
      if (typing) return;
      if ((event.key === "Delete" || event.key === "Backspace") && selectedId) {
        event.preventDefault();
        deleteSelected();
      }
      if (event.key === "Escape") {
        setSelectedId(null);
        setEditingId(null);
        setConnectStart(null);
        setDraftConnect(null);
        setTool("select");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteSelected, redo, selectedId, undo]);

  const onBoardPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest("[data-hero-item]")) return;
    if (target.closest(".v2-hero-tool-rail")) return;

    const point = toLocal(event.clientX, event.clientY);
    if (!point) return;

    if (tool === "select") {
      setSelectedId(null);
      setEditingId(null);
      return;
    }

    if (tool === "sticky") {
      placeSticky(point);
      return;
    }
    if (tool === "text") {
      placeText(point);
      return;
    }
    if (tool === "shapes") {
      placeShape(point);
      return;
    }
    if (tool === "connect") {
      if (!connectStart) {
        setConnectStart(point);
        setDraftConnect(point);
        return;
      }
      const item: HeroItem = {
        id: createId("connector"),
        kind: "connector",
        x1: connectStart.x,
        y1: connectStart.y,
        x2: point.x,
        y2: point.y,
      };
      commit((prev) => [...prev, item]);
      setConnectStart(null);
      setDraftConnect(null);
      setSelectedId(item.id);
      setTool("select");
      return;
    }
    if (tool === "pen") {
      drawingRef.current = true;
      setDraftStroke([point]);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const onBoardPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const point = toLocal(event.clientX, event.clientY);
    if (!point) return;

    if (tool === "connect" && connectStart) {
      setDraftConnect(point);
    }

    if (drawingRef.current) {
      setDraftStroke((prev) => (prev ? [...prev, point] : [point]));
      return;
    }

    const drag = dragRef.current;
    if (!drag) return;
    didDragRef.current = true;
    replaceQuiet((prev) =>
      prev.map((item) => {
        if (item.id !== drag.id) return item;
        if (item.kind === "connector" || item.kind === "stroke") return item;
        return {
          ...item,
          x: point.x - drag.offsetX,
          y: point.y - drag.offsetY,
        };
      }),
    );
  };

  const onBoardPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drawingRef.current && draftStroke && draftStroke.length > 1) {
      const item: HeroItem = {
        id: createId("stroke"),
        kind: "stroke",
        points: draftStroke,
        color: v2Theme.colors.ink,
      };
      commit((prev) => [...prev, item]);
      setSelectedId(item.id);
    }
    drawingRef.current = false;
    setDraftStroke(null);

    if (dragRef.current) {
      if (didDragRef.current && baselineRef.current) {
        commitTransition(baselineRef.current, itemsRef.current);
      }
      dragRef.current = null;
      didDragRef.current = false;
      baselineRef.current = null;
    }

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }
  };

  const startDrag = (
    event: ReactPointerEvent,
    item: Movable,
    options?: { always?: boolean },
  ) => {
    if (!options?.always && tool !== "select") return;
    event.stopPropagation();
    event.preventDefault();
    const point = toLocal(event.clientX, event.clientY);
    if (!point) return;
    setSelectedId(item.id);
    setTool("select");
    baselineRef.current = itemsRef.current;

    if (item.kind === "namePixel") {
      const maxZ = itemsRef.current.reduce(
        (max, entry) =>
          entry.kind === "namePixel" ? Math.max(max, entry.z) : max,
        0,
      );
      replaceQuiet((prev) =>
        prev.map((entry) =>
          entry.id === item.id && entry.kind === "namePixel"
            ? { ...entry, z: maxZ + 1 }
            : entry,
        ),
      );
    }

    dragRef.current = {
      id: item.id,
      offsetX: point.x - item.x,
      offsetY: point.y - item.y,
    };
    didDragRef.current = false;
    boardRef.current?.setPointerCapture?.(event.pointerId);
  };

  const cursor =
    tool === "pen" || tool === "connect"
      ? "crosshair"
      : tool === "select"
        ? "default"
        : "cell";

  const connectors = items.filter(
    (item): item is Extract<HeroItem, { kind: "connector" }> =>
      item.kind === "connector",
  );
  const strokes = items.filter(
    (item): item is Extract<HeroItem, { kind: "stroke" }> => item.kind === "stroke",
  );

  return (
    <div
      ref={boardRef}
      role="application"
      aria-label={labels.board}
      onPointerDown={onBoardPointerDown}
      onPointerMove={onBoardPointerMove}
      onPointerUp={onBoardPointerUp}
      onPointerCancel={onBoardPointerUp}
      className="v2-hero-playground"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 4,
        cursor,
        touchAction: tool === "pen" ? "none" : "manipulation",
        containerType: "size",
      }}
    >
      <p className="sr-only">{labels.hint}</p>

      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          overflow: "visible",
          pointerEvents: "none",
        }}
      >
        {strokes.map((item) => (
          <path
            key={item.id}
            d={item.points
              .map((point, index) =>
                `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
              )
              .join(" ")}
            fill="none"
            stroke={selectedId === item.id ? ACTIVE_INK : item.color}
            strokeWidth={0.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {draftStroke && draftStroke.length > 1 ? (
          <path
            d={draftStroke
              .map((point, index) =>
                `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
              )
              .join(" ")}
            fill="none"
            stroke={v2Theme.colors.ink}
            strokeWidth={0.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.85}
          />
        ) : null}
      </svg>

      <svg
        aria-hidden="true"
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          overflow: "visible",
          pointerEvents: "none",
        }}
      >
        <defs>
          <marker
            id="hero-arrow-head"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill={v2Theme.colors.ink} />
          </marker>
        </defs>
        {connectors.map((item) => (
          <line
            key={item.id}
            x1={`${item.x1}%`}
            y1={`${item.y1}%`}
            x2={`${item.x2}%`}
            y2={`${item.y2}%`}
            stroke={selectedId === item.id ? ACTIVE_INK : v2Theme.colors.ink}
            strokeWidth={selectedId === item.id ? 2.5 : 1.8}
            strokeLinecap="round"
            markerEnd="url(#hero-arrow-head)"
          />
        ))}
        {draftConnect && connectStart ? (
          <line
            x1={`${connectStart.x}%`}
            y1={`${connectStart.y}%`}
            x2={`${draftConnect.x}%`}
            y2={`${draftConnect.y}%`}
            stroke={v2Theme.colors.ink}
            strokeWidth={1.6}
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        ) : null}
      </svg>

      {items.map((item) => {
        if (item.kind === "stroke") return null;

        if (item.kind === "connector") {
          return (
            <button
              key={item.id}
              type="button"
              data-hero-item={item.id}
              aria-label={labels.connect}
              onClick={(event) => {
                event.stopPropagation();
                if (tool === "select") setSelectedId(item.id);
              }}
              style={{
                position: "absolute",
                left: `${(item.x1 + item.x2) / 2}%`,
                top: `${(item.y1 + item.y2) / 2}%`,
                width: 18,
                height: 18,
                transform: "translate(-50%, -50%)",
                borderRadius: 999,
                border:
                  selectedId === item.id ? `2px solid ${ACTIVE_INK}` : "none",
                background: "transparent",
                cursor: tool === "select" ? "pointer" : "inherit",
                padding: 0,
              }}
            />
          );
        }

        if (item.kind === "shape") {
          const selected = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-hero-item={item.id}
              aria-label={item.shape}
              onPointerDown={(event) => startDrag(event, item)}
              onClick={(event) => {
                event.stopPropagation();
                setSelectedId(item.id);
              }}
              style={{
                position: "absolute",
                left: `${item.x}%`,
                top: `${item.y}%`,
                width: item.shape === "circle" ? 56 : 52,
                height: item.shape === "circle" ? 56 : 52,
                transform: "translate(-50%, -50%)",
                borderRadius: item.shape === "circle" ? "50%" : 4,
                background: item.shape === "rect" ? item.color : "transparent",
                border:
                  item.shape === "circle"
                    ? `2.5px solid ${item.color}`
                    : "none",
                outline: selected ? `2px solid ${ACTIVE_INK}` : "none",
                outlineOffset: 3,
                boxShadow: "0 4px 14px rgba(34,34,34,0.12)",
                cursor: tool === "select" ? "grab" : "inherit",
                padding: 0,
              }}
            />
          );
        }

        if (item.kind === "text") {
          const selected = selectedId === item.id;
          const editing = editingId === item.id;
          return (
            <div
              key={item.id}
              data-hero-item={item.id}
              onPointerDown={(event) => {
                if (!editing) startDrag(event, item);
              }}
              onDoubleClick={(event) => {
                event.stopPropagation();
                beginEdit(item.id);
              }}
              onClick={(event) => {
                event.stopPropagation();
                setSelectedId(item.id);
              }}
              style={{
                position: "absolute",
                left: `${item.x}%`,
                top: `${item.y}%`,
                transform: "translate(-50%, -50%)",
                minWidth: 48,
                padding: "4px 8px",
                outline: selected ? `2px solid ${ACTIVE_INK}` : "none",
                outlineOffset: 2,
                cursor: tool === "select" ? "grab" : "inherit",
                fontFamily: "var(--v2-font-body)",
                fontWeight: 600,
                fontSize: "clamp(14px, 1.6vw, 18px)",
                color: v2Theme.colors.ink,
                background: "transparent",
              }}
            >
              {editing ? (
                <input
                  autoFocus
                  value={item.text}
                  aria-label={labels.text}
                  onChange={(event) => updateItemText(item.id, event.target.value)}
                  onBlur={finishTextEdit}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      finishTextEdit();
                    }
                  }}
                  style={{
                    border: "none",
                    background: "transparent",
                    font: "inherit",
                    color: "inherit",
                    width: Math.max(64, item.text.length * 10),
                    outline: "none",
                    textAlign: "center",
                  }}
                />
              ) : (
                item.text
              )}
            </div>
          );
        }

        if (item.kind === "namePixel") {
          /* Skip leftover workshop glyph piles from the broken seed. */
          if (isWorkshopPixel(item.id)) return null;
          const selected = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-hero-item={item.id}
              className="v2-postit"
              aria-label={`Post-it ${item.letter}`}
              onPointerDown={(event) =>
                startDrag(event, item, { always: true })
              }
              onClick={(event) => {
                event.stopPropagation();
                setSelectedId(item.id);
              }}
              data-name-pixel=""
              data-postit-color={item.color}
              style={{
                position: "absolute",
                left: `${item.x}%`,
                top: `${item.y}%`,
                width: `${item.size}cqw`,
                aspectRatio: "1",
                padding: 0,
                border: "none",
                transform: `translate(-50%, -50%) rotate(${item.rotate}deg)`,
                background: item.color,
                boxShadow: item.shadow,
                filter: `brightness(${item.shade})`,
                outline: selected ? `2px solid ${ACTIVE_INK}` : "none",
                outlineOffset: 2,
                cursor: "grab",
                zIndex: 10 + item.z,
                touchAction: "none",
              }}
            />
          );
        }

        if (item.kind !== "sticky") return null;

        const selected = selectedId === item.id;
        const editing = editingId === item.id;
        if (isWorkshopSticky(item.id)) return null;

        return (
          <div
            key={item.id}
            data-hero-item={item.id}
            className="v2-postit"
            onPointerDown={(event) => {
              if (!editing) startDrag(event, item);
            }}
            onDoubleClick={(event) => {
              event.stopPropagation();
              beginEdit(item.id);
            }}
            onClick={(event) => {
              event.stopPropagation();
              setSelectedId(item.id);
            }}
            style={{
              position: "absolute",
              left: `${item.x}%`,
              top: `${item.y}%`,
              width: 108,
              minHeight: 108,
              transform: `translate(-50%, -50%) rotate(${item.rotate}deg)`,
              background: item.color,
              padding: 10,
              outline: selected ? `2px solid ${ACTIVE_INK}` : "none",
              outlineOffset: 3,
              cursor: tool === "select" ? "grab" : "inherit",
              boxSizing: "border-box",
              overflow: "hidden",
            }}
          >
            {editing ? (
              <textarea
                autoFocus
                value={item.text}
                aria-label={labels.sticky}
                onChange={(event) => updateItemText(item.id, event.target.value)}
                onBlur={finishTextEdit}
                rows={3}
                style={{
                  width: "100%",
                  height: "100%",
                  border: "none",
                  resize: "none",
                  background: "transparent",
                  fontFamily: "var(--v2-font-body)",
                  fontSize: 13,
                  lineHeight: 1.35,
                  color: v2Theme.colors.ink,
                  outline: "none",
                }}
              />
            ) : (
              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  lineHeight: 1.35,
                  fontWeight: 500,
                  wordBreak: "break-word",
                }}
              >
                {item.text}
              </p>
            )}
          </div>
        );
      })}

      {(() => {
        const rail = (
          <HeroToolRail
            tool={tool}
            onToolChange={handleToolChange}
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={undo}
            onRedo={redo}
            labels={labels}
          />
        );
        return railSlot ? createPortal(rail, railSlot) : rail;
      })()}

      <HeroStickerClusters locale={locale} boardRef={boardRef} />
      <BoardPresence />
    </div>
  );
}
