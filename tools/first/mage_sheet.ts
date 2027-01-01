// THE MAGE'S PICTURES AS THE BAKE PAINTS THEM: one row a list and side.   npx tsx tools/first/mage_sheet.ts <out.png> <lists> <sides> <pictures> [enlarged] [ground] [cell: w,h,floor point x,y]
import { paintedMage } from './mage_paint';
import type { Side } from './mage_paint';
import { png } from './mage_kit';
import { holds } from '../../src/art/first/mage';
holds((process.env.MAGE_STAFF ?? 'plain') as Parameters<typeof holds>[0]);
const [file, names, sides, pics, kk = '1', ground = '5a5866', cell = '190,150,95,112'] = process.argv.slice(2), k = Number(kk), none = ground === 'none', G = none ? [0, 0, 0] : [0, 2, 4].map((i) => parseInt(ground.slice(i, i + 2), 16));
const F = pics.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return b === undefined ? [a] : Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const S = names.split(',').flatMap((n) => sides.split(',').map((s) => [n, s as Side] as const)), [cw, ch, fx, fy] = cell.split(',').map(Number), W = cw * F.length, H = ch * S.length, d = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) { const u = (Math.floor((i % W) / cw) + Math.floor(Math.floor(i / W) / ch)) % 2 ? 7 : 0; d.set([G[0] + u, G[1] + u, G[2] + u, none ? 0 : 255], i * 4); }
S.forEach(([n, sd], r) => F.forEach((f, c) => {
  const s = paintedMage(n, f, sd);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const u = x - fx + s.ax, v = y - fy + s.ay; if (u < 0 || v < 0 || u >= s.w || v >= s.h) continue; const i = (v * s.w + u) * 4, a = s.d[i + 3] / 255, o = ((r * ch + y) * W + c * cw + x) * 4; if (a && none) d.set(s.d.subarray(i, i + 4), o); else if (a) for (let q = 0; q < 3; q++) d[o + q] = d[o + q] * (1 - a) + s.d[i + q] * a; }
}));
png({ w: W, h: H, d }, file, k);
