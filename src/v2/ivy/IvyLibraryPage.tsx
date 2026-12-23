import { Link } from "react-router-dom";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { IvySiteFooter, IvySiteHeader } from "./IvySiteHeader";
import "./ivy.css";

export default function IvyLibraryPage() {
  const { locale } = useLocale();
  return (
    <div className="ivy-library ivy-site">
      <SeoHead
        title={locale === "en" ? "Visual library · ivy.dc" : "Biblioteca visual · ivy.dc"}
        locale={locale}
        description="Component catalog for the ivy.dc portfolio."
        path="/biblioteca"
        robots="noindex, follow"
      />
      <IvySiteHeader />
      <header>
        <p className="meta">ivy.dc / biblioteca</p>
        <h1>{locale === "en" ? "visual library" : "biblioteca visual"}</h1>
        <p>
          {locale === "en"
            ? "Shared tokens, type, focus and component states."
            : "Tokens compartilhados, tipografia, foco e estados de componentes."}
        </p>
      </header>
      <section>
        <h2>{locale === "en" ? "palette" : "paleta"}</h2>
        <div className="row">
          <div className="cobalt">#0728EB<br />Cobalto</div>
          <div className="card">#FFFFFF<br />Branco</div>
          <div className="card" style={{ background: "#efefef" }}>#EFEFEF<br />Neutro</div>
          <div className="card" style={{ background: "#d6fa19" }}>#D6FA19<br />Verde</div>
          <div className="card" style={{ background: "#d5c9ff" }}>#D5C9FF<br />Lilás</div>
        </div>
      </section>
      <section>
        <h2>tipografia</h2>
        <p className="ivy-library__sample-h1">título da página</p>
        <h2>título de seção</h2>
        <h3>título subordinado</h3>
        <p>DM Sans 400. Corpo de leitura, com a mesma origem dos títulos.</p>
        <p className="meta">DM Mono / metadados</p>
      </section>
      <section>
        <h2>estados</h2>
        <div className="row">
          <div className="ivy-state">carregando…</div>
          <div className="ivy-state">vazio</div>
          <div className="ivy-state">erro de consulta</div>
        </div>
        <p>
          <Link to={`/${locale}`}>foco visível</Link>
        </p>
      </section>
      <section>
        <h2>{locale === "en" ? "components in use" : "componentes em uso"}</h2>
        <p>
          <Link to={`/${locale}`}>{locale === "en" ? "home ↗" : "home ↗"}</Link>
          {" · "}
          <Link to={`/${locale}/cases/claro`}>case ↗</Link>
          {" · "}
          <Link to={`/${locale}/about`}>{locale === "en" ? "about ↗" : "trajetória ↗"}</Link>
          {" · "}
          <Link to={`/${locale}/entre-jornadas`}>{locale === "en" ? "index ↗" : "índice ↗"}</Link>
          {" · "}
          <Link to={`/${locale}/contact`}>{locale === "en" ? "contact ↗" : "contato ↗"}</Link>
        </p>
      </section>
      <IvySiteFooter />
    </div>
  );
}
