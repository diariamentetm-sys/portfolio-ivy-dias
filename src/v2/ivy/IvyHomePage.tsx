import { useEffect, useRef, useState } from "react";
import { IvySiteHeader } from "./IvySiteHeader";
import { Link } from "react-router-dom";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { HeroPlayground } from "../components/hero-playground/HeroPlayground";
import { BOARD_RAIL_SLOT_ID } from "../components/hero-playground/HeroPlayground";
import { playQueuedCaseReturn } from "../motion/caseReturn";
import { IvyGallery } from "./IvyGallery";
import "./ivy.css";

export default function IvyHomePage() {
  const { locale } = useLocale();
  const boardRef = useRef<HTMLElement | null>(null);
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
          <IvySiteHeader home />
          <h1 className="sr-only">ivy.dc</h1>
          <IvyGallery
            locale={locale === "en" ? "en" : "pt"}
            boardRef={boardRef}
            onGalleryChange={setGalleryOn}
          />
          <div className="ivy-home__playground">
            <HeroPlayground locale={locale === "en" ? "en" : "pt"} variant="ivy" suspended={galleryOn} />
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
