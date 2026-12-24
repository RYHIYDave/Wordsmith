// WHAT STANDS AND LIES IN THE CHAINED ONE'S NEW FIGHT (his page: docs/audit/2026-12-23/chained-fight): the links of the great chain at his neck; the post it is fast
// to, and that post torn out with its lump of floor, four sizes of it and the bare ring; the pit's four columns, whole, cracked and gone; its fire baskets. Baked by
// tools/chained_fight_fx_bake.ts, laid by godot/scripts/chained_fight_fx.gd. As the hall is seen: x the floor's x, y against the floor's y, z up.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { Solid7, along, paint7, ring } from './anew_solid';
import { stage } from './skin';
import { HOT7, IRON7, STONE7, at3, link } from './chained_anew';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { ramp7 } from './anew_solid';
import { ENEMY_RIM } from './mkit';
const TAU = Math.PI * 2, BIG = 1.2;
export interface Pic { px: Px; ax: number; ay: number }
/** The hall's own stone: iron grey gone violet in the shade, warm where its fires reach. */
const HALL7 = ramp7('#14102a', '#241d40', '#3a3154', '#5a4c68', '#83707f', '#b39c98', '#e2d2c0');
const RUST7 = ramp7('#1a0c1c', '#341626', '#57262c', '#85402e', '#b4652f', '#d99550', '#f3cf94');
type M = { iron: number; hot: number; stone: number; rust: number };
function solid(size: number, make: (b: Solid7, m: M) => void, rim = false): Pic {
  const W = size * 2 + 1, b = new Solid7(); b.fire = HOT7;
  const m = { iron: b.stuff({ ramp: IRON7, gain: 1.35, lift: 0.02, edge: true, gloss: 0.955, shine: 2, takes: 0.9, bold: 1.2 }), hot: b.stuff({ ramp: HOT7, takes: 0, glows: true, gain: 0.9, lift: 0.2 }), stone: b.stuff({ ramp: rim ? STONE7 : HALL7, gain: 1.45, lift: 0.05, edge: true }), rust: b.stuff({ ramp: RUST7, gain: 1.3, lift: 0.05, edge: true }) };
  make(b, m);
  const st = stage('front', size, size, { w: W, h: W }), dr = paint7(b, st, [], W, W, null);
  edge(dr.px, rim ? ENEMY_RIM : '#1a1230');
  return { px: dr.px, ax: size, ay: size };
}
export const WAYS = 24;
/** A link of the great chain by the way it lies on the SCREEN, its broad side or its edge to the eye. */
export function paintGreat(w: number, broad: boolean, hot: boolean): Pic {
  const bk = stage('front', 0, 0, { w: 8, h: 8 }).back, a = (w / WAYS) * Math.PI, ca = Math.cos(a), sa = Math.sin(a), of = (x: number, y: number): V3 => norm([bk[0][0] * x + bk[0][1] * y, bk[1][0] * x + bk[1][1] * y, bk[2][0] * x + bk[2][1] * y]), t = of(ca, sa), s = of(-sa, ca), eye = cross(t, s), size = 17, W = size * 2 + 1, b = new Solid7();
  b.fire = HOT7;
  const m = hot ? b.stuff({ ramp: HOT7, takes: 0, glows: true, gain: 0.9, lift: 0.2 }) : b.stuff({ ramp: IRON7, gain: 1.35, lift: 0.02, edge: true, gloss: 0.955, shine: 2, takes: 0.9, bold: 1.2 });
  link(b, 'g', m, [0, 0, 0], t, broad ? eye : norm(add(s, mul(eye, 0.35))), 21.5 * BIG, 14.5 * BIG, 2.7 * BIG);
  const dr = paint7(b, stage('front', size, size, { w: W, h: W }), [], W, W, null);
  edge(dr.px, '#0c0a1c');
  return { px: dr.px, ax: size, ay: size };
}
/** A link of THE SWEEP's chain, a third thicker than his loose chain's elsewhere, its upper edge lit: seen coming over the dark floor. */
export function paintSweep(w: number, broad: boolean): Pic {
  const bk = stage('front', 0, 0, { w: 8, h: 8 }).back, a = (w / WAYS) * Math.PI, ca = Math.cos(a), sa = Math.sin(a), of = (x: number, y: number): V3 => norm([bk[0][0] * x + bk[0][1] * y, bk[1][0] * x + bk[1][1] * y, bk[2][0] * x + bk[2][1] * y]), t = of(ca, sa), s = of(-sa, ca), eye = cross(t, s), size = 12, W = size * 2 + 1, b = new Solid7();
  b.fire = HOT7;
  link(b, 's', b.stuff({ ramp: IRON7, gain: 1.7, lift: 0.1, edge: true, gloss: 0.93, shine: 2.4, takes: 0.9, bold: 1.2 }), [0, 0, 0], t, broad ? eye : norm(add(s, mul(eye, 0.35))), 13.2, 8.8, 1.9);
  const { px } = paint7(b, stage('front', size, size, { w: W, h: W }), [], W, W, null), d = px.d;
  for (let x = 0; x < W; x++) for (let y = 0; y < W; y++) { const o = (y * W + x) * 4; if (!d[o + 3]) continue; for (const [k, c] of [[0, [255, 246, 226]], [1, [196, 206, 232]]] as const) { const q = o + k * W * 4; if (d[q + 3]) for (let i = 0; i < 3; i++) d[q + i] = c[i]; } break; }
  edge(px, '#0c0a1c');
  return { px, ax: size, ay: size };
}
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
    b.loft('cake', m.stone, [F(-26 * cake, g * 0.3, 0.8, 5), F(-17 * cake, g * 0.72, 0.6, 6), F(-8, g * 0.95, 0.45, 7), F(-2, g * 1.02, 0.4, 8), F(2, g, 0.4, 8)], { cap: [true, true], dk: (i, j) => [-0.12, -0.04, 0.03, 0.12][i] + (j % 3 ? -0.03 : 0.06) });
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
/** A column of the pit: 0 whole, 1 cracked, 2 broken off. */
export const paintColumn = (kind: number): Pic => solid(112, (b, m) => {
  const h = 92, R = (z: number, r: number, k = 0): V3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * TAU; return [Math.cos(a) * r, Math.sin(a) * r, z + k * (hash(i, 7, 3) - 0.3)]; }), Q = (z: number, r: number): V3[] => [45, 135, 225, 315].map((d) => [Math.cos((d * Math.PI) / 180) * r, Math.sin((d * Math.PI) / 180) * r, z]);
  b.loft('cobase', m.stone, [Q(0, 21), Q(5, 21), Q(7, 16)], { cap: [true, true], dk: () => 0.02 });
  if (kind === 2) { b.loft('coshaft', m.stone, [R(7, 11), R(16, 10.4), R(22, 10, 26)], { cap: [false, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.05) }); return; }
  b.loft('coshaft', m.stone, [R(7, 11), R(h - 12, 9.2), R(h - 6, 12)], { dk: (_i, j) => (j % 2 ? -0.05 : 0.05) });
  b.loft('cocap', m.stone, [Q(h - 7, 15), Q(h - 3, 20), Q(h, 20)], { cap: [true, true], dk: () => 0.04 });
  for (const z of [22, h - 24]) b.loft(`coband${z}`, m.rust, [R(z - 2.5, 11), R(z - 2.5, 12.6), R(z + 2.5, 12.6), R(z + 2.5, 11)], {});
  // (cracked: wedges out of the shaft, a dark way between them)
  if (kind === 1) for (let i = 0; i < 7; i++) { const a = -0.5 + i * 0.32, z = 30 + i * 5.4 + 3 * (i % 2), o: V3 = [Math.cos(a), -Math.sin(a) * 0.8, 0], p = at3([0, 0, z], o, 10.6); b.block(`gap${i}`, b.stuffs.length ? m.iron : m.stone, p, mul(o, 0.9), mul(cross([0, 0, 1], o), 2.8), [0, 0, 1.6], -0.5); }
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
