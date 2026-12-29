import { lazy } from "react";

/**
 * Portfolio V1 (2026) — archived under `/v1-2026`.
 * Official site is the former V2 experience at locale root.
 */
export const V1HomePage = lazy(() => import("./pages/HomePage").then(m => ({ default: m.HomePage })));
export const CashlogPage = lazy(() => import("./pages/CashlogPage").then(m => ({ default: m.CashlogPage })));
export const ClaroPage = lazy(() => import("./pages/ClaroPage").then(m => ({ default: m.ClaroPage })));
export const EskgoPage = lazy(() => import("./pages/EskgoPage").then(m => ({ default: m.EskgoPage })));
export const UnileverPage = lazy(() => import("./pages/UnileverPage").then(m => ({ default: m.UnileverPage })));
export const EtituloPage = lazy(() => import("./pages/EtituloPage").then(m => ({ default: m.EtituloPage })));
export const BbnkPage = lazy(() => import("./pages/BbnkPage").then(m => ({ default: m.BbnkPage })));
export const GopanPage = lazy(() => import("./pages/GopanPage").then(m => ({ default: m.GopanPage })));
export const TrusthubPage = lazy(() => import("./pages/TrusthubPage").then(m => ({ default: m.TrusthubPage })));
export const PoliciaFederalPage = lazy(() => import("./pages/PoliciaFederalPage").then(m => ({ default: m.PoliciaFederalPage })));
export const RiskaiPage = lazy(() => import("./pages/RiskaiPage").then(m => ({ default: m.RiskaiPage })));
export const DynamicCasePage = lazy(() => import("./pages/DynamicCasePage").then(m => ({ default: m.DynamicCasePage })));

export const V1_BASE_PATH = "/v1-2026";
