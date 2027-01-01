// A BLOW'S GREAT MOMENTS AS FLAT BLACK SHAPES, from all eight sides, a row to each: what it says to one who sees nothing but his outline. His scarf hangs on him as the game would have it by then.
//   npx tsx tools/first/warrior_sides.ts <out.png> <blow> <pictures 6,12> [dots to a dot, 3]
import fs from 'node:fs';
import { WF_BODY, WF_CANVAS, paintFirst, sideCam } from '../../src/art/warrior_first';
import { ENDS, End, airOf } from '../../src/art/first_scarf';
import { BLOWS, blowSkeleton, coatOf, inBlow } from '../../src/art/first/warrior_blows';
import { add, mul } from '../../src/art/skeleton';
import type { Skeleton, V3 } from '../../src/art/skeleton';
import type { WuSide } from '../../src/art/warrior_up';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const [out, name, pics, times = '3'] = process.argv.slice(2), m = BLOWS[name as keyof typeof BLOWS], k = Number(times), F = pics.split(',').map(Number), { w: CW, h: CH } = WF_CANVAS;
// (in the order one goes round him: seen from before him, then from his left, from behind, from his right)
const ROUND: readonly WuSide[] = ['toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side', 'front'];
const knotOf = (s: Skeleton): V3 => { const [cf, cl, cu] = s.upper; return add(add(add(s.neck, mul(cf, -6.6)), mul(cl, 3.4)), mul(cu, 0.4)); };
function scarf(side: WuSide, f: number): End[] {
  const cam = sideCam(side), air = airOf(cam.right, cam.eye), s0 = blowSkeleton(m.keys, 0), ends = ENDS.map((e) => new End(e, knotOf(s0), [-1, 0.2, 0]));
  const go = (s: Skeleton): void => ends.forEach((e, n) => e.step(add(knotOf(s), mul(s.upper[2], n ? -0.8 : 0.6)), air, { a: s.pelvis, b: s.neck, r: 9.5 }, 1 / 120, cam.eye, { c: s.head, r: 13 }));
  for (let i = 0; i < 180; i++) go(s0);
  for (let i = 1; i <= f * 4; i++) go(blowSkeleton(m.keys, i / 4));
  return ends;
}
const rows = F.map((f) => ROUND.map((side) => paintFirst(inBlow(m, f), side, { coat: coatOf(m)[Math.round(f)], ends: scarf(side, f) }, null).drawn.px.d));
// (each row as high as what stands in it, all cells as wide as the widest)
const box = (d: ArrayLike<number>): number[] => { let x0 = CW, x1 = 0, y0 = CH, y1 = 0; for (let i = 0; i < CW * CH; i++) if (d[i * 4 + 3]) { const x = i % CW, y = Math.floor(i / CW); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, x1, y0, y1]; };
const B = rows.map((r) => r.map(box)), w = Math.max(...B.flat().map((b) => b[1] - b[0])) + 17, hs = B.map((r) => Math.max(...r.map((b) => b[3])) - Math.min(...r.map((b) => b[2])) + 17), W = w * k * ROUND.length, H = hs.reduce((a, b) => a + b, 0) * k, buf = Buffer.alloc(W * H * 4, 255);
let top = 0;
rows.forEach((r, j) => {
  const y0 = Math.min(...B[j].map((b) => b[2])) - 8;
  r.forEach((d, c) => {
    const x0 = Math.round((B[j][c][0] + B[j][c][1]) / 2 - w / 2);
    for (let y = 0; y < hs[j] * k; y++) for (let x = 0; x < w * k; x++) {
      const X = x0 + Math.floor(x / k), Y = y0 + Math.floor(y / k), on = X >= 0 && Y >= 0 && X < CW && Y < CH && d[(Y * CW + X) * 4 + 3] > 150, o = ((top + y) * W + c * w * k + x) * 4;
      buf[o] = on ? 12 : 226; buf[o + 1] = on ? 11 : 222; buf[o + 2] = on ? 16 : 214;
    }
  });
  top += hs[j] * k;
});
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}; seen ${ROUND.join(', ')}; pictures ${F.join(', ')} of ${name}`);
void WF_BODY;
