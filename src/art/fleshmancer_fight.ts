// THE FLESHMANCER'S FIGHT, DRAWN (docs/audit/2026-12-23/flesh-fight/; tools/flesh_fight_drawn.ts paints it, tools/flesh_fight_drawn.py lays it out).
// NOTHING OF IT IS IN THE GAME. It stands on his live painter (art/fleshmancer_anew.ts) and adds what is new of him:
//   THE BORROWED FLESH: closed skin, pale and cold as candle wax, never red and never open (the owner's pick, art/fleshmancer.ts: "Nothing gory").
//     He kneads it as a potter kneads clay. First it is one great arm at his left shoulder; then two that carry him; then the hall has it.
//   what is made of it and of his bones: the hand that walks, the ribs of the hall, the cords in its floor, the heart.
// Lengths are his (art/fleshmancer_anew.ts): x the way he faces, y to his left, z up.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { BONE, DEAD, FIRE7, ROBE, RUBBLE, TRIM, WARM, at3, boneOf, clamp, mixn, sq, turn } from './fleshmancer_anew';

/** The borrowed flesh: wax by candlelight, its dark a cold violet. */
export const WAX = ramp7('#2c1a44', '#553058', '#87506e', '#b87a84', '#dba292', '#f1ccae', '#fdead0');
/** ANOTHER SKIN for whatever is painted here on this one solid, if somebody asks for it (art/fleshmancer_flesh.ts `asFlesh`); nobody does in the game. */
export interface Skinner { limb: (name: string, Q: readonly V3[], r: readonly number[], ref: V3, seed: number, n: number) => V3[]; hand?: (name: string, h: HandWay) => V3[] }
export const skinned = new WeakMap<Solid7, Skinner>();
export const waxStuff = (b: Solid7, warm = 0): number => b.stuff({ ramp: WAX, gain: 1.3, lift: 0.02 + warm, edge: true, whole: 5 });

/** A line through points, smooth, `n` places. */
export function through(Q: readonly V3[], n: number): V3[] {
  const out: V3[] = [], m = Q.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * m, a = Math.min(m - 1, Math.floor(u)), v = u - a;
    const A = Q[Math.max(0, a - 1)], B = Q[a], C = Q[a + 1], E = Q[Math.min(m, a + 2)];
    out.push([0, 1, 2].map((d) => 0.5 * (2 * B[d] + (C[d] - A[d]) * v + (2 * A[d] - 5 * B[d] + 4 * C[d] - E[d]) * v * v + (3 * B[d] - A[d] - 3 * C[d] + E[d]) * v ** 3)) as unknown as V3);
  }
  return out;
}
const lerpR = (r: readonly number[], k: number): number => { const u = clamp(k) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(u)); return mixn(r[i], r[i + 1], u - i); };

