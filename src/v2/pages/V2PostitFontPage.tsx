import { useEffect } from "react";
import { Link } from "react-router-dom";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import { PostItTypography } from "../components/PostItTypography";
import { SiteHeader } from "../components/SiteHeader";
import { layoutPostItText } from "../data/postitGlyphs";
import { v2Theme } from "../tokens/theme";
import "../tokens/tokens.css";

const V2_FONTS_ID = "v2-fonts";
const V2_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Space+Grotesk:wght@400;500;600&display=swap";

const SAMPLES: Array<{
  text: string;
  color: string;
}> = [
  { text: "ivy.DC", color: v2Theme.colors.yellow },
  { text: "petrobras", color: v2Theme.colors.yellow },
  { text: "bcc", color: v2Theme.colors.pink },
  { text: "claro", color: v2Theme.colors.cyan },
  { text: "banco bv", color: v2Theme.colors.yellow },
];

/**
 * @description Validation board for Post-it font atlas — approve before home/cases roll-out.
 */
export function V2PostitFontPage() {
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
          title: "Post-it Font — validation | Ivy DC v2",
          description:
            "Compare ivy.dc with petrobras, bcc, claro, banco bv at the same base tile scale. Not indexed.",
          heading: "Validation — Post-it Typography System",
          intro:
            "Same tile size (38px), gap 0, paperLook, and frozen ivy.dc glyphs. Home and case pages are unchanged until you approve.",
          back: "← Back to home",
          note: "Base scale locked — long names grow horizontally, not by shrinking tiles.",
        }
      : {
          title: "Post-it Font — validação | Ivy DC v2",
          description:
            "Compare ivy.dc com petrobras, bcc, claro, banco bv na mesma escala-base. Sem indexação.",
          heading: "Validação — Post-it Typography System",
          intro:
            "Mesmo tile (38px), gap 0, paperLook e glyphs congelados de ivy.dc. Home e cases intactos até você aprovar.",
          back: "← Voltar à home",
          note: "Escala-base travada — nomes longos crescem na horizontal, sem reduzir os Post-its.",
        };

  return (
    <div className="v2-root">
      <SeoHead
        title={copy.title}
        description={copy.description}
        path="/postit-font"
        locale={locale}
        robots="noindex, nofollow"
      />
      <SiteHeader />

      <main
        style={{
          padding: "88px var(--v2-gutter) var(--v2-space-5)",
          maxWidth: 1400,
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
          {copy.note}
        </p>

        <div style={{ display: "grid", gap: 40 }}>
          {SAMPLES.map((sample) => {
            const layout = layoutPostItText(sample.text, { case: "preserve" });
            const meta = {
              tiles: layout.tiles.length,
              cols: String(layout.gridWidth),
            };

            return (
              <section
                key={sample.text}
                aria-label={sample.text}
                style={{
                  padding: "clamp(16px, 3vw, 28px)",
                  background: v2Theme.colors.canvas,
                  border: "1px solid rgba(34,34,34,0.1)",
                  overflowX: "auto",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 12,
                    alignItems: "baseline",
                    marginBottom: 16,
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontFamily: "var(--v2-font-display)",
                      fontSize: 18,
                      fontWeight: 800,
                      letterSpacing: "0.04em",
                    }}
                  >
                    {sample.text}
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 12,
                      opacity: 0.6,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {`${meta.tiles} tiles · ${meta.cols} cols · tile 38px · ${sample.color}`}
                  </p>
                </div>

                <PostItTypography
                  text={sample.text}
                  color={sample.color}
                  fit="natural"
                  animated
                  aria-label={sample.text}
                />
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
