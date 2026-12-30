import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { transitionPalette, v2Theme } from "../../tokens/theme";
import { BoardPresence } from "./BoardPresence";
import {
  BoardToys,
  spawnReaction,
  useStampMilestone,
} from "./BoardToys";
import { buildNamePixelsForBoard } from "./buildNamePixels";
import { buildPreviewLetteringPixels } from "../../preview/letteringPixels";
import { ConnectorSlingshot } from "./ArrowSlingshot";
import { HeroStickerClusters } from "./HeroStickerClusters";
import { HeroToolRail } from "./HeroToolRail";
import {
  TextSceneLayer,
  type TextSceneHandle,
} from "./text-scenes/TextSceneLayer";
import { VisitorStickyFocus, type TestimonialDraft } from "./VisitorStickyFocus";
import { isWorkshopPixel, isWorkshopSticky, type PendingTestimonial } from "./workshopCluster";
import {
  createId,
  isMatilhaShape,
  petForShape,
  type HeroItem,
  type HeroPetName,
  type HeroPoint,
  type HeroStampEmoji,
  type HeroSticky,
  type HeroTool,
} from "./types";
import { useHeroHistory } from "./useHeroHistory";
import { useMatilhaPets } from "./useMatilhaPets";
import { useTracoLivre } from "./useTracoLivre";
import type { PostitFocusSeed } from "../../motion/postitFocusHome";
import { useLocale } from "../../../i18n/LocaleContext";
import {
  FIGURINHA_BY_EMOJI,
  createHomeFigurinhas,
  loadFigurinhasScript,
  warmFigurinhasMedia,
  type IvyFigurinhasFx,
} from "../../ivy/ivyFigurinhas";

/** Sticky slot on V2 home — keeps the rail fixed across hero → work. */
export const BOARD_RAIL_SLOT_ID = "v2-board-rail-slot";

const ACTIVE_INK = "#2B6DE5";
const DRAG_THRESHOLD_PX = 5;
const STAMP_DRAG_THRESHOLD_PX = 6;
const STAMP_FX_CLICK_PX = 12;
/** Drawn connectors hang on the board, then path-morph slingshot away. */
const CONNECTOR_HOLD_MS = 2000;
/** Matches ConnectorSlingshot choreography (phases 1–6). */
const CONNECTOR_FLING_MS = 2300;
/** Matilha black square — matches pets/board.html minimum. */
const MATILHA_MIN_PX = 125;
const MATILHA_DEFAULT_PX = 210;

const STICKY_COLOR = transitionPalette.lime;

const PLACEHOLDER = {
  sticky: { pt: "ideia…", en: "idea…" },
  text: { pt: "texto", en: "text" },
} as const;

function seedFromElement(
  el: HTMLElement,
  rotate: number,
): PostitFocusSeed {
  const rect = el.getBoundingClientRect();
  return {
    left: rect.left,
    top: rect.top,
    width: Math.max(rect.width, 1),
    height: Math.max(rect.height, 1),
    rotate,
  };
}

type HeroPlaygroundProps = {
  suspended?: boolean;
  locale: "pt" | "en";
  /** Preview hero uses the lavender lettering instead of the yellow ivy.DC seed. */
  variant?: "home" | "preview" | "ivy";
};

type DragState = {
  id: string;
  pointerId: number;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
};

type StickyPaper = {
  color: string;
  rotate: number;
};

type StickyGhost = StickyPaper & {
  clientX: number;
  clientY: number;
};

type ShapeGhost = {
  shape: "rect" | "circle";
  clientX: number;
  clientY: number;
  size: number;
};

type StampGhost = {
  emoji: HeroStampEmoji;
  clientX: number;
  clientY: number;
};

function defaultMatilhaSizePx(board: HTMLElement | null) {
  const width = board?.clientWidth ?? 0;
  return width > 0 ? Math.min(MATILHA_DEFAULT_PX, width * 0.22) : MATILHA_DEFAULT_PX;
}

function isBoardDropPoint(point: HeroPoint) {
  return point.x >= 0 && point.x <= 100 && point.y >= 0 && point.y <= 100;
}

type RailStickyDrag = {
  pointerId: number;
  startX: number;
  startY: number;
  paper: StickyPaper;
  moved: boolean;
};

function movedPastThreshold(
  gesture: Pick<DragState, "startX" | "startY">,
  clientX: number,
  clientY: number,
) {
  return Math.hypot(clientX - gesture.startX, clientY - gesture.startY) >= DRAG_THRESHOLD_PX;
}

