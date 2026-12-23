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
import { AboutHighlighter } from "../ivy/AboutHighlighter";
import { AboutScrollObjects } from "../ivy/AboutScrollObjects";
import { IvySiteFooter, IvySiteHeader } from "../ivy/IvySiteHeader";
import { useCircleExit } from "../hooks/useCircleExit";
import { useNavStageColor } from "../hooks/useNavStageColor";
import { ensureHomeOriginReturn } from "../motion/homeOriginReturn";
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

const TIMELINE_STICKERS: Record<string, { src: string; alt: string }> = {
  "DC Creative": {
    src: "/images/v2/timeline/dc-creative.png",
    alt: "Figurinha: Ivy criança com paleta e pincel",
  },
  "MJV Technology & Innovation": {
    src: "/images/v2/timeline/mjv.png",
    alt: "Figurinha: equipe MJV",
  },
  "Banco BV": {
    src: "/images/v2/timeline/feirao-bv.png",
    alt: "Figurinha: Ivy no Feirão BV com carro coberto de post-its",
  },
  "Genial & Banco Pan": {
    src: "/images/v2/timeline/banco-pan.png",
    alt: "Figurinha: go!PAN — conversível azul",
  },
  "Banco Pan": {
    src: "/images/v2/timeline/banco-pan.png",
    alt: "Figurinha: go!PAN — conversível azul",
  },
  "Claro Brasil": {
    src: "/images/v2/timeline/claro.png",
    alt: "Figurinha: Claro Talk Show",
  },
  Stix: {
    src: "/images/v2/timeline/stix.png?v=3",
    alt: "Figurinha: Ivy na Stix — workshop com quadro de soluções e post-its",
  },
  Vaibes: {
    src: "/images/v2/timeline/vaibes-sticker.png",
    alt: "Figurinha: Ivy com senha A287 na espera",
  },
};

function timelineStickerFor(company: string) {
  return (
    TIMELINE_STICKERS[company] ??
    Object.entries(TIMELINE_STICKERS).find(
      ([name]) =>
        company.toLowerCase().includes(name.toLowerCase()) ||
        name.toLowerCase().includes(company.toLowerCase()),
    )?.[1]
  );
}

