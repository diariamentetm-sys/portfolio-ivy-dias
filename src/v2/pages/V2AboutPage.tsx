import { useLayoutEffect, useRef, useState, useEffect, useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { BrandMarquee } from "../components/BrandMarquee";
import { AboutHighlighter } from "../ivy/AboutHighlighter";
import { AboutScrollObjects } from "../ivy/AboutScrollObjects";
import { IvySiteFooter, IvySiteHeader } from "../ivy/IvySiteHeader";
import { ensureHomeOriginReturn } from "../motion/homeOriginReturn";
import "../tokens/tokens.css";

const careerNotes: Record<string, [string, string]> = {
  "DC Creative": ["Eu até formatava formulário em PHP.", "I even styled forms in PHP."],
  "MJV Technology & Innovation": ["Três projetos. Um favorito, o Cashlog.", "Three projects. One favorite, Cashlog."],
  "Banco BV": ["Foi aqui que me apaixonei por Service Design.", "Where I fell for service design."],
  "Genial & Banco Pan": ["Do Cascágil ao go!PAN.", "From Wagile to go!PAN."],
  Stix: ["De 0 a 10, como foi coordenar CX?", "On a scale of 0 to 10, how was leading CX?"],
  "Claro Brasil": ["45 pessoas no workshop. Todo mundo me ouve?", "45 people in a workshop. Can everyone hear me?"],
  Vaibes: ["Aguardando a AIMA, abri um estúdio.", "While waiting for AIMA, I started a studio."],
};

function goToSection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
  section.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start",
  });
}

function NextSection({ id, label }: { id: string; label: string }) {
  return (
    <button className="ivy-section-next" type="button" aria-label={label}
      onClick={() => goToSection(id)}>
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3v17m-7-7 7 7 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
    </button>
  );
}

function Speaker({ styleId }: { styleId: number }) {
  const glasses = styleId === 0 || styleId === 1;
  return (
    <svg className="ivy-speaker" viewBox="0 0 360 140" aria-hidden="true">
      <path d="M5 141Q8 38 180 38Q346 38 355 141" fill="var(--skin)" stroke="#101010" strokeWidth="2"/>
      <g fill="#101010" stroke="#101010" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {styleId === 0 && <>
          <path d="M5 139Q-1 35 96 34Q146 3 216 27Q266 43 314 12Q325 42 289 53Q348 46 350 22Q367 76 331 82L355 139Q292 57 218 67Q124 90 72 64Q31 75 5 139Z"/>
          <path d="M80 48Q94 11 158 15M109 43Q128 6 202 20" fill="none"/>
        </>}
        {styleId === 1 && <>
          <path d="M2 142Q-9 22 161 33Q353 13 358 142L327 95Q289 84 272 59Q270 74 280 83Q211 77 176 52Q134 78 71 75L83 57Q45 89 32 111Z"/>
          <ellipse cx="176" cy="27" rx="33" ry="24"/>
          <path d="M112 9L236 36M120 43L225 6M165 29Q176 -11 203 30Q164 41 158 14" fill="none"/>
          <path d="M161 13Q190 3 194 24M159 30Q172 41 189 31" fill="none" stroke="#fafafa" strokeWidth="1.3"/>
        </>}
        {styleId === 2 && <>
          <path d="M5 137Q-16 103 14 84Q-1 38 58 45Q68 8 108 26Q144 -4 172 23Q208 -7 232 26Q282 9 296 48Q340 31 341 78Q375 90 355 137L324 96Q291 96 280 65Q263 85 233 62Q205 88 177 59Q137 86 119 60Q91 87 70 68Q60 97 36 94Z"/>
          <path d="M48 62q0 -12 15 -9M89 47q10 -16 23 0M180 44q6 -15 20 -6M272 53q12 -10 15 7" stroke="white" fill="none"/>
        </>}
        {styleId === 3 && <>
          <path d="M9 123Q26 23 171 23Q292 1 349 114L297 67Q181 79 90 56Z" fill="var(--ivy-blue)"/>
          <path d="M80 58Q222 34 351 64Q366 75 307 77Q193 63 80 58Z"/>
          <path d="M164 23Q103 20 81 53M163 24Q232 21 265 52" fill="none"/>
          <circle cx="163" cy="21" r="6"/>
        </>}
        <g fill="none" strokeWidth={glasses ? 2 : 1.1}>
          {glasses && <path d="M172 111Q180 104 188 111M98 106L50 90M262 106L310 90"/>}
          {[135,225].map(x => <g key={x} transform={`translate(${x} 111)`}>
            {styleId === 0 ? <rect x="-37" y="-25" width="74" height="51" rx="16"/> :
              <ellipse rx={glasses ? 37 : 29} ry="29"/>}
            <g className="ivy-blink">
              <ellipse cx={styleId === 2 ? 7 : -2} cy="0" rx="5" ry="7" fill="#101010"/>
              <circle cx={styleId === 2 ? 8 : -1} cy="-2" r="1.6" stroke="none" fill="white"/>
            </g>
            <path className="ivy-squint" d="M-13 2Q0 -7 13 2" strokeWidth="3"/>
          </g>)}
        </g>
      </g>
    </svg>
  );
}

