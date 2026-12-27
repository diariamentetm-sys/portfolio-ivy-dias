import { useLayoutEffect } from "react";
import { useLocale } from "../../i18n/LocaleContext";

const stages = [
  ".ivy-career-heading", ".ivy-career-note",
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
      node.classList.add("is-inview");
      observer.unobserve(node);
    };
    const observer = new IntersectionObserver(entries => {
      let index = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const node = entry.target as HTMLElement;
        show(node, Math.min(index++, 4) * 70);
      }
    }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });

    nodes.forEach(node => {
      node.classList.add(node.matches(".ivy-career-note") ? "ivy-wait" : "ivy-stage");
    });

    // Keep the introduction alone until the first scroll or direct anchor visit.
    const start = () => {
      if (window.scrollY <= 0 && !location.hash) return;
      window.removeEventListener("scroll", start);
      nodes.forEach(node => {
        if (!node.classList.contains("is-inview")) observer.observe(node);
      });
    };
    const focus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof Element) {
        nodes.forEach(node => {
          if (node.contains(target)) show(node);
        });
      }
    };
    document.addEventListener("focusin", focus);
    window.addEventListener("scroll", start, { passive: true });
    start();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", start);
      document.removeEventListener("focusin", focus);
      nodes.forEach(node => {
        node.classList.remove("ivy-wait", "ivy-stage", "is-inview");
        node.style.removeProperty("--about-delay");
      });
    };
  }, [locale]);

  return null;
}
