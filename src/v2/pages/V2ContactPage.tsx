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
      badge: "free",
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
    <div className="v2-root ivy-site v2-board-surface" style={{ minHeight: "100svh", background: "#fff" }}>
      <SeoHead
        title={locale === "en" ? "Contact | Ivy DC" : "Contato | Ivy DC"}
        description={t.contact.subtitle}
        path="/contact"
        locale={locale}
      />
      <IvySiteHeader />
      <img
        className="v2-contact__sticker"
        src="/images/v2/stickers/boa-noiti-contact.png"
        alt=""
        aria-hidden
        width={242}
        height={242}
        decoding="async"
      />
      <main className="v2-contact">
        <p className="v2-contact__eyebrow">{t.nav.contact}</p>
        <h1 className="v2-contact__title">{t.contact.title}</h1>

        <div className="v2-contact__grid">
          <p className="v2-contact__lede">{t.contact.subtitle}</p>

          <ul className="v2-contact__channels">
            {channels.map((channel) => (
              <li key={channel.href}>
                <a
                  className="v2-contact__channel"
                  href={channel.href}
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
