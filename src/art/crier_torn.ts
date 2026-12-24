// WHAT THE CRIER'S SHOUT TEARS OFF HIS SQUARE, by the hand that painted the square round his new fight (art/crier_square.ts: flat pieces with edges, seven tones):
// his hangings on their irons, the lanterns, the shutters, slates, cloths, linen, pots and fruit. Nothing is written on any of it. As large, and hung where, the
// old ones were (boss_cines/crier.gd moves them). Baked by tools/crier_fight_scene_bake.ts.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import { stage } from './skin';
import { add, cross, dot, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
export interface Can { w: number; h: number; ax: number; ay: number }
export const floorWay = (x: number, y: number): V3 => [x, -y, 0];
const OAK = ramp7('#140e20', '#241a2c', '#3a2a36', '#564044', '#786056', '#a0866e', '#ccb492'), IRONS = ramp7('#0a0820', '#161230', '#26203e', '#3a3252', '#5a4e6c', '#8c7c90', '#ccc0c4');
const PLUM = ramp7('#180a24', '#2c1032', '#48183e', '#6a2448', '#8c3850', '#b0585c', '#d89080'), LINEN = ramp7('#2c2a40', '#484660', '#6c6a80', '#918f9c', '#b4b2b4', '#d2cfc6', '#ece8d8');
const SLATE = ramp7('#1a0c20', '#34162c', '#502238', '#6c3044', '#8a4452', '#a86262', '#c88c80'), BRONZE = ramp7('#2c1a2e', '#5a3830', '#90602e', '#b88038', '#d8a850', '#ecc880', '#fbeec0');
const CLAY = ramp7('#1c0e22', '#381a2c', '#5a2c34', '#7e443c', '#a26650', '#c48e70', '#e6bc98'), FRUIT = ramp7('#240a20', '#4a1228', '#76202e', '#a03436', '#c05646', '#dc8464', '#f4bc94');
const HORN = ramp7('#5a1a30', '#a03a34', '#dc7a38', '#f4b04c', '#ffd880', '#fff0b8', '#fffbe0'), BLACK = ramp7('#08060e', '#0a0814', '#0c0a18', '#100c1c', '#141020', '#181424', '#1c182a');
type M = Record<'oak' | 'iron' | 'plum' | 'linen' | 'slate' | 'gold' | 'clay' | 'fruit' | 'horn' | 'black', number>;
const stuffs = (b: Solid7): M => ({
  oak: b.stuff({ ramp: OAK, gain: 1.45, lift: 0.06, edge: true }), iron: b.stuff({ ramp: IRONS, gain: 1.5, lift: 0.02, bold: 1.3 }), plum: b.stuff({ ramp: PLUM, gain: 1.35, lift: -0.08 }), linen: b.stuff({ ramp: LINEN, gain: 1.35, lift: -0.06 }),
  slate: b.stuff({ ramp: SLATE, gain: 1.5, lift: 0.04, edge: true }), gold: b.stuff({ ramp: BRONZE, gain: 1.5, lift: 0.04 }), clay: b.stuff({ ramp: CLAY, gain: 1.5, lift: 0.04, edge: true }), fruit: b.stuff({ ramp: FRUIT, gain: 1.5, lift: 0.06 }),
  horn: b.stuff({ ramp: HORN, takes: 0, glows: true, paint: (_u, _v, t) => 3 - t }), black: b.stuff({ ramp: BLACK, takes: 0 }),
});
const done = (b: Solid7, can: Can): Px => { const p = paint7(b, stage('front', can.ax, can.ay, can), [], can.w, can.h, null).px; edge(p, '#0c0818'); return p; };
const beam = (b: Solid7, n: string, m: number, a: V3, c: V3, r: number): void => b.loft(n, m, along([{ p: a, x: r, y: r }, { p: c, x: r, y: r }], [0.2, 0.1, 1], 4, 45), { cap: [true, true] });
/** A cloth over a surface: `nu` by `nv` flat pieces; `what` which stuff a piece is of, null: torn away. */
function cloth(b: Solid7, name: string, at: (u: number, v: number) => V3, nu: number, nv: number, what: (u: number, v: number, i: number, j: number) => number | null): void {
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const m = what((i + 0.5) / nu, (j + 0.5) / nv, i, j);
    if (m === null) continue;
    b.quad(name, m, at(i / nu, j / nv), at((i + 1) / nu, j / nv), at((i + 1) / nu, (j + 1) / nv), at(i / nu, (j + 1) / nv), i % 2 ? 0.05 : -0.05, m);
  }
}
export const BANNER = { up: 98, arm: 46, wide: 34, long: 78 } as const;
export const BANNER_CANVAS: Can = { w: 260, h: 260, ax: 130, ay: 220 };
/** One of his hangings: plum, its hem pale and torn, his horn on it. `k` how far the air lays it out along `blow`, `t` its wave (to 2 pi). */
export function hanging(out: V3, blow: V3, k: number, t: number, part: 'all' | 'arm' | 'cloth' = 'all'): Px {
  const b = new Solid7(), m = stuffs(b), root: V3 = [0, 0, BANNER.up], w = norm(blow), N = 24, line: V3[] = [[0, 0, 0]];
  if (part !== 'cloth') { beam(b, 'arm', m.iron, root, add(root, mul(out, BANNER.arm)), 1.5); beam(b, 'stay', m.iron, add(root, [0, 0, -16]), add(root, mul(out, 20)), 1); beam(b, 'knob', m.gold, add(root, mul(out, BANNER.arm - 1)), add(root, mul(out, BANNER.arm + 3)), 2.4); }
  if (part === 'arm') return done(b, BANNER_CANVAS);
  const tip = (v: number): number => (k >= 0.98 ? 84 + 9 * Math.sin(v * 7 - t) : k * (52 + 34 * v) + 6 * Math.sin(v * 5 - t) * (0.3 + k));
  for (let i = 0; i < N; i++) { const a = (tip((i + 0.5) / N) * Math.PI) / 180; line.push(add(line[i], mul(add(mul(w, Math.sin(a)), [0, 0, -Math.cos(a)]), BANNER.long / N))); }
  const at = (u: number, v: number): V3 => {
    const q = Math.min(N - 1e-6, Math.max(0, v * N)), i = Math.floor(q), p = add(line[i], mul(sub(line[i + 1], line[i]), q - i)), rip = k * 5 * v * Math.sin(v * 9 - t + u * 2.6), fold = 2.2 * (1 - 0.6 * k) * Math.sin(u * 12.5 + t * 0.5) * (0.4 + v);
    return add(add(add(root, mul(out, 7 + u * BANNER.wide)), p), add([0, 0, rip], mul(w, fold)));
  };
  cloth(b, 'cloth', at, 14, 28, (u, v, i, j) => {
    const foot = 0.8 + 0.15 * Math.abs(u - 0.5) * 2 + 0.07 * hash(i, 3, 61);
    if (v > foot || (j > 16 && hash(i, j, 8) > 0.975)) return null;
    if (i === 0 || i === 13 || v > foot - 0.05) return m.gold;
    const c = Math.abs(u - 0.5), h = (v - 0.2) / 0.42;
    return h > 0 && h < 1 && c < 0.045 + 0.23 * Math.max(0, 1 - h * 3.4) ** 1.5 + (h > 0.86 ? 0.05 : 0) ? m.gold : m.plum;
  });
  return done(b, BANNER_CANVAS);
}
export const LAMP_CANVAS: Can = { w: 90, h: 160, ax: 45, ay: 140 };
export function lantern(out: V3, blow: V3, swing: number, lit: boolean): Px {
  const b = new Solid7(), m = stuffs(b), root: V3 = [0, 0, 92], end = add(root, mul(out, 22)), a = (swing * Math.PI) / 180, d = add(mul(norm(blow), Math.sin(a)), [0, 0, -Math.cos(a)] as V3), top = add(end, mul(d, 4));
  beam(b, 'arm', m.iron, root, end, 1.3); beam(b, 'stay', m.iron, add(root, [0, 0, -12]), add(root, mul(out, 13)), 1); beam(b, 'link', m.iron, end, top, 0.9);
  const f = norm(sub([1, 0.3, 0], mul(d, dot([1, 0.3, 0], d)))), l = cross(d, f), R = (h: number, r: number): V3[] => [45, 135, 225, 315].map((g) => add(add(top, mul(d, h)), add(mul(f, Math.cos((g * Math.PI) / 180) * r), mul(l, Math.sin((g * Math.PI) / 180) * r))));
  b.loft('hood', m.iron, [R(0, 0.8), R(3.4, 6.4), R(4.4, 6.4)], { cap: [true, true] });
  b.loft('glass', lit ? m.horn : m.black, [R(4.4, 5), R(13, 4)], {});
  for (const g of [0, 1, 2, 3]) beam(b, `rod${g}`, m.iron, R(4.4, 5.4)[g], R(13, 4.4)[g], 0.7);
  b.loft('foot', m.iron, [R(13, 5.2), R(15, 4.6)], { cap: [true, true] });
  return done(b, LAMP_CANVAS);
}
export const SHUTTER_CANVAS: Can = { w: 70, h: 160, ax: 35, ay: 140 };
export function shutters(way: V3, out: V3, up: number, open: readonly [number, number]): Px {
  const b = new Solid7(), m = stuffs(b), W = 9.5, H = 27;
  for (const g of [-1, 1]) {
    const o = open[g < 0 ? 0 : 1], z = up - H / 2;
    if (o > 180) { const p = (u: number, v: number): V3 => add(add(mul(way, g * W * (1 - u)), mul(out, 0.6)), [0, 0, z + v * H]); b.quad(`dark${g}`, m.black, p(0, 0), p(1, 0), p(1, 1), p(0, 1), 0, m.black); continue; }
    const a = (o * Math.PI) / 180, h = add(add(mul(way, g * W), mul(out, 1)), [0, 0, z]), d = add(mul(way, -g * Math.cos(a)), mul(out, Math.sin(a)));
    board(b, m, `leaf${g}`, add(h, [0, 0, H / 2]), d, [0, 0, 1], W, H, 0);
  }
  return done(b, SHUTTER_CANVAS);
}
/** Three planks and two irons across; from its hinge along `d`, `u` up it. */
function board(b: Solid7, m: M, name: string, c: V3, d: V3, u: V3, W: number, H: number, from: number): void {
  const n = cross(d, u);
  for (let i = 0; i < 3; i++) b.block(`${name}${i}`, m.oak, add(c, mul(d, (from + (i + 0.5) / 3) * W)), mul(d, W / 6 - 0.25), mul(u, H / 2 - (i % 2 ? 0.8 : 0)), mul(n, 0.8), i % 2 ? 0.08 : -0.04);
  for (const s of [-1, 1]) b.block(`${name}i${s}`, m.iron, add(add(c, mul(d, (from + 0.5) * W)), mul(u, s * H * 0.29)), mul(d, W / 2), mul(u, 1.4), mul(n, 1.4));
}
export const SCRAP_CANVAS: Can = { w: 72, h: 72, ax: 36, ay: 36 };
export type Scrap = 'slate' | 'rag' | 'leaf' | 'linen' | 'shard' | 'pot' | 'apple';
/** One of what flies, `k` (0 to 1) of the way round as it turns over. */
export function scrap(what: Scrap, k: number): Px {
  const b = new Solid7(), m = stuffs(b), r = k * Math.PI * 2, a = norm([Math.cos(r * 0.5) * 0.8, Math.sin(r * 0.5) * 0.8, 0.5 * Math.sin(r)]), up = norm([0.3 * Math.sin(r), 0.4, Math.cos(r)]), v = norm(sub(up, mul(a, dot(up, a)))), n = cross(a, v);
  const P = (x: number, y: number, z = 0): V3 => add(add(mul(a, x), mul(v, y)), mul(n, z)), O: V3 = [0, 0, 0];
  if (what === 'slate') { b.block('slate', m.slate, O, mul(a, 8.5), mul(v, 6.5), mul(n, 1)); b.block('chip', m.slate, P(5, -6.5), mul(a, 2.6), mul(v, 1.6), mul(n, 0.9), 0.1); }
  else if (what === 'leaf') board(b, m, 'leaf', O, a, v, 10, 27, -0.5);
  else if (what === 'rag') cloth(b, 'rag', (u, w) => P((u - 0.5) * 15, (w - 0.5) * 21, 3.4 * Math.sin(w * 6 + r) + 1.6 * Math.sin(u * 7)), 5, 6, (_u, _w, i, j) => ((i === 0 || i === 4 || j === 5) && hash(i, j, 21) > 0.6 ? null : j === 0 ? m.gold : m.plum));
  else if (what === 'linen') cloth(b, 'linen', (u, w) => P((u - 0.5) * 32, (w - 0.5) * 46, 6 * Math.sin(w * 6 + r) + 2.6 * Math.sin(u * 7 + w * 2)), 7, 10, (_u, _w, i, j) => ((j === 9 || i === 6) && hash(i, j, 4) > 0.55 ? null : m.linen));
  else if (what === 'apple') { b.ball('apple', m.fruit, O, mul(a, 4.6), mul(n, 4.6), mul(v, 4.3), 4, 8); b.block('stalk', m.oak, mul(v, 5), mul(a, 0.6), mul(n, 0.6), mul(v, 1.6)); }
  else {
    // (a pot, whole or a piece of one: a foot, a belly, a neck, its lip)
    const R = (h: number, q: number): V3[] => Array.from({ length: 10 }, (_, i) => { const g = (i / 10) * Math.PI * (what === 'pot' ? 2 : 0.9); return P(Math.cos(g) * q, h, Math.sin(g) * q); }), K = what === 'pot' ? 1 : 0.62;
    const prof = ([[-10, 4], [-7, 7.4], [-1, 9.4], [4, 8], [7, 4.6], [9.5, 4.4], [11, 6]] as const).slice(what === 'pot' ? 0 : 1, what === 'pot' ? 7 : 5).map(([h, q]) => R(h * K, q * K));
    b.loft('pot', m.clay, prof, { cap: [what === 'pot', false], back: m.black, open: what !== 'pot', dk: (i, j) => (i === 2 ? 0.14 : (j % 3) * 0.03) });
  }
  return done(b, SCRAP_CANVAS);
}
