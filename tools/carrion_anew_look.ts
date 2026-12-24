// THE CARRION QUEEN PAINTED ANEW, LOOKED AT:  npx tsx tools/carrion_anew_look.ts <out.png> <times> <list:frame:side[,...]> ...   (each word a row)
//   CROP=x0,x1,y0,y1 from her floor point (-230,230,-330,90); FLAT=1: one flat colour (her outline); OLD=1: today's.
import { writeFileSync } from 'node:fs';
import { carrionPicture, CQ_LISTS } from '../src/art/carrion_anew_moves';
import { queenActionPainted } from '../src/art/carrion_queen_action';
import { Q2_CANVAS } from '../src/art/carrion_queen2';
import { EIGHT_VIEW, seenAs } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = process.env.FLAT ? [206, 204, 214] : [84, 76, 100], [x0, x1, y0, y1] = (process.env.CROP ?? '-230,230,-330,90').split(',').map(Number);
const cells = rows.map((r) => r.split(',').map((c) => {
  const [l, i, side] = c.split(':'), v = EIGHT_VIEW[side as 'front'];
  if (process.env.OLD) return { px: seenAs(v, () => queenActionPainted(l === 'idle' ? 'stand' : l === 'fall' ? 'dying' : l, Number(i) / CQ_LISTS[l].fps, 'front')).px, ax: Q2_CANVAS.ax, ay: Q2_CANVAS.ay };
  return carrionPicture(l, Number(i), v);
}));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const X = Math.floor(x / K) + x0 + p.ax, Y = Math.floor(y / K) + y0 + p.ay;
    if (X < 0 || Y < 0 || X >= p.px.w || Y >= p.px.h) continue;
    const i = (Y * p.px.w + X) * 4, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (p.px.d[i + 3]) for (let c = 0; c < 3; c++) d[o + c] = process.env.FLAT ? 30 : p.px.d[i + c];
  }
}));
writeFileSync(out, encodePng(W, H, d));
