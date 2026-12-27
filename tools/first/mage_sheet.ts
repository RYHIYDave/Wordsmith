// THE MAGE'S PICTURES AS THE BAKE PAINTS THEM: one row a side.   npx tsx tools/first/mage_sheet.ts <out.png> <list> <sides> <pictures> [enlarged] [ground]
import { HERO } from './mage_lists';
import type { WuSide } from '../../src/art/warrior_up';
import { png } from './mage_kit';
const [file, name, sides, pics, kk = '1', ground = '5a5866'] = process.argv.slice(2), k = Number(kk), L = HERO.lists[name], G = ground === 'none' ? [0, 0, 0] : [0, 2, 4].map((i) => parseInt(ground.slice(i, i + 2), 16));
const F = pics.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return b === undefined ? [a] : Array.from({ length: b - a + 1 }, (_, i) => a + i); }), S = sides.split(',') as WuSide[];
const none = ground === 'none', [cw, ch] = none ? [340, 260] : [250, 180], W = cw * F.length, H = ch * S.length, d = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([...G, none ? 0 : 255], i * 4);
S.forEach((sd, r) => F.forEach((f, c) => {
  const s = L.shot(sd, f);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const u = x - cw / 2 + s.ax, v = y - (none ? 176 : 130) + s.ay; if (u < 0 || v < 0 || u >= s.w || v >= s.h) continue; const i = (v * s.w + u) * 4, a = s.d[i + 3] / 255, o = ((r * ch + y) * W + c * cw + x) * 4; if (a && none) d.set(s.d.subarray(i, i + 4), o); else if (a) for (let q = 0; q < 3; q++) d[o + q] = d[o + q] * (1 - a) + s.d[i + q] * a; }
}));
png({ w: W, h: H, d }, file, k);
