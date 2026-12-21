import { useEffect, useMemo } from "react";
import { useApprovedTestimonials } from "../../data/approvedTestimonialsStore";
import { v2Theme } from "../../tokens/theme";

type PresencePeer = {
  name: string;
  color: string;
  /** CSS animation name — distinct roam paths so peers don't stack. */
  orbit: "a" | "b" | "c" | "d";
  durationSec: number;
  delaySec: number;
};

const PEERS: PresencePeer[] = [
  {
    name: "Vinicius",
    color: v2Theme.colors.lime,
    orbit: "a",
    durationSec: 9,
    delaySec: 0,
  },
  {
    name: "Julliane",
    color: v2Theme.colors.pink,
    orbit: "b",
    durationSec: 11,
    delaySec: -2,
  },
  {
    name: "Thiago",
    color: "#C5B4E3",
    orbit: "c",
    durationSec: 10,
    delaySec: -4,
  },
  {
    name: "João",
    color: v2Theme.colors.orange,
    orbit: "d",
    durationSec: 12,
    delaySec: -6,
  },
];

function boardPeers(approvedTestimonials: readonly { id: string; name: string }[]) {
  return [
    ...PEERS.map((peer) => ({ ...peer, id: peer.orbit, offset: 0 })),
    ...approvedTestimonials.map((item, index) => {
      const orbit = PEERS[index % PEERS.length];
      return {
        ...orbit,
        id: `testimonial:${item.id}`,
        name: item.name,
        offset: 36 + index * 18,
        delaySec: orbit.delaySec - 1.5,
      };
    }),
  ];
}

function CursorPointer({ color }: { color: string }) {
  return (
    <svg
      width="18"
      height="22"
      viewBox="0 0 18 22"
      aria-hidden
      style={{
        display: "block",
        filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.25))",
      }}
    >
      <path
        d="M1.2 1.1 16.4 10.2 9.6 12.1 6.8 20.4 1.2 1.1Z"
        fill={color}
        stroke="#111"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * @description Hero-only peer presence (workshop roam). Local “euzinho” lives in V2PresenceCursor.
 * @listens CustomEvent v2-board-nudge — short hop when toys land nearby
 */
export function BoardPresence() {
  const approvedTestimonials = useApprovedTestimonials();
  const peers = useMemo(
    () => boardPeers(approvedTestimonials),
    [approvedTestimonials],
  );

  useEffect(() => {
    const onNudge = () => {
      const root = document.querySelector(".v2-board-presence");
      if (!root) return;
      root.querySelectorAll<HTMLElement>(".v2-board-presence__cursor").forEach(
        (cursor, index) => {
          cursor.classList.remove("v2-board-presence__cursor--nudge");
          // Retrigger CSS animation
          void cursor.offsetWidth;
          cursor.style.setProperty("--nudge-delay", `${index * 40}ms`);
          cursor.classList.add("v2-board-presence__cursor--nudge");
        },
      );
    };
    window.addEventListener("v2-board-nudge", onNudge);
    return () => window.removeEventListener("v2-board-nudge", onNudge);
  }, []);

  return (
    <div
      className="v2-board-presence"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 120,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      {peers.map((peer) => (
        <div
          key={peer.id}
          className={`v2-board-presence__orbit v2-board-presence__orbit--${peer.orbit}`}
          style={{
            ["--presence-duration" as string]: `${peer.durationSec}s`,
            ["--presence-delay" as string]: `${peer.delaySec}s`,
            translate: peer.offset ? `min(${peer.offset}px, 28cqw) 0` : undefined,
          }}
        >
          <div className="v2-board-presence__cursor">
            <CursorPointer color={peer.color} />
            <span
              className="v2-board-presence__label"
              style={{ background: peer.color }}
            >
              {peer.name}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
