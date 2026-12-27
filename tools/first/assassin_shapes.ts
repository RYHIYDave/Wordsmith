// THE ASSASSIN'S GREAT MOMENT AS A FLAT BLACK SHAPE, in three ways, before there is a figure: he is through, the foe stands behind him.
//   npx tsx tools/first/assassin_shapes.ts <out.png> [sides] [bare]
import { writeFileSync } from 'node:fs';
import { buildOf, solve, standing, lerp3, add, mul } from '../../src/art/skeleton';
import type { Bones, V3 } from '../../src/art/skeleton';
import { Bare, paintBare, seer } from '../../src/art/first/assassin_bare';
import type { Side } from '../../src/art/first/assassin_bare';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
export const B = buildOf(70, 1.22, { shoulders: 0.98, chest: 0.86, depth: 0.9, waist: 0.74, hips: 0.82, legs: 1.05, arms: 1.1, trunk: 0.97, limbs: 0.82, pad: 1 });
const [out, sides = 'front,frontL,toward,side,back,away', bare = ''] = process.argv.slice(2);
const S0 = standing(B);
const P = (o: Partial<Bones>): Bones => ({ ...S0, ...o } as Bones);
/** A strip of cloth: through these points, broad at its root. */
const strip = (w0: number, ...p: V3[]): { p: V3[]; w: number[] } => {
  const q: V3[] = [], N = 14, c = (i: number): V3 => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let k = 0; k <= N; k++) { const t = (k / N) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(t)), u = t - i, a = c(i - 1), b = c(i), d = c(i + 1), e = c(i + 2); q.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3)) as unknown as V3); }
  return { p: q, w: q.map((_, k) => Math.max(0.5, w0 * (1 - (k / N) ** 1.7))) };
};
const rf = (x: number, y: number, z: number, az: number, el: number, re = 0): Partial<Bones> => ({ rhIn: 1, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, re });
const lf = (x: number, y: number, z: number, az: number, el: number, le = 0): Partial<Bones> => ({ lhIn: 1, lhx: x, lhy: y, lhz: z, pAz: az, pEl: el, le });
type V = { name: string; q: Bones; cloak: (s: ReturnType<typeof solve>) => { p: V3[]; w: number[] }[] };
const WAYS: V[] = [
  // THE SWALLOW: one long line from the back toe over the front knee to the mask, both arms thrown back and out like wings, the blades their longer half; the cloak flat behind him, in points
  { name: 'A', q: P({ px: 12, pz: -19, yaw: -30, twist: -8, pitch: 38, bend: 10, faceUp: 2, faceTurn: 0, lfx: 34, lfy: 3, lft: 4, lk: 10, rfx: -36, rfy: -6, rfz: 5, rfp: 50, rft: -30, rk: -20, ...rf(-13, -21, 4, -128, 6), ...lf(-6, 24, 5, 118, 10) }),
    cloak: (s) => [0, 1, 2, 3, 4].map((i) => { const y = -9 + i * 4.5, r = add(s.neck, [-5, y * 0.8, -3]); return strip(5.2, r, add(r, [-20, y * 0.7, 2 - Math.abs(i - 2)]), add(r, [-42, y * 1.3, 4 - 4 * (i % 3)]), add(r, [-60 - 9 * ((i * 2) % 3), y * 1.9, -4 + 7 * (i % 2)])); }) },
  // THE CAT: landed as low as he goes, wide on both feet, side on, one fist out near the stone before him, the other blade still high behind him where the cut ended; the cloak a wave still in the air
  { name: 'B', q: P({ px: 2, pz: -25, yaw: -58, twist: -14, pitch: 26, bend: 18, faceUp: 0, faceTurn: 0, faceTilt: 6, lfx: 35, lfy: -4, lft: -4, lk: 16, rfx: -31, rfy: 4, rfz: 0, rfp: 0, rft: -84, rk: -58, ...lf(17, 15, -17, 38, -6), ...rf(-16, -9, 21, -160, 38) }),
    cloak: (s) => [0, 1, 2, 3, 4].map((i) => { const r = add(s.neck, [-6, -7 + i * 3.6, -3]); return strip(5.2, r, add(r, [-16, -6 + 3 * i, 4 + i]), add(r, [-35, -12 + 6 * i, 5 - 4 * i]), add(r, [-53 - 7 * (i % 2), -17 + 9 * i, -6 - 6 * i + 6 * (i % 2)])); }) },
  // THE SHEATH OF BLADES: on one knee past them, upright and cold, both blades crossed low behind him, the cloak coming down round him last
  { name: 'C', q: P({ px: 0, pz: -28, yaw: 14, twist: 10, pitch: 8, bend: 8, faceUp: -6, faceTilt: 0, lfx: 20, lfy: 2, lft: 6, lk: 14, rfx: -22, rfy: -4, rfz: 6, rfp: 62, rft: -6, rk: -8, ...rf(6, -25, -3, -58, 10), ...lf(-14, 17, -10, 142, -4) }),
    cloak: (s) => [0, 1, 2, 3, 4].map((i) => { const y = -9 + i * 4.5, r = add(s.neck, [-4, y * 0.8, -3]); return strip(5.2, r, add(r, [-13, y * 1.1, 0]), add(r, [-29, y * 1.9, 2 - 4 * (i % 2)]), add(r, [-42 - 8 * ((i * 2) % 3), y * 2.6, -16 + 6 * (i % 2)])); }) },
];
const W = 220, H = 150, AX = 135, AY = 118, K = 2, list = sides.split(',') as Side[];
const buf = Buffer.alloc(W * K * list.length * H * K * WAYS.length * 4);
WAYS.forEach((v, r) => list.forEach((side, c) => {
  const s = solve(B, v.q), px = paintBare(B, s, v.q, side, W, H, AX, AY, { flat: bare ? undefined : '#0c0a16', strips: v.cloak(s) });
  // (the foe behind him: a tile and a quarter back, upright, one flat grey)
  const g = new Bare(W, H, seer(side, AX, AY), [96, 90, 104]), f = (x: number, y: number, z: number): V3 => [-62 + x, y, z];
  g.rod(f(0, 5, 0), f(1, 4, 30), 3, 3.6, [0, 0, 0]); g.rod(f(0, -5, 0), f(1, -4, 30), 3, 3.6, [0, 0, 0]); g.rod(f(0, 0, 30), f(2, 0, 52), 6, 8, [0, 0, 0]); g.rod(f(2, -9, 50), f(8, -11, 30), 3, 2.4, [0, 0, 0]); g.rod(f(2, 9, 50), f(8, 11, 30), 3, 2.4, [0, 0, 0]); g.rod(f(4, 0, 62), f(4, 0, 64), 6.5, 6.5, [0, 0, 0]);
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    const i = (Math.floor(y / K) * W + Math.floor(x / K)) * 4, o = ((r * H * K + y) * W * K * list.length + c * W * K + x) * 4, src = px.d[i + 3] ? px.d : g.px.d[i + 3] ? g.px.d : null;
    for (let q = 0; q < 3; q++) buf[o + q] = src ? src[i + q] : [176, 170, 172][q];
    buf[o + 3] = 255;
  }
}));
writeFileSync(out, encodePng(W * K * list.length, H * K * WAYS.length, buf));
void lerp3; void mul;
