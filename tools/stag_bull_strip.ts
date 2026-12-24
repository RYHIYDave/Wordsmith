// THE HOLLOW STAG MOVING, LOOKED AT:  npx tsx tools/stag_bull_strip.ts <out.png> <times> <across> <list> <side> <frames, or a-b/step>   (FLAT=1; CROP; BG)
import { writeFileSync } from 'node:fs';
import { SB_MOVES, stagBull } from '../src/art/stag_bull_moves';
import type { SbList } from '../src/art/stag_bull_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ac0, list, sides, what] = process.argv.slice(2), K = Number(k0), across = Number(ac0), l = list as SbList, BG = (process.env.BG ?? '92,95,70').split(',').map(Number), FLAT = !!process.env.FLAT;
const [x0, x1, y0, y1] = (process.env.CROP ?? '-170,200,-260,60').split(',').map(Number);
const fr = what.split(',').flatMap((w) => { const m = /^(\d+)-(\d+)(?:\/(\d+))?$/.exec(w); return m ? Array.from({ length: Math.floor((Number(m[2]) - Number(m[1])) / Number(m[3] ?? 1)) + 1 }, (_, i) => Number(m[1]) + i * Number(m[3] ?? 1)) : [Number(w)]; });
const cells = sides.split(',').flatMap((s) => fr.map((i) => stagBull(l, i / SB_MOVES[l].fps, EIGHT_VIEW[s as keyof typeof EIGHT_VIEW], [0.6, 0.5], FLAT)));
const cw = x1 - x0, ch = y1 - y0, W = across * cw, H = Math.ceil(cells.length / across) * ch, d = Buffer.alloc(Math.ceil(W * K) * Math.ceil(H * K) * 4), w = Math.ceil(W * K), h = Math.ceil(H * K);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const X = Math.floor(x / K), Y = Math.floor(y / K), c = Math.floor(X / cw), r = Math.floor(Y / ch), p = cells[r * across + c], o = (y * w + x) * 4;
  for (let e = 0; e < 3; e++) d[o + e] = BG[e];
  d[o + 3] = 255;
  if (!p) continue;
  const px = (X % cw) + x0 + p.ax, py = (Y % ch) + y0 + p.ay, i = (py * p.px.w + px) * 4;
  if (px < 0 || py < 0 || px >= p.px.w || py >= p.px.h) continue;
  const a = p.px.d[i + 3] / 255;
  if (a) for (let e = 0; e < 3; e++) d[o + e] = FLAT ? 20 : p.px.d[i + e] * a + d[o + e] * (1 - a);
}
writeFileSync(out, encodePng(w, h, d));
