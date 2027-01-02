import { IvySignature } from "./IvySignature";
import { Link, useLocation } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { swapLocaleInPath } from "../../i18n/localeRouting";

function homeLabel(locale: string) {
  return locale === "en" ? "Back to home" : "Voltar para a home";
}

type HomeReturnProps = { onReturn?: () => void; busy?: boolean };

export function HomeReturn({ onReturn, busy }: HomeReturnProps) {
  const { locale } = useLocale();
  return (
    <Link
      className="ivy-home-return"
      to={`/${locale}`}
      aria-disabled={busy || undefined}
      onClick={(event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (busy || onReturn) event.preventDefault();
        if (!busy) onReturn?.();
      }}
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 12H4m7-7-7 7 7 7" />
      </svg>
      {homeLabel(locale)}
    </Link>
  );
}

export function IvySiteHeader({ home = false }: { home?: boolean }) {
  const { locale } = useLocale();
  const { pathname, search, hash } = useLocation();
  const other = locale === "pt" ? "en" : "pt";
  const translated = swapLocaleInPath(pathname, other);

  return (
    <header className={home ? "ivy-home__header" : "ivy-site-header"}>
      <Link className="ivy-home__word" aria-label={home ? "Ivy DC" : homeLabel(locale)} to={`/${locale}`}>
        <IvySignature home={home} />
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

export function IvySiteFooter({ contactLead = false, ...homeReturn }: { contactLead?: boolean } & HomeReturnProps) {
  const { locale, t } = useLocale();
  return (
    <footer className="ivy-site-footer" id="rodape">
      <div className="ivy-site-footer__links">
        <HomeReturn {...homeReturn} />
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
