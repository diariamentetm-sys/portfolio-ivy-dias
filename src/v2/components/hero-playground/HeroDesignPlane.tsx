import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import {
  containPlaneScale,
  HERO_DESKTOP_MIN,
  HERO_REF_HEIGHT,
  HERO_REF_WIDTH,
} from "../../data/heroLayout";

type HeroDesignPlaneProps = {
  children: ReactNode;
  /** Expose the scaled plane node for sticker/name measurement. */
  planeRef?: Ref<HTMLDivElement>;
};

/**
 * @description 1366×641 hero coordinate space, scaled with contain so sticker
 * ratios stay locked. Below desktop minWidth the plane fills fluidly via %.
 */
export function HeroDesignPlane({ children, planeRef }: HeroDesignPlaneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [desktop, setDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.innerWidth >= HERO_DESKTOP_MIN
      : true,
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const measure = () => {
      const wide = window.innerWidth >= HERO_DESKTOP_MIN;
      setDesktop(wide);
      const rect = host.getBoundingClientRect();
      setScale(containPlaneScale(rect.width, rect.height));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const shellW = HERO_REF_WIDTH * scale;
  const shellH = HERO_REF_HEIGHT * scale;

  return (
    <div ref={hostRef} className="hero-design-plane-host">
      {desktop ? (
        <div
          className="hero-design-plane-shell"
          style={{ width: shellW, height: shellH }}
        >
          <div
            ref={planeRef ?? undefined}
            className="hero-design-plane"
            data-hero-plane="locked"
            style={{
              width: HERO_REF_WIDTH,
              height: HERO_REF_HEIGHT,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            {children}
          </div>
        </div>
      ) : (
        <div
          ref={planeRef ?? undefined}
          className="hero-design-plane hero-design-plane--fluid"
          data-hero-plane="fluid"
        >
          {children}
        </div>
      )}
    </div>
  );
}
