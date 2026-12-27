// A MOVE OF THE WARRIOR DRAWN LARGE AS A STRIP while it is being drawn: the pictures asked for, in a row, from the sides asked for.
//   npx tsx tools/warrior_first_strip.ts <out.png> <move> <pictures, 0,2,6,8,9,10> [sides] [times] [bare]
import fs from 'node:fs';
import { WF_CANVAS, paintFirst } from '../src/art/warrior_first';
import { WF_MOVES, drape, skeletonAt, splintersOf, strokeOf } from '../src/art/warrior_first_moves';
import { laySplinters, layStroke } from '../src/art/first_sweep';
import type { WfMove } from '../src/art/warrior_first_moves';
import type { WuSide } from '../src/art/warrior_up';
// @ts-expect-error (plain JavaScript)
import { encodePng } from './png.mjs';

const [out, name, pics, sides = 'front', times = '3', cut = ''] = process.argv.slice(2);
const m = (WF_MOVES as Record<string, WfMove>)[name], k = Number(times), F = pics.split(',').map(Number), S = sides.split(',') as WuSide[];
const t0 = Date.now(), coat = drape(m), t1 = Date.now();
const rows = S.map((side) => F.map((f) => paintFirst(skeletonAt(m, f, m.fps), side, { coat: coat[Math.min(coat.length - 1, Math.round(f))], with: (form, cam) => {
  const q = strokeOf(m, f), sp = splintersOf(m, f);
  if (q) layStroke(form, q.path, { left: q.left, seed: 3 });
  if (sp) laySplinters(form, sp.at, sp.way, cam.eye, sp.t, 9);
} })));
let [x0, y0, x1, y1] = [1e9, 1e9, 0, 0];
for (const r of rows) for (const p of r) for (let i = 0; i < WF_CANVAS.w * WF_CANVAS.h; i++) if (p.drawn.px.d[i * 4 + 3]) { const x = i % WF_CANVAS.w, y = Math.floor(i / WF_CANVAS.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
if (cut) { const c = cut.split(',').map(Number); x0 = WF_CANVAS.ax + c[0]; y0 = WF_CANVAS.ay + c[1]; x1 = WF_CANVAS.ax + c[2]; y1 = WF_CANVAS.ay + c[3]; }
const w = x1 - x0 + 3, h = y1 - y0 + 3, W = w * k * F.length, H = h * k * S.length, buf = Buffer.alloc(W * H * 4), BG = [74, 70, 84];
rows.forEach((r, j) => r.forEach((p, c) => {
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const xx = x0 - 1 + Math.floor(x / k), yy = y0 - 1 + Math.floor(y / k), i = (yy * WF_CANVAS.w + xx) * 4, a = p.drawn.px.d[i + 3] / 255, o = ((j * h * k + y) * W + c * w * k + x) * 4, floor = yy === WF_CANVAS.ay && xx % 4 === 0 ? 14 : 0;
    for (let q = 0; q < 3; q++) buf[o + q] = Math.round(p.drawn.px.d[i + q] * a + (BG[q] + floor) * (1 - a));
    buf[o + 3] = 255;
  }
}));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}; coat ${t1 - t0} ms, painted ${Date.now() - t1} ms`);
