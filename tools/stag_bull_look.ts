// THE HOLLOW STAG'S SECOND FIGURE, LOOKED AT:  npx tsx tools/stag_bull_look.ts <out.png> <times> <key:side[,...]> ...   (`old:` before a cell: today's, `old:stand|attack|charge`; FLAT=1; CROP; BG)
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { BULL, paintBull } from '../src/art/stag_bull';
import { STAG_CANVAS, stagPainted } from '../src/art/hollow_stag';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), BG = (process.env.BG ?? '92,95,70').split(',').map(Number), FLAT = !!process.env.FLAT;
const [x0, x1, y0, y1] = (process.env.CROP ?? '-120,130,-215,50').split(',').map(Number);
const cells = rows.map((r) => r.split(',').map((c): { px: Px; ax: number; ay: number } => {
  const w = c.split(':');
  if (w[0] === 'old') return { px: stagPainted('stand', 0, EIGHT_VIEW[w[2] as keyof typeof EIGHT_VIEW]).px, ax: STAG_CANVAS.ax, ay: STAG_CANVAS.ay };
  return paintBull(BULL[w[0] as keyof typeof BULL], EIGHT_VIEW[w[1] as keyof typeof EIGHT_VIEW], [0.6, 0.5], FLAT);
}));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p, ci) => { for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) { const X = Math.floor(x / K) + x0 + p.ax, Y = Math.floor(y / K) + y0 + p.ay; if (X < 0 || Y < 0 || X >= p.px.w || Y >= p.px.h) continue; const i = (Y * p.px.w + X) * 4, a = p.px.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4; if (a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 24 : p.px.d[i + c] * a + d[o + c] * (1 - a); } }));
writeFileSync(out, encodePng(W, H, d));