function Testimonials() {
  const { t, locale } = useLocale();
  const { items, prevLabel, nextLabel, carouselLabel } = t.testimonials;
  const [index, setIndex] = useState(0);
  const start = useRef<[number, number] | null>(null);
  const step = (by: number) => setIndex(i => (i + by + items.length) % items.length);
  const person = items[index];
  if (!person) return null;
  return (
    <section className="ivy-voices" id="depoimentos" aria-label={carouselLabel}
      onKeyDown={e => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}>
      <div className="ivy-voices-title">
        <h2>{locale === "en" ? "testimonials" : "depoimentos"}</h2>
        <div className="ivy-voices-controls">
          <button type="button" aria-label={prevLabel} onClick={() => step(-1)}>←</button>
          <span>{index + 1} / {items.length}</span>
          <button type="button" aria-label={nextLabel} onClick={() => step(1)}>→</button>
        </div>
      </div>
      <div className="ivy-voices-stack" aria-live="polite" aria-atomic="true"
        onTouchStart={e => {
          const point = e.touches[0];
          start.current = e.touches.length === 1 ? [point.clientX, point.clientY] : null;
        }}
        onTouchEnd={e => {
          if (!start.current) return;
          const point = e.changedTouches[0];
          const dx = point.clientX - start.current[0];
          const dy = point.clientY - start.current[1];
          start.current = null;
          if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
        }}>
        <figure key={person.name} data-face={index}>
          <div className="ivy-face">
            <Speaker styleId={index} />
            <div className="ivy-mouth">
              {items.map((item, i) => <blockquote key={item.name} aria-hidden={i !== index}>{item.quote}</blockquote>)}
            </div>
          </div>
          <figcaption><strong>{person.name}</strong>{person.role}</figcaption>
        </figure>
      </div>
    </section>
  );
}

