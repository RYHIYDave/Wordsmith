// THE MAGE'S GREAT MOMENT AS A FLAT BLACK SHAPE, in three versions (docs/audit/2026-12-26/heroes-first/mage/). Pictures only.
//   npx tsx tools/first/mage_black.ts <out.png> [col]     rows: the three; columns: the eight sides at the peak (col: in flat colours)
// @ts-ignore
import { deflateSync, crc32 } from 'node:zlib';
// @ts-ignore
import { writeFileSync } from 'node:fs';
import { buildOf, standing } from '../../src/art/skeleton';
import type { Bones } from '../../src/art/skeleton';
import { tools } from '../../src/art/first/mage_moves';
import type { Move, P } from '../../src/art/first/mage_moves';
import { Bare, SIDES, SPIN, bareMage } from '../../src/art/first/mage_bare';
declare const process: { argv: string[] }; declare const Buffer: any;

const B = buildOf(67.5, 1.22, { shoulders: 0.92, chest: 0.9, waist: 0.8, hips: 1.05, legs: 1.08, limbs: 0.9 });
const REST: Bones = { ...standing(B) };
const T = tools(B, REST), { at, H, F, G, L, R, move } = T;
void G;
const GUARD: P = { ...L(13, 3, 0, 0, 4, 6), ...R(-13, -4, 0, 0, -52, -40), px: -2, pz: -6, yaw: -34, twist: -8, pitch: 3, bend: 4, faceTurn: 0, faceUp: 2, charge: 0.15, ...H(-3, -17, 40, -4, 26), ...F(21, 9, 47, 0.8) };
// what she gathers in: wound back, the stone behind her, the open hand on the foe
const TOP: P = { ...L(-15, 5, 0, 0, 62, 50), ...R(9, -4, 9, 24, -8, -6), px: -11, pz: -11, yaw: -66, twist: -34, pitch: -8, bend: -8, side: 6, faceTurn: 0, faceUp: 4, rise: 1.3, charge: 1, ...H(-21, -14, 52, 168, -4, -6), ...F(25, 6, 54, 1) };

// A: THE LUNGE. One line from her back heel through the staff to the stone; the free arm flung out behind.
const A: P = { ...L(-37, 7, 0, 46, 30, 16), ...R(27, -5, 0, 0, -6, -6), px: 8, py: 0, pz: -14, yaw: -58, twist: -26, pitch: 13, bend: 4, side: 0, faceTurn: 0, faceUp: 6, charge: 1, gale: 1.7, ...H(43, -7, 60, 0, 4, 0), ...F(-27, 26, 74, 1) };
// B: THE STORM HELD. Both feet dug in wide, the staff in both hands before her, her whole body bent back against what leaves it.
const Bb: P = { ...L(-22, 9, 0, 0, 60, 44), ...R(24, -8, 0, -16, -20, -18), px: -7, pz: -13, yaw: -46, twist: -12, pitch: -17, bend: -16, faceTurn: 0, faceUp: 4, charge: 1, gale: 1.9, ...H(11, -11, 50, 0, 8, 4), ...F(24, 7, 52, 0.2) };
// C: THROWN FROM ABOVE. Up on one foot, the other leg flung out behind; the staff hurled down and forward over her, the free arm a wing behind.
const C: P = { ...L(-40, 5, 30, 70, 24, 10), ...R(8, -3, 0, 14, -6, -4), px: 12, pz: -1, yaw: -34, twist: -16, pitch: 27, bend: 6, faceTurn: 0, faceUp: 8, charge: 1, gale: 1.7, ...H(41, -9, 63, 0, -18, 0), ...F(-16, 32, 74, 1) };
const cast = (name: string, p: P): Move => move(name, [at(0, GUARD), at(2, TOP, { px: -7, rise: 0.9 }), at(4, TOP), at(5, p), at(6.5, p, { px: (p.px ?? 0) + 1 }), at(9, p, { gale: 0.6 })]);
export const THREE: Move[] = [cast('lunge', A), cast('storm', Bb), cast('hurl', C)];

function png(w: number, h: number, d: Uint8Array): unknown {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const part = (t: string, b: any): any => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', deflateSync(raw)), part('IEND', Buffer.alloc(0))]);
}
export function sheet(rows: { m: Move; f: number }[], sides: readonly (typeof SIDES)[number][], file: string, black: boolean, k = 2, cell = [250, 190] as const, foot = [125, 150] as const): void {
  const W = cell[0] * k * sides.length, HH = cell[1] * k * rows.length, big = new Uint8Array(W * HH * 4).map((_, i) => (i % 4 === 3 ? 255 : black ? 214 : i % 4 === 2 ? 98 : 88));
  rows.forEach(({ m, f }, r) => sides.forEach((sd, c) => {
    const o = T.mageAt(m, f / 30), g = new Bare(cell[0] * k, cell[1] * k, foot[0] * k, foot[1] * k, SPIN[sd], k, black);
    bareMage(g, B, o.s, o.hang, o.staff);
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const i = (y * g.w + x) * 4; if (g.px[i + 3]) { const j = ((r * cell[1] * k + y) * W + c * cell[0] * k + x) * 4; for (let q = 0; q < 3; q++) big[j + q] = black ? 10 : g.px[i + q]; } }
  }));
  writeFileSync(file, png(W, HH, big));
}
const [file, col, k = '1', f = '7', sides = 'frontL,front,toward,side,sideL,back,backL,away'] = process.argv.slice(2);
if (file) sheet(THREE.flatMap((m) => f.split(',').map((n) => ({ m, f: Number(n) }))), sides.split(',') as (typeof SIDES)[number][], file, col !== 'col', Number(k));