// --- THE BORROWED FLESH, SEWN: many men's strength in one limb (24 Dec) ------------------------------------------------------------------------------
/** Four men's skins, dry and dark, their shadows violet and indigo; the thread; the iron one of them wore; the marks one of them had; nail and tendon. */
const SKINS = [
  // (ash; sallow yellow; dark brown; bruised violet: dead men's skins of one family, dry, no green in any)
  ramp7('#100d22', '#231d3a', '#40384f', '#665a63', '#8d7f7c', '#b0a294', '#cdbfab'),
  ramp7('#120e22', '#291f39', '#4d3b47', '#7b5f52', '#a68462', '#caa67a', '#e2c598'),
  ramp7('#110a1e', '#23152d', '#3e2738', '#604043', '#82594d', '#a2765d', '#bc9372'),
  ramp7('#110b24', '#241738', '#412b51', '#654563', '#896075', '#aa8089', '#c5a1a0'),
];
const TENDON = ramp7('#171029', '#2c213c', '#4a3a48', '#6e5a54', '#927c66', '#b29c7e', '#cbb898');
const THREAD = ramp7('#05040e', '#05040e', '#070612', '#0a0818', '#0e0b1e', '#141026', '#1a1530');
const IRON = ramp7('#0d0e20', '#191b30', '#2a2d42', '#404456', '#5a5e6a', '#7a7c82', '#a0a09e');
const INKED = ramp7('#0e1026', '#161c38', '#1f2b4a', '#2c3e5c', '#3d526c', '#50677c', '#667c8a');
export interface Sewn { skin: number[]; groove: number; tendon: number; thread: number; iron: number; inked: number; nail: number }
const SEWN = new WeakMap<Solid7, Sewn>();
/** (his unfinished giants: the same skins gone dry and grey: the ramps they are to be painted in, before the first limb) */
const GREYED = new WeakMap<Solid7, number>();
export const greyed = (b: Solid7, k: number): void => { GREYED.set(b, k); };
const grey = (ramp: readonly RGB[], k: number): readonly RGB[] => ramp.map((c) => { const l = c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15; return [0, 1, 2].map((i) => Math.round((c[i] + (l * [0.98, 0.97, 1.06][i] - c[i]) * k) * (1 - 0.22 * k))) as unknown as RGB; });
export function sewn(b: Solid7): Sewn {
  const gk = GREYED.get(b) ?? 0;
  let q = SEWN.get(b);
  if (!q) SEWN.set(b, (q = {
    skin: SKINS.map((ramp, i) => b.stuff({ ramp: gk ? grey(ramp, gk) : ramp, gain: 1.5, lift: [0, 0.02, 0.03, -0.02][i], edge: true, whole: 3, takes: 0.45 })), groove: b.stuff({ ramp: SKINS[0], gain: 0.8, lift: -0.3, whole: 4, takes: 0 }),
    tendon: b.stuff({ ramp: gk ? grey(TENDON, gk) : TENDON, gain: 1.4, lift: 0.02, edge: true, whole: 2, takes: 0.4 }), thread: b.stuff({ ramp: THREAD, takes: 0, bold: 1.8 }), iron: b.stuff({ ramp: IRON, gain: 1.5, lift: 0, edge: true, whole: 3, takes: 0.6 }),
    inked: b.stuff({ ramp: INKED, gain: 1.2, lift: 0.02, bold: 1.3, takes: 0 }), nail: b.stuff({ ramp: BONE, gain: 1.1, lift: -0.16, whole: 2, takes: 0.4 }),
  }));
  return q;
}
/** Black thread across a seam at `p`: `x` the way across it, `n` out of the skin. */
export function stitch(b: Solid7, m: number, p: V3, x: V3, n: V3, long: number, r: number): void {
  b.loft('stitch', m, along([{ p: at3(p, x, -long, n, -r * 0.8), x: r, y: r }, { p: at3(p, x, -long * 0.55, n, r * 0.9), x: r, y: r }, { p: at3(p, x, long * 0.55, n, r * 0.9), x: r, y: r }, { p: at3(p, x, long, n, -r * 0.8), x: r, y: r }], n, 4, 45), { cap: [true, true] });
}
/** AN IRON CUFF left on a wrist: a band in two halves with their rivets, two links of its chain hanging. */
export function cuffOf(b: Solid7, P: readonly V3[], i0: number, r: number, ref: V3): void {
  if (skinned.has(b)) return;
  const { iron } = sewn(b), p = P[i0], t = norm(sub(P[Math.min(P.length - 1, i0 + 1)], P[Math.max(0, i0 - 1)])), x = sq(ref, t), y = cross(t, x);
  b.loft('cuff', iron, along([{ p: at3(p, t, -3), x: r * 0.98, y: r * 0.98 }, { p: at3(p, t, -2.8), x: r * 1.12, y: r * 1.12 }, { p: at3(p, t, 2.8), x: r * 1.12, y: r * 1.12 }, { p: at3(p, t, 3), x: r * 0.98, y: r * 0.98 }], ref, 12), { dk: (_i, j) => (j % 6 === 0 ? -0.2 : j % 2 ? 0.03 : -0.03) });
  for (const g of [20, 160, 200, 340]) { const o = at3(mul(x, Math.cos((g * Math.PI) / 180)), y, Math.sin((g * Math.PI) / 180)); b.block('cuffr', iron, at3(p, o, r * 1.16), mul(t, 1.1), mul(cross(t, o), 1.1), mul(o, 0.9), 0.1); }
  let c = at3(p, [0, 0, -1], r * 1.2);
  for (let k = 0; k < 3; k++) { const a: V3 = k % 2 ? [1, 0, 0] : [0, 1, 0], L = 3.1; c = at3(c, [0, 0, -1], k ? L * 1.35 : L * 0.7); b.loft(`link${k}`, iron, Array.from({ length: 9 }, (_, q) => { const g = (q / 8) * Math.PI * 2, m_ = at3(c, a, Math.sin(g) * 1.9, [0, 0, 1], Math.cos(g) * L), o = norm(sub(m_, c)); return ring(m_, mul(o, 0.8), mul(cross(o, a), 0.8), 4, undefined, 45); })); }
}

/** A LIMB OF BORROWED FLESH along `Q`, `r` thick at even places of it: a dark core, and on it the muscles of other men, strap by strap, flat, each with
 * its edges, in patches of their skins; where two skins meet, a seam and black thread over it; toward its end the tendons. Thin: sinew, twisted. */
