import type { MouseEvent } from "react";

type ScrollIndicatorProps = {
  label: string;
  targetId?: string;
};

/**
 * @description Discrete scroll cue for the v2 hero — soft pulse when motion allowed.
 */
export function ScrollIndicator({
  label,
  targetId = "work",
}: ScrollIndicatorProps) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById(targetId);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (typeof history !== "undefined") {
      history.replaceState(null, "", `#${targetId}`);
    }
  };

  return (
    <a
      href={`#${targetId}`}
      className="v2-scroll-cue v2-scroll-indicator"
      onClick={onClick}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        fontSize: 12,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        textAlign: "center",
        lineHeight: 1.3,
        opacity: 0.7,
        minHeight: 44,
        maxWidth: "100%",
        justifyContent: "center",
      }}
    >
      <span style={{ whiteSpace: "pre-line" }}>{label}</span>
      <span
        aria-hidden="true"
        className="v2-scroll-cue__line"
        style={{ width: 1, height: 28, background: "currentColor" }}
      />
    </a>
  );
}
