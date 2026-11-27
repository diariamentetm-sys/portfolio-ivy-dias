import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { BrandMarquee } from "../components/BrandMarquee";
import { SiteHeader } from "../components/SiteHeader";
import { useCircleExit } from "../hooks/useCircleExit";
import { useNavStageColor } from "../hooks/useNavStageColor";
import { NAV_POSTIT_COLOR } from "../motion/navPostitZoom";
import { v2Theme } from "../tokens/theme";
import "../tokens/tokens.css";

const LANG_STICKERS: Record<"pt" | "en" | "it", { src: string; alt: string }> = {
  pt: {
    src: "/images/v2/stickers/lang-portuguese.png",
    alt: "Figurinha: EnergiSa ou EnergiZa?",
  },
  en: {
    src: "/images/v2/stickers/lang-english.png",
    alt: 'Figurinha: "Put that cookie down"',
  },
  it: {
    src: "/images/v2/stickers/lang-italian.png",
    alt: 'Figurinha: "margheriti"',
  },
};

const TIMELINE_PANEL_COLORS = [
  v2Theme.colors.yellow,
  v2Theme.colors.orange,
  v2Theme.colors.lime,
  v2Theme.colors.cyan,
  v2Theme.colors.pink,
] as const;

const TIMELINE_MEDIA: Record<
  string,
  { src: string; alt: string; caption?: string }
> = {
  "DC Creative": {
    src: "/images/v2/timeline/dc-creative.png",
    alt: "Figurinha: Ivy criança com paleta e pincel",
  },
  "MJV Technology & Innovation": {
    src: "/images/v2/timeline/mjv.png",
    alt: "Figurinha: equipe MJV",
    caption: "minha mãe jura que não é montagem",
  },
  "Banco BV": {
    src: "/images/v2/timeline/bv.png",
    alt: "Figurinha: Ivy com carro amarelo",
  },
};

function timelineMediaFor(company: string) {
  return (
    TIMELINE_MEDIA[company] ??
    Object.entries(TIMELINE_MEDIA).find(([name]) =>
      company.toLowerCase().includes(name.toLowerCase()) ||
      name.toLowerCase().includes(company.toLowerCase()),
    )?.[1]
  );
}

function timelineMonogram(company: string) {
  const letter = company.trim().charAt(0);
  return letter ? letter.toUpperCase() : "?";
}

