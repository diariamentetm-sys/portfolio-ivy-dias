import { CaseBlockSection, CaseImage, CaseQuote } from "../../components/cases/CaseBlocks";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";
const PLATFORM_SCREENS = [
  {
    src: "/images/trusthub-transferencias-2880.png",
    height: 2276,
    altPt: "TrustHub — Minhas Transferências",
    altEn: "TrustHub — My Transfers",
  },
  {
    src: "/images/trusthub-favorecidos-2880.png",
    height: 2866,
    altPt: "TrustHub — Favorecidos",
    altEn: "TrustHub — Recipients",
  },
] as const;

const pageCopy = {
  pt: {
    overviewLabel: "Visão geral",
    overviewTitle: "a rotina de pagamentos de uma pequena empresa.",
    overviewBody:
      "Na Tritone, desenhei a página de apresentação e a interface da Conta Pag Digital da TrustHub. Organizei a área de transferências a partir de duas tarefas comuns na rotina de uma pequena empresa. O cliente pode conferir um pagamento anterior ou pagar o mesmo fornecedor outra vez.",
    uiLabel: "Interface",
    uiTitle: "o caminho entre o histórico e os favorecidos.",
    uiBody:
      "No histórico, incluí um filtro por período e destaquei os valores. Em Favorecidos, dei prioridade à busca por nome e aos contatos favoritos.",
    challengeLabel: "Desafio",
    challenge:
      "O nome de um fornecedor pode ser a pista para encontrar um comprovante ou o ponto de partida para um novo pagamento. Desenhei a área de transferências pensando nessas duas intenções.",
  },
  en: {
    overviewLabel: "Overview",
    overviewTitle: "everyday payments for a small business.",
    overviewBody:
      "At Tritone, I designed the landing page and interface for TrustHub’s Conta Pag Digital. I organized transfers around two everyday tasks for small business owners, checking a past payment and paying the same supplier again.",
    uiLabel: "Interface",
    uiTitle: "from past transfers to saved recipients.",
    uiBody:
      "In the history view, I included a date filter and highlighted amounts. In the recipients view, I prioritized name search and favorites.",
    challengeLabel: "Challenge",
    challenge:
      "A supplier’s name can help someone find a past payment or start a new one. I designed the transfers area around those two intentions.",
  },
} as const;

export function TrusthubPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const copy = pageCopy[locale];
  const config = resolveCaseStudyConfig("trusthub", locale, content.projects);

  return (
    <CaseStudyLayout config={config}>
      <CaseBlockSection number="01" label={copy.overviewLabel} title={copy.overviewTitle}>
        <p className="max-w-3xl body-md">{copy.overviewBody}</p>
        <div className="mt-8" style={{ width: "min(100%, 1280px)", marginInline: "auto" }}>
          <CaseImage
            src="/images/trusthub-overview.jpg?v=7706c2a3"
            alt={locale === "pt" ? "Visão geral da Conta Pag Digital da TrustHub" : "TrustHub digital payment account overview"}
            width={2560}
            height={12626}
            priority
            zoomable
          />
        </div>
      </CaseBlockSection>

      <CaseBlockSection number="02" label={copy.uiLabel} title={copy.uiTitle}>
        <p className="max-w-3xl body-md">{copy.uiBody}</p>
        <div className="mt-8 flex flex-col gap-6" style={{ width: "min(100%, 1024px)", marginInline: "auto" }}>
          {PLATFORM_SCREENS.map((screen) => (
            <CaseImage
              key={screen.src}
              src={screen.src}
              alt={locale === "pt" ? screen.altPt : screen.altEn}
              width={2880}
              height={screen.height}
              zoomable
            />
          ))}
        </div>
      </CaseBlockSection>

      <CaseQuote
        label={copy.challengeLabel}
        quote={copy.challenge}
        maxWidth="max-w-3xl"
      />
    </CaseStudyLayout>
  );
}