function timelineItemKey(company: string, period: string) {
  return `${company}-${period}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

/**
 * @description v2 About — bio, formação, línguas, marcas, trajetória + frentes.
 */
export function V2AboutPage() {
  const { locale, t } = useLocale();
  const stageColor = useNavStageColor(v2Theme.colors.board);
  const { exitToHome, busy } = useCircleExit(stageColor);
  const ink = v2Theme.colors.ink;

  useEffect(() => {
    ensureHomeOriginReturn();
  }, []);

  const copy =
    locale === "en"
      ? {
          title: "About | Ivy DC",
          description:
            "About Ivy Dias — CX, Service Design and product experience.",
          back: "Back to home",
        }
      : {
          title: "Sobre | Ivy DC",
          description:
            "Sobre Ivy Dias — CX, Service Design e experiência de produto.",
          back: "Voltar à home",
        };

  /* One-stage journey: past → present, masked panels in the same space. */
  const timelineItems = useMemo(
    () => [...t.timeline.items].reverse(),
    [t.timeline.items],
  );
  const timelineTrackRef = useRef<HTMLDivElement>(null);
  const [activeTimelineIndex, setActiveTimelineIndex] = useState(0);
  const activeTimelineItem =
    timelineItems[activeTimelineIndex] ?? timelineItems[0];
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

  const sectionGapStyle = {
    marginTop: "calc(var(--v2-space-5) + var(--v2-about-section-gap))",
    paddingTop: "var(--v2-space-4)",
    borderTop: `1px solid color-mix(in srgb, ${ink} 14%, transparent)`,
  } as const;

  return (
    <div className="v2-root ivy-site v2-board-surface" style={{ minHeight: "100svh", background: "#fff" }}>
      <SeoHead
        title={copy.title}
        description={copy.description}
        path="/about"
        locale={locale}
      />
      <IvySiteHeader aboutAnchors />
      <AboutHighlighter />
      <AboutScrollObjects />
      <main
        style={{
          padding: "var(--v2-space-6) 0 var(--v2-space-5)",
          width: "100%",
          boxSizing: "border-box",
          overflowX: "clip",
        }}
      >
        <div
          id="sobre"
          style={{
            paddingInline: "var(--v2-gutter)",
            maxWidth: 1100,
            margin: "0 auto",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <h1>{t.nav.about}</h1>

          <p className="v2-about-intro">
            <span>{t.about.introBefore}</span>{" "}
            <span className="ivy-about-icon ivy-about-icon--type" aria-hidden="true" />{" "}
            <span>{t.about.introAfter}</span>{" "}
            <span className="ivy-about-icon ivy-about-icon--notes" aria-hidden="true" />{" "}
            <span className="v2-about-intro__muted">{t.about.introMuted}</span>{" "}
            <span>
              {t.about.introClose.includes("visão sistêmica") ? (
                <>
                  {t.about.introClose.split("visão sistêmica")[0]}
                  visão sistêmica
                  <span className="ivy-binoculars" aria-hidden="true" />
                  {t.about.introClose.split("visão sistêmica")[1]?.split("fazer a experiência")[0]}
                  <mark className="ivy-mark">
                    fazer a experiência
                    {t.about.introClose.split("fazer a experiência")[1]}
                  </mark>
                </>
              ) : t.about.introClose.includes("systems thinking") ? (
                <>
                  {t.about.introClose.split("systems thinking")[0]}
                  systems thinking
                  <span className="ivy-binoculars" aria-hidden="true" />
                  {t.about.introClose.split("systems thinking")[1]?.split("making the experience")[0]}
                  <mark className="ivy-mark">
                    making the experience
                    {t.about.introClose.split("making the experience")[1]}
                  </mark>
                </>
              ) : (
                <mark className="ivy-mark">{t.about.introClose}</mark>
              )}
            </span>
          </p>
          <p className="ivy-about-meta">
            <span>Porto / Portugal</span>
            <a href="#trajetoria">{locale === "en" ? "My path ↓" : "Minha trajetória ↓"}</a>
          </p>

          <section
            id="formacao"
            className="v2-about-education"
            aria-labelledby="v2-about-education"
            style={sectionGapStyle}
          >
            <p id="v2-about-education" className="v2-about-education__label">
              {t.about.educationLabel}
            </p>
            <ul className="v2-about-education__list">
              {t.about.education.map((item) => (
                <li key={item.school} className="v2-about-education__card">
                  <h3 className="v2-about-education__school">{item.school}</h3>
                  <p className="v2-about-education__degree">{item.degree}</p>
                  <p className="v2-about-education__period">{item.period}</p>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="v2-about-languages"
            style={sectionGapStyle}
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
              margin: "calc(50px + var(--v2-about-section-gap)) 0 var(--v2-space-3)",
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
          id="trajetoria"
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
                <p className="v2-about-timeline-section__eyebrow">
                  {t.nav.timeline}
                </p>
                <h2
                  id="v2-about-timeline"
                  className="v2-about-timeline-section__title"
                >
                  {t.timeline.title}
                </h2>
              </div>

              <div className="v2-about-timeline__body">
                <nav
                  className="v2-about-timeline__years"
                  aria-label={t.nav.timeline}
                >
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
                        <h3 className="v2-about-timeline__year-label">
                          {item.period}
                        </h3>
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
                    const sticker = timelineStickerFor(item.company);
                    return (
                      <article
                        key={key}
                        className={
                          active
                            ? "v2-about-timeline__panel is-active"
                            : "v2-about-timeline__panel"
                        }
                        style={
                          {
                            "--v2-timeline-panel": panelColor,
                          } as CSSProperties
                        }
                        aria-hidden={active ? undefined : true}
                        tabIndex={active ? 0 : undefined}
                      >
                        <div className="v2-about-timeline__copy">
                          {sticker ? (
                            <img
                              className="v2-about-timeline__sticker"
                              src={sticker.src}
                              alt={sticker.alt}
                              loading="lazy"
                              decoding="async"
                            />
                          ) : null}
                          <h2 className="v2-about-timeline__company">
                            {item.company}
                          </h2>
                          <p className="v2-about-timeline__role">{item.role}</p>
                          <p className="v2-about-timeline__scope">
                            {item.scope}
                          </p>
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
          <section
            id="frentes"
            className="v2-about-fronts-section"
            aria-labelledby="v2-about-fronts"
            style={sectionGapStyle}
          >
            <h2 id="v2-about-fronts" className="v2-about-fronts-section__title">
              {t.about.frontsTitle}
            </h2>
            <ul className="v2-about-fronts">
              {t.specialties.items.map((item) => (
                <li key={item.num} className="v2-about-fronts__card">
                  <p className="v2-about-fronts__num">{item.num}</p>
                  <h3 className="v2-about-fronts__title">{item.title}</h3>
                  <p className="v2-about-fronts__desc">{item.desc}</p>
                </li>
              ))}
            </ul>
          </section>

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
      <IvySiteFooter />
    </div>
  );
}
