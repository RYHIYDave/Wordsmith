// THE HOLLOW STAG PAINTED ANEW, LOOKED AT:  npx tsx tools/stag_anew_look.ts <out.png> <times> <move:seconds:side[,...]> ...   (each word a row; `old:` before a cell: today's;
// FLAT=1: the outline in one colour; CROP=x0,x1,y0,y1 from his floor point; BG=r,g,b)
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { stagAnew } from '../src/art/stag_anew_moves';
import type { SaList } from '../src/art/stag_anew_moves';
import { STAG_CANVAS, stagPainted } from '../src/art/hollow_stag';
import { STAG9_CANVAS, stag9Painted } from '../src/art/stag_action';
import type { Move9 } from '../src/art/stag_action';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '78,84,62').split(',').map(Number), FLAT = !!process.env.FLAT;
const [x0, x1, y0, y1] = (process.env.CROP ?? '-84,84,-150,34').split(',').map(Number);
const OLD9 = ['attack', 'charge', 'close', 'walk', 'stare'];
interface Cell { px: Px; ax: number; ay: number }
const cells = rows.map((r) => r.split(',').map((c): Cell => {
  const w = c.split(':'), old = w[0] === 'old' ? !!w.shift() : false, [mv, t, side] = w, view = EIGHT_VIEW[side as keyof typeof EIGHT_VIEW], t0 = performance.now();
  let q: Cell;
  if (old) q = OLD9.includes(mv) ? { px: stag9Painted(mv as Move9, Number(t), view).px, ax: STAG9_CANVAS.ax, ay: STAG9_CANVAS.ay } : { px: stagPainted(mv === 'idle' ? 'stand' : mv === 'die' ? 'dying' : mv, Number(t), view).px, ax: STAG_CANVAS.ax, ay: STAG_CANVAS.ay };
  else q = stagAnew(mv as SaList, Number(t), view, [0.7, 0.4], FLAT);
  if (process.env.MS) console.log(c, Math.round(performance.now() - t0), 'ms');
  return { px: q.px, ax: q.ax, ay: q.ay };
}));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const X = Math.floor(x / K) + x0 + p.ax, Y = Math.floor(y / K) + y0 + p.ay;
    if (X < 0 || Y < 0 || X >= p.px.w || Y >= p.px.h) continue;
    const i = (Y * p.px.w + X) * 4, a = p.px.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 24 : p.px.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
