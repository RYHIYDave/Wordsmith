// THE WARRIOR'S ROLL, BIG MOVES AND NEW BLOWS: his poses in rows, to look at while they are made.
//   npx tsx tools/warrior_moves_big_look.ts <out.png> <times> <arm.move:side:0-12/2 | 0,3,5> [...]     FLAT=1: one flat colour     SMEAR=1: with the sweep
// @ts-ignore - node typings are not part of this project
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CANVAS3 } from '../src/art/skin';
import { WARRIOR_ANEW } from '../src/art/warrior_anew';
import { BIG } from '../src/art/warrior_moves_anew_big';
import { paintBig, wider } from '../src/art/warrior_moves_anew_kit';
import type { Arm } from '../src/art/warrior_moves_anew_kit';
import type { WuSide } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas(); wider(); WARRIOR_ANEW.on = true;
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), flat = !!process.env.FLAT, X0 = 34, W = 184, Y0 = 34, H = 172;
const cells = rows.map((r) => {
  const [n, side, fs] = r.split(':'), [arm, mv] = n.split('.'), m = BIG[arm as Arm][mv];
  if (!m) throw new Error(n);
  const [a, st] = fs.split('/'), [p, q] = a.split('-').map(Number), list = a.includes('-') ? Array.from({ length: Math.floor((q - p) / Number(st ?? 1)) + 1 }, (_, i) => p + i * Number(st ?? 1)) : a.split(',').map(Number);
  return list.map((f) => {
    const g = paintBig(m, f, side as WuSide, undefined, !!process.env.SMEAR, false), up = Math.round(m.lift?.(f) ?? 0), d = new Uint8ClampedArray(W * H * 4);
    let cut = 0; for (let x = 0; x < CANVAS3.w; x++) for (const y of [0, CANVAS3.h - 1]) if (g.px.d[(y * CANVAS3.w + x) * 4 + 3]) cut++;
    if (cut) console.log('CUT OFF', r, f);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const j = ((y + Y0 + up) * CANVAS3.w + x + X0) * 4, on = y + Y0 + up < CANVAS3.h && g.px.d[j + 3] > 0, i = (y * W + x) * 4;
      d.set([...(on ? (flat ? [240, 232, 214] : [g.px.d[j], g.px.d[j + 1], g.px.d[j + 2]]) : y === CANVAS3.ay - Y0 && x % 8 < 2 ? [120, 118, 150] : [58, 56, 84]), 255], i);
    }
    return d;
  });
});
const cols = Math.max(...cells.map((c) => c.length)), OW = cols * W * K, OH = cells.length * H * K, o = new Uint8ClampedArray(OW * OH * 4).fill(255);
cells.forEach((row, r) => row.forEach((d, c) => { for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const i = (Math.floor(y / K) * W + Math.floor(x / K)) * 4, j = ((r * H * K + y) * OW + c * W * K + x) * 4; o.set(x && y ? d.subarray(i, i + 3) : [90, 90, 110], j); } }));
writeFileSync(out, encodePng(OW, OH, Buffer.from(o.buffer)));
console.log(out, OW, OH);
