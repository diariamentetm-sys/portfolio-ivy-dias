import { useEffect, useRef } from "react";
import "./RiskMark.css";

export function RiskMark({ text, phrase, closing = false }: {
  text: string; phrase: string; closing?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const start = phrase ? text.indexOf(phrase) : -1;

  useEffect(() => {
    const target = ref.current;
    const node = target?.firstChild;
    if (!target || !node || node.nodeType !== Node.TEXT_NODE || !target.closest(".ivy-case")) return;
    const registry = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights;
    const Ink = (window as unknown as { Highlight?: new (range: Range) => unknown }).Highlight;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const name = closing ? "risk-lesson" : "risk-context";
    if (!registry || !Ink) {
      target.classList.add("risk-mark-done");
      return () => target.classList.remove("risk-mark-done");
    }
    const ink = document.createRange();
    ink.setStart(node, 0);
    ink.collapse(true);
    const highlight = new Ink(ink);
    const tip = document.createRange();
    const pen = document.createElement("span");
    pen.className = "risk-mark-pen";
    pen.setAttribute("aria-hidden", "true");
    document.body.appendChild(pen);
    let frame = 0;
    let progress = -1;
    let timer = 0;
    const paint = () => {
      frame = 0;
      target.classList.toggle("risk-mark-done", motion.matches);
      if (motion.matches) {
        registry.delete(name);
        pen.style.opacity = "0";
        progress = -1;
        return;
      }
      const rect = target.getBoundingClientRect();
      const height = window.innerHeight;
      const span = height * (closing ? .39 : .31);
      const goal = Math.max(0, Math.min(1, (height * .86 - rect.top - rect.height * .25) / span));
      if (progress < 0 || rect.bottom < 0 || rect.top > height) progress = goal;
      const remaining = goal - progress;
      progress = Math.abs(remaining) < .001 ? goal : progress + remaining * .18;
      const pos = progress * phrase.length;
      ink.setEnd(node, Math.round(pos));
      if (!registry.has(name)) registry.set(name, highlight);
      if (progress > 0 && progress < 1 && rect.bottom > 0 && rect.top < height) {
        const i = Math.floor(pos);
        tip.setStart(node, i);
        tip.setEnd(node, i + 1);
        const box = tip.getBoundingClientRect();
        const x = box.left + box.width * (pos - i);
        const y = box.top + box.height * .55;
        pen.style.transform = "translate3d(" + x + "px," + y + "px,0) translateY(-66%) rotate(26deg)";
        pen.style.opacity = "1";
        clearTimeout(timer);
        timer = window.setTimeout(() => { pen.style.opacity = "0"; }, 550);
      } else {
        pen.style.opacity = "0";
      }
      if (progress !== goal) schedule();
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    if (target.parentElement) observer.observe(target.parentElement);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      registry.delete(name);
      pen.remove();
      target.classList.remove("risk-mark-done");
    };
  }, [text, phrase, closing]);

  if (start < 0) return <>{text}</>;
  return <>{text.slice(0, start)}<span className="risk-mark" ref={ref}>{phrase}</span>{text.slice(start + phrase.length)}</>;
}