export function limb(b: Solid7, name: string, m: number, Q: readonly V3[], r: readonly number[], ref: V3, seed = 1, n = 12, _bel = 0.17): V3[] {
  const own = skinned.get(b); if (own) return own.limb(name, Q, r, ref, seed, n);
  const P = through(Q, n), S = sewn(b), F = 24, D2 = Math.PI / 180;
  const at = (u: number): V3 => { const k = clamp(u) * n, i = Math.min(n - 1, Math.floor(k)); return lerp3(P[i], P[i + 1], k - i); };
  const way = (u: number): V3 => norm(sub(at(Math.min(1, u + 0.03)), at(Math.max(0, u - 0.03))));
  const R = (u: number): number => lerpR(r, clamp(u));
  const out = (u: number, deg: number): V3 => { const t = way(u), x = sq(ref, t), y = cross(t, x); return at3(mul(x, Math.cos(deg * D2)), y, Math.sin(deg * D2)); };
  const L = P.reduce((q, p, i) => (i ? q + len(sub(p, P[i - 1])) : 0), 0), big = Math.max(...r);
  if (big < 4.2) {
    // (a cord of sinew: three strands round each other, thick and thin by turns)
    for (let k = 0; k < 3; k++) b.loft(`${name}s${k}`, k === 1 ? S.skin[2] : S.tendon, along(Array.from({ length: F / 2 + 1 }, (_, i) => { const u = i / (F / 2), w = R(u) * (0.52 + 0.16 * hash(i, k, seed)); return { p: at3(at(u), out(u, k * 120 + u * L * 9 + seed * 40), R(u) * 0.5), x: w, y: w }; }), ref, 5), { cap: [true, true] });
    return P;
  }
  void m;
  b.loft(name, S.groove, along(Array.from({ length: n + 1 }, (_, i) => ({ p: P[i], x: R(i / n) * 0.8, y: R(i / n) * 0.8 })), ref, 9), { cap: [true, true] });
  // (whose skin it is, by how far along and which side of it)
  const CUT = [0.3 + 0.04 * hash(seed, 1, 2), 0.64 + 0.05 * hash(seed, 2, 2)], TW = 38, half = (deg: number): number => (((deg % 360) + 360) % 360 < 180 ? 0 : 1);
  const whose = (u: number, deg: number): number => (u < CUT[0] ? [3, 2][half(deg + 40)] : u < CUT[1] ? [1, 0][half(deg)] : [2, 3][half(deg + 90)]) + seed * 0;
  const skinOf = (u: number, deg: number): number => S.skin[(whose(u, deg) + seed) % 4];
  // THE STRAPS: three lengths of them, each lying a little over the one before; no two of a width
  const SPANS = [[-0.04, CUT[0] + 0.03], [CUT[0] - 0.02, CUT[1] + 0.03], [CUT[1] - 0.02, 1.0]] as const;
  SPANS.forEach(([u0, u1], g) => {
    const N = big > 11 ? 8 : 7;
    for (let k = 0; k < N; k++) {
      const h = hash(k, g, seed), mid = (u0 + u1) / 2, d0 = ((k + 0.3 * (h - 0.5)) / N) * 360 + g * 23, wd = (Math.PI / N) * (1.12 + 0.3 * hash(k, seed, g + 5)), sk = skinOf(mid, d0 - TW * mid);
      const a = u0 + 0.03 * hash(k, 3, g), e = u1 - (g === 2 ? 0.02 + 0.17 * hash(k, 5, seed) : 0.05 * hash(k, 5, g + seed)), M = 6;
      const rows: V3[][] = [];
      for (let i = 0; i <= M; i++) {
        const v = i / M, u = a + (e - a) * v, deg = d0 + TW * (u - mid) * (g === 1 ? -1.4 : 1), bell = 0.42 + 0.58 * Math.sin(Math.PI * clamp(0.1 + 0.8 * (v ** (0.8 + 0.5 * h)))), rr = R(u);
        const o = out(u, deg), t = way(u), s = cross(t, o), c = at(u), w = rr * wd * bell, hi = rr * (0.86 + 0.25 * bell * (0.75 + 0.5 * h)), lo = rr * 0.66;
        rows.push([at3(c, o, lo, s, -w), at3(c, o, hi * 0.94, s, -w * 0.62), at3(c, o, hi, s, -w * 0.08), at3(c, o, hi * 0.95, s, w * 0.56), at3(c, o, lo, s, w)]);
      }
      b.loft(`${name}m${g}${k}`, sk, rows, { open: true, dk: (i, j) => [-0.12, 0.04, -0.02, -0.11][j] + (i === 0 || i === M - 1 ? -0.05 : 0) + 0.05 * (hash(i, j, k + g * 9) - 0.5) });
    }
  });
  // THE SEAMS: a dark lip round the limb where two skins meet, and thread over it, no two stitches alike; one along it between the two of its middle
  const th = Math.max(0.62, big * 0.06);
  for (const [q, u] of CUT.entries()) {
    const c = at(u), t = way(u);
    b.loft(`${name}lip${q}`, S.thread, along([{ p: at3(c, t, -0.5), x: R(u) * 1.13, y: R(u) * 1.13 }, { p: at3(c, t, 0.5), x: R(u) * 1.13, y: R(u) * 1.13 }], ref, 11, 0, (_i, d) => 1 + 0.05 * Math.sin(d * D2 * 3 + seed)), {});
    const K = big > 11 ? 11 : 9;
    for (let k = 0; k < K; k++) { const deg = ((k + 0.4 * hash(k, q, seed)) / K) * 360, o = out(u, deg); stitch(b, S.thread, at3(c, o, R(u) * 1.16), norm(at3(t, cross(t, o), 0.5 * (hash(k, 7, seed) - 0.5))), o, 2.9 + 1.5 * hash(k, q, 9), th); }
    b.loft(`${name}pk${q}`, S.tendon, along([{ p: at3(c, t, -2.6), x: R(u) * 1.0, y: R(u) * 1.0 }, { p: at3(c, t, -0.6), x: R(u) * 1.12, y: R(u) * 1.12 }, { p: at3(c, t, 0.6), x: R(u) * 1.12, y: R(u) * 1.12 }, { p: at3(c, t, 2.6), x: R(u) * 1.0, y: R(u) * 1.0 }], ref, 13, 0, (_i, d) => 1 + 0.05 * Math.sin(d * D2 * 5 + seed)), { dk: (i, j) => (j % 2 ? -0.1 : 0.02) - (i === 1 ? 0.3 : 0) });
  }
  for (const side of [0, 180]) for (let k = 0; k < 5; k++) { const u = mixn(CUT[0], CUT[1], (k + 0.7) / 5.4), deg = side + 10 * Math.sin(k * 2.2), o = out(u, deg); stitch(b, S.thread, at3(at(u), o, R(u) * 1.15), cross(way(u), o), o, 2.9 + hash(k, side, 3), th); }
  // THE TENDONS toward its end: four flat cords under the skin of the wrist, two in the bend
  for (let k = 0; k < 5; k++) { const d0 = -50 + k * 27 + 12 * hash(k, seed, 1); b.loft(`${name}t${k}`, k % 2 ? S.tendon : skinOf(0.9, d0), along([0, 0.25, 0.5, 0.75, 1].map((v) => { const u = 0.72 + 0.3 * v; return { p: at3(at(u), out(u, d0 + 10 * v), R(u) * (0.92 + 0.1 * v)), x: 0.09 * R(u) + 0.35, y: 0.11 * R(u) + 0.4 }; }), ref, 4, 45), { cap: [true, true] }); }
  // (one of them was marked: three faded blue bands and a row of points on his forearm)
  if (seed % 2 === 0 || seed === 5) for (const [q, u] of [0.45, 0.49, 0.56].entries()) for (let k = 0; k < 5; k++) { const deg = 200 + k * 24, o = out(u, deg), o2 = out(u, deg + (q < 2 ? 22 : 9)); b.quad(`${name}ink`, S.inked, at3(at(u - 0.011), o, R(u) * 1.15), at3(at(u - 0.011), o2, R(u) * 1.15), at3(at(u + 0.011), o2, R(u) * 1.15), at3(at(u + 0.011), o, R(u) * 1.15)); }
  return P;
}
/** A strip of his dead's robes wound round a limb. */
export function wrap(b: Solid7, name: string, m: number, P: readonly V3[], i0: number, r: number, ref: V3, wide = 1.8): void {
  if (skinned.has(b)) return;
  const p = P[i0], t = norm(sub(P[Math.min(P.length - 1, i0 + 1)], P[Math.max(0, i0 - 1)]));
  b.loft(name, m, along([{ p: at3(p, t, -wide), x: r, y: r }, { p, x: r * 1.05, y: r * 1.05 }, { p: at3(p, t, wide), x: r, y: r }], ref, 10), {});
}

