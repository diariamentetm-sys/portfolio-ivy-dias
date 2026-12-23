import { useId, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import {
  getLocaleFromPathname,
  localizePath,
  swapLocaleInPath,
} from "../../i18n/localeRouting";
import type { Locale } from "../../i18n/types";

type IvySiteHeaderProps = {
  aboutAnchors?: boolean;
};

/**
 * @description Shared internal header: wordmark, compact nav, locale, back to home.
 */
export function IvySiteHeader({ aboutAnchors = false }: IvySiteHeaderProps) {
  const { locale, setLocale, t } = useLocale();
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const localeInPath = getLocaleFromPathname(pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const otherLocale: Locale = locale === "pt" ? "en" : "pt";

  const switchLocale = () => {
    setLocale(otherLocale);
    const basePath = localeInPath
      ? swapLocaleInPath(pathname, otherLocale)
      : localizePath(otherLocale, pathname);
    navigate(`${basePath}${search}${hash}`, { replace: true });
  };

  const items = aboutAnchors
    ? [
        { href: "#sobre", label: t.nav.about },
        { href: "#trajetoria", label: t.nav.timeline },
        { href: "#frentes", label: locale === "en" ? "Practice" : "Atuação" },
        { href: "#formacao", label: t.about.educationLabel },
      ]
    : [
        { href: `/${locale}/about`, label: t.nav.about },
        { href: `/${locale}/entre-jornadas`, label: t.nav.blog },
        { href: `/${locale}/contact`, label: t.nav.contact },
      ];

  return (
    <header className="ivy-site-header">
      <Link className="ivy-site-header__word" to={`/${locale}`}>
        Ivy Dias
      </Link>
      <button
        type="button"
        className="ivy-site-header__menu"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen
          ? locale === "en"
            ? "Close"
            : "Fechar"
          : locale === "en"
            ? "Menu"
            : "Menu"}
      </button>
      <nav
        id={menuId}
        className={`ivy-site-header__nav${menuOpen ? " is-open" : ""}`}
        aria-label={locale === "en" ? "Primary" : "Principal"}
      >
        {items.map((item) =>
          item.href.startsWith("#") ? (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ) : (
            <Link key={item.href} to={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ),
        )}
        <button type="button" onClick={switchLocale}>
          {otherLocale.toUpperCase()}
        </button>
        {aboutAnchors ? (
          <Link to={`/${locale}/contact`}>
            {locale === "en" ? "Contact ↗" : "Contato ↗"}
          </Link>
        ) : null}
      </nav>
    </header>
  );
}

export function IvySiteFooter() {
  const { locale, t } = useLocale();
  return (
    <footer className="ivy-site-footer">
      <Link to={`/${locale}`}>{locale === "en" ? "Home" : "Início"}</Link>
      <Link to={`/${locale}/about`}>{t.nav.about}</Link>
      <Link to={`/${locale}/entre-jornadas`}>{t.nav.blog}</Link>
      <Link to={`/${locale}/testimonials`}>{t.nav.testimonials}</Link>
      <Link to={`/${locale}/contact`}>{t.nav.contact}</Link>
    </footer>
  );
}
