import { useEffect } from "react";
import { Link } from "react-router-dom";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import {
  ivyDcTileCount,
  PostItTypography,
} from "../components/PostItTypography";
import { SiteHeader } from "../components/SiteHeader";
import { v2Theme } from "../tokens/theme";
import "../tokens/tokens.css";

const V2_FONTS_ID = "v2-fonts";
const V2_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Space+Grotesk:wght@400;500;600&display=swap";

/**
 * @description Isolated validation of ivy.dc PostItTypography (coordinates.json).
 */
export function V2PostitPocPage() {
  const { locale } = useLocale();
  const lp = useLocalizedPath();

  useEffect(() => {
    if (document.getElementById(V2_FONTS_ID)) return;
    const link = document.createElement("link");
    link.id = V2_FONTS_ID;
    link.rel = "stylesheet";
    link.href = V2_FONTS_HREF;
    document.head.appendChild(link);
  }, []);

  const copy =
    locale === "en"
      ? {
          title: "PostItTypography — ivy.dc | Ivy DC v2",
          description:
            "Isolated ivy.dc Post-it composition from coordinates.json. Not indexed.",
          heading: "Validation — ivy.dc",
          intro:
            "60 yellow Post-its from coordinates.json (tile 38px, gap 0, origin 70×92). Home and morph are untouched until you approve.",
          meta: `${ivyDcTileCount} tiles · canvas 1204×450 · text ivy.dc`,
          back: "← Back to home",
        }
      : {
          title: "PostItTypography — ivy.dc | Ivy DC v2",
          description:
            "Composição isolada ivy.dc a partir de coordinates.json. Sem indexação.",
          heading: "Validação — ivy.dc",
          intro:
            "60 Post-its amarelos de coordinates.json (tile 38px, gap 0, origem 70×92). Home e morph intactos até você aprovar.",
          meta: `${ivyDcTileCount} tiles · canvas 1204×450 · texto ivy.dc`,
          back: "← Voltar ao v2",
        };

  return (
    <div className="v2-root">
      <SeoHead
        title={copy.title}
        description={copy.description}
        path="/postit-poc"
        locale={locale}
        robots="noindex, nofollow"
      />
      <SiteHeader />

      <main
        style={{
          padding: "88px var(--v2-gutter) var(--v2-space-5)",
          maxWidth: 1280,
          margin: "0 auto",
        }}
      >
        <p style={{ margin: "0 0 12px" }}>
          <Link to={lp("/")} style={{ fontWeight: 500, fontSize: 14 }}>
            {copy.back}
          </Link>
        </p>
        <h1
          style={{
            margin: "0 0 8px",
            fontSize: "clamp(22px, 3vw, 32px)",
            fontWeight: 600,
          }}
        >
          {copy.heading}
        </h1>
        <p
          style={{
            margin: "0 0 8px",
            maxWidth: "54rem",
            color: "rgba(34,34,34,0.78)",
          }}
        >
          {copy.intro}
        </p>
        <p
          style={{
            margin: "0 0 28px",
            fontSize: 13,
            letterSpacing: "0.02em",
            opacity: 0.65,
          }}
        >
          {copy.meta}
        </p>

        <section
          aria-label="ivy.dc"
          style={{
            padding: "clamp(16px, 3vw, 32px)",
            background: v2Theme.colors.canvas,
            border: "1px solid rgba(34,34,34,0.1)",
          }}
        >
          <PostItTypography exactIvyDc aria-label="ivy.dc" />
        </section>
      </main>
    </div>
  );
}
