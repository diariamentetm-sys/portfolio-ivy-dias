import { useState } from "react";
import "./CashlogJourney.css";

const phases = [
  {
    start: 1, scores: [1, 1, 4],
    pt: {
      name: "pré-solicitação",
      actions: ["Contatar a área responsável pelo projeto.", "Reunir informações por e-mail ou em reunião presencial.", "Pedir colaboração por um fluxo externo.", "Alinhar as informações com os envolvidos."],
      thoughts: [
        "O trabalho já estava feito por e-mail quando chegava a hora de registrar o pedido.",
        "Apesar das limitações, o sistema ajudava.",
        "Boa parte dos itens da página ficava sem uso.",
        "Era preciso consultar duas ferramentas para conferir o total aprovado na área.",
        "A equipe usava SAP, Excel e controles paralelos, sem saber quais recursos já existiam na plataforma."
      ],
      feelings: ["Conformismo", "Frustração"],
      opportunity: "Usar o histórico de pedidos para sugerir dados ao iniciar uma nova solicitação."
    },
    en: {
      name: "before submission",
      actions: ["Contact the team responsible for the project.", "Collect information by email or in person.", "Request input through an external workflow.", "Confirm the details with everyone involved."],
      thoughts: [
        "By the time a request was logged, most of the work had already happened over email.",
        "The system helped despite its limitations.",
        "Many options on the page went unused.",
        "Checking the total approved for a department took two tools.",
        "Teams used SAP, Excel and separate trackers without knowing which features were available in the platform."
      ],
      feelings: ["Resignation", "Frustration"],
      opportunity: "Suggest values for new requests based on previous submissions."
    }
  },
  {
    start: 5, scores: [2, 2, 3],
    pt: {
      name: "solicitação",
      actions: ["Preencher o formulário.", "Enviar o pedido para a equipe responsável colaborar.", "Encaminhar para aprovação dos gestores da área."],
      thoughts: [
        "Pedidos urgentes eram resolvidos por fora e só depois formalizados na plataforma.",
        "A categoria SSMA parecia facilitar a aprovação.",
        "Uma demanda com várias unidades precisava ser organizada em uma tabela à parte.",
        "Quando o pedido seguia para colaboração, era difícil saber se voltaria.",
        "Não ficava claro se pular a colaboração levava direto à aprovação.",
        "Faltava ajuda para entender alguns campos.",
        "Incluir unidades era lento e exigia abrir outra janela.",
        "Os nomes dos campos deixavam dúvidas sobre o que preencher.",
        "Uma falha no botão de envio no Chrome podia obrigar a reescrever a demanda.",
        "Faltava reunir várias usinas e PEPs no mesmo pedido.",
        "Criar e enviar a demanda para aprovação exigia etapas demais.",
        "Sem acesso aos pedidos anteriores, era preciso solicitar os dados de novo."
      ],
      feelings: ["Irritação", "Frustração", "Dúvida", "Desejo"],
      opportunity: "Simplificar o preenchimento do formulário e o envio para aprovação."
    },
    en: {
      name: "submission",
      actions: ["Fill out the form.", "Send the request to the responsible team for input.", "Submit it to department managers for approval."],
      thoughts: [
        "Urgent requests were handled outside the platform and logged later.",
        "Choosing the SSMA category seemed to make approval easier.",
        "Requests covering multiple units required a separate spreadsheet.",
        "It was hard to tell whether a request would come back after review.",
        "It was unclear whether skipping collaboration sent a request straight to approval.",
        "Some fields needed guidance.",
        "Adding units was slow and opened a separate window.",
        "Field labels left people unsure what to enter.",
        "A failed submit button in Chrome could mean rewriting the request.",
        "People wanted to include several plants and PEPs in one request.",
        "Creating and submitting requests took too many steps.",
        "Without access to earlier requests, teams had to ask for the same information again."
      ],
      feelings: ["Irritation", "Frustration", "Uncertainty", "Desire"],
      opportunity: "Make the form easier to complete and submit for approval."
    }
  },
  {
    start: 8, scores: [1, 1, 2],
    pt: {
      name: "pós-solicitação",
      actions: ["Acompanhar a solicitação por e-mail.", "Conferir a implementação do pedido no SAP."],
      thoughts: [
        "Quem fez o pedido não sabia com quem estava a aprovação.",
        "Não dava para filtrar solicitações por status.",
        "O status exibido estava desatualizado.",
        "Era preciso perguntar ao gestor como estava a demanda.",
        "O SAP era consultado para confirmar o status.",
        "A demora para carregar cada página comprometia o dia de quem tratava várias demandas.",
        "O portal cobria o pedido e a aprovação da verba. O restante acontecia no SAP.",
        "Fazia falta aprovar várias demandas de uma vez.",
        "Era preciso voltar ao e-mail para entender o pedido.",
        "Mesmo após o aval por e-mail, era preciso registrar a aprovação na plataforma.",
        "Uma integração com o SAP permitiria acompanhar o processo inteiro no portal.",
        "A página inicial não mostrava o andamento das demandas."
      ],
      feelings: ["Ansiedade", "Frustração", "Conformismo", "Desejo"],
      opportunity: "Mostrar a evolução dos pedidos com dados de análise e atualizações de status."
    },
    en: {
      name: "after submission",
      actions: ["Track the request by email.", "Check implementation in SAP."],
      thoughts: [
        "The person who submitted the request could not tell who was reviewing it.",
        "There was no way to filter requests by status.",
        "The displayed status was out of date.",
        "People had to ask managers for updates.",
        "Teams checked SAP to confirm the status.",
        "Slow page loads took up much of the day when handling multiple requests.",
        "The portal covered funding requests and approvals. The rest happened in SAP.",
        "People wanted to approve multiple requests at once.",
        "Understanding a request meant going back to email.",
        "Approvals given by email still had to be recorded in the platform.",
        "SAP integration would allow tracking the whole process in the portal.",
        "The home page did not show request progress."
      ],
      feelings: ["Anxiety", "Frustration", "Resignation", "Desire"],
      opportunity: "Show how requests progress with analytical data and timely status updates."
    }
  }
];

