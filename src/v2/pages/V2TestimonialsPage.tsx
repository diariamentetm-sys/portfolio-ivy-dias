import { Navigate } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";

/** Preserve old bookmarks without opening a second testimonial board. */
export function V2TestimonialsPage() {
  const { locale } = useLocale();
  return <Navigate replace to={`/${locale}/about#depoimentos`} />;
}
