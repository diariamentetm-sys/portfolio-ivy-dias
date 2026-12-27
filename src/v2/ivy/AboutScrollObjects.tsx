import { useEffect } from "react";

/**
 * @description Reveals about cards and timeline objects as they enter the viewport.
 */
export function AboutScrollObjects() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = document.querySelectorAll<HTMLElement>(
      ".ivy-about-card, .ivy-about-fronts details, .ivy-career-note",
    );
    if (reduced) {
      nodes.forEach((node) => node.classList.add("is-inview"));
      return;
    }
    // Tall plates must scroll far enough to read their last lines before pinning.
    const stack = document.querySelector<HTMLElement>(".ivy-about-stack");
    const header = document.querySelector<HTMLElement>(".ivy-site-header");
    const plates = stack?.querySelectorAll<HTMLElement>("article");
    const measure = () => {
      stack?.style.setProperty("--pin", `${header?.offsetHeight ?? 96}px`);
      plates?.forEach(plate => plate.style.setProperty("--plate", `${plate.offsetHeight}px`));
    };
    measure();
    const sizes = window.ResizeObserver ? new ResizeObserver(measure) : null;
    if (header) sizes?.observe(header);
    plates?.forEach(plate => sizes?.observe(plate));
    window.addEventListener("resize", measure);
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
      node.classList.add(node.matches(".ivy-career-note") ? "ivy-wait" : "ivy-reveal");
      observer.observe(node);
    });
    return () => {
      observer.disconnect();
      sizes?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return null;
}
