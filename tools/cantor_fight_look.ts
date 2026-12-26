// THE CANTOR'S FIGHT, sheets to look at (src/art/cantor_fight.ts):  npx tsx tools/cantor_fight_look.ts <out.png> <sides, a comma between> <list> <times, a comma between, or a:b:n> [w] [h] [black]
// One side a row, one moment a column. A list "s0:sing": a singer's. `black`: his outline alone.
import { writeFileSync } from 'node:fs';
import { fightPic, singerPic } from '../src/art/cantor_fight';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';
const [, , out, sides, list, ts, w0 = '300', h0 = '270', black] = process.argv, W = Number(w0), H = Number(h0), S = sides.split(',');
const T = ts.includes(':') ? (([a, z, n]) => Array.from({ length: n }, (_, i) => a + ((z - a) * i) / Math.max(1, n - 1)))(ts.split(':').map(Number)) : ts.split(',').map(Number);
const C = T.length, d = new Uint8Array(W * C * H * S.length * 4);
for (let i = 0; i < d.length; i += 4) d.set([168, 115, 101, 255], i);
S.forEach((side, r) => T.forEach((t, c) => {
  const p = list[0] === 's' && list[2] === ':' ? singerPic(Number(list[1]), list.slice(3), c, side as WuSide) : fightPic(list, t, side as WuSide), X = c * W, Y = r * H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = p.ax - (W >> 1) + x, sy = p.ay - (H - 60) + y; if (sx < 0 || sy < 0 || sx >= p.px.w || sy >= p.px.h) continue; const q = (sy * p.px.w + sx) * 4; if (p.px.d[q + 3]) d.set(black ? [20, 12, 30, 255] : p.px.d.subarray(q, q + 4), ((Y + y) * W * C + X + x) * 4); }
}));
writeFileSync(out, Buffer.from(encodePng(W * C, H * S.length, d)));
