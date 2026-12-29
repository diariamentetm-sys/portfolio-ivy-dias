import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocale } from "../../i18n/LocaleContext";

type BlueprintCarouselScrollProps = {
  children: ReactNode;
  className?: string;
  /** Extra class on the scroll viewport (keeps service-blueprint__scroll). */
  viewportClassName?: string;
};

function updateScrollState(
  node: HTMLDivElement | null,
  setCanPrev: (value: boolean) => void,
  setCanNext: (value: boolean) => void,
) {
  if (!node) {
    setCanPrev(false);
    setCanNext(false);
    return;
  }
  const max = node.scrollWidth - node.clientWidth;
  const left = node.scrollLeft;
  setCanPrev(left > 2);
  setCanNext(left < max - 2);
}

/**
 * @description Horizontal blueprint viewport with side arrow nav (no visible scrollbar).
 * @usedBy AsIsJourneyMap | ToBeJourneyMap | ServiceBlueprint
 */
export function BlueprintCarouselScroll({
  children,
  className = "",
  viewportClassName = "",
}: BlueprintCarouselScrollProps) {
  const { locale } = useLocale();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const prevLabel = locale === "pt" ? "Etapas anteriores" : "Previous steps";
  const nextLabel = locale === "pt" ? "Próximas etapas" : "Next steps";

  const sync = useCallback(() => {
    updateScrollState(viewportRef.current, setCanPrev, setCanNext);
  }, []);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    sync();
    node.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(node);
    if (node.firstElementChild) ro.observe(node.firstElementChild);

    return () => {
      node.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [sync, children]);

  function scrollByPage(direction: -1 | 1) {
    const node = viewportRef.current;
    if (!node) return;
    const amount = Math.min(node.clientWidth * 0.9, Math.max(node.clientWidth * 0.72, 240));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({ left: direction * amount, behavior: reduced ? "instant" : "smooth" });
  }

  return (
    <div
      className={`blueprint-carousel ${className}`.trim()}
      data-can-prev={canPrev || undefined}
      data-can-next={canNext || undefined}
    >
      <button
        type="button"
        className="blueprint-carousel__btn blueprint-carousel__btn--prev"
        onClick={() => scrollByPage(-1)}
        disabled={!canPrev}
        aria-label={prevLabel}
        aria-disabled={!canPrev}
      >
        <span aria-hidden>←</span>
      </button>

      <div
        ref={viewportRef}
        tabIndex={canPrev || canNext ? 0 : undefined}
        role="group"
        aria-label={locale === "en" ? "Scrollable diagram" : "Diagrama com rolagem"}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          scrollByPage(event.key === "ArrowLeft" ? -1 : 1);
        }}
        className={`service-blueprint__scroll blueprint-carousel__viewport ${viewportClassName}`.trim()}
      >
        {children}
      </div>

      <button
        type="button"
        className="blueprint-carousel__btn blueprint-carousel__btn--next"
        onClick={() => scrollByPage(1)}
        disabled={!canNext}
        aria-label={nextLabel}
        aria-disabled={!canNext}
      >
        <span aria-hidden>→</span>
      </button>
    </div>
  );
}
