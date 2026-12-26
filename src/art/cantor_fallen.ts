// HIS SINGERS STRUCK DOWN (the Cantor's fight, art/cantor_fight.ts): how each of the four comes to lie on the sand, no two alike, each built as it lies there and not turned over from how he stood:
//   0, the deepest voice   on his face, one arm under him, the other flung out before him, his hood come over his head
//   1                      on his left side, his knees drawn up in his robe, one hand open by his face
//   2                      on his back over his own broken pipe, bent up over it, one arm flung out, his mouth open
//   3, the highest         down on his knees, folded forward till his forehead is on the sand, his robe pooled round him
// HIS CLOTH LIES ON THE GROUND: a few broad folds from the body out to an edge in points. Frame: his feet stand at 0; x the way he looks, y to his left, z up; a length is a picture dot.
import { along, ring } from './anew_solid';
import type { Solid7 } from './anew_solid';
import { add, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

/** The stuffs he is made of, by their numbers. */
export interface Cloths { ROBE: number; CAPE: number; LIN: number; HEM: number; SKIN: number; DARK: number; BONE: number; IRON: number }
/** Where his head comes to lie, from the way he looks (degrees to his left), and how far his middle lies that way from where his feet stood (dots); told again to the game (act1/cantor_fight.gd LIES). */
export const FALLEN = [{ head: 0, far: 30 }, { head: 90, far: 24 }, { head: 180, far: 26 }, { head: 0, far: 6 }] as const;

const h1 = (i: number, j = 0): number => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
/** A place along a body that lies: its middle, how far the cloth goes from it to its left and to its right, how high it stands there, how much its top is to the left. */
interface Place { c: V3; l: number; r: number; h: number; top?: number }
/** CLOTH OVER WHAT LIES: at each place a rib from the ground on its right over the top to the ground on its left; every second fold a valley; its edge on the sand in points. `open` (sand's side) is never seen. */
function over(b: Solid7, name: string, m: number, back: number, ps: readonly Place[], o: { n?: number; seed?: number; fold?: number; ends?: number; flat?: number } = {}): V3[][] {
  const n = o.n ?? 11, fold = o.fold ?? 0.12, seed = o.seed ?? 0, N = ps.length - 1;
  const rows = ps.map((p, i) => {
    const t = norm(sub(ps[Math.min(N, i + 1)].c, ps[Math.max(0, i - 1)].c), [1, 0, 0]), L = norm(cross([0, 0, 1], t));
    return Array.from({ length: n }, (_, j) => {
      const k = (j / (n - 1)) * 2 - 1, wide = k > 0 ? p.l : p.r, valley = j % 2 ? 1 : -1, edge = Math.abs(k), low = Math.max(0, edge - 0.55) / 0.45;
      // (the higher the body the steeper it falls off it, then runs out on the sand)
      const z = p.h * Math.max(0, 1 - edge ** (o.flat ?? 2.4)) ** 0.62 * (1 - 0.13 * (valley > 0 ? 1 : 0) * (edge > 0.2 ? 1 : 0)) + (edge > 0.6 ? (valley < 0 ? 1.5 : 0.35) * (1 - low) + (valley < 0 ? 0.8 : 0.3) : 0);
      const out = wide * (k + (p.top ?? 0) * (1 - edge) * (1 - edge)) * (1 + (edge > 0.6 ? fold * valley * (0.6 + 0.8 * h1(j + seed, i)) : 0));
      const push = (i === 0 ? -1 : i === N ? 1 : 0) * (o.ends ?? 0) * (valley > 0 ? 1 : 0.1) * (0.6 + 0.7 * h1(j + seed, 7));
      return add(add(p.c, add(mul(L, out), mul(t, push))), [0, 0, Math.max(0.4, z)]);
    });
  });
  b.loft(name, m, rows, { open: true, back });
  return rows;
}
const tube = (b: Solid7, name: string, m: number, ps: readonly (readonly [V3, number])[], n = 7, ref: V3 = [0, 0, 1], cap: readonly [boolean, boolean] = [true, true]): void => b.loft(name, m, along(ps.map(([p, r]) => ({ p, x: r, y: r })), ref, n, 180 / n), { cap });
/** A sleeve that lies there with his forearm and his hand out of it: from the shoulder over the elbow to the hand; the hand flat, its fingers a little open. */
function arm(b: Solid7, name: string, c: Cloths, sh: V3, el: V3, hand: V3, o: { palm?: boolean; wide?: number } = {}): void {
  const w = o.wide ?? 4.6, mid = lerp3(el, hand, 0.52);
  b.loft(`sleeve${name}`, c.ROBE, along([{ p: sh, x: 4.6, y: 4.6 }, { p: lerp3(sh, el, 0.6), x: 4.2, y: 4.4 }, { p: el, x: 4.2, y: 4.8 }, { p: mid, x: w * 0.72, y: w * 1.25 }], [0, 0, 1], 8, 22), { back: c.LIN, cap: [true, false] });
  b.loft(`cuff${name}`, c.HEM, along([{ p: lerp3(el, hand, 0.45), x: w * 0.74, y: w * 1.22 }, { p: lerp3(el, hand, 0.56), x: w * 0.76, y: w * 1.32 }], [0, 0, 1], 8, 22), { back: c.LIN });
  tube(b, `fore${name}`, c.SKIN, [[lerp3(el, hand, 0.4), 1.7], [hand, 1.35]], 6);
  const f = norm([hand[0] - el[0], hand[1] - el[1], 0], [1, 0, 0]), l: V3 = [-f[1], f[0], 0];
  b.block(`palm${name}`, c.SKIN, add(hand, mul(f, 1.6)), mul(f, 2.1), mul(l, 1.9), [0, 0, 0.75]);
  for (let i = 0; i < 4; i++) { const s = (i - 1.5) * 1.05, d = norm(add(f, mul(l, (i - 1.5) * 0.24))), a = add(add(hand, mul(f, 3.2)), mul(l, s)); tube(b, `f${name}${i}`, c.SKIN, [[a, 0.7], [add(a, add(mul(d, 2.4), [0, 0, o.palm ? 1.6 : 0.2])), 0.65], [add(a, add(mul(d, 4.1 - 0.5 * Math.abs(i - 1.3)), [0, 0, o.palm ? 2.4 : -0.2])), 0.5]], 4); }
}
/** His bald head, `f` the way the face looks, `u` where its crown is. */
function head(b: Solid7, c: Cloths, at: V3, f0: V3, u0: V3, mouth = 0): void {
  const u = norm(u0), f = norm(sub(f0, mul(u, dot(f0, u)))), l = cross(u, f), P = (x: number, y: number, z: number): V3 => { const q = add(at, add(mul(f, x), add(mul(l, y), mul(u, z)))); return [q[0], q[1], Math.max(0.3, q[2])]; };
  const hr = (x0: number, x: number, y: number, z: number): V3[] => Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * Math.PI * 2; return P(x0 + Math.cos(a) * x, Math.sin(a) * y, z); });
  b.loft('head', c.SKIN, [hr(1.0, 2.4, 2.3, -6.2), hr(0.9, 3.5, 3.1, -3.4), hr(0.3, 4.4, 3.8, 0.6), hr(-0.2, 4.6, 4.0, 3.4), hr(-0.6, 3.4, 3.1, 5.9), hr(-0.8, 1.2, 1.1, 7)], { cap: [true, true] });
  for (const q of [1, -1]) b.block(`eye${q}`, c.DARK, P(4.0, q * 1.7, 1.0), mul(f, 0.7), mul(l, 1.0), mul(u, 0.55));
  b.block('mouth', c.DARK, P(4.0, 0, -3 - 0.5 * mouth), mul(f, 0.8), mul(l, 1.2), mul(u, 0.6 + 1.3 * mouth));
}
/** Bare soles out of the hem. */
function foot(b: Solid7, name: string, c: Cloths, heel: V3, toe: V3): void { tube(b, `foot${name}`, c.SKIN, [[heel, 1.9], [lerp3(heel, toe, 0.5), 1.7], [toe, 1.1]], 6); }

