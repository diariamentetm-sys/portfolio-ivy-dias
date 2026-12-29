import { useLayoutEffect, useRef, type MouseEvent } from "react";
import { useLocale } from "../../i18n/LocaleContext";

import { BoardCrew } from "../ivy/BoardCrew";

type CaseHeroProps = {
  slug?: string;
  name: string;
  subtitle: string;
  meta: { k: string; v: string }[];
  stats?: { value: string; label: string }[];
  kicker?: string;
  color?: string;
  backgroundImage?: string;
  scrollTargetId?: string;
};

function caseCards(
  stats: { value: string; label: string }[] | undefined,
  meta: { k: string; v: string }[],
) {
  const fromStats = (stats ?? []).map((item) => ({
    value: item.value,
    label: item.label,
  }));
  const fromMeta = meta.map((item) => ({
    value: item.v,
    label: item.k,
  }));
  // Keep the relationship visible even when the case has four metrics.
  const priority = [
    /^(empresa|company)$/i,
    /^(cliente final|end client|cliente|client|time|team|produto|product)$/i,
    /^(período|period)$/i,
    /^(papel|role)$/i,
  ];
  const first = priority.flatMap(pattern =>
    fromMeta.filter(item => pattern.test(item.label)),
  );
  return [...first, ...fromMeta.filter(item => !first.includes(item)), ...fromStats].slice(0, 4);
}

/**
 * @description Case hero in the approved Petrobras template: title, lead and metric cards.
 * @usedBy V2CasePage | V2ClaroPage
 */
export function CaseHero({
  slug,
  name,
  subtitle,
  meta,
  stats,
  kicker,
  scrollTargetId = "contexto",
}: CaseHeroProps) {
  const { locale } = useLocale();
  const heading = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = heading.current;
    const dot = host?.querySelector<HTMLElement>(".ivy-title-dot");
    const crew = host?.querySelector<HTMLElement>(".ivy-crew");
    if (!host || !dot || !crew) return;
    const labels = Array.from(crew.querySelectorAll("span"));
    const position = () => {
      const width = Math.max(...labels.map(label => label.offsetWidth));
      const room = host.clientWidth - dot.offsetLeft - dot.offsetWidth;
      const below = room < width + 71 || host.clientWidth < 620;
      const flip = below && dot.offsetLeft > host.clientWidth / 2;
      const x = below
        ? Math.max(flip ? width + 48 : 10, Math.min(dot.offsetLeft, host.clientWidth - (flip ? 40 : width + 50)))
        : dot.offsetLeft + dot.offsetWidth + 12;
      const title = host.querySelector("h1")!;
      const y = below ? title.offsetHeight + 6 : dot.offsetTop + dot.offsetHeight / 2 - 41;
      crew.style.setProperty("--landing-x", (host.getBoundingClientRect().left + x) + "px");
      crew.style.left = x + "px";
      crew.style.top = y + "px";
      crew.querySelectorAll(".ivy-peer").forEach(peer => peer.toggleAttribute("data-flip", flip));
      host.style.paddingBottom = Math.max(0, y + 93 - title.offsetHeight) + "px";
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(host);
    observer.observe(dot);
    labels.forEach(label => observer.observe(label));
    document.fonts.addEventListener("loadingdone", position);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", position);
    };
  }, [slug, locale, name]);
  const cards = caseCards(stats, meta);
  const period =
    meta.find((item) => /per[ií]odo|period/i.test(item.k))?.v ?? "";

  const onScrollCue = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById(scrollTargetId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
  };

  return (
    <header className="v2-case-hero ivy-case-hero">
      <div className="ivy-case-hero__tag">
        {kicker ? <mark>{kicker}</mark> : <span />}
        {period ? <span>{period}</span> : null}
      </div>
      <div className="ivy-title-board" ref={heading}>
        <h1>{name}<span aria-hidden="true" className="ivy-title-dot" /></h1>
        {slug && <BoardCrew key={slug} slug={slug} en={locale === "en"} internal />}
      </div>
      <div className="ivy-case-hero__row">
        <p className="ivy-case-hero__lead ivy-intro-case">{subtitle}</p>
        <a
          className="ivy-case-hero__arrow"
          href={`#${scrollTargetId}`}
          aria-label={locale === "en" ? "Go to the case" : "Ir ao conteúdo"}
          onClick={onScrollCue}
        >
          ↓
        </a>
      </div>
      {cards.length > 0 ? (
        <div className="ivy-case-hero__grid">
          {cards.map((card, index) => (
            <article key={`${card.label}-${card.value}`}>
              <small>
                {String(index + 1).padStart(2, "0")} / {card.label}
              </small>
              <div>
                <strong>
                  {card.value}
                </strong>
                <p>{card.label}</p>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </header>
  );
}
