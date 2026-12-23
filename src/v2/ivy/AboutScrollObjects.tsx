import { useEffect } from "react";

/**
 * @description Reveals about cards and timeline objects as they enter the viewport.
 */
export function AboutScrollObjects() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = document.querySelectorAll<HTMLElement>(
      ".v2-about-education__card, .v2-about-languages__card, .v2-about-timeline__panel, .v2-about-fronts__card",
    );
    if (reduced) {
      nodes.forEach((node) => node.classList.add("is-inview"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    nodes.forEach((node) => {
      node.classList.add("ivy-reveal");
      observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
