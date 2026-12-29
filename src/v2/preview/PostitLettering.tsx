import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { layoutIvyDc } from "./glyphs";
import {
  LETTERING_BOUNDS,
  LETTERING_PIECES,
  LETTERING_REF,
} from "./letteringPieces";

type PostitLetteringProps = {
  width: number;
};

type LetteringPlacement = {
  scale: number;
  originX: number;
  originY: number;
};

const BOUNDS_CENTER_X = LETTERING_BOUNDS.x + LETTERING_BOUNDS.w / 2;
const BOUNDS_CENTER_Y = LETTERING_BOUNDS.y + LETTERING_BOUNDS.h / 2;

function measurePlacement(): LetteringPlacement {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  let scale = Math.min(
    viewportWidth / LETTERING_REF.width,
    viewportHeight / LETTERING_REF.height,
  );

  const header = document.querySelector<HTMLElement>(".preview-v2__header");
  const subtitle = document.querySelector<HTMLElement>(".preview-v2__subtitle");
  const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
  const subtitleTop = subtitle?.getBoundingClientRect().top ?? viewportHeight;
  const available = Math.max(120, subtitleTop - headerBottom - 16);
  const fitted = available / LETTERING_BOUNDS.h;
  if (fitted < scale) scale = fitted;

  if (viewportWidth < 860) {
    const readable = Math.min(
      (viewportWidth - 24) / LETTERING_BOUNDS.w,
      available / LETTERING_BOUNDS.h,
    );
    scale = Math.min(readable, Math.max(scale, readable));
  }

  let originX = viewportWidth * (BOUNDS_CENTER_X / LETTERING_REF.width) - BOUNDS_CENTER_X * scale;
  let originY = viewportHeight * (BOUNDS_CENTER_Y / LETTERING_REF.height) - BOUNDS_CENTER_Y * scale;

  const top = LETTERING_BOUNDS.y * scale + originY;
  const bottom = (LETTERING_BOUNDS.y + LETTERING_BOUNDS.h) * scale + originY;
  if (top < headerBottom + 8) originY += headerBottom + 8 - top;
  if (bottom > subtitleTop - 8) originY -= bottom - (subtitleTop - 8);

  return { scale, originX, originY };
}

export function PostitLettering({ width }: PostitLetteringProps) {
  const layout = layoutIvyDc();
  const unit = width / layout.width;
  const tile = unit * 1.06;
  const spacerHeight = layout.height * unit + tile * 0.15;
  const [placement, setPlacement] = useState<LetteringPlacement>(() => ({
    scale: 1,
    originX: 0,
    originY: 0,
  }));
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setHost(document.querySelector<HTMLElement>(".preview-v2"));
    const update = () => setPlacement(measurePlacement());
    update();
    window.addEventListener("resize", update);
    const subtitle = document.querySelector(".preview-v2__subtitle");
    const observer = new ResizeObserver(update);
    if (subtitle) observer.observe(subtitle);
    return () => {
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, []);

  const layer = (
      <div
        className="preview-v2__lettering"
        style={{
          left: placement.originX,
          top: placement.originY,
          width: LETTERING_REF.width * placement.scale,
          height: LETTERING_REF.height * placement.scale,
        }}
        aria-hidden="true"
      >
        {LETTERING_PIECES.map((piece) => (
          <img
            key={piece.id}
            className="preview-v2__paper"
            src={piece.src}
            alt=""
            draggable={false}
            data-lettering-tile=""
            data-lettering-id={piece.id}
            data-letter={piece.glyph}
            data-paper={piece.z}
            data-rotate="0"
            data-paper-src={piece.src}
            style={{
              left: piece.x * placement.scale,
              top: piece.y * placement.scale,
              width: piece.w * placement.scale,
              height: piece.h * placement.scale,
              zIndex: piece.z,
            }}
          />
        ))}
      </div>
  );

  return (
    <>
      <div
        className="preview-v2__lettering-spacer"
        style={{ width, height: spacerHeight }}
        aria-hidden="true"
      />
      {host ? createPortal(layer, host) : null}
    </>
  );
}
