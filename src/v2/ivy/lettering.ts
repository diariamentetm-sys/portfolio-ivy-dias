import { LETTERING_PIECES } from "../preview/letteringPieces";

export type LetterPoint = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  src: string;
  green?: boolean;
};

export type LetterShape = {
  pts: LetterPoint[];
  width: number;
  height: number;
};

const GLYPHS: Record<string, string> = {
  a: "0e110f110f",
  b: "10101e1111111e",
  c: "0f1010100f",
  d: "01010f1111110f",
  e: "0e111f100f",
  f: "0304040e040404",
  g: "0f1111110f010e",
  h: "10101e11111111",
  i: "04000404040404",
  j: "010001010101010e",
  k: "101011121c1211",
  l: "04040404040403",
  m: "1b15151515",
  n: "1e11111111",
  o: "0e1111110e",
  p: "1e1111111e1010",
  q: "0f1111110f0101",
  r: "0f10101010",
  s: "0f100e011e",
  t: "04041f04040403",
  u: "111111110f",
  v: "1111110a04",
  w: "111115151b",
  x: "110a040a11",
  y: "111111110f010e",
  z: "1f0204081f",
  "0": "0e1111110e",
  "1": "040c0404040e",
  "2": "0e110204081f",
  "3": "1e010e01111e",
  "4": "02060a121f02",
  "5": "1f101e01111e",
  "6": "0e101e11110e",
  "7": "1f0102040404",
  "8": "0e110e110e",
  "9": "0e11110f010e",
};

const NOTE_SRCS = [0, 1, 2, 3, 4, 5].map((index) => `/ivy/notes/n${index}.png`);
const GREEN_SRC = "/ivy/notes/n6.png";

function normalizeDisplayName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function wrapName(name: string): string[] {
  const compact = name.replace(/ /g, "");
  if (compact.length <= 12) return [name];
  const words = name.split(" ");
  if (words.length === 1) {
    const mid = Math.ceil(words[0].length / 2);
    return [words[0].slice(0, mid), words[0].slice(mid)];
  }
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.replace(/ /g, "").length > 12 && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function letteringLine(text: string, lineIndex: number, startIndex: number): {
  pts: LetterPoint[];
  width: number;
} {
  const pts: LetterPoint[] = [];
  let x = 0;
  for (const char of text) {
    if (char === " ") {
      x += 2;
      continue;
    }
    const rows = GLYPHS[char]?.match(/../g);
    if (!rows) {
      pts.push({
        id: `missing-${lineIndex}-${x}`,
        x,
        y: lineIndex * 10 + 6,
        w: 1,
        h: 1,
        r: 0,
        src: NOTE_SRCS[(startIndex + pts.length) % NOTE_SRCS.length],
      });
      x += 2;
      continue;
    }
    const start = rows.length === 5 || "gpqy".includes(char) ? 2 : 0;
    const cells: Array<[number, number]> = [];
    rows.forEach((value, y) => {
      for (let column = 0; column < 5; column += 1) {
        if (Number.parseInt(value, 16) & (16 >> column)) {
          cells.push([column, y + start]);
        }
      }
    });
    if (cells.length === 0) continue;
    const left = Math.min(...cells.map((cell) => cell[0]));
    cells.forEach(([column, y], cellIndex) => {
      pts.push({
        id: `${lineIndex}-${char}-${x}-${cellIndex}`,
        x: x + column - left,
        y: y + lineIndex * 10,
        w: 1.04,
        h: 1.04,
        r: 0,
        src: NOTE_SRCS[(startIndex + pts.length) % NOTE_SRCS.length],
      });
    });
    x = Math.max(...pts.filter((point) => point.y < (lineIndex + 1) * 10).map((point) => point.x)) + 2;
  }
  return { pts, width: x };
}

export function brandShape(): LetterShape {
  const originX = Math.min(...LETTERING_PIECES.map((piece) => piece.x));
  const originY = Math.min(...LETTERING_PIECES.map((piece) => piece.y));
  const maxX = Math.max(...LETTERING_PIECES.map((piece) => piece.x + piece.w));
  const maxY = Math.max(...LETTERING_PIECES.map((piece) => piece.y + piece.h));
  return {
    width: maxX - originX,
    height: maxY - originY,
    pts: [...LETTERING_PIECES]
      .sort((a, b) => a.z - b.z)
      .map((piece) => ({
        id: piece.id,
        x: piece.x - originX,
        y: piece.y - originY,
        w: piece.w,
        h: piece.h,
        r: 0,
        src: piece.src,
        green: piece.glyph === ".",
      })),
  };
}

export function titleShape(displayName: string): LetterShape {
  const text = normalizeDisplayName(displayName) || "projeto";
  const lines = wrapName(text);
  const pts: LetterPoint[] = [];
  let width = 1;
  lines.forEach((line, lineIndex) => {
    const built = letteringLine(line, lineIndex, pts.length);
    pts.push(...built.pts);
    width = Math.max(width, built.width);
  });
  pts.push({
    id: "title-dot",
    x: width,
    y: (lines.length - 1) * 10 + 6,
    w: 1,
    h: 1,
    r: 0,
    src: GREEN_SRC,
    green: true,
  });
  return {
    pts,
    width: width + 1,
    height: lines.length * 10 - 1,
  };
}
