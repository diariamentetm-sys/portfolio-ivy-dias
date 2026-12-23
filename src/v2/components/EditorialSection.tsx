import type { ReactNode } from "react";

type EditorialSectionProps = {
  number?: string;
  title: string;
  children: ReactNode;
};

/**
 * @description Case section in the Petrobras template: mono tag, lowercase title, full-width body.
 */
export function EditorialSection({
  number,
  title,
  children,
}: EditorialSectionProps) {
  const tag = number ? `[ ${number} / ${title} ]` : `[ ${title} ]`;

  return (
    <section
      className="v2-editorial"
      id={number ? `secao-${number}` : undefined}
    >
      <div className="v2-editorial__title">
        <div className="ivy-case-tag">
          <span>{tag}</span>
          <span>{number ? `${number} ↘` : "↘"}</span>
        </div>
        <h2>{title}</h2>
      </div>
      <div className="v2-editorial__body">{children}</div>
    </section>
  );
}
