import { useEffect, useRef, type ReactNode } from "react";
import "./RiskMark.css";

export function RiskMark({ text, phrase, closing = false }: {
  text: string; phrase: string | string[]; closing?: boolean;
}) {
  const matches = (typeof phrase === "string" ? [phrase] : phrase)
    .map(value => ({ value, at: text.indexOf(value) }))
    .filter(({value, at}) => value && at >= 0)
    .sort((a,b) => a.at - b.at);
  const parts: ReactNode[] = [];
  let from = 0;
  for (const {value, at} of matches) {
    if (at < from) continue;
    parts.push(text.slice(from, at), <span key={at} data-closing={closing || undefined} className="risk-mark">{value}</span>);
    from = at + value.length;
  }
  return <>{parts}{text.slice(from)}</>;
}

// One pen and one scroll listener for all excerpts, in reading order.
export function useCasePen(id: string, locale: string, about: string) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const marks = Array.from(root.querySelectorAll<HTMLElement>(".risk-mark"));
    if (!marks.length) return;
    const registry = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights;
    const Ink = (window as unknown as { Highlight?: new (...ranges: Range[]) => unknown }).Highlight;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const name = "risk-context";
    const reset = () => marks.forEach(el => el.classList.remove("risk-mark-done"));
    if (!registry || !Ink) {
      marks.forEach(el => el.classList.add("risk-mark-done"));
      return reset;
    }
    const strokes = marks.map(el => {
      const node = el.firstChild!;
      const range = document.createRange();
      range.setStart(node, 0);
      range.collapse(true);
      return {el, node, range, length: node.textContent!.length};
    });
    const highlight = new Ink(...strokes.map(s => s.range));
    const pen = document.createElement("span");
    pen.className = "risk-mark-pen";
    pen.setAttribute("aria-hidden", "true");
    document.body.appendChild(pen);
    const tip = document.createRange();
    let frame = 0, timer = 0, cursor = -1;
    const paint = () => {
      frame = 0;
      marks.forEach(el => el.classList.toggle("risk-mark-done", motion.matches));
      if (motion.matches) {
        registry.delete(name);
        pen.style.opacity = "0";
        cursor = -1;
        return;
      }
      if (!registry.has(name)) registry.set(name, highlight);
      const h = window.innerHeight;
      const boxes = marks.map(el => el.getBoundingClientRect());
      // Space out excerpts on the same line, even on wide screens.
      let previous = -Infinity;
      const starts = boxes.map((rect,i) => {
        const offset = (marks[i].dataset.closing ? .39 : .31) * h;
        const top = rect.top + rect.height * .25 - h * .86;
        previous = Math.max(top, previous + Math.min(offset * .46, 90));
        return previous;
      });
      let goal = 0;
      for (let i=0; i<starts.length; i++) {
        const duration = Math.min((marks[i].dataset.closing ? .39 : .31) * h,
          (starts[i+1] ?? Infinity) - starts[i]);
        if (starts[i] >= 0) break;
        goal = i + Math.min(1, -starts[i] / duration);
      }
      if (cursor < 0 || Math.abs(goal-cursor) > 1.5) cursor = goal;
      cursor = Math.abs(goal-cursor) < .001 ? goal : cursor + (goal-cursor)*.18;
      let drawing = false;
      strokes.forEach(({node,range,length}, index) => {
        const progress = Math.max(0, Math.min(1, cursor-index));
        const pos = progress * length;
        const end = Math.round(pos);
        if (range.endOffset !== end) range.setEnd(node, end);
        if (progress === 0 || progress === 1 || boxes[index].bottom < 0 || boxes[index].top > h) return;
        const i = Math.floor(pos);
        tip.setStart(node,i);
        tip.setEnd(node,i+1);
        const box = tip.getBoundingClientRect();
        const x = box.left + box.width*(pos-i);
        const y = box.top + box.height*.55;
        pen.style.transform = "translate3d("+x+"px,"+y+"px,0) translateY(-66%) rotate(26deg)";
        drawing = true;
      });
      pen.style.opacity = drawing ? "1" : "0";
      clearTimeout(timer);
      if (drawing) timer = window.setTimeout(() => { pen.style.opacity = "0"; }, 550);
      if (cursor !== goal) schedule();
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    window.addEventListener("scroll", schedule, { passive:true });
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
      reset();
    };
  }, [id, locale, about]);
  return ref;
}
