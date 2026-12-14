// Loaf Achieved — a tiny flour-dusted kitchen robot hoists its first,
// hilariously lopsided sourdough. Procedural 1024x1024 PNG, flat shapes
// with bold outlines so the joke reads at thumbnail size, encoded by hand.
import { deflateSync } from "node:zlib";
import { mkdirSync, readdirSync, rmSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 3);

type RGB = [number, number, number];
const INK: RGB = [43, 30, 32];
const WALL: RGB = [247, 214, 160];
const WALL_DARK: RGB = [238, 192, 128];
const ARCH: RGB = [255, 240, 200];
const SUN: RGB = [255, 205, 92];
const COUNTER: RGB = [176, 92, 58];
const COUNTER_DARK: RGB = [146, 72, 44];
const TEAL: RGB = [64, 145, 150];
const TEAL_DARK: RGB = [44, 108, 116];
const STEEL: RGB = [196, 216, 222];
const STEEL_DARK: RGB = [140, 168, 178];
const CREAM: RGB = [255, 246, 226];
const FLOUR: RGB = [255, 253, 247];
const CRUST: RGB = [196, 116, 48];
const CRUST_DARK: RGB = [158, 84, 34];
const CRUST_LIGHT: RGB = [228, 158, 82];
const SCORE: RGB = [250, 226, 178];
const WOOD: RGB = [168, 112, 64];
const WOOD_DARK: RGB = [128, 82, 44];
const PINK: RGB = [244, 140, 140];
const AMBER: RGB = [255, 176, 48];
const RED: RGB = [206, 74, 62];
const GREEN: RGB = [96, 160, 92];

function set(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function fillRect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) set(x, y, c);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, rot = 0): void {
  const r = Math.max(rx, ry);
  const cos = Math.cos(rot), sin = Math.sin(rot);
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * cos + dy * sin) / rx;
      const v = (-dx * sin + dy * cos) / ry;
      if (u * u + v * v <= 1) set(x, y, c);
    }
}
function outlinedEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB, w = 9, rot = 0): void {
  ellipse(cx, cy, rx + w, ry + w, INK, rot);
  ellipse(cx, cy, rx, ry, c, rot);
}
function polygon(pts: Array<[number, number]>, c: RGB): void {
  const ys = pts.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i]!;
      const [bx, by] = pts[(i + 1) % pts.length]!;
      if ((ay <= y && by > y) || (by <= y && ay > y))
        xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.ceil(xs[i]!); x <= xs[i + 1]!; x++) set(x, y, c);
  }
}
function thickLine(ax: number, ay: number, bx: number, by: number, w: number, c: RGB): void {
  const r = w / 2;
  const vx = bx - ax, vy = by - ay;
  const len2 = vx * vx + vy * vy || 1;
  for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.max(ay, by) + r; y++)
    for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.max(ax, bx) + r; x++) {
      let t = ((x - ax) * vx + (y - ay) * vy) / len2;
      t = Math.max(0, Math.min(1, t));
      const dx = x - (ax + t * vx), dy = y - (ay + t * vy);
      if (dx * dx + dy * dy <= r * r) set(x, y, c);
    }
}
function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, c: RGB): void {
  const steps = 90;
  let prev: [number, number] | null = null;
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    const p: [number, number] = [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    if (prev) thickLine(prev[0], prev[1], p[0], p[1], w, c);
    prev = p;
  }
}
function puff(cx: number, cy: number, r: number): void {
  ellipse(cx, cy, r, r * 0.78, FLOUR);
  ellipse(cx - r * 0.55, cy + r * 0.18, r * 0.62, r * 0.5, FLOUR);
  ellipse(cx + r * 0.55, cy + r * 0.15, r * 0.66, r * 0.52, FLOUR);
}

// ---- warm kitchen: wall, arched window halo, counter ----
fillRect(0, 0, W, H, WALL);
fillRect(0, 0, W, 120, WALL_DARK);
ellipse(512, 470, 400, 430, ARCH);
fillRect(112, 470, 912, 880, ARCH);
ellipse(512, 470, 356, 388, [255, 228, 168]);
fillRect(156, 470, 868, 880, [255, 228, 168]);
ellipse(742, 238, 74, 74, SUN);
for (const [x, y, r] of [[250, 210, 46], [330, 250, 34], [700, 340, 30]] as const) puff(x, y, r);
// shelf with jars (left) and a plant (right), kept small and quiet
fillRect(56, 392, 252, 410, WOOD_DARK);
for (const [x, c] of [[92, RED], [148, TEAL], [204, AMBER]] as Array<[number, RGB]>) {
  fillRect(x - 24, 330, x + 24, 392, c);
  fillRect(x - 27, 318, x + 27, 334, INK);
  ellipse(x, 362, 12, 16, CREAM);
}
fillRect(792, 392, 972, 410, WOOD_DARK);
polygon([[852, 392], [916, 392], [902, 330], [866, 330]], COUNTER);
for (const [dx, dy, rot] of [[-34, -52, -0.7], [0, -72, 0], [36, -52, 0.7]] as const)
  ellipse(884 + dx, 330 + dy, 17, 46, GREEN, rot);