export interface HandWay { w: V3; d: V3; n: V3; big: number; curl: number | readonly number[]; spread?: number; thumb?: number; side: 1 | -1; hot?: boolean }
/** A GREAT HAND of the same flesh: its back in flat plates, four tendons fanned over it to the knuckles, every finger three bones long with its joints, its
 * nails broad, cracked and dark: `w` its wrist, `d` its way, `n` the way its back looks. */
export function greatHand(b: Solid7, name: string, m: { wax: number; bone: number }, h: HandWay): V3[] {
  void m;
  const own = skinned.get(b); if (own?.hand) return own.hand(name, h);
  const S = sewn(b), sk = h.side > 0 ? [S.skin[2], S.skin[3], S.skin[0]] : [S.skin[0], S.skin[2], S.skin[1]];
  const { w, big: B } = h, d = norm(h.d), n = sq(h.n, d), a = norm(cross(n, d)), tips: V3[] = [];
  const cu = (i: number): number => (typeof h.curl === 'number' ? h.curl : h.curl[i]);
  const sp = h.spread ?? 1;
  const pal = (u: number, wd: number, th: number, up = 0): V3[] => [[-1, -0.55], [-1.06, 0.3], [-0.6, 1], [0, 1.12], [0.6, 1], [1.06, 0.3], [1, -0.55], [0.35, -0.95], [-0.35, -0.95]].map(([p, q]) => at3(w, d, u * B, a, p * wd * B, n, (q * th + up) * B));
  b.loft(`${name}palm`, sk[0], [pal(-0.12, 0.3, 0.3), pal(0.1, 0.36, 0.33), pal(0.42, 0.5, 0.29, 0.02), pal(0.8, 0.57, 0.25, 0.02), pal(1.0, 0.5, 0.18, 0)], { cap: [true, true], dk: (i, j) => (j % 3 === 0 ? -0.09 : j === 2 ? 0.04 : -0.02) - (i === 1 ? 0.05 : 0) });
  // (the ball of the thumb and the hand's outer edge: a plate each, of another man)
  for (const [q, k] of [[-h.side, 1], [h.side, 2]] as const) b.loft(`${name}pl${k}`, sk[k], [[at3(w, d, 0.02 * B, a, q * 0.3 * B, n, 0.26 * B), at3(w, d, 0.02 * B, a, q * 0.42 * B, n, -0.12 * B)], [at3(w, d, 0.35 * B, a, q * 0.3 * B, n, 0.37 * B), at3(w, d, 0.36 * B, a, q * 0.6 * B, n, -0.1 * B)], [at3(w, d, 0.72 * B, a, q * 0.38 * B, n, 0.33 * B), at3(w, d, 0.74 * B, a, q * 0.65 * B, n, -0.06 * B)], [at3(w, d, 0.94 * B, a, q * 0.42 * B, n, 0.2 * B), at3(w, d, 0.94 * B, a, q * 0.55 * B, n, -0.04 * B)]], { open: true, dk: (i) => [0, 0.03, -0.05][i % 3] });
  // (its inside: the balls of thumb and little finger, the pads under the fingers, two deep lines and an old cut sewn over it)
  const inn = (u: number, v: number, z: number): V3 => at3(w, d, u * B, a, v * h.side * B, n, z * B);
  for (const [k, u0, u1, v, wd] of [[1, 0.04, 0.6, -0.3, 0.2], [2, 0.08, 0.66, 0.3, 0.16], [1, 0.72, 0.98, -0.34, 0.12], [2, 0.74, 1.0, -0.1, 0.12], [1, 0.74, 1.0, 0.14, 0.12], [2, 0.7, 0.96, 0.36, 0.11]] as const) b.loft(`${name}pad${v}`, sk[k], [[inn(u0, v - wd * 0.5, -0.2), inn(u0, v, -0.26), inn(u0, v + wd * 0.5, -0.2)], [inn((u0 + u1) / 2, v - wd, -0.24), inn((u0 + u1) / 2, v, -0.37), inn((u0 + u1) / 2, v + wd, -0.24)], [inn(u1, v - wd * 0.6, -0.16), inn(u1, v, -0.24), inn(u1, v + wd * 0.6, -0.16)]], { open: true, dk: (i, j) => (i ? -0.08 : 0.03) + (j ? -0.05 : 0.03) });
  for (let k = 0; k < 4; k++) stitch(b, S.thread, inn(0.28 + 0.12 * k, 0.02 + 0.05 * k, -0.33), norm(at3(a, d, 0.35)), mul(n, -1), 0.1 * B, 0.03 * B);
  for (let k = 0; k < 4; k++) { const u = 0.2 + k * 0.2, p = at3(w, d, u * B, a, h.side * 0.34 * B, n, (0.36 - 0.03 * k) * B); stitch(b, S.thread, p, norm(at3(a, d, 0.3 * (hash(k, 1, 1) - 0.5))), n, 0.11 * B, 0.028 * B); }
  const finger = (nm: string, base: V3, dir: V3, nn: V3, L: number, bend: number, r: number, f: number): void => {
    const ax = norm(cross(nn, dir));
    let p = at3(base, dir, -0.1 * B), v = dir;
    [0.46, 0.33, 0.25].forEach((q, j) => {
      v = turn(v, ax, j === 0 ? bend * 0.7 : bend);
      const e = at3(p, v, L * q * B + (j === 0 ? 0.1 * B : 0)), up = sq(nn, v), k = r * B * [1.08, 0.98, 0.84][j], up2 = sq(up, v);
      // (a bone of it: thick at its joints, drawn in between, flat above)
      b.loft(`${nm}${j}`, sk[(f + (j === 1 ? 1 : 0)) % 3], along([{ p: at3(p, v, -k * 0.35), x: k * 0.8, y: k * 0.8 }, { p: at3(p, v, k * 0.35), x: k * 1.1, y: k * 1.08 }, { p: lerp3(p, e, 0.55), x: k * 0.86, y: k * 0.9 }, { p: at3(e, v, -k * 0.15), x: k * 0.95, y: k * 0.98 }, { p: at3(e, v, k * (j === 2 ? 0.5 : 0.25)), x: k * 0.5, y: k * 0.62 }], up2, 6, 30), { cap: [true, true], dk: (_i, y) => [0.03, -0.03, -0.1, -0.1, -0.06, 0.02][y % 6] });
      // (the knuckle: a hard plate over the joint)
      const s2 = cross(up2, v), K = (x: number, y: number, z: number): V3 => at3(p, v, x * k, s2, y * k, up2, z * k);
      b.loft(`${nm}k${j}`, S.tendon, [[K(-0.7, -0.4, 0.8), K(-0.7, 0.4, 0.8)], [K(-0.1, -0.66, 1.16), K(-0.1, 0.66, 1.16)], [K(0.5, -0.4, 1.0), K(0.5, 0.4, 1.0)]], { open: true, dk: (i) => (i ? -0.14 : 0.02) });
      if (j === 2) { const N2 = (x: number, y: number, z: number): V3 => at3(e, v, x * k, s2, y * k, up2, z * k); b.loft(`${nm}n`, S.nail, [[N2(-0.75, -0.55, 0.88), N2(-0.75, 0.55, 0.88)], [N2(0.2, -0.62, 0.72), N2(0.2, 0.62, 0.72)], [N2(1.15, -0.4, 0.2), N2(1.15, 0.3, 0.2)]], { open: true, back: S.groove, dk: (i) => (i ? -0.05 : 0.04) }); tips.push(at3(e, v, k * 1.15)); }
      p = e;
    });
  };
  const LONG = [0.82, 0.98, 0.94, 0.74];
  for (let i = 0; i < 4; i++) {
    const k = ((i - 1.5) / 1.5) * h.side, c = cu(i);
    const dir = norm(at3(d, a, k * 0.42 * sp * (1 - 0.7 * c), n, 0.12 * (1 - c))), base = at3(w, d, 0.95 * B, a, k * 0.42 * B, n, 0.03 * B);
    b.loft(`${name}td${i}`, S.tendon, along([{ p: at3(w, d, 0.02 * B, a, k * 0.13 * B, n, 0.33 * B), x: 0.035 * B, y: 0.04 * B }, { p: at3(w, d, 0.5 * B, a, k * 0.27 * B, n, 0.345 * B), x: 0.045 * B, y: 0.045 * B }, { p: at3(base, n, 0.17 * B), x: 0.04 * B, y: 0.055 * B }], n, 4, 45), { cap: [true, true] });
    finger(`${name}f${i}`, base, dir, sq(n, dir), LONG[i] * 1.06, mixn(8, 78, c), 0.135, i);
  }
  const tc = h.thumb ?? cu(0) * 0.7;
  const td = norm(at3(mul(d, 0.7), a, -h.side * mixn(0.95, 0.25, tc), n, -0.55 * tc));
  finger(`${name}th`, at3(w, d, 0.3 * B, a, -h.side * 0.42 * B, n, -0.02 * B), td, sq(at3(n, a, -h.side * 0.5), td), 0.92, mixn(6, 40, tc), 0.155, 1);
  return tips;
}

