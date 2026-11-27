import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  abortFocusSession,
  applyFocusBackdrop,
  captureHomeState,
  lockHomeScroll,
  restoreHomeState,
  type HomeStateSnapshot,
  type PostitFocusSeed,
} from "../../motion/postitFocusHome";
import { v2Motion } from "../../motion/timings";
import { v2Theme } from "../../tokens/theme";
import type { WorkshopNote } from "./workshopCluster";

export type { PostitFocusSeed };

type FocusPhase = "zoom-in" | "focus" | "switching" | "zoom-out";

type PostitFocusLabels = {
  close: string;
  prev: string;
  next: string;
  counter: string;
};

type PostitFocusExperienceProps = {
  notes: WorkshopNote[];
  initialIndex: number;
  seed: PostitFocusSeed;
  locale: "pt" | "en";
  scrollY: number;
  getNoteElement: (index: number) => HTMLElement | null;
  onClose: () => void;
  /** Override Depoimentos chrome copy (e.g. Diagrama de Alvo stickies). */
  labels?: Partial<PostitFocusLabels>;
};

const FOCUS_WIDTH_DESKTOP = 480;
const FOCUS_WIDTH_MOBILE_RATIO = 0.85;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function focusWidth(): number {
  const mobile = window.innerWidth < 720;
  if (mobile) {
    return Math.round(window.innerWidth * FOCUS_WIDTH_MOBILE_RATIO);
  }
  return Math.min(
    FOCUS_WIDTH_DESKTOP,
    Math.max(420, Math.round(window.innerWidth * 0.42)),
  );
}

function pad(n: number, total: number): string {
  const digits = String(total).length;
  return String(n).padStart(Math.max(2, digits), "0");
}

/**
 * @description Immersive Post-it Focus for Depoimentos — FLIP zoom from mural paper to reading surface.
 * @variant zoom-in | focus | switching | zoom-out
 * @uses WorkshopNote | restoreHomeState
 * @usedBy DepoimentosCluster
 * @tokens v2Motion.postitFocus* · v2Motion.easeFocus · theme.colors.ink
 */
