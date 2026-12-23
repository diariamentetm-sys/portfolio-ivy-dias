import {
  useCallback,
  useEffect,
  useId,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import {
  getLocaleFromPathname,
  localizePath,
  swapLocaleInPath,
} from "../../i18n/localeRouting";
import type { Locale } from "../../i18n/types";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import {
  isBoardHandoffColor,
  isBoardNavKey,
  NAV_POSTIT_COLOR,
  type NavZoomKey,
} from "../motion/navPostitZoom";
import { releaseNavVeil } from "../motion/navVeil";
import { openTestimonials } from "../motion/openTestimonials";
import { queueHomeCollapse } from "../motion/homeCollapse";
import {
  ensureHomeOriginReturn,
  jumpScrollInstant,
  rememberHomeOrigin,
} from "../motion/homeOriginReturn";
import { samePath } from "../motion/samePath";
import { v2Theme } from "../tokens/theme";
import { CircleReveal } from "./CircleReveal";

function isOfficialHomePath(pathname: string): boolean {
  return /^\/(pt|en)\/?$/.test(pathname);
}

/** Stage color of the current internal page — used to collapse back to the hero. */
function stageColorFromPath(pathname: string): string | null {
  /* About / contact / journal share the dotted board — collapse with board gray. */
  if (/\/about\/?$/.test(pathname)) return v2Theme.colors.board;
  if (/\/testimonials\/?$/.test(pathname)) return NAV_POSTIT_COLOR.testimonials;
  if (/\/contact\/?$/.test(pathname)) return v2Theme.colors.board;
  if (/\/entre-jornadas(\/|$)/.test(pathname)) return v2Theme.colors.board;
  if (pathname.includes("/cases/")) return null;
  return null;
}

type SiteHeaderProps = {
  brandHref?: string;
};

const linkStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  fontSize: "clamp(12px, 2.4vw, 14px)",
  fontWeight: 500,
  minHeight: 44,
  whiteSpace: "nowrap",
};

type ZoomState = {
  color: string;
  to: string;
  origin: { x: number; y: number };
};

type NavItem = {
  key: NavZoomKey;
  href: string;
  label: string;
};

/**
 * @description Header: hamburger drawer + centered logo + lang switch (all breakpoints).
 * Most nav items use a circle wipe; Depoimentos opens Post-it Focus on the hero.
 */
