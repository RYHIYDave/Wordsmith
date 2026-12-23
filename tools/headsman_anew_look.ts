// THE HEADSMAN PAINTED ANEW, LOOKED AT:  npx tsx tools/headsman_anew_look.ts <out.png> <times> <list:frame:side[,...]> ...   (each word a row; CROP=x0,x1,y0,y1; OLD=1: a row of today's above each)
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { H2_CANVAS } from '../src/art/headsman2';
import { HA_CANVAS } from '../src/art/headsman_anew';
import { paintHaAt, paintOldAt } from '../src/art/headsman_anew_moves';
import { encodePng } from './png.mjs';
const [out, k0, ...rows0] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '34,32,46').split(',').map(Number);
const rows = process.env.OLD ? rows0.flatMap((r) => [`!${r}`, r]) : rows0;
const cr = (process.env.CROP ?? '110,330,190,370').split(',').map(Number);
const [x0, x1, y0, y1] = cr;
const t0 = performance.now();
let n = 0;
const cells = rows.map((r) => r.replace('!', '').split(',').map((c) => { const [l, i, side] = c.split(':'); n++; return (r[0] === '!' ? paintOldAt : paintHaAt)(l, Number(i), side as 'front').px; }));
console.log(`${n} pictures, ${Math.round((performance.now() - t0) / n)} ms each`);
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K;
const d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p: Px, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const old = p.w === H2_CANVAS.w, X = Math.floor(x / K) + x0 + (old ? 0 : HA_CANVAS.ax - H2_CANVAS.ax), Y = Math.floor(y / K) + y0 + (old ? 0 : HA_CANVAS.ay - H2_CANVAS.ay);
    if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue;
    const i = (Y * p.w + X) * 4, a = p.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = p.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
