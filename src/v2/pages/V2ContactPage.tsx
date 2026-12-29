import { useEffect } from "react";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { IvySiteFooter, IvySiteHeader } from "../ivy/IvySiteHeader";
import { useCircleExit } from "../hooks/useCircleExit";
import { useNavStageColor } from "../hooks/useNavStageColor";
import { ensureHomeOriginReturn } from "../motion/homeOriginReturn";
import { v2Theme } from "../tokens/theme";
import "../tokens/tokens.css";

const CONTACT_EMAIL = "ivy.dias.de.campos@gmail.com";

type ContactChannel = {
  href: string;
  label: string;
  badge?: string;
  external?: boolean;
};

// Resting positions in the illustration's own coordinate system.
const words = [
  { pt: "UX", en: "UX", x: 189, y: 218, width: 78, angle: 4, size: 28, bg: "#101010", ink: "var(--ivy-lime)" },
  { pt: "que ideia!", en: "great idea!", x: 85, y: 204, width: 154, angle: -15, size: 26, bg: "var(--ivy-lime)", ink: "#101010" },
  { pt: "pesquisa", en: "research", x: 234, y: 182, width: 168, angle: 16, size: 28, bg: "var(--ivy-lav)", ink: "#101010" },
  { pt: "escuta", en: "listen", x: 81, y: 163, width: 135, angle: -14, size: 28, bg: "var(--ivy-blue)", ink: "#fff" },
  { pt: "produto", en: "product", x: 147, y: 114, width: 160, angle: 9, size: 29, bg: "#efefef", ink: "#101010" },
  { pt: "CX", en: "CX", x: 292, y: 137, width: 82, angle: 82, size: 28, bg: "#101010", ink: "var(--ivy-lime)" },
  { pt: "bora!", en: "let’s go!", x: 116, y: 60, width: 121, angle: -8, size: 27, bg: "var(--ivy-lime)", ink: "#101010" },
];

// Immediate neighbours in the pile, in the same order as words.
const neighbours = [[1, 2], [0, 3], [0, 4, 5], [1, 4], [2, 3, 6], [2], [4]];

function bounceWord(svg: SVGSVGElement | null, index: number) {
  if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layers = svg.querySelectorAll<SVGGElement>(".ivy-word-hop");
  layers.forEach((layer, i) => {
    const direct = i === index;
    if (!direct && !neighbours[index]?.includes(i)) return;
    if (!layer.animate || layer.getAnimations().length) return;
    const lift = direct ? 5 : 2;
    layer.animate([
      { transform: "translateY(0)", easing: "ease-out" },
      { transform: `translateY(-${lift}px)`, offset: .32, easing: "ease-in" },
      { transform: "translateY(0)", offset: .64, easing: "ease-out" },
      { transform: `translateY(-${lift * .23}px)`, offset: .8, easing: "ease-in" },
      { transform: "translateY(0)" },
    ], { duration: direct ? 370 : 295, delay: direct ? 0 : 65 });
  });
}

function ContactWords({ english }: { english: boolean }) {
  return (
    <svg className="ivy-contact-words" viewBox="0 0 320 244" aria-hidden="true" focusable="false">
      {words.map((word, i) => (
        <g key={word.pt} transform={`translate(${word.x} ${word.y})`}>
          <g className="ivy-word-drop" style={{ animationDelay: i * 0.39 + "s" }}>
            <g className="ivy-word-hop">
              <g transform={`rotate(${word.angle})`}>
                <rect x={-word.width / 2} y="-19" width={word.width} height="38" rx="19" fill={word.bg} />
                <text textAnchor="middle" y={word.size * .33} fontSize={word.size}
                  fontWeight={i % 3 === 2 ? 600 : 800} fill={word.ink}>
                  {english ? word.en : word.pt}
                </text>
              </g>
            </g>
            {/* Follow the glide, but keep the hit area steady during the hop. */}
            <rect transform={`rotate(${word.angle})`} x={-word.width / 2} y="-19"
              width={word.width} height="38" rx="19" fill="transparent" pointerEvents="all"
              onPointerEnter={event => {
                if (event.pointerType === "mouse") bounceWord(event.currentTarget.ownerSVGElement, i);
              }}
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

/**
 * @description v2 Contact — channels only (no form), lime post-it stage.
 */
export function V2ContactPage() {
  const { locale, t } = useLocale();
  const stageColor = useNavStageColor(v2Theme.colors.board);
  const { exitToHome, busy } = useCircleExit(stageColor);

  useEffect(() => {
    ensureHomeOriginReturn();
  }, []);

  const channels: ContactChannel[] = [
    {
      href: `mailto:${CONTACT_EMAIL}`,
      label: CONTACT_EMAIL,
      external: false,
    },
    {
      href: "https://adplist.org/mentors/ivy-dc",
      label: locale === "en" ? "ADPList / mentorship" : "ADPList / mentoria",
      badge: locale === "en" ? "free" : "grátis",
      external: true,
    },
    {
      href: "https://wa.me/351961954617",
      label: "WhatsApp / +351 961 954 617",
      external: true,
    },
    {
      href: "https://www.linkedin.com/in/ivydiasdecampos",
      label: "LinkedIn / in/ivydiasdecampos",
      external: true,
    },
    {
      href: "https://www.behance.com/ivydc",
      label: "Behance / ivydc",
      external: true,
    },
  ];

  return (
    <div className="v2-root ivy-site ivy-contact-page" id="topo">
      <SeoHead
        title={locale === "en" ? "Contact | Ivy DC" : "Contato | Ivy DC"}
        description={t.contact.subtitle}
        path="/contact"
        locale={locale}
      />
      <IvySiteHeader />

      <main className="v2-contact">
        <p className="v2-contact__eyebrow">{t.nav.contact}</p>
        <div className="ivy-contact-heading">
          <h1 className="v2-contact__title">{t.contact.title}</h1>
          <ContactWords english={locale === "en"} />
        </div>

        <div className="v2-contact__grid">
          <p className="v2-contact__lede">{t.contact.subtitle}</p>

          <ul className="v2-contact__channels">
            {channels.map((channel) => (
              <li key={channel.href}>
                <a
                  className="v2-contact__channel"
                  href={channel.href}
                  onClick={() => window.gtag?.("event", "contact_click", {
                    channel: channel.external ? new URL(channel.href).hostname : "email",
                    language: locale,
                  })}
                  {...(channel.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  <span className="v2-contact__arrow" aria-hidden>
                    →
                  </span>
                  <span className="v2-contact__channel-label">
                    {channel.label}
                    {channel.badge ? (
                      <span className="v2-contact__badge">{channel.badge}</span>
                    ) : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="v2-contact__back">
          <button
            type="button"
            onClick={() => void exitToHome()}
            disabled={busy}
            className="v2-contact__back-btn"
          >
            ← {locale === "en" ? "Back to home" : "Voltar à home"}
          </button>
        </p>
      </main>
      <IvySiteFooter />
    </div>
  );
}
