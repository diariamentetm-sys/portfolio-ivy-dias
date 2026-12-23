import { useEffect, useRef } from "react";

/**
 * @description Scroll-linked highlighter pen over the about intro mark.
 */
export function AboutHighlighter() {
  const penRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const mark = document.querySelector<HTMLElement>(".ivy-mark");
    const pen = penRef.current;
    if (!mark || !pen) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      mark.classList.add("is-marked");
      pen.hidden = true;
      return;
    }

    const update = () => {
      const rect = mark.getBoundingClientRect();
      const start = window.innerHeight * 0.72;
      const end = window.innerHeight * 0.28;
      const progress = Math.min(
        1,
        Math.max(0, (start - rect.top) / Math.max(start - end, 1)),
      );
      mark.style.setProperty("--ivy-mark-progress", `${progress * 100}%`);
      mark.classList.toggle("is-marked", progress > 0.04);
      pen.style.transform = `translate(${rect.left + rect.width * progress}px, ${rect.top - 18}px)`;
      pen.hidden = progress <= 0.02 || progress >= 0.99;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return <span ref={penRef} className="ivy-pen" aria-hidden="true" hidden />;
}
