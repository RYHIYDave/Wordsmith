// WHAT STANDS AND LIES IN THE CHAINED ONE'S NEW FIGHT (his page: docs/audit/2026-12-23/chained-fight): the links of the great chain at his neck; the post it is fast
// to, and that post torn out with its lump of floor, four sizes of it and the bare ring; the pit's four columns, whole, cracked and gone; its fire baskets. Baked by
// tools/chained_fight_fx_bake.ts, laid by godot/scripts/chained_fight_fx.gd. As the hall is seen: x the floor's x, y against the floor's y, z up.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { Solid7, along, paint7, ring } from './anew_solid';
import { stage } from './skin';
import { BLACK7, HOT7, IRONWORK, RUST7B, STONE7, at3, flatLink, hookOnEnd } from './chained_anew';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { ramp7 } from './anew_solid';
import { ENEMY_RIM } from './mkit';
const TAU = Math.PI * 2, BIG = 1.2;
export interface Pic { px: Px; ax: number; ay: number }
/** The hall's own stone: iron grey gone violet in the shade, warm where its fires reach. */
const HALL7 = ramp7('#120e20', '#231a30', '#3a2c42', '#584656', '#7a6470', '#9a8482', '#bca89c');
const RUST7 = ramp7('#1c0e1e', '#341a2a', '#502a34', '#6f3d3b', '#845041', '#986a4d', '#b08462');
type M = { iron: number; hot: number; stone: number; rust: number };
function solid(size: number, make: (b: Solid7, m: M) => void, rim = false): Pic {
  const W = size * 2 + 1, b = new Solid7(); b.fire = HOT7;
  const m = { iron: b.stuff({ ramp: BLACK7, gain: 1.45, lift: 0, edge: true, least: 1, takes: 0.8, bold: 1.3, steps: [0, 1, 2, 2, 3, 4, 5] }), hot: b.stuff({ ramp: HOT7, takes: 0, glows: true, gain: 0.9, lift: 0.2 }), stone: b.stuff({ ramp: rim ? STONE7 : HALL7, gain: 1.45, lift: 0.05, edge: true }), rust: b.stuff({ ramp: RUST7, gain: 1.3, lift: 0.05, edge: true }) };
  make(b, m);
  const st = stage('front', size, size, { w: W, h: W }), dr = paint7(b, st, [], W, W, null);
  edge(dr.px, rim ? ENEMY_RIM : '#1a1230');
  return { px: dr.px, ax: size, ay: size };
}
export const WAYS = 24;
/** A link by the way it lies on the SCREEN, its broad side or its edge to the eye; `v` of KINDS, none beaten like the next, one and a half of them eaten by rust (chained_anew.ts flatLink).
 * `kind` 0 the great chain at his neck; 1 the loose one of his wrist; 2 the same in the sweep, a third thicker, its upper face in the light. */
