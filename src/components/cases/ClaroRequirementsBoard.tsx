import { useMemo, useState } from "react";
import "./claro-requirements-board.css";

type Requirement = {
  id: number;
  label: string;
  required?: boolean;
  disabled?: boolean;
};

type RequirementGroup = {
  title: string;
  color: string;
  requirements: Requirement[];
};

const APP_SKEELO = "/images/v2/claro/apps/skeelo.png";
const APP_MCAFEE = "/images/v2/claro/apps/mcafee.png";

const groups: RequirementGroup[] = [
  {
    title: "Estrutura e marca",
    color: "#83170f",
    requirements: [
      { id: 1, label: "Categoria", required: true },
      { id: 2, label: "Título do plano", required: true },
      { id: 3, label: "Título da marca" },
      { id: 4, label: "Título do aparelho" },
      { id: 5, label: "Pricing", required: true },
      { id: 6, label: "CTA Primário", required: true },
      { id: 7, label: "CTA Secundário / hiperlink", required: true },
      { id: 14, label: "Ícone Info", required: true },
    ],
  },
  {
    title: "Conteúdo do plano",
    color: "#da291c",
    requirements: [
      { id: 8, label: "Accordion — aba expansiva", required: true },
      { id: 9, label: "Tagline bônus adicional ao produto", required: true },
      { id: 10, label: "Tagline categorias combinadas" },
      { id: 11, label: "Select Radio — preço, modelo do plano", required: true },
      { id: 12, label: "Checkbox para selecionar plano" },
      { id: 13, label: "Link regulamentos", required: true },
      { id: 15, label: "Serviços adicionais ao produto" },
      { id: 16, label: "Consumo do plano" },
      { id: 17, label: "Apps disponíveis", required: true },
      { id: 18, label: "Ligações" },
      { id: 19, label: "Serviços exclusivos" },
      { id: 20, label: "Nomenclatura de/por, a partir de" },
      { id: 21, label: "Forma de pagamento" },
    ],
  },
  {
    title: "Tags e gatilhos",
    color: "#fc867f",
    requirements: [
      { id: 22, label: "Seletor de cores", disabled: true },
      { id: 23, label: "Prova social: rate star, nº de pessoas visualizando" },
      { id: 24, label: "Novidade: tag sobre algo novo ofertado" },
      {
        id: 25,
        label: "Urgência: tag tempo restante; oferta limitada",
        required: true,
      },
      { id: 26, label: "Escassez: tag quantidade disponível" },
      { id: 27, label: "Referência: tag recomendado, mais vendido" },
      { id: 28, label: "Comunidade: exclusivo para clientes Claro / Clube" },
      { id: 29, label: "Imagem de apoio" },
      { id: 30, label: "Tag frete grátis" },
      { id: 31, label: "Tag desconto" },
    ],
  },
];

const requiredIds = new Set(
  groups.flatMap((group) =>
    group.requirements.filter((item) => item.required).map((item) => item.id),
  ),
);

