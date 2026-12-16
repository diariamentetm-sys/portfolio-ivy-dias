/** Sticky fills — same analogous greens as Product Canvas. */
const STICKY_GREENS = [
  "#E8F5A0",
  "#D4ED6E",
  "#C8E66B",
  "#B5DB55",
  "#A3CF45",
  "#C5E1A5",
  "#DCE775",
  "#CDDC39",
  "#AED581",
  "#9CCC65",
  "#8BC34A",
  "#7CB342",
] as const;

export type SequencerWave = {
  n: string;
  title: string;
  items: readonly string[];
  milestone?: string;
};

type FeatureSequencerProps = {
  title?: string;
  waves: readonly SequencerWave[];
  /** Optional sticky palette (defaults to Product Canvas greens). */
  stickyColors?: readonly string[];
};

/**
 * @description Feature Sequencer board — numbered waves + stickies (Product Canvas voice).
 */
export function FeatureSequencer({
  title,
  waves,
  stickyColors = STICKY_GREENS,
}: FeatureSequencerProps) {
  let stickyIndex = 0;
  const palette =
    stickyColors.length > 0 ? stickyColors : STICKY_GREENS;

  return (
    <div className="feature-sequencer">
      {title ? (
        <h3 className="feature-sequencer__title">{title}</h3>
      ) : null}

      <div className="feature-sequencer__board">
        {waves.map((wave, waveIndex) => {
          const items = wave.items.map((item) => {
            const color = palette[stickyIndex % palette.length];
            const rotate =
              (stickyIndex % 2 === 0 ? -1.2 : 1.4) + (stickyIndex % 3) * 0.3;
            stickyIndex += 1;
            return { item, color, rotate };
          });

          return (
            <div key={wave.n} className="feature-sequencer__wave">
              <div className="feature-sequencer__wave-head">
                <span className="feature-sequencer__num" aria-hidden>
                  {waveIndex + 1}
                </span>
                <div className="feature-sequencer__wave-meta">
                  <p className="feature-sequencer__wave-label">{wave.n}</p>
                  <h4 className="feature-sequencer__wave-title">{wave.title}</h4>
                </div>
              </div>

              <div className="feature-sequencer__track">
                <div className="feature-sequencer__line" aria-hidden />
                <ul className="feature-sequencer__cards">
                  {items.map(({ item, color, rotate }) => (
                    <li key={item}>
                      <div
                        className="feature-sequencer__sticky"
                        style={{
                          backgroundColor: color,
                          ["--sticky-rotate" as string]: `${rotate}deg`,
                        }}
                      >
                        <p>{item}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                {wave.milestone ? (
                  <span className="feature-sequencer__milestone">
                    {wave.milestone}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
