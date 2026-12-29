import { useEffect, useRef } from "react";
import "./RiskMark.css";

export function RiskMark({ text, phrase, closing = false }: {
  text: string; phrase: string; closing?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const start = text.indexOf(phrase);

  useEffect(() => {
    const target = ref.current;
    const node = target?.firstChild;
    if (!target || !node || node.nodeType !== Node.TEXT_NODE || !target.closest(".ivy-case")) return;
    const registry = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights;
    const Ink = (window as unknown as { Highlight?: new (range: Range) => unknown }).Highlight;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const name = closing ? "risk-lesson" : "risk-context";
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    let pen: HTMLSpanElement | undefined;
    const finish = () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      pen?.remove();
      target.classList.add("risk-mark-done");
      registry?.delete(name);
    };
    if (motion.matches || !window.IntersectionObserver || !registry || !Ink) {
      target.classList.add("risk-mark-done");
      return () => target.classList.remove("risk-mark-done");
    }
    const draw = () => {
      const ink = document.createRange();
      ink.setStart(node, 0);
      ink.collapse(true);
      registry.set(name, new Ink(ink));
      const tip = document.createRange();
      pen = document.createElement("span");
      pen.className = "ivy-about-pen risk-mark-pen";
      pen.setAttribute("aria-hidden", "true");
      target.appendChild(pen);
      const began = performance.now();
      const duration = closing ? 1750 : 1350;
      const paint = (now: number) => {
        if (!pen) return;
        const progress = Math.max(0, (now - began) / duration);
        if (progress >= 1) return finish();
        const pos = progress * phrase.length;
        const i = Math.floor(pos);
        tip.setStart(node, i);
        tip.setEnd(node, i + 1);
        const box = tip.getBoundingClientRect();
        const origin = target.getClientRects()[0];
        if (!origin || !box.height) return finish();
        const x = box.left - origin.left + box.width * (pos - i);
        const y = box.top - origin.top + box.height * .55;
        ink.setEnd(node, Math.round(pos));
        pen.style.transform = "translate(" + x + "px," + y + "px) translateY(-66%) rotate(26deg)";
        pen.style.opacity = String(Math.min(1, progress * 12, (1 - progress) * 10));
        frame = requestAnimationFrame(paint);
      };
      frame = requestAnimationFrame(paint);
    };
    observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer?.disconnect();
      draw();
    }, { rootMargin: "0px 0px -15% 0px" });
    observer.observe(target);
    motion.addEventListener("change", finish);
    window.addEventListener("resize", finishOnResize);
    function finishOnResize() { if (pen) finish(); }
    return () => {
      motion.removeEventListener("change", finish);
      window.removeEventListener("resize", finishOnResize);
      finish();
      target.classList.remove("risk-mark-done");
    };
  }, [text, phrase, closing]);

  if (start < 0) return <>{text}</>;
  return <>{text.slice(0, start)}<span className="risk-mark" ref={ref}>{phrase}</span>{text.slice(start + phrase.length)}</>;
}
