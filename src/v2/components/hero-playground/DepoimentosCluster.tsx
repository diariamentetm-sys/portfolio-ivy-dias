import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { useLocale } from "../../../i18n/LocaleContext";
import { useApprovedTestimonials } from "../../data/approvedTestimonialsStore";
import {
  layoutBoxStyle,
  type HeroBox,
} from "../../data/heroLayout";
import {
  getResponsiveHeroElement,
  type SceneBreakpoint,
} from "../../data/heroResponsiveLayout";
import type { PostitFocusSeed } from "../../motion/postitFocusHome";
import {
  playQueuedOpenTestimonials,
  registerTestimonialsHost,
} from "../../motion/openTestimonials";
import { PostitFocusExperience } from "./PostitFocusExperience";
import {
  workshopNotes,
  type PendingTestimonial,
  type WorkshopNote,
} from "./workshopCluster";

type DepoimentosClusterProps = {
  locale: "pt" | "en";
  breakpoint?: SceneBreakpoint;
  pending: readonly PendingTestimonial[];
  showPendingTarget: boolean;
};

type FocusSession = {
  index: number;
  seed: PostitFocusSeed;
  scrollY: number;
};

function boxOr(
  id: string,
  fallback: HeroBox,
  breakpoint: SceneBreakpoint,
): { box: HeroBox; layer: number } {
  const el = getResponsiveHeroElement(id, breakpoint);
  return el
    ? { box: el.box, layer: el.layer }
    : { box: fallback, layer: 15 };
}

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

/**
 * @description Guia Depoimentos: absolute JSON boxes for notes, lips, stars.
 * Single Post-it Focus host for mural + menu + legacy route.
 * @uses PostitFocusExperience | openTestimonials | workshopNotes
 * @usedBy HeroDesignPlane
 * @tokens heroLayout boxes · workshop note colors
 */
