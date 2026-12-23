// THE FLESHMANCER PAINTED ANEW, LOOKED AT (src/art/fleshmancer_anew.ts):  npx tsx tools/fleshmancer_anew_look.ts <out.png> <times> <move:frame:side[,...]> ...   (each word a row; BOY=1: his apprentice)
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { FA_CANVAS, paintFa } from '../src/art/fleshmancer_anew';
import { FA_MOVES, frameOf } from '../src/art/fleshmancer_anew_moves';
import { BOY_CANVAS, paintBoy } from '../src/art/fleshmancer_boy';
import { BOY_MOVES } from '../src/art/fleshmancer_boy_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const BOY = !!process.env.BOY, CW = BOY ? BOY_CANVAS.w : FA_CANVAS.w;
const K = Number(k0), BG = [34, 32, 46];
const cr = (process.env.CROP ?? (BOY ? '50,170,40,150' : '100,290,30,262')).split(',').map(Number);
const crop = { x0: cr[0], x1: cr[1], y0: cr[2], y1: cr[3] };
const cells = rows.map((r) => r.split(',').map((c) => {
  const [mv, i, side] = c.split(':');
  const t0 = performance.now();
  const p = (BOY ? paintBoy : paintFa)(frameOf((BOY ? BOY_MOVES : FA_MOVES)[mv], Number(i)), EIGHT_VIEW[side as keyof typeof EIGHT_VIEW]);
  if (process.env.MS) console.log(c, Math.round(performance.now() - t0), 'ms');
  return p.px;
}));
const cw = crop.x1 - crop.x0, ch = crop.y1 - crop.y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K;
const d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p: Px, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const i = ((Math.floor(y / K) + crop.y0) * CW + Math.floor(x / K) + crop.x0) * 4, a = p.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = p.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
