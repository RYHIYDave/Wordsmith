// THE CHAINED ONE PAINTED ANEW, LOOKED AT:  node --import tsx tools/chained_anew_look.ts <out.png> <times> <free:list:frame:side[,...]> ...   (each word a row; CROP=x0,x1,y0,y1; BARE=1 without his chains; FLAT=r,g,b all of him in one colour)
import { writeFileSync } from 'node:fs';
import { CA_CANVAS, paintCo } from '../src/art/chained_anew';
import type { Free } from '../src/art/chained_anew';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
import { framesOf } from './chained_anew_work';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '34,32,46').split(',').map(Number), [x0, x1, y0, y1] = (process.env.CROP ?? '190,430,150,400').split(',').map(Number);
const cells = rows.map((r) => r.split(',').map((c) => { const [fr, l, i, sd] = c.split(':'); return paintCo(framesOf(Number(fr) as Free, l)[Number(i)], EIGHT_VIEW[sd as 'front'], !!process.env.BARE); }));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * Math.floor(cw * K), H = cells.length * Math.floor(ch * K), d = Buffer.alloc(W * H * 4, 255), CW = Math.floor(cw * K), CH = Math.floor(ch * K);
for (let i = 0; i < W * H; i++) for (let q = 0; q < 3; q++) d[i * 4 + q] = BG[q];
cells.forEach((r, ri) => r.forEach((p, ci) => { for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
  const px = Math.floor(x / K) + x0 - CA_CANVAS.ax + p.ax, py = Math.floor(y / K) + y0 - CA_CANVAS.ay + p.ay;
  if (px < 0 || py < 0 || px >= p.px.w || py >= p.px.h) continue;
  const i = (py * p.px.w + px) * 4, a = p.px.d[i + 3] / 255, o = ((ri * CH + y) * W + ci * CW + x) * 4;
  if (a && process.env.FLAT) { const c = process.env.FLAT.split(',').map(Number); if (a === 1) for (let q = 0; q < 3; q++) d[o + q] = c[q]; continue; }
  if (a) for (let q = 0; q < 3; q++) d[o + q] = p.px.d[i + q] * a + d[o + q] * (1 - a);
} }));
writeFileSync(out, encodePng(W, H, d));