export function SiteHeader({ brandHref = "/" }: SiteHeaderProps) {
  const { locale, setLocale, t } = useLocale();
  const lp = useLocalizedPath();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const localeInPath = getLocaleFromPathname(pathname);
  const [zoom, setZoom] = useState<ZoomState | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  const switchLocale = (next: Locale) => {
    setLocale(next);
    const basePath = localeInPath
      ? swapLocaleInPath(pathname, next)
      : localizePath(next, pathname);
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const scrollY = typeof window !== "undefined" ? window.scrollY : 0;
    navigate(`${basePath}${search}${hash}`, { replace: true });
    window.requestAnimationFrame(() => {
      window.scrollTo(0, scrollY);
    });
  };

  const leftItems: NavItem[] = [
    { key: "about", href: "/about", label: t.nav.about },
    {
      key: "testimonials",
      href: "/testimonials",
      label: t.nav.testimonials,
    },
  ];

  const rightItems: NavItem[] = [
    { key: "journal", href: "/entre-jornadas", label: t.nav.blog },
    { key: "contact", href: "/contact", label: t.nav.contact },
  ];

  const allItems = [...leftItems, ...rightItems];

  const clearZoom = useCallback(() => setZoom(null), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, closeMenu]);

  const onBrandClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    closeMenu();
    if (zoom) {
      event.preventDefault();
      return;
    }

    const to = lp(brandHref);
    if (samePath(pathname, to)) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    const origin = { x: event.clientX, y: event.clientY };
    const stageColor =
      stageColorFromPath(pathname) ?? v2Theme.colors.yellow;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || isBoardHandoffColor(stageColor)) {
      releaseNavVeil(0);
      if (/\/(about|contact)\/?$/.test(pathname)) {
        ensureHomeOriginReturn();
        jumpScrollInstant(0);
      }
      navigate(to);
      return;
    }

    /* Recolhe a cor da página atual no logo (inverso do open). */
    queueHomeCollapse(stageColor, origin);
    navigate(to);
  };

  const onNavClick = (
    event: MouseEvent<HTMLAnchorElement>,
    key: NavZoomKey,
    href: string,
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    closeMenu();
    if (zoom) {
      event.preventDefault();
      return;
    }

    /* Depoimentos: same Post-it Focus as the hero mural — never a separate page. */
    if (key === "testimonials") {
      event.preventDefault();
      openTestimonials(0, {
        isHome: isOfficialHomePath(pathname),
        navigateHome: () => navigate(lp("/")),
      });
      return;
    }

    const to = lp(href);
    /* Same page: skip wipe — replaying leaves the handoff veil stuck with no remount. */
    if (samePath(pathname, to)) {
      event.preventDefault();
      return;
    }

    if (key === "about" || key === "contact") {
      rememberHomeOrigin();
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    event.preventDefault();

    /* Board pages: instant hop — gray circle wipe reads as a freeze. */
    if (isBoardNavKey(key)) {
      releaseNavVeil(0);
      navigate(to);
      return;
    }

    const color = NAV_POSTIT_COLOR[key];
    setZoom({
      color,
      to,
      origin: { x: event.clientX, y: event.clientY },
    });
  };

  const langSwitch = (
    <div
      role="group"
      aria-label={locale === "en" ? "Language" : "Idioma"}
      className="v2-site-header__lang"
    >
      <button
        type="button"
        onClick={() => switchLocale("pt")}
        aria-pressed={locale === "pt"}
        className="v2-site-header__lang-btn"
        style={{
          opacity: locale === "pt" ? 1 : 0.45,
          fontWeight: locale === "pt" ? 600 : 500,
        }}
      >
        pt
      </button>
      <span aria-hidden="true" className="v2-site-header__lang-sep">
        |
      </span>
      <button
        type="button"
        onClick={() => switchLocale("en")}
        aria-pressed={locale === "en"}
        className="v2-site-header__lang-btn"
        style={{
          opacity: locale === "en" ? 1 : 0.45,
          fontWeight: locale === "en" ? 600 : 500,
        }}
      >
        en
      </button>
    </div>
  );

  return (
    <>
      <header
        className={`v2-site-header${menuOpen ? " v2-site-header--menu-open" : ""}`}
      >
        <div className="v2-site-header__inner">
          <button
            type="button"
            className="v2-site-header__menu-btn"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={
              menuOpen
                ? locale === "en"
                  ? "Close menu"
                  : "Fechar menu"
                : locale === "en"
                  ? "Open menu"
                  : "Abrir menu"
            }
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="v2-site-header__menu-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>

          <Link
            to={lp(brandHref)}
            aria-label="ivy.DC"
            className="v2-site-header__brand"
            onClick={onBrandClick}
          >
            <img
              src="/images/ivy-dc-cx-logo.png"
              alt="ivy.DC"
              width={120}
              height={36}
              decoding="async"
              className="v2-site-header__logo"
            />
          </Link>

          <div className="v2-site-header__links">
            <nav
              className="v2-site-header__nav v2-site-header__nav--left"
              aria-label={
                locale === "en" ? "Primary left" : "Principal esquerda"
              }
            >
              <ul className="v2-site-header__list">
                {leftItems.map((item) => (
                  <li key={item.key}>
                    <Link
                      to={lp(item.href)}
                      className="v2-site-header__link"
                      style={linkStyle}
                      onClick={(event) =>
                        onNavClick(event, item.key, item.href)
                      }
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav
              className="v2-site-header__nav v2-site-header__nav--right"
              aria-label={
                locale === "en" ? "Primary right" : "Principal direita"
              }
            >
              <ul className="v2-site-header__list v2-site-header__list--end">
                {rightItems.map((item) => (
                  <li key={item.key}>
                    <Link
                      to={lp(item.href)}
                      className="v2-site-header__link"
                      style={linkStyle}
                      onClick={(event) =>
                        onNavClick(event, item.key, item.href)
                      }
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>{langSwitch}</li>
              </ul>
            </nav>
          </div>

          <div className="v2-site-header__lang-bar">{langSwitch}</div>
        </div>

        <div
          className="v2-site-header__backdrop"
          hidden={!menuOpen}
          onClick={closeMenu}
          aria-hidden="true"
        />

        <nav
          id={menuId}
          className="v2-site-header__drawer"
          aria-label={locale === "en" ? "Primary" : "Principal"}
          hidden={!menuOpen}
        >
          <ul className="v2-site-header__drawer-list">
            {allItems.map((item) => (
              <li key={item.key}>
                <Link
                  to={lp(item.href)}
                  className="v2-site-header__drawer-link"
                  onClick={(event) => onNavClick(event, item.key, item.href)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {zoom ? (
        <CircleReveal
          color={zoom.color}
          to={zoom.to}
          origin={zoom.origin}
          mode="expand"
          onDone={clearZoom}
        />
      ) : null}
    </>
  );
}
