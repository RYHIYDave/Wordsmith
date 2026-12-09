// A LOOK AT THE WALL CLIMBER WHILE IT IS DRAWN (art/wall_cultist.ts): chosen moments of its moves from chosen sides, laid in a
// grid on floor-2 dark, made bigger, into one PNG. Not part of the game.
//   node node_modules/tsx/dist/cli.mjs tools/wall_cultist_sheet.ts <out.png> <scale> <side,side,...> <move@t> [<move@t> ...]
//   (a move is stand, walk, attack, reel, dying (t its share of the death, 0 to 1), or one of its others: climb, perch, skitter,
//   leap, fall, land; the sides are the eight art/sides.ts names, or `all`)
import fs from 'node:fs';
import { Px } from '../src/engine/px';
import { CLIMBER } from '../src/art/wall_cultist';
import { deathSide, paintSide } from '../src/art/cell_row_figs';
import { EIGHT_ORDER } from '../src/art/sides';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const [out, scaleS, sidesS, ...cells] = process.argv.slice(2);
const scale = Number(scaleS) || 3;
const sides = (sidesS === 'all' ? EIGHT_ORDER : sidesS.split(',')) as WuSide[];
const can = CLIMBER.canvas!;
// (each cell a crop round the figure: CROP_W across its floor point, from CROP_UP above it to CROP_DOWN below; WS_CROP=0 the whole canvas)
const crop = process.env.WS_CROP !== '0';
const CX0 = crop ? can.ax - 64 : 0;
const CY0 = crop ? can.ay - 104 : 0;
const CW = crop ? 128 : can.w;
const CH = crop ? 128 : can.h;
const cols = sides.length;
const rows = cells.length;
const W = CW * cols * scale;
const H = CH * rows * scale;
const d = new Uint8ClampedArray(W * H * 4);
// (floor 2's night: a dark blue-grey, a lighter floor line where its feet stand)
for (let i = 0; i < W * H; i++) {
  d[i * 4] = 28;
  d[i * 4 + 1] = 30;
  d[i * 4 + 2] = 44;
  d[i * 4 + 3] = 255;
}
cells.forEach((cell, r) => {
  const [mv, tS] = cell.split('@');
  const t = Number(tS ?? 0);
  sides.forEach((side, c) => {
    const p = mv === 'dying' ? deathSide(CLIMBER, t, side) : paintSide(CLIMBER, mv, t, side);
    const px = p.px as Px;
    const ox = c * CW * scale;
    const oy = r * CH * scale;
    // (the floor point: a small cross)
    for (let k = -6; k <= 6; k++) {
      for (const [x, y] of [[can.ax + k - CX0, can.ay - CY0], [can.ax - CX0, can.ay + k - CY0]] as [number, number][]) {
        for (let a = 0; a < scale; a++) for (let b = 0; b < scale; b++) {
          const X = ox + x * scale + a;
          const Y = oy + y * scale + b;
          const j = (Y * W + X) * 4;
          d[j] = 60; d[j + 1] = 64; d[j + 2] = 90;
        }
      }
    }
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const sx = x + CX0;
      const sy = y + CY0;
      if (sx < 0 || sy < 0 || sx >= px.w || sy >= px.h) continue;
      const i = (sy * px.w + sx) * 4;
      const al = px.d[i + 3] / 255;
      if (al <= 0) continue;
      for (let a = 0; a < scale; a++) for (let b = 0; b < scale; b++) {
        const X = ox + x * scale + a;
        const Y = oy + y * scale + b;
        if (X >= W || Y >= H) continue;
        const j = (Y * W + X) * 4;
        d[j] = d[j] * (1 - al) + px.d[i] * al;
        d[j + 1] = d[j + 1] * (1 - al) + px.d[i + 1] * al;
        d[j + 2] = d[j + 2] * (1 - al) + px.d[i + 2] * al;
      }
    }
  });
});
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
console.log(`${out}: ${cols} x ${rows}, ${W} x ${H}`);