/** HIM AS HE LIES, `way` 0 to 3. `set`: how far he has settled (0 as he strikes the ground, his cloth still full of air; 1 as he stays). `long`: his pipe's length. */
export function fallenSolid(b: Solid7, way: number, set: number, c: Cloths, long: number): void {
  const k = Math.max(0, Math.min(1, set)), air = 1 + 0.45 * (1 - k) ** 2 - 0.1 * Math.sin(Math.PI * k), out = 1 - 0.2 * (1 - k) ** 2 + 0.05 * Math.sin(Math.PI * k);
  const P = (x: number, y: number, l: number, r: number, h: number, top = 0): Place => ({ c: [x, y, 0], l: l * out, r: r * out, h: h * air, top });
  if (way === 0) {
    // (one leg straight, the other drawn up out to his right; his trunk bent to the other side and turned a little on the arm that is under him; the robe has slid to his left and lies there in folds)
    foot(b, 'L', c, [-1, 15, 2.2], [-9, 19, 1.2]);
    foot(b, 'R', c, [9, -23, 2.4], [3, -30, 1.3]);
    over(b, 'knee', c.ROBE, c.LIN, [P(8, -21, 7, 8, 2.6), P(16, -20, 8, 8, 8.4), P(24, -16, 9, 7.5, 11.5), P(29, -6, 9, 9, 11)], { n: 9, seed: 71, fold: 0.16, ends: 3 });
    over(b, 'robe', c.ROBE, c.LIN, [P(-4, 14, 14, 11, 2.4), P(5, 11, 17, 12, 5.4), P(16, 6, 19, 12, 8.4), P(27, 0, 18, 11.5, 13), P(37, -3, 13, 10, 10.4), P(47, -2, 11, 10, 12)], { seed: 3, fold: 0.18, ends: 3.6 });
    // (the arm that is under him: its elbow stands out at his side)
    b.loft('sleeveL', c.ROBE, along([{ p: [48, 7, 5.8], x: 4.6, y: 4.8 }, { p: [43, 17, 4], x: 4.2, y: 4.8 }, { p: [35, 11, 3], x: 3.6, y: 4 }], [0, 0, 1], 8, 22), { back: c.LIN, cap: [true, true] });
    arm(b, 'R', c, [47, -10, 7], [55, -22, 3.8], [69, -22, 1.4], { wide: 5.4 });
    over(b, 'cape', c.CAPE, c.LIN, [P(30, -3, 17, 13, 12.2), P(40, -3, 18, 14.5, 13.6, 0.12), P(49, 0, 14.5, 13, 14, 0.1), P(55, 3, 9, 8.5, 10.2)], { seed: 11, fold: 0.2, ends: 2.8 });
    over(b, 'capehem', c.HEM, c.LIN, [P(28.6, -3, 17.4, 13.4, 12.3), P(30.6, -3, 17.5, 13.5, 12.7)], { seed: 11, fold: 0.2, ends: 0 });
    // (the hood, come over his head, which lies turned on its cheek)
    over(b, 'hood', c.CAPE, c.LIN, [P(51.5, 3, 9.4, 9, 11.2), P(57.5, 5, 9, 8.2, 13.6), P(63, 8, 7.6, 7, 12), P(67, 11, 5.2, 4.6, 6.8), P(69, 13, 2.8, 2.4, 1.6)], { n: 9, seed: 5, fold: 0.1, flat: 2.8 });
  } else if (way === 1) {
    // (along y: his head to his left; his knees drawn up before him, x)
    foot(b, 'L', c, [11, -12, 2.2], [20, -15, 1.4]);
    foot(b, 'R', c, [6, -14, 2.4], [14, -20, 1.4]);
    // (thigh and shin in the cloth: from his hip out to the knees, and back to the hem)
    over(b, 'shins', c.ROBE, c.LIN, [P(6, -16, 9, 10, 2.4), P(12, -9, 9, 10, 7), P(19, 0, 8.5, 9, 10), P(24, 10, 8, 8, 12.5)], { n: 9, seed: 21, fold: 0.16, ends: 3 });
    over(b, 'thighs', c.ROBE, c.LIN, [P(29, 13, 7, 6, 6), P(24, 12, 9, 9, 13), P(13, 9, 10, 11, 14.5), P(1, 9, 11, 13, 16), P(-8, 9, 11, 12, 8)], { n: 9, seed: 26, fold: 0.12 });
    over(b, 'robe', c.ROBE, c.LIN, [P(-1, 2, 11, 12, 11), P(-1, 11, 11, 12, 16), P(0, 21, 10, 11, 13), P(1, 31, 10, 11, 15), P(2, 38, 9, 10, 16)], { seed: 31, fold: 0.15 });
    over(b, 'cape', c.CAPE, c.LIN, [P(-1, 24, 15, 13, 14.6), P(0, 32, 16, 14, 17), P(2, 40, 13, 12, 16), P(3.5, 46, 8, 8, 10)], { seed: 41, fold: 0.2, ends: 3 });
    over(b, 'capehem', c.HEM, c.LIN, [P(-1, 22.4, 15.4, 13.4, 14.6), P(-1, 24.4, 15.5, 13.5, 15)], { seed: 41, fold: 0.2 });
    over(b, 'hood', c.CAPE, c.LIN, [P(0, 42, 8.5, 9.5, 12), P(-1.4, 47, 7, 9, 10), P(-2.4, 51, 4, 6.5, 4)], { n: 7, seed: 45 });
    head(b, c, [7.5, 51.5, 4.6], [0.93, 0.1, 0.32], [0.16, 1, 0.1], 0.35);
    arm(b, 'R', c, [6, 37, 9], [17, 33, 4], [24.5, 43, 1.6], { palm: true, wide: 5 });
  } else if (way === 2) {
    // (his pipe under him, broken: he lies over the thick end of it)
    const A: V3 = [-22, 24, 3.4], Z: V3 = [-44, -21, 3.2], q = norm(sub(Z, A)), ragged = along([{ p: A, x: 3.4, y: 3.4 }, { p: lerp3(A, Z, 0.5), x: 3.1, y: 3.1 }, { p: Z, x: 2.8, y: 2.8 }], [0, 0, 1], 9);
    ragged[2] = ragged[2].map((p, j) => add(p, mul(q, (j % 3) * 2.6 - 1.2)));
    b.loft('pipe', c.BONE, ragged, { cap: [false, false] });
    b.loft('pipein', c.DARK, along([{ p: add(A, mul(q, 2.6)), x: 2.5, y: 2.5 }, { p: add(A, mul(q, 0.2)), x: 2.7, y: 2.7 }], [0, 0, 1], 9), { cap: [true, false] });
    b.loft('band16', c.IRON, along([{ p: lerp3(A, Z, 0.2), x: 3.7, y: 3.7 }, { p: lerp3(A, Z, 0.24), x: 3.7, y: 3.7 }], [0, 0, 1], 9));
    foot(b, 'L', c, [9, 7, 2.4], [14, 10, 6.4]);
    foot(b, 'R', c, [7, -8, 2.4], [13, -12, 5.6]);
    // (one knee stands up in the cloth)
    over(b, 'robe', c.ROBE, c.LIN, [P(9, 0, 14, 14, 2.6), P(1, 0.5, 13.5, 12.5, 7.5, 0.3), P(-8, 1, 12, 11, 13.5, 0.55), P(-17, 0.5, 11, 10.5, 9.5, 0.1), P(-27, 0, 10, 10, 12.5), P(-36, 0, 10, 10, 16), P(-44, 0, 10, 10, 13)], { seed: 51, fold: 0.17, ends: 3.2 });
    over(b, 'cape', c.CAPE, c.LIN, [P(-27, 0, 16, 15, 11.8), P(-35, 0, 18, 16.5, 17), P(-44, 0, 17, 16, 14.4), P(-51, 0, 12, 12, 7), P(-57, 0, 9, 9, 1.6)], { seed: 61, fold: 0.22, ends: 3 });
    over(b, 'capehem', c.HEM, c.LIN, [P(-25.4, 0, 16.4, 15.4, 11.6), P(-27.4, 0, 16.5, 15.5, 12.3)], { seed: 61, fold: 0.22 });
    tube(b, 'neck', c.SKIN, [[[-47, 0, 10], 2.6], [[-53, 0.5, 7], 2.3]], 7);
    head(b, c, [-57.5, 1, 5.6], [-0.42, 0.22, 0.9], [-0.95, 0.1, -0.36], 1);
    arm(b, 'L', c, [-44, 9, 8], [-49, 22, 4], [-43, 35, 1.6], { palm: true, wide: 5.4 });
    // (the other arm lies over his belly)
    arm(b, 'R', c, [-43, -9, 9], [-33, -14, 9.5], [-24, -5, 12.6], { wide: 4.4 });
  } else {
    // (a heap: his robe pooled round his knees, his back a long slope down to his head)
    const pool = (z: number, x: number, rx: number, ry: number, w: number): V3[] => ring([x, 0, z * (z > 1 ? air : 1)], [rx * out, 0, 0], [0, ry * out, 0], 16, (_d, j) => 1 + (j % 2 ? w : -w) * (0.6 + 0.8 * h1(j, 3)));
    b.loft('robe', c.ROBE, [pool(21, -4, 4, 5, 0), pool(18, -3, 8.5, 8.5, 0.03), pool(11, -1, 12.5, 11, 0.05), pool(3.6, 1, 17, 14, 0.09), pool(0.5, 2, 21, 17.5, 0.13)], { back: c.LIN, cap: [true, false] });
    foot(b, 'L', c, [-14, 5, 2.2], [-24, 7, 1.4]);
    foot(b, 'R', c, [-14, -5, 2.2], [-23, -8, 1.4]);
    const bow = (x: number, z: number, y: number, h: number, w: number): V3[] => Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * Math.PI * 2, v = 1 + (j % 2 ? w : -w), co = Math.cos(a), si = Math.sin(a); return [x + 0.45 * h * co * v, si * y * out * v, Math.max(0.5, z * air + co * h * v)] as V3; });
    b.loft('back', c.ROBE, [bow(-4, 13, 9.5, 8.5, 0.02), bow(6, 14, 9.5, 7.8, 0.03), bow(15, 11.5, 10, 7.4, 0.03), bow(22, 8.4, 8, 5.6, 0)], { back: c.LIN, cap: [true, true] });
    arm(b, 'L', c, [16, 9, 9], [23, 17, 4], [34, 13, 1.4], { wide: 5 });
    arm(b, 'R', c, [16, -9, 9], [22, -17, 4], [35, -15, 1.4], { wide: 5 });
    b.loft('cape', c.CAPE, [bow(2, 13.4, 13, 9.8, 0.1), bow(9, 13.6, 13.6, 9.6, 0.09), bow(18, 11, 12, 8.4, 0.06), bow(25, 7.6, 7.5, 5.6, 0)], { back: c.LIN });
    b.loft('capehem', c.HEM, [bow(0.6, 13.2, 13.2, 9.9, 0.1), bow(2.4, 13.4, 13.4, 10.1, 0.1)], { back: c.LIN });
    b.loft('hood', c.CAPE, [bow(23, 8.6, 7.4, 5.8, 0.03), bow(27, 8.2, 6.6, 5.2, 0.03), bow(30, 6.8, 5, 4, 0)], { back: c.LIN });
    head(b, c, [33.5, 0, 5.4], [0.28, 0, -0.96], [0.95, 0, 0.3], 0);
  }
  void long;
}