function RequirementList({
  group,
  selected,
  onToggle,
}: {
  group: RequirementGroup;
  selected: Set<number>;
  onToggle: (id: number) => void;
}) {
  return (
    <section className="min-w-0">
      <div className="claro-req-board__group-head">
        <span
          className="claro-req-board__swatch"
          style={{ backgroundColor: group.color }}
          aria-hidden
        />
        <h3 className="claro-req-board__group-title">{group.title}</h3>
      </div>

      <div className="claro-req-board__items">
        {group.requirements.map((item) => {
          const isSelected = selected.has(item.id);
          const filled = Boolean(item.required || isSelected);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              disabled={item.disabled}
              onClick={() => onToggle(item.id)}
              className={`claro-req-board__item${isSelected ? " is-selected" : ""}`}
            >
              <span
                className="claro-req-board__badge"
                style={{
                  borderColor: group.color,
                  backgroundColor: filled ? group.color : "#ffffff",
                  color: filled ? "#ffffff" : group.color,
                  boxShadow: isSelected
                    ? `0 0 0 2px white, 0 0 0 3px ${group.color}`
                    : "none",
                }}
              >
                {item.id}
              </span>
              <span className="claro-req-board__item-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function OfferCard({
  selected,
  productSelected,
  onProductToggle,
}: {
  selected: Set<number>;
  productSelected: boolean;
  onProductToggle: () => void;
}) {
  const has = (id: number) => selected.has(id);
  const tags = [
    has(24) && "Novidade",
    has(25) && "Oferta limitada",
    has(26) && "Só 8 disponíveis",
    has(27) && "Mais vendido",
    has(28) && "Exclusivo Clube Claro",
    has(30) && "Frete grátis",
    has(31) && "20% OFF",
  ].filter(Boolean) as string[];
  const primaryTag = tags[tags.length - 1] ?? "Oferta limitada";
  const accent = has(22) ? "#4d148c" : "#83170f";
  const brightAccent = has(22) ? "#6f2da8" : "#da291c";

  return (
    <aside className="claro-req-board__offer">
      <button
        type="button"
        aria-pressed={productSelected}
        onClick={onProductToggle}
        className="claro-req-board__select-product"
        style={{ color: brightAccent }}
      >
        <span
          className="claro-req-board__select-box"
          style={{ borderColor: brightAccent }}
        >
          {productSelected ? (
            <span
              className="claro-req-board__check"
              style={{ borderColor: brightAccent }}
            />
          ) : null}
        </span>
        <span>
          {productSelected ? "Produto selecionado" : "Selecionar o produto"}
        </span>
      </button>

      <article
        className={`claro-req-board__card${productSelected ? " is-selected" : ""}`}
        style={{
          borderColor: productSelected ? brightAccent : "#ffe3e3",
        }}
      >
        <span
          className="claro-req-board__chip-cat"
          style={{ backgroundColor: has(22) ? "#6f2da8" : "#b41e13" }}
        >
          Internet
        </span>

        <div className="claro-req-board__tag">{primaryTag}</div>

        <h4 className="claro-req-board__plan-title" style={{ color: accent }}>
          500 Mega Globoplay + Pós 200 Giga
        </h4>

        {has(3) ? (
          <p className="claro-req-board__plan-meta" style={{ color: brightAccent }}>
            Claro Multi
          </p>
        ) : null}
        {has(4) ? (
          <p className="claro-req-board__plan-meta" style={{ color: brightAccent }}>
            com Smartphone 5G incluso
          </p>
        ) : null}
        <p className="claro-req-board__plan-sub" style={{ color: brightAccent }}>
          {has(10)
            ? "Internet + Pós-pago + Entretenimento em uma só oferta"
            : "100 Giga plano + 100 Giga Multi + 1 linha independente"}
        </p>

        {has(23) ? (
          <p className="claro-req-board__social">
            4,9 de avaliação · 127 pessoas estão vendo
          </p>
        ) : null}
        {has(29) ? (
          <div className="claro-req-board__support-img" aria-hidden>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 4 }}>
              <span
                style={{
                  width: 48,
                  height: 32,
                  borderRadius: 4,
                  border: "2px solid #da291c",
                  background: "#fff",
                }}
              />
              <span
                style={{
                  width: 28,
                  height: 56,
                  borderRadius: 4,
                  border: "2px solid #83170f",
                  background: "#fff",
                }}
              />
            </div>
          </div>
        ) : null}

        <div className="claro-req-board__divider" />

        <dl className="claro-req-board__dl">
          <div>
            <dt style={{ color: brightAccent }}>Apps inclusos</dt>
            <dd className="claro-req-board__apps">
              <img src={APP_SKEELO} alt="Skeelo" />
              <img src={APP_MCAFEE} alt="McAfee" />
            </dd>
          </div>
          {has(19) ? (
            <div>
              <dt style={{ color: brightAccent }}>Serviços exclusivos</dt>
              <dd style={{ color: accent }}>Claro banca + música</dd>
            </div>
          ) : null}
          {has(18) ? (
            <div>
              <dt style={{ color: brightAccent }}>Ligações</dt>
              <dd style={{ color: accent }}>Ilimitadas</dd>
            </div>
          ) : null}
          {has(15) ? (
            <div>
              <dt style={{ color: brightAccent }}>Serviço adicional</dt>
              <dd style={{ color: accent }}>Globoplay incluso</dd>
            </div>
          ) : null}
          {has(16) ? (
            <div>
              <dt style={{ color: brightAccent }}>Consumo do plano</dt>
              <dd style={{ color: accent }}>200 GB/mês</dd>
            </div>
          ) : null}
        </dl>

        <div className="claro-req-board__radios" style={{ color: brightAccent }}>
          <span className="claro-req-board__radio">
            <span
              className="claro-req-board__radio-dot"
              style={{ borderColor: brightAccent }}
            />
            com Fone
          </span>
          <span className="claro-req-board__radio">
            <span
              className="claro-req-board__radio-dot is-on"
              style={{ borderColor: brightAccent, color: brightAccent }}
            />
            Individual
          </span>
        </div>

        <div className="claro-req-board__price-row">
          <span
            className="claro-req-board__price-label"
            style={{ color: brightAccent }}
          >
            Preço mensal
          </span>
          <div style={{ textAlign: "right" }}>
            {has(20) ? (
              <div style={{ fontSize: 12, color: brightAccent }}>
                De: <span style={{ textDecoration: "line-through" }}>R$ 300,00</span>{" "}
                por
              </div>
            ) : null}
            <div className="claro-req-board__price-value" style={{ color: accent }}>
              <span className="rs">R$</span>
              <span className="num">99</span>
              <span className="rs">,90</span>
            </div>
            {has(21) ? (
              <div style={{ fontSize: 12, color: brightAccent }}>
                em 10x no cartão
              </div>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          className="claro-req-board__cta"
          style={{ backgroundColor: accent }}
        >
          Eu quero!
        </button>
        <button
          type="button"
          className="claro-req-board__link"
          style={{ color: accent }}
        >
          Saiba mais
        </button>
      </article>

      <button type="button" className="claro-req-board__regs">
        Regulamentos
      </button>

      <div aria-live="polite" className="claro-req-board__status">
        {tags.length > 1
          ? `${tags.length} gatilhos ativos no card`
          : "Selecione itens para compor o card"}
      </div>
    </aside>
  );
}

/**
 * @description Interactive Claro card requirements board (ordem de disposição).
 * @uses —
 * @usedBy ClaroPage
 * @tokens —
 */
export function ClaroRequirementsBoard() {
  const [optionalSelected, setOptionalSelected] = useState(
    () => new Set([18, 19, 20, 21, 27]),
  );

  const selected = useMemo(
    () => new Set([...requiredIds, ...optionalSelected]),
    [optionalSelected],
  );

  const toggleRequirement = (id: number) => {
    if (requiredIds.has(id)) return;
    setOptionalSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="claro-req-board">
      <header className="claro-req-board__header">
        <h3 className="claro-req-board__title">
          Requisitos por ordem de disposição
        </h3>
        <div className="claro-req-board__legend-row">
          <span>
            <strong>( + )</strong>{" "}
            <span>requisitos que podem compor a mesma área</span>
          </span>
          <span>
            <strong>( ⁄ )</strong> <span>apenas 1 requisito por área</span>
          </span>
        </div>
      </header>

      <div className="claro-req-board__grid">
        <OfferCard
          selected={selected}
          productSelected={selected.has(12)}
          onProductToggle={() => toggleRequirement(12)}
        />

        <div className="claro-req-board__lists">
          <RequirementList
            group={groups[0]}
            selected={selected}
            onToggle={toggleRequirement}
          />
          <RequirementList
            group={groups[1]}
            selected={selected}
            onToggle={toggleRequirement}
          />
          <RequirementList
            group={groups[2]}
            selected={selected}
            onToggle={toggleRequirement}
          />
        </div>
      </div>

      <footer className="claro-req-board__footer">
        <div className="claro-req-board__footer-item">
          <span className="claro-req-board__footer-swatch" aria-hidden />
          Preenchido — requisito obrigatório
        </div>
        <div className="claro-req-board__footer-item">
          <span
            className="claro-req-board__footer-swatch is-outline"
            aria-hidden
          />
          Contorno — requisito opcional
        </div>
      </footer>
    </div>
  );
}
