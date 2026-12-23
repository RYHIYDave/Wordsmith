// THE TROLL CHIEFTAIN PAINTED ANEW, LOOKED AT:  npx tsx tools/chief_anew_look.ts <out.png> <times> <move:frame:side[,...]> ...   (each word a row; `old:` before a
// cell: today's, its number seconds; FLAT=1: the outline in one colour; CROP=x0,x1,y0,y1 from the floor point; BG=r,g,b)
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { shotOf as paintCa } from '../src/art/chief_anew_things';
import { CA_MOVES, frameOf } from '../src/art/chief_anew_moves';
import { CHIEF8_SIDES } from '../src/art/f9_bosses_art';
import { CHIEF9_CANVAS, sculptChief9 } from '../src/art/f9_bosses_sculpt';
import { chiefRedrawn } from '../src/art/f9_bosses_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '40,46,44').split(',').map(Number), FLAT = !!process.env.FLAT;
const [x0, x1, y0, y1] = (process.env.CROP ?? '-130,130,-225,50').split(',').map(Number);
const cells = rows.map((r) => r.split(',').map((c) => {
  const w = c.split(':'), old = w[0] === 'old';
  if (old) w.shift();
  const [mv, i, side] = w;
  if (old) { const q = CHIEF8_SIDES[side as keyof typeof CHIEF8_SIDES]; return { px: sculptChief9(q.view, chiefRedrawn(mv as 'idle', Number(i)), 45 + q.turn, undefined, { arm: true }).px, ax: CHIEF9_CANVAS.ax, ay: CHIEF9_CANVAS.ay }; }
  const t0 = performance.now(), p = paintCa(frameOf(CA_MOVES[mv], Number(i)), EIGHT_VIEW[side as keyof typeof EIGHT_VIEW]);
  if (process.env.MS) console.log(c, Math.round(performance.now() - t0), 'ms');
  return p;
}));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K;
const d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p: { px: Px; ax: number; ay: number }, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const X = Math.floor(x / K) + x0 + p.ax, Y = Math.floor(y / K) + y0 + p.ay;
    if (X < 0 || Y < 0 || X >= p.px.w || Y >= p.px.h) continue;
    const i = (Y * p.px.w + X) * 4, a = p.px.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 226 : p.px.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