function timelineItemKey(company: string, period: string) {
  return `${company}-${period}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

/**
 * @description v2 About — bio + languages grid + brand marquee + trajetória.
 */
export function V2AboutPage() {
  const { locale, t } = useLocale();
  const stageColor = useNavStageColor(NAV_POSTIT_COLOR.about);
  const { exitToHome, busy } = useCircleExit(stageColor);
  const ink = v2Theme.colors.ink;

  const copy =
    locale === "en"
      ? {
          title: "About | Ivy DC v2 (preview)",
          description: "About Ivy Dias — isolated v2 preview, not indexed.",
          back: "Back to v2 home",
        }
      : {
          title: "Sobre | Ivy DC v2 (preview)",
          description: "Sobre Ivy Dias — preview v2 isolado, sem indexação.",
          back: "Voltar à home v2",
        };

  /* One-stage journey: past → present, masked panels in the same space. */
  const timelineItems = useMemo(
    () => [...t.timeline.items].reverse(),
    [t.timeline.items],
  );
  const timelineTrackRef = useRef<HTMLDivElement>(null);
  const [activeTimelineIndex, setActiveTimelineIndex] = useState(0);
  const activeTimelineItem = timelineItems[activeTimelineIndex] ?? timelineItems[0];
  const activeTimelineKey = activeTimelineItem
    ? timelineItemKey(activeTimelineItem.company, activeTimelineItem.period)
    : "";

  useEffect(() => {
    const track = timelineTrackRef.current;
    if (!track || timelineItems.length === 0) return;

    const updateActiveFromScroll = () => {
      const rect = track.getBoundingClientRect();
      const trackTop = window.scrollY + rect.top;
      const usable = Math.max(track.offsetHeight - window.innerHeight, 1);
      const progress = (window.scrollY - trackTop) / usable;
      const index = Math.min(
        timelineItems.length - 1,
        Math.max(0, Math.round(progress * (timelineItems.length - 1))),
      );
      setActiveTimelineIndex((prev) => (prev === index ? prev : index));
    };

    updateActiveFromScroll();
    window.addEventListener("scroll", updateActiveFromScroll, { passive: true });
    window.addEventListener("resize", updateActiveFromScroll);
    return () => {
      window.removeEventListener("scroll", updateActiveFromScroll);
      window.removeEventListener("resize", updateActiveFromScroll);
    };
  }, [timelineItems]);

  const scrollToTimelineIndex = (index: number) => {
    const track = timelineTrackRef.current;
    if (!track || timelineItems.length <= 1) {
      setActiveTimelineIndex(index);
      return;
    }
    const rect = track.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const usable = Math.max(track.offsetHeight - window.innerHeight, 1);
    const targetY =
      trackTop + (index / (timelineItems.length - 1)) * usable;
    window.scrollTo({ top: targetY, behavior: "smooth" });
    setActiveTimelineIndex(index);
  };

  return (
    <div className="v2-root" style={{ background: stageColor, minHeight: "100svh" }}>
      <SeoHead
        title={copy.title}
        description={copy.description}
        path="/about"
        locale={locale}
      />
      <SiteHeader />
      <main
        style={{
          padding: "var(--v2-space-6) 0 var(--v2-space-5)",
          width: "100%",
          boxSizing: "border-box",
          overflowX: "clip",
        }}
      >
        <div
          style={{
            paddingInline: "var(--v2-gutter)",
            maxWidth: 1100,
            margin: "0 auto",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <p
            style={{
              margin: "0 0 var(--v2-space-4)",
              fontSize: 13,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              opacity: 0.65,
              fontFamily: "var(--v2-font-body)",
            }}
          >
            {t.nav.about}
          </p>

          <p className="v2-about-intro">
            <span>{t.about.introBefore}</span>{" "}
            <img
              className="v2-about-intro__sticker"
              src="/images/v2/hero/bobs.png?v=2"
              alt=""
              aria-hidden
              loading="eager"
              decoding="async"
            />{" "}
            <span>{t.about.introAfter}</span>{" "}
            <span className="v2-about-intro__muted">{t.about.introMuted}</span>{" "}
            <span>{t.about.introClose}</span>
          </p>

          <section
            aria-labelledby="v2-about-languages"
            style={{
              marginTop: "var(--v2-space-5)",
              paddingTop: "var(--v2-space-4)",
              borderTop: `1px solid color-mix(in srgb, ${ink} 14%, transparent)`,
            }}
          >
            <p
              id="v2-about-languages"
              style={{
                margin: "0 0 var(--v2-space-4)",
                fontSize: 12,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                opacity: 0.55,
                fontFamily: "var(--v2-font-body)",
                fontWeight: 500,
              }}
            >
              {t.about.languagesLabel}
            </p>

            <ul className="v2-about-languages">
              {t.about.languages.map((lang) => {
                const sticker = LANG_STICKERS[lang.id];
                return (
                  <li
                    key={lang.id}
                    className="v2-about-languages__card"
                    tabIndex={0}
                  >
                    <img
                      className="v2-about-languages__sticker"
                      src={sticker.src}
                      alt={sticker.alt}
                      loading="eager"
                      decoding="async"
                    />
                    <div className="v2-about-languages__copy">
                      <h3 className="v2-about-languages__name">{lang.name}</h3>
                      <p className="v2-about-languages__level">{lang.level}</p>
                      <ul className="v2-about-languages__bullets">
                        <li>{lang.body}</li>
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <p
            style={{
              margin: "50px 0 var(--v2-space-3)",
              fontSize: 12,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              opacity: 0.55,
              fontFamily: "var(--v2-font-body)",
              fontWeight: 500,
            }}
          >
            {t.about.brandsLabel}
          </p>
        </div>

        <BrandMarquee label={t.about.brandsLabel} />

        <section
          className="v2-about-timeline-section"
          aria-labelledby="v2-about-timeline"
        >
          <div
            ref={timelineTrackRef}
            className="v2-about-timeline-track"
            style={
              {
                "--v2-timeline-count": timelineItems.length,
              } as CSSProperties
            }
          >
            <div className="v2-about-timeline">
              <div className="v2-about-timeline-section__head">
                <p className="v2-about-timeline-section__eyebrow">{t.nav.timeline}</p>
                <h2 id="v2-about-timeline" className="v2-about-timeline-section__title">
                  {t.timeline.title}
                </h2>
              </div>

              <div className="v2-about-timeline__body">
                <nav className="v2-about-timeline__years" aria-label={t.nav.timeline}>
                  {timelineItems.map((item, index) => {
                    const key = timelineItemKey(item.company, item.period);
                    const active = key === activeTimelineKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        className={
                          active
                            ? "v2-about-timeline__year is-active"
                            : "v2-about-timeline__year"
                        }
                        aria-current={active ? "true" : undefined}
                        onClick={() => scrollToTimelineIndex(index)}
                      >
                        <h3 className="v2-about-timeline__year-label">{item.period}</h3>
                      </button>
                    );
                  })}
                </nav>

                <div className="v2-about-timeline__stage" aria-live="polite">
                  {timelineItems.map((item, index) => {
                    const key = timelineItemKey(item.company, item.period);
                    const active = index === activeTimelineIndex;
                    const panelColor =
                      TIMELINE_PANEL_COLORS[index % TIMELINE_PANEL_COLORS.length];
                    const media = timelineMediaFor(item.company);
                    return (
                      <article
                        key={key}
                        className={
                          active
                            ? "v2-about-timeline__panel is-active"
                            : "v2-about-timeline__panel"
                        }
                        style={
                          { "--v2-timeline-panel": panelColor } as CSSProperties
                        }
                        aria-hidden={active ? undefined : true}
                      >
                        <div className="v2-about-timeline__copy">
                          <h2 className="v2-about-timeline__company">{item.company}</h2>
                          <p className="v2-about-timeline__role">{item.role}</p>
                          <p className="v2-about-timeline__scope">{item.scope}</p>
                        </div>

                        <div className="v2-about-timeline__media">
                          {media ? (
                            <figure className="v2-about-timeline__figure">
                              <img
                                className="v2-about-timeline__photo"
                                src={media.src}
                                alt={media.alt}
                                loading="eager"
                                decoding="async"
                              />
                              {media.caption ? (
                                <figcaption className="v2-about-timeline__caption">
                                  {media.caption}
                                </figcaption>
                              ) : null}
                            </figure>
                          ) : (
                            <span className="v2-about-timeline__mono" aria-hidden>
                              {timelineMonogram(item.company)}
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div
          style={{
            paddingInline: "var(--v2-gutter)",
            maxWidth: 1100,
            margin: "0 auto",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <p style={{ marginTop: "var(--v2-space-5)" }}>
            <button
              type="button"
              onClick={() => void exitToHome()}
              disabled={busy}
              style={{
                border: "none",
                background: "transparent",
                padding: 0,
                font: "inherit",
                fontWeight: 600,
                color: "inherit",
                cursor: busy ? "wait" : "pointer",
                minHeight: 44,
              }}
            >
              ← {copy.back}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
