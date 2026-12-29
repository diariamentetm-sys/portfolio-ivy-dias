import { createContext, useContext, type ReactNode } from "react";

export type CaseChromeMode = "v1" | "v2";

type CaseChromeValue = {
  mode: CaseChromeMode;
  caseName?: string;
};

const CaseChromeContext = createContext<CaseChromeValue>({ mode: "v1" });

/**
 * When mode is `v2`, CaseStudyLayout renders only its children so V2CaseChrome
 * + CaseHero can own navigation and hero while keeping the full V1 body.
 */
export function CaseChromeProvider({
  mode,
  caseName,
  children,
}: {
  mode: CaseChromeMode;
  caseName?: string;
  children: ReactNode;
}) {
  return (
    <CaseChromeContext.Provider value={{ mode, caseName }}>
      {children}
    </CaseChromeContext.Provider>
  );
}

export function useCaseChromeMode(): CaseChromeMode {
  return useContext(CaseChromeContext).mode;
}

export function useCaseChromeName(): string | undefined {
  return useContext(CaseChromeContext).caseName;
}
