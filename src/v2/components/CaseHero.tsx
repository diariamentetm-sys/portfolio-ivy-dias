import type { MouseEvent } from "react";
import { useLocale } from "../../i18n/LocaleContext";

type CaseHeroProps = {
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
  const preferredMeta = fromMeta.filter((item) =>
    /per[ií]odo|period|cliente|client|empresa|company|produto|product/i.test(
      item.label,
    ),
  );
  const shortMeta = fromMeta.filter(
    (item) =>
      item.value.trim().length <= 22 &&
      !preferredMeta.some((preferred) => preferred.label === item.label),
  );
  const longMeta = fromMeta.filter(
    (item) =>
      item.value.trim().length > 22 &&
      !preferredMeta.some((preferred) => preferred.label === item.label),
  );
  return [...fromStats, ...preferredMeta, ...shortMeta, ...longMeta].slice(0, 4);
}

/**
 * @description Case hero in the approved Petrobras template: title, lead and metric cards.
 * @usedBy V2CasePage | V2ClaroPage
 */
export function CaseHero({
  name,
  subtitle,
  meta,
  stats,
  kicker,
  scrollTargetId = "contexto",
}: CaseHeroProps) {
  const { locale } = useLocale();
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
      <h1>{name}</h1>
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
                <strong className={card.value.length > 8 ? "is-long" : undefined}>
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
