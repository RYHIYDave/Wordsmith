// THE MAGE'S BLOWS AS STRIPS, bare: one row a move and side, one picture after the other.
//   npx tsx tools/first/mage_strip.ts <out.png> <moves> <sides> <pictures, as 0,1,2 or 0-14> [enlarged] [black]
import { MAGE_BUILD } from '../../src/art/first/mage_bones';
import { TAPS, mageAt } from '../../src/art/first/mage_moves';
import { Bare, SPIN, bareMage } from '../../src/art/first/mage_bare';
import type { SIDES } from '../../src/art/first/mage_bare';
import { png } from './mage_kit';
const [file, moves, sides, pics, kk = '1', black] = process.argv.slice(2), k = Number(kk);
const F = pics.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return b === undefined ? [a] : Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const rows = moves.split(',').flatMap((m) => sides.split(',').map((s) => [TAPS.find((t) => t.name === m)!, s as (typeof SIDES)[number]] as const));
const cw = 210 * k, ch = 160 * k, W = cw * F.length, H = ch * rows.length, big = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) { const c = black ? [214, 214, 214] : (Math.floor((i % W) / cw) + Math.floor(Math.floor(i / W) / ch)) % 2 ? [92, 92, 102] : [84, 84, 94]; big.set([...c, 255], i * 4); }
rows.forEach(([m, sd], r) => F.forEach((f, c) => {
  const o = mageAt(m, f / 30), g = new Bare(cw, ch, 105 * k, 118 * k, SPIN[sd], k, !!black);
  bareMage(g, MAGE_BUILD, o.s, o.hang, o.staff);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const i = (y * g.w + x) * 4; if (g.px[i + 3]) big.set(g.px.subarray(i, i + 4), ((r * ch + y) * W + c * cw + x) * 4); }
}));
png({ w: W, h: H, d: big }, file, 1);
