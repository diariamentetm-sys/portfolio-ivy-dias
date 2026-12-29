import { useLayoutEffect } from "react";

type Line = {
  start: number;
  end: number;
  left: number;
  right: number;
  y: number;
  lineSize: number;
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
  useLayoutEffect(() => {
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
    const mobile = window.matchMedia("(max-width: 760px)");
    const scrollLength = () => Math.round(window.innerHeight * (mobile.matches ? 2.25 : 1.66));
    let distance = scrollLength();
    let viewportWidth = window.innerWidth;
    let travel = 0;
    let padding = 0;
    let skipIntro = false;
    let frame = 0;
    let disposed = false;
    let progress = 0;
    let previousTime = 0;
    const icons = currentIcons();
    const words = currentWords();
    // Keep the greeting readable even when the name wraps on narrow screens.
    const greetingEnd = words.findIndex(word => word.textContent?.trim() === "DC");
    const shifts = new Map<HTMLElement, Animation>();
    const thresholds = new Map<HTMLElement, number>();
    let size = 0;
    let total = 0;
    let startAt = 0;
    let hashRestored = false;

    const draw = () => {
      if (!lines.length) return;
      hero.classList.toggle("intro-start", progress < .025);
      hero.classList.toggle("intro-complete", progress === 1);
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
      // Only revealed lines contribute to the visible height. The full paragraph
      // remains measurable so wrapping and pen coordinates stay stable.
      let height = 0;
      for (const row of lines) {
        const first = row.words[0];
        const lead = Math.max(startAt, first.at - size * 2.4);
        const shown = first.at <= startAt ? 1 : clamp((drawn - lead) / (first.at - lead));
        const bottom = row.y + row.lineSize * .58;
        height += Math.max(0, bottom - height) * shown;
        for (const word of row.words) {
          const end = word.at + word.width;
          const fade = Math.min(end - startAt, word.width + size * 2.4);
          const t = end <= startAt || progress === 1
            ? 1
            : clamp((drawn - end + fade) / Math.max(1, fade));
          const opacity = String(t * t * (3 - 2 * t));
          if (word.el.style.opacity !== opacity) word.el.style.opacity = opacity;
        }
        for (const mark of row.ink) {
          if (mark.el) {
            mark.el.style.transform = `scaleX(${clamp((drawn - mark.at) / mark.width)})`;
          }
        }
      }
      copy.style.height = `${Math.ceil(height)}px`;
      // Keep the reading area pinned until the final line has settled.
      const top = mobile.matches ? header.offsetHeight :
        Math.min(header.offsetHeight, window.innerHeight - padding - height);
      if (mobile.matches) {
        copy.style.bottom = `max(68px, calc(50% - ${Math.ceil(height / 2)}px))`;
      } else {
        copy.style.removeProperty("bottom");
      }
      hero.style.setProperty("--ivy-about-offset", `${top}px`);
      hero.style.setProperty("--ivy-travel", `${distance + 64}px`);
    };

    const measure = () => {
      if (disposed || copy.getBoundingClientRect().width < 40) return;
      hero.classList.add("is-ready");
      if (viewportWidth !== window.innerWidth) {
        viewportWidth = window.innerWidth;
        distance = scrollLength();
      }
      const style = getComputedStyle(stage);
      padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      copy.querySelectorAll(".ivy-ink").forEach((node) => node.remove());
      lines = [];
      size = parseFloat(getComputedStyle(paragraph).fontSize);

      const shouldMark = highlightTokens(paragraph);

      if (!words.length) return;

      words.forEach((el, index) => {
        // Layout offsets exclude the animated translation of each word.
        const left = el.offsetLeft;
        const right = left + el.offsetWidth;
        const y = el.offsetTop + el.offsetHeight * 0.57;
        let row = lines[lines.length - 1];
        if (!row || Math.abs(row.y - y) > size * 0.55) {
          row = {
            start: row ? row.end + size * 1.6 : 0,
            end: 0,
            left,
            right,
            y,
            lineSize: Math.max(size, el.offsetHeight / 1.13),
            words: [],
            ink: [],
          };
          lines.push(row);
        }
        row.right = right;
        row.end = row.start + right - row.left;
        const at = row.start + left - row.left;
        row.words.push({ el, at, width: right - left });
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
        if (target && !hero.contains(target)) {
          skipIntro = true;
          requestAnimationFrame(() => {
            target.scrollIntoView({ block: "start" });
          });
        }
      }
      total = lines[lines.length - 1].end;
      const greeting = lines.flatMap(row => row.words)[greetingEnd];
      startAt = greeting ? greeting.at + greeting.width : lines[0].end * 0.67;
      for (const row of lines) {
        for (const mark of row.ink) {
          const ink = document.createElement("div");
          ink.className = "ivy-ink";
          ink.style.cssText = `left:${mark.left}px;top:${row.y - row.lineSize * 0.32}px;width:${mark.width}px;height:${row.lineSize * 0.66}px`;
          copy.append(ink);
          mark.el = ink;
        }
      }
      // Anchor each trigger to the closed paragraph so a line wrap cannot retrigger it.
      if (!icons.some(icon => icon.classList.contains("is-popped"))) {
        icons.forEach((icon, index) => {
          const at = Number(icon.dataset.at);
          const fraction = (at - startAt) / Math.max(1, total - startAt);
          thresholds.set(icon, Number.isFinite(fraction)
            ? Math.min(.93, Math.max(.055, fraction))
            : [.22, .47, .74][index] ?? .75);
        });
      }
      draw();
    };

    const reflow = (changes: HTMLElement[]) => {
      const before = words.map(word => word.getBoundingClientRect());
      shifts.forEach(animation => animation.cancel());
      shifts.clear();
      changes.forEach(icon => icon.classList.toggle("is-popped"));
      measure();
      const after = words.map(word => word.getBoundingClientRect());
      words.forEach((word, i) => {
        if (!word.animate || word.style.opacity === "0") return;
        const dx = before[i].left - after[i].left;
        const dy = before[i].top - after[i].top;
        if (Math.abs(dx) + Math.abs(dy) < 1) return;
        // Don't send a wrapped word flying across the paragraph.
        const wrapped = Math.abs(dx) > size * 4;
        const animation = word.animate([
          { transform: wrapped ? "translateY(.16em)" : `translate(${dx}px,${dy}px)`,
            ...(wrapped ? { opacity: 0 } : {}) },
          { transform: "translate(0,0)" },
        ], { duration: wrapped ? 190 : 320, easing: "cubic-bezier(.2,.8,.25,1)" });
        shifts.set(word, animation);
        animation.onfinish = () => shifts.delete(word);
      });
    };

    const tick = (now: number) => {
      frame = 0;
      if (disposed || !lines.length) return;
      const scrolled = Math.max(0, header.offsetHeight - hero.getBoundingClientRect().top);
      travel = skipIntro ? distance : Math.min(distance, scrolled);
      const target = travel / distance;
      if (skipIntro || scrolled > distance + 100) progress = target;
      skipIntro = false;
      const dt = Math.min(48, now - previousTime || 16);
      previousTime = now;
      progress += (target - progress) * (1 - Math.exp(-dt / 75));
      if (Math.abs(target - progress) < .0003) progress = target;
      const changes = icons.filter(icon => {
        const at = thresholds.get(icon) ?? 1;
        return icon.classList.contains("is-popped")
          ? progress < at - .035 : progress >= at;
      });
      if (changes.length) reflow(changes);
      else draw();
      if (progress !== target) frame = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // Expand before the browser resolves a section link, otherwise its target
    // moves away as the previously collapsed intro grows.
    const expandForLink = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || event.button !== 0) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.hash === "#topo" || link.hash === "#sobre" || !link.hash) return;
      if (!document.getElementById(link.hash.slice(1))) return;
      skipIntro = true;
      cancelAnimationFrame(frame);
      tick(performance.now());
    };
    document.addEventListener("click", expandForLink, true);
    const observer = window.ResizeObserver ? new ResizeObserver(measure) : null;
    observer?.observe(paragraph);
    observer?.observe(header);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pageshow", measure);
    measure();
    onScroll();
    const initial = requestAnimationFrame(() => {
      measure();
      requestAnimationFrame(measure);
    });
    const timer = window.setTimeout(measure, 120);
    void document.fonts?.ready.then(measure);

    return () => {
      disposed = true;
      document.removeEventListener("click", expandForLink, true);
      copy.style.removeProperty("height");
      copy.style.removeProperty("bottom");
      hero.style.removeProperty("--ivy-travel");
      hero.style.removeProperty("--ivy-about-offset");
      observer?.disconnect();
      shifts.forEach(animation => animation.cancel());
      cancelAnimationFrame(initial);
      icons.forEach(icon => icon.classList.remove("is-popped"));
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pageshow", measure);
      copy.querySelectorAll(".ivy-ink").forEach((node) => node.remove());
      hero.classList.remove("is-ready", "intro-complete", "intro-start");
    };
  }, []);

  return null;
}
