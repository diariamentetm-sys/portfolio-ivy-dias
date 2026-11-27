import { useEffect, useRef, useState } from "react";
import { v2Theme } from "../tokens/theme";
import "../tokens/tokens.css";

const SELF_COLOR = v2Theme.colors.cyan;
const ACTIVE_CLASS = "v2-presence-active";

function CursorPointer({ color }: { color: string }) {
  return (
    <svg
      width="18"
      height="22"
      viewBox="0 0 18 22"
      aria-hidden
      style={{
        display: "block",
        filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.25))",
      }}
    >
      <path
        d="M1.2 1.1 16.4 10.2 9.6 12.1 6.8 20.4 1.2 1.1Z"
        fill={color}
        stroke="#111"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type V2PresenceCursorProps = {
  locale: "pt" | "en";
};

/**
 * @description Site-wide Miro/FigJam “euzinho” cursor — follows the pointer on every v2 screen.
 */
export function V2PresenceCursor({ locale }: V2PresenceCursorProps) {
  const selfRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const selfLabel = locale === "en" ? "me" : "euzinho";

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const sync = () => setEnabled(fine.matches);
    sync();
    fine.addEventListener("change", sync);
    return () => fine.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const selfEl = selfRef.current;
    if (!selfEl) return;

    let frame = 0;
    let pendingX = -40;
    let pendingY = -40;
    let visible = false;
    const root = document.documentElement;

    const paint = () => {
      frame = 0;
      selfEl.style.transform = `translate3d(${pendingX}px, ${pendingY}px, 0)`;
    };

    const show = () => {
      if (visible) return;
      visible = true;
      selfEl.style.opacity = "1";
      root.classList.add(ACTIVE_CLASS);
    };

    const hide = () => {
      if (!visible) return;
      visible = false;
      selfEl.style.opacity = "0";
      root.classList.remove(ACTIVE_CLASS);
    };

    const onMove = (event: PointerEvent) => {
      show();
      pendingX = event.clientX;
      pendingY = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    const onLeave = () => hide();

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      root.classList.remove(ACTIVE_CLASS);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      className="v2-presence-layer"
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        ref={selfRef}
        className="v2-board-presence__self"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          opacity: 0,
          willChange: "transform",
          transform: "translate3d(-40px, -40px, 0)",
        }}
      >
        <div className="v2-board-presence__cursor">
          <CursorPointer color={SELF_COLOR} />
          <span
            className="v2-board-presence__label"
            style={{ background: SELF_COLOR }}
          >
            {selfLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
