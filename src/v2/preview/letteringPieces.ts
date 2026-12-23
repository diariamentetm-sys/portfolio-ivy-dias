export type LetteringPiece = {
  id: string;
  glyph: string;
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
};

export const LETTERING_REF = { width: 1672, height: 941 } as const;
export const LETTERING_ORIGIN = { x: 247, y: 225 } as const;
export const LETTERING_BOUNDS = { x: 247, y: 225, w: 1196, h: 381 } as const;

export const LETTERING_PIECES: LetteringPiece[] = [
  { id: "i-1", glyph: "i", src: "/preview-v2/lettering/i-1.png", x: 238, y: 228, w: 86, h: 70, z: 0 },
  { id: "i-2", glyph: "i", src: "/preview-v2/lettering/i-2.png", x: 238, y: 479, w: 86, h: 78, z: 1 },
  { id: "i-3", glyph: "i", src: "/preview-v2/lettering/i-3.png", x: 237, y: 420, w: 87, h: 77, z: 2 },
  { id: "i-4", glyph: "i", src: "/preview-v2/lettering/i-4.png", x: 239, y: 359, w: 85, h: 75, z: 3 },
  { id: "i-5", glyph: "i", src: "/preview-v2/lettering/i-5.png", x: 240, y: 298, w: 84, h: 79, z: 4 },
  { id: "v-1", glyph: "v", src: "/preview-v2/lettering/v-1.png", x: 452, y: 479, w: 79, h: 77, z: 5 },
  { id: "v-2", glyph: "v", src: "/preview-v2/lettering/v-2.png", x: 409, y: 475, w: 84, h: 81, z: 6 },
  { id: "v-3", glyph: "v", src: "/preview-v2/lettering/v-3.png", x: 380, y: 420, w: 87, h: 76, z: 7 },
  { id: "v-4", glyph: "v", src: "/preview-v2/lettering/v-4.png", x: 474, y: 420, w: 89, h: 75, z: 8 },
  { id: "v-5", glyph: "v", src: "/preview-v2/lettering/v-5.png", x: 359, y: 361, w: 87, h: 79, z: 9 },
  { id: "v-6", glyph: "v", src: "/preview-v2/lettering/v-6.png", x: 521, y: 305, w: 84, h: 73, z: 10 },
  { id: "v-7", glyph: "v", src: "/preview-v2/lettering/v-7.png", x: 495, y: 361, w: 88, h: 81, z: 11 },
  { id: "v-8", glyph: "v", src: "/preview-v2/lettering/v-8.png", x: 336, y: 306, w: 88, h: 71, z: 12 },
  { id: "y-1", glyph: "y", src: "/preview-v2/lettering/y-1.png", x: 724, y: 533, w: 75, h: 75, z: 13 },
  { id: "y-2", glyph: "y", src: "/preview-v2/lettering/y-2.png", x: 682, y: 533, w: 74, h: 80, z: 14 },
  { id: "y-3", glyph: "y", src: "/preview-v2/lettering/y-3.png", x: 617, y: 535, w: 78, h: 80, z: 15 },
  { id: "y-4", glyph: "y", src: "/preview-v2/lettering/y-4.png", x: 736, y: 475, w: 90, h: 79, z: 16 },
  { id: "y-5", glyph: "y", src: "/preview-v2/lettering/y-5.png", x: 788, y: 417, w: 77, h: 77, z: 17 },
  { id: "y-6", glyph: "y", src: "/preview-v2/lettering/y-6.png", x: 735, y: 413, w: 68, h: 73, z: 18 },
  { id: "y-7", glyph: "y", src: "/preview-v2/lettering/y-7.png", x: 680, y: 416, w: 73, h: 80, z: 19 },
  { id: "y-8", glyph: "y", src: "/preview-v2/lettering/y-8.png", x: 619, y: 418, w: 79, h: 78, z: 20 },
  { id: "y-9", glyph: "y", src: "/preview-v2/lettering/y-9.png", x: 616, y: 359, w: 83, h: 79, z: 21 },
  { id: "y-10", glyph: "y", src: "/preview-v2/lettering/y-10.png", x: 782, y: 358, w: 84, h: 76, z: 22 },
  { id: "y-11", glyph: "y", src: "/preview-v2/lettering/y-11.png", x: 616, y: 304, w: 83, h: 73, z: 23 },
  { id: "y-12", glyph: "y", src: "/preview-v2/lettering/y-12.png", x: 783, y: 303, w: 82, h: 69, z: 24 },
  { id: "dot-1", glyph: ".", src: "/preview-v2/lettering/dot-1.png", x: 872, y: 477, w: 81, h: 73, z: 25 },
  { id: "d-1", glyph: "d", src: "/preview-v2/lettering/d-1.png", x: 1063, y: 471, w: 84, h: 83, z: 26 },
  { id: "d-2", glyph: "d", src: "/preview-v2/lettering/d-2.png", x: 993, y: 472, w: 78, h: 82, z: 27 },
  { id: "d-3", glyph: "d", src: "/preview-v2/lettering/d-3.png", x: 962, y: 416, w: 88, h: 82, z: 28 },
  { id: "d-4", glyph: "d", src: "/preview-v2/lettering/d-4.png", x: 962, y: 360, w: 87, h: 78, z: 29 },
  { id: "d-5", glyph: "d", src: "/preview-v2/lettering/d-5.png", x: 1076, y: 300, w: 71, h: 78, z: 30 },
  { id: "d-6", glyph: "d", src: "/preview-v2/lettering/d-6.png", x: 1012, y: 303, w: 77, h: 78, z: 31 },
  { id: "d-7", glyph: "d", src: "/preview-v2/lettering/d-7.png", x: 1129, y: 483, w: 84, h: 76, z: 32 },
  { id: "d-8", glyph: "d", src: "/preview-v2/lettering/d-8.png", x: 1128, y: 448, w: 85, h: 79, z: 33 },
  { id: "d-9", glyph: "d", src: "/preview-v2/lettering/d-9.png", x: 1130, y: 390, w: 83, h: 79, z: 34 },
  { id: "d-10", glyph: "d", src: "/preview-v2/lettering/d-10.png", x: 1129, y: 331, w: 83, h: 74, z: 35 },
  { id: "d-11", glyph: "d", src: "/preview-v2/lettering/d-11.png", x: 1129, y: 274, w: 83, h: 70, z: 36 },
  { id: "d-12", glyph: "d", src: "/preview-v2/lettering/d-12.png", x: 1129, y: 223, w: 84, h: 72, z: 37 },
  { id: "c-1", glyph: "c", src: "/preview-v2/lettering/c-1.png", x: 1377, y: 477, w: 76, h: 77, z: 38 },
  { id: "c-2", glyph: "c", src: "/preview-v2/lettering/c-2.png", x: 1322, y: 475, w: 65, h: 79, z: 39 },
  { id: "c-3", glyph: "c", src: "/preview-v2/lettering/c-3.png", x: 1259, y: 471, w: 74, h: 83, z: 40 },
  { id: "c-4", glyph: "c", src: "/preview-v2/lettering/c-4.png", x: 1227, y: 421, w: 86, h: 71, z: 41 },
  { id: "c-5", glyph: "c", src: "/preview-v2/lettering/c-5.png", x: 1227, y: 358, w: 88, h: 79, z: 42 },
  { id: "c-6", glyph: "c", src: "/preview-v2/lettering/c-6.png", x: 1379, y: 300, w: 73, h: 74, z: 43 },
  { id: "c-7", glyph: "c", src: "/preview-v2/lettering/c-7.png", x: 1321, y: 300, w: 69, h: 75, z: 44 },
  { id: "c-8", glyph: "c", src: "/preview-v2/lettering/c-8.png", x: 1262, y: 302, w: 76, h: 74, z: 45 },
];
