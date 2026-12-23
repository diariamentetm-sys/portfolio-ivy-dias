import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { HeroPlayground } from "../components/hero-playground/HeroPlayground";
import { BOARD_RAIL_SLOT_ID } from "../components/hero-playground/HeroPlayground";
import { playQueuedCaseReturn } from "../motion/caseReturn";
import { IvyGallery } from "./IvyGallery";
import "./ivy.css";

export default function IvyHomePage() {
  const { locale } = useLocale();
  const { hash } = useLocation();
  const boardRef = useRef<HTMLElement | null>(null);
  const otherLocale = locale === "pt" ? "en" : "pt";
  const [galleryOn, setGalleryOn] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("ivy-home-active");
    const caseReturn = playQueuedCaseReturn();
    return () => {
      document.documentElement.classList.remove("ivy-home-active");
      void caseReturn;
    };
  }, []);

  return (
    <div className={`ivy-home${galleryOn ? " is-gallery" : ""}`}>
      <SeoHead
        title={
          locale === "en"
            ? "Ivy DC | Customer Experience Specialist | UX & Service Design"
            : "Ivy DC | Customer Experience Specialist | UX & Service Design"
        }
        description={
          locale === "en"
            ? "Portfolio of Ivy Dias de Campos: 20+ years in CX, Service Design and User Research. Real cases with TSE, Claro, Federal Police, TrustHub and B2B fintechs."
            : "Portfólio de Ivy Dias de Campos: 20+ anos em CX, Service Design e User Research. Cases reais com TSE, Claro, Polícia Federal, TrustHub e fintechs B2B."
        }
        path="/"
        locale={locale}
      />
      <div className="ivy-home__rail">
        <section
          ref={boardRef}
          className="ivy-home__board v2-frame--hero"
          aria-label="ivy.dc"
        >
          <header className="ivy-home__header">
            <Link className="ivy-home__word" to={`/${locale}`} aria-label="Ivy Dias">
              Ivy Dias
            </Link>
            <nav className="ivy-home__nav" aria-label={locale === "en" ? "Main" : "Principal"}>
              <Link to={`/${locale}/about`}>{locale === "en" ? "About" : "Sobre"}</Link>
              <Link to={`/${locale}/entre-jornadas`}>Entre Jornadas</Link>
              <Link to={`/${locale}/contact`}>{locale === "en" ? "Contact" : "Contato"}</Link>
              <Link to={`/${otherLocale}${hash}`}>{otherLocale.toUpperCase()}</Link>
            </nav>
          </header>
          <h1 className="sr-only">ivy.dc</h1>
          <IvyGallery
            locale={locale === "en" ? "en" : "pt"}
            boardRef={boardRef}
            onGalleryChange={setGalleryOn}
          />
          <a
            className="ivy-home__down"
            href={`/${locale}#claro`}
            onClick={(event) => {
              event.preventDefault();
              const board = boardRef.current;
              const step = Math.max(Math.round((board?.clientHeight ?? window.innerHeight) * 0.94), 1);
              window.scrollTo({ top: step, behavior: "smooth" });
            }}
          >
            ↓ {locale === "en" ? "Projects" : "Projetos"}
          </a>
          <div className="ivy-home__playground">
            <HeroPlayground locale={locale === "en" ? "en" : "pt"} variant="ivy" />
          </div>
          <div id={BOARD_RAIL_SLOT_ID} className="ivy-home__rail-slot" />
        </section>
      </div>
      <footer className="ivy-home__footer">
        <Link to={`/${locale}`}>{locale === "en" ? "Home" : "Início"}</Link>
        <Link to={`/${locale}/about`}>{locale === "en" ? "About" : "Sobre"}</Link>
        <Link to={`/${locale}/entre-jornadas`}>Entre Jornadas</Link>
        <Link to={`/${locale}/testimonials`}>{locale === "en" ? "Testimonials" : "Depoimentos"}</Link>
        <Link to={`/${locale}/contact`}>{locale === "en" ? "Contact" : "Contato"}</Link>
      </footer>
    </div>
  );
}