/** A great bow of bone along `Q`: a rib, flat, thick at its root, its tip a point. */
export function greatRib(b: Solid7, name: string, m: number, Q: readonly V3[], r: number, ref: V3, n = 14, tip = 0.12): V3[] {
  const P = through(Q, n);
  if (skinned.has(b) && name.startsWith('hoop')) return P;
  b.loft(name, m, along(P.map((p, i) => { const k = i / n, w = r * (k < 0.12 ? 1.25 - k * 2 : 1) * mixn(1, tip, clamp((k - 0.35) / 0.65) ** 1.5); return { p, x: w, y: w * 0.72 }; }), ref, 7, 10), { cap: [true, true], dk: (i) => (i % 4 === 0 ? -0.04 : 0.01) });
  return P;
}

export interface PropStuffs { wax: number; waxHot: number; bone: number; old: number; robe: number; trim: number; stone: number; fire: number; black: number }
/** Any solid of these stuffs as a picture. */
export function paintProp(canvas: { w: number; h: number; ax: number; ay: number }, view: PaintView, make: (b: Solid7, m: PropStuffs) => void, rim = true, k = 1): { px: Px; at: (p: V3) => [number, number] } {
  const st0 = stage(view, canvas.ax, canvas.ay, canvas), st = k === 1 ? st0 : { ...st0, at: (p: V3) => st0.at(mul(p, k)), near: (p: V3) => st0.near(mul(p, k)) };
  const b = new Solid7();
  b.fire = WARM;
  const m: PropStuffs = {
    wax: waxStuff(b), waxHot: b.stuff({ ramp: ramp7('#180a20', '#30102a', '#4e1834', '#70263c', '#924044', '#b06252', '#c88a68'), gain: 1.4, lift: 0.02, edge: true, whole: 3, takes: 0.35 }), bone: b.stuff({ ramp: BONE, gain: 1.4, lift: 0.06, edge: true, whole: 4 }), old: b.stuff({ ramp: DEAD, gain: 1.35, lift: 0, whole: 3 }),
    robe: b.stuff({ ramp: ramp7('#0d0a22', '#1a1233', '#2b1a46', '#3f2354', '#582e60', '#74406c', '#96587a'), gain: 1.35, lift: 0.04, edge: true, whole: 5 }), trim: b.stuff({ ramp: TRIM, gain: 1.2, lift: -0.02 }), stone: b.stuff({ ramp: RUBBLE, gain: 1.3 }),
    fire: b.stuff({ ramp: FIRE7, takes: 0, glows: true, paint: (u, _v, tn) => Math.round(u) - tn }), black: b.stuff({ ramp: ramp7('#080414', '#080414', '#0a0518', '#0c061c', '#0c061c', '#0c061c', '#0c061c'), takes: 0 }),
  };
  make(b, m);
  const d = paint7(b, st, [], canvas.w, canvas.h, null);
  if (rim) edge(d.px, ENEMY_RIM);
  const at = st.at;
  return { px: d.px, at: (p) => at(p) as [number, number] };
}

