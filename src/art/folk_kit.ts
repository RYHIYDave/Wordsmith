// WHAT THE NEW ENEMIES OF FLOOR 14 AND FLOOR 9 ARE BUILT WITH (art/theatre_folk.ts, art/wood_folk.ts): limbs, hands, feet, heads, and the picture and its shadow, for figures made as solids of
// flat pieces under one light from the upper left (art/anew_solid.ts). As the Axe Grinder is made (art/axe_grinder.ts on art/yard-large). Nothing of the game asks for this file.
// Places: s forward, l to his left, u up, in dots of the game (a hero is 58 high).
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import type { Drawn7, RGB, Stuff } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export const D = Math.PI / 180;
export const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const turn = (v: V3, k: V3, deg: number): V3 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); };
const sm = (k: number): number => k * k * (3 - 2 * k);
export const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = sm(x - i), c = sm(y - j); return mixn(mixn(hash(i, j, s), hash(i + 1, j, s), a), mixn(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), c); };
export { hash };

/** A figure being built: the solid, and its stuffs by name. */
export class Folk extends Solid7 {
  readonly m: { [k: string]: number } = {};
  constructor() { super(); this.deepSeams = true; this.parted = true; }
  mat(name: string, s: Stuff): number { return (this.m[name] = this.stuff(s)); }
}

/** A closed round of `n` points between a circle (2) and a box (4). */
export const egg = (c: V3, x: V3, y: V3, rx: number, ry: number, n: number, e = 2, t = 0): V3[] => Array.from({ length: n }, (_, j) => {
  const a = ((j + t) / n) * 2 * Math.PI, C = Math.cos(a), s = Math.sin(a), r = (Math.abs(C) ** e + Math.abs(s) ** e) ** (-1 / e);
  return at3(c, x, C * r * rx, y, s * r * ry);
});

/** Where the elbow (or the knee) is, between `a` and `c`, its two bones so long, standing out toward `pole`. */
export function bend(a: V3, c: V3, a1: number, a2: number, pole: V3): V3 {
  const line = sub(c, a), d = Math.min(len(line), a1 + a2 - 0.3), w = norm(line), n0 = (a1 * a1 - a2 * a2 + d * d) / (2 * d);
  return at3(a, w, n0, sq(pole, w), Math.sqrt(Math.max(0, a1 * a1 - n0 * n0)));
}

/** A hand closed round a bar: at `g` along `ax`, come to from `from`; `r` the bar, `big` 1 for a hero's hand. */
export function grip(b: Solid7, nm: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o), P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.6 * big, wd * 0.86), P(deg, r + 2.6 * big, -wd * 0.86)];
  b.loft(`${nm}palm`, m, [pal(-60, 2.2 * big), pal(0, 3.0 * big), pal(58, 3.0 * big)], { cap: [true, true], dk: () => 0.04 });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.6 * big, pts = [40, 100, 156, [214, 230, 224, 204][i]].map((deg, j) => P(deg, r + [2.1, 1.9, 1.5, 1.1][j] * (big * 0.8), h - j * 0.45));
    b.loft(`${nm}f${i}`, m, along(pts.map((p, j) => ({ p, x: (1.0 - j * 0.09) * big, y: (0.86 - j * 0.07) * big })), ax, 5, 36), { cap: [true, true], dk: (k) => (k === 0 ? 0.1 : 0) - (i % 2) * 0.05 });
  }
  const th = [P(-48, r + 2.1 * big, 1.9 * big), P(-104, r + 1.6 * big, 3.4 * big), P(-160, r + 1.1 * big, 3.9 * big)];
  b.loft(`${nm}th`, m, along(th.map((p, j) => ({ p, x: (1.2 - j * 0.22) * big, y: (1.1 - j * 0.2) * big })), ax, 5, 36), { cap: [true, true] });
}

/** A rod through places, each with its own half-width. */
export function rod(b: Solid7, nm: string, m: number, ps: readonly (readonly [V3, number, number?])[], n = 6, ref: V3 = Z, turned = 0, dk?: (i: number, j: number) => number): void {
  b.loft(nm, m, along(ps.map(([p, x, y]) => ({ p, x, y: y ?? x })), ref, n, turned), { cap: [true, true], dk });
}

