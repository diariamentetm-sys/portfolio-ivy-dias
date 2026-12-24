import { useState } from "react";

const BRAND_ROWS = [
  [
    { name: "Petrobras", src: "/images/v2/brands/petrobras.webp" },
    { name: "TSE", src: "/images/v2/brands/tse.png" },
    { name: "Claro", src: "/images/v2/brands/claro.webp" },
    { name: "Banco PAN", src: "/images/v2/brands/pan.png" },
    { name: "Genial Investimentos", src: "/images/v2/brands/genial.png" },
    { name: "Banco BV", src: "/images/v2/brands/bv.webp" },
  ],
  [
    { name: "Santander", src: "/images/v2/brands/santander.webp" },
    { name: "Bradesco", src: "/images/v2/brands/bradesco.png" },
    { name: "Unilever", src: "/images/v2/brands/unilever.png" },
    { name: "ALE", src: "/images/v2/brands/ale.png" },
    { name: "Raízen", src: "/images/v2/brands/raizen.webp" },
    { name: "Ultracargo", src: "/images/v2/brands/ultracargo.png" },
  ],
] as const;

type BrandMarqueeProps = {
  label: string;
};

/**
 * @description Two rotating brand rows with a pause control.
 * @usedBy V2AboutPage
 */
export function BrandMarquee({ label }: BrandMarqueeProps) {
  const [paused, setPaused] = useState(false);

  return (
    <button
      type="button"
      className={paused ? "ivy-brand-logos is-paused" : "ivy-brand-logos"}
      aria-label={label}
      aria-pressed={paused}
      onClick={() => setPaused((value) => !value)}
    >
      {BRAND_ROWS.map((row, rowIndex) => (
        <span className="ivy-brand-logos__track" key={rowIndex === 0 ? "forward" : "reverse"}>
          {[0, 1].map((copy) => (
            <span key={copy} aria-hidden={copy === 1 ? true : undefined}>
              {row.map((brand) => (
                <img
                  key={`${copy}-${brand.name}`}
                  src={brand.src}
                  alt={copy === 0 ? brand.name : ""}
                  loading="eager"
                  decoding="async"
                />
              ))}
            </span>
          ))}
        </span>
      ))}
    </button>
  );
}