/** THE HAND THAT WALKS: on its fingertips, its wrist a stump in the air with the rags of his dead trailing from it. `ph`: its step; `up`: reared. */
export function walkingHand(b: Solid7, m: PropStuffs, B: number, ph: number, up = 0): void {
  const S = sewn(b);
  const c: V3 = [0, 0, B * (0.78 + 0.25 * up)], d = norm([1, 0, -0.12 + 0.7 * up]), n = sq([0, 0, 1], d), a = cross(n, d);
  const pal = (u: number, wd: number, th: number): V3[] => [[-1, -0.4], [-1, 0.35], [-0.55, 1], [0, 1.15], [0.55, 1], [1, 0.35], [1, -0.4], [0.35, -0.9], [-0.35, -0.9]].map(([p, q]) => at3(c, d, u * B, a, p * wd * B, n, q * th * B));
  // (the wrist rears up behind like a neck cut short, bound shut with cloth)
  const wr = through([at3(c, d, -0.35 * B), at3(c, d, -0.85 * B, n, 0.2 * B), at3(c, d, -1.15 * B, n, 0.62 * B)], 5);
  b.loft('wrist', S.skin[1], along(wr.map((p, i) => ({ p, x: B * (0.36 - 0.01 * i), y: B * (0.38 - 0.01 * i) })), a, 10, 0, (i, g) => 1 + 0.07 * Math.cos(((g + i * 30) * Math.PI) / 60)), { cap: [true, true], dk: (i, j) => (j % 3 === 0 ? -0.12 : 0.02) + (i % 2 ? -0.04 : 0) });
  wrap(b, 'w1', m.robe, wr, 3, B * 0.42, a, B * 0.08);
  wrap(b, 'w2', m.robe, wr, 5, B * 0.4, a, B * 0.1);
  for (let i = 0; i < 4; i++) { const e = wr[5], s = (i - 1.5) * 0.24 * B; b.loft(`rag${i}`, m.robe, [[at3(e, a, s - 0.09 * B, n, 0.05 * B), at3(e, a, s + 0.09 * B, n, 0.05 * B)], [at3(e, a, s * 1.2 - 0.08 * B, d, -0.4 * B, n, (0.12 - 0.1 * i) * B), at3(e, a, s * 1.2 + 0.08 * B, d, -0.4 * B, n, (0.05 - 0.1 * i) * B)], [at3(e, a, s * 1.5, d, -(0.75 + 0.14 * (i % 3)) * B, n, (-0.2 - 0.12 * i) * B), at3(e, a, s * 1.5 + 0.03 * B, d, -(0.75 + 0.14 * (i % 3)) * B, n, (-0.22 - 0.12 * i) * B)]], { open: true }); }
  b.loft('palm', S.skin[3], [pal(-0.5, 0.34, 0.32), pal(-0.15, 0.5, 0.34), pal(0.25, 0.58, 0.32), pal(0.5, 0.5, 0.24)], { cap: [true, true], dk: (i, j) => (j % 3 === 0 ? -0.12 : j === 2 ? 0.04 : -0.02) + (i === 1 ? 0.03 : -0.02) });
  for (let i = 0; i < 4; i++) { const q = (i - 1.5) / 1.5; b.loft(`td${i}`, S.tendon, along([{ p: at3(c, d, -0.4 * B, a, q * 0.14 * B, n, 0.36 * B), x: 0.04 * B, y: 0.045 * B }, { p: at3(c, d, 0.05 * B, a, q * 0.28 * B, n, 0.4 * B), x: 0.05 * B, y: 0.05 * B }, { p: at3(c, d, 0.5 * B, a, q * 0.42 * B, n, 0.26 * B), x: 0.045 * B, y: 0.05 * B }], n, 4, 45), { cap: [true, true] }); }
  for (let i = 0; i < 4; i++) stitch(b, S.thread, at3(c, d, (-0.3 + 0.18 * i) * B, a, 0.4 * B, n, 0.3 * B), norm(at3(a, d, 0.3)), n, 0.12 * B, 0.032 * B);
  const leg = (nm: string, root: V3, foot: V3, r: number, high: number): void => {
    const o = norm([foot[0] - root[0], foot[1] - root[1], 0]), mid = at3(lerp3(root, foot, 0.42), [0, 0, 1], high * B, o, 0.1 * B), low = at3(lerp3(root, foot, 0.85), [0, 0, 1], 0.24 * B, o, 0.08 * B);
    const P = [root, mid, low, at3(foot, [0, 0, 1], 0.12 * B)];
    // (three bones of a finger, each its own man's; plates of hard skin on the joints)
    const own = nm.charCodeAt(1) % 4;
    for (let j = 0; j < 3; j++) { const w0 = r * B * [1, 1.1, 0.92][j], w1 = r * B * [1.1, 0.92, 0.6][j]; b.loft(`${nm}${j}`, S.skin[(own + j) % 4], along([{ p: P[j], x: w0 * 0.8, y: w0 * 0.8 }, { p: lerp3(P[j], P[j + 1], 0.12), x: w0 * 1.08, y: w0 * 1.08 }, { p: lerp3(P[j], P[j + 1], 0.55), x: w0 * 0.86, y: w0 * 0.88 }, { p: lerp3(P[j], P[j + 1], 0.95), x: w1, y: w1 }], a, 6, 30), { cap: [true, true], dk: (_i, y) => [0.03, -0.04, -0.1, -0.1, -0.05, 0.02][y % 6] }); }
    b.ball(`${nm}k`, S.tendon, at3(mid, [0, 0, 1], r * B * 1.0), mul(o, 0.09 * B), mul(cross([0, 0, 1], o), 0.08 * B), [0, 0, 0.05 * B], 3, 6);
    b.loft(`${nm}c`, S.nail, along([{ p: at3(foot, [0, 0, 1], 0.2 * B, o, -0.03 * B), x: 0.07 * B, y: 0.07 * B }, { p: at3(foot, [0, 0, 1], 0.1 * B, o, 0.05 * B), x: 0.055 * B, y: 0.055 * B }, { p: at3(foot, o, 0.1 * B), x: 0.01 * B, y: 0.01 * B }], a, 5), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) / 1.5, st = Math.sin(ph + i * 1.9), lift = Math.max(0, Math.cos(ph + i * 1.9)) * 0.22 + up * (i < 2 ? 0.9 : 0.1);
    leg(`f${i}`, at3(c, d, 0.42 * B, a, s * 0.42 * B), [c[0] + (1.25 - 0.18 * Math.abs(s) + 0.28 * st) * B, -s * -0.0 + a[1] * s * 0.95 * B, lift * B], 0.15, 0.42);
  }
  leg('th', at3(c, d, -0.1 * B, a, -0.45 * B), [c[0] + (0.25 + 0.2 * Math.sin(ph + 2)) * B, -1.15 * B * Math.sign(a[1] || 1), 0], 0.17, 0.3);
}

