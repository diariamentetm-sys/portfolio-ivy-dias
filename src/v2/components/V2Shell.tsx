import { Outlet, useMatch } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { V2PresenceCursor } from "./V2PresenceCursor";
import "../tokens/tokens.css";
import "../ivy/ivy.css";
import "../ivy/internas.css";

/**
 * @description Persistent v2 shell — local ivy fonts, tokens, Miro-style presence across routes.
 */
export function V2Shell() {
  const { locale } = useLocale();
  const home = useMatch("/:locale");

  return (
    <>
      <Outlet />
      {home && <V2PresenceCursor locale={locale} />}
    </>
  );
}
