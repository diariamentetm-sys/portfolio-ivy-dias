const BRANDS = [
  { name: "Petrobras", src: "/images/v2/brands/petrobras.webp" },
  { name: "TSE", src: "/images/v2/brands/tse.png" },
  { name: "Claro", src: "/images/v2/brands/claro.webp" },
  { name: "Banco PAN", src: "/images/v2/brands/pan.png", tone: "ink" as const },
  { name: "Genial Investimentos", src: "/images/v2/brands/genial.png" },
  { name: "Banco BV", src: "/images/v2/brands/bv.webp" },
  { name: "Santander", src: "/images/v2/brands/santander.webp" },
  { name: "Bradesco", src: "/images/v2/brands/bradesco.png" },
  { name: "Unilever", src: "/images/v2/brands/unilever.png" },
  { name: "ALE", src: "/images/v2/brands/ale.png" },
  { name: "Raízen", src: "/images/v2/brands/raizen.webp" },
  { name: "Ultracargo", src: "/images/v2/brands/ultracargo.png" },
] as const;

type BrandMarqueeProps = {
  /** Accessible name for the strip (e.g. brands label). */
  label: string;
};

/**
 * @description Full-bleed black strip with infinite white brand logos.
 * @usedBy V2AboutPage
 */
export function BrandMarquee({ label }: BrandMarqueeProps) {
  return (
    <div className="v2-brand-marquee" role="region" aria-label={label}>
      <div className="v2-brand-marquee__viewport">
        <div className="v2-brand-marquee__track">
          <ul className="v2-brand-marquee__group">
            {BRANDS.map((brand) => (
              <li
                key={`a-${brand.name}`}
                className={`v2-brand-marquee__item${"tone" in brand && brand.tone === "ink" ? " v2-brand-marquee__item--ink" : ""}`}
              >
                <img src={brand.src} alt={brand.name} loading="eager" decoding="async" />
              </li>
            ))}
          </ul>
          <ul className="v2-brand-marquee__group" aria-hidden="true">
            {BRANDS.map((brand) => (
              <li
                key={`b-${brand.name}`}
                className={`v2-brand-marquee__item${"tone" in brand && brand.tone === "ink" ? " v2-brand-marquee__item--ink" : ""}`}
              >
                <img src={brand.src} alt="" loading="eager" decoding="async" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
