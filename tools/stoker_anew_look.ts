// THE STOKER PAINTED ANEW, LOOKED AT:  npx tsx tools/stoker_anew_look.ts <out.png> <times> <move:seconds:side[,...]> ...   (each word a row;
// FLAT=1: the outline in one colour; CROP=x0,x1,y0,y1; COLS=n: the first row's cells wrapped; BG=r,g,b)
import { writeFileSync } from 'node:fs';
import { SA_CANVAS } from '../src/art/stoker_anew';
import { paintAny } from '../src/art/stoker_anew_fall';
import { frameAt } from '../src/art/stoker_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows0] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '34,32,46').split(',').map(Number), FLAT = !!process.env.FLAT, COLS = Number(process.env.COLS ?? 0);
const [x0, x1, y0, y1] = (process.env.CROP ?? '200,440,150,390').split(',').map(Number);
const rows = COLS ? Array.from({ length: Math.ceil(rows0[0].split(',').length / COLS) }, (_, i) => rows0[0].split(',').slice(i * COLS, (i + 1) * COLS).join(',')) : rows0;
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...rows.map((r) => r.split(',').length)) * cw * K, H = rows.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
rows.forEach((r, ri) => r.split(',').forEach((c, ci) => {
  const [mv, i, side] = c.split(':'), t0 = performance.now(), p = paintAny(frameAt(mv, Number(i)), EIGHT_VIEW[side as keyof typeof EIGHT_VIEW]).px;
  if (process.env.MS) console.log(c, Math.round(performance.now() - t0), 'ms');
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const i2 = ((Math.floor(y / K) + y0) * SA_CANVAS.w + Math.floor(x / K) + x0) * 4, a = p.d[i2 + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (a) for (let q = 0; q < 3; q++) d[o + q] = FLAT ? 226 : p.d[i2 + q] * a + d[o + q] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
