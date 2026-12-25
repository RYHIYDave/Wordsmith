// LEVEL 5, WHO LOOKS OUT: THE FLESHMANCER. A hand much too large for the wheel comes out of the light, feels its way round the rim, taps the burning stone twice with one finger, goes back in.
// By his own painters (src/art/fleshmancer_hand.ts, fleshmancer_flesh.ts), as they stand on art/flesh-one-arm at 50011db30, his newest body's one great arm of pink flesh: this file is run there:
//   copy it into <a checkout of that commit>/tools/portal_great/ ;  npx tsx tools/portal_great/5_fleshmancer.ts <out.png>      a strip of FRAMES pictures, each BOX x BOX, the wheel's middle in its middle; alpha 128 where he is still behind the stones
import { writeFileSync } from 'node:fs';
import { Solid7, paint7, ramp7 } from '../../src/art/anew_solid';
import { asFlesh, handNow } from '../../src/art/fleshmancer_hand';
import { fleshLimb } from '../../src/art/fleshmancer_flesh';
import { V, bench } from '../../src/art/items_bench';
import type { V3 } from '../../src/art/skeleton';
import { encodePng } from '../png.mjs';
import { paintWithoutCanvas } from '../../tests/helpers';
paintWithoutCanvas();
const FRAMES = 54, BOX = 264, COLS = 9;
type N = [number, number, number];
/** That arm's own pink, as his light shows it there (docs/audit/2026-12-25/flesh-one-arm-4/sign_swing_front.png). */
const PINK = ramp7('#240a1a', '#50182e', '#8a3244', '#c05a58', '#e88a74', '#f8b896', '#ffdcbc');
/** The wheel's own light on him from behind: pink, gold where it is strongest. */
const HOT = ramp7('#200820', '#3e0c34', '#701448', '#b0245c', '#ec4a70', '#ff9070', '#ffe0a0');
const smooth = (t: number): number => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
/** WHERE HIS WRIST IS, picture by picture (right, up, toward us, by the wheel's middle), how far each finger is shut (first to last), and which way the hand points. */
type Key = { f: number; p: N; way: number; each: [number, number, number, number]; near: number };
const K: Key[] = [
  { f: 0, p: [10, 8, -120], way: 190, each: [0.9, 0.9, 0.9, 0.9], near: 0.12 }, { f: 5, p: [16, 4, -34], way: 178, each: [0.6, 0.65, 0.7, 0.75], near: 0.6 }, { f: 9, p: [18, -2, 26], way: 158, each: [0.02, 0.0, 0.04, 0.1], near: 1 },
  { f: 12, p: [14, -2, 22], way: 160, each: [0.42, 0.38, 0.34, 0.36], near: 1 }, { f: 16, p: [12, 8, 26], way: 208, each: [0.08, 0.22, 0.36, 0.42], near: 1 }, { f: 20, p: [4, 16, 24], way: 258, each: [0.42, 0.3, 0.16, 0.14], near: 1 },
  { f: 24, p: [-6, 14, 26], way: 290, each: [0.12, 0.28, 0.42, 0.4], near: 1 }, { f: 28, p: [-14, 4, 24], way: 336, each: [0.4, 0.26, 0.2, 0.26], near: 1 }, { f: 32, p: [-12, -14, 32], way: 38, each: [0.08, 0.5, 0.7, 0.75], near: 1 },
  { f: 35, p: [6, -46, 52], way: 68, each: [0.24, 0.78, 0.88, 0.9], near: 1 }, { f: 37, p: [2, -32, 26], way: 73, each: [0.05, 0.8, 0.9, 0.92], near: 1 }, { f: 39, p: [6, -47, 54], way: 68, each: [0.26, 0.8, 0.9, 0.92], near: 1 }, { f: 41, p: [2, -32, 26], way: 73, each: [0.05, 0.8, 0.9, 0.92], near: 1 },
  { f: 43, p: [4, -42, 42], way: 76, each: [0.04, 0.78, 0.88, 0.9], near: 1 }, { f: 47, p: [6, -14, -14], way: 120, each: [0.6, 0.8, 0.9, 0.9], near: 0.66 }, { f: 53, p: [10, 8, -122], way: 170, each: [0.95, 0.95, 0.95, 0.95], near: 0.1 }];
