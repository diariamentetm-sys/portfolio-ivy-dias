import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import { useLocale } from "../../../i18n/LocaleContext";
import { sendTestimonialPending } from "../../../lib/sendContact";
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

export type TestimonialDraft = { name: string; email: string; role: string; message: string };
type VisitorStickyFocusProps = {
  seed: PostitFocusSeed;
  color: string;
  initialDraft: TestimonialDraft;
  stickyElement: HTMLElement | null;
  readOnly?: boolean;
  onClose: (draft: TestimonialDraft, sent: boolean) => void;
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function focusSize() {
  const mobile = window.innerWidth < 720;
  if (mobile) return Math.round(window.innerWidth * 0.85);
  return Math.min(480, Math.max(360, Math.round(window.innerWidth * 0.4)));
}

/**
 * @description FLIP focus editor for visitor board stickies (Depoimentos-style zoom).
 */
export function VisitorStickyFocus({
  seed,
  color,
  initialDraft,
  stickyElement,
  readOnly = false,
  onClose,
}: VisitorStickyFocusProps) {
  const titleId = useId();
  const reduced = prefersReducedMotion();
  const { locale, t } = useLocale();
  const copy = t.testimonials.noteSubmit;

  const [phase, setPhase] = useState<"zoom-in" | "focus" | "zoom-out">(
    "zoom-in",
  );
  const [draft, setDraft] = useState(initialDraft);
  const [submission, setSubmission] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [paperStyle, setPaperStyle] = useState<CSSProperties>(() => ({
    position: "fixed",
    left: seed.left,
    top: seed.top,
    width: seed.width,
    height: seed.height,
    transform: `rotate(${seed.rotate}deg)`,
    transformOrigin: "center center",
    background: color,
    transition: "none",
    zIndex: 102,
  }));
  const [contentVisible, setContentVisible] = useState(reduced);

  const homeRef = useRef<HomeStateSnapshot | null>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const closingRef = useRef(false);
  const cleanedRef = useRef(false);
  const submissionLock = useRef(false);
  const isMounted = useRef(false);
  const successTimer = useRef<number>();
  const closeTimer = useRef<number>();
  const closeFrame = useRef<number>();
  const draftRef = useRef(draft);
  draftRef.current = draft;

  const updateDraft = (field: keyof TestimonialDraft, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const hideSticky = useCallback(() => {
    if (stickyElement) stickyElement.style.visibility = "hidden";
  }, [stickyElement]);

  const showSticky = useCallback(() => {
    if (stickyElement) stickyElement.style.visibility = "";
  }, [stickyElement]);

  const finishClose = useCallback((sent: boolean) => {
    if (cleanedRef.current) return;
    cleanedRef.current = true;
    const stayY = homeRef.current?.scrollY ?? window.scrollY;
    const stayX = homeRef.current?.scrollX ?? window.scrollX;
    showSticky();
    window.scrollTo(stayX, stayY);
    onClose(draftRef.current, sent);
    window.requestAnimationFrame(() => window.scrollTo(stayX, stayY));
  }, [onClose, showSticky]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const home = captureHomeState({
      scrollY: window.scrollY,
      noteCount: 1,
      getNoteElement: () => stickyElement,
      getNoteRotate: () => seed.rotate,
    });
    homeRef.current = home;
    isMounted.current = true;
    cleanedRef.current = false;
    lockHomeScroll(home);
    hideSticky();
    applyFocusBackdrop(home, reduced);

    const size = Math.min(focusSize(), Math.round(window.innerHeight * 0.8));
    const left = (window.innerWidth - size) / 2;
    const top = (window.innerHeight - size) / 2;
    const inMs = reduced ? v2Motion.reducedMaxMs : v2Motion.postitFocusInMs;

    const frame = window.requestAnimationFrame(() => {
      setPaperStyle({
        position: "fixed",
        left,
        top,
        width: size,
        height: size,
        transform: "rotate(0deg)",
        transformOrigin: "center center",
        background: color,
        transition: [
          `left ${inMs}ms ${v2Motion.easeFocus}`,
          `top ${inMs}ms ${v2Motion.easeFocus}`,
          `width ${inMs}ms ${v2Motion.easeFocus}`,
          `height ${inMs}ms ${v2Motion.easeFocus}`,
          `transform ${inMs}ms ${v2Motion.easeFocus}`,
        ].join(", "),
        zIndex: 102,
      });
    });

    const done = window.setTimeout(() => {
      setPhase("focus");
      setPaperStyle((prev) => ({
        ...prev,
        top: Math.max(window.innerHeight * 0.075, (window.innerHeight - 640) / 2),
        height: "auto",
        minHeight: undefined,
        maxHeight: "min(85dvh, 640px)",
        overflowY: "auto",
        transition: "none",
      }));
      setContentVisible(true);
    }, inMs + 16);

    return () => {
      isMounted.current = false;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(closeFrame.current ?? 0);
      window.clearTimeout(done);
      window.clearTimeout(successTimer.current);
      window.clearTimeout(closeTimer.current);
      if (!cleanedRef.current) {
        showSticky();
        abortFocusSession(homeRef.current);
        homeRef.current = null;
      }
    };
    // Mount-only FLIP session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === "focus") (textareaRef.current ?? paperRef.current?.querySelector("button"))?.focus({ preventScroll: true });
  }, [phase]);

  const beginZoomOut = useCallback((sent = false) => {
    if (submissionLock.current && !sent) return;
    if (closingRef.current || phase === "zoom-out" || phase === "zoom-in") {
      return;
    }
    closingRef.current = true;
    setPhase("zoom-out");
    setContentVisible(false);

    const home = homeRef.current;
    const end = home?.noteSeeds[0] ?? seed;
    const outMs = reduced ? v2Motion.reducedMaxMs : v2Motion.postitFocusOutMs;
    const paper = paperRef.current;
    const currentRect = paper?.getBoundingClientRect();
    if (currentRect && paper) {
      paper.style.height = `${currentRect.height}px`;
      paper.style.minHeight = "";
      paper.style.maxHeight = "";
      paper.style.overflowY = "hidden";
    }

    closeFrame.current = window.requestAnimationFrame(() => {
      setPaperStyle({
        position: "fixed",
        left: end.left,
        top: end.top,
        width: end.width,
        height: end.height,
        transform: `rotate(${end.rotate}deg)`,
        transformOrigin: "center center",
        background: color,
        transition: [
          `left ${outMs}ms ${v2Motion.easeFocus}`,
          `top ${outMs}ms ${v2Motion.easeFocus}`,
          `width ${outMs}ms ${v2Motion.easeFocus}`,
          `height ${outMs}ms ${v2Motion.easeFocus}`,
          `transform ${outMs}ms ${v2Motion.easeFocus}`,
        ].join(", "),
        zIndex: 102,
      });
    });

    restoreHomeState(home, {
      animate: !reduced,
      reduced,
      onDone: () => {
        homeRef.current = null;
      },
    });

    closeTimer.current = window.setTimeout(() => {
      finishClose(sent);
    }, outMs + 90);
  }, [color, finishClose, phase, reduced, seed]);

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = draft.name.trim();
    const message = draft.message.trim();
    if (!name || !message || submissionLock.current || phase !== "focus") return;
    submissionLock.current = true;
    setSubmission("sending");
    const result = await sendTestimonialPending({
      name, message, email: draft.email.trim(), role: draft.role.trim(), locale,
    });
    if (!isMounted.current) return;
    if (!result.ok) {
      submissionLock.current = false;
      setSubmission("error");
      return;
    }
    window.gtag?.("event", "testimonial_submitted", { language: locale });
    setSubmission("sent");
    successTimer.current = window.setTimeout(() => beginZoomOut(true), 2000);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        const paper = paperRef.current;
        if (!paper) return;
        const controls = Array.from(paper.querySelectorAll<HTMLElement>("button:enabled,input:enabled,textarea:enabled"));
        const first = controls[0];
        const last = controls[controls.length - 1];
        const focused = document.activeElement;
        if (!first || !paper.contains(focused) || focused === (event.shiftKey ? first : last)) {
          event.preventDefault();
          ((event.shiftKey ? last : first) ?? paper).focus({ preventScroll: true });
        }
      }
      if (event.key === "Escape") {
        event.preventDefault();
        beginZoomOut();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [beginZoomOut]);

  return createPortal(
    <div
      className="v2-postit-focus"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-phase={phase}
      onClick={() => beginZoomOut()}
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



      <div
        ref={paperRef}
        tabIndex={-1}
        className={[
          "v2-postit-focus__paper",
          "v2-postit",
          phase === "focus" ? "is-reading" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={paperStyle}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="v2-visitor-note-close"
          aria-label={copy.close}
          style={{
            opacity: contentVisible ? 1 : 0,
            pointerEvents: contentVisible ? "auto" : "none",
          }}
          onClick={(event) => {
            event.stopPropagation();
            beginZoomOut();
          }}
          disabled={phase !== "focus" || submission === "sending" || submission === "sent"}
        >
          ×
        </button>
        <form
          onSubmit={send}
          aria-busy={submission === "sending"}
          className={[
            "v2-postit-focus__body",
            "v2-visitor-sticky-focus__body",
            contentVisible ? "is-visible" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <h2 id={titleId} className="v2-visitor-sticky-focus__title">{readOnly ? copy.readTitle : copy.title}</h2>
          <div role="status">
            {submission === "sent" && <><strong>{copy.successTitle}</strong><p>{copy.successBody}</p></>}
            {readOnly && <p>{copy.pending}</p>}
          </div>
          {readOnly && (
            <div className="v2-visitor-sticky-focus__read">
              <p>{draft.message}</p>
              {draft.name && <p>{draft.name}</p>}
            </div>
          )}
          {!readOnly && submission !== "sent" && (
            <fieldset disabled={phase !== "focus" || submission === "sending"}>
              <label>
                {copy.formMessage}
                <textarea
                  ref={textareaRef}
                  className="v2-visitor-sticky-focus__input"
                  value={draft.message}
                  placeholder={copy.messagePlaceholder}
                  required
                  maxLength={2000}
                  rows={4}
                  onChange={(event) => updateDraft("message", event.target.value)}
                />
              </label>
              <label>
                {copy.formName}
                <input autoComplete="name" required maxLength={120} value={draft.name}
                  placeholder={copy.namePlaceholder}
                  onChange={(event) => updateDraft("name", event.target.value)} />
              </label>
              <label>
                {copy.formEmail}
                <input type="email" pattern={String.raw`[^@\s]+@[^@\s]+\.[^@\s]+`} title={locale === "en" ? "Use a full email address, such as name@example.com" : "Use um e-mail completo, como nome@exemplo.com"} autoComplete="email" required maxLength={254} value={draft.email}
                  placeholder={copy.emailPlaceholder}
                  onChange={(event) => updateDraft("email", event.target.value)} />
              </label>
              <label>
                {copy.formRole}
                <input maxLength={160} value={draft.role}
                  placeholder={copy.rolePlaceholder}
                  onChange={(event) => updateDraft("role", event.target.value)} />
              </label>
              <p>{copy.hint}</p>
              {submission === "error" && <p role="alert">{copy.error}</p>}
              <button type="submit" className="v2-visitor-sticky-focus__done"
                disabled={!draft.message.trim() || !draft.name.trim()}>
                {submission === "sending" ? copy.sending : copy.send}
              </button>
            </fieldset>
          )}
        </form>
      </div>
    </div>,
    document.body,
  );
}
