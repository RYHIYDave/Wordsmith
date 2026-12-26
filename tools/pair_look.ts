// THE LOBSTER AND THE CRANE, LOOKED AT:  npx tsx tools/pair_look.ts <out.png> <times> <lb|cr:list:frame:side[,...]> ...   (each word a row; FLAT=1: the outline in one
// colour; CROP=x0,x1,y0,y1 round the floor point; BG=r,g,b; HERO=1: a red post as high as the knight where he holds the hero, before or behind him as the game draws him)
import { writeFileSync } from 'node:fs';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { LB, LB_FINGER, gripAt } from '../src/art/lobster_moves';
import { pairPainted } from '../src/art/pair_moves';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = (process.env.BG ?? '104,96,122').split(',').map(Number), FLAT = !!process.env.FLAT;
const [x0, x1, y0, y1] = (process.env.CROP ?? '-150,150,-130,90').split(',').map(Number);
const cells = rows.map((r) => r.split(',').map((c) => { const [who, mv, t, side] = c.split(':'); return pairPainted(who as 'lb', mv, Number(t), EIGHT_VIEW[side as keyof typeof EIGHT_VIEW]); }));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
/** Laid over `under`, dot on dot. */
const over = (u: ReturnType<typeof pairPainted>, o: { px: { w: number; h: number; d: Uint8ClampedArray | Uint8Array } }): void => { for (let i = 0; i < o.px.d.length; i += 4) if (o.px.d[i + 3] > 8) for (let c = 0; c < 4; c++) u.px.d[i + c] = o.px.d[i + c]; };
if (process.env.HERO) rows.forEach((r, ri) => r.split(',').forEach((c, ci) => {
  const [who, mv, t, side] = c.split(':');
  if (who !== 'lb' || !LB[mv]) return;
  const p = cells[ri][ci], g = gripAt(LB[mv].pose(Number(t) / LB[mv].fps)), hero = { px: { w: p.px.w, h: p.px.h, d: new Uint8ClampedArray(p.px.d.length) } };
  const [X, Y] = p.at([g[0], g[1], g[2]]).map(Math.round);
  for (let y = -30; y < 28; y++) for (let x = -11; x < 11; x++) { if (Math.abs(x) > (y < -18 ? 6 : 10)) continue; const i = ((Y + y) * p.px.w + X + x) * 4; [hero.px.d[i], hero.px.d[i + 1], hero.px.d[i + 2], hero.px.d[i + 3]] = y < -18 ? [170, 170, 200, 255] : [210, 40, 50, 255]; }
  if (['back', 'backL', 'away'].includes(side)) { const own = pairPainted('lb', mv, Number(t), EIGHT_VIEW[side as keyof typeof EIGHT_VIEW]); over(p, hero); over(p, own); }
  else { over(p, hero); if ((LB_FINGER as readonly string[]).includes(mv)) over(p, pairPainted('lb', `f_${mv}`, Number(t), EIGHT_VIEW[side as keyof typeof EIGHT_VIEW])); }
}));
cells.forEach((r, ri) => r.forEach((p, ci) => {
  for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) {
    const X = Math.floor(x / K) + x0 + p.ax, Y = Math.floor(y / K) + y0 + p.ay;
    if (X < 0 || Y < 0 || X >= p.px.w || Y >= p.px.h) continue;
    const i = (Y * p.px.w + X) * 4, a = p.px.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 20 : p.px.d[i + c] * a + d[o + c] * (1 - a);
  }
}));
writeFileSync(out, encodePng(W, H, d));
