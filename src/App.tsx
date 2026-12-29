import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { ScrollToTop } from "./components/layout/ScrollToTop";
import { GoogleAnalytics } from "./components/seo/GoogleAnalytics";
import { ContentProvider } from "./content/ContentContext";
import { LocaleProvider } from "./i18n/LocaleContext";
import { LocaleLayout } from "./i18n/LocaleLayout";
import {
  LegacyLocaleRedirect,
  RootLocaleRedirect,
} from "./i18n/LegacyLocaleRedirect";
import { useLocalizedPath } from "./i18n/useLocalizedPath";
const AdminPage = lazy(() => import("./pages/AdminPage").then(m => ({ default: m.AdminPage })));
const InboxAdminPage = lazy(() => import("./pages/InboxAdminPage").then(m => ({ default: m.InboxAdminPage })));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage").then(m => ({ default: m.BlogPostPage })));
const EntreJornadasPage = lazy(() => import("./pages/EntreJornadasPage").then(m => ({ default: m.EntreJornadasPage })));
import {
  BbnkPage,
  CashlogPage,
  ClaroPage,
  DynamicCasePage,
  EskgoPage,
  EtituloPage,
  GopanPage,
  PoliciaFederalPage,
  RiskaiPage,
  TrusthubPage,
  UnileverPage,
  V1HomePage,
  V1_BASE_PATH,
} from "./v1-2026";
import { V2Shell } from "./v2/components/V2Shell";
const V2AboutPage = lazy(() => import("./v2/pages/V2AboutPage").then(m => ({ default: m.V2AboutPage })));
const V2CasePage = lazy(() => import("./v2/pages/V2CasePage").then(m => ({ default: m.V2CasePage })));
const V2ContactPage = lazy(() => import("./v2/pages/V2ContactPage").then(m => ({ default: m.V2ContactPage })));
import IvyHomePage from "./v2/ivy/IvyHomePage";
const IvyLibraryPage = lazy(() => import("./v2/ivy/IvyLibraryPage"));
const V2PostitFontPage = lazy(() => import("./v2/pages/V2PostitFontPage").then(m => ({ default: m.V2PostitFontPage })));
const V2PostitPocPage = lazy(() => import("./v2/pages/V2PostitPocPage").then(m => ({ default: m.V2PostitPocPage })));
const V2TestimonialsPage = lazy(() => import("./v2/pages/V2TestimonialsPage").then(m => ({ default: m.V2TestimonialsPage })));
const PreviewHeroPage = lazy(() => import("./v2/preview/PreviewHeroPage").then(m => ({ default: m.PreviewHeroPage })));

function RiskaiAliasRedirect() {
  const lp = useLocalizedPath();
  return <Navigate to={lp("/cases/gerenciador-de-riscos-com-ai")} replace />;
}

function AbtestAliasRedirect() {
  const lp = useLocalizedPath();
  return <Navigate to={lp("/cases/unilever")} replace />;
}

/** Legacy `/v2/*` → official root paths. */
function LegacyV2Redirect() {
  const lp = useLocalizedPath();
  const { pathname, hash, search } = useLocation();
  const rest = pathname.replace(/^\/(pt|en)\/v2\/?/, "") || "";
  const target = rest ? `/${rest}` : "/";
  return <Navigate to={`${lp(target)}${search}${hash}`} replace />;
}

function V1RiskaiAliasRedirect() {
  const lp = useLocalizedPath();
  return (
    <Navigate
      to={lp(`${V1_BASE_PATH}/cases/gerenciador-de-riscos-com-ai`)}
      replace
    />
  );
}

function App() {
  return (
    <LocaleProvider>
      <ContentProvider>
        <BrowserRouter>
          <ScrollToTop />
          <GoogleAnalytics />
          <Suspense fallback={<progress aria-label="ivy.dc" />}>
          <Routes>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/recados" element={<InboxAdminPage />} />

            <Route path="/:locale" element={<LocaleLayout />}>
              {/* Official portfolio (former V2) */}
              <Route element={<V2Shell />}>
                <Route index element={<IvyHomePage />} />
                <Route path="biblioteca" element={<IvyLibraryPage />} />
                <Route path="about" element={<V2AboutPage />} />
                <Route path="testimonials" element={<V2TestimonialsPage />} />
                <Route path="contact" element={<V2ContactPage />} />
                <Route path="cases/abtest" element={<AbtestAliasRedirect />} />
                <Route path="cases/:slug" element={<V2CasePage />} />
                <Route path="postit-poc" element={<V2PostitPocPage />} />
                <Route path="postit-font" element={<V2PostitFontPage />} />
                <Route path="entre-jornadas" element={<EntreJornadasPage />} />
                <Route path="entre-jornadas/:slug" element={<BlogPostPage />} />
              </Route>

              {/* Archived V1 portfolio */}
              <Route path="v1-2026">
                <Route index element={<V1HomePage />} />
                <Route path="cases/cashlog" element={<CashlogPage />} />
                <Route path="cases/claro" element={<ClaroPage />} />
                <Route path="cases/eskgo" element={<EskgoPage />} />
                <Route path="cases/unilever" element={<UnileverPage />} />
                <Route path="cases/abtest" element={<AbtestAliasRedirect />} />
                <Route path="cases/etitulo" element={<EtituloPage />} />
                <Route path="cases/bbnk" element={<BbnkPage />} />
                <Route path="cases/gopan" element={<GopanPage />} />
                <Route path="cases/trusthub" element={<TrusthubPage />} />
                <Route
                  path="cases/policia-federal"
                  element={<PoliciaFederalPage />}
                />
                <Route
                  path="cases/gerenciador-de-riscos-com-ai"
                  element={<RiskaiPage />}
                />
                <Route path="cases/riskai" element={<V1RiskaiAliasRedirect />} />
                <Route path="cases/:slug" element={<DynamicCasePage />} />
              </Route>

              <Route path="preview-v2" element={<PreviewHeroPage />} />
              <Route path="cases/riskai" element={<RiskaiAliasRedirect />} />

              {/* Old preview URLs */}
              <Route path="v2/*" element={<LegacyV2Redirect />} />
              <Route path="v2" element={<LegacyV2Redirect />} />
            </Route>

            <Route path="/" element={<RootLocaleRedirect />} />
            <Route path="/cases/*" element={<LegacyLocaleRedirect />} />
            <Route path="/entre-jornadas" element={<LegacyLocaleRedirect />} />
            <Route
              path="/entre-jornadas/*"
              element={<LegacyLocaleRedirect />}
            />
            <Route path="/v2/*" element={<LegacyLocaleRedirect />} />
            <Route path="/v1-2026/*" element={<LegacyLocaleRedirect />} />
            <Route path="*" element={<LegacyLocaleRedirect />} />
          </Routes>
          </Suspense>
          <Analytics />
          <SpeedInsights />
        </BrowserRouter>
      </ContentProvider>
    </LocaleProvider>
  );
}

export default App;
