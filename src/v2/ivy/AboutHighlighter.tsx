import { useEffect } from "react";

type Line = {
  start: number;
  end: number;
  left: number;
  right: number;
  y: number;
  words: { el: HTMLElement; at: number; width: number }[];
  ink: {
    at: number;
    left: number;
    width: number;
    last?: number;
    el?: HTMLElement;
  }[];
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function highlightTokens(paragraph: HTMLElement) {
  const english = paragraph.dataset.locale === "en";
  const tokens = english
    ? new Set(["Ivy", "DC", "systems", "thinking,"])
    : new Set(["Ivy", "DC", "visão", "sistêmica,"]);
  return (el: HTMLElement) =>
    Boolean(el.closest("em, mark") || tokens.has(el.textContent ?? ""));
}

/**
 * @description Scroll-linked highlighter copied from the approved Sobre reference.
 */
export function AboutHighlighter() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>("#sobre");
    const stage = hero?.querySelector<HTMLElement>(".ivy-about-stage");
    const paragraph = stage?.querySelector<HTMLElement>(".ivy-about-intro");
    const copy = paragraph?.parentElement;
    const pen = stage?.querySelector<HTMLElement>(".ivy-about-pen");
    const header = document.querySelector<HTMLElement>(".ivy-site-header");
    if (!hero || !stage || !paragraph || !copy || !pen || !header) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const currentWords = () => [
      ...paragraph.querySelectorAll<HTMLElement>("span[data-word]"),
    ];
    const currentIcons = () => [...paragraph.querySelectorAll<HTMLElement>("i")];

    if (reduced) {
      currentWords().forEach((word) => {
        word.style.opacity = "1";
      });
      currentIcons().forEach((icon) => icon.style.setProperty("--v", "1"));
      pen.hidden = true;
      return;
    }

    let lines: Line[] = [];
    let offset = 0;
    let distance = 1;
    let pending = false;
    let size = 0;
    let total = 0;
    let startAt = 0;
    let hashRestored = false;

    const draw = () => {
      pending = false;
      if (!lines.length) return;
      const progress = clamp(
        (Math.max(offset, header.offsetHeight) - hero.getBoundingClientRect().top) /
          distance,
      );
      const drawn = startAt + (total - startAt) * progress;
      const line =
        lines.find((item) => drawn <= item.end + size * 1.6) ??
        lines[lines.length - 1];
      let x = Math.min(line.right, line.left + drawn - line.start);
      const jump = clamp((drawn - line.end) / (size * 1.6));
      const next = lines[lines.indexOf(line) + 1];
      let y = line.y;
      if (jump && next) {
        const eased = jump * jump * (3 - 2 * jump);
        x += (next.left - x) * eased;
        y += (next.y - y) * eased - Math.sin(jump * Math.PI) * size * 1.45;
      }
      pen.style.transform = `translate(${x}px, ${y}px) translateY(-66%) rotate(${26 + 24 * Math.sin(jump * Math.PI) + (window.innerWidth < 761 ? 40 : 0)}deg)`;
      pen.style.opacity = String(
        (1 - clamp((progress - 0.965) / 0.035)) *
          (1 - 0.38 * Math.sin(jump * Math.PI)),
      );
      for (const row of lines) {
        for (const word of row.words) {
          word.el.style.opacity = String(
            0.6 +
              0.4 *
                clamp(
                  (drawn - word.at + size * 0.7) / (word.width + 0.45 * size),
                ),
          );
        }
        for (const mark of row.ink) {
          if (mark.el) {
            mark.el.style.transform = `scaleX(${clamp((drawn - mark.at) / mark.width)})`;
          }
        }
      }
      for (const icon of currentIcons()) {
        const at = Number(icon.dataset.at ?? 0);
        icon.style.setProperty("--v", String(clamp((drawn - at) / (0.75 * size))));
      }
    };

    const measure = () => {
      if (copy.getBoundingClientRect().width < 40) return;
      hero.classList.add("is-ready");
      offset = Math.min(
        header.offsetHeight,
        window.innerHeight - stage.offsetHeight,
      );
      hero.style.setProperty("--ivy-about-offset", `${offset}px`);
      distance = Math.max(1, (hero.offsetHeight - stage.offsetHeight) * 0.95);
      copy.querySelectorAll(".ivy-ink").forEach((node) => node.remove());
      lines = [];
      size = parseFloat(getComputedStyle(paragraph).fontSize);
      const box = copy.getBoundingClientRect();
      const shouldMark = highlightTokens(paragraph);
      const words = currentWords();
      if (!words.length) return;

      words.forEach((el, index) => {
        const rect = el.getBoundingClientRect();
        const left = rect.left - box.left;
        const right = rect.right - box.left;
        const y = rect.top - box.top + rect.height * 0.57;
        let row = lines[lines.length - 1];
        if (!row || Math.abs(row.y - y) > size * 0.55) {
          row = {
            start: row ? row.end + size * 1.6 : 0,
            end: 0,
            left,
            right,
            y,
            words: [],
            ink: [],
          };
          lines.push(row);
        }
        row.right = right;
        row.end = row.start + right - row.left;
        const at = row.start + left - row.left;
        row.words.push({ el, at, width: rect.width });
        const icon = el.nextElementSibling;
        if (icon?.tagName === "I") icon.setAttribute("data-at", String(row.end));
        if (shouldMark(el)) {
          let mark = row.ink[row.ink.length - 1];
          if (!mark || mark.last !== index - 1) {
            mark = { at, left, width: 0 };
            row.ink.push(mark);
          }
          mark.width = right - mark.left;
          mark.last = index;
        }
      });

      if (!lines.length) return;
      if (!hashRestored && window.location.hash.length > 1) {
        hashRestored = true;
        const target = document.getElementById(
          decodeURIComponent(window.location.hash.slice(1)),
        );
        if (target) {
          requestAnimationFrame(() => {
            target.scrollIntoView({ block: "start" });
          });
        }
      }
      total = lines[lines.length - 1].end;
      startAt = lines[0].ink.length
        ? lines[0].ink[0].at + lines[0].ink[0].width * 0.5
        : lines[0].end * 0.67;
      for (const row of lines) {
        for (const mark of row.ink) {
          const ink = document.createElement("div");
          ink.className = "ivy-ink";
          ink.style.cssText = `left:${mark.left}px;top:${row.y - size * 0.32}px;width:${mark.width}px;height:${size * 0.66}px`;
          copy.append(ink);
          mark.el = ink;
        }
      }
      draw();
    };

    const onScroll = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(draw);
    };

    const observer = window.ResizeObserver ? new ResizeObserver(measure) : null;
    observer?.observe(stage);
    observer?.observe(copy);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pageshow", measure);
    measure();
    const frame = requestAnimationFrame(() => {
      measure();
      requestAnimationFrame(measure);
    });
    const timer = window.setTimeout(measure, 120);
    void document.fonts?.ready.then(measure);

    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pageshow", measure);
      copy.querySelectorAll(".ivy-ink").forEach((node) => node.remove());
      hero.classList.remove("is-ready");
    };
  }, []);

  return null;
}
