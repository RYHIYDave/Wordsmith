// THE LOBSTER AND THE CRANE, LOOKED AT:  npx tsx tools/pair_look.ts <out.png> <times> <lb|cr:list:frame:side[,...]> ...   (each word a row; FLAT=1: the outline in one
// colour; CROP=x0,x1,y0,y1 round the floor point; BG=r,g,b; KNIGHT=1: a post as high as the knight beside the floor point)
import { writeFileSync } from 'node:fs';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { pairPainted } from '../src/art/pair_moves';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '104,96,122').split(',').map(Number), FLAT = !!process.env.FLAT;
const [x0, x1, y0, y1] = (process.env.CROP ?? '-150,150,-130,90').split(',').map(Number);
const cells = rows.map((r) => r.split(',').map((c) => { const [who, mv, t, side] = c.split(':'); return pairPainted(who as 'lb', mv, Number(t), EIGHT_VIEW[side as keyof typeof EIGHT_VIEW]); }));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const X = Math.floor(x / K) + x0 + p.ax, Y = Math.floor(y / K) + y0 + p.ay;
    if (X < 0 || Y < 0 || X >= p.px.w || Y >= p.px.h) continue;
    const i = (Y * p.px.w + X) * 4, a = p.px.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 20 : p.px.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
