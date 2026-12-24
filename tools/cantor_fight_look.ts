// THE CANTOR'S FIGHT, sheets to look at (src/art/cantor_fight.ts):  npx tsx tools/cantor_fight_look.ts <out.png> <side> <list> <t0> <t1> <n> [cols] [w] [h]    (a list "s0:sing": a singer's)
import { writeFileSync } from 'node:fs';
import { fightPic, singerPic } from '../src/art/cantor_fight';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';
const [, , out, side, list, a, z, n, cols = '8', w0 = '250', h0 = '270'] = process.argv, N = Number(n), C = Number(cols), W = Number(w0), H = Number(h0), R = Math.ceil(N / C), d = new Uint8Array(W * C * H * R * 4);
for (let i = 0; i < d.length; i += 4) d.set([186, 134, 100, 255], i);
for (let i = 0; i < N; i++) {
  const t = Number(a) + ((Number(z) - Number(a)) * i) / Math.max(1, N - 1), p = list[0] === 's' && list[2] === ':' ? singerPic(Number(list[1]), list.slice(3), i, side as WuSide) : fightPic(list, t, side as WuSide), X = (i % C) * W, Y = Math.floor(i / C) * H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = p.ax - (W >> 1) + x, sy = p.ay - (H - 34) + y; if (sx < 0 || sy < 0 || sx >= p.px.w || sy >= p.px.h) continue; const q = (sy * p.px.w + sx) * 4; if (p.px.d[q + 3]) d.set(p.px.d.subarray(q, q + 4), ((Y + y) * W * C + X + x) * 4); }
}
writeFileSync(out, Buffer.from(encodePng(W * C, H * R, d)));