export function DepoimentosCluster({
  locale,
  breakpoint = "desktop",
  pending,
  showPendingTarget,
}: DepoimentosClusterProps) {
  const { t } = useLocale();
  const [focus, setFocus] = useState<FocusSession | null>(null);
  const noteRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openingRef = useRef(false);
  const focusRef = useRef<FocusSession | null>(null);

  const approvedTestimonials = useApprovedTestimonials();
  const workshop = workshopNotes(locale);
  const items = t.testimonials.items;
  const originalNotes = workshop.map((note, index) => {
    const item = items[index];
    if (!item) return note;
    return {
      ...note,
      peer: item.name,
      role: item.role,
      quote: item.quote,
    };
  });
  const extraNotes: WorkshopNote[] = approvedTestimonials.map((item, index) => ({
    ...workshop[index % workshop.length],
    peer: item.name,
    role: item.role ?? "",
    quote: item.quote,
    preview: item.quote,
    rotate: 0,
  }));
  const notes = [...originalNotes, ...extraNotes];
  const notesRef = useRef(notes);
  notesRef.current = notes;
  focusRef.current = focus;

  const heading = locale === "en" ? "TESTIMONIALS" : "DEPOIMENTOS";

  const label = boxOr(
    "testimonials-label",
    { x: 108, y: 356, w: 171, h: 41 },
    breakpoint,
  );
  const miniNotes = boxOr(
    "testimonials-mini-notes",
    { x: 150, y: 404, w: 119, h: 94 },
    breakpoint,
  );
  const lips = boxOr(
    "testimonials-lips",
    { x: 196, y: 294, w: 59, h: 55 },
    breakpoint,
  );
  const stars = boxOr(
    "testimonials-stars",
    { x: 251, y: 298, w: 60, h: 65 },
    breakpoint,
  );

  const getNoteElement = useCallback((index: number) => {
    return noteRefs.current[index] ?? null;
  }, []);

  const openFocus = useCallback((index: number, sourceEl: HTMLElement) => {
    if (openingRef.current || focusRef.current) return false;
    const note = notesRef.current[index];
    if (!note) return false;
    const rect = sourceEl.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return false;

    openingRef.current = true;
    setFocus({
      index,
      seed: seedFromElement(sourceEl, note.rotate),
      scrollY: window.scrollY,
    });
    return true;
  }, []);

  const openFromIndex = useCallback(
    (index: number) => {
      const el = noteRefs.current[index];
      if (!el) return false;
      return openFocus(index, el);
    },
    [openFocus],
  );

  useEffect(() => {
    const unregister = registerTestimonialsHost(openFromIndex);
    playQueuedOpenTestimonials();
    return unregister;
  }, [openFromIndex]);

  const openFirst = () => {
    openFromIndex(0);
  };

  const closeFocus = () => {
    openingRef.current = false;
    setFocus(null);
  };

  /* 2×2 grid inside testimonials-mini-notes box */
  const noteSlots = [
    { left: "18%", top: "22%", rotate: -4 },
    { left: "62%", top: "18%", rotate: 3 },
    { left: "22%", top: "68%", rotate: 2.5 },
    { left: "66%", top: "72%", rotate: -2 },
  ];

  const renderNote = (note: WorkshopNote, index: number) => {
    const slot = noteSlots[index];
    return (
      <button
        key={`${index}:${note.peer}`}
        ref={(node) => { noteRefs.current[index] = node; }}
        type="button"
        className={`v2-depo-plane__note v2-postit${slot ? "" : " v2-depo-plane__extra-note"}`}
        data-depo-note-index={index}
        aria-label={`${note.peer}: ${note.preview}`}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event: MouseEvent<HTMLButtonElement>) => {
          event.stopPropagation();
          openFocus(index, event.currentTarget);
        }}
        style={slot ? {
          left: slot.left,
          top: slot.top,
          ["--workshop-rotate" as string]: `${slot.rotate}deg`,
          transform: `translate(-50%, -50%) rotate(${slot.rotate}deg)`,
          background: note.color,
        } : { background: note.color }}
      >
        <span className="v2-depo-plane__note-text" title={note.preview}>
          {note.preview}
        </span>
      </button>
    );
  };

  return (
    <>
      <div className="v2-depo-plane" aria-label={heading}>
        <p
          className="v2-depo-plane__heading"
          style={layoutBoxStyle(label.box, label.layer, {
            pointerEvents: "none",
          })}
        >
          {heading}
        </p>

        <div
          className="v2-depo-plane__notes"
          data-depo-zoom-target=""
          role="group"
          aria-label={heading}
          onClick={(event) => {
            if (event.target !== event.currentTarget) return;
            event.preventDefault();
            event.stopPropagation();
            openFirst();
          }}
          style={layoutBoxStyle(miniNotes.box, miniNotes.layer, {
            pointerEvents: "auto",
            cursor: "zoom-in",
          })}
        >
          {originalNotes.map(renderNote)}
          {(showPendingTarget || pending.length > 0 || extraNotes.length > 0) && (
            <div className="v2-depo-plane__extra-notes">
              {showPendingTarget && (
                <span
                  className="v2-depo-plane__extra-note v2-depo-plane__pending-target"
                  data-pending-testimonial-target=""
                  aria-hidden="true"
                />
              )}
              {pending.map((note) => (
                <div
                  key={note.id}
                  className="v2-depo-plane__note v2-postit v2-depo-plane__extra-note v2-depo-plane__pending-note"
                  style={{ background: note.color }}
                  title={`${note.name} · ${t.testimonials.noteSubmit.pending}: ${note.message}`}
                >
                  <span className="v2-depo-plane__note-text">
                    {note.message}
                  </span>
                  <span className="sr-only">{t.testimonials.noteSubmit.pending}</span>
                </div>
              ))}
              {extraNotes.map((note, index) => renderNote(note, originalNotes.length + index))}
            </div>
          )}
        </div>

        <div
          className="v2-hero-layout-slot"
          style={layoutBoxStyle(lips.box, lips.layer, {
            pointerEvents: "auto",
          })}
        >
          <button
            type="button"
            className="v2-hero-sticker-hit v2-hero-sticker-motion"
            aria-label={
              locale === "en"
                ? "Open testimonials"
                : "Abrir depoimentos"
            }
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              openFirst();
            }}
          >
            <img
              src="/images/v2/hero/boca.png"
              alt=""
              draggable={false}
              className="v2-hero-sticker-img"
            />
          </button>
        </div>

        <div
          className="v2-hero-layout-slot"
          style={layoutBoxStyle(stars.box, stars.layer, {
            pointerEvents: "none",
          })}
          aria-hidden
        >
          <img
            src="/images/v2/hero/estrela.png"
            alt=""
            draggable={false}
            className="v2-hero-sticker-img v2-hero-sticker-motion"
            style={{
              position: "absolute",
              left: "8%",
              top: "0%",
              width: "48%",
              height: "auto",
              transform: "rotate(18deg)",
            }}
          />
          <img
            src="/images/v2/hero/estrela.png"
            alt=""
            draggable={false}
            className="v2-hero-sticker-img v2-hero-sticker-motion"
            style={{
              position: "absolute",
              left: "52%",
              top: "38%",
              width: "40%",
              height: "auto",
              transform: "rotate(-22deg)",
            }}
          />
        </div>
      </div>

      {focus ? (
        <PostitFocusExperience
          notes={notes}
          initialIndex={focus.index}
          seed={focus.seed}
          locale={locale}
          scrollY={focus.scrollY}
          getNoteElement={getNoteElement}
          onClose={closeFocus}
        />
      ) : null}
    </>
  );
}
