// THE MIST WOLF PAINTED ANEW, LOOKED AT:  npx tsx tools/mist_wolf_anew_look.ts <out.png> <times> <move:seconds:side[,...]> ...   (each word a row; FLAT=1:
// its outline in one colour; CROP=x0,x1,y0,y1 of its canvas; BG=r,g,b)
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { WA_CANVAS, WA_STAND, paintBreath, paintWa } from '../src/art/mist_wolf_anew';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '34,40,46').split(',').map(Number), FLAT = !!process.env.FLAT;
const [x0, x1, y0, y1] = (process.env.CROP ?? '220,500,170,380').split(',').map(Number);
const M = await import('../src/art/mist_wolf_anew_moves').catch(() => null) as null | { poseOf: (m: string, t: number, side?: string) => typeof WA_STAND };
const cells = rows.map((r) => r.split(',').map((c) => {
  const [mv, t, side] = c.split(':'), t0 = performance.now();
  const p = (mv === 'breath' ? paintBreath : paintWa)(M && mv !== 'rest' ? M.poseOf(mv, Number(t), side) : { ...WA_STAND, ...JSON.parse(process.env.POSE ?? '{}') }, EIGHT_VIEW[side as keyof typeof EIGHT_VIEW]);
  if (process.env.MS) console.log(c, Math.round(performance.now() - t0), 'ms');
  return p.px;
}));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K;
const d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p: Px, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const i = ((Math.floor(y / K) + y0) * WA_CANVAS.w + Math.floor(x / K) + x0) * 4, a = p.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (FLAT ? a > 0.9 : a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 226 : p.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
