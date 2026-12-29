import { RiskMark } from "../../components/cases/RiskMark";
import { CaseMacbook } from "../../components/cases/CaseMacbook";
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
    challengeLabel: "Aprendizado",
    challenge:
      "Na época, as fintechs começavam a descomplicar serviços que os bancos tradicionais cercavam de burocracia. Ao desenhar o portal institucional da TrustHub, aprendi que falar a língua de quem toca uma pequena ou média empresa também era uma forma de transmitir segurança. Eu queria que o portal tivesse a leveza das novas fintechs e transmitisse, já no primeiro contato, o rigor que esses empreendedores esperavam de quem iria cuidar do dinheiro da empresa.",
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
    challengeLabel: "What I learned",
    challenge:
      "At the time, fintechs were starting to cut through the red tape of traditional banking. Designing TrustHub’s website taught me that speaking the language of small and medium-sized business owners was also a way to build trust. I wanted the site to feel as approachable as the new fintechs while conveying, from the first visit, the accountability business owners expected from anyone handling their money.",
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
        <div className="mt-8 flex flex-col gap-6">
          {PLATFORM_SCREENS.map((screen) => (
            <CaseMacbook
              key={screen.src}
              src={screen.src}
              alt={locale === "pt" ? screen.altPt : screen.altEn}
              width={2880}
              height={screen.height}
            />
          ))}
        </div>
      </CaseBlockSection>

      <CaseQuote
        label={copy.challengeLabel}
        quote={<RiskMark closing text={copy.challenge} phrase={locale === "en" ? ["a way to build trust","cut through the red tape","the accountability business owners expected"] : ["uma forma de transmitir segurança","descomplicar serviços","o rigor que esses empreendedores esperavam"]} />}
        maxWidth="max-w-3xl"
      />
    </CaseStudyLayout>
  );
}