const EATEN7 = ramp7('#140a1a', '#241222', '#3a1e28', '#54302e', '#6a4038', '#8a6050', '#a88874');
export const KINDS = 5;
export function paintChain(kind: number, w: number, broad: boolean, v: number, hot = false): Pic {
  const bk = stage('front', 0, 0, { w: 8, h: 8 }).back, a = (w / WAYS) * Math.PI, ca = Math.cos(a), sa = Math.sin(a), of = (x: number, y: number): V3 => norm([bk[0][0] * x + bk[0][1] * y, bk[1][0] * x + bk[1][1] * y, bk[2][0] * x + bk[2][1] * y]), t = of(ca, sa), s = of(-sa, ca), eye = cross(t, s), size = [22, 12, 14][kind], W = size * 2 + 1, b = new Solid7();
  b.fire = HOT7;
  const iron = b.stuff({ ramp: BLACK7, gain: 1.45, lift: [-0.03, -0.02, 0.12][kind], edge: true, least: 1, takes: 0.8, bold: 1.35, steps: kind === 2 ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 1, 2, 3, 3, 4] }), rust = b.stuff({ ramp: EATEN7, gain: 1.3, lift: -0.02, edge: true, steps: [0, 1, 2, 2, 3, 4, 5] }), glow = b.stuff({ ramp: HOT7, takes: 0, glows: true, gain: 0.9, lift: 0.2 });
  const [long, wide, r] = [[20, 10.4, 1.15], [11.6, 6.6, 0.8], [15, 8.2, 1]][kind];
  // (its place in the row of beaten links: one that is not of rust, and one that is)
  IRONWORK.n = [2, 11, 23, 30, 17][v]; IRONWORK.rust = -1;
  flatLink(b, 'l', hot ? glow : v === 2 || (v === 4 && !broad) ? rust : iron, [0, 0, 0], t, broad ? eye : norm(add(s, mul(eye, 0.3))), long * [1, 0.92, 1.07, 1.14, 0.86][v], wide * [1, 1.14, 0.9, 0.84, 1.06][v], r * [1, 1.1, 0.86, 0.95, 1.2][v]);
  const dr = paint7(b, stage('front', size, size, { w: W, h: W }), [], W, W, null);
  edge(dr.px, '#0a081a');
  return { px: dr.px, ax: size, ay: size };
}
/** His hook, of the same iron, flying point first (`lie`: on its side on the floor). */
export const HOOKS = 32;
export const paintHook2 = (w: number): Pic => { const a = (w / HOOKS) * TAU, t: V3 = [Math.cos(a), -Math.sin(a), -0.1], s = cross([0, 0, 1], t); return solid(40, (b, m) => { IRONWORK.flat = true; IRONWORK.rust = -1; IRONWORK.n = 4; hookOnEnd(b, 'h', m, [0, 0, 2.6], norm(t), s, 1.08); IRONWORK.flat = false; }); };
const POST_R = 15, POST_H = 46;
/** The post, `u` its way up; `cake` how much of the floor is still on it (0: standing in it), `half`: broken off short. */
function post(b: Solid7, m: M, c: V3, u: V3, to: V3, cake: number, high = POST_H): void {
  const x = norm(sub(to, mul(u, to[0] * u[0] + to[1] * u[1] + to[2] * u[2])), norm(cross(u, [0.2, 0.9, 0.1]))), y = cross(u, x), R = (z: number, r: number, k = 0, sd = 1): V3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i >> 1) + (i % 2 ? 0.07 : -0.07)) * TAU / 4 + 0.35, q = r * 1.3 * (1 + k * (hash(i, sd, 41) - 0.5)); return at3(at3(c, x, Math.cos(a) * q), y, Math.sin(a) * q, u, z); });
  if (high > 0) {
    b.loft('pstone', m.stone, [R(0, POST_R + (cake ? 0 : 3)), R(cake ? 1 : 5, POST_R + (cake ? 0 : 2.4)), R(8, POST_R), R(high - 3, POST_R - 1.5, 0.06), R(high, POST_R - 4, 0.2, 2)], { cap: [true, true], dk: (i, j) => 0.04 + (j % 2 ? -0.06 : 0.02) + (i === 3 ? 0.05 : 0) });
    const z = high * 0.67; b.loft('pband', m.iron, [R(z - 3, POST_R + 0.4), R(z - 3, POST_R + 2), R(z + 3, POST_R + 2), R(z + 3, POST_R + 0.4)], { dk: (i) => (i === 1 ? 0.04 : 0) });
  }
  if (cake > 0) {
    const g = 34 * cake, F = (z: number, r: number, k: number, sd: number): V3[] => Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU, q = r * (1 + k * (hash(i, sd, 43) - 0.5)); return at3(at3(c, x, Math.cos(a) * q), y, Math.sin(a) * q, u, z + 5 * k * (hash(i, sd, 47) - 0.5)); });
    b.loft('cake', m.stone, [F(-24 * cake, g * 0.22, 0.8, 5), F(-15 * cake, g * 0.62, 0.7, 6), F(-7, g * 0.86, 0.5, 7), F(-2, g * 0.94, 0.4, 8), F(1.4, g * 0.9, 0.4, 8)], { cap: [true, true], dk: (i, j) => [-0.24, -0.16, -0.08, 0.02][i] + 0.16 * (hash(i, j, 61) - 0.5) });
    // (what came up with it: blocks of the bed under the paving, each its own way, pressed into the lump)
    for (let i = 0; i < 15; i++) { const a = i * 2.4 + hash(i, 1, 63), z = -2 - 20 * cake * (i / 15), q = g * (0.98 - 0.72 * (i / 15) ** 1.6), o = norm(add(add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), mul(u, -0.5 - 0.6 * (i / 15)))), p = at3(at3(at3(c, x, Math.cos(a) * q), y, Math.sin(a) * q, u, z), o, -1.5), k = (5.4 + 4 * hash(i, 2, 63)) * cake ** 0.6, e = norm(cross(o, at3(u, x, hash(i, 3, 63) - 0.5))), w = cross(o, e); b.block(`bed${i}`, i % 5 === 3 ? m.rust : m.stone, p, mul(o, k * 0.55), mul(e, k * (0.8 + 0.5 * hash(i, 4, 63))), mul(w, k * 0.62), -0.1 + 0.18 * (hash(i, 5, 63) - 0.5)); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, p = at3(at3(c, x, Math.cos(a) * g * 0.72), y, Math.sin(a) * g * 0.72, u, 4 + 2.4 * hash(i, 3, 9)); b.block(`flag${i}`, m.rust, p, at3(mul(x, 7.4 * cake ** 0.5), y, 1.4), at3(mul(y, 5.6 * cake ** 0.5), x, -1), mul(u, 2.4), -0.1 + 0.1 * hash(i, 8, 2)); }
  }
  const top = at3(c, u, high > 0 ? high + 2 : -8), Q = Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * TAU; return at3(at3(top, u, 5 + Math.sin(a) * 9), x, (cake || !high ? 0 : 4) + Math.cos(a) * 9); });
  b.loft('pring', m.iron, along(Q.map((p) => ({ p, x: 2.7, y: 2.7 })), y, 6), {});
}
const big = (f: (b: Solid7, m: M) => void) => (b: Solid7, m: M): void => { f(b, m); for (const t of b.tris) (t as { p: readonly V3[] }).p = t.p.map((p) => mul(p, BIG)); };
export const paintPost = (): Pic => solid(78, big((b, m) => post(b, m, [0, 0, 0], [0, 0, 1], [1, -1, 0], 0)));
/** The stone at the chain's end, `size` 4 (all of it) to 1, 0 the bare ring; its ring drawn toward `az` (of 8, the floor's x and on toward its y) and `el` (of 3) up. The picture's point is its middle. */
export const STONE_EL = [6, 45, 80] as const;
export const paintStone = (size: number, az: number, el: number): Pic => {
  const a = (az / 8) * TAU, e = (STONE_EL[el] * Math.PI) / 180, u: V3 = [Math.cos(a) * Math.cos(e), -Math.sin(a) * Math.cos(e), Math.sin(e)], q = [[0, 0], [0, 18], [0.42, 32], [0.7, 42], [0.95, POST_H]][size];
  return solid(size ? 84 : 26, big((b, m) => post(b, m, mul(u, size ? -q[1] * 0.35 : 4), u, [0, 0, 1], q[0], q[1])));
};
/** A column of the pit: 0 whole, 1 cracked, 2 broken off. The hall's own dark drums (as the two he pulls down as he comes: chained_scene.ts), squat, chipped, each with
 * two bands of black iron, their rust run down the stone, and a groove worn round it where chains have gone. */