export function CashlogJourney({ pt }: { pt: boolean }) {
  const [active, select] = useState(0);
  const items = phases.map(p => pt ? p.pt : p.en);
  const metrics = pt ? ["Qualidade", "Utilidade", "Confiança"] : ["Quality", "Usefulness", "Trust"];
  return (
    <section className="mi-map" aria-labelledby="mi-title">
      <h3 id="mi-title">{pt ? "jornada de uso da plataforma mi." : "using the mi platform."}</h3>
      <p className="mi-caption">{pt ? "Jornada AS-IS · Do primeiro contato à implementação no SAP" : "AS-IS journey · From first contact to implementation in SAP"}</p>
      <div className="mi-switch" role="group" aria-label={pt ? "Escolha a fase" : "Choose a phase"}>
        {items.map((item, i) => <button key={i} type="button" aria-pressed={i === active} onClick={() => select(i)}>0{i+1} {item.name}</button>)}
      </div>
      <div className="mi-grid">
        {items.map((item, i) => (
          <article className="mi-phase" key={i} data-active={active === i}>
            <h4><span>0{i+1}</span>{item.name}</h4>
            <div>
              <h5>{pt ? "fazendo" : "doing"}</h5>
              <ol start={phases[i].start}>{item.actions.map((a,j) => <li key={j}><span>{String(phases[i].start+j).padStart(2,"0")}</span>{a}</li>)}</ol>
            </div>
            <div className="mi-note">
              <h5>{pt ? "pensando" : "thinking"}</h5>
              <p>{item.thoughts[0]}</p>
              <details>
                <summary>{pt ? "Síntese dos demais relatos" : "More research findings"} ({item.thoughts.length-1})</summary>
                <ul>{item.thoughts.slice(1).map(t => <li key={t}>{t}</li>)}</ul>
              </details>
            </div>
            <div>
              <h5>{pt ? "sentindo" : "feeling"}</h5>
              <div className="mi-tags">{item.feelings.map(f => <span key={f}>{f}</span>)}</div>
            </div>
            <div>
              <h5>{pt ? "experiência" : "experience"}</h5>
              {metrics.map((m,j) => <div className="mi-score" key={m}>{m}
                <span aria-hidden="true">{[1,2,3,4,5].map(n => <i key={n} data-lit={n <= phases[i].scores[j]} />)}</span>
                <b>{phases[i].scores[j]}/5</b>
              </div>)}
            </div>
            <div className="mi-op"><h5>{pt ? "oportunidade" : "opportunity"}</h5>{item.opportunity}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
