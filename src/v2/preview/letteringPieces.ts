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
  { id: "i-1", glyph: "i", src: "/ivy/notes/poc-0.png", x: 248, y: 230, w: 66, h: 59, z: 0 },
  { id: "i-2", glyph: "i", src: "/ivy/notes/poc-1.png", x: 248, y: 484, w: 66, h: 63, z: 1 },
  { id: "i-3", glyph: "i", src: "/ivy/notes/poc-2.png", x: 247, y: 425, w: 67, h: 61, z: 2 },
  { id: "i-4", glyph: "i", src: "/ivy/notes/poc-0.png", x: 248, y: 364, w: 66, h: 63, z: 3 },
  { id: "i-5", glyph: "i", src: "/ivy/notes/poc-1.png", x: 248, y: 307, w: 66, h: 59, z: 4 },
  { id: "v-1", glyph: "v", src: "/ivy/notes/poc-2.png", x: 457, y: 484, w: 64, h: 62, z: 5 },
  { id: "v-2", glyph: "v", src: "/ivy/notes/poc-0.png", x: 419, y: 484, w: 66, h: 62, z: 6 },
  { id: "v-3", glyph: "v", src: "/ivy/notes/poc-1.png", x: 390, y: 425, w: 67, h: 59, z: 7 },
  { id: "v-4", glyph: "v", src: "/ivy/notes/poc-2.png", x: 483, y: 425, w: 70, h: 59, z: 8 },
  { id: "v-5", glyph: "v", src: "/ivy/notes/poc-0.png", x: 369, y: 366, w: 67, h: 60, z: 9 },
  { id: "v-6", glyph: "v", src: "/ivy/notes/poc-1.png", x: 528, y: 307, w: 67, h: 62, z: 10 },
  { id: "v-7", glyph: "v", src: "/ivy/notes/poc-2.png", x: 504, y: 366, w: 68, h: 61, z: 11 },
  { id: "v-8", glyph: "v", src: "/ivy/notes/poc-0.png", x: 346, y: 307, w: 69, h: 60, z: 12 },
  { id: "y-1", glyph: "y", src: "/ivy/notes/poc-1.png", x: 729, y: 538, w: 60, h: 61, z: 13 },
  { id: "y-2", glyph: "y", src: "/ivy/notes/poc-2.png", x: 687, y: 538, w: 60, h: 66, z: 14 },
  { id: "y-3", glyph: "y", src: "/ivy/notes/poc-0.png", x: 626, y: 538, w: 60, h: 68, z: 15 },
  { id: "y-4", glyph: "y", src: "/ivy/notes/poc-1.png", x: 746, y: 480, w: 71, h: 61, z: 16 },
  { id: "y-5", glyph: "y", src: "/ivy/notes/poc-2.png", x: 793, y: 422, w: 63, h: 61, z: 17 },
  { id: "y-6", glyph: "y", src: "/ivy/notes/poc-0.png", x: 740, y: 423, w: 55, h: 57, z: 18 },
  { id: "y-7", glyph: "y", src: "/ivy/notes/poc-1.png", x: 685, y: 423, w: 60, h: 63, z: 19 },
  { id: "y-8", glyph: "y", src: "/ivy/notes/poc-2.png", x: 629, y: 423, w: 61, h: 63, z: 20 },
  { id: "y-9", glyph: "y", src: "/ivy/notes/poc-0.png", x: 626, y: 364, w: 63, h: 61, z: 21 },
  { id: "y-10", glyph: "y", src: "/ivy/notes/poc-1.png", x: 792, y: 363, w: 64, h: 60, z: 22 },
  { id: "y-11", glyph: "y", src: "/ivy/notes/poc-2.png", x: 625, y: 306, w: 65, h: 59, z: 23 },
  { id: "y-12", glyph: "y", src: "/ivy/notes/poc-0.png", x: 791, y: 305, w: 64, h: 59, z: 24 },
  { id: "dot-1", glyph: ".", src: "/ivy/notes/poc-3.png", x: 882, y: 480, w: 61, h: 61, z: 25 },
  { id: "d-1", glyph: "d", src: "/ivy/notes/poc-2.png", x: 1069, y: 481, w: 70, h: 63, z: 26 },
  { id: "d-2", glyph: "d", src: "/ivy/notes/poc-0.png", x: 1003, y: 481, w: 65, h: 59, z: 27 },
  { id: "d-3", glyph: "d", src: "/ivy/notes/poc-1.png", x: 972, y: 421, w: 66, h: 60, z: 28 },
  { id: "d-4", glyph: "d", src: "/ivy/notes/poc-2.png", x: 972, y: 365, w: 68, h: 59, z: 29 },
  { id: "d-5", glyph: "d", src: "/ivy/notes/poc-0.png", x: 1081, y: 305, w: 60, h: 64, z: 30 },
  { id: "d-6", glyph: "d", src: "/ivy/notes/poc-1.png", x: 1022, y: 305, w: 60, h: 64, z: 31 },
  { id: "d-7", glyph: "d", src: "/ivy/notes/poc-2.png", x: 1139, y: 488, w: 64, h: 61, z: 32 },
  { id: "d-8", glyph: "d", src: "/ivy/notes/poc-0.png", x: 1140, y: 453, w: 63, h: 62, z: 33 },
  { id: "d-9", glyph: "d", src: "/ivy/notes/poc-1.png", x: 1140, y: 395, w: 63, h: 59, z: 34 },
  { id: "d-10", glyph: "d", src: "/ivy/notes/poc-2.png", x: 1140, y: 336, w: 63, h: 60, z: 35 },
  { id: "d-11", glyph: "d", src: "/ivy/notes/poc-0.png", x: 1139, y: 279, w: 64, h: 58, z: 36 },
  { id: "d-12", glyph: "d", src: "/ivy/notes/poc-1.png", x: 1139, y: 225, w: 64, h: 56, z: 37 },
  { id: "c-1", glyph: "c", src: "/ivy/notes/poc-2.png", x: 1382, y: 480, w: 61, h: 63, z: 38 },
  { id: "c-2", glyph: "c", src: "/ivy/notes/poc-0.png", x: 1327, y: 481, w: 59, h: 63, z: 39 },
  { id: "c-3", glyph: "c", src: "/ivy/notes/poc-1.png", x: 1269, y: 481, w: 62, h: 61, z: 40 },
  { id: "c-4", glyph: "c", src: "/ivy/notes/poc-2.png", x: 1237, y: 422, w: 67, h: 59, z: 41 },
  { id: "c-5", glyph: "c", src: "/ivy/notes/poc-0.png", x: 1237, y: 363, w: 67, h: 58, z: 42 },
  { id: "c-6", glyph: "c", src: "/ivy/notes/poc-1.png", x: 1384, y: 303, w: 58, h: 61, z: 43 },
  { id: "c-7", glyph: "c", src: "/ivy/notes/poc-2.png", x: 1326, y: 303, w: 59, h: 61, z: 44 },
  { id: "c-8", glyph: "c", src: "/ivy/notes/poc-0.png", x: 1271, y: 304, w: 61, h: 61, z: 45 },
];
