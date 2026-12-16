import { BlueprintCarouselScroll } from "./BlueprintCarouselScroll";
import { SCRATCH_STICKY_CYANS } from "./WorkshopCraft";

export type EmotionalCurveStep = {
  n: string;
  emotion: string;
  title: string;
  body: string;
  pain: string;
  /** 0 = lowest emotion · 1 = highest */
  level: number;
  emoji: string;
};

type EmotionalCurveJourneyProps = {
  title: string;
  painLabel: string;
  steps: readonly EmotionalCurveStep[];
  stickyColors?: readonly string[];
};

function stickyStyle(index: number, palette: readonly string[]) {
  const color = palette[index % palette.length];
  const rotate = (index % 2 === 0 ? -0.9 : 1.1) + (index % 3) * 0.2;
  return {
    backgroundColor: color,
    ["--sticky-rotate" as string]: `${rotate}deg`,
  };
}

/**
 * @description As-Is emotional curve + pain cards — workshop journey voice.
 * @uses BlueprintCarouselScroll | SCRATCH_STICKY_CYANS
 * @usedBy UnileverPage
 */
export function EmotionalCurveJourney({
  title,
  painLabel,
  steps,
  stickyColors = SCRATCH_STICKY_CYANS,
}: EmotionalCurveJourneyProps) {
  const count = steps.length;
  const padX = 8;
  const padY = 14;
  const plotW = 100 - padX * 2;
  const plotH = 100 - padY * 2;
  const xs = steps.map((_, i) => padX + (i / Math.max(count - 1, 1)) * plotW);
  const ys = steps.map(
    (step) => padY + (1 - Math.min(1, Math.max(0, step.level))) * plotH,
  );

  const linePath = xs
    .map((x, i) => `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${ys[i].toFixed(2)}`)
    .join(" ");

  const guideLevels = [0.15, 0.5, 0.85];
  const noteCol = "13.5rem";
  const noteColumns = `repeat(${count}, ${noteCol})`;
  const trackWidth = `calc(${count} * ${noteCol} + ${(count - 1) * 0.85}rem)`;
  const curveColor = stickyColors[6] ?? "#00BCD4";

  return (
    <div className="emotional-curve">
      <h3 className="emotional-curve__title">{title}</h3>

      <div className="emotional-curve__board">
        <BlueprintCarouselScroll className="emotional-curve__scroll">
          <div className="emotional-curve__track" style={{ width: trackWidth }}>
            <div className="emotional-curve__graph" aria-hidden>
              <svg
                className="emotional-curve__svg"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                {guideLevels.map((level) => {
                  const y = padY + (1 - level) * plotH;
                  return (
                    <line
                      key={level}
                      className="emotional-curve__guide"
                      x1={padX}
                      x2={100 - padX}
                      y1={y}
                      y2={y}
                    />
                  );
                })}
                <path
                  className="emotional-curve__line"
                  d={linePath}
                  style={{ stroke: curveColor }}
                />
              </svg>

              {steps.map((step, index) => (
                <div
                  key={`node-${step.n}`}
                  className="emotional-curve__node"
                  style={{
                    left: `${xs[index]}%`,
                    top: `${ys[index]}%`,
                  }}
                >
                  <span
                    className="emotional-curve__emoji"
                    style={{
                      backgroundColor: stickyColors[index % stickyColors.length],
                      borderColor: curveColor,
                    }}
                  >
                    {step.emoji}
                  </span>
                </div>
              ))}
            </div>

            <div
              className="emotional-curve__nums"
              style={{ gridTemplateColumns: noteColumns }}
              aria-hidden
            >
              {steps.map((step) => (
                <span key={`num-${step.n}`} className="emotional-curve__num">
                  {step.n}
                </span>
              ))}
            </div>

            <ol
              className="emotional-curve__cards"
              style={{ gridTemplateColumns: noteColumns }}
            >
              {steps.map((step, index) => (
                <li key={step.n} className="emotional-curve__card-wrap">
                  <article
                    className="emotional-curve__card"
                    style={stickyStyle(index, stickyColors)}
                  >
                    <p className="emotional-curve__emotion">
                      {step.n} · {step.emotion}
                    </p>
                    <h4 className="emotional-curve__card-title">{step.title}</h4>
                    <p className="emotional-curve__card-body">{step.body}</p>
                    <div className="emotional-curve__pain">
                      <p className="emotional-curve__pain-label">{painLabel}</p>
                      <p className="emotional-curve__pain-body">{step.pain}</p>
                    </div>
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </BlueprintCarouselScroll>
      </div>
    </div>
  );
}