const DRUM7 = ramp7('#0d0a1a', '#1b1628', '#2c2540', '#423a57', '#5d5470', '#80768f', '#aaa0b2');
export const paintColumn = (kind: number): Pic => solid(112, (b, m) => {
  const stone = b.stuff({ ramp: DRUM7, gain: 1.4, lift: 0.04, edge: true }), dark = b.stuff({ ramp: DRUM7, gain: 0.35, lift: 0 }), N = 12, h = 92;
  const R = (z: number, r: number, k: number, sd: number, tip = 0): V3[] => Array.from({ length: N }, (_, i) => { const a = ((i + 0.5) / N) * TAU, q = r * (1 - k * hash(i, sd, 13) ** 2); return [Math.cos(a) * q, Math.sin(a) * q, z + tip * (hash(i, sd, 29) - 0.35)]; });
  const Q = (z: number, r: number, sd: number): V3[] => Array.from({ length: 8 }, (_, i) => { const a = (((i >> 1) + (i % 2 ? 0.1 : -0.1)) * TAU) / 4 + TAU / 8, q = r * (1 - 0.14 * hash(i, sd, 5)); return [Math.cos(a) * q, Math.sin(a) * q, z]; });
  b.loft('cobase', stone, [Q(0, 25, 1), Q(6, 25, 1), Q(8, 21, 2), Q(12, 20, 2)], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.04) });
  // (drum on drum, a dark joint between, none quite the size of the last)
  const drums = kind === 2 ? [[12, 27, 14.6]] : [[12, 29, 14.8], [30, 47, 14.2], [48, 64, 14.6], [65, h - 12, 14]];
  drums.forEach(([z0, z1, r], i) => b.loft(`codrum${i}`, stone, [R(z0, r - 1.8, 0.05, i), R(z0 + 1.6, r, 0.1, i), R((z0 + z1) / 2, r + 0.3, 0.05, i + 9), R(z1 - 1.6, r, 0.16, i + 20), R(z1, r - 1.8, 0.1, i + 20)], { cap: [true, true], dk: (k, j) => 0.09 * (hash(j, i, 3) - 0.5) + (k === 0 ? -0.08 : 0) }));
  if (kind === 2) {
    b.loft('cotorn', stone, [R(27, 13, 0.1, 31), R(34, 12, 0.3, 32, 22), R(35, 4, 0.3, 33, 10)], { cap: [false, true], dk: (k, j) => (k ? 0.16 : 0) + (j % 2 ? -0.06 : 0.04) });
    for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.3, r = 23 + 9 * hash(i, 4, 4), k = 3 + 4 * hash(i, 6, 1); b.block(`cobit${i}`, stone, [Math.cos(a) * r, Math.sin(a) * r, k * 0.7], [k, k * 0.4, 0.6], [-k * 0.4, k * 0.9, 0.4], [0.5, -0.4, k * 0.7], 0.1 * hash(i, 2, 2)); }
    b.loft('coband0', m.iron, [R(18, 14.6, 0, 1), R(18, 16.4, 0, 1), R(23, 16.4, 0, 1), R(23, 14.6, 0, 1)], { dk: () => -0.1 });
    return;
  }
  b.loft('cocap', stone, [Q(h - 12, 17, 3), Q(h - 7, 20, 3), Q(h - 6, 24, 4), Q(h, 24, 4)], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.05) });
  for (const [i, z] of [21, 72].entries()) {
    b.loft(`coband${i}`, m.iron, [R(z - 3, 14.8, 0, 1), R(z - 3, 16.8, 0, 1), R(z + 3, 16.8, 0, 1), R(z + 3, 14.8, 0, 1)], { dk: () => -0.08 });
    for (let j = 0; j < 4; j++) { const a = -1.2 + j * 0.75, o: V3 = [Math.cos(a), Math.sin(a) - 0.3, 0], e = norm(o); b.block(`corust${i}${j}`, m.rust, at3([0, 0, z - 6 - 3 * hash(i, j, 8)], e, 14.3), mul(e, 0.7), mul(cross([0, 0, 1], e), 0.8), [0, 0, 3 + 3 * hash(i, j, 8)], -0.32); }
  }
  // (TALLIES, four and one across, row over row, as high up as his arm goes: the years)
  const cutIn = b.stuff({ ramp: ramp7('#57506a', '#6c647e', '#80788e', '#948c9c', '#a8a0ac', '#bab4bc', '#ccc8cc'), gain: 0.3, takes: 0, lift: 0.1 });
  for (let row = 0; row < 7; row++) for (let g = 0; g < 3; g++) { if (hash(row, g, 71) < 0.18) continue; const z = [15, 31, 37, 50, 56, 62, 79][row], a0 = -1.5 + g * 0.52 + 0.1 * hash(row, g, 72); if (row === 6 && g) continue; for (let i = 0; i < 5; i++) { const an = a0 + (i < 4 ? i * 0.085 : 0.13), e: V3 = [Math.cos(an), Math.sin(an), 0], w = cross([0, 0, 1], e), h2 = 1.9 + 0.5 * hash(i, row, 73); b.block(`tl${row}${g}${i}`, cutIn, at3([0, 0, z], e, 15), mul(e, 0.35), i < 4 ? mul(w, 0.3) : add(mul(w, 2.6), [0, 0, 1.3]), i < 4 ? [0, 0, h2] : [0, 0, 0.32]); } }
  // (worn round by chains)
  b.loft('cowear', dark, [R(43, 13.4, 0, 2), R(43.6, 14.9, 0, 2), R(45.4, 14.9, 0, 2), R(46, 13.4, 0, 2)], {});
  // (cracked: a black way up through the drums, a bite out of the shoulder)
  if (kind === 1) {
    for (let i = 0; i < 9; i++) { const a = -1.75 + i * 0.13 + 0.2 * (i % 2), z = 25 + i * 5.6, e: V3 = [Math.cos(a), Math.sin(a), 0]; b.block(`cogap${i}`, dark, at3([0, 0, z], e, 14.5), mul(e, 1.3), add(mul(cross([0, 0, 1], e), 2.3 + 1.6 * hash(i, 1, 1)), [0, 0, i % 2 ? 1.6 : -1.6]), [0, 0, 3.4], -0.4); }
    for (let i = 0; i < 4; i++) { const a = 0.2 + i * 1.4, k = 2.4 + 2 * hash(i, 9, 9); b.block(`cobit${i}`, stone, [Math.cos(a) * 28, Math.sin(a) * 28, k * 0.6], [k, 1, 0.4], [-1, k * 0.8, 0.3], [0.4, 0, k * 0.6], 0.05); }
  }
});
/** A fire basket on three legs. */
export const paintBasket = (): Pic => solid(48, (b, m) => {
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; b.loft(`leg${i}`, m.iron, along([{ p: [Math.cos(a) * 13, Math.sin(a) * 13, 0], x: 1.5, y: 1.5 }, { p: [Math.cos(a) * 3, Math.sin(a) * 3, 24], x: 1.5, y: 1.5 }], [0, 0, 1], 5), { cap: [true, true] }); }
  b.loft('bowl', m.iron, [ring([0, 0, 21], [5, 0, 0], [0, 5, 0], 10), ring([0, 0, 25], [10.5, 0, 0], [0, 10.5, 0], 10), ring([0, 0, 34], [13.5, 0, 0], [0, 13.5, 0], 10), ring([0, 0, 35.5], [14.6, 0, 0], [0, 14.6, 0], 10), ring([0, 0, 34], [12, 0, 0], [0, 12, 0], 10)], { cap: [true, false], dk: (i, j) => (i === 1 && j % 2 ? -0.12 : 0) });
  b.loft('coal', m.rust, [ring([0, 0, 33.5], [12, 0, 0], [0, 12, 0], 9, (_d, j) => 0.8 + 0.3 * hash(j, 2, 2)), ring([0, 0, 38], [6, 0, 0], [0, 6, 0], 9)], { cap: [false, true] });
});
const FIRE: readonly (readonly [number, number, number])[] = [[156, 34, 18], [230, 92, 20], [255, 168, 52], [255, 238, 180]];
export const FLAME_N = 8;
/** Its fire, torn tongues; `lay`: blown flat that way (-1, 1) by his roar, 0 upright. The point is the basket's. */
export function paintFlame(i: number, lay: number): Pic {
  const W = 121, H = 101, ax = 60, ay = 92, px = new Px(W, H), put = (x: number, y: number, c: number): void => { const o = (Math.round(y) * W + Math.round(x)) * 4; if (x < 0 || y < 0 || x >= W || y >= H) return; for (let q = 0; q < 3; q++) px.d[o + q] = FIRE[c][q]; px.d[o + 3] = 255; };
  for (let c = 0; c < 4; c++) for (let j = 0; j < 6; j++) {
    const ph = ((i / FLAME_N) * TAU * (1 + (j % 2)) + j * 2.1), h = (17 + 11 * hash(j, 1, 5)) * (1 + 0.28 * Math.sin(ph)) * [1, 0.76, 0.5, 0.26][c], w = [5.4, 4, 2.7, 1.4][c], x0 = ax + (j - 2.5) * 3.9, y0 = ay - 37;
    for (let s = 0; s <= 40; s++) { const u = s / 40, half = w * (1 - u) ** 0.8 * (0.75 + 0.6 * Math.sin(u * 3)), len = lay ? h * 1.9 : h, cx = lay ? x0 + lay * u * len : x0 + 2.6 * Math.sin(ph + u * 5) * u, cy = lay ? y0 - 1.5 + Math.sin(ph + u * 6) * 2.4 - (j % 3) * 1.6 : y0 - u * len; for (let k = -half; k <= half; k += 0.5) lay ? put(cx, cy + k * 0.7, c) : put(cx + k, cy, c); }
  }
  return { px, ax, ay };
}
void lerp3;
