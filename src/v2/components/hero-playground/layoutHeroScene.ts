import { v2Theme } from "../../tokens/theme";
import {
  sceneBreakpoint,
  type SceneBreakpoint,
} from "./heroStickers";

export type RectPct = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type PlacedNode = {
  id: string;
  x: number;
  y: number;
  widthPct: number;
  rotate: number;
  hidden?: boolean;
};

export type DepoClusterPlace = {
  left: number;
  top: number;
  widthPct: number;
};

export type HeroSceneLayout = {
  breakpoint: SceneBreakpoint;
  nav: Record<"about" | "contact" | "journal", PlacedNode>;
  dog: PlacedNode;
  /** Single composed Depoimentos block (guia). */
  depo: DepoClusterPlace;
};

export type Obstacles = {
  headerBottom: number;
  railRight: number;
  name: RectPct | null;
  roles: RectPct | null;
  scroll: RectPct | null;
  cCorner: { x: number; y: number } | null;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function edges(r: RectPct) {
  return {
    left: r.x - r.w / 2,
    right: r.x + r.w / 2,
    top: r.y - r.h / 2,
    bottom: r.y + r.h / 2,
  };
}

function fromLtrb(
  left: number,
  top: number,
  right: number,
  bottom: number,
  pad = 0,
): RectPct {
  const l = left - pad;
  const t = top - pad;
  const r = right + pad;
  const b = bottom + pad;
  return {
    x: (l + r) / 2,
    y: (t + b) / 2,
    w: Math.max(r - l, 1),
    h: Math.max(b - t, 1),
  };
}

function measureRailRight(board: DOMRect): number {
  const rail = document.querySelector<HTMLElement>(".v2-hero-tool-rail");
  if (!rail) return 0;
  const style = window.getComputedStyle(rail);
  if (style.display === "none" || style.visibility === "hidden") return 0;
  const rr = rail.getBoundingClientRect();
  if (rr.width < 8) return 0;
  return clamp(((rr.right - board.left) / board.width) * 100 + 3, 0, 22);
}

function measureNamePixels(
  boardEl: HTMLElement,
  board: DOMRect,
): RectPct | null {
  const tiles = boardEl.querySelectorAll<HTMLElement>("[data-name-pixel]");
  if (!tiles.length) return null;
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const tile of tiles) {
    const r = tile.getBoundingClientRect();
    left = Math.min(left, r.left);
    top = Math.min(top, r.top);
    right = Math.max(right, r.right);
    bottom = Math.max(bottom, r.bottom);
  }
  if (!Number.isFinite(left)) return null;
  return fromLtrb(
    ((left - board.left) / board.width) * 100,
    ((top - board.top) / board.height) * 100,
    ((right - board.left) / board.width) * 100,
    ((bottom - board.top) / board.height) * 100,
    2,
  );
}

function measureEl(
  board: DOMRect,
  el: HTMLElement | null,
  pad = 1,
): RectPct | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 8 || r.height < 8) return null;
  return fromLtrb(
    ((r.left - board.left) / board.width) * 100,
    ((r.top - board.top) / board.height) * 100,
    ((r.right - board.left) / board.width) * 100,
    ((r.bottom - board.top) / board.height) * 100,
    pad,
  );
}

export function measureHeroObstacles(boardEl: HTMLElement): Obstacles {
  const board = boardEl.getBoundingClientRect();
  if (board.width < 40 || board.height < 40) {
    return {
      headerBottom: 14,
      railRight: 10,
      name: null,
      roles: null,
      scroll: null,
      cCorner: null,
    };
  }

  const header = document.querySelector("header");
  let headerBottom = 12;
  if (header) {
    const hr = header.getBoundingClientRect();
    headerBottom =
      clamp(((hr.bottom - board.top) / board.height) * 100, 8, 26) + 3;
  }

  const name = measureNamePixels(boardEl, board);
  const roles = measureEl(
    board,
    document.querySelector<HTMLElement>(".v2-hero-roles"),
    1,
  );
  const scroll = measureEl(
    board,
    document.querySelector<HTMLElement>(".v2-scroll-indicator"),
    1,
  );

  const lime = v2Theme.colors.lime.toLowerCase();
  const cTiles = Array.from(
    boardEl.querySelectorAll<HTMLElement>("[data-name-pixel]"),
  ).filter(
    (node) => (node.dataset.postitColor ?? "").toLowerCase() === lime,
  );

  let cCorner: { x: number; y: number } | null = null;
  if (cTiles.length) {
    let maxRight = -Infinity;
    let minTop = Infinity;
    for (const tile of cTiles) {
      const r = tile.getBoundingClientRect();
      maxRight = Math.max(maxRight, r.right);
      minTop = Math.min(minTop, r.top);
    }
    cCorner = {
      x: clamp(((maxRight - board.left) / board.width) * 100, 60, 90),
      y: clamp(
        ((minTop - board.top) / board.height) * 100 + 1,
        headerBottom + 2,
        48,
      ),
    };
  }

  return {
    headerBottom,
    railRight: measureRailRight(board),
    name,
    roles,
    scroll,
    cCorner,
  };
}

