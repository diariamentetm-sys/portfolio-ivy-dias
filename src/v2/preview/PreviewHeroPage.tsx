import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { swapLocaleInPath } from "../../i18n/localeRouting";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import {
  BOARD_RAIL_SLOT_ID,
  HeroPlayground,
} from "../components/hero-playground/HeroPlayground";
import "../tokens/tokens.css";
import { layoutIvyDc } from "./glyphs";
import { PostitLettering } from "./PostitLettering";
import { PreviewCursors } from "./PreviewCursors";
import "./preview.css";

const COPY = {
  pt: {
    title: "Preview da nova hero | Ivy DC",
    heading: "Ivy Dias, ivy.dc",
    subtitle: "Service Design / Product Discovery / CX",
    about: "Sobre",
    projects: "Projetos",
    navLabel: "Navegação principal",
    contact: "Contato",
    testimonials: "Depoimentos",
    journal: "Entre Jornadas",
    projectsAccess: "Projetos",
    you: "você",
    me: "eu",
  },
  en: {
    title: "New hero preview | Ivy DC",
    heading: "Ivy Dias, ivy.dc",
    subtitle: "Service Design / Product Discovery / CX",
    about: "About",
    projects: "Projects",
    navLabel: "Primary navigation",
    contact: "Contact",
    testimonials: "Testimonials",
    journal: "Entre Jornadas",
    projectsAccess: "Projects",
    you: "you",
    me: "me",
  },
} as const;

const LETTERING = layoutIvyDc();
const BOARD = "#0012E5";

function useLetteringWidth() {
  const [width, setWidth] = useState(960);

  useEffect(() => {
    const update = () => {
      const viewport = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const compact = viewport < 860;
      const ratio = compact ? 0.96 : 0.72;
      const reservedTop = viewportHeight * (compact ? 0.18 : 0.24);
      const reservedBottom = viewportHeight * (compact ? 0.28 : 0.32);
      const availableHeight = Math.max(160, viewportHeight - reservedTop - reservedBottom);
      const widthFromHeight =
        (availableHeight / (LETTERING.height + 0.4)) * LETTERING.width;
      setWidth(Math.min(viewport * ratio, viewport - 28, widthFromHeight));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return width;
}

export function PreviewHeroPage() {
  const { locale } = useLocale();
  const lp = useLocalizedPath();
  const location = useLocation();
  const copy = COPY[locale];
  const width = useLetteringWidth();
  const otherLocale = locale === "pt" ? "en" : "pt";
  const swapped = useMemo(
    () => swapLocaleInPath(location.pathname, otherLocale),
    [location.pathname, otherLocale],
  );

  useEffect(() => {
    const previous = document.body.style.background;
    document.body.style.background = BOARD;
    return () => {
      document.body.style.background = previous;
    };
  }, []);

  return (
    <div className="preview-v2 v2-frame--hero">
      <SeoHead
        title={copy.title}
        description={copy.subtitle}
        path="/preview-v2"
        locale={locale}
        robots="noindex, nofollow"
      />

      <header className="preview-v2__header">
        <Link className="preview-v2__brand" to={lp("/preview-v2")}>
          Ivy Dias
        </Link>
        <nav className="preview-v2__nav" aria-label={copy.navLabel}>
          <Link to={lp("/about")}>{copy.about}</Link>
          <Link to={lp("/contact")}>{copy.contact}</Link>
          <Link className="preview-v2__lang" to={swapped}>
            <span aria-current={locale === "pt" ? "true" : undefined}>PT</span>
            {" / "}
            <span aria-current={locale === "en" ? "true" : undefined}>EN</span>
          </Link>
        </nav>
      </header>

      <main className="preview-v2__stage">
        <h1 className="preview-v2__sr">{copy.heading}</h1>
        <PostitLettering width={width} />
        <p className="preview-v2__subtitle v2-hero-roles">{copy.subtitle}</p>
      </main>

      <HeroPlayground locale={locale} variant="preview" />

      <Link className="preview-v2__projects" to={lp("/#work")}>
        <span aria-hidden="true">↓</span> {copy.projectsAccess}
      </Link>
      <nav className="preview-v2__sr" aria-label={copy.navLabel}>
        <Link to={lp("/#work")}>{copy.projects}</Link>
        <Link to={lp("/testimonials")}>{copy.testimonials}</Link>
        <Link to={lp("/entre-jornadas")}>{copy.journal}</Link>
      </nav>

      <div id={BOARD_RAIL_SLOT_ID} className="preview-v2__rail-slot" />
      <PreviewCursors youLabel={copy.you} meLabel={copy.me} />
    </div>
  );
}
