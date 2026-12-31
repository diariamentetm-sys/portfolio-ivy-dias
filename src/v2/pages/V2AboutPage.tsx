import { useLayoutEffect, useRef, useState, useEffect, useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { useApprovedTestimonials, loadApprovedTestimonials } from "../data/approvedTestimonialsStore";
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

function replayDots(bubble: HTMLButtonElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const dots = bubble.querySelector<HTMLElement>(".ivy-dots");
  if (!dots) return;
  dots.style.setProperty("--beat", "0s");
  const points = dots.querySelectorAll("i");
  points.forEach(point => { point.style.animationName = "none"; });
  // Flush once per bubble so even rapid re-entry restarts the same CSS sequence.
  void dots.offsetWidth;
  points.forEach(point => { point.style.removeProperty("animation-name"); });
}

function inflateVoice(button: HTMLElement, active: boolean) {
  const stack = button.parentElement;
  if (!stack || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!active && !button.hasAttribute("data-inflated")) return;
  const center = (node: HTMLElement) => [
    node.offsetLeft + node.offsetWidth / 2,
    node.offsetTop + node.offsetHeight / 2,
  ];
  const [x, y] = center(button);
  stack.querySelectorAll<HTMLElement>(".ivy-bubble, .ivy-voice-mark").forEach(peer => {
    peer.toggleAttribute("data-inflated", active && peer === button);
    const [px, py] = center(peer);
    const dx = (px - x) / Math.max(button.offsetWidth, peer.offsetWidth);
    const dy = (py - y) / Math.max(button.offsetHeight, peer.offsetHeight);
    const distance = Math.hypot(dx, dy);
    const pressure = active && distance ? Math.max(0, Math.min(1, (1.65 - distance) * 1.55)) : 0;
    peer.style.setProperty("--push-x", dx * pressure * 9 + "%");
    peer.style.setProperty("--push-y", dy * pressure * 10 + "%");
    peer.style.setProperty("--press", String(1 - pressure * .075));
    peer.style.setProperty("--shift", x < button.offsetWidth * .8 ? "9%" :
      stack.clientWidth - x < button.offsetWidth * .8 ? "-9%" : "0%");
  });
}

function Testimonials() {
  const mural = useRef<HTMLDivElement>(null);
  const approved = useApprovedTestimonials();
  useLayoutEffect(() => {
    const stack = mural.current;
    if (!stack) return;
    const place = () => {
      const first = stack.querySelector<HTMLElement>("button:first-of-type");
      const last = stack.querySelector<HTMLElement>("button:last-of-type");
      if (!first || !last) return;
      stack.querySelectorAll<HTMLElement>(".ivy-voice-mark").forEach((mark, i) => {
        const anchor = i ? last : first;
        const x = anchor.offsetLeft + anchor.offsetWidth * (i ? .94 : .06);
        const y = anchor.offsetTop + anchor.offsetHeight * (i ? .96 : .04);
        const half = mark.offsetWidth / 2;
        mark.style.left = Math.max(0, Math.min(stack.clientWidth - 2 * half, x - half)) + "px";
        mark.style.top = y - half + "px";
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(stack);
    return () => observer.disconnect();
  }, [approved.length]);

  const { t, locale } = useLocale();
  const en = locale === "en";
  const items = useMemo(() => {
    const originals = t.testimonials.items.map((row, i) => ({ ...row, id: "original-" + i }));
    const seen = new Set<string>();
    return [...originals, ...approved].filter(row => {
      const key = (row.name.trim() + "|" + row.quote.trim()).replace(/\s+/g, " ").toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [approved, t.testimonials.items]);
  const [selected, select] = useState<string | null>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const index = items.findIndex(row => row.id === selected);
  const current = items[index];
  const move = (step: number) => select(items[(index + step + items.length) % items.length]!.id);
  const opened = Boolean(current);

  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) void loadApprovedTestimonials().catch(() => undefined);
    };
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  useLayoutEffect(() => {
    const dialog = panel.current;
    if (!opened || !dialog) return;
    dialog.showModal();
    document.dispatchEvent(new Event("ivy-cursor-layer"));
    return () => {
      dialog.close();
      document.dispatchEvent(new Event("ivy-cursor-layer"));
    };
  }, [opened]);
  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [selected]);

  return (
    <section className="ivy-voices" id="depoimentos" aria-labelledby="ivy-voices-heading">
      <div className="ivy-voices-title">
        <h2 id="ivy-voices-heading">{en ? "testimonials" : "depoimentos"}</h2>
        <p>{en ? "Pick a bubble to read a message." : "Toque em um balão para ler."}</p>
      </div>
      <div ref={mural} className="ivy-voices-stack">
        {items.map((item, i) => (
          <button key={item.id} type="button" className="ivy-bubble" aria-haspopup="dialog"
            onPointerEnter={event => {
              if (event.pointerType === "mouse") {
                replayDots(event.currentTarget);
                inflateVoice(event.currentTarget, true);
              }
            }}
            onFocus={event => {
              if (event.currentTarget.matches(":focus-visible")) {
                replayDots(event.currentTarget);
                inflateVoice(event.currentTarget, true);
              }
            }}
            onPointerLeave={event => inflateVoice(event.currentTarget, false)}
            onBlur={event => inflateVoice(event.currentTarget, false)}
            aria-label={(en ? "Read testimonial by " : "Ler depoimento de ") + item.name}
            style={{ animationDelay: `${Math.min(i, 6) * 65}ms, -${(i * 1931) % 6700}ms` }}
            onClick={() => select(item.id)}>
            <span className="ivy-bubble-ink">
              <span className="ivy-dots" aria-hidden="true"><i/><i/><i/></span>
              <span className="ivy-bubble-name">{item.name.trim().split(/\s+/)[0]}</span>
            </span>
          </button>
        ))}
        {["&", "…"].map(symbol => (
          <span key={symbol} aria-hidden="true" className="ivy-voice-mark"
            onPointerEnter={event => {
              if (event.pointerType === "mouse") inflateVoice(event.currentTarget, true);
            }}
            onPointerLeave={event => inflateVoice(event.currentTarget, false)}>
            <span className="ivy-bubble-ink">{symbol}</span>
          </span>
        ))}
      </div>
      <dialog ref={panel} className="ivy-career-panel ivy-voice-panel" aria-labelledby="ivy-author"
        onCancel={e => { e.preventDefault(); select(null); }}
        onClick={e => { if (e.target === e.currentTarget) select(null); }}
        onKeyDown={e => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}>
        {current && <div className="ivy-career-body">
          <div className="ivy-career-bar">
            <small>{index + 1} / {items.length}</small>
            <button type="button" aria-label={en ? "Close" : "Fechar"} onClick={() => select(null)}>×</button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h3 id="ivy-author">{current.name}</h3>
            {current.role && <strong>{current.role}</strong>}
            <p>{current.quote}</p>
          </div>
          <nav aria-label={t.testimonials.carouselLabel}>
            <button type="button" onClick={() => move(-1)}>← {en ? "Previous" : "Anterior"}</button>
            <button type="button" onClick={() => move(1)}>{en ? "Next" : "Próximo"} →</button>
          </nav>
        </div>}
      </dialog>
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
                aria-label={locale === "en" ? "Scroll to discover" : "Role para descobrir"}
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
          <div className="ivy-about-cards ivy-about-cards--study" tabIndex={0} role="group" aria-label={locale === "en" ? "Education" : "Formação"}>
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
          <div className="ivy-about-cards ivy-about-cards--lang" tabIndex={0} role="group" aria-label={locale === "en" ? "Languages" : "Idiomas"}>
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
      <nav className="ivy-about-home" aria-label={locale === "en" ? "Home" : "Início"}>
        <Link to={`/${locale}`}>
          {locale === "en" ? "← Back to home" : "← Voltar à home"}
        </Link>
      </nav>
    </div>
  );
}
