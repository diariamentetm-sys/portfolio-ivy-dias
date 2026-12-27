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

function Testimonials() {
  const { t, locale } = useLocale();
  const origin = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const node = origin.current;
    if (!node || !window.IntersectionObserver) {
      setOpen(true);
      return;
    }
    const align = () => {
      node.parentElement?.querySelectorAll("figure").forEach(card => {
        card.style.setProperty("--dx", (node.offsetLeft - card.offsetLeft - card.offsetWidth / 2) + "px");
        card.style.setProperty("--dy", (node.offsetTop - card.offsetTop - card.offsetHeight / 2) + "px");
      });
    };
    align();
    const resize = window.ResizeObserver ? new ResizeObserver(align) : null;
    if (node.parentElement) resize?.observe(node.parentElement);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      // Preserve the open conversation above the viewport on the return trip.
      setOpen(entry.isIntersecting || entry.boundingClientRect.top < 0);
    }, { rootMargin: "0px 0px -48px 0px" });
    observer.observe(node);
    return () => { observer.disconnect(); resize?.disconnect(); };
  }, []);
  return (
    <section className="ivy-voices" id="depoimentos" aria-labelledby="ivy-voices-heading">
      <div className="ivy-voices-title">
        <h2 id="ivy-voices-heading">{locale === "en" ? "testimonials" : "depoimentos"}</h2>
      </div>
      <div className="ivy-voices-stack" data-open={open}>
        <div className="ivy-ball-origin" ref={origin} aria-hidden="true">
          <svg viewBox="0 0 100 100" className="ivy-paper-ball">
            <defs>
              <radialGradient id="ivy-fold" cx=".28" cy=".2" r=".83">
                <stop stopColor="#fff"/><stop offset=".55" stopColor="#dbd6ff"/>
                <stop offset="1" stopColor="#7368b5"/>
              </radialGradient>
            </defs>
            <path fill="url(#ivy-fold)" d="M7 39 15 21 29 16 35 8 57 5 66 11 80 13 92 32 90 44 97 55 89 73 79 78 71 90 48 96 37 90 25 89 10 72 12 61 4 52Z"/>
            <path fill="#fff" opacity=".8" d="M7 39 29 16 21 36 40 42 13 55ZM35 8 57 5 43 29 21 36ZM40 42 61 33 55 52 34 66ZM66 11 80 13 78 39 72 23ZM55 52 74 61 64 72 41 80Z"/>
            <path fill="#5749a0" opacity=".48" d="M15 21 21 36 29 16ZM21 36 43 29 40 42ZM40 42 34 66 27 52ZM57 5 61 33 43 29ZM61 33 78 39 55 52ZM74 61 90 44 79 78ZM25 89 34 66 41 80ZM41 80 64 72 48 96ZM7 39 13 55 4 52Z"/>
            <path fill="#332374" opacity=".33" d="M10 72 34 66 25 89ZM48 96 71 90 79 78 64 72ZM78 39 92 32 90 44 74 61ZM13 55 27 52 34 66Z"/>
          </svg>
        </div>
        {t.testimonials.items.map(item => (
          <figure key={item.name}>
            <blockquote>{item.quote}</blockquote>
            <figcaption><strong>{item.name}</strong>{item.role}</figcaption>
          </figure>
        ))}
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