function Words({ text }: { text: string }) {
  return text.split(/(\s+)/).map((part, index) =>
    part.trim() ? (
      <span data-word="" key={`${part}-${index}`}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function splitAround(text: string, token: string) {
  const index = text.indexOf(token);
  if (index < 0) return null;
  return {
    before: text.slice(0, index),
    token,
    after: text.slice(index + token.length),
  };
}

function AboutIntro({
  locale,
  before,
  after,
  muted,
  close,
}: {
  locale: "pt" | "en";
  before: string;
  after: string;
  muted: string;
  close: string;
}) {
  const typeBreak = locale === "en" ? "advertising," : "publicidade,";
  const roleStart =
    locale === "en" ? "Service Design, Product Discovery" : "Service Designer, Product Discovery";
  const roleEnd = locale === "en" ? "Customer Experience." : "Customer Experience.";
  const vision = locale === "en" ? "systems thinking," : "visão sistêmica,";
  const marked =
    locale === "en"
      ? "making the experience work end to end."
      : "fazer a experiência funcionar de ponta a ponta.";

  const typeSplit = splitAround(after, typeBreak);
  const greeting = typeSplit && splitAround(typeSplit.before, "Ivy DC");
  const roleSplit = typeSplit ? splitAround(typeSplit.after, roleStart) : null;
  const roleTail = roleSplit ? splitAround(roleSplit.after, roleEnd) : null;
  const visionSplit = splitAround(close, vision);
  const markSplit = visionSplit ? splitAround(visionSplit.after, marked) : splitAround(close, marked);

  const role: ReactNode = roleSplit && roleTail ? (
    <em>
      <Words text={`${roleSplit.token}${roleTail.before}`} />
      <i className="ivy-about-icon ivy-about-icon--notes" aria-hidden="true" />
      <Words text={roleTail.token} />
    </em>
  ) : (
    <Words text={after} />
  );

  return (
    <p className="ivy-about-intro" data-locale={locale}>
      <span className="ivy-greeting"><Words text={before} /></span>{" "}
      {typeSplit && roleSplit && roleTail ? (
        <>
          {greeting ? (
            <>
              <span className="ivy-greeting"><Words text={greeting.before} /></span>
              <span className="ivy-greeting ivy-greeting--name"><Words text={greeting.token} /></span>
              <Words text={greeting.after + typeSplit.token} />
            </>
          ) : <Words text={typeSplit.before + typeSplit.token} />}
          <i className="ivy-about-icon ivy-about-icon--type" aria-hidden="true" />
          <Words text={roleSplit.before} />
          {role}
          <Words text={roleTail.after} />
        </>
      ) : (
        <Words text={after} />
      )}{" "}
      <Words text={muted} />{" "}
      {visionSplit && markSplit ? (
        <>
          <Words text={visionSplit.before} />
          <Words text={visionSplit.token} />
          <i className="ivy-binoculars" aria-hidden="true" />
          <Words text={markSplit.before} />
          <mark>
            <Words text={markSplit.token} />
          </mark>
          <Words text={markSplit.after} />
        </>
      ) : (
        <Words text={close} />
      )}
    </p>
  );
}

/**
 * @description v2 About — approved Sobre composition with full locale copy.
 */
export function V2AboutPage() {
  const { locale, t } = useLocale();

  useEffect(() => {
    ensureHomeOriginReturn();
  }, []);

  const copy =
    locale === "en"
      ? {
          title: "About | Ivy DC",
          description:
            "About Ivy Dias — CX, Service Design and product experience.",
        }
      : {
          title: "Sobre | Ivy DC",
          description:
            "Sobre Ivy Dias — CX, Service Design e experiência de produto.",
        };

  const timelineItems = useMemo(
    () => [...t.timeline.items].reverse(),
    [t.timeline.items],
  );
  const [selected, setSelected] = useState<number | null>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const experience = selected === null ? null : timelineItems[selected];
  const move = (delta: number) => setSelected(current =>
    current === null ? null : (current + delta + timelineItems.length) % timelineItems.length
  );

  const opened = selected !== null;
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!opened || !panel) return;
    panel.showModal();
    document.dispatchEvent(new Event("ivy-cursor-layer"));
    return () => {
      panel.close();
      document.dispatchEvent(new Event("ivy-cursor-layer"));
    };
  }, [opened]);
  useLayoutEffect(() => {
    if (panelRef.current) panelRef.current.scrollTop = 0;
  }, [selected]);

  const education = useMemo(
    () => [...t.about.education].reverse(),
    [t.about.education],
  );

  return (
    <div className="v2-root ivy-site ivy-about" id="topo">
      <SeoHead
        title={copy.title}
        description={copy.description}
        path="/about"
        locale={locale}
      />
      <IvySiteHeader />
      <AboutHighlighter key={locale} />
      <AboutScrollObjects />
      <main>
        <section className="ivy-about-hero" id="sobre">
          <div className="ivy-about-stage">
            <div className="ivy-about-copy">
              <h1>{t.nav.about}</h1>
              <AboutIntro
                locale={locale}
                before={t.about.introBefore}
                after={t.about.introAfter}
                muted={t.about.introMuted}
                close={t.about.introClose}
              />
              <div className="ivy-about-pen" aria-hidden="true" />
            </div>
            <div className="ivy-about-meta">
              <span>Porto / Portugal</span>
              <button type="button" className="ivy-scroll-next"
                aria-label={locale === "en" ? "Continue reading" : "Continuar a leitura"}
                onClick={event => {
                  const hero = event.currentTarget.closest("#sobre");
                  if (hero?.classList.contains("is-ready") && !hero.classList.contains("intro-complete")) {
                    window.scrollBy({ top: window.innerHeight * .42, behavior: "smooth" });
                  } else {
                    goToSection("trajetoria");
                  }
                }}>
                <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3v17m-7-7 7 7 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="ivy-scroll-tip">{locale === "en" ? "Scroll to discover" : "Role para descobrir"}</span>
              </button>
            </div>
          </div>
        </section>

        <section className="ivy-about-path" id="trajetoria">
          <div className="ivy-career" role="group" aria-label={t.nav.timeline}>
            <div className="ivy-career-heading">
              <h2>{t.nav.timeline}</h2>
              <p>{locale === "en" ? "Pick a note" : "Escolha um post-it"}</p>
              <svg viewBox="0 0 98 44" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 5C11 37 52 46 90 12M69 14L93 9L86 32" />
              </svg>
            </div>
            {timelineItems.map((item, index) => (
              <button
                key={item.period}
                type="button"
                id={`etapa${index}`}
                className="ivy-career-note"
                aria-haspopup="dialog"
                aria-controls="career-detail"
                onClick={(event) => {
                  event.currentTarget.focus({ preventScroll: true });
                  setSelected(index);
                }}
              >
                <span>
                  <small>{String(index + 1).padStart(2, "0")} / {item.period}</small>
                  <strong>{careerNotes[item.company]?.[locale === "en" ? 1 : 0] ?? item.role}</strong>
                  <b>{item.company.startsWith("MJV") ? "MJV" : item.company}</b>
                </span>
              </button>
            ))}
          </div>
          <dialog
            ref={panelRef}
            id="career-detail"
            className="ivy-career-panel"
            aria-labelledby="career-title"
            onCancel={event => { event.preventDefault(); setSelected(null); }}
            onClick={event => { if (event.target === event.currentTarget) setSelected(null); }}
            onKeyDown={event => {
              if (event.altKey || event.ctrlKey || event.metaKey) return;
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                move(event.key === "ArrowRight" ? 1 : -1);
              }
            }}
          >
            {experience && selected !== null && (
              <div className="ivy-career-body">
                <div className="ivy-career-bar">
                  <small>{String(selected + 1).padStart(2, "0")} / {experience.period}</small>
                  <button type="button" onClick={() => setSelected(null)}
                    aria-label={locale === "en" ? "Close" : "Fechar"}>×</button>
                </div>
                <div aria-live="polite" aria-atomic="true">
                  <h3 id="career-title">{experience.company}</h3>
                  <strong>{experience.role}</strong>
                  <p>{experience.scope}</p>
                </div>
                <nav aria-label={locale === "en" ? "Career history" : "Trajetória"}>
                  <button type="button" onClick={() => move(-1)}>← {locale === "en" ? "Previous" : "Anterior"}</button>
                  <small>{selected + 1} / {timelineItems.length}</small>
                  <button type="button" onClick={() => move(1)}>{locale === "en" ? "Next" : "Próxima"} →</button>
                </nav>
              </div>
            )}
          </dialog>
          <NextSection id="frentes" label={locale === "en" ? "Expertise" : "Áreas de atuação"} />
        </section>

        <section className="ivy-about-fronts" id="frentes">
          <div>
            <h2>{locale === "en" ? "Bottom line," : "Resumo da ópera,"}</h2>
            <p>
              {locale === "en"
                ? "I can be really good on these fronts"
                : "posso ser muito boa atuando nessas frentes"}
            </p>
          </div>
          <div>
            {t.specialties.items.map((item, index) => (
              <details key={item.num} open={index === 0}>
                <summary>
                  <small>{item.num}</small> {item.title}
                </summary>
                <p>{item.desc}</p>
              </details>
            ))}
          </div>
          <NextSection id="formacao" label={locale === "en" ? "Education" : "Formação"} />
        </section>

        <section className="ivy-about-study" id="formacao">
          <h2>{t.about.educationLabel}</h2>
          <div className="ivy-about-cards ivy-about-cards--study">
            {education.map((item) => (
              <article className="ivy-about-card" key={item.school}>
                <small>{item.period}</small>
                <div>
                  <h3>{item.school}</h3>
                  <p>{item.degree}</p>
                </div>
              </article>
            ))}
          </div>
          <NextSection id="idiomas" label={locale === "en" ? "Languages" : "Idiomas"} />
          <h2 id="idiomas">{t.about.languagesLabel}</h2>
          <div className="ivy-about-cards ivy-about-cards--lang">
            {t.about.languages.map((lang) => (
              <article className="ivy-about-card" key={lang.id}>
                <small>{lang.level}</small>
                <div>
                  <h3>{lang.name}</h3>
                  <p>{lang.body}</p>
                </div>
              </article>
            ))}
          </div>
          <NextSection id="marcas" label={locale === "en" ? "Brands" : "Marcas"} />
          <h2 id="marcas">{t.about.brandsLabel}</h2>
          <BrandMarquee label={t.about.brandsLabel} />
          <NextSection id="depoimentos" label={locale === "en" ? "Testimonials" : "Depoimentos"} />
          <Testimonials />
          <NextSection id="rodape" label={locale === "en" ? "Contact" : "Contato"} />
        </section>
      </main>
      <IvySiteFooter contactLead />
      <p className="ivy-about-home">
        <Link to={`/${locale}`}>
          {locale === "en" ? "← Back to home" : "← Voltar à home"}
        </Link>
      </p>
    </div>
  );
}
