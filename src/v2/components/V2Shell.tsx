import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { V2PresenceCursor } from "./V2PresenceCursor";
import "../tokens/tokens.css";

const V2_FONTS_ID = "v2-fonts";
const V2_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Caveat:wght@500;600&family=Space+Grotesk:wght@400;500;600&display=swap";

/**
 * @description Persistent v2 shell — fonts, tokens, Miro-style presence across routes.
 */
export function V2Shell() {
  const { locale } = useLocale();

  useEffect(() => {
    if (document.getElementById(V2_FONTS_ID)) return;
    const link = document.createElement("link");
    link.id = V2_FONTS_ID;
    link.rel = "stylesheet";
    link.href = V2_FONTS_HREF;
    document.head.appendChild(link);
  }, []);

  return (
    <>
      <Outlet />
      <V2PresenceCursor locale={locale} />
    </>
  );
}