/**
 * Positions follow the guia-hero:
 * Sobre TL · Contato TR · Depoimentos BL composed block · Entre Jornadas BR.
 */
export function layoutHeroScene(
  boardWidth: number,
  _boardHeight: number,
  obstacles: Obstacles,
): HeroSceneLayout {
  const bp = sceneBreakpoint(boardWidth);
  const rail =
    obstacles.railRight > 0
      ? obstacles.railRight
      : bp === "mobile"
        ? 3
        : 4;
  const header = obstacles.headerBottom;
  const name = obstacles.name ?? { x: 50, y: 42, w: 56, h: 28 };
  const nameE = edges(name);
  const rolesE = obstacles.roles ? edges(obstacles.roles) : null;
  const scrollTop = obstacles.scroll ? edges(obstacles.scroll).top : 90;

  const size = {
    about: bp === "mobile" ? 13 : bp === "tablet" ? 10 : 9,
    contact: bp === "mobile" ? 14 : bp === "tablet" ? 11 : 10,
    journal: bp === "mobile" ? 13 : bp === "tablet" ? 10 : 9,
    dog: bp === "mobile" ? 6.5 : bp === "tablet" ? 5 : 4.5,
  };

  /* —— Sobre (guia TL) —— */
  const aboutHalf = size.about * 0.55;
  let aboutX = rail + aboutHalf + 2;
  let aboutY = header + aboutHalf * 0.8;
  const leftGutter = nameE.left - rail;
  if (leftGutter > size.about + 4) {
    aboutX = rail + leftGutter * 0.4;
  }
  aboutX = clamp(aboutX, rail + aboutHalf + 1, nameE.left - aboutHalf - 2);
  aboutY = clamp(aboutY, header + aboutHalf * 0.7, nameE.top - aboutHalf - 2);

  /* —— Contato (guia TR) —— */
  const contactHalf = size.contact * 0.55;
  let contactX = 100 - contactHalf - 2;
  let contactY = header + contactHalf + 1.2;
  contactX = clamp(contactX, nameE.right + contactHalf + 1, 95);
  contactY = clamp(contactY, header + contactHalf + 0.8, nameE.top - 2);

  /* —— Dog on C —— */
  const dog = {
    id: "cao",
    x: obstacles.cCorner?.x ?? clamp(nameE.right - 1, 62, 88),
    y: obstacles.cCorner?.y ?? clamp(nameE.top + 2, header + 4, 46),
    widthPct: size.dog,
    rotate: 10,
  };
  if (Math.hypot(dog.x - contactX, dog.y - contactY) < size.contact * 0.85) {
    dog.x = clamp(dog.x - 4, 58, 82);
    dog.y = clamp(dog.y + 3, header + 4, 48);
  }

  /*
   * Depoimentos composed block (guia BL):
   * left of the name/roles, below Sobre — width shrinks to stay on-canvas.
   */
  const rolesLeft = rolesE ? rolesE.left : 32;
  const depoLeft = rail + 1.5;
  const idealWidth = bp === "mobile" ? 34 : bp === "tablet" ? 28 : 24;
  const maxWidth = Math.max(18, rolesLeft - depoLeft - 1);
  const depoWidth = Math.min(idealWidth, maxWidth);
  /* Prefer the band under the name / left of roles (guia mid-left). */
  const depoTop = clamp(
    Math.max(aboutY + size.about * 0.55 + 2, nameE.bottom + 1),
    header + 24,
    Math.min(rolesE ? rolesE.top - depoWidth * 0.55 : 58, scrollTop - depoWidth * 0.8 - 4),
  );

  /* —— Entre Jornadas (guia BR) —— */
  const journalHalf = size.journal * 0.55;
  const journalX = 100 - journalHalf - 2.5;
  const journalY = clamp(74, 68, 80);

  return {
    breakpoint: bp,
    nav: {
      about: {
        id: "about",
        x: aboutX,
        y: aboutY,
        widthPct: size.about,
        rotate: -8,
      },
      contact: {
        id: "contact",
        x: contactX,
        y: contactY,
        widthPct: size.contact,
        rotate: 4,
      },
      journal: {
        id: "journal",
        x: journalX,
        y: journalY,
        widthPct: size.journal,
        rotate: 6,
      },
    },
    dog,
    depo: {
      left: depoLeft,
      top: depoTop,
      widthPct: depoWidth,
    },
  };
}
