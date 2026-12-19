import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
  type MouseEvent,
  type RefObject,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLocalizedPath } from "../../../i18n/useLocalizedPath";
import {
  HERO_REF_HEIGHT,
  HERO_REF_WIDTH,
  layoutBoxStyle,
} from "../../data/heroLayout";
import {
  getResponsiveHeroElement,
  PRESENCE_SLOTS,
} from "../../data/heroResponsiveLayout";
import { useHeroBreakpoint } from "../../hooks/useHeroBreakpoint";
import { rememberHomeOrigin } from "../../motion/homeOriginReturn";
import { samePath } from "../../motion/samePath";
import { isBoardHandoffColor } from "../../motion/navPostitZoom";
import { releaseNavVeil } from "../../motion/navVeil";
import { CircleReveal } from "../CircleReveal";
import { DepoimentosCluster } from "./DepoimentosCluster";
import type { PendingTestimonial } from "./workshopCluster";
import {
  HERO_NAV_CLUSTERS,
  type HeroStickerClusterDef,
  type HeroStickerNavKey,
} from "./heroStickers";

type ZoomState = {
  color: string;
  to: string;
  origin: { x: number; y: number };
};

type HeroStickerClustersProps = {
  locale: "pt" | "en";
  boardRef: RefObject<HTMLElement | null>;
  pendingTestimonials: readonly PendingTestimonial[];
  showPendingTarget: boolean;
};

/** Map nav cluster → JSON element ids for sticker + handwritten label. */
const NAV_BOX_IDS = {
  about: { sticker: "about-hamster", label: "about-label" },
  contact: { sticker: "contact-person", label: "contact-label" },
  journal: { sticker: "journeys-sticker", label: "journeys-label" },
} as const;

function setPresenceSlots(
  board: HTMLElement,
  breakpoint: "mobile" | "tablet" | "desktop",
) {
  const slots = PRESENCE_SLOTS[breakpoint];
  const keys = ["a", "b", "c", "d"] as const;
  const targets = [
    board,
    board.querySelector<HTMLElement>(".v2-board-presence"),
  ].filter(Boolean) as HTMLElement[];
  keys.forEach((key, index) => {
    const slot = slots[index] ?? slots[0];
    targets.forEach((target) => {
      target.style.setProperty(`--v2-presence-${key}-x`, `${slot.x}%`);
      target.style.setProperty(`--v2-presence-${key}-y`, `${slot.y}%`);
    });
  });
}

/**
 * @description Guia stickers placed from hero-layout.json absolute boxes.
 * layoutTransform = left/top/width/height; motionTransform = inner only.
 */
