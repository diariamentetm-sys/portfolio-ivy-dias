import { useState } from "react";
import { CaseImage } from "./CaseBlocks";
import { useLocale } from "../../i18n/LocaleContext";
import "./CaseMacbook.css";

export function CaseMacbook({ src, alt, width, height, fitHeight = false }: {
  src: string; alt: string; width: number; height: number; fitHeight?: boolean;
}) {
  const { locale } = useLocale();
  const [part, setPart] = useState(0);
  const count = height > width * .85 ? Math.ceil(height * 1.6 / width) : 1;
  return (
    <div className="case-mac" style={fitHeight ? ({ "--mac-ratio": `${width} / ${height}` } as import("react").CSSProperties) : undefined}>
      <div className="case-mac-lid" style={{ "--mac-y": count > 1 ? (100 * part / (count - 1)) + "%" : "50%" } as import("react").CSSProperties}>
        <CaseImage className={count > 1 ? "mac-screen mac-long" : "mac-screen"}
          src={src} alt={alt} width={width} height={height} zoomable />
      </div>
      <div className="case-mac-base" aria-hidden="true" />
      {count > 1 && (
        <div className="mac-parts" role="group" aria-label={alt}>
          {Array.from({ length: count }, (_, i) => (
            <button type="button" key={i} aria-pressed={i === part} onClick={() => setPart(i)}>
              {locale === "pt" ? "Parte" : "Part"} {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
