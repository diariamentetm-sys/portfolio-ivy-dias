import { createContext, useContext, type ReactNode } from "react";

export type CaseChromeMode = "v1" | "v2";

const CaseChromeContext = createContext<CaseChromeMode>("v1");

/**
 * When mode is `v2`, CaseStudyLayout renders only its children so V2CaseChrome
 * + CaseHero can own navigation and hero while keeping the full V1 body.
 */
export function CaseChromeProvider({
  mode,
  children,
}: {
  mode: CaseChromeMode;
  children: ReactNode;
}) {
  return (
    <CaseChromeContext.Provider value={mode}>
      {children}
    </CaseChromeContext.Provider>
  );
}

export function useCaseChromeMode(): CaseChromeMode {
  return useContext(CaseChromeContext);
}
