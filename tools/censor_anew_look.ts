// THE CENSOR PAINTED ANEW, LOOKED AT:  npx tsx tools/censor_anew_look.ts <out.png> <times> <move:frame:side[,...]> ...   (each word a row; FLAT=1: his
// outline in one colour; OLD=1: today's in place of him; CROP=x0,x1,y0,y1; BG=r,g,b; LIGHT=0, 1 or 2: in one of his other lights, art/censor_anew_lights.ts)
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { CA_CANVAS, CENSOR_STAND, STILL, paintCa } from '../src/art/censor_anew';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { inLight } from '../src/art/censor_anew_lights';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '92,98,112').split(',').map(Number), FLAT = !!process.env.FLAT;
const [x0, x1, y0, y1] = (process.env.CROP ?? '260,420,185,405').split(',').map(Number);
const M = await import('../src/art/censor_anew_moves').catch(() => null) as { frameOf: (m: unknown, i: number) => never; CA_MOVES: Record<string, unknown> } | null;
const cells = rows.map((r) => r.split(',').map((c) => {
  const [mv, i, side] = c.split(':'), t0 = performance.now();
  const p = paintCa(mv === 'raw' || !M ? { p: { ...CENSOR_STAND, ...JSON.parse(process.env.POSE ?? '{}') }, x: STILL } : M.frameOf(M.CA_MOVES[mv], Number(i)), EIGHT_VIEW[side as keyof typeof EIGHT_VIEW]);
  if (process.env.LIGHT) for (let k = 0; k < p.px.d.length; k += 4) if (p.px.d[k + 3]) p.px.d.set(inLight([p.px.d[k], p.px.d[k + 1], p.px.d[k + 2]], Number(process.env.LIGHT)).c, k);
  if (process.env.MS) console.log(c, Math.round(performance.now() - t0), 'ms');
  return p.px;
}));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K;
const d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p: Px, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const i = ((Math.floor(y / K) + y0) * CA_CANVAS.w + Math.floor(x / K) + x0) * 4, a = p.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 226 : p.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