function at(f: number): Key {
  let i = 0; while (i < K.length - 2 && f >= K[i + 1].f) i++;
  const a = K[i], b = K[i + 1], u = smooth((f - a.f) / (b.f - a.f)), m = (x: number, y: number): number => x + (y - x) * u; let dw = b.way - a.way; dw -= Math.round(dw / 360) * 360;
  return { f, p: [0, 1, 2].map((j) => m(a.p[j], b.p[j])) as N, way: a.way + dw * u, each: [0, 1, 2, 3].map((j) => m(a.each[j], b.each[j])) as Key['each'], near: m(a.near, b.near) };
}
const strip = new Uint8Array(COLS * BOX * Math.ceil(FRAMES / COLS) * BOX * 4);
for (let n = 0; n < FRAMES; n++) {
  const k = at(n), b = new Solid7(), big = 58 * k.near, c = Math.cos((k.way * Math.PI) / 180), s = Math.sin((k.way * Math.PI) / 180);
  asFlesh(b); b.sun = 0.4; b.below = { from: [0.3, -0.8, 0.35], k: 0.7 };
  const un = (q: N): N => { const l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l]; }, d = un([c, s, -0.12]), back = un([c * 0.12, s * 0.12, 1]), w = k.p, v = (q: N): V3 => V(q[0], q[1], q[2]), deep: N = [w[0] * 0.4 - d[0] * 30, w[1] * 0.4 - d[1] * 34, -130];
  handNow(b, 'h', { w: v(w), d: v(d), n: v(back), big, side: 1, how: 0.3, each: k.each, thumb: 0.25 + 0.3 * k.each[1], spread: 1.05 });
  // (the arm: down into the light, thinner the further off)
  const mid: N = [w[0] - d[0] * 26 * k.near, w[1] - d[1] * 28 * k.near, w[2] * 0.7 + deep[2] * 0.3];
  fleshLimb(b, 'arm', [v(deep), v(mid), v([w[0] + d[0] * 2, w[1] + d[1] * 2, w[2]])] as never, [5, 17 * k.near + 2, 14 * k.near] as never, v([0, 1, 0.3]) as never, 7, 10 as never, { cuts: [], whose: [1], shut: true, veins: true } as never);
  for (const q of b.stuffs) { q.ramp = q.ramp.map((r, i) => [0, 1, 2].map((j) => Math.round(r[j] * 0.35 + PINK[i][j] * 0.65))) as never; q.low = q.ramp.map((r, i) => [0, 1, 2].map((j) => Math.round(r[j] * 0.35 + HOT[i][j] * 0.65)) as never); q.lows = 1; }
  const { px, z } = paint7(b, bench(1, BOX / 2, BOX / 2, BOX), [], BOX, BOX, null, null, undefined, [-0.6, 0.66, 0.44]);
  for (let y = 0; y < BOX; y++) for (let x = 0; x < BOX; x++) {
    const i = (y * BOX + x) * 4; if (!px.d[i + 3]) continue;
    // (down in the light it burns away: four steps)
    const deepAt = z[y * BOX + x], e = deepAt > -14 ? 0 : deepAt > -32 ? 0.16 : deepAt > -52 ? 0.38 : deepAt > -76 ? 0.62 : 0.84, o = ((Math.floor(n / COLS) * BOX + y) * COLS * BOX + (n % COLS) * BOX + x) * 4;
    for (let j = 0; j < 3; j++) strip[o + j] = Math.round(px.d[i + j] * (1 - e) + [46, 10, 52][j] * e); strip[o + 3] = deepAt > -4 ? 255 : 128; // (128: behind the stones, seen only inside the opening)
  }
}
writeFileSync(process.argv[2], encodePng(COLS * BOX, Math.ceil(FRAMES / COLS) * BOX, Buffer.from(strip.buffer)));
