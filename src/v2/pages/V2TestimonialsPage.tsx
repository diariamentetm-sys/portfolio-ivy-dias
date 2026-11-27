import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SeoHead } from "../../components/seo/SeoHead";
import { useLocale } from "../../i18n/LocaleContext";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import { NAV_POSTIT_COLOR } from "../motion/navPostitZoom";
import { queueOpenTestimonials } from "../motion/openTestimonials";
import "../tokens/tokens.css";

/**
 * @description Legacy /testimonials — redirects to home and opens Post-it Focus.
 * Keeps the route for bookmarks / external links without a separate UI.
 */
export function V2TestimonialsPage() {
  const { locale } = useLocale();
  const navigate = useNavigate();
  const lp = useLocalizedPath();

  useEffect(() => {
    queueOpenTestimonials(0);
    navigate(lp("/"), { replace: true });
  }, [lp, navigate]);

  const copy =
    locale === "en"
      ? {
          title: "Testimonials | Ivy DC",
          description: "Testimonials and peer recommendations for Ivy Dias.",
        }
      : {
          title: "Depoimentos | Ivy DC v2 (preview)",
          description: "Depoimentos — preview v2 isolado, sem indexação.",
        };

  return (
    <div
      className="v2-root"
      style={{
        background: NAV_POSTIT_COLOR.testimonials,
        minHeight: "100svh",
      }}
    >
      <SeoHead
        title={copy.title}
        description={copy.description}
        path="/testimonials"
        locale={locale}
        robots="noindex, nofollow"
      />
    </div>
  );
}
