// FLOORS 9 TO 12, EVERY FIGURE FROM EVERY SIDE IT IS PAINTED FROM (art Monsters 9: four for a monster, eight for a boss), for the
// owner to look at: a sheet of its sides, standing and mid-attack, at the picture's own size and at three times it, straight from
// the figure's painter (no game, no bake). Columns: the sides in the game's order (four: front, back, frontL, backL; eight: the
// heroes' EIGHT_ORDER, art/sides.ts). Rows: standing, mid-attack; the same again at 3x.
//   node_modules/.bin/tsx tools/facings_f09_12_sheet.ts <figure> [out.png]
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { F0912 } from '../src/art/facings_f09_12';

const name = process.argv[2];
const fig = F0912[name];
if (!fig) {
  console.error(`which figure? ${Object.keys(F0912).join(', ')}`);
  process.exit(1);
}
const out = path.resolve(process.argv[3] ?? `docs/mockups/facings/f09-12/${name}.png`);
const BG = [22, 20, 30];
const rows = fig.rows ?? [['stand', 0.3], ['attack', fig.mid]];
const cells: { w: number; h: number; d: Uint8ClampedArray | Uint8Array }[][] = rows.map(([which, t]) =>
  fig.views.map((v) => fig.paint(which as string, t as number, v)),
);
// (all cut to one box: the union of what is painted in any cell)
let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
for (const row of cells) for (const c of row) {
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.d[(y * c.w + x) * 4 + 3] > 0) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
}
const cw = x1 - x0 + 5, ch = y1 - y0 + 5;
const n = fig.views.length;
const pad = 6;
const W = Math.max(n * cw, n * cw * 3) + pad * 2;
const H1 = rows.length * ch;
const H = H1 + rows.length * ch * 3 + pad * 3;
const img = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) { img[i * 4] = BG[0]; img[i * 4 + 1] = BG[1]; img[i * 4 + 2] = BG[2]; img[i * 4 + 3] = 255; }
const lay = (c: { w: number; h: number; d: ArrayLike<number> }, ox: number, oy: number, k: number): void => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = (y * c.w + x) * 4;
    const a = c.d[i + 3] / 255;
    if (!a) continue;
    for (let yy = 0; yy < k; yy++) for (let xx = 0; xx < k; xx++) {
      const X = ox + (x - x0 + 2) * k + xx, Y = oy + (y - y0 + 2) * k + yy;
      const o = (Y * W + X) * 4;
      for (let ch2 = 0; ch2 < 3; ch2++) img[o + ch2] = Math.round(img[o + ch2] * (1 - a) + c.d[i + ch2] * a);
    }
  }
};
cells.forEach((row, r) => row.forEach((c, v) => lay(c, pad + v * cw, pad + r * ch, 1)));
cells.forEach((row, r) => row.forEach((c, v) => lay(c, pad + v * cw * 3, pad * 2 + H1 + r * ch * 3, 3)));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, encodePng(W, H, Buffer.from(img)));
console.log(`${name}: ${n} sides, ${W}x${H} -> ${out}`);