function moveBoardItem(items: HeroItem[], drag: DragState, point: HeroPoint) {
  return items.map((item) => {
    if (item.id !== drag.id || item.kind === "connector" || item.kind === "stroke") {
      return item;
    }
    const x = point.x - drag.offsetX;
    const y = point.y - drag.offsetY;
    if (item.kind === "sticky") {
      return { ...item, x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
    }
    return { ...item, x, y };
  });
}

type Movable = Extract<
  HeroItem,
  { kind: "sticky" | "text" | "shape" | "namePixel" | "stamp" }
>;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * @description Interactive hero canvas: ivy.DC Post-its + stickies/text/shapes/pen.
 */
export function HeroPlayground({
  locale,
  variant = "home",
  suspended = false,
}: HeroPlaygroundProps) {
  const preview = variant === "preview" || variant === "ivy";
  const ivyHome = variant === "ivy";
  const { t } = useLocale();
  const boardRef = useRef<HTMLDivElement>(null);
  const matilhaLayerRef = useRef<HTMLDivElement>(null);
  const tracoLayerRef = useRef<HTMLDivElement>(null);
  const [tracoBusy, setTracoBusy] = useState(false);
  const [tracoTick, setTracoTick] = useState(0);
  const petInteractingRef = useRef(false);
  const [packHost, setPackHost] = useState<HTMLElement | null>(null);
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
  const textSceneRef = useRef<TextSceneHandle | null>(null);
  const toolBeforeTextScene = useRef<HeroTool>("select");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [connectStart, setConnectStart] = useState<HeroPoint | null>(null);
  const [draftStroke, setDraftStroke] = useState<HeroPoint[] | null>(null);
  const [draftConnect, setDraftConnect] = useState<HeroPoint | null>(null);
  const [draftMatilha, setDraftMatilha] = useState<{
    pointerId: number;
    originX: number;
    originY: number;
    x: number;
    y: number;
    sizePct: number;
  } | null>(null);
  /** Sync ref so pointerup in the same gesture sees the draft (state would be stale). */
  const draftMatilhaRef = useRef<typeof draftMatilha>(null);
  const [railSlot, setRailSlot] = useState<HTMLElement | null>(null);
  const [settlingIds, setSettlingIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const dragRef = useRef<DragState | null>(null);
  const drawingRef = useRef(false);
  const didDragRef = useRef(false);
  const draggedStickyIdRef = useRef<string | null>(null);
  /** Ignore textarea blur while the placing click is still settling focus. */
  const ignoreEditBlurRef = useRef(false);
  const emptyNotes = useRef(new Map<string, () => void>());
  useEffect(() => {
    const notes = emptyNotes.current;
    return () => {
      notes.forEach(cancel => cancel());
      notes.clear();
    };
  }, []);

  function discardEmptyNote(id: string) {
    emptyNotes.current.get(id)?.();
    let animation: Animation | undefined;
    const notes = emptyNotes.current;
    const timer = window.setTimeout(() => {
      const note = document.querySelector<HTMLElement>(`[data-visitor-sticky="${CSS.escape(id)}"]`);
      const finish = () => {
        notes.delete(id);
        delete draftContacts.current[id];
        replaceQuiet(prev => prev.filter(item => item.id !== id));
        setSelectedId(current => current === id ? null : current);
      };
      if (!note) return finish();
      const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const paper = "polygon(0% 0%,25% 0%,50% 0%,78% 0%,100% 0%,100% 24%,100% 50%,100% 77%,100% 100%,74% 100%,50% 100%,23% 100%,0% 100%,0% 74%,0% 52%,0% 26%)";
      const fold = "polygon(13% 6%,32% 15%,57% 2%,72% 9%,96% 5%,83% 32%,100% 46%,86% 68%,89% 93%,70% 81%,47% 97%,30% 89%,4% 92%,17% 63%,1% 46%,10% 27%)";
      const ball = "polygon(10% 21%,28% 14%,43% 2%,68% 7%,82% 18%,92% 38%,88% 50%,97% 63%,80% 82%,64% 87%,48% 98%,28% 92%,13% 79%,4% 58%,9% 44%,5% 33%)";
      const drop = Math.max(100, window.innerHeight - note.getBoundingClientRect().top + 80);
      const drift = note.getBoundingClientRect().left > window.innerWidth / 2 ? -1 : 1;
      const duration = 540 + Math.sqrt(2 * drop / 2600) * 1000;
      const frames: Keyframe[] = quiet ? [{ opacity: 1 }, { opacity: 0 }] : [
        { offset: 0, clipPath: paper, transform: getComputedStyle(note).transform },
        { offset: 140 / duration, clipPath: fold, transform: "translate(-50%, -50%) rotate(-12deg) scale(.83,.94)" },
        { offset: 260 / duration, clipPath: fold, transform: "translate(-50%, -52%) rotate(9deg) scale(.68,.48)" },
        { offset: 400 / duration, clipPath: ball, transform: "translate(-50%, -58%) rotate(-9deg) scale(.35,.44)" },
        { offset: 540 / duration, clipPath: ball, transform: "translate(-50%, -66%) rotate(18deg) scale(.4,.37)" },
      ];
      if (!quiet) {
        note.dataset.crumpling = "true";
        // Constant lateral speed and acceleration under gravity.
        for (let i = 1; i <= 24; i++) {
          const t = i / 24;
          frames.push({
            clipPath: ball,
            transform: `translate(calc(-50% + ${drift * 54 * t}px), calc(-66% + ${drop * t * t}px)) rotate(${18 + drift * 260 * t}deg) scale(.4,.37)`,
          });
        }
      }
      animation = note.animate(frames, { duration: quiet ? 160 : duration, fill: "forwards" });
      animation.onfinish = finish;
    }, 3000);
    notes.set(id, () => {
      window.clearTimeout(timer);
      if (animation) {
        animation.onfinish = null;
        const target = (animation.effect as KeyframeEffect | null)?.target;
        target?.removeAttribute("data-crumpling");
        animation.cancel();
      }
      notes.delete(id);
    });
  }

  const [focusStickyId, setFocusStickyId] = useState<string | null>(null);
  const [pendingTestimonials, setPendingTestimonials] = useState<PendingTestimonial[]>([]);
  const draftContacts = useRef<Record<string, Omit<TestimonialDraft, "message">>>({});
  const [stickyGhost, setStickyGhost] = useState<StickyGhost | null>(null);
  const [shapeGhost, setShapeGhost] = useState<ShapeGhost | null>(null);
  const shapeGhostRef = useRef<ShapeGhost | null>(null);
  const [stampGhost, setStampGhost] = useState<StampGhost | null>(null);
  const stampGhostRef = useRef<StampGhost | null>(null);
  const carryDropArmedRef = useRef(false);
  shapeGhostRef.current = shapeGhost;
  stampGhostRef.current = stampGhost;
  const [flingingConnectors, setFlingingConnectors] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const connectorHoldTimers = useRef<Map<string, number>>(new Map());
  const railStickyDragRef = useRef<RailStickyDrag | null>(null);
  const baselineRef = useRef<HeroItem[] | null>(null);
  const nameSeededRef = useRef(false);
  const toysLayerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const noteStampMilestone = useStampMilestone();
  const figurinhasRef = useRef<IvyFigurinhasFx | null>(null);
  const stampSkipFxRef = useRef(false);
  const stampTravelRef = useRef(0);
  const figurinhaPlayedAtRef = useRef(0);

  const triggerSettle = useCallback((id: string) => {
    if (prefersReducedMotion()) return;
    setSettlingIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    window.setTimeout(() => {
      setSettlingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 480);
  }, []);

  useEffect(() => {
    setRailSlot(document.getElementById(BOARD_RAIL_SLOT_ID));
    setPackHost(boardRef.current?.closest<HTMLElement>(".v2-frame--hero") ?? null);
  }, []);

  useEffect(() => {
    if (!preview) return;
    const hero = boardRef.current?.closest<HTMLElement>(".ivy-home__board, .preview-v2");
    if (!hero) return;
    let cancelled = false;

    let lastScrollY = window.scrollY;
    const stopOnGallery = () => {
      const nextY = window.scrollY;
      const scrollStarted = nextY > lastScrollY + 2;
      lastScrollY = nextY;
      if (
        (scrollStarted && nextY > 4) ||
        hero.closest(".ivy-home")?.classList.contains("is-gallery")
      ) {
        figurinhasRef.current?.stop();
      }
    };

    void loadFigurinhasScript()
      .then(() => {
        if (cancelled) return;
        figurinhasRef.current ??= createHomeFigurinhas(hero);
      })
      .catch(() => {
        figurinhasRef.current = null;
      });

    window.addEventListener("scroll", stopOnGallery, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener("scroll", stopOnGallery);
      figurinhasRef.current?.stop();
      figurinhasRef.current = null;
    };
  }, [preview]);

  useEffect(() => {
    if (!packHost) return;
    const capture = tool === "pen" || tracoBusy;
    if (capture) packHost.dataset.tracoCapture = "true";
    else delete packHost.dataset.tracoCapture;
    return () => {
      delete packHost.dataset.tracoCapture;
    };
  }, [packHost, tool, tracoBusy]);

  /**
   * Seed / re-anchor ivy.DC into `.v2-hero-name-slot` so the subtitle gap
   * is real (Post-its stay inside the slot, not over the roles line).
   * Depoimentos notes live in DepoimentosCluster (not board stickies).
   */
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;

    const layoutName = () => {
      if (ivyHome) {
        if (!nameSeededRef.current) {
          nameSeededRef.current = true;
          replaceQuiet((prev) =>
            prev.filter(
              (item) =>
                item.kind !== "namePixel" &&
                !(item.kind === "sticky" && isWorkshopSticky(item.id)),
            ),
          );
        }
        return;
      }
      const rect = board.getBoundingClientRect();
      if (rect.width < 80 || rect.height < 80) return;
      const pixels = preview
        ? buildPreviewLetteringPixels(board)
        : buildNamePixelsForBoard(board);
      if (preview && pixels.length === 0) {
        window.setTimeout(layoutName, 80);
        return;
      }
      if (!nameSeededRef.current) {
        nameSeededRef.current = true;
        replaceQuiet(pixels);
        if (preview) {
          board.closest(".preview-v2")?.classList.add("is-lettering-live");
        }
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
                    paperH: pixel.paperH,
                    paperSrc: pixel.paperSrc,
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
    const images = preview
      ? Array.from(document.querySelectorAll<HTMLImageElement>("[data-lettering-tile]"))
      : [];
    images.forEach((image) => image.addEventListener("load", layoutName));
    const ro = new ResizeObserver(() => layoutName());
    ro.observe(board);
    const slot = document.querySelector(
      preview ? ".preview-v2__lettering" : ".v2-hero-name-slot",
    );
    if (slot) ro.observe(slot);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(lateA);
      window.clearTimeout(lateB);
      images.forEach((image) => image.removeEventListener("load", layoutName));
      ro.disconnect();
      if (preview) {
        board.closest(".preview-v2")?.classList.remove("is-lettering-live");
      }
    };
  }, [ivyHome, preview, replaceQuiet]);

  const labels =
    locale === "en"
      ? {
          rail: "Board tools",
          select: "Select",
          text: "Text",
          sticky: "Sticky note",
          shapes: "Geometric shapes",
          connect: "Connector",
          pen: "Pen",
          stamp: "Stickers",
          add: "Quick sticky",
          undo: "Undo",
          redo: "Redo",
          clear: t.traco.clear,
          square: "Square",
          circle: "Circle",
          stamps: {
            "🔥": "Fire",
            "👍": "Thumbs up",
            "⭐": "Star",
            "✅": "Check",
            "💡": "Idea",
            "🎯": "Target",
          },
          board: "Playground board",
          hint: "Drag a sticky note from the toolbar onto the board. Click a placed note to write or edit.",
        }
      : {
          rail: "Ferramentas do board",
          select: "Selecionar",
          text: "Texto",
          sticky: "Post-it",
          shapes: "Elementos geométricos",
          connect: "Conector",
          pen: "Caneta",
          stamp: "Figurinhas",
          add: "Post-it rápido",
          undo: "Desfazer",
          redo: "Refazer",
          clear: t.traco.clear,
          square: "Quadrado",
          circle: "Círculo",
          stamps: {
            "🔥": "Fogo",
            "👍": "Joinha",
            "⭐": "Estrela",
            "✅": "Certo",
            "💡": "Ideia",
            "🎯": "Alvo",
          },
          board: "Board interativo",
          hint: "Arraste um post-it da barra para o quadro. Clique no papel para escrever ou editar.",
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

  const newStickyPaper = useCallback(
    (): StickyPaper => ({
      color: STICKY_COLOR,
      rotate: Math.random() * 6 - 3,
    }),
    [],
  );

  const placeSticky = useCallback(
    (point: HeroPoint, paper = newStickyPaper()) => {
      const item: HeroSticky = {
        id: createId("sticky"),
        kind: "sticky",
        x: point.x,
        y: point.y,
        text: PLACEHOLDER.sticky[locale],
        color: paper.color,
        rotate: paper.rotate,
      };
      commit((prev) => [...prev, item]);
      setSelectedId(item.id);
      setEditingId(null);
      setTool("select");
      setStickyGhost(null);
      triggerSettle(item.id);
      return item.id;
    },
    [commit, locale, newStickyPaper, triggerSettle],
  );

  const placeStamp = useCallback(
    (point: HeroPoint, emoji: HeroStampEmoji) => {
      const board = boardRef.current;
      if (!board) return;
      stampGhostRef.current = null;
      carryDropArmedRef.current = false;
      setSelectedId(null);
      setTool("select");
      setStampGhost(null);
      // A stamp is a transient reaction. Undo/redo must never resurrect it.
      const marker = document.createElement("span");
      marker.textContent = emoji;
      marker.setAttribute("aria-hidden", "true");
      marker.style.cssText = `position:absolute;left:${point.x}%;top:${point.y}%;transform:translate(-50%,-50%);pointer-events:none;z-index:50;font-size:32px`;
      board.querySelector("[data-reaction-marker]")?.remove();
      marker.dataset.reactionMarker = "";
      board.append(marker);
      const expire = () => {
        if (!marker.animate) {
          window.setTimeout(() => marker.remove(), 2200);
          return;
        }
        marker.animate([{opacity:1},{opacity:1,offset:.55},{opacity:0}], { duration:2200, fill:"forwards" }).onfinish = () => marker.remove();
      };
      const effectId = preview ? FIGURINHA_BY_EMOJI[emoji] : undefined;
      const hero = board.closest<HTMLElement>(".ivy-home__board, .preview-v2");
      if (effectId && hero) {
        const play = () => {
          if (!marker.isConnected) return;
          figurinhasRef.current ??= createHomeFigurinhas(hero);
          const fx = figurinhasRef.current;
          if (!fx) return;
          fx.stop();
          fx.play(effectId, marker);
          expire();
        };
        if (window.criarFigurinhas) play();
        else void loadFigurinhasScript().then(play).catch(() => marker.remove());
      } else {
        spawnReaction(toysLayerRef.current, point, emoji);
        expire();
      }
      noteStampMilestone(toysLayerRef.current, point);
    },
    [preview, noteStampMilestone],
  );


  const placeMatilhaShape = useCallback(
    (
      point: HeroPoint,
      sizePct: number,
      shape: "rect" | "circle",
      petName: HeroPetName = petForShape(shape),
    ) => {
      const board = boardRef.current;
      const layer = matilhaLayerRef.current;
      let x = point.x;
      let y = point.y;
      let nextSize = sizePct;
      if (board && layer) {
        const boardRect = board.getBoundingClientRect();
        const layerRect = layer.getBoundingClientRect();
        const sizePx = (sizePct / 100) * boardRect.width;
        const cx = boardRect.left + (point.x / 100) * boardRect.width;
        const cy = boardRect.top + (point.y / 100) * boardRect.height;
        x = ((cx - layerRect.left) / Math.max(layerRect.width, 1)) * 100;
        y = ((cy - layerRect.top) / Math.max(layerRect.height, 1)) * 100;
        nextSize = (sizePx / Math.max(layerRect.width, 1)) * 100;
      }
      const item: HeroItem = {
        id: createId("shape"),
        kind: "shape",
        x,
        y,
        shape,
        color: v2Theme.colors.ink,
        sizePct: nextSize,
        petName,
      };
      commit((prev) => [...prev, item]);
      setSelectedId(item.id);
      setTool("select");
      setShapeGhost(null);
    },
    [commit],
  );

  const dropCarriedShape = useCallback(
    (clientX: number, clientY: number) => {
      const carry = shapeGhostRef.current;
      if (!carry) return false;
      const point = toLocal(clientX, clientY);
      const hit = document.elementFromPoint(clientX, clientY);
      if (
        !point ||
        !isBoardDropPoint(point) ||
        hit?.closest(".v2-hero-tool-rail, .v2-tool-popover")
      ) {
        return false;
      }
      const width = boardRef.current?.clientWidth ?? 0;
      const sizePct = width > 0 ? (carry.size / width) * 100 : 18;
      const insetX = Math.min(50, sizePct / 2);
      const insetY = Math.min(50, 50 * carry.size / Math.max(boardRef.current?.clientHeight ?? 1, 1));
      placeMatilhaShape({
        x: Math.max(insetX, Math.min(100 - insetX, point.x)),
        y: Math.max(insetY, Math.min(100 - insetY, point.y)),
      }, sizePct, carry.shape);
      return true;
    },
    [placeMatilhaShape, toLocal],
  );

  const dropCarriedStamp = useCallback(
    (clientX: number, clientY: number) => {
      const carry = stampGhostRef.current;
      if (!carry) return false;
      const point = toLocal(clientX, clientY);
      const hit = document.elementFromPoint(clientX, clientY);
      if (
        !point ||
        !isBoardDropPoint(point) ||
        hit?.closest(".v2-hero-tool-rail, .v2-tool-popover")
      ) {
        return false;
      }
      placeStamp(point, carry.emoji);
      return true;
    },
    [placeStamp, toLocal],
  );

  const insertStamp = useCallback(
    (
      emoji: HeroStampEmoji,
      point: { clientX: number; clientY: number },
    ) => {
      if (textSceneRef.current?.isRunning()) textSceneRef.current.cancel();
      const board = boardRef.current;
      const fromKeyboard = point.clientX === 0 && point.clientY === 0;
      const boardRect = board?.getBoundingClientRect();
      setStickyGhost(null);
      setShapeGhost(null);
      setSelectedId(null);
      setTool("stamp");
      carryDropArmedRef.current = false;
      setStampGhost({
        emoji,
        clientX: fromKeyboard && boardRect ? boardRect.left + boardRect.width / 2 : point.clientX,
        clientY: fromKeyboard && boardRect ? boardRect.top + boardRect.height / 2 : point.clientY,
      });
    },
    [],
  );

  const insertShape = useCallback(
    (
      shape: "rect" | "circle",
      point: { clientX: number; clientY: number },
    ) => {
      if (textSceneRef.current?.isRunning()) textSceneRef.current.cancel();
      const board = boardRef.current;
      const fromKeyboard = point.clientX === 0 && point.clientY === 0;
      const boardRect = board?.getBoundingClientRect();
      setStickyGhost(null);
      setStampGhost(null);
      setSelectedId(null);
      setTool("shapes");
      carryDropArmedRef.current = false;
      setShapeGhost({
        shape,
        clientX: fromKeyboard && boardRect ? boardRect.left + boardRect.width / 2 : point.clientX,
        clientY: fromKeyboard && boardRect ? boardRect.top + boardRect.height / 2 : point.clientY,
        size: defaultMatilhaSizePx(board),
      });
    },
    [],
  );

  const removeShapeById = useCallback(
    (id: string) => {
      commit((prev) => prev.filter((item) => item.id !== id));
      setSelectedId((current) => (current === id ? null : current));
    },
    [commit],
  );

  const rememberAutoPet = useCallback(
    (item: Extract<HeroItem, { kind: "shape" }>) => {
      commit((prev) => (prev.some((entry) => entry.id === item.id) ? prev : [...prev, item]));
    },
    [commit],
  );

  const rememberPetLayout = useCallback(
    (
      id: string,
      box: { x: number; y: number; sizePct: number; petName: HeroPetName },
    ) => {
      replaceQuiet((prev) =>
        prev.map((item) =>
          item.id === id && item.kind === "shape"
            ? { ...item, x: box.x, y: box.y, sizePct: box.sizePct, petName: box.petName }
            : item,
        ),
      );
    },
    [replaceQuiet],
  );

  useMatilhaPets({
    boardRef,
    layerRef: matilhaLayerRef,
    items,
    messages: {
      notes: { Bibi: t.matilha.notesBibi, Belinha: t.matilha.notesBelinha },
      ui: {
        cuddle: t.matilha.cuddle,
        play: t.matilha.play,
        resize: t.matilha.resize,
        close: t.matilha.close,
        drag: t.matilha.drag,
      },
      speech: t.matilha.speech,
    },
    onRemoveShape: removeShapeById,
    onAutoPet: rememberAutoPet,
    onPetLayout: rememberPetLayout,
    interactingRef: petInteractingRef,
    layerReady: packHost !== null,
    requireDepoHeading: !preview,
  });

  const tracoMessages = {
    youStart: t.traco.youStart,
    botPlaying: t.traco.botPlaying,
    yourTurn: t.traco.yourTurn,
    inking: t.traco.inking,
    youWin: t.traco.youWin,
    ivyWin: t.traco.ivyWin,
    draw: t.traco.draw,
    copyWin: t.traco.copyWin,
    copyLose: t.traco.copyLose,
    copyDraw: t.traco.copyDraw,
    rematch: t.traco.rematch,
    backToBoard: t.traco.backToBoard,
    leave: t.traco.leave,
    cursor: t.traco.cursor,
    canvas: t.traco.canvas,
    score: (you: number, ivy: number) => `${t.traco.scoreYou}  ${you}  ×  ${ivy}  ivy.dc`,
    cell: (row: number, col: number, mark: string) =>
      t.traco.cell
        .replace("{row}", String(row))
        .replace("{col}", String(col))
        .replace("{mark}", mark || t.traco.empty),
    soundHint: t.traco.soundHint,
  };

  const tracoRef = useTracoLivre({
    layerRef: tracoLayerRef,
    drawingEnabled: tool === "pen",
    messages: tracoMessages,
    soundEnabled: true,
    layerReady: packHost !== null,
    onBusyChange: setTracoBusy,
    onHistoryChange: () => setTracoTick((value) => value + 1),
  });

  const clearConnectorHold = useCallback((id: string) => {
    const timer = connectorHoldTimers.current.get(id);
    if (timer != null) {
      window.clearTimeout(timer);
      connectorHoldTimers.current.delete(id);
    }
  }, []);

  const removeConnector = useCallback(
    (id: string) => {
      clearConnectorHold(id);
      setFlingingConnectors((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      commit((prev) => prev.filter((item) => item.id !== id));
      setSelectedId((current) => (current === id ? null : current));
    },
    [clearConnectorHold, commit],
  );

  const scheduleConnectorFling = useCallback(
    (id: string) => {
      clearConnectorHold(id);
      if (prefersReducedMotion()) {
        const timer = window.setTimeout(() => {
          if (!itemsRef.current.some((item) => item.id === id)) return;
          removeConnector(id);
        }, CONNECTOR_HOLD_MS);
        connectorHoldTimers.current.set(id, timer);
        return;
      }
      const timer = window.setTimeout(() => {
        connectorHoldTimers.current.delete(id);
        if (!itemsRef.current.some((item) => item.id === id)) return;
        setFlingingConnectors((prev) => {
          const next = new Set(prev);
          next.add(id);
          return next;
        });
        // Safety if WAAPI finish is skipped.
        window.setTimeout(() => removeConnector(id), CONNECTOR_FLING_MS + 180);
      }, CONNECTOR_HOLD_MS);
      connectorHoldTimers.current.set(id, timer);
    },
    [clearConnectorHold, removeConnector],
  );

  useEffect(() => {
    return () => {
      connectorHoldTimers.current.forEach((timer) => window.clearTimeout(timer));
      connectorHoldTimers.current.clear();
    };
  }, []);

  const handleTextSceneStart = useCallback(() => {
    setTool((current) => {
      if (current !== "text") {
        toolBeforeTextScene.current = current;
        return "text";
      }
      return current;
    });
  }, []);

  const handleTextSceneEnd = useCallback((restoreTool: boolean) => {
    if (restoreTool) setTool(toolBeforeTextScene.current);
  }, []);

  const handleTextSceneCancel = useCallback(() => {
    /* tool already switched by handleToolChange when user picks another tool */
  }, []);

  const handleToolChange = (next: HeroTool) => {
    railStickyDragRef.current = null;
    setStickyGhost(null);
    setShapeGhost(null);
    setStampGhost(null);
    setConnectStart(null);
    setDraftConnect(null);
    setEditingId(null);
    if (next === "add") {
      placeSticky({
        x: 72 + Math.random() * 10,
        y: 40 + Math.random() * 16,
      });
      return;
    }

    // T on this hero runs collaborator text scenes — no free text boxes.
    if (next === "text") {
      if (textSceneRef.current?.isRunning()) return;
      toolBeforeTextScene.current = tool === "text" ? "select" : tool;
      if (!textSceneRef.current?.requestStart()) setTool("select");
      return;
    }

    if (textSceneRef.current?.isRunning()) {
      textSceneRef.current.cancel();
    }
    setTool(next);
  };

  const pickUpSticky = (button: HTMLButtonElement, paper: StickyPaper) => {
    const rect = button.getBoundingClientRect();
    handleToolChange("sticky");
    setSelectedId(null);
    setStickyGhost({
      ...paper,
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height / 2,
    });
  };

  const onStickyToolPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0 || focusStickyId) return;
    const paper = newStickyPaper();
    pickUpSticky(event.currentTarget, paper);
    railStickyDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      paper,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onStickyToolPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const gesture = railStickyDragRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    railStickyDragRef.current = null;
    if (!gesture.moved && !movedPastThreshold(gesture, event.clientX, event.clientY)) return;

    const point = toLocal(event.clientX, event.clientY);
    const dropTarget = document.elementFromPoint(event.clientX, event.clientY);
    if (
      point &&
      point.x >= 0 && point.x <= 100 &&
      point.y >= 0 && point.y <= 100 &&
      dropTarget &&
      boardRef.current?.contains(dropTarget) &&
      !dropTarget.closest(".v2-hero-tool-rail")
    ) {
      placeSticky(point, gesture.paper);
    } else {
      handleToolChange("select");
    }
  };

  const cancelStickyToolDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (railStickyDragRef.current?.pointerId === event.pointerId) {
      handleToolChange("select");
    }
  };

  useEffect(() => {
    if (tool !== "sticky") return;
    const onMove = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      const gesture = railStickyDragRef.current;
      if (gesture) {
        if (gesture.pointerId !== event.pointerId) return;
        if (!gesture.moved && !movedPastThreshold(gesture, event.clientX, event.clientY)) return;
        gesture.moved = true;
      }
      setStickyGhost((prev) =>
        prev
          ? { ...prev, clientX: event.clientX, clientY: event.clientY }
          : prev,
      );
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [tool]);

  useEffect(() => {
    if (!suspended) return;
    tracoRef.current?.leave();
    if (textSceneRef.current?.isRunning()) textSceneRef.current.cancel();
    figurinhasRef.current?.stop();
    setStampGhost(null);
    setShapeGhost(null);
    setStickyGhost(null);
    setTool("select");
    setSelectedId(null);
    setEditingId(null);
  }, [suspended, tracoRef]);

  const carryingShape = shapeGhost !== null;
  const carryingStamp = stampGhost !== null;
  const carryingBoardItem = carryingShape || carryingStamp;

  useEffect(() => {
    if (!carryingBoardItem) return;
    const previousCursor = document.body.style.cursor;
    document.body.style.cursor = "none";

    const onMove = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      setShapeGhost((prev) =>
        prev ? { ...prev, clientX: event.clientX, clientY: event.clientY } : prev,
      );
      setStampGhost((prev) =>
        prev ? { ...prev, clientX: event.clientX, clientY: event.clientY } : prev,
      );
    };

    const onPress = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      // Capture before the post-its and draggable board items consume pointerdown.
      carryDropArmedRef.current = true;
      if ((shapeGhostRef.current || stampGhostRef.current) && event.target instanceof Element &&
          !event.target.closest(".v2-hero-tool-rail, .v2-tool-popover") &&
          boardRef.current?.contains(event.target)) {
        event.stopPropagation();
      }
    };

    const onRelease = (event: PointerEvent) => {
      if (!event.isPrimary || !carryDropArmedRef.current) return;
      if (
        event.type !== "pointercancel" &&
        (dropCarriedShape(event.clientX, event.clientY) ||
          dropCarriedStamp(event.clientX, event.clientY))
      ) {
        event.stopPropagation();
        return;
      }
      carryDropArmedRef.current = false;
      setShapeGhost(null);
      setStampGhost(null);
      setTool("select");
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onPress, true);
    window.addEventListener("pointerup", onRelease, true);
    window.addEventListener("pointercancel", onRelease, true);
    return () => {
      document.body.style.cursor = previousCursor;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onPress, true);
      window.removeEventListener("pointerup", onRelease, true);
      window.removeEventListener("pointercancel", onRelease, true);
    };
  }, [carryingBoardItem, dropCarriedShape, dropCarriedStamp]);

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
    const item = itemsRef.current.find((entry) => entry.id === id);
    if (
      item &&
      (item.kind === "sticky" || item.kind === "text") &&
      item.text === PLACEHOLDER[item.kind][locale]
    ) {
      replaceQuiet((prev) =>
        prev.map((entry) =>
          entry.id === id && (entry.kind === "sticky" || entry.kind === "text")
            ? { ...entry, text: "" }
            : entry,
        ),
      );
    }
  };

  const finishTextEdit = () => {
    if (ignoreEditBlurRef.current) return;
    const editing = itemsRef.current.find((item) => item.id === editingId);
    if (
      editing &&
      (editing.kind === "sticky" || editing.kind === "text") &&
      !editing.text.trim()
    ) {
      replaceQuiet((prev) =>
        prev.map((item) =>
          item.id === editing.id &&
          (item.kind === "sticky" || item.kind === "text")
            ? { ...item, text: PLACEHOLDER[item.kind][locale] }
            : item,
        ),
      );
    }
    if (baselineRef.current) {
      commitTransition(baselineRef.current, itemsRef.current);
      baselineRef.current = null;
    }
    const settledId = editingId;
    setEditingId(null);
    if (settledId && editing?.kind === "sticky") {
      triggerSettle(settledId);
    }
  };

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    clearConnectorHold(selectedId);
    setFlingingConnectors((prev) => {
      if (!prev.has(selectedId)) return prev;
      const next = new Set(prev);
      next.delete(selectedId);
      return next;
    });
    commit((prev) => prev.filter((item) => item.id !== selectedId));
    setSelectedId(null);
    setEditingId(null);
  }, [clearConnectorHold, commit, selectedId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (boardRef.current?.closest(".is-gallery") || focusStickyId) return;
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          if (!tracoRef.current?.redo()) redo();
        } else if (!tracoRef.current?.undo()) undo();
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        if (!tracoRef.current?.redo()) redo();
        return;
      }
      if (typing) return;
      if ((event.key === "Delete" || event.key === "Backspace") && selectedId) {
        event.preventDefault();
        deleteSelected();
      }
      if (shapeGhostRef.current && event.key.startsWith("Arrow")) {
        const rect = boardRef.current?.getBoundingClientRect();
        if (!rect) return;
        event.preventDefault();
        event.stopPropagation();
        const step = event.shiftKey ? 32 : 8;
        const dx = event.key === "ArrowRight" ? step : event.key === "ArrowLeft" ? -step : 0;
        const dy = event.key === "ArrowDown" ? step : event.key === "ArrowUp" ? -step : 0;
        setShapeGhost(prev => prev ? {
          ...prev,
          clientX: Math.max(rect.left + prev.size / 2, Math.min(rect.right - prev.size / 2, prev.clientX + dx)),
          clientY: Math.max(rect.top + prev.size / 2, Math.min(rect.bottom - prev.size / 2, prev.clientY + dy)),
        } : prev);
        return;
      }
      if (event.key === "Enter" && (shapeGhostRef.current || stampGhostRef.current)) {
        event.preventDefault();
        const shapeCarry = shapeGhostRef.current;
        const stampCarry = stampGhostRef.current;
        const dropped = shapeCarry
          ? dropCarriedShape(shapeCarry.clientX, shapeCarry.clientY)
          : stampCarry
            ? dropCarriedStamp(stampCarry.clientX, stampCarry.clientY)
            : false;
        if (!dropped) {
          setShapeGhost(null);
          setStampGhost(null);
          setTool("select");
        }
        return;
      }
      if (event.key === "Escape") {
        tracoRef.current?.leave();
        railStickyDragRef.current = null;
        setStickyGhost(null);
        setShapeGhost(null);
        setStampGhost(null);
        setSelectedId(null);
        setEditingId(null);
        setConnectStart(null);
        setDraftConnect(null);
        setTool("select");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteSelected, dropCarriedShape, dropCarriedStamp, focusStickyId, redo, selectedId, tracoRef, undo]);

  const onBoardPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || railStickyDragRef.current) return;
    if (shapeGhostRef.current || stampGhostRef.current) return;
    const target = event.target as HTMLElement;
    if (!event.currentTarget.contains(target)) return;
    if (target.closest(".v2-hero-tool-rail")) return;
    if (target.closest(".ivy-pet") || petInteractingRef.current) return;

    // Placement tools win over existing items (name pixels etc.) so stickies
    // can be dropped anywhere on the hero — not only in empty board gaps.
    const placing =
      tool === "sticky" ||
      tool === "stamp" ||
      tool === "text" ||
      tool === "shapes" ||
      tool === "pen" ||
      tool === "connect";
    if (!placing && target.closest("[data-hero-item]")) return;

    const point = toLocal(event.clientX, event.clientY);
    if (!point) return;

    if (tool === "select") {
      setSelectedId(null);
      setEditingId(null);
      return;
    }

    if (tool === "sticky") {
      placeSticky(point, stickyGhost ?? undefined);
      return;
    }
    if (tool === "stamp") {
      return;
    }
    if (tool === "text") {
      // Hero T is reserved for text scenes (no free-form text placement).
      return;
    }
    if (tool === "shapes") {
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
      scheduleConnectorFling(item.id);
      return;
    }
    if (tool === "pen") {
      /* Freehand strokes are captured by the traco layer above the letters. */
      return;
    }
  };

  const onBoardPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const point = toLocal(event.clientX, event.clientY);
    if (!point) return;

    if (tool === "connect" && connectStart) {
      setDraftConnect(point);
    }

    const matilhaDraft = draftMatilhaRef.current;
    if (matilhaDraft && matilhaDraft.pointerId === event.pointerId) {
      const board = boardRef.current;
      if (!board) return;
      const w = board.clientWidth;
      const h = board.clientHeight;
      if (w <= 0 || h <= 0) return;
      const ox = (matilhaDraft.originX / 100) * w;
      const oy = (matilhaDraft.originY / 100) * h;
      const cx = (point.x / 100) * w;
      const cy = (point.y / 100) * h;
      let size = Math.max(Math.abs(cx - ox), Math.abs(cy - oy));
      const maxSize = Math.min(w - 24, (h - 48) / 1.26);
      size = Math.min(Math.max(size, 0), maxSize);
      const left = cx < ox ? ox - size : ox;
      const top = cy < oy ? oy - size : oy;
      const next = {
        ...matilhaDraft,
        x: ((left + size / 2) / w) * 100,
        y: ((top + size / 2) / h) * 100,
        sizePct: (size / w) * 100,
      };
      draftMatilhaRef.current = next;
      setDraftMatilha(next);
      return;
    }

    if (drawingRef.current) {
      setDraftStroke((prev) => (prev ? [...prev, point] : [point]));
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dragItem = itemsRef.current.find((entry) => entry.id === drag.id);
    const threshold =
      dragItem?.kind === "stamp" ? STAMP_DRAG_THRESHOLD_PX : DRAG_THRESHOLD_PX;
    if (
      !didDragRef.current &&
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < threshold
    ) {
      return;
    }
    didDragRef.current = true;
    replaceQuiet((prev) => moveBoardItem(prev, drag, point));
  };

  const onBoardPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const matilhaDraft = draftMatilhaRef.current;
    if (matilhaDraft && matilhaDraft.pointerId === event.pointerId) {
      if (event.type === "pointercancel") {
        draftMatilhaRef.current = null;
        setDraftMatilha(null);
        return;
      }
      const board = boardRef.current;
      const w = board?.clientWidth ?? 0;
      const minPct = w > 0 ? (MATILHA_MIN_PX / w) * 100 : 12;
      const defaultPct = w > 0 ? (Math.min(MATILHA_DEFAULT_PX, w * 0.22) / w) * 100 : 18;
      const sizePct =
        matilhaDraft.sizePct >= minPct ? matilhaDraft.sizePct : defaultPct;
      placeMatilhaShape(
        {
          x: matilhaDraft.x || matilhaDraft.originX,
          y: matilhaDraft.y || matilhaDraft.originY,
        },
        sizePct,
        "rect",
        "Bibi",
      );
      draftMatilhaRef.current = null;
      setDraftMatilha(null);
      return;
    }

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

    const drag = dragRef.current;
    if (drag?.pointerId === event.pointerId) {
      const item = itemsRef.current.find((entry) => entry.id === drag.id);
      const stickyDrop = item?.kind === "sticky" && event.type === "pointerup" &&
        (didDragRef.current || movedPastThreshold(drag, event.clientX, event.clientY))
        ? toLocal(event.clientX, event.clientY)
        : null;
      if ((didDragRef.current || stickyDrop) && baselineRef.current) {
        const finalItems = stickyDrop
          ? moveBoardItem(itemsRef.current, drag, stickyDrop)
          : itemsRef.current;
        commitTransition(baselineRef.current, finalItems);
        if (item?.kind === "sticky") draggedStickyIdRef.current = item.id;
        if (item?.kind === "sticky" || item?.kind === "stamp") triggerSettle(item.id);
      }
      if (item?.kind === "stamp") {
        const travel = Math.hypot(
          event.clientX - drag.startX,
          event.clientY - drag.startY,
        );
        stampTravelRef.current = travel;
        const dragged = travel > STAMP_FX_CLICK_PX;
        stampSkipFxRef.current = dragged;
        const effectId = ivyHome ? FIGURINHA_BY_EMOJI[item.emoji] : undefined;
        if (!dragged && effectId && event.type === "pointerup") {
          const now = performance.now();
          if (now - figurinhaPlayedAtRef.current >= 280) {
            figurinhaPlayedAtRef.current = now;
            const trigger = document.querySelector(
              `[data-hero-item="${item.id}"]`,
            );
            const hero = boardRef.current?.closest<HTMLElement>(".ivy-home__board");
            if (!figurinhasRef.current && hero) {
              figurinhasRef.current = createHomeFigurinhas(hero);
            }
            figurinhasRef.current?.play(effectId, trigger);
          }
        }
      }
      dragRef.current = null;
      didDragRef.current = false;
      baselineRef.current = null;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const startDrag = (
    event: ReactPointerEvent,
    item: Movable,
    options?: { always?: boolean },
  ) => {
    if (!event.isPrimary || event.button !== 0 || railStickyDragRef.current) return;
    if (!options?.always && tool !== "select") return;
    event.stopPropagation();
    event.preventDefault();
    const point = toLocal(event.clientX, event.clientY);
    if (!point) return;
    setSelectedId(item.id);
    setTool("select");
    setStickyGhost(null);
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

    if (item.kind === "stamp") {
      stampSkipFxRef.current = false;
      stampTravelRef.current = 0;
    }
    dragRef.current = {
      id: item.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: point.x - item.x,
      offsetY: point.y - item.y,
    };
    didDragRef.current = false;
    const captureTarget = item.kind === "sticky" ? event.currentTarget : boardRef.current;
    captureTarget?.setPointerCapture(event.pointerId);
  };

  const cursor =
    (tool === "sticky" && stickyGhost) || shapeGhost || stampGhost
      ? "none"
      : tool === "pen" || tool === "connect"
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
      data-tool={tool}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 4,
        cursor,
        touchAction: tool === "pen" || tracoBusy || shapeGhost || stampGhost ? "none" : "manipulation",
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

      {connectors.map((item) => {
        const flinging = flingingConnectors.has(item.id);
        if (flinging) {
          return (
            <ConnectorSlingshot
              key={`${item.id}-fling`}
              x1={item.x1}
              y1={item.y1}
              x2={item.x2}
              y2={item.y2}
              durationMs={CONNECTOR_FLING_MS}
              ink={selectedId === item.id ? ACTIVE_INK : v2Theme.colors.ink}
              onComplete={() => removeConnector(item.id)}
            />
          );
        }

        const markerId = `hero-arrow-head-${item.id}`;
        return (
          <div key={item.id} className="v2-board-connector">
            <svg
              aria-hidden="true"
              width="100%"
              height="100%"
              style={{ overflow: "visible", display: "block" }}
            >
              <defs>
                <marker
                  id={markerId}
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="3"
                  orient="auto"
                >
                  <path
                    d="M0,0 L6,3 L0,6 Z"
                    fill={
                      selectedId === item.id ? ACTIVE_INK : v2Theme.colors.ink
                    }
                  />
                </marker>
              </defs>
              <line
                x1={`${item.x1}%`}
                y1={`${item.y1}%`}
                x2={`${item.x2}%`}
                y2={`${item.y2}%`}
                stroke={selectedId === item.id ? ACTIVE_INK : v2Theme.colors.ink}
                strokeWidth={selectedId === item.id ? 2.5 : 1.8}
                strokeLinecap="round"
                markerEnd={`url(#${markerId})`}
              />
            </svg>
          </div>
        );
      })}

      {draftConnect && connectStart ? (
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
        </svg>
      ) : null}

      {items.map((item) => {
        if (item.kind === "stroke") return null;

        if (item.kind === "connector") {
          if (flingingConnectors.has(item.id)) return null;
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
          /* Matilha owns the black square chrome — avoid a second fill. */
          if (isMatilhaShape(item)) return null;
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
                outline: selected ? `2px solid var(--ivy-blue)` : "none",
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
          const photographic = preview && Boolean(item.paperSrc);
          const boardWidth = boardRef.current?.clientWidth ?? 0;
          const boardHeight = boardRef.current?.clientHeight ?? 0;
          const paperWidth = photographic && boardWidth > 0 ? (item.size / 100) * boardWidth : 0;
          const paperHeight =
            photographic && boardWidth > 0
              ? ((item.paperH ?? item.size) / 100) * boardWidth
              : 0;
          const atRest =
            Math.abs(item.x - item.homeX) < 0.01 && Math.abs(item.y - item.homeY) < 0.01;
          const settlePixel = (value: number) => {
            const rounded = Math.round(value);
            return atRest && Math.abs(value - rounded) < 0.05 ? rounded : value;
          };
          const paperLeft = settlePixel((item.x / 100) * boardWidth - paperWidth / 2);
          const paperTop = settlePixel((item.y / 100) * boardHeight - paperHeight / 2);
          const settledWidth = settlePixel(paperWidth);
          const settledHeight = settlePixel(paperHeight);
          return (
            <button
              key={item.id}
              type="button"
              data-hero-item={item.id}
              className={
                photographic
                  ? "v2-postit preview-v2__paper-button"
                  : preview
                    ? `v2-postit preview-v2__tile preview-v2__tile--${item.z % 7}${
                        item.letter === "." ? " preview-v2__tile--lime" : ""
                      }`
                    : "v2-postit"
              }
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
                left: photographic && boardWidth > 0 ? `${paperLeft}px` : `${item.x}%`,
                top: photographic && boardHeight > 0 ? `${paperTop}px` : `${item.y}%`,
                width: photographic && settledWidth > 0 ? `${settledWidth}px` : `${item.size}cqw`,
                height: photographic
                  ? settledHeight > 0
                    ? `${settledHeight}px`
                    : `${item.paperH ?? item.size}cqw`
                  : undefined,
                aspectRatio: photographic ? undefined : "1",
                padding: 0,
                border: "none",
                transform: photographic
                  ? `rotate(${item.rotate}deg)`
                  : `translate(-50%, -50%) rotate(${item.rotate}deg)`,
                backgroundColor: photographic ? "transparent" : item.color,
                backgroundImage: photographic ? "none" : undefined,
                boxShadow: photographic ? "none" : item.shadow,
                filter: preview ? undefined : `brightness(${item.shade})`,
                outline: selected ? `2px solid ${ACTIVE_INK}` : "none",
                outlineOffset: 2,
                cursor: "grab",
                zIndex: 10 + item.z,
                touchAction: "none",
              }}
            >
              {photographic ? (
                <img
                  src={item.paperSrc}
                  alt=""
                  draggable={false}
                  style={{
                    display: "block",
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none",
                  }}
                />
              ) : null}
            </button>
          );
        }

        if (item.kind === "stamp") {
          const selected = selectedId === item.id;
          const settling = settlingIds.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              data-hero-item={item.id}
              className={
                settling
                  ? "v2-board-stamp v2-board-toy--settle"
                  : "v2-board-stamp"
              }
              aria-label={`${labels.stamp} ${item.emoji}`}
              onPointerDown={(event) => startDrag(event, item)}
              onDoubleClick={(event) => {
                event.stopPropagation();
                if (ivyHome && FIGURINHA_BY_EMOJI[item.emoji]) return;
                spawnReaction(toysLayerRef.current, {
                  x: item.x,
                  y: item.y,
                }, item.emoji);
              }}
              onClick={(event) => {
                event.stopPropagation();
                setSelectedId(item.id);
                const effectId = ivyHome ? FIGURINHA_BY_EMOJI[item.emoji] : undefined;
                if (!effectId) return;
                if (stampSkipFxRef.current || stampTravelRef.current > STAMP_FX_CLICK_PX) {
                  stampSkipFxRef.current = false;
                  stampTravelRef.current = 0;
                  return;
                }
                const now = performance.now();
                if (now - figurinhaPlayedAtRef.current < 280) return;
                figurinhaPlayedAtRef.current = now;
                const hero = boardRef.current?.closest<HTMLElement>(".ivy-home__board");
                if (!figurinhasRef.current && hero) {
                  figurinhasRef.current = createHomeFigurinhas(hero);
                }
                figurinhasRef.current?.play(effectId, event.currentTarget);
              }}
              style={{
                position: "absolute",
                left: `${item.x}%`,
                top: `${item.y}%`,
                ["--toy-rot" as string]: `${item.rotate}deg`,
                transform: `translate(-50%, -50%) rotate(${item.rotate}deg)`,
                outline: selected ? `2px solid ${ACTIVE_INK}` : "none",
                outlineOffset: 3,
                cursor: tool === "select" ? "grab" : "inherit",
              }}
            >
              <span aria-hidden>{item.emoji}</span>
            </button>
          );
        }

        if (item.kind !== "sticky") return null;

        const selected = selectedId === item.id;
        if (isWorkshopSticky(item.id)) return null;
        const pendingNote = pendingTestimonials.find((note) => note.id === item.id);
        const settling = settlingIds.has(item.id);
        const focused = focusStickyId === item.id;

        return (
          <button
            key={item.id}
            type="button"
            draggable={false}
            data-hero-item={item.id}
            data-visitor-sticky={item.id}
            aria-label={
              pendingNote
                ? `${pendingNote.name}: ${pendingNote.message} ${t.testimonials.noteSubmit.pending}`
                : `${labels.sticky}: ${item.text}`
            }
            className={[
              "v2-visitor-sticky",
              "v2-postit",
              settling ? "v2-board-toy--settle" : "",
              pendingNote ? "v2-visitor-sticky--pending" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onPointerDown={(event) => {
              if (focusStickyId) return;
              draggedStickyIdRef.current = null;
              startDrag(event, item, { always: true });
            }}
            onDoubleClick={(event) => {
              if (event.shiftKey) {
                spawnReaction(toysLayerRef.current, item);
              }
            }}
            onClick={(event) => {
              event.stopPropagation();
              if (event.shiftKey || (event.detail > 0 && draggedStickyIdRef.current === item.id)) return;
              setStickyGhost(null);
              setTool("select");
              setSelectedId(item.id);
              emptyNotes.current.get(item.id)?.();
              setFocusStickyId(item.id);
            }}
            style={{
              position: "absolute",
              left: `${item.x}%`,
              top: `${item.y}%`,
              width: 108,
              minHeight: pendingNote ? 148 : 108,
              ["--toy-rot" as string]: `${item.rotate}deg`,
              transform: `translate(-50%, -50%) rotate(${item.rotate}deg)`,
              background: STICKY_COLOR,
              padding: 10,
              outline: selected ? `2px solid ${ACTIVE_INK}` : "none",
              outlineOffset: 3,
              boxSizing: "border-box",
              overflow: "hidden",
              zIndex: selected || focused ? 40 : 20,
              visibility: focused ? "hidden" : undefined,
            }}
          >
            <span
              style={{
                fontSize: 13,
                lineHeight: 1.35,
                fontWeight: 600,
                wordBreak: "break-word",
              }}
            >
              {pendingNote ? pendingNote.message : item.text}
            </span>
            {pendingNote && (
              <span className="v2-visitor-sticky__pending">{t.testimonials.noteSubmit.pending}</span>
            )}
          </button>
        );
      })}

      {(() => {
        const rail = (
          <HeroToolRail
            variant={preview ? "dock" : "rail"}
            tool={tool}
            onToolChange={handleToolChange}
            stickyPointerHandlers={{
              onPointerDown: onStickyToolPointerDown,
              onPointerUp: onStickyToolPointerUp,
              onPointerCancel: cancelStickyToolDrag,
              onLostPointerCapture: cancelStickyToolDrag,
            }}
            onStickyClick={(event) => {
              if (event.detail === 0) {
                const id = placeSticky({ x: 72, y: 46 });
                setFocusStickyId(id);
              }
            }}
            canUndo={tracoTick >= 0 && (canUndo || Boolean(tracoRef.current?.canUndo()))}
            canRedo={tracoTick >= 0 && (canRedo || Boolean(tracoRef.current?.canRedo()))}
            onUndo={() => {
              if (!tracoRef.current?.undo()) undo();
            }}
            onRedo={() => {
              if (!tracoRef.current?.redo()) redo();
            }}
            canClear={tracoTick >= 0 && Boolean(tracoRef.current?.canClear())}
            onClear={() => {
              tracoRef.current?.clear();
            }}
            onPlaceStamp={insertStamp}
            onStampPopoverOpen={() => {
              warmFigurinhasMedia();
              if (figurinhasRef.current) {
                figurinhasRef.current.prepare();
                return;
              }
              void loadFigurinhasScript().then(() => figurinhasRef.current?.prepare());
            }}
            onPlaceShape={insertShape}
            labels={labels}
          />
        );
        return railSlot ? createPortal(rail, railSlot) : rail;
      })()}

      {(() => {
        const focused = items.find(
          (item): item is HeroSticky =>
            item.id === focusStickyId && item.kind === "sticky",
        );
        if (!focused) return null;
        const el = document.querySelector<HTMLElement>(
          `[data-visitor-sticky="${focused.id}"]`,
        );
        const seed = el
          ? seedFromElement(el, focused.rotate)
          : {
              left: window.innerWidth / 2 - 54,
              top: window.innerHeight / 2 - 54,
              width: 108,
              height: 108,
              rotate: focused.rotate,
            };
        const draft = draftContacts.current[focused.id];
        const pendingNote = pendingTestimonials.find((note) => note.id === focused.id);
        return (
          <VisitorStickyFocus
            key={focused.id}
            seed={seed}
            color={STICKY_COLOR}
            readOnly={Boolean(pendingNote)}
            initialDraft={{
              name: pendingNote?.name ?? draft?.name ?? "",
              email: draft?.email ?? "",
              role: draft?.role ?? "",
              message: pendingNote?.message ?? (focused.text === PLACEHOLDER.sticky[locale] ? "" : focused.text),
            }}
            stickyElement={el}
            onClose={({ name, email, role, message }, sent) => {
              if (sent) {
                delete draftContacts.current[focused.id];
                const nextMessage = message.trim();
                commit((prev) => prev.map((item) => item.id === focused.id ? { ...focused, text: nextMessage } : item));
                setPendingTestimonials((notes) => [
                  { id: focused.id, name: name.trim(), message: nextMessage, color: STICKY_COLOR },
                  ...notes,
                ]);
              } else if (!pendingNote) {
                draftContacts.current[focused.id] = { name, email, role };
                if (![name, email, role, message].some(value => value.trim())) {
                  discardEmptyNote(focused.id);
                }
                const next = message.trim() || PLACEHOLDER.sticky[locale];
                if (next !== focused.text) {
                  commit((prev) => prev.map((item) => item.id === focused.id ? { ...focused, text: next } : item));
                }
              }
              setFocusStickyId(null);
              setSelectedId(focused.id);
            }}
          />
        );
      })()}

      {preview ? null : (
        <HeroStickerClusters
          locale={locale}
          boardRef={boardRef}
          pendingTestimonials={[]}
          showPendingTarget={false}
        />
      )}
      {packHost
        ? createPortal(
            <div
              ref={matilhaLayerRef}
              className="v2-hero-pack"
              aria-hidden={false}
            />,
            packHost,
          )
        : null}
      {packHost
        ? createPortal(
            <div
              ref={tracoLayerRef}
              className="v2-traco"
              aria-hidden={false}
            />,
            packHost,
          )
        : null}
      {draftMatilha && draftMatilha.sizePct > 0 ? (
        <div
          aria-hidden
          className="v2-hero-matilha-draft"
          style={{
            left: `${draftMatilha.x}%`,
            top: `${draftMatilha.y}%`,
            width: `${draftMatilha.sizePct}%`,
          }}
        />
      ) : null}
      <BoardToys layerRef={toysLayerRef} />
      {preview ? null : <BoardPresence />}
      <TextSceneLayer
        ref={textSceneRef}
        locale={locale === "en" ? "en" : "pt"}
        boardRef={boardRef}
        onSceneStart={handleTextSceneStart}
        onSceneEnd={handleTextSceneEnd}
        onSceneCancel={handleTextSceneCancel}
      />

      {stickyGhost
        ? createPortal(
            <div
              className="v2-sticky-ghost v2-postit"
              aria-hidden
              style={{
                left: stickyGhost.clientX,
                top: stickyGhost.clientY,
                background: stickyGhost.color,
                transform: `translate(-50%, -50%) rotate(${stickyGhost.rotate}deg)`,
              }}
            >
              <p>{PLACEHOLDER.sticky[locale]}</p>
            </div>,
            document.body,
          )
        : null}
      {shapeGhost
        ? createPortal(
            <div
              className={
                shapeGhost.shape === "circle"
                  ? "v2-shape-ghost v2-shape-ghost--circle"
                  : "v2-shape-ghost v2-shape-ghost--rect"
              }
              aria-hidden
              style={{
                left: shapeGhost.clientX,
                top: shapeGhost.clientY,
                width: shapeGhost.size,
                height: shapeGhost.size,
                display: "grid", placeItems: "center", textAlign: "center",
                color: "#fff", fontSize: "clamp(11px, 1vw, 14px)", lineHeight: 1.2,
              }}
            >
              <span style={{ width: "76%" }}>
                {locale === "en" ? "Click or tap to place" : "Clique ou toque para colocar"}
              </span>
            </div>,
            document.body,
          )
        : null}
      {stampGhost
        ? createPortal(
            <div
              className="v2-stamp-ghost"
              aria-hidden
              style={{
                left: stampGhost.clientX,
                top: stampGhost.clientY,
              }}
            >
              {stampGhost.emoji}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