fillRect(0, 864, W, H, COUNTER);
fillRect(0, 864, W, 892, COUNTER_DARK);
ellipse(512, 938, 330, 44, [120, 58, 36]);

// ---- arms first (behind the board), straining straight up ----
thickLine(392, 648, 300, 268, 62, INK);
thickLine(392, 648, 300, 268, 44, STEEL_DARK);
thickLine(640, 648, 724, 252, 62, INK);
thickLine(640, 648, 724, 252, 44, STEEL_DARK);
outlinedEllipse(392, 648, 52, 52, TEAL, 8);
outlinedEllipse(640, 648, 52, 52, TEAL, 8);

// ---- body: teal drum, cream apron, flour splats, feet ----
outlinedEllipse(512, 724, 196, 168, TEAL, 10);
ellipse(512, 724, 196, 168, TEAL);
ellipse(448, 660, 90, 110, [86, 168, 172]);
polygon([[420, 612], [604, 612], [648, 852], [376, 852]], INK);
polygon([[432, 624], [592, 624], [632, 840], [392, 840]], CREAM);
thickLine(452, 624, 486, 560, 20, RED);
thickLine(572, 624, 538, 560, 20, RED);
ellipse(470, 700, 44, 30, FLOUR);
ellipse(566, 776, 52, 34, FLOUR);
ellipse(500, 812, 30, 20, FLOUR);
ellipse(596, 668, 24, 17, FLOUR);
outlinedEllipse(420, 912, 74, 34, INK, 2);
ellipse(420, 906, 66, 28, RED);
outlinedEllipse(604, 912, 74, 34, INK, 2);
ellipse(604, 906, 66, 28, RED);

// apron word, tiny 5x7 bitmap font
const FONT: Record<string, string[]> = {
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
};
{
  const word = "LOAF!";
  const s = 7;
  let x = 512 - (word.length * 6 * s) / 2;
  for (const ch of word) {
    const glyph = FONT[ch]!;
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 5; c++)
        if (glyph[r]![c] === "1") fillRect(x + c * s, 716 + r * s, x + (c + 1) * s, 716 + (r + 1) * s, RED);
    x += 6 * s;
  }
}

// ---- head: big steel dome, ear dials, tilted chef hat ----
outlinedEllipse(316, 452, 40, 56, AMBER, 8);
outlinedEllipse(708, 452, 40, 56, AMBER, 8);
ellipse(316, 452, 16, 24, INK);
ellipse(708, 452, 16, 24, INK);
outlinedEllipse(512, 448, 204, 178, STEEL, 10);
ellipse(440, 386, 110, 92, [224, 238, 242]);
ellipse(512, 520, 150, 96, [176, 202, 210]);
// flour dusting across the face
ellipse(404, 360, 62, 34, FLOUR);
ellipse(628, 404, 48, 28, FLOUR);
ellipse(512, 318, 74, 26, FLOUR);
ellipse(356, 500, 34, 24, FLOUR);
// chef hat, knocked sideways by the effort, sliding down the left side
ellipse(352, 300, 92, 60, INK, -0.55);
ellipse(352, 300, 82, 52, FLOUR, -0.55);
ellipse(292, 268, 50, 44, FLOUR);
ellipse(408, 276, 46, 38, FLOUR);
polygon([[288, 340], [442, 282], [458, 326], [304, 384]], INK);
polygon([[300, 338], [436, 286], [446, 320], [312, 372]], CREAM);
// antenna with a proud little flag
thickLine(612, 300, 652, 208, 14, INK);
polygon([[652, 208], [724, 226], [652, 252]], RED);
ellipse(652, 208, 15, 15, AMBER);