export function HeroStickerClusters({
  locale,
  boardRef,
  pendingTestimonials,
  showPendingTarget,
}: HeroStickerClustersProps) {
  const lp = useLocalizedPath();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const breakpoint = useHeroBreakpoint(boardRef);
  const [zoom, setZoom] = useState<ZoomState | null>(null);
  const clearZoom = useCallback(() => setZoom(null), []);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    setPresenceSlots(board, breakpoint);
  }, [boardRef, breakpoint]);

  const startNav = (
    event: MouseEvent<HTMLElement>,
    _key: HeroStickerNavKey,
    href: string,
    color: string,
    sourceEl: HTMLElement,
  ) => {
    if (zoom) return;
    event.preventDefault();

    const to = lp(href);
    if (samePath(pathname, to)) return;

    if (_key === "about" || _key === "contact") {
      rememberHomeOrigin();
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Same board surface as home — circle wipe is invisible gray for ~1s. */
    if (reduced || isBoardHandoffColor(color)) {
      releaseNavVeil(0);
      navigate(to);
      return;
    }

    const rect = sourceEl.getBoundingClientRect();
    setZoom({
      color,
      to,
      origin: {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      },
    });
  };

  const onClusterActivate = (
    event: MouseEvent<HTMLButtonElement>,
    cluster: HeroStickerClusterDef,
  ) => {
    event.stopPropagation();
    startNav(
      event,
      cluster.id,
      cluster.href,
      cluster.color,
      event.currentTarget,
    );
  };

  return (
    <>
      <div className="v2-hero-stickers" aria-hidden={false}>
        {HERO_NAV_CLUSTERS.map((cluster) => {
          const ids = NAV_BOX_IDS[cluster.id as keyof typeof NAV_BOX_IDS];
          if (!ids) return null;
          const sticker = getResponsiveHeroElement(ids.sticker, breakpoint);
          const labelEl = getResponsiveHeroElement(ids.label, breakpoint);
          if (!sticker || !labelEl) return null;
          const label = cluster.label[locale];
          const labelDisplay =
            cluster.id === "journal"
              ? locale === "en"
                ? "BETWEEN\nJOURNEYS"
                : "ENTRE\nJORNADAS"
              : label;
          /* Mobile/tablet: pin titles under stickers. */
          const pinUnderSticker =
            (cluster.id === "about" || cluster.id === "contact") &&
            breakpoint !== "desktop";
          /* ~5 CSS px on a tall mobile plane ≈ 4 design units of 641. */
          const labelGapDesign = 4;
          const isJournal = cluster.id === "journal";
          /* Journal is always two lines — pin left of sticker, bottom-aligned,
             so Caveat never sits under the sticker against the plane clip. */
          const journalLabelH = Math.max(labelEl.box.h, 88);
          const journalLabelY = Math.min(
            Math.max(8, sticker.box.y + sticker.box.h - journalLabelH),
            HERO_REF_HEIGHT - journalLabelH - 12,
          );
          const labelStyle: CSSProperties = isJournal
            ? {
                ...layoutBoxStyle(
                  {
                    x: sticker.box.x,
                    y: journalLabelY,
                    w: Math.max(labelEl.box.w, sticker.box.w),
                    h: journalLabelH,
                  },
                  labelEl.layer,
                ),
                left: `${((sticker.box.x - 6) / HERO_REF_WIDTH) * 100}%`,
                width: "max-content",
                maxWidth: "none",
                height: "auto",
                textAlign: "right",
                transform: `translateX(-100%) rotate(${cluster.labelRotate}deg)`,
                transformOrigin: "right bottom",
                overflow: "visible",
              }
            : pinUnderSticker
              ? {
                  ...layoutBoxStyle(
                    {
                      x: sticker.box.x + sticker.box.w / 2,
                      y: sticker.box.y + sticker.box.h + labelGapDesign,
                      w: sticker.box.w,
                      h: labelEl.box.h,
                    },
                    labelEl.layer,
                  ),
                  left: `${((sticker.box.x + sticker.box.w / 2) / HERO_REF_WIDTH) * 100}%`,
                  width: "max-content",
                  textAlign: "center",
                  transform: `translateX(-50%) rotate(${cluster.labelRotate}deg)`,
                  transformOrigin: "center top",
                }
              : {
                  ...layoutBoxStyle(labelEl.box, labelEl.layer),
                  transform: `rotate(${cluster.labelRotate}deg)`,
                  transformOrigin: "center center",
                };

          return (
            <div key={cluster.id} className="v2-hero-sticker-nav">
              <div
                className="v2-hero-layout-slot"
                style={layoutBoxStyle(sticker.box, sticker.layer, {
                  pointerEvents: "auto",
                })}
              >
                <button
                  type="button"
                  className="v2-hero-sticker-hit v2-hero-sticker-motion"
                  aria-label={label}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => onClusterActivate(event, cluster)}
                >
                  <img
                    src={cluster.src}
                    alt=""
                    draggable={false}
                    className="v2-hero-sticker-img"
                  />
                </button>
              </div>
              <span
                className={`v2-hero-sticker-label v2-hero-sticker-label--plane${
                  isJournal ? " v2-hero-sticker-label--journal" : ""
                }`}
                aria-hidden
                style={labelStyle}
              >
                {labelDisplay}
              </span>
            </div>
          );
        })}

        <DepoimentosCluster
          locale={locale}
          breakpoint={breakpoint}
          pending={pendingTestimonials}
          showPendingTarget={showPendingTarget}
        />
      </div>

      {zoom ? (
        <CircleReveal
          color={zoom.color}
          to={zoom.to}
          origin={zoom.origin}
          mode="expand"
          onDone={clearZoom}
        />
      ) : null}
    </>
  );
}
