// THE KING PAINTED ANEW, LOOKED AT:  npx tsx tools/gking_anew_look.ts <out.png> <times> <move:frame:side[,...]> ...   (each word a row; a move after `1:` the King
// alone, after `h:` the Hush; FLAT=1: the outline in one colour; CROP=x0,x1,y0,y1; COLS=n: the first row's cells wrapped)
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { KA_CANVAS, hushAlone, paintKa, paintSolid } from '../src/art/gking_anew';
import { KA_MOVES, frameOf, hushFrame } from '../src/art/gking_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows0] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '34,32,46').split(',').map(Number), FLAT = !!process.env.FLAT, COLS = Number(process.env.COLS ?? 0);
const [x0, x1, y0, y1] = (process.env.CROP ?? '140,380,110,330').split(',').map(Number);
const rows = COLS ? Array.from({ length: Math.ceil(rows0[0].split(',').length / COLS) }, (_, i) => rows0[0].split(',').slice(i * COLS, (i + 1) * COLS).join(',')) : rows0;
const cells = rows.map((r) => r.split(',').map((c) => {
  const w = c.split(':'), who = w.length > 3 ? w.shift() : '0', [mv, i, side] = w, view = EIGHT_VIEW[side as keyof typeof EIGHT_VIEW], t0 = performance.now();
  const h = who === 'h' ? hushFrame(mv, Number(i)) : null;
  const p = h ? paintSolid(hushAlone(h.h, h.t), view) : paintKa(frameOf(KA_MOVES[mv], Number(i), who === '0'), view);
  if (process.env.MS) console.log(c, Math.round(performance.now() - t0), 'ms');
  return p.px;
}));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K;
const d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p: Px, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const i = ((Math.floor(y / K) + y0) * KA_CANVAS.w + Math.floor(x / K) + x0) * 4, a = p.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 226 : p.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
