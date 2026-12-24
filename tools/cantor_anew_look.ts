// THE CANTOR PAINTED AGAIN, sheets to look at (src/art/cantor_anew.ts). Nothing is baked.
//   npx tsx tools/cantor_anew_look.ts <out.png> look <scale> [sides]      his sides as he stands, today's above, the new below
//   npx tsx tools/cantor_anew_look.ts <out.png> one <scale> <side> [move:t]   one of him
//   npx tsx tools/cantor_anew_look.ts <out.png> strip <scale> <side> <move> <t0> <t1> <n>
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { CANTOR } from '../src/art/cantor';
import { ANEW_CANVAS, anewStage } from '../src/art/cantor_anew';
import { anewAt } from '../src/art/cantor_anew_moves';
import { paintMobOn } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const [, , out, what, ks, ...rest] = process.argv;
const K = Number(ks);
const SIDES: WuSide[] = ['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL'];
type Cell = { px: Px; ax: number; ay: number };
const now = (side: WuSide, move: string, t: number): Cell => { const c = sideCanvas(CANTOR, side); return { px: paintMobOn(CANTOR, move, t, sideStage(CANTOR, side)).px, ax: c.ax, ay: c.ay }; };
const anew = (side: WuSide, move: string, t: number): Cell => ({ px: anewAt(move, t, anewStage(side), side).px, ax: ANEW_CANVAS.ax, ay: ANEW_CANVAS.ay });
/** Rows of cells, each `w` by `h` dots, the floor point `fy` from its top, `k` times. */
function sheet(rows: Cell[][], w: number, h: number, fy: number, k: number, bg: [number, number, number] = [184, 132, 98]): Px {
  const o = new Px(Math.max(...rows.map((r) => r.length)) * w * k, rows.length * h * k);
  for (let i = 0; i < o.d.length; i += 4) { const y = Math.floor(i / 4 / o.w), x = (i / 4) % o.w; const s = (Math.floor(x / (48 * k)) + Math.floor(y / (24 * k))) & 1; o.d.set([bg[0] - 6 * s, bg[1] - 6 * s, bg[2] - 5 * s, 255], i); }
  rows.forEach((r, j) => r.forEach((c, i) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const sx = c.ax - (w >> 1) + x, sy = c.ay - fy + y;
      if (sx < 0 || sy < 0 || sx >= c.px.w || sy >= c.px.h) continue;
      const q = (sy * c.px.w + sx) * 4, a = c.px.d[q + 3] / 255;
      if (!a) continue;
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const p = (((j * h + y) * k + v) * o.w + (i * w + x) * k + u) * 4;
        for (let e = 0; e < 3; e++) o.d[p + e] = Math.round(c.px.d[q + e] * a + o.d[p + e] * (1 - a));
      }
    }
  }));
  return o;
}
const save = (o: Px): void => writeFileSync(out, Buffer.from(encodePng(o.w, o.h, o.d)));
if (what === 'look') {
  const ss = (rest[0] ? rest[0].split(',') : SIDES) as WuSide[];
  const rows = rest[1] === 'new' ? [ss.map((s) => anew(s, 'stand', 0))] : [ss.map((s) => now(s, 'stand', 0)), ss.map((s) => anew(s, 'stand', 0))];
  save(sheet(rows, 150, 212, 190, K));
} else if (what === 'flat') {
  // (filled with one flat colour, his eight sides at one times and at three: what is he?)
  const [move, t] = (rest[0] ?? 'stand:0').split(':');
  const cells = SIDES.map((s) => anew(s, move, Number(t)));
  for (const c of cells) for (let i = 0; i < c.px.d.length; i += 4) if (c.px.d[i + 3] > 200) c.px.d.set([44, 24, 66, 255], i); else c.px.d[i + 3] = 0;
  save(sheet([cells], 150, 212, 190, K));
} else if (what === 'one') {
  const [move, t] = (rest[1] ?? 'stand:0').split(':');
  save(sheet([[(rest[2] === 'today' ? now : anew)(rest[0] as WuSide, move, Number(t))]], 130, 214, 196, K));
} else if (what === 'strip') {
  const [side, move, a, z, n, w = '200', cols = '6'] = rest;
  const cells = Array.from({ length: Number(n) }, (_, i) => anew(side as WuSide, move, Number(a) + ((Number(z) - Number(a)) * i) / Math.max(1, Number(n) - 1)));
  const rows: Cell[][] = [];
  for (let i = 0; i < cells.length; i += Number(cols)) rows.push(cells.slice(i, i + Number(cols)));
  save(sheet(rows, Number(w), 270, 235, K));
}