// face: one glowing eye wide with pride, the other squinting; open grin
outlinedEllipse(438, 446, 44, 52, FLOUR, 7);
ellipse(438, 452, 25, 32, AMBER);
ellipse(438, 456, 12, 16, INK);
ellipse(430, 440, 8, 10, FLOUR);
arc(592, 452, 42, 34, Math.PI * 1.08, Math.PI * 1.92, 15, INK); // squint
arc(438, 386, 46, 30, Math.PI * 1.15, Math.PI * 1.75, 13, INK); // raised brow
ellipse(384, 516, 38, 24, PINK);
ellipse(644, 516, 38, 24, PINK);
ellipse(512, 538, 58, 44, INK);
ellipse(512, 530, 50, 36, [122, 44, 44]);
ellipse(512, 552, 34, 20, PINK);
fillRect(474, 498, 550, 518, FLOUR);
// a sweat drop flying off — this loaf is HEAVY
polygon([[724, 356], [748, 404], [700, 404]], [110, 190, 230]);
ellipse(724, 404, 24, 20, [110, 190, 230]);
ellipse(716, 398, 7, 9, FLOUR);

// ---- the board, tilted, and the lopsided loaf sliding on it ----
polygon([[238, 252], [792, 196], [806, 238], [252, 296]], INK);
polygon([[252, 252], [784, 200], [794, 230], [262, 284]], WOOD);
thickLine(300, 262, 740, 218, 7, WOOD_DARK);
// loaf: tall on the left, sagging and drooping off the right edge
ellipse(520, 128, 262, 118, INK, -0.06);
ellipse(520, 128, 248, 106, CRUST, -0.06);
ellipse(430, 96, 150, 76, CRUST_LIGHT, -0.1);
ellipse(748, 190, 92, 96, INK, 0.5);
ellipse(748, 190, 80, 84, CRUST_DARK, 0.5); // the sagging droop, sliding off
ellipse(716, 158, 54, 42, CRUST, 0.5);
ellipse(772, 272, 34, 44, INK); // a drip of dough hanging below the board
ellipse(772, 268, 25, 36, CRUST_DARK);
ellipse(330, 168, 78, 58, CRUST_DARK, -0.2);
// scoring slashes, opening pale
for (const [x, y] of [[392, 92], [500, 74], [606, 82]] as const) {
  thickLine(x - 44, y + 22, x + 44, y - 22, 30, INK);
  thickLine(x - 44, y + 22, x + 44, y - 22, 19, SCORE);
}
// flour dust settled on the crust, thin so the scoring still shows
ellipse(452, 44, 72, 15, FLOUR);
ellipse(618, 50, 48, 12, FLOUR);
ellipse(742, 112, 34, 11, FLOUR);
// hands gripping the board ends
outlinedEllipse(292, 268, 42, 38, STEEL, 8);
outlinedEllipse(730, 246, 42, 38, STEEL, 8);
for (const dx of [-22, 0, 22]) {
  thickLine(292 + dx, 240, 292 + dx, 268, 11, INK);
  thickLine(730 + dx, 218, 730 + dx, 246, 11, INK);
}
// flour cloud bursting around the loaf + falling specks
puff(238, 128, 52);
puff(820, 104, 58);
puff(872, 196, 40);
puff(196, 224, 38);
for (const [x, y, r] of [[300, 330, 10], [700, 330, 12], [780, 300, 9], [250, 420, 9], [812, 430, 11], [512, 262, 8]] as const)
  ellipse(x, y, r, r, FLOUR);
// strain arcs by the arms, like trembling effort lines
arc(268, 452, 54, 74, Math.PI * 0.72, Math.PI * 1.28, 11, INK);
arc(756, 432, 54, 74, Math.PI * -0.28, Math.PI * 0.28, 11, INK);

// ---- tipped flour sack and rolling pin on the counter ----
polygon([[96, 864], [150, 736], [262, 716], [292, 864]], INK);
polygon([[112, 864], [160, 748], [252, 730], [276, 864]], [206, 168, 110]);
ellipse(206, 800, 44, 34, FLOUR);
puff(320, 852, 44);
ellipse(300, 812, 20, 14, FLOUR);
thickLine(742, 852, 928, 826, 52, INK);
thickLine(742, 852, 928, 826, 38, WOOD);
thickLine(700, 858, 748, 850, 24, WOOD_DARK);
thickLine(922, 828, 968, 820, 24, WOOD_DARK);
puff(836, 806, 30);

// ---- PNG encoder (CRC32 + zlib) ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, "ascii");
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, tail]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8;
ihdr[9] = 2;
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
if (png.length > 1024 * 1024) throw new Error(`entry.png too big: ${png.length} bytes`);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) rmSync(join(outDir, name), { recursive: true, force: true });
const outPath = join(outDir, "entry.png");
writeFileSync(outPath, png);
chmodSync(outPath, 0o644);
console.log(`wrote ${outPath} (${png.length} bytes, ${W}x${H})`);