/** A foot on the floor: where the ankle is over it, which way the toes point (degrees to the left), how long before and behind, how broad, how high at the instep. */
export function foot(b: Solid7, nm: string, m: number, an: V3, yaw: number, fore: number, hind: number, w: number, h: number, sole?: number): void {
  const F = turn(X, Z, yaw), L = cross(Z, F), g: V3 = [an[0], an[1], 0];
  const S = (d: number, k: number, hh: number): V3[] => [at3(g, F, d, L, -k), at3(g, F, d, L, k), at3(g, F, d, L, k * 0.92, Z, hh * 0.6), at3(g, F, d, L, k * 0.5, Z, hh), at3(g, F, d, L, -k * 0.5, Z, hh), at3(g, F, d, L, -k * 0.92, Z, hh * 0.6)];
  b.loft(nm, m, [S(-hind, w * 0.66, h * 0.85), S(-hind * 0.2, w * 0.9, h), S(fore * 0.4, w, h * 0.86), S(fore * 0.78, w, h * 0.62), S(fore, w * 0.62, h * 0.4)], { cap: [true, true], dk: (i) => (i % 2 ? 0.03 : -0.02) });
  if (sole !== undefined) b.loft(`${nm}sole`, sole, [S(-hind - 0.5, w * 0.72, 1.5), S(fore * 0.5, w * 1.06, 1.5), S(fore + 0.6, w * 0.66, 1.4)], { cap: [true, true] });
}

/** The way a picture looks at him: where the eye is, along the floor. */
export function eyeOf(view: PaintView): V3 {
  const st = stage(view, 50, 50, { w: 100, h: 100 }), y0 = st.at([0, 0, 0])[1];
  return norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]);
}

export interface Can { w: number; h: number; ax: number; ay: number }
export type Maker = (view: PaintView) => Folk;
/** The same one, `k` times as large. */
export const sized = (make: Maker, k: number): Maker => (view) => {
  const b = make(view);
  for (const t of b.tris) (t as { p: readonly V3[] }).p = t.p.map((p) => mul(p, k));
  for (const f of b.stuffs) { const own = f.paint; if (own) f.paint = (u, v, t, p) => own(u, v, t, mul(p, 1 / k)); }
  return b;
};
/** One of them as a picture, with the enemy's thin bright edge round it. */
export function paintFolk(make: Maker, view: PaintView, can: Can, rim: string | null = ENEMY_RIM): { px: Px; dr: Drawn7 } {
  const b = make(view), dr = paint7(b, stage(view, can.ax, can.ay, can), [], can.w, can.h, null, undefined, b.fire ?? undefined);
  if (rim) edge(dr.px, rim);
  return { px: dr.px, dr };
}
/** Where the floor is dark under him: 1 his shadow (each unit of height thrown `sx` dots to the right and `sy` down), 2 where he stands on it. */
export function floorUnder(make: Maker, view: PaintView, can: Can, sx: number, sy: number, low = 4): Uint8Array {
  const b = make(view), st = stage(view, can.ax, can.ay, can), out = new Uint8Array(can.w * can.h);
  const fill = (P: [number, number][], v: number): void => {
    const x0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[0])))), x1 = Math.min(can.w - 1, Math.ceil(Math.max(...P.map((p) => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[1])))), y1 = Math.min(can.h - 1, Math.ceil(Math.max(...P.map((p) => p[1]))));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let a = 0, c = 0; for (let i = 0; i < 3; i++) { const [px, py] = P[i], [qx, qy] = P[(i + 1) % 3], d = (qx - px) * (y + 0.5 - py) - (qy - py) * (x + 0.5 - px); if (d >= 0) a++; if (d <= 0) c++; } if (a === 3 || c === 3) out[y * can.w + x] = Math.max(out[y * can.w + x], v); }
  };
  for (const t of b.tris) {
    fill(t.p.map((p) => { const [x, y] = st.at([p[0], p[1], 0]); return [x + Math.max(0, p[2]) * sx, y + Math.max(0, p[2]) * sy] as [number, number]; }), 1);
    if (t.p.every((p) => p[2] < low)) for (const [dx, dy] of [[0, 0], [1, 1], [-1, 1], [0, 1]]) fill(t.p.map((p) => { const [x, y] = st.at([p[0], p[1], 0]); return [x + dx, y + dy] as [number, number]; }), 2);
  }
  return out;
}