/** THE HEART: a cage of ribs closed round a lump of the same flesh, his fire inside it; `beat` 0 slack to 1 clenched. No ring and no dot in it, or it is an eye. */
export function heartOf(b: Solid7, m: PropStuffs, c: V3, R: number, beat: number, hot: number): void {
  const s = 1 - 0.17 * beat, S = sewn(b);
  // (the lump: broad and lopsided above, a blunt point below, a deep furrow slantwise across it)
  const row = (z: number, rx: number, ry: number, ox: number, oy: number): V3[] => ring([c[0] + ox * R, c[1] + oy * R, c[2] + z * R], [rx * R * s, 0, 0], [0, ry * R * s, 0], 14, (deg) => 1 + 0.08 * Math.cos((deg * 3 * Math.PI) / 180 + z * 2) - 0.2 * Math.exp(-(((((deg - 20 - z * 60) % 360) + 540) % 360 - 180) ** 2) / 260));
  b.loft('lump', hot > 0.5 ? m.waxHot : S.groove, [row(-1.25, 0.1, 0.1, 0.12, -0.22), row(-0.95, 0.4, 0.4, 0.1, -0.16), row(-0.45, 0.72, 0.76, 0.03, -0.06), row(0.05, 0.86, 0.95, 0, 0.02), row(0.5, 0.8, 0.92, 0, 0.06), row(0.82, 0.5, 0.6, 0, 0.12), row(0.95, 0.12, 0.2, 0, 0.12)], { cap: [true, true] });
  // (it is muscle: straps of it from its broad top slantwise down to its point, each lying over the next, dark between)
  for (let k = 0; k < 11; k++) { const a0 = (k / 11) * 360 + 8 * hash(k, 1, 1), rows: V3[][] = []; for (let i = 0; i <= 6; i++) { const v = i / 6, z = 0.86 - 1.95 * v, rad = [0.42, 0.78, 0.92, 0.93, 0.8, 0.55, 0.2][i], g = ((a0 + 70 * v) * Math.PI) / 180, o: V3 = [Math.cos(g), Math.sin(g), 0], t: V3 = [-Math.sin(g), Math.cos(g), 0], w = rad * 0.33 * (0.75 + 0.35 * hash(k, 2, 3)), q = (u: number, h: number): V3 => at3(at3(c, [0, 0, 1], z * R), o, rad * h * R * s, t, u * w * R * s); rows.push([q(-1, 0.93), q(-0.5, 1.08), q(0.3, 1.1), q(1, 0.95)]); } b.loft(`strap${k}`, hot > 0.5 ? m.waxHot : S.skin[2], rows, { open: true, dk: (i, j) => [-0.12, 0.04, -0.1][j] + 0.05 * (hash(i, k, 3) - 0.5) }); }
  // (what goes in and out of it: three stumps of flesh, that run on as the cords it hangs by)
  const up: [V3, V3, V3, number][] = [[[0, 0.3, 0.6], [0.05, 0.75, 1.3], [0.1, 1.5, 1.7], 0.3], [[0, -0.25, 0.7], [0, -0.55, 1.3], [-0.05, -1.4, 1.55], 0.24], [[-0.1, 0.05, 0.8], [-0.2, 0.12, 1.5], [-0.2, -0.05, 2.3], 0.34]];
  up.forEach(([p, q, e, r], i) => limb(b, `tube${i}`, m.wax, [p, q, e].map((v) => add(c, mul(v, R))), [r * R, r * R * 0.85, r * R * 0.6], [1, 0, 0], i + 3, 8));
  // (the cage: five pairs of ribs from a spine behind it, their tips not quite meeting before it)
  for (let i = 0; i < 4; i++) for (const S of [1, -1]) {
    const z = 0.72 - i * 0.46, w = [0.98, 1.14, 1.02, 0.72][i] * (1 + 0.05 * (1 - beat));
    greatRib(b, `cage${i}${S}`, m.bone, [[-0.95, 0.05 * S, z + 0.12], [-0.6, w * 0.82 * S, z + 0.1], [0.15, w * S, z - 0.06], [0.82, w * 0.62 * S, z - 0.24], [1.02, 0.17 * S, z - 0.3]].map((v) => add(c, mul(v as unknown as V3, R))), 0.085 * R, [0, 0, 1], 10, 0.45);
  }
  // (his fire, seen between the ribs, in slanting rents of the lump)
  if (hot > 0.2) {
    b.glows.push({ a: at3(c, [0, 0, 1], -R * 0.7), b: at3(c, [0, 0, 1], R * 0.7), r: R * 1.5, k: 1.3 * hot });
    // (one crooked split down one side of it, broken twice, thin at both ends: never two slits beside each other, or it has a face)
    const Q = [[0.5, 0.62, 0.02], [0.34, 0.34, 0.07], [0.46, 0.12, 0.09], [0.2, -0.14, 0.11], [0.3, -0.4, 0.08], [0.08, -0.72, 0.02]] as const, on_ = (y: number, z: number): V3 => [c[0] + R * 1.13 * s * Math.sqrt(Math.max(0.05, 1 - y * y - z * z * 0.6)), c[1] + y * R * s, c[2] + z * R];
    for (let i = 0; i + 1 < Q.length; i++) { const [y0, z0, w0] = Q[i], [y1, z1, w1] = Q[i + 1], T = i === 0 || i === 4 ? 3 : 4; b.quad('rent', m.fire, on_(y0 - w0, z0), on_(y0 + w0, z0), on_(y1 + w1, z1), on_(y1 - w1, z1), 0, -1, [T, 0, T, 0]); }
  }
}
export { boneOf, len, dot };
