import { useEffect, useRef, useState } from "react";

function CursorMark({ color }: { color: string }) {
  return (
    <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">
      <path
        d="M1.2 1.1 16.4 10.2 9.6 12.1 6.8 20.4 1.2 1.1Z"
        fill={color}
        stroke="#111"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PreviewCursors({
  youLabel,
  meLabel,
}: {
  youLabel: string;
  meLabel: string;
}) {
  const youRef = useRef<HTMLDivElement>(null);
  const [coarse, setCoarse] = useState(false);
  const [youFollowing, setYouFollowing] = useState(false);
  const [authorShift, setAuthorShift] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const media = window.matchMedia("(pointer: coarse)");
    const sync = () => setCoarse(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = youRef.current;
    if (!node) return;

    const move = (event: PointerEvent) => {
      node.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      setYouFollowing(true);
    };
    const hide = () => {
      node.style.transform = "";
      setYouFollowing(false);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    window.addEventListener("resize", hide);
    if (!coarse) window.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("resize", hide);
      window.removeEventListener("pointerleave", hide);
    };
  }, [coarse]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const timer = window.setInterval(() => {
      const step = frame % 2 === 0 ? 1 : -1;
      setAuthorShift({ x: step * 3, y: step * -2 });
      frame += 1;
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <div
        ref={youRef}
        className={`preview-v2__cursor preview-v2__cursor--you${
          youFollowing ? "" : " preview-v2__cursor--rest"
        }`}
        aria-hidden="true"
      >
        <CursorMark color="#D4FF28" />
        <span className="preview-v2__cursor-label">{youLabel}</span>
      </div>
      <div
        className="preview-v2__author preview-v2__cursor--me"
        style={{
          transform: `translate(${authorShift.x}px, ${authorShift.y}px)`,
          transition: "transform 900ms ease",
        }}
        aria-hidden="true"
      >
        <CursorMark color="#D5C9FF" />
        <span className="preview-v2__cursor-label">{meLabel}</span>
      </div>
    </>
  );
}
