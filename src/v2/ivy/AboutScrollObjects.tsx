import { useLayoutEffect } from "react";
import { useLocale } from "../../i18n/LocaleContext";

const stages = [
  ".ivy-voices-title", ".ivy-voices-stack", ".ivy-section-next", ".ivy-career-heading", ".ivy-career-note",
  ".ivy-about-fronts", ".ivy-about-fronts h2", ".ivy-about-fronts > div:first-child p",
  ".ivy-about-fronts details", ".ivy-about-study > h2", ".ivy-about-card",
  ".ivy-brand-logos__track", ".ivy-site-footer", ".ivy-about-home",
].join(", ");

export function AboutScrollObjects() {
  const { locale } = useLocale();
  useLayoutEffect(() => {
    const page = document.querySelector(".ivy-about");
    if (!page || !("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = Array.from(page.querySelectorAll<HTMLElement>(stages));
    const show = (node: HTMLElement, delay = 0) => {
      node.style.setProperty("--about-delay", delay + "ms");
      node.classList.add("is-inview", "has-entered");

    };
    const reveal: IntersectionObserverCallback = entries => {
      let index = 0;
      for (const entry of entries) {
        const node = entry.target as HTMLElement;
        if (!entry.isIntersecting) {
          // Rewind only at the lower edge. Keep earlier content ready above.
          if (entry.rootBounds && entry.boundingClientRect.top >= entry.rootBounds.bottom &&
              !node.matches(":focus-visible") && !node.querySelector(":focus-visible")) {
            node.classList.remove("is-inview");
          }
          continue;
        }
        show(node, Math.min(index++, 4) * 70);
      }
    };
    const inset = Math.min(140, Math.round(window.innerHeight * .16));
    const observer = new IntersectionObserver(reveal, {
      rootMargin: `0px 0px -${inset}px 0px`,
    });
    // The last link may never reach the reading band on tall screens.
    const endObserver = new IntersectionObserver(reveal);

    nodes.forEach(node => {
      node.classList.add(node.matches(".ivy-career-note") ? "ivy-wait" : "ivy-stage");
    });

    // The intro reserves its complete reading distance before observation.
    nodes.forEach(node => {
      const watcher = node.matches(".ivy-about-home, .ivy-site-footer") ? endObserver : observer;
      watcher.observe(node);
    });
    const focus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof Element) {
        nodes.forEach(node => {
          if (node.contains(target)) show(node);
        });
      }
    };
    document.addEventListener("focusin", focus);

    return () => {
      observer.disconnect();
      endObserver.disconnect();
      document.removeEventListener("focusin", focus);
      nodes.forEach(node => {
        node.classList.remove("ivy-wait", "ivy-stage", "is-inview", "has-entered");
        node.style.removeProperty("--about-delay");
      });
    };
  }, [locale]);

  return null;
}
