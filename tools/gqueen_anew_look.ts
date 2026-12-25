// THE QUEEN OF GLASS PAINTED ANEW, LOOKED AT:  npx tsx tools/gqueen_anew_look.ts <out.png> <times> <move:frame:side[,...]> ...   (each word a row)
//   CROP=x0,x1,y0,y1; FLAT=1: filled with one flat colour (her outline); OLD=1: today's (its own moves' names: stand, walk, attack, glassIn ...)
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintList } from '../src/art/gqueen_anew_glass';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = process.env.FLAT ? [206, 204, 214] : [34, 32, 46];
const cr = (process.env.CROP ?? '165,335,130,340').split(',').map(Number);
const crop = { x0: cr[0], x1: cr[1], y0: cr[2], y1: cr[3] };
const cells = rows.map((r) => r.split(',').map((c) => {
  const [mv, i, side] = c.split(':');
  const t0 = performance.now();
  const p = paintList(mv, Number(i), EIGHT_VIEW[side as keyof typeof EIGHT_VIEW]);
  if (process.env.MS) console.log(c, Math.round(performance.now() - t0), 'ms');
  return p.px;
}));
const cw = crop.x1 - crop.x0, ch = crop.y1 - crop.y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K;
const d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p: Px, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const i = ((Math.floor(y / K) + crop.y0) * p.w + Math.floor(x / K) + crop.x0) * 4, a = p.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (process.env.FLAT) { if (a > 0.2 && !(p.d[i] === 201 && p.d[i + 1] === 210)) d[o] = d[o + 1] = d[o + 2] = 30; continue; }
    if (a) for (let c = 0; c < 3; c++) d[o + c] = p.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