export function PostitFocusExperience({
  notes,
  initialIndex,
  seed,
  locale,
  scrollY,
  getNoteElement,
  onClose,
  labels,
}: PostitFocusExperienceProps) {
  const titleId = useId();
  const reduced = prefersReducedMotion();
  const [index, setIndex] = useState(initialIndex);
  const [phase, setPhase] = useState<FocusPhase>("zoom-in");
  const [paperStyle, setPaperStyle] = useState<CSSProperties>(() => ({
    position: "fixed",
    left: seed.left,
    top: seed.top,
    width: seed.width,
    height: seed.height,
    transform: `rotate(${seed.rotate}deg)`,
    transformOrigin: "center center",
    background: notes[initialIndex]?.color,
    transition: "none",
    zIndex: 102,
  }));
  const [contentVisible, setContentVisible] = useState(reduced);
  const [chromeVisible, setChromeVisible] = useState(reduced);
  const [enterDir, setEnterDir] = useState<1 | -1 | 0>(0);
  const [slideKey, setSlideKey] = useState(0);
  const [focusSize, setFocusSize] = useState(() => focusWidth());

  const homeRef = useRef<HomeStateSnapshot | null>(null);
  const closingRef = useRef(false);
  const busyRef = useRef(false);
  const cleanedRef = useRef(false);
  const indexRef = useRef(index);
  const paperRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);
  const hiddenElRef = useRef<HTMLElement | null>(null);

  indexRef.current = index;
  const total = notes.length;
  const note = notes[index] ?? notes[0];
  const ink = v2Theme.colors.ink;

  const copy = {
    ...(locale === "en"
      ? {
          close: "Close testimonials",
          prev: "Previous testimonial",
          next: "Next testimonial",
          counter: "Testimonial",
        }
      : {
          close: "Fechar depoimentos",
          prev: "Depoimento anterior",
          next: "Próximo depoimento",
          counter: "Depoimento",
        }),
    ...labels,
  };

  const hideMuralNote = useCallback(
    (i: number) => {
      if (hiddenElRef.current) {
        hiddenElRef.current.style.visibility = "";
        hiddenElRef.current = null;
      }
      const el = getNoteElement(i);
      if (!el) return;
      el.style.visibility = "hidden";
      hiddenElRef.current = el;
    },
    [getNoteElement],
  );

  const showMuralNote = useCallback(() => {
    if (hiddenElRef.current) {
      hiddenElRef.current.style.visibility = "";
      hiddenElRef.current = null;
    }
  }, []);

  const finishToIdle = useCallback(() => {
    if (cleanedRef.current) return;
    cleanedRef.current = true;
    const returnEl = getNoteElement(indexRef.current);
    const stayY = homeRef.current?.scrollY ?? scrollY;
    const stayX = homeRef.current?.scrollX ?? window.scrollX;
    showMuralNote();

    /* Pin scroll before React unmounts the overlay (layout can shift). */
    window.scrollTo(stayX, stayY);
    onClose();

    const pinScroll = () => window.scrollTo(stayX, stayY);
    pinScroll();
    window.requestAnimationFrame(() => {
      pinScroll();
      returnEl?.focus({ preventScroll: true });
      pinScroll();
      window.requestAnimationFrame(pinScroll);
    });
  }, [getNoteElement, onClose, scrollY, showMuralNote]);

  /* Mount: capture pristine home, lock scroll, FLIP in. Cleanup aborts safely. */
  useEffect(() => {
    const home = captureHomeState({
      scrollY,
      noteCount: notes.length,
      getNoteElement,
      getNoteRotate: (i) => notes[i]?.rotate ?? 0,
    });
    homeRef.current = home;
    cleanedRef.current = false;

    lockHomeScroll(home);
    hideMuralNote(initialIndex);
    applyFocusBackdrop(home, reduced);

    const width = focusWidth();
    const height = width;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;
    const inMs = reduced ? v2Motion.reducedMaxMs : v2Motion.postitFocusInMs;

    const frame = window.requestAnimationFrame(() => {
      setPaperStyle({
        position: "fixed",
        left,
        top,
        width,
        height,
        transform: "rotate(0deg)",
        transformOrigin: "center center",
        background: notes[initialIndex]?.color,
        transition: [
          `left ${inMs}ms ${v2Motion.easeFocus}`,
          `top ${inMs}ms ${v2Motion.easeFocus}`,
          `width ${inMs}ms ${v2Motion.easeFocus}`,
          `height ${inMs}ms ${v2Motion.easeFocus}`,
          `transform ${inMs}ms ${v2Motion.easeFocus}`,
          `box-shadow ${inMs}ms ${v2Motion.easeFocus}`,
        ].join(", "),
        zIndex: 102,
      });
    });

    setFocusSize(width);

    const done = window.setTimeout(() => {
      setPhase("focus");
      setPaperStyle((prev) => ({
        ...prev,
        height: "auto",
        minHeight: width,
        maxHeight: "min(85dvh, 720px)",
        overflowY: "auto",
      }));
      setContentVisible(true);
      setChromeVisible(true);
      closeBtnRef.current?.focus({ preventScroll: true });
    }, inMs + 16);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(done);
      if (!cleanedRef.current) {
        showMuralNote();
        abortFocusSession(homeRef.current);
        homeRef.current = null;
      }
    };
    // Intentionally once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const beginZoomOut = useCallback(() => {
    if (closingRef.current || busyRef.current) return;
    if (phase === "zoom-out" || phase === "zoom-in") return;

    closingRef.current = true;
    busyRef.current = true;
    setPhase("zoom-out");
    setContentVisible(false);
    setChromeVisible(false);

    const current = indexRef.current;
    const home = homeRef.current;
    const stored = home?.noteSeeds[current];
    const end: PostitFocusSeed = stored ?? seed;
    const outMs = reduced ? v2Motion.reducedMaxMs : v2Motion.postitFocusOutMs;
    const paper = paperRef.current;

    /* Fixed size before animating back — height:auto would break FLIP. */
    const currentRect = paper?.getBoundingClientRect();
    if (currentRect && paper) {
      paper.style.height = `${currentRect.height}px`;
      paper.style.minHeight = "";
      paper.style.maxHeight = "";
      paper.style.overflowY = "hidden";
    }

    void paper?.offsetWidth;

    setPaperStyle({
      position: "fixed",
      left: end.left,
      top: end.top,
      width: end.width,
      height: end.height,
      minHeight: undefined,
      maxHeight: undefined,
      overflowY: "hidden",
      transform: `rotate(${end.rotate}deg)`,
      transformOrigin: "center center",
      background: notes[current]?.color,
      transition: [
        `left ${outMs}ms ${v2Motion.easeFocus}`,
        `top ${outMs}ms ${v2Motion.easeFocus}`,
        `width ${outMs}ms ${v2Motion.easeFocus}`,
        `height ${outMs}ms ${v2Motion.easeFocus}`,
        `transform ${outMs}ms ${v2Motion.easeFocus}`,
        `box-shadow ${outMs}ms ${v2Motion.easeFocus}`,
        `padding ${outMs}ms ${v2Motion.easeFocus}`,
      ].join(", "),
      zIndex: 102,
      padding: 0,
    });

    let paperDone = false;
    let homeDone = false;

    const tryFinish = () => {
      if (!paperDone || !homeDone) return;
      busyRef.current = false;
      finishToIdle();
    };

    const onPaperEnd = (event: TransitionEvent) => {
      if (event.target !== paper) return;
      if (
        event.propertyName !== "left" &&
        event.propertyName !== "transform" &&
        event.propertyName !== "width"
      ) {
        return;
      }
      paper?.removeEventListener("transitionend", onPaperEnd);
      window.clearTimeout(paperFallback);
      paperDone = true;
      tryFinish();
    };

    paper?.addEventListener("transitionend", onPaperEnd);
    const paperFallback = window.setTimeout(() => {
      paper?.removeEventListener("transitionend", onPaperEnd);
      paperDone = true;
      tryFinish();
    }, outMs + 80);

    restoreHomeState(home, {
      animate: true,
      reduced,
      onDone: () => {
        homeDone = true;
        homeRef.current = null;
        tryFinish();
      },
    });
  }, [finishToIdle, notes, phase, reduced, seed]);

  const goTo = useCallback(
    (nextIndex: number, dir: 1 | -1) => {
      if (busyRef.current || closingRef.current) return;
      if (phase !== "focus") return;
      if (total < 2) return;

      const wrapped = ((nextIndex % total) + total) % total;
      if (wrapped === indexRef.current) return;

      busyRef.current = true;
      setEnterDir(dir);
      setPhase("switching");
      setContentVisible(false);

      const switchMs = reduced
        ? v2Motion.reducedMaxMs
        : v2Motion.postitFocusSwitchMs;

      window.setTimeout(() => {
        setIndex(wrapped);
        hideMuralNote(wrapped);
        setSlideKey((k) => k + 1);
        setPaperStyle((prev) => ({
          ...prev,
          background: notes[wrapped]?.color,
          transition: `background ${switchMs}ms ${v2Motion.easeFocus}`,
        }));
        window.requestAnimationFrame(() => {
          setContentVisible(true);
          setPhase("focus");
          busyRef.current = false;
        });
      }, Math.round(switchMs * 0.55));
    },
    [hideMuralNote, notes, phase, reduced, total],
  );

  const goPrev = useCallback(() => goTo(indexRef.current - 1, -1), [goTo]);
  const goNext = useCallback(() => goTo(indexRef.current + 1, 1), [goTo]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        beginZoomOut();
        return;
      }
      if (phase !== "focus") return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [beginZoomOut, goNext, goPrev, phase]);

  const onPointerDown = (event: ReactPointerEvent) => {
    if (event.pointerType === "touch") {
      touchStartX.current = event.clientX;
    }
  };

  const onPointerUp = (event: ReactPointerEvent) => {
    if (touchStartX.current == null) return;
    const dx = event.clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 48) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  const mobileNav = typeof window !== "undefined" && window.innerWidth < 720;
  const counter = `${pad(index + 1, total)} / ${pad(total, total)}`;
  const reading = phase === "focus" || phase === "switching";
  const half = focusSize / 2;
  const navOffset = `max(8px, calc(50% - ${half}px - 52px))`;
  const chromeOpacity = chromeVisible ? 1 : 0;
  const chromeMs = reduced
    ? v2Motion.reducedMaxMs
    : v2Motion.postitFocusContentMs;

  return createPortal(
    <div
      className="v2-postit-focus"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-phase={phase}
      onClick={beginZoomOut}
    >
      <div
        className="v2-postit-focus__scrim"
        aria-hidden
        style={{
          transition: `opacity ${
            reduced ? v2Motion.reducedMaxMs : v2Motion.postitFocusBackdropMs
          }ms ${v2Motion.easeFocus}`,
          opacity: phase === "zoom-out" ? 0 : 1,
        }}
      />

      <button
        ref={closeBtnRef}
        type="button"
        className="v2-postit-focus__close"
        aria-label={copy.close}
        style={{
          opacity: chromeOpacity * 0.85,
          transition: `opacity ${chromeMs}ms ${v2Motion.easeFocus}`,
          pointerEvents: chromeVisible ? "auto" : "none",
        }}
        onClick={(event) => {
          event.stopPropagation();
          beginZoomOut();
        }}
        disabled={phase === "zoom-out" || phase === "zoom-in"}
      >
        ×
      </button>

      {!mobileNav ? (
        <>
          <button
            type="button"
            className="v2-postit-focus__nav v2-postit-focus__nav--prev"
            style={{
              left: navOffset,
              opacity: chromeOpacity * 0.7,
              transition: `opacity ${chromeMs}ms ${v2Motion.easeFocus}`,
              pointerEvents: chromeVisible ? "auto" : "none",
            }}
            aria-label={copy.prev}
            onClick={(event) => {
              event.stopPropagation();
              goPrev();
            }}
            disabled={phase !== "focus" || total < 2}
          >
            ←
          </button>
          <button
            type="button"
            className="v2-postit-focus__nav v2-postit-focus__nav--next"
            style={{
              right: navOffset,
              opacity: chromeOpacity * 0.7,
              transition: `opacity ${chromeMs}ms ${v2Motion.easeFocus}`,
              pointerEvents: chromeVisible ? "auto" : "none",
            }}
            aria-label={copy.next}
            onClick={(event) => {
              event.stopPropagation();
              goNext();
            }}
            disabled={phase !== "focus" || total < 2}
          >
            →
          </button>
        </>
      ) : null}

      <div
        ref={paperRef}
        className={[
          "v2-postit-focus__paper",
          "v2-postit",
          reading ? "is-reading" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={paperStyle}
        onClick={(event) => event.stopPropagation()}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <article
          key={slideKey}
          className={[
            "v2-postit-focus__body",
            contentVisible ? "is-visible" : "",
            !contentVisible && phase === "switching"
              ? enterDir > 0
                ? "is-exit-left"
                : "is-exit-right"
              : "",
            contentVisible && enterDir === 1 ? "is-enter-right" : "",
            contentVisible && enterDir === -1 ? "is-enter-left" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={{
            color: ink,
            ["--focus-switch-ms" as string]: `${
              reduced ? v2Motion.reducedMaxMs : v2Motion.postitFocusSwitchMs
            }ms`,
            ["--focus-content-ms" as string]: `${
              reduced ? v2Motion.reducedMaxMs : v2Motion.postitFocusContentMs
            }ms`,
          }}
        >
          <p id={titleId} className="v2-postit-focus__peer">
            {note.peer}
          </p>
          <p className="v2-postit-focus__role">{note.role}</p>
          <p className="v2-postit-focus__quote">“{note.quote}”</p>
        </article>
      </div>

      <div
        className="v2-postit-focus__footer"
        style={{
          opacity: chromeOpacity,
          transition: `opacity ${chromeMs}ms ${v2Motion.easeFocus}`,
          pointerEvents: chromeVisible ? "auto" : "none",
        }}
        onClick={(event) => event.stopPropagation()}
      >
        {mobileNav ? (
          <div className="v2-postit-focus__nav-row">
            <button
              type="button"
              className="v2-postit-focus__nav"
              aria-label={copy.prev}
              onClick={goPrev}
              disabled={phase !== "focus" || total < 2}
            >
              ←
            </button>
            <p className="v2-postit-focus__counter" aria-live="polite">
              <span className="sr-only">{copy.counter} </span>
              {counter}
            </p>
            <button
              type="button"
              className="v2-postit-focus__nav"
              aria-label={copy.next}
              onClick={goNext}
              disabled={phase !== "focus" || total < 2}
            >
              →
            </button>
          </div>
        ) : (
          <p className="v2-postit-focus__counter" aria-live="polite">
            <span className="sr-only">{copy.counter} </span>
            {counter}
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}
