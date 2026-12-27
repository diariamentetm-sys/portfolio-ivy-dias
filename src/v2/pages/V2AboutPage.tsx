import { useEffect, useMemo, type ReactNode } from "react";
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
              <a href="#trajetoria">
                {locale === "en" ? "My path ↓" : "Minha trajetória ↓"}
              </a>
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
                aria-controls={`career-${index}`}
                onClick={(event) => {
                  const panel = document.getElementById(`career-${index}`);
                  if (panel instanceof HTMLDialogElement) {
                    event.currentTarget.focus({ preventScroll: true });
                    panel.showModal();
                    panel.scrollTop = 0;
                  }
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
          {timelineItems.map((item, index) => (
            <dialog
              key={item.period}
              id={`career-${index}`}
              className="ivy-career-panel"
              aria-labelledby={`career-title-${index}`}
              onClick={(event) => {
                if (event.target === event.currentTarget) event.currentTarget.close();
              }}
            >
              <div>
                <form method="dialog">
                  <small>{String(index + 1).padStart(2, "0")} / {item.period}</small>
                  <button type="submit" aria-label={locale === "en" ? "Close" : "Fechar"}>×</button>
                </form>
                <h3 id={`career-title-${index}`}>{item.company}</h3>
                <strong>{item.role}</strong>
                <p>{item.scope}</p>
              </div>
            </dialog>
          ))}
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
          <h2>{t.about.languagesLabel}</h2>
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
          <h2>{t.about.brandsLabel}</h2>
          <BrandMarquee label={t.about.brandsLabel} />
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