/** A man's head of few planes: its middle, the way he looks (`ff` forward, `fl` to his left, `fu` up), how big (1: a hero's, about eleven dots high). */
export interface HeadWay { c: V3; ff: V3; fl: V3; fu: V3; k: number }
export function headWay(c: V3, yaw: number, pitch: number, roll: number, k: number): HeadWay {
  const y0 = turn(X, Z, yaw), l0 = cross(Z, y0), ff = turn(y0, l0, -pitch), fl = turn(l0, ff, roll);
  return { c, ff, fl, fu: cross(ff, fl), k };
}
export const inHead = (h: HeadWay, f: number, l: number, u: number): V3 => at3(h.c, h.ff, f * h.k, h.fl, l * h.k, h.fu, u * h.k);
/** Skull, jaw, brow, nose, ears; the eyes two dark hollows, the mouth a shut line. Each stuff may be left out (-1). */
export function face(b: Solid7, h: HeadWay, m: { skin: number; nose: number; dark: number }, o: { ears?: boolean; gaunt?: number; nose?: number; mouth?: boolean } = {}): void {
  const P = (f: number, l: number, u: number): V3 => inHead(h, f, l, u), G = o.gaunt ?? 0, N = o.nose ?? 1;
  const ov = (u: number, f0: number, f1: number, w: number, e = 2.4): V3[] => Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * 2 * Math.PI, C = Math.cos(a), s = Math.sin(a), r = (Math.abs(C) ** e + Math.abs(s) ** e) ** (-1 / e); return P((f0 + f1) / 2 + (C * r * (f1 - f0)) / 2, s * r * w, u); });
  b.loft('skull', m.skin, [ov(0, -3.6, 4.0, 3.8 - G * 0.3), ov(1.0, -4.8, 4.4, 4.3), ov(3.2, -5.0, 4.4, 4.4), ov(5.0, -4.2, 3.2, 3.6), ov(6.2, -2.4, 1.6, 2.1)], { cap: [true, true] });
  b.loft('jaw', m.skin, [ov(1.2, -2.6, 4.3, 4.0 - G * 0.3), ov(-1.6, -2.2, 4.6, 3.6 - G * 0.9), ov(-3.8, -0.8, 4.9, 3.0 - G * 0.7), ov(-5.6, 1.4, 4.5, 1.7)], { cap: [true, true], dk: (i) => (i === 2 ? -0.05 : 0) });
  // (the hollows of his eyes, under one brow)
  for (const S of [1, -1]) b.loft(`eye${S}`, m.dark, [[P(4.75, S * 0.7, 1.9), P(4.3, S * 3.1, 1.9)], [P(4.95, S * 0.8, 0.5), P(4.5, S * 2.9, 0.6)]], { open: true, back: m.dark });
  b.loft('brow', m.skin, along([{ p: P(3.6, 3.9, 2.3), x: 0.6, y: 0.6 }, { p: P(4.8, 1.8, 2.6), x: 0.8, y: 0.8 }, { p: P(4.7, 0, 2.3), x: 0.7, y: 0.7 }, { p: P(4.8, -1.8, 2.6), x: 0.8, y: 0.8 }, { p: P(3.6, -3.9, 2.3), x: 0.6, y: 0.6 }], h.fu, 5), { cap: [true, true], dk: () => 0.06 });
  b.loft('nose', m.nose, [[P(4.4, 0.6, 2.2), P(4.4, -0.6, 2.2), P(5.1, 0, 2.3)], [P(4.5, 1.1, -0.6), P(4.5, -1.1, -0.6), P(4.9 + 2.1 * N, 0, -0.5)], [P(4.4, 0.8, -1.5), P(4.4, -0.8, -1.5), P(4.9 + 1.5 * N, 0, -1.4)]], { cap: [true, true], dk: (_i, j) => (j === 0 ? -0.05 : 0.05) });
  if (o.mouth !== false) b.loft('mouth', m.dark, [[1.9, 4.5], [0, 5.15], [-1.9, 4.5]].map(([l, f]) => [P(f, l, -2.5), P(f, l, -3.2)]), { open: true, back: m.dark });
  if (o.ears !== false) for (const S of [1, -1]) b.loft(`ear${S}`, m.skin, [[-1.4, 0.6, 1.1], [-0.2, 1.2, 1.9], [1.4, 1.2, 2.0], [2.2, 0.5, 1.2]].map(([u, d, w]) => [P(0.2 + w * 0.3, S * 4.1, u), P(-0.5 - w * 0.5, S * (4.1 + d), u + 0.3), P(-0.8 - w * 0.6, S * 4.1, u)]), { cap: [true, true] });
}

export { Solid7, along, ramp7, hash as dice, add, cross, dot, len, lerp3, mul, norm, sub };
export type { RGB, Stuff, V3, PaintView };
