import { Link, useLocation } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { swapLocaleInPath } from "../../i18n/localeRouting";

export function IvySiteHeader({ home = false }: { home?: boolean }) {
  const { locale } = useLocale();
  const { pathname, search, hash } = useLocation();
  const other = locale === "pt" ? "en" : "pt";
  const translated = swapLocaleInPath(pathname, other);

  return (
    <header className={home ? "ivy-home__header" : "ivy-site-header"}>
      <Link className="ivy-home__word" to={`/${locale}`}>
        <img src={home ? "/ivy/ivy-dc-white.svg" : "/ivy/ivy-dc-black.svg"}
          width="200" height="83" alt="Ivy DC" />
      </Link>
      <nav className="ivy-home__nav" aria-label={locale === "en" ? "Main" : "Principal"}>
        <Link to={`/${locale}/about`}>{locale === "en" ? "About" : "Sobre"}</Link>
        <Link to={`/${locale}/entre-jornadas`}>{locale === "en" ? "Between Journeys" : "Entre Jornadas"}</Link>
        <Link to={`/${locale}/contact`}>{locale === "en" ? "Contact" : "Contato"}</Link>
        <Link to={`${translated}${search}${hash}`} lang={other} aria-label={other === "en" ? "Switch to English" : "Mudar para português"} replace>
          {other.toUpperCase()}
        </Link>
      </nav>
    </header>
  );
}

export function IvySiteFooter({ contactLead = false }: { contactLead?: boolean }) {
  const { locale, t } = useLocale();
  return (
    <footer className="ivy-site-footer" id="rodape">
      <div className="ivy-site-footer__links">
        <Link to={`/${locale}`}>{locale === "en" ? "← Home" : "← Início"}</Link>
        <Link to={`/${locale}/about`}>{t.nav.about}</Link>
        <Link to={`/${locale}/entre-jornadas`}>{t.nav.blog}</Link>
        <Link to={`/${locale}/contact`}>{t.nav.contact}</Link>
        <a href="#topo">{locale === "en" ? "Top ↑" : "Topo ↑"}</a>
      </div>
      {contactLead ? (
        <h2>
          <Link to={`/${locale}/contact`}>
            {locale === "en" ? "Let's talk" : "Vamos conversar"}
            <span>?</span>
          </Link>
        </h2>
      ) : null}
    </footer>
  );
}
