import { createPortal } from "react-dom";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import "../tokens/tokens.css";

const SELF_COLOR = "#d6fa19";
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
export function V2PresenceCursor(_props: V2PresenceCursorProps) {
  // Move the portal host with the native dialog, preserving the pointer position.
  const [host] = useState(() => document.createElement("div"));
  useLayoutEffect(() => {
    host.id = "ivy-cursor-host";
    const place = () => {
      const dialogs = document.querySelectorAll(
        CSS.supports("selector(dialog:modal)") ? "dialog:modal" : "dialog[open]",
      );
      const parent = dialogs[dialogs.length - 1] ?? document.body;
      if (host.parentElement !== parent) parent.appendChild(host);
    };
    place();
    const observer = new MutationObserver(records => {
      if (records.some(record => record.target instanceof HTMLDialogElement || !host.isConnected || Array.from(record.addedNodes).some(node => node instanceof HTMLDialogElement && node.open))) place();
    });
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"], childList: true });
    document.addEventListener("ivy-cursor-layer", place);
    return () => {
      observer.disconnect();
      document.removeEventListener("ivy-cursor-layer", place);
      host.remove();
    };
  }, [host]);
  const selfRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const selfLabel = "euzinho";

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
      show();
      selfEl.style.setProperty("--label-x", pendingX > window.innerWidth - 84 ? "-74px" : "0px");
      selfEl.style.setProperty("--label-y", pendingY > window.innerHeight - 48 ? "-44px" : "0px");
      selfEl.style.transform = `translate3d(${pendingX}px, ${pendingY}px, 0)`;
    };

    const show = () => {
      if (visible) return;
      visible = true;
      selfEl.style.opacity = "1";
      root.classList.add(ACTIVE_CLASS);
    };

    const hide = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      if (!visible) return;
      visible = false;
      selfEl.style.opacity = "0";
      root.classList.remove(ACTIVE_CLASS);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return hide();
      pendingX = event.clientX;
      pendingY = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    const onLeave = () => hide();

    window.addEventListener("pointermove", onMove, { passive: true, capture: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove, true);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      root.classList.remove(ACTIVE_CLASS);
    };
  }, [enabled]);

  if (!enabled) return null;

  return createPortal(
    <div
      className="v2-presence-layer"
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2147483647,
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
            style={{ background: SELF_COLOR, transform: "translate(var(--label-x), var(--label-y))" }}
          >
            {selfLabel}
          </span>
        </div>
      </div>
    </div>,
    host,
  );
}
