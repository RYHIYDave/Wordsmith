// THE FOUR BEASTS OF THE WAY TO THE TROLL CHIEFTAIN, sculpted in the engine the place itself is made with (art/solid/world.ts), under its late light, so that one hand has made both.
//   THE THIEF (small): a monkey with arms longer than its legs, round ears, a long tail; its flat bright face is blue at the cheeks and red down the nose, its mane long hair swept back. It throws what it finds.
//   THE FINBACK (small): a low lizard on long bent legs, on its back one tall sail; in the high grass the sail is all one sees.
//   THE TROLL HUNTER (medium): lean, long, bent, quiet, everything the brute is not; a net weighted with stones over his arm, a hooked spear.
//   THE OLD TURTLE (large): a mossed rock in the river with a bit of ruin and a tree on it, till it stands up; a beak that shuts like a gate; under the tree on its back stands a chest.
//   Each is told in its own frame: s forward, u to its left, h up; a tile is 1, a hero 1.48 high. What it stands like is its JOINTS (`Pose`): the same body bends to every one of them.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { capsule, h2, noise } from './solid/shapes';
import { ENEMY_RIM } from './mkit';
import { LATE } from './troll_way_plan';

const { S } = A, mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot, sin = Math.sin, cos = Math.cos, fr = (v: number): number => v - Math.floor(v);
export type V = [number, number, number];
type F = (s: number, u: number, h: number) => number;
export const FUR = 0, MANE = 1, FACE = 2, TOOTH = 3, SCALE = 4, BELLY = 5, SAIL = 6, SKIN_ = 7, COAT = 8, ROPE = 9, IRON = 10, WOOD = 11, HORN = 12, ROCK = 13, MOSS = 14, LEAF = 15, EYE = 16, MAW = 17, BONE = 18, HIDE = 19, BLUE = 20, RED = 21, SHELL = 22, LEGS = 23, HEAD = 24;
const T = (q: string): RGB[] => q.split(' ').map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as RGB);
const TONES: RGB[][] = [];
TONES[FUR] = T('260e22 44162a 6c242c 98382c c0522e dc743a f09a52 f8c47c fde6b4');
TONES[MANE] = T('33263a 54404a 7a6056 a28468 c4a67c ddc494 eedab0 f8ecce fffaea');
TONES[FACE] = T('1a1c36 2b3052 424a70 5c6890 7a88aa 9aa8c2 bac8d6 d6e0e6 eef4f4');
TONES[TOOTH] = T('36323f 524a56 746a68 988e80 b8ae98 d2c8ae e6dec4 f4eeda fefbf0');
TONES[SCALE] = T('0e1430 14224a 1c3664 285280 3c7294 5e94a0 90b6a8 c2d6b6 eef2d4');
TONES[BELLY] = T('38223a 5c3842 86544a ae7652 ce9a5e e6bc76 f4d898 fcecc0 fff8e4');
TONES[SAIL] = T('380c2c 621634 942239 c63632 e85c2c f68832 fcb248 fed67a fff2bc');
TONES[SKIN_] = T('1c2036 30384a 4a565a 687866 889874 a8b684 c6d09a dee4b8 f4f6dc');
TONES[COAT] = T('160e20 26182e 3a243a 522f42 6c4146 88594e a6785e c69c7a e4c6a2');
TONES[ROPE] = T('2c1e32 483440 6a524a 8c7256 ae9266 ccb07c e2cc98 f2e2bc fcf4de');
TONES[IRON] = T('10102a 20223e 363a58 525876 747c96 9aa2b4 c0c8d0 e2e6e8 fafcfc');
TONES[WOOD] = T('1c1628 2c2232 42323a 5c4842 78624e 967c5e b29874 ccb490 e4d2b2');
TONES[HORN] = T('141a2c 202e3a 34464a 4e6256 6c8064 8e9e76 b0ba8e ced2aa ecead0');
TONES[ROCK] = T('1e2036 2c3048 42485c 5c646e 767e7e 90968c a8aa98 c0beaa dcd6c4');
TONES[MOSS] = T('12222a 1a322e 284832 3c6034 547a36 70943a 90ae42 b4c654 dade7e');
TONES[LEAF] = T('0a1828 0e2a34 143e36 1e5634 307230 4c8e32 74aa38 a8c446 e0dc6c');
TONES[EYE] = T('7a1058 c0206a ff4f8a ff7a86 ff9a78 ffb070 ffd088 fff0a0 fffbe0');
TONES[MAW] = T('14081a 260d26 40152f 5e2138 803243 a34a50 c46b63 de957f f1c4a4');
TONES[BONE] = T('2a263e 3e3850 585062 746a72 908680 aca292 c8bea6 e0d8be f6f0da');
TONES[HIDE] = T('24182a 362434 4c323a 66443e 825842 9e704c ba8c5e d4ac7c ecd0a8');
TONES[BLUE] = T('12163e 1c2a6c 2a469c 3a68c8 5488e0 7aa8ec a4c6f2 cadef6 eef4fc');
TONES[RED] = T('34081f 620f2a 961a2e c62a34 e4443c f2705a f89c84 fcc8b4 fee8dc');
// (THE CENTIPEDE'S, jungle_centipede.ts: black-green shell, orange legs, deep red-orange head; the deepest of each a deep tone of its own, never near black)
TONES[SHELL] = T('1d3838 234240 2b4e4a 375d56 476f64 608877 84a78f b2cba9 e6eecb');
TONES[LEGS] = T('56231a 7a3216 a04614 c65e14 e37a1c f59734 ffb552 ffd084 fff0c4');
TONES[HEAD] = T('4a121a 60141a 7a1816 941c14 ae2412 c63014 dc4420 ee6c3c fba47c');
const STUFFS: Stuff[] = TONES.map((tones) => ({ tones }));
const SKIN: Skin = { water: ROCK, mist: ROCK, worked: [99, 99], floor: () => { S.m = MOSS; }, stone: () => {}, other: () => {}, ripple: () => 0, sky: () => 4, fineRim: true, crisp: true, openGround: true, fine: true, litBy: 0.8 };
let is = false;
/** An empty floor under the late light, to look at them on. */
export function ready(): void {
  if (is) return; is = true; const n = 40;
  A.setLight(LATE[0], LATE[1], 6.4, -1.2, 6.2); A.colours(STUFFS, TONES[SAIL], (c) => c);
  A.begin({ w: n, h: n, tiles: new Array(n * n).fill(1), cut: [], height: [], stair: [], walk: [], doors: [], rooms: [], props: [], stairs: [], ways: {} } as unknown as Layout, SKIN); A.seal();
}

// ------------------------------------------------------------------------------------------------------------------------------------------ how a body is built
export const melt = (a: number, b: number, k: number): number => { const h = mx(0, k - ab(a - b)) / k; return mn(a, b) - h * h * k * 0.25; };
export const cut = (a: number, b: number, k: number): number => { const h = mx(0, k - ab(a + b)) / k; return mx(a, -b) + h * h * k * 0.25; };
export const egg = (s: number, u: number, h: number, c: V, r: V): number => (hy((s - c[0]) / r[0], (u - c[1]) / r[1], (h - c[2]) / r[2]) - 1) * mn(r[0], r[1], r[2]);
export const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a: V): number => hy(a[0], a[1], a[2]), norm = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A run of flesh through points, each with its own thickness, grown into one. */
export const run = (P: V[], R: number[], k = 0.05): F => (s, u, h) => { let e = 9; for (let i = 0; i + 1 < P.length; i++) e = melt(e, capsule(s, u, h, P[i], P[i + 1], R[i], R[i + 1]), k); return e; };
/** How far along such a run a point is (0 to 1), and how far round it. */
const along = (P: V[], p: V): number => { let e = 9, t = 0; const n = P.length - 1; for (let i = 0; i < n; i++) { const d = sub(P[i + 1], P[i]), q = sub(p, P[i]), k = mn(1, mx(0, dot(q, d) / (dot(d, d) + 1e-9))), f = len(sub(q, [d[0] * k, d[1] * k, d[2] * k])); if (f < e) (e = f), (t = (i + k) / n); } return t; };
/** Own axes of something held or set on: its middle, which way it goes, which way is its broad side. */
export const axes = (o: V, x: V, y0: V): ((s: number, u: number, h: number) => V) => { const a = norm(x), c = norm(cross(a, y0)), b = cross(c, a); return (s, u, h) => { const p = sub([s, u, h], o); return [dot(p, a), dot(p, b), dot(p, c)]; }; };
/** A PART: one thing with an edge of its own where it lies over another (`beast` draws it). `see`: 0 none of that. */
export type Part = { n: string; f: F; m: number | F; v?: F; lo: V; hi: V; glow?: F };
export const box = (P: V[], r: number): { lo: V; hi: V } => ({ lo: [0, 1, 2].map((k) => mn(...P.map((p) => p[k])) - r) as V, hi: [0, 1, 2].map((k) => mx(...P.map((p) => p[k])) + r) as V });
export const flesh = (n: string, P: V[], R: number[], m: number | F, v?: F, k = 0.05): Part => ({ n, f: run(P, R, k), m, v, ...box(P, mx(...R) + 0.05) });
/** (QUICKER, the same picture: how far a part is from the middle of each small cube round it is worked out once) */
const CUBE = 0.09, HALF = CUBE * 0.8661;
const quick = (q: Part): F => {
  const n = [0, 1, 2].map((k) => Math.ceil((q.hi[k] - q.lo[k]) / CUBE) + 1), had = new Float32Array(n[0] * n[1] * n[2]).fill(NaN);
  return (s, u, h) => {
    const i = Math.floor((s - q.lo[0]) / CUBE), j = Math.floor((u - q.lo[1]) / CUBE), k = Math.floor((h - q.lo[2]) / CUBE);
    if (i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2]) return q.f(s, u, h);
    const c = (k * n[1] + j) * n[0] + i; let d = had[c];
    if (d !== d) had[c] = d = q.f(q.lo[0] + (i + 0.5) * CUBE, q.lo[1] + (j + 0.5) * CUBE, q.lo[2] + (k + 0.5) * CUBE) - HALF;
    return d > HALF ? d : q.f(s, u, h);
  };
};
const MIDDLE = 20.5;
/** It as it stands in the empty place, turned by `yaw` (0 down to the right, a quarter more each: down left, up left, up right). */
export function placed(P: Part[], yaw: number): { puts: Parameters<typeof A.add>[0][] } {
  const c = cos(yaw), n = sin(yaw), to = (x: number, y: number): [number, number] => [(x - MIDDLE) * c + (y - MIDDLE) * n, -(x - MIDDLE) * n + (y - MIDDLE) * c];
  return { puts: P.map((q) => {
    const g = quick(q), X = [q.lo[0], q.hi[0]], Y = [q.lo[1], q.hi[1]], xs: number[] = [], ys: number[] = [], w = (f: F) => (x: number, y: number, z: number): number => { const [s, u] = to(x, y); return f(s, u, z); };
    for (const a of X) for (const b of Y) { xs.push(MIDDLE + a * c - b * n); ys.push(MIDDLE + a * n + b * c); }
    return { f: (x, y, z) => { const [s, u] = to(x, y); return g(s, u, z) * 0.86; }, m: typeof q.m === 'number' ? q.m : w(q.m), box: [mn(...xs), mn(...ys), mx(-0.4, q.lo[2]), mx(...xs), mx(...ys), q.hi[2]], stand: true, d: 0, paint: (x, y, z) => { const [s, u] = to(x, y); S.v += 0.3 + (q.v ? q.v(s, u, z) : 0); if (q.glow) S.glow = q.glow(s, u, z); } };
  }) };
}
/** `d` its colours, `c` the same as numbers (0 nothing, RIM the enemy's edge). */
export type Drawn = { w: number; h: number; ax: number; ay: number; d: Uint8Array; c: Uint8Array };
export const RIM = 255;
/** The shade it throws on level ground, for a page (in the game solid_place.gd throws it): one byte a dot, 1 in the shade. */
export function shade(P: Part[], yaw: number): { w: number; h: number; ax: number; ay: number; d: Uint8Array } {
  ready(); const { puts } = placed(P, yaw), top = mx(...puts.map((q) => q.box[5])), r = 3 + top * 1.2, w = Math.ceil(r * 64), h = Math.ceil(r * 40), d = new Uint8Array(w * h), ax = Math.round(w * 0.4), ay = Math.round(h * 0.55);
  A.withThings(puts, () => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = (i - ax + 0.5) / 32, Y = (j - ay + 0.5) / 16, x = MIDDLE + (X + Y) / 2, y = MIDDLE + (Y - X) / 2; if (!A.sees(x, y, 0.01, 0, 0, 1)) d[j * w + i] = 1; } });
  return { w, h, ax, ay, d };
}
/** IT DRAWN: every dot found, then a dark line where one part lies over another that is further off, then the enemy's edge. `sunk`: what is lower than this is under water or grass.
 *  `only`: which of its parts are put down (the others still hide what is behind them, and have the edge where it is theirs). */
export function beast(P: Part[], yaw: number, rim = true, sunk = 0.012, only?: (n: string) => boolean): Drawn {
  ready();
  const { puts } = placed(P, yaw); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const { box: b } of puts) { x0 = mn(x0, (b[0] - b[4]) * 32); x1 = mx(x1, (b[3] - b[1]) * 32); y0 = mn(y0, (b[0] + b[1]) * 16 - b[5] * A.ZPX); y1 = mx(y1, (b[3] + b[4]) * 16 - b[2] * A.ZPX); }
  x0 = Math.floor(x0) - 3; y0 = Math.floor(y0) - 3; const w = Math.ceil(x1) - x0 + 4, h = Math.ceil(y1) - y0 + 4, C = new Uint8Array(w * h), I = new Int32Array(w * h), Z = new Float32Array(w * h).fill(-9), d = new Uint8Array(w * h * 4); let ids: number[] = [];
  // (a block of dots whose line of sight comes near none of the parts that are put down is not looked at)
  const mine = only ? puts.filter((_, i) => only(P[i].n)) : puts, high = mx(...mine.map((q) => q.box[5])), G = 6, near = (sx: number, sy: number): boolean => { for (let z = high + 0.2; z > -0.2;) { const a = (sy + A.ZPX * z) / 16, b = sx / 32, x = (a + b) / 2, y = (a - b) / 2; let e = 9; for (const q of mine) { const B = q.box, o = mx(B[0] - x, x - B[3], B[1] - y, y - B[4], B[2] - z, z - B[5], 0); e = mn(e, o < 0.25 ? q.f(x, y, z) : o); } if (e < 0.24) return true; z -= mx(0.04, (e - 0.22) / 2.1); } return false; };
  A.withThings(puts, () => { ids = A.objsNow().slice(-puts.length).map((o) => o.id); for (let J = 0; J < h; J += G) for (let I0 = 0; I0 < w; I0 += G) if (near(x0 + I0 + G / 2, y0 + J + G / 2)) for (let j = J; j < mn(h, J + G); j++) for (let i = I0; i < mn(w, I0 + G); i++) { const o = A.look(x0 + i, y0 + j, false); if (!o.c || o.z < sunk) continue; const k = j * w + i; C[k] = o.c; I[k] = o.id; Z[k] = o.z; } });
  const at = (i: number, j: number): number => (i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i);
  // (no stray dots: one that stands alone in its part takes the colour most round it have; twice. Hands, toes, teeth and eyes are left as they are)
  const fine = new Set(P.flatMap((q, i) => (/foot|hand|net|fang|teeth|tusk|claw|eye|skull|horn/.test(q.n) ? [ids[i]] : [])));
  for (let t = 0; t < 2; t++) { const was = C.slice(); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    const k = j * w + i, c = was[k]; if (!c || fine.has(I[k])) continue;
    let same = 0; const n = new Map<number, number>();
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = k + b * w + a; if (!a && !b || I[q] !== I[k]) continue; if (was[q] === c) same += a && b ? 0.5 : 1; else if (ab(((was[q] - 1) % 9) - ((c - 1) % 9)) < 3 || t) n.set(was[q], (n.get(was[q]) ?? 0) + (a && b ? 0.7 : 1)); }
    if (same > 1) continue;
    let best = c, m = same + 0.9; for (const [q, v] of n) if (v > m) (m = v), (best = q);
    C[k] = best;
  } }
  const out = new Uint8Array(w * h), off = new Set(only ? P.flatMap((q, i) => (only(q.n) ? [] : [ids[i]])) : []);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i; if (!C[k] || off.has(I[k])) continue;
    let c = C[k];
    // (the one further off takes the line, in its own deepest tone)
    for (const q of [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)]) if (q >= 0 && C[q] && Z[q] - Z[k] > (I[q] !== I[k] ? 0.055 : 0.2)) { c = c - ((c - 1) % 9) + (((c - 1) % 9) > 5 ? 1 : 0); break; }
    const [r, g, b] = A.NIGHT[c]; d.set([r, g, b, 255], k * 4); out[k] = c;
  }
  if (rim) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (C[k]) continue; for (const q of [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)]) if (q >= 0 && C[q] && !off.has(I[q])) { const c = ENEMY_RIM; d.set([parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 235], k * 4); out[k] = RIM; break; } }
  return { w, h, ax: MIDDLE * 0 - x0, ay: MIDDLE * 32 - y0, d, c: out };
}
/** ALL OF IT LEANED, ROLLED, TIPPED as one: `roll` round the way it faces (its left side up), `pitch` its front up, about `o`; then moved by `by`. */
export function tipped(P: Part[], roll: number, pitch: number, o: V, by: V = [0, 0, 0]): Part[] {
  if (!roll && !pitch && !by[0] && !by[1] && !by[2]) return P;
  const cr = cos(roll), sr = sin(roll), cp = cos(pitch), sp = sin(pitch);
  // (there: roll, then pitch; and back again)
  const to = (v: V): V => { const [a, b, c] = sub(v, o), b1 = b * cr - c * sr, c1 = b * sr + c * cr; return [a * cp - c1 * sp + o[0] + by[0], b1 + o[1] + by[1], a * sp + c1 * cp + o[2] + by[2]]; };
  const from = (s: number, u: number, h: number): V => { const a = s - o[0] - by[0], b = u - o[1] - by[1], c = h - o[2] - by[2], a1 = a * cp + c * sp, c1 = -a * sp + c * cp; return [a1 + o[0], b * cr + c1 * sr + o[1], -b * sr + c1 * cr + o[2]]; };
  return P.map((q) => {
    const E: V[] = []; for (const a of [q.lo[0], q.hi[0]]) for (const b of [q.lo[1], q.hi[1]]) for (const c of [q.lo[2], q.hi[2]]) E.push(to([a, b, c]));
    const w = (f: F): F => (s, u, h) => { const v = from(s, u, h); return f(v[0], v[1], v[2]); };
    return { ...q, f: w(q.f), m: typeof q.m === 'number' ? q.m : w(q.m), v: q.v && w(q.v), glow: q.glow && w(q.glow), lo: [0, 1, 2].map((k) => mn(...E.map((e) => e[k]))) as V, hi: [0, 1, 2].map((k) => mx(...E.map((e) => e[k]))) as V };
  });
}
/** The middle joint of a limb of two bones, bent toward `to`. */
export function knee(a: V, b: V, la: number, lb: number, to: V): V { const d = sub(b, a), l = mn(len(d), (la + lb) * 0.999), n = norm(d), x = (la * la - lb * lb + l * l) / (2 * l), y = Math.sqrt(mx(0, la * la - x * x)), t0 = sub(to, [n[0] * dot(to, n), n[1] * dot(to, n), n[2] * dot(to, n)] as V), t = norm(t0); return add(add(a, n, x), t, y); }
/** A HAND closed round something that goes along `rod`: a palm, four fingers over it, a thumb against them; `k` how large. */
const fist = (n: string, c: V, rod: V, back: V, k: number, m: number): Part => { const Q = axes(c, rod, back); return { n, m, ...box([c], 0.2 * k), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); let e = melt(egg(x, y, z, [0, 0.03 * k, 0], [0.085 * k, 0.06 * k, 0.07 * k]), 9, 0.01); for (let i = 0; i < 4; i++) { const q = (-0.066 + i * 0.044) * k; e = melt(e, mn(capsule(x, y, z, [q, 0.05 * k, 0.05 * k], [q, -0.045 * k, 0.062 * k], 0.024 * k, 0.022 * k), capsule(x, y, z, [q, -0.045 * k, 0.062 * k], [q, -0.06 * k, -0.02 * k], 0.022 * k, 0.018 * k)), 0.008 * k); } return melt(e, capsule(x, y, z, [0.07 * k, 0.04 * k, -0.04 * k], [0.02 * k, -0.06 * k, -0.05 * k], 0.024 * k, 0.018 * k), 0.01 * k); } }; };
/** A FOOT with toes, on the ground: its heel, which way it points, how long, how many toes, claws. */
const foot = (n: string, heel: V, way: number, l: number, w: number, toes: number, m: number, claw: number): Part[] => {
  const c = cos(way), q = sin(way), at = (a: number, b: number, h: number): V => [heel[0] + a * c - b * q, heel[1] + a * q + b * c, heel[2] + h], F0 = Array.from({ length: toes }, (_, i) => { const t = toes > 1 ? i / (toes - 1) - 0.5 : 0; return { a: at(l * 0.5, t * w * 1.1, w * 0.34), b: at(l * (0.98 - 0.12 * ab(t) * 2), t * w * 2.0, w * 0.2), c: at(l * (1.2 - 0.12 * ab(t) * 2), t * w * 2.3, w * 0.06) }; });
  return [{ n, m, ...box([heel, at(l, 0, 0)], w * 2), f: (s, u, h) => { let e = melt(capsule(s, u, h, at(0, 0, w * 0.5), at(l * 0.55, 0, w * 0.42), w * 0.5, w * 0.58), 9, 0.01); for (const t of F0) e = melt(e, capsule(s, u, h, t.a, t.b, w * 0.32, w * 0.24), w * 0.2); return mx(e, -h); } },
    { n: n + 'c', m: claw, v: () => 0.6, ...box(F0.map((t) => t.c), w), f: (s, u, h) => { let e = 9; for (const t of F0) e = mn(e, capsule(s, u, h, t.b, t.c, w * 0.17, w * 0.04)); return e; } }];
};
/** Eyes: two, apart, each burns: pink at its rim, gold within. */
export const eyes = (L: V[], r: number): Part => ({ n: 'eye', m: EYE, glow: (s, u, h) => (mn(...L.map((c) => hy(s - c[0], u - c[1], h - c[2] - r * 0.25))) < r * 0.78 ? 7.4 : 2.2), ...box(L, r + 0.03), f: (s, u, h) => mn(...L.map((c) => hy(s - c[0], u - c[1], h - c[2]) - r)) });

// ------------------------------------------------------------------------------------------------------------------------------------------ THE THIEF
/** `seat`: how high the stone is that it sits on (0: it is on the ground); `look`: where its face goes; `by`: which hand has what it holds (else the higher). */
export type MonkeyPose = { hip: V; chest: V; head: V; look: V; hands: [V, V]; feet: [V, V]; tail: V[]; holds: 'skull' | 'coal' | 'fruit' | ''; jaw: number; elbow: [V, V]; seat: number; by?: 0 | 1 };
const up1 = (v: V, h: number): V => [v[0], v[1], v[2] + h];
/** ON ITS HAUNCHES ON SOMETHING HIGH, one long arm hanging, a skull on the other hand, about to be thrown; `turn`: which way it has turned its head (over 0: to its left). */
export function monkeySits(turn = 0.5, seat = 0.5): MonkeyPose {
  // (the arm toward us hangs, the other holds: which is which goes with the way it looks)
  const q = turn > 0 ? 1 : -1, o = (v: V): V => up1([v[0], v[1] * q, v[2]], seat), two = (near: V, far: V): [V, V] => (q > 0 ? [near, far] : [far, near]);
  return {
    hip: o([-0.16, 0, 0.17]), chest: o([0.0, 0.0, 0.5]), head: o([0.13, 0.04, 0.9]), look: [1, turn, 0.16], hands: two(o([0.06, 0.47, -0.36]), o([0.36, -0.56, 0.5])), elbow: two([-0.5, 0.9 * q, 0], [0.2, -0.9 * q, -0.9]),
    feet: [o([0.17, 0.2 * q, 0.02]), o([0.15, -0.2 * q, 0.02])].sort((a, b) => b[1] - a[1]) as [V, V],
    tail: [[-0.26, 0, 0.1], [-0.5, 0.02, -0.1], [-0.82, 0.03, -0.08], [-1.06, 0.02, 0.16], [-1.08, 0, 0.48], [-0.9, -0.02, 0.68], [-0.72, -0.02, 0.6], [-0.72, -0.01, 0.42]].map((v) => o(v as V)), holds: 'skull', jaw: 0.75, seat,
  };
}
export function monkey(p: MonkeyPose = monkeySits(), stone = true): Part[] {
  // (its head is told at the size of a real one and made so much larger: at a glance it is the face one knows it by)
  const K = 1.5, out: Part[] = [], L = norm(p.look), side = norm(cross([0, 0, 1], L)), top = cross(L, side), H = (a: number, b: number, c: number): V => add(add(add(p.head, L, a * K), side, b * K), top, c * K), Q = (s: number, u: number, h: number): V => { const d = sub([s, u, h], p.head); return [dot(d, L) / K, dot(d, side) / K, dot(d, top) / K]; };
  if (p.seat && stone) out.push({ n: 'seat', ...box([[0, 0, 0], [0, 0, p.seat]], 0.42), m: (s, u, h) => (noise(s * 3 + 5, u * 3 + h * 2, 71) + (h > p.seat - 0.1 ? 0.24 : 0) > 0.66 ? MOSS : ROCK), v: (s, u, h) => (fr((h + 0.05 * sin(s * 7 + u * 5)) / 0.27) < 0.12 ? -1.8 : 0.2) + (noise(s * 9, u * 9 + h * 9, 72) - 0.5) * 0.9, f: (s, u, h) => { const c = cos(0.2), n = sin(0.2), a = s * c - u * n, b = s * n + u * c, w = 0.05 * noise(a * 5, b * 5 + h * 5, 73) - 0.04 * sin(h * 11 + a * 3); return mx(hy(mx(0, ab(a) - 0.12), mx(0, ab(b) - 0.16)) - 0.17 + 0.08 * mx(0, h - p.seat + 0.12) / 0.12 - w, h - p.seat, -h) * 0.8; } });
  // (tail: long, thick at its root, a dark tuft at its end)
  out.push(flesh('tail', p.tail, p.tail.map((_, i) => 0.06 - 0.022 * (i / (p.tail.length - 1))), (s, u, h) => (along(p.tail, [s, u, h]) > 0.84 ? COAT : FUR), (s, u, h) => (along(p.tail, [s, u, h]) > 0.84 ? 0.5 : 0), 0.03));
  // (trunk: thin at the waist, a chest that has climbed; a paler belly)
  const mid = mix(p.hip, p.chest, 0.5);
  out.push({ ...flesh('trunk', [p.hip, mid, p.chest], [0.165, 0.118, 0.168], (s, u, h) => (s > mix(p.hip, p.chest, mn(1, mx(0, (h - p.hip[2]) / (p.chest[2] - p.hip[2] + 0.01))))[0] + 0.08 && ab(u - p.chest[1]) < 0.11 ? MANE : FUR), (_s, _u, h) => (h < p.hip[2] ? -0.8 : 0), 0.1) });
  out.push(flesh('neck', [p.chest, H(-0.05, 0, -0.06)], [0.11, 0.1], FUR, () => -1, 0.04));
  p.feet.forEach((f, i) => { const q = i ? -1 : 1, a: V = add(p.hip, [0.02, 0.1 * q, 0.0]), b: V = [f[0] - 0.02, f[1], f[2] + 0.06], k = knee(a, b, 0.33, 0.34, [0.7, 0.55 * q, 0.9]); out.push(flesh(`leg${i}`, [a, mix(a, k, 0.5), k, mix(k, b, 0.55), b], [0.11, 0.115, 0.075, 0.056, 0.046], FUR, undefined, 0.05), ...foot(`foot${i}`, [f[0] - 0.05, f[1], f[2]], 0.25 * q, 0.2, 0.075, 4, FACE, FACE).map((z) => ({ ...z, f: (s: number, u: number, h: number): number => z.f(s, u, h) }))); });
  // (arms longer than its legs: thin at the wrist, the hand hangs open or holds)
  p.hands.forEach((f, i) => {
    const q = i ? -1 : 1, a: V = add(p.chest, [0.04, 0.155 * q, 0.05]), k = knee(a, f, 0.47, 0.48, p.elbow[i]), w = mix(k, f, 0.9), holds = !!p.holds && (p.by === undefined ? f[2] > p.seat + 0.1 : i === p.by);
    out.push(flesh(`arm${i}`, [a, mix(a, k, 0.5), k, mix(k, w, 0.4), w], [0.092, 0.074, 0.056, 0.07, 0.042], FUR, undefined, 0.04));
    if (holds) void 0;
    else { const n = norm(sub(f, k)), x = norm(cross(n, [1, 0.2, 0.1])), y = cross(x, n), R = Array.from({ length: 4 }, (_, j) => { const t = (j - 1.5) * 0.042, e = add(add(f, n, 0.05), x, t); return [e, add(add(e, n, 0.09), x, t * 0.35), add(add(add(e, n, 0.15), x, t * 0.3), y, 0.035)] as V[]; }); out.push({ n: `hand${i}`, m: FACE, v: () => -0.7, ...box([f, add(f, n, 0.2)], 0.12), f: (s, u, h) => { let e = egg(s, u, h, add(f, n, 0.02), [0.06, 0.06, 0.075]); for (const r of R) e = melt(e, run(r, [0.026, 0.023, 0.015], 0.01)(s, u, h), 0.012); return melt(e, capsule(s, u, h, f, add(add(f, x, 0.085), n, 0.07), 0.026, 0.018), 0.01); } }); }
  });
  // THE SKULL IT HAS FOUND, on its open hand, its face to us: two holes for eyes, one for the nose, a row of teeth; the palm under it, the fingers up its sides
  if (p.holds) {
    const hold = p.by !== undefined ? p.hands[p.by] : p.hands[0][2] <= p.hands[1][2] ? p.hands[1] : p.hands[0], c = add(hold, [0, 0, 0.2]), q0 = Math.sign(p.look[1]) || 1, FW = norm([1, 0.9 * q0, 0.3]), SD = norm(cross([0, 0, 1], FW)), UP = cross(FW, SD), G = (a: number, b: number, z: number): V => add(add(add(c, FW, a), SD, b), UP, z), g3 = (s: number, u: number, h: number): V => { const d = sub([s, u, h], c); return [dot(d, FW), dot(d, SD), dot(d, UP)]; };
    const hole = (y: number, z: number): number => mn(hy((ab(y) - 0.066) / 0.047, (z + 0.005) / 0.05), hy(y / 0.02, (z + 0.075) / 0.03)), row = (y: number, z: number): boolean => ab(z + 0.143) < 0.026 && ab(y) < 0.085;
    if (p.holds !== 'skull') out.push(...lump(p.holds).map((q) => ({ ...q, f: (s: number, u: number, h: number) => q.f(s - c[0], u - c[1], h - c[2] + 0.03), m: typeof q.m === 'number' ? q.m : ((g) => (s: number, u: number, h: number) => g(s - c[0], u - c[1], h - c[2] + 0.03))(q.m), v: q.v && ((g) => (s: number, u: number, h: number) => g(s - c[0], u - c[1], h - c[2] + 0.03))(q.v), glow: q.glow && ((g) => (s: number, u: number, h: number) => g(s - c[0], u - c[1], h - c[2] + 0.03))(q.glow), lo: add(q.lo, c), hi: add(q.hi, c) })));
    else out.push({ n: 'skull', m: (s, u, h) => { const [x, y, z] = g3(s, u, h); return x > 0.03 && (hole(y, z) < 1 || (row(y, z) && fr(y / 0.05 + 0.5) < 0.3)) ? MAW : row(y, z) && x > 0.03 ? TOOTH : BONE; }, v: (s, u, h) => { const [x, y, z] = g3(s, u, h); return x > 0.03 && hole(y, z) < 1 ? -4 : row(y, z) && x > 0.03 ? (fr(y / 0.05 + 0.5) < 0.3 ? -2 : 1.6) : z < -0.09 ? 0.1 : 0.9; }, ...box([c], 0.27), f: (s, u, h) => {
      const [x, y, z] = g3(s, u, h); let e = melt(egg(x, y, z, [-0.02, 0, 0.03], [0.165, 0.148, 0.14]), egg(x, y, z, [0.055, 0, -0.105], [0.09, 0.098, 0.075]), 0.04);
      e = melt(e, capsule(x, ab(y), z, [0.1, 0.09, -0.04], [0.02, 0.135, -0.03], 0.03, 0.026), 0.02);
      return cut(e, mx(hy(ab(y) - 0.066, z + 0.005) - 0.046, 0.07 - x), 0.01);
    } });
    out.push({ n: 'hand0', m: FACE, v: () => 0.1, ...box([c, hold], 0.27), f: (s, u, h) => {
      let e = egg(s, u, h, add(hold, [0, 0, 0.02]), [0.1, 0.1, 0.06]);
      for (const [a, b, l] of [[0.075, 0.12, 0.0], [-0.02, 0.15, 0.02], [0.075, -0.12, 0.0], [-0.02, -0.15, 0.02]]) e = melt(e, run([add(hold, [0, 0, 0.02]), G(a, b * 0.95, -0.17), G(a - 0.03, b * 1.16, -0.085 + l), G(a - 0.05, b * 1.14, -0.02 + l)], [0.045, 0.032, 0.026, 0.016], 0.015)(s, u, h), 0.02);
      return e;
    } });
  }
  // THE MANE: long straight hair, swept back from brow and cheeks in a few large locks, each to a point, pale at its tip
  const LK: { P: V[]; r: number }[] = [
    { P: [H(-0.07, 0.01, 0.035), H(-0.2, 0.02, 0.045), H(-0.5, 0.06, 0.05)], r: 0.08 }, { P: [H(-0.08, 0.06, 0.05), H(-0.2, 0.145, 0.03), H(-0.42, 0.235, -0.15)], r: 0.066 }, { P: [H(-0.08, -0.06, 0.05), H(-0.2, -0.145, 0.03), H(-0.42, -0.235, -0.15)], r: 0.066 },
    { P: [H(-0.06, 0.08, -0.05), H(-0.16, 0.14, -0.17), H(-0.25, 0.16, -0.36)], r: 0.07 }, { P: [H(-0.06, -0.08, -0.05), H(-0.16, -0.14, -0.17), H(-0.25, -0.16, -0.36)], r: 0.07 }, { P: [H(-0.12, 0, -0.02), H(-0.24, 0, -0.12), H(-0.36, 0, -0.32)], r: 0.09 }];
  const LF = LK.map((q) => run(q.P, [q.r * K * 0.86, q.r * K, 0.006], 0.05)), lock = (s: number, u: number, h: number): [number, number] => { let e = 9, k = 0; const D = LF.map((f) => f(s, u, h)); D.forEach((d, i) => { if (d < e) (e = d), (k = i); }); return [mn(e, melt(melt(D[0], D[1], 0.09), D[2], 0.09)), k]; };
  out.push({ n: 'mane', m: MANE, ...box(LK.flatMap((q) => q.P), 0.16), v: (s, u, h) => { const [, k] = lock(s, u, h), P = LK[k].P, t = along(P, [s, u, h]), d = norm(sub(P[2], P[0])), x = norm(cross(d, [0.3, 0.2, 1])), y = cross(x, d), r = sub([s, u, h], mix(P[0], P[2], t)), a = dot(r, x) + 0.35 * dot(r, y); return -1.5 + 2.8 * t + (fr(a * 10.5 + k * 0.3 + 0.12) < 0.27 ? -1.7 : 0.2); }, f: (s, u, h) => lock(s, u, h)[0] * 0.9 });
  // THE HEAD: round, the fur short on it; round ears that stand out at its sides; the face a flat bright plate in it
  out.push({ n: 'skull0', m: FUR, v: () => 0.3, ...box([p.head], 0.34), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return melt(melt(hy(x + 0.02, y, z - 0.01) - 0.138, capsule(x, ab(y), z, [0.105, 0, 0.098], [0.075, 0.085, 0.088], 0.034, 0.032), 0.03), egg(x, y, z, [0.03, 0, -0.07], [0.1, 0.112, 0.09]), 0.05) * K; } });
  for (const q of [1, -1]) out.push({ n: `ear${q}`, m: (s, u, h) => { const [x, y, z] = Q(s, u, h); return hy((ab(y) - 0.192) / 0.036, (z - 0.035) / 0.046) < 1 && x > -0.02 ? HIDE : FUR; }, v: (s, u, h) => { const [x, y, z] = Q(s, u, h); return hy((ab(y) - 0.192) / 0.036, (z - 0.035) / 0.046) < 1 && x > -0.02 ? 1.2 : 0.6; }, ...box([H(-0.02, 0.19 * q, 0.03)], 0.16), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return cut(egg(x, y * q, z, [-0.015, 0.182, 0.035], [0.03, 0.07, 0.078]), hy(x - 0.03, (y * q - 0.192) * 1.1, z - 0.035) - 0.045, 0.01) * K; } });
  // (the plate: pale round the eyes and the lips; blue cheeks swollen in two ridges, the nose red between them from the brow to its end; small eyes close together over them, deep; a mouth as wide as the face)
  const socket = (y: number, z: number): number => hy((ab(y) - 0.05) / 0.042, (z - 0.048) / 0.034);
  out.push({ n: 'face', m: (s, u, h) => { const [, y, z] = Q(s, u, h); return socket(y, z) < 1 ? MAW : MANE; }, v: (s, u, h) => { const [, y, z] = Q(s, u, h); return socket(y, z) < 1 ? -3 : 1.0; }, ...box([p.head], 0.42), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return cut(melt(mx(egg(x, y, z, [0.06, 0, -0.015], [0.12, 0.122, 0.13]), x - 0.128), egg(x, y, z, [0.125, 0, -0.062], [0.085, 0.108, 0.05]), 0.03), hy(x - 0.14, ab(y) - 0.05, z - 0.048) - 0.026, 0.008) * K; } });
  out.push({ n: 'cheek', m: BLUE, v: (s, u, h) => { const [, y, z] = Q(s, u, h); return -1.1 + (fr((ab(y) + 0.25 * z) * 27) < 0.34 ? -1.6 : 0.4); }, ...box([p.head], 0.42), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return run([[0.122, 0.07, -0.002], [0.16, 0.074, -0.04], [0.172, 0.066, -0.07]], [0.022, 0.04, 0.03], 0.02)(x, ab(y), z) * K; } });
  out.push({ n: 'nose', m: RED, v: (s, u, h) => (Q(s, u, h)[2] > 0.03 ? -1.5 : -0.9), ...box([p.head], 0.46), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return melt(run([[0.12, 0, 0.055], [0.175, 0, 0.0], [0.222, 0, -0.045]], [0.012, 0.022, 0.03], 0.02)(x, y, z), capsule(x, ab(y), z, [0.215, 0.0, -0.05], [0.2, 0.034, -0.054], 0.024, 0.02), 0.015) * K; } });
  const jaw = p.jaw, drop = (x: number): number => mx(0, x + 0.02) * 0.62 * jaw;
  out.push({ n: 'jaw', m: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + drop(x); return w > -0.122 && hy((x - 0.09) / 0.1, y / 0.084) < 1 ? MAW : MANE; }, v: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + drop(x); return w > -0.122 && hy((x - 0.09) / 0.1, y / 0.084) < 1 ? 1.6 : 0.2; }, ...box([p.head], 0.5), f: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + drop(x); return melt(mx(egg(x, y, w, [0.075, 0, -0.11], [0.125, 0.104, 0.062]), w + 0.112), run([[0.12, 0, -0.15], [0.12, 0, -0.2], [0.07, 0, -0.27]], [0.04, 0.03, 0.004], 0.02)(x, y, w), 0.03) * K * 0.9; } });
  out.push({ n: 'throat', m: MAW, v: () => -1.5, ...box([p.head], 0.4), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return egg(x, y, z, [0.05, 0, -0.12], [0.1, 0.09, 0.05]) * K; } });
  out.push({ n: 'fang', m: TOOTH, v: () => 1.6, ...box([p.head], 0.5), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return capsule(x, ab(y), z, [0.172, 0.062, -0.088], [0.18, 0.066, -0.168], 0.02, 0.006) * K; } });
  // (small, close together, wider than high: burning gold, pink at the outer corner)
  out.push({ n: 'eye', m: EYE, glow: (s, u, h) => (ab(Q(s, u, h)[1]) < 0.058 ? 5.2 : 2.2), ...box([p.head], 0.4), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return mx(ab(ab(y) - 0.052) - 0.023, ab(z - 0.047 - 0.12 * (ab(y) - 0.05)) - 0.0155, ab(x - 0.13) - 0.022) * K; } });
  return out;
}

// ------------------------------------------------------------------------------------------------------------------------------------------ THE FINBACK
export type FinPose = { hip: V; chest: V; head: V; look: V; tail: V[]; feet: [V, V, V, V]; jaw: number; sail: number };
export const FIN_STANDS: FinPose = { hip: [-0.4, 0, 0.5], chest: [0.24, 0, 0.46], head: [0.76, -0.04, 0.5], look: [1, -0.18, -0.1], tail: [[-0.5, 0, 0.5], [-0.86, 0.03, 0.44], [-1.2, 0.0, 0.3], [-1.52, -0.1, 0.24], [-1.78, -0.24, 0.36]], feet: [[0.54, 0.42, 0], [0.26, -0.44, 0], [-0.26, 0.48, 0], [-0.62, -0.46, 0]], jaw: 0.7, sail: 1 };
export function finback(p: FinPose = FIN_STANDS): Part[] {
  const K = 1.24, out: Part[] = [], L = norm(p.look), side = norm(cross([0, 0, 1], L)), top = cross(L, side), H = (a: number, b: number, c: number): V => add(add(add(p.head, L, a * K), side, b * K), top, c * K), Q = (s: number, u: number, h: number): V => { const d = sub([s, u, h], p.head); return [dot(d, L) / K, dot(d, side) / K, dot(d, top) / K]; };
  // (hide: dark over the back, a pale flank below a wavy line, three bars down it)
  const mid: V = mix(p.hip, p.chest, 0.5), hide = (P: V[]) => (s: number, u: number, h: number): number => { let e = 9, z = 0; for (let i = 0; i + 1 < P.length; i++) { const d = sub(P[i + 1], P[i]), k = mn(1, mx(0, dot(sub([s, u, h], P[i]), d) / dot(d, d))), c = add(P[i], d, k), f = len(sub([s, u, h], c)); if (f < e) (e = f), (z = h - c[2]); } return z < -0.045 + 0.02 * sin(s * 13) ? BELLY : SCALE; };
  const bars = (s: number, _u: number, _h: number): number => (fr(s * 2.7 + 0.1) < 0.3 ? -1.2 : 0.2);
  const T0 = [p.hip, ...p.tail];
  out.push(flesh('tail', T0, T0.map((_, i) => 0.16 * Math.pow(1 - i / T0.length, 1.15) + 0.018), hide(T0), bars, 0.05));
  out.push(flesh('trunk', [p.hip, mid, p.chest], [0.17, 0.19, 0.175], hide([p.hip, mid, p.chest]), bars, 0.1));
  const nk = add(p.head, L, -0.1);
  out.push(flesh('neck', [p.chest, mix(p.chest, nk, 0.55), nk], [0.165, 0.125, 0.11], hide([p.chest, nk]), bars, 0.07));
  // (legs: long, bent high beside the body, thin shins, three long toes)
  p.feet.forEach((f, i) => { const q = i & 1 ? -1 : 1, fore = i < 2, a: V = fore ? add(p.chest, [0.02, 0.13 * q, -0.02]) : add(p.hip, [0.0, 0.13 * q, -0.02]), b: V = [f[0] - 0.03, f[1], f[2] + 0.06], la = fore ? 0.3 : 0.4, lb = fore ? 0.36 : 0.44, k = knee(a, b, la, lb, [fore ? -0.55 : 0.75, 0.9 * q, 1.0]); out.push(flesh(`leg${i}`, [a, mix(a, k, 0.55), k, mix(k, b, 0.5), b], fore ? [0.085, 0.078, 0.054, 0.046, 0.034] : [0.15, 0.135, 0.072, 0.06, 0.04], SCALE, (s, u, h) => (fr(len(sub([s, u, h], a)) * 5.5) < 0.28 ? -1.0 : 0.2), 0.04), ...foot(`foot${i}`, [f[0] - 0.05, f[1], f[2]], (fore ? 0.3 : 0.15) * q, 0.24, 0.05, 3, SCALE, TOOTH)); });
  // THE SAIL: one tall fin along its back, torn a little, five spines in it that stand out of its edge
  const b0 = mix(p.hip, p.chest, -0.18), b1 = mix(p.hip, p.chest, 1.12), along1 = sub(b1, b0), l = len(along1), ax = norm(along1), up: V = norm(sub([0, 0, 1], [ax[0] * ax[2], ax[1] * ax[2], ax[2] * ax[2]])), hi = 1.3 * p.sail;
  const O = axes(b0, ax, up);
  // (in its own way: a along the back 0 to 1, z up; its front edge leans back, its tip hooks over, its rear edge is hollow)
  const ray = (i: number): [V, V, V] => { const t = i / 5, a = l * (0.98 - 0.86 * t), z = hi * [0.42, 0.72, 0.94, 1.0, 0.7, 0.34][i], q = -0.12 - 0.34 * t * 0.9 - 0.1 * t; return [[a, 0.1, 0], [a + q * 0.42, z * 0.55, 0], [a + q, z, 0]]; };
  const R = Array.from({ length: 6 }, (_, i) => ray(i)), edgeAt = (x: number, y: number): number => {
    // (below 0 inside the skin between two spines, hollow along its edge)
    let e = 9;
    for (let i = 0; i < 5; i++) { const [a0, a1, a2] = R[i], [c0, c1, c2] = R[i + 1], P0 = [a0, a1, a2, [(a2[0] + c2[0]) / 2 * 0.86 + (a1[0] + c1[0]) / 2 * 0.14, (a2[1] + c2[1]) / 2 * 0.86 + (a1[1] + c1[1]) / 2 * 0.14, 0] as V, c2, c1, c0]; let inside = false, d = 9; for (let j = 0, k = P0.length - 1; j < P0.length; k = j++) { const [xa, ya] = P0[j], [xb, yb] = P0[k]; if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside; const t = mn(1, mx(0, ((x - xa) * (xb - xa) + (y - ya) * (yb - ya)) / ((xb - xa) ** 2 + (yb - ya) ** 2 + 1e-9))); d = mn(d, hy(x - xa - (xb - xa) * t, y - ya - (yb - ya) * t)); } e = mn(e, inside ? -d : d); }
    return e;
  };
  const lo = b0, hiP = add(add(b0, up, hi + 0.1), ax, -0.3), B = box([lo, b1, hiP, add(b1, up, 0.7)], 0.12);
  out.push({ n: 'sail', m: SAIL, ...B, v: (s, u, h) => { const [x, y] = O(s, u, h), t = y / hi; return -1.7 + 3.5 * t + (fr(t * 3.3 + x * 0.5) < 0.24 ? -1.7 : 0) + (edgeAt(x, y) > -0.04 ? 1.2 : 0); }, f: (s, u, h) => { const [x, y, z] = O(s, u, h); return hy(mx(0, edgeAt(x, y)), mx(0, ab(z) - 0.012)) - 0.012; } });
  out.push({ n: 'spine', m: BELLY, ...B, v: () => 0.4, f: (s, u, h) => { const [x, y, z] = O(s, u, h); let e = 9; for (const [a, b, c] of R) { const d = norm(sub(c, b)); e = mn(e, capsule(x, y, z, a, b, 0.034, 0.027), capsule(x, y, z, b, add(c, d, 0.07), 0.027, 0.01)); } return e; } });
  // THE HEAD: long and narrow, a ridge over the eye, a jaw that hangs open, teeth
  const jd = 0.34 * p.jaw;
  out.push({ n: 'skull', m: (s, u, h) => { const [x, y, z] = Q(s, u, h); return z < -0.035 ? BELLY : hy((x - 0.33) / 0.03, (ab(y) - 0.035) / 0.014, (z - 0.02) / 0.016) < 1 ? MAW : SCALE; }, v: (s, u, h) => { const [x, y, z] = Q(s, u, h); return (ab(y) < 0.028 && z > 0 ? 0.8 : 0) + (z < -0.035 ? 0.4 : 0) + (hy(x - 0.05, ab(y) - 0.1, z - 0.044) < 0.066 ? -3.6 : 0); }, ...box([p.head, H(0.36, 0, 0)], 0.2), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); let e = melt(egg(x, y, z, [-0.02, 0, 0.01], [0.16, 0.115, 0.1]), capsule(x, y, z, [0.08, 0, 0.0], [0.35, 0, -0.012], 0.082, 0.046), 0.06); e = melt(e, capsule(x, ab(y), z, [-0.06, 0.088, 0.082], [0.13, 0.066, 0.074], 0.032, 0.022), 0.02); return mx(cut(e, hy(x - 0.05, ab(y) - 0.104, z - 0.042) - 0.036, 0.01), -(z + 0.052)) * K; } });
  out.push({ n: 'jaw', m: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + 0.055 + x * jd; return w > -0.018 && ab(y) < 0.05 ? MAW : BELLY; }, ...box([p.head, H(0.36, 0, -0.1)], 0.2), f: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + 0.062 + mx(0, x + 0.04) * jd; return mx(melt(capsule(x, y, w, [-0.08, 0, -0.01], [0.32, 0, 0], 0.085, 0.045), 9, 0.01), w - 0.004) * 0.9 * K; } });
  out.push({ n: 'teeth', m: TOOTH, v: () => 1.3, ...box([p.head, H(0.36, 0, -0.1)], 0.2), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); let e = 9; for (let i = 0; i < 4; i++) { const a = 0.13 + i * 0.062, b = 0.062 - 0.006 * i; e = mn(e, capsule(x, ab(y), z, [a, b, -0.045], [a + 0.006, b, -0.115], 0.019, 0.004)); const w = z + 0.055 + (a + 0.03) * jd; if (i < 3) e = mn(e, capsule(x, ab(y), w, [a + 0.03, b - 0.004, 0], [a + 0.03, b - 0.004, 0.045], 0.014, 0.004)); } return e * K; } });
  out.push(eyes([H(0.05, 0.094, 0.044), H(0.05, -0.094, 0.044)], 0.041));
  return out;
}

// ------------------------------------------------------------------------------------------------------------------------------------------ THE TROLL HUNTER
export type HunterPose = { hip: V; chest: V; head: V; look: V; hands: [V, V]; feet: [V, V]; elbow: [V, V]; spear: [V, V]; net: 'held' | 'gone' | 'whirl'; lean: number; whirl?: number };
export const HUNTER_STANDS: HunterPose = { hip: [-0.14, 0, 1.0], chest: [0.0, 0.0, 1.6], head: [0.45, 0.02, 1.87], look: [1, 0.06, -0.14], hands: [[0.04, 0.6, 0.8], [0.16, -0.7, 1.28]], elbow: [[-1, 0.5, -0.1], [-0.8, -0.7, -0.4]], feet: [[0.2, 0.22, 0], [-0.24, -0.24, 0]], spear: [[0.1, -0.74, 0.03], [0.24, -0.66, 2.7]], net: 'held', lean: 0 };
export function hunter(p: HunterPose = HUNTER_STANDS): Part[] {
  const K = 1.3, out: Part[] = [], L = norm(p.look), side = norm(cross([0, 0, 1], L)), top = cross(L, side), H = (a: number, b: number, c: number): V => add(add(add(p.head, L, a * K), side, b * K), top, c * K), Q = (s: number, u: number, h: number): V => { const d = sub([s, u, h], p.head); return [dot(d, L) / K, dot(d, side) / K, dot(d, top) / K]; };
  // (legs: long, thin, always a little bent; great bare feet)
  p.feet.forEach((f, i) => { const q = i ? -1 : 1, a: V = add(p.hip, [0, 0.12 * q, -0.02]), b: V = [f[0] - 0.02, f[1], f[2] + 0.12], k = knee(a, b, 0.52, 0.52, [1, 0.25 * q, 0.1]); out.push(flesh(`leg${i}`, [a, mix(a, k, 0.5), k, mix(k, b, 0.35), b], [0.125, 0.115, 0.08, 0.088, 0.052], SKIN_, undefined, 0.05), ...foot(`foot${i}`, [f[0] - 0.09, f[1], f[2]], 0.18 * q, 0.34, 0.115, 3, SKIN_, HORN));
    // (breeches of old hide to below the knee, a cord round them, their ends in rags)
    const e = mix(k, b, 0.3), rag = (s: number, u: number): number => 0.07 * ab(fr(Math.atan2(u - e[1], s - e[0]) * 1.3) - 0.5) * 2;
    out.push({ n: `breech${i}`, m: (s, u, h) => (ab(h - e[2] - 0.12) < 0.022 ? ROPE : COAT), v: (s, u, h) => (hy(s - k[0] - 0.08, u - k[1], h - k[2]) < 0.09 ? 1.6 : fr(Math.atan2(u - k[1], s - k[0]) * 1.6 + h * 0.8) < 0.24 ? -0.6 : 0.7), ...box([a, k, e], 0.24), f: (s, u, h) => mx(run([a, mix(a, k, 0.5), k, e], [0.16, 0.15, 0.115, 0.122], 0.06)(s, u, h), e[2] + rag(s, u) - h) }); });
  // (the back: one long bow from the hips over the hump to the neck)
  const hump = add(p.chest, [-0.1, 0, 0.13]), nk = add(p.head, L, -0.2);
  out.push(flesh('trunk', [p.hip, mix(p.hip, p.chest, 0.5), p.chest], [0.17, 0.165, 0.23], SKIN_, undefined, 0.12), flesh('neck', [add(p.chest, [0.06, 0, 0.1]), mix(add(p.chest, [0.06, 0, 0.1]), nk, 0.5), nk], [0.14, 0.105, 0.09], SKIN_, (_s, _u, h) => (fr(h * 9) < 0.2 ? -0.8 : 0), 0.06));
  // THE COAT: hides sewn together, hair inward, wet and dark, thrown over the hump and tied at the throat; three patches on it, each with its stitches; a collar of rough hair; it hangs in broad
  // folds, its hem torn; behind, down to the knee
  const fold = (s: number, u: number): number => sin(Math.atan2(u, s + 0.1) * 7 + 0.6), hemAt = (s: number, u: number): number => { const a = Math.atan2(u, s + 0.1), front = mx(0, cos(a)); return p.chest[2] - 0.92 + 0.62 * front + 0.1 * ab(fr(a * 1.9 + 0.2) - 0.5) * 2 + 0.07 * sin(a * 9); };
  const C0 = add(p.chest, [-0.04, 0, 0.0]), bone = (s: number, u: number, h: number): number => { let e = 9; for (let i = 0; i < 5; i++) { const c = add(hump, [0.18 - i * 0.12, 0.01, 0.2 - 0.022 * (i - 1.2) ** 2 * 1.6 - (i > 3 ? 0.07 : 0)]); e = mn(e, egg(s, u, h, c as V, [0.05, 0.055, 0.045])); } return e; };
  // (which patch a place is of: its edge near 0; a patch: middle, across the back and down it, how large)
  const PATCH: [number, number, number, number, number][] = [[-0.2, 0.22, -0.02, 0.24, 0.2], [-0.3, -0.16, -0.42, 0.2, 0.24], [-0.02, -0.3, 0.02, 0.2, 0.18]];
  const patch = (s: number, u: number, h: number): number => { let e = 9; for (const [a, b, c, q, r] of PATCH) { const x = (u - p.chest[1] - b + 0.25 * (s - p.chest[0] - a)) / q, y = (h - p.chest[2] - c) / r; if (s > p.chest[0] + 0.22) continue; e = mn(e, mx(ab(x + 0.18 * y), ab(y - 0.14 * x)) - 1); } return e; };
  out.push({ n: 'coat', m: (s, u, h) => (h < hemAt(s, u) + 0.055 || patch(s, u, h) < 0 ? HIDE : COAT), ...box([p.chest, add(p.chest, [-0.2, 0, -0.95])], 0.62), v: (s, u, h) => {
    const q = patch(s, u, h), a = Math.atan2(u - p.chest[1], h - p.chest[2] - 0.4);
    if (ab(q) < 0.09) return q > 0 && fr((u + h) * 9) < 0.4 ? 2.4 : -1.5; // (its seam: a dark line, stitches across)
    return (q < 0 ? -0.9 : 0) + (fold(s, u) > 0.45 ? 0.9 : fold(s, u) < -0.5 ? -1.2 : 0) * mn(1, mx(0, (p.chest[2] + 0.1 - h) * 2.4)) + (h > p.chest[2] && fr(a * 2.3 + s * 1.2) < 0.22 ? -1.1 : 0);
  }, f: (s, u, h) => {
    const z = p.chest[2] + 0.2 - h, d = mx(0, z), c = mix(C0, add(p.hip, [-0.1, 0, 0]), mn(1, d / 0.8)), rs = 0.3 + 0.045 * d + 0.03 * fold(s, u) * mn(1, d * 1.4), ru = 0.36 + 0.02 * d + 0.03 * fold(s, u) * mn(1, d * 1.4);
    let e = z > 0.16 ? (hy((s - c[0]) / rs, (u - c[1]) / ru) - 1) * mn(rs, ru) : egg(s, u, h, add(C0, [-0.04, 0, 0.03]), [0.33, 0.385, 0.25]);
    e = melt(melt(e, egg(s, u, h, hump, [0.28, 0.27, 0.17]), 0.12), bone(s, u, h), 0.05) + 0.012 * sin(Math.atan2(u, h - p.chest[2] - 0.4) * 9 + s * 6);
    // (open down the front)
    const gap = mx(0.13 - s + c[0], ab(u - c[1]) - 0.05 - 0.14 * mn(1, d * 1.2), 0.1 - z);
    return mx(ab(e + 0.02) - 0.034, hemAt(s, u) - h, -gap) * 0.8;
  } });
  { const c0 = add(p.chest, [0.12, 0, 0.17]), Z = axes(c0, norm([0.8, 0, 0.55]), [0, 1, 0]); out.push({ n: 'collar', m: HIDE, ...box([c0], 0.42), v: (s, u, h) => { const [, y, z] = Z(s, u, h); return fr(Math.atan2(z, y) * 1.9) < 0.36 ? -1.5 : 0.6; }, f: (s, u, h) => { const [x, y, z] = Z(s, u, h), a = Math.atan2(z, y); return (hy(hy(y, z * 1.05) - 0.225, x * 0.95) - 0.075 - 0.035 * ab(fr(a * 1.9) - 0.5) * 2 + 0.05 * mx(0, x)) * 0.8; } }); }
  out.push({ n: 'knot', m: ROPE, v: () => 0.5, ...box([add(p.chest, [0.28, 0, 0.12])], 0.16), f: (s, u, h) => { const c = add(p.chest, [0.27, 0, 0.1]); return mn(egg(s, u, h, c, [0.055, 0.075, 0.055]), capsule(s, u, h, c, add(c, [0.02, 0.05, -0.2]), 0.022, 0.016), capsule(s, u, h, c, add(c, [0.02, -0.04, -0.16]), 0.022, 0.016)); } });
  // (arms, bare, to the knees)
  p.hands.forEach((f, i) => { const q = i ? -1 : 1, a: V = add(p.chest, [0.05, 0.29 * q, 0.03]), k = knee(a, f, 0.53, 0.53, p.elbow[i]), w = mix(k, f, 0.9); out.push(flesh(`arm${i}`, [a, mix(a, k, 0.5), k, mix(k, w, 0.35), w], [0.11, 0.09, 0.068, 0.076, 0.046], SKIN_, undefined, 0.04), { n: `cuff${i}`, m: HIDE, v: (s, u, h) => (fr(len(sub([s, u, h], f)) * 13) < 0.3 ? -1.1 : 0.4), ...box([mix(k, f, 0.6), mix(k, f, 0.84)], 0.12), f: run([mix(k, f, 0.58), mix(k, f, 0.84)], [0.088, 0.066]) }); });
  // THE SPEAR: a sapling scraped white, its iron one long hook with a point beyond it
  const [b0, b1] = p.spear, sd = norm(sub(b1, b0)), fw: V = norm(sub([1, 0, 0], [sd[0] * sd[0], sd[1] * sd[0], sd[2] * sd[0]])), at = (a: number, b: number): V => add(add(b1, sd, a), fw, b);
  out.push(fist('hand1', p.hands[1], sd, [-1, -0.4, 0], 1.35, SKIN_));
  out.push({ ...flesh('shaft', [b0, mix(b0, b1, 0.5), b1], [0.03, 0.036, 0.032], (s, u, h) => (len(sub([s, u, h], b1)) < 0.2 ? HIDE : WOOD), (s, u, h) => (len(sub([s, u, h], b1)) < 0.2 ? (fr(h * 16) < 0.4 ? -1 : 0.5) : 1.5 + (fr(h * 3.1) < 0.1 ? -1.4 : 0)), 0.01) });
  out.push({ n: 'iron', m: IRON, v: (s, u, h) => (dot(sub([s, u, h], b1), fw) > 0.13 ? 1.0 : 0), ...box([at(0.5, 0), at(-0.2, 0.3)], 0.12), f: (s, u, h) => mn(run([b1, at(0.2, 0.01), at(0.5, 0.05)], [0.05, 0.044, 0.006], 0.02)(s, u, h), run([at(0.08, 0.02), at(0.16, 0.16), at(0.07, 0.29), at(-0.1, 0.27), at(-0.17, 0.2)], [0.04, 0.042, 0.038, 0.028, 0.006], 0.02)(s, u, h)) });
  // THE NET, gathered over his arm: ropes thick as a thumb, knotted, stones tied into its hem, swinging at his knee
  if (p.net === 'held') {
    // (a throwing net, held by its middle: it hangs as a bell does, dark inside, its ropes crossing over that)
    const N = 7, c = p.hands[0], G = Array.from({ length: N }, (_, i) => { const a = (i / N) * 6.2832 + 0.3, d: V = [cos(a), sin(a), 0]; return { a: add(add(c, d, 0.035), [0, 0, -0.03]), m: add(add(c, d, 0.135), [0.01, 0, -0.3]), b: add(add(c, d, 0.285 + 0.02 * h2(i, 5)), [0.02, 0, -0.6]) }; }), unused = 0; void unused;
    out.push(fist('hand0', c, [0.2, 1, 0], [-1, 0.2, 0.2], 1.35, SKIN_));
    // (its meshes are drawn on the bell: two ways round, dark between them; a thick rope is its hem)
    const mesh = (s: number, u: number, h: number): boolean => { const z = (c[2] - h) / 0.6, a = (Math.atan2(u - c[1], s - c[0] - 0.01) / 6.2832) * 7, k = 2.7 * Math.pow(mx(0, z), 0.72), w = 0.13 + 0.1 * mx(0, 0.45 - z); return z > 0.92 || z < 0.12 || ab(fr(a + k) - 0.5) < w || ab(fr(a - k) - 0.5) < w; };
    out.push({ n: 'net', m: (s, u, h) => (mesh(s, u, h) ? ROPE : COAT), v: (s, u, h) => (mesh(s, u, h) ? 0.9 : -2.4), ...box(G.flatMap((q) => [q.a, q.m, q.b]), 0.12), f: (s, u, h) => { const z = (c[2] - h) / 0.6, r = 0.035 + 0.27 * Math.pow(mn(1, mx(0, z)), 1.25) + 0.012 * sin(Math.atan2(u - c[1], s - c[0]) * 7); return mx(hy(s - c[0] - 0.01, u - c[1]) - r, (z - 1) * 0.6, -z * 0.6) * 0.75; } });
    out.push({ n: 'stones', m: ROCK, v: (s, u) => (fr((s + u) * 9) < 0.2 ? -1 : 0.6), ...box(G.map((q) => q.b), 0.12), f: (s, u, h) => { let e = 9; G.forEach((q, i) => { if (i % 2 === 0) e = mn(e, egg(s, u, h, add(q.b, [0, 0, -0.05]), [0.07, 0.066, 0.08])); }); return e; } });
  }
  if (p.net !== 'held') out.push(fist('hand0', p.hands[0], [0.3, 0.6, 0.8], [-1, 0.2, 0.2], 1.35, SKIN_));
  // (WHIRLED OVER HIS HEAD on its short line: a heavy bundle of meshes that goes round flat, its hem's stones dragged after it)
  if (p.net === 'whirl') {
    const c = add(p.hands[0], [0, 0, 0.22]), a = p.whirl ?? 0, R = 0.66, at = (b: number, r: number, z: number): V => add(c, [cos(b) * r, sin(b) * r, z]), way: V = [-sin(a), cos(a), 0], M = at(a, R, 0.06), Z = axes(M, way, [0, 0, 1]);
    out.push({ ...flesh('cord', [p.hands[0], at(a, R * 0.45, 0.04), M], [0.022, 0.024, 0.04], ROPE, () => 0.8, 0.01) });
    out.push({ n: 'net', ...box([M, at(a - 0.75, R, 0.02), at(a + 0.3, R, 0.05)], 0.34), m: (s, u, h) => { const [x, y, z] = Z(s, u, h), t = Math.atan2(z, y) / 6.2832; return ab(fr(x * 4.2 + t * 4) - 0.5) < 0.2 || ab(fr(x * 4.2 - t * 4) - 0.5) < 0.2 ? ROPE : COAT; }, v: (s, u, h) => { const [x, y, z] = Z(s, u, h), t = Math.atan2(z, y) / 6.2832; return ab(fr(x * 4.2 + t * 4) - 0.5) < 0.2 || ab(fr(x * 4.2 - t * 4) - 0.5) < 0.2 ? 1.2 : -2; }, f: (s, u, h) => { const [x, y, z] = Z(s, u, h); return melt(egg(x, y, z, [0, 0, 0], [0.24, 0.13, 0.15]), egg(x, y, z, [-0.24, 0.05, -0.02], [0.2, 0.17, 0.12]), 0.08) + 0.012 * sin(x * 24); } });
    out.push({ n: 'stones', m: ROCK, v: (s, u) => (fr((s + u) * 9) < 0.2 ? -1 : 0.6), ...box([at(a - 0.6, R, 0), at(a - 0.95, R, 0)], 0.3), f: (s, u, h) => { let e = 9; for (let i = 0; i < 4; i++) e = mn(e, egg(s, u, h, at(a - 0.62 - 0.13 * i, R + 0.09 * (i % 2 ? 1 : -1), 0.05 * ((i % 3) - 1)), [0.07, 0.066, 0.075])); return e; } });
  }
  // (at his belt behind: a snare of iron jaws)
  { const c = add(p.hip, [-0.33, 0.02, -0.02]), Z = axes(c, [0, 1, 0], [0.1, 0, 1]); out.push({ n: 'snare', m: IRON, v: (s, u, h) => { const [x, y] = Z(s, u, h); return fr(Math.atan2(y, x) * 2.4) < 0.3 ? 1.2 : -0.2; }, ...box([c], 0.3), f: (s, u, h) => { const [x, y, z] = Z(s, u, h), a = Math.atan2(y, x), r = 0.17 - 0.035 * ab(fr(a * 2.4) - 0.5) * 2; return hy(hy(x, y) - r, z) - 0.026; } }); }
  // THE HEAD: long and low, a nose like a root that hangs over the lip, an underjaw with two thin tusks, narrow eyes, ears laid back, long as his hand
  out.push({ n: 'head', m: (s, u, h) => { const [x, y, z] = Q(s, u, h); return ab(z + 0.098 - 0.03 * x) < 0.014 && x > 0.06 && x < 0.24 ? MAW : hy(x - 0.345, y, (z + 0.06) * 0.6) < 0.066 ? BELLY : SKIN_; }, v: (s, u, h) => { const [x, y, z] = Q(s, u, h); return (ab(y) < 0.03 && x > 0.12 && z > 0.0 ? 1.0 : 0) + (hy(x - 0.345, y, (z + 0.06) * 0.6) < 0.066 ? -1.0 : 0) + (z > 0.06 && x > 0.06 && z < 0.1 ? 0.7 : 0) + (hy((x - 0.12) / 0.09, (ab(y) - 0.075) / 0.06, (z - 0.02) / 0.05) < 1 ? -3.4 : 0) + (ab(y) > 0.06 && z < -0.02 && z > -0.08 && x > 0.05 ? 0.5 : 0); }, ...box([p.head, H(0.4, 0, -0.1)], 0.32), f: (s, u, h) => {
    const [x, y, z] = Q(s, u, h);
    let e = melt(egg(x, y, z, [-0.04, 0, 0.03], [0.19, 0.13, 0.14]), egg(x, y, z, [0.07, 0, -0.06], [0.125, 0.115, 0.1]), 0.08);
    e = melt(e, capsule(x, ab(y), z, [0.15, 0.0, 0.075], [0.07, 0.12, 0.07], 0.034, 0.03), 0.03);
    e = melt(e, melt(run([[0.13, 0, 0.05], [0.24, 0, 0.055], [0.33, 0, -0.005], [0.345, 0, -0.1]], [0.034, 0.042, 0.054, 0.034], 0.03)(x, y, z), hy(x - 0.29, ab(y) - 0.045, z + 0.045) - 0.034, 0.02), 0.02);
    e = melt(e, capsule(x, y, z, [0.02, 0, -0.135], [0.165, 0, -0.15], 0.088, 0.072), 0.035);
    return cut(e, hy(x - 0.145, ab(y) - 0.068, z - 0.026) - 0.042, 0.01) * K;
  } });
  out.push({ n: 'tusk', m: TOOTH, v: () => 1.2, ...box([p.head, H(0.3, 0, 0)], 0.25), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return run([[0.17, 0.075, -0.14], [0.215, 0.1, -0.08], [0.215, 0.106, -0.015]], [0.027, 0.023, 0.006], 0.01)(x, ab(y), z) * K; } });
  out.push(eyes([H(0.148, 0.07, 0.022), H(0.148, -0.07, 0.022)], 0.037));
  for (const q of [-1, 1]) { const a = H(-0.04, 0.11 * q, 0.03), b = H(-0.2, 0.22 * q, 0.06), c = H(-0.42, 0.27 * q, -0.02); out.push({ n: `ear${q}`, m: SKIN_, v: (s, u, h) => (along([a, b, c], [s, u, h]) > 0.3 && along([a, b, c], [s, u, h]) < 0.75 && dot(sub([s, u, h], b), side) * q > 0.0 ? -0.9 : 0.3), ...box([a, b, c], 0.12), f: run([a, b, c], [0.058, 0.078, 0.01], 0.03) }); }
  // (a few long hairs, tied up behind with a finger bone)
  { const a = H(-0.14, 0, 0.12), b = H(-0.3, 0.0, 0.2), c = H(-0.46, 0.03, 0.02), d = H(-0.5, 0.05, -0.2); out.push(flesh('hair', [a, b, c, d], [0.05, 0.042, 0.048, 0.01], MOSS, (s, u, h) => (fr(along([a, b, c, d], [s, u, h]) * 6 + u * 9) < 0.3 ? -1.2 : 0), 0.03), { n: 'pin', m: BONE, v: () => 0.9, ...box([b], 0.18), f: (s, u, h) => capsule(s, u, h, add(b, side, -0.12), add(b, side, 0.12), 0.02, 0.02) }); }
  return out;
}

// ------------------------------------------------------------------------------------------------------------------------------------------ THE OLD TURTLE
export type TurtlePose = { body: V; neck: V[]; look: V; feet: [V, V, V, V]; jaw: number; tail: V[]; eyes?: number; broken?: boolean; plain?: boolean };
/** (what is one stone with her shell: painted once a side, the rest of her moves under it: troll_way_clips.ts) */
export const TOP = /^(shell|kerb|under|weed|ruin|ruins|tree|creeper|leaves|chest|lid|gold)$/;
export const TURTLE_STANDS: TurtlePose = { body: [0, 0, 0.98], neck: [[1.12, 0.0, 0.92], [1.52, 0.05, 0.98], [1.86, 0.1, 1.18]], look: [1, 0.1, -0.12], feet: [[1.0, 1.02, 0], [0.8, -1.04, 0], [-1.0, 1.0, 0], [-1.12, -0.98, 0]], jaw: 0.35, tail: [[-1.45, 0, 0.72], [-1.82, 0.05, 0.5], [-2.12, 0.16, 0.24]] };
/** The tree on its back, as old as she is, and it has stood in the wind: from her shell's middle, [forward, to the left, up]. Its trunk; each branch, from where on the trunk to its cushion;
 *  the cushions of leaves, flat, one over another, none as wide as the next: [middle, how large]. */
const TRUNK: V[] = [[-0.66, 0.06, 0.66], [-0.5, 0.06, 1.08], [-0.16, 0.03, 1.46], [0.1, 0.0, 1.9], [0.12, 0.0, 2.34], [0.22, 0, 2.6]];
const CROWNS: [V, V][] = [[[0.22, 0.0, 2.72], [1.0, 0.56, 0.17]], [[0.96, 0.16, 1.86], [0.56, 0.42, 0.13]], [[-0.98, 0.34, 2.02], [0.52, 0.38, 0.13]]];
const BRANCHES: V[][] = [[[-0.2, 0.03, 1.42], [0.3, 0.1, 1.62], [0.88, 0.16, 1.8]], [[-0.02, 0.0, 1.7], [-0.44, 0.16, 1.82], [-0.94, 0.32, 1.96]], [[0.12, 0, 2.3], [-0.2, -0.2, 2.56]], [[0.12, 0, 2.3], [0.6, 0.2, 2.6]]];
const CREEPERS: V[][] = [[[0.52, 0.42, 2.62], [0.56, 0.46, 2.1], [0.54, 0.46, 1.42]], [[-0.4, -0.3, 2.64], [-0.44, -0.34, 2.2], [-0.42, -0.34, 1.78]], [[1.36, 0.0, 1.84], [1.4, 0.0, 1.4], [1.38, 0.0, 1.06]]];
const HEAPS: [V, V][] = CROWNS.map(([m, r]) => [[m[0], m[1], m[2] + 0.98], r]);
export function turtle(p: TurtlePose = TURTLE_STANDS): Part[] {
  const out: Part[] = [], B = p.body, W = 1.28, LN = 1.62, HT = 0.86, on = (s: number, u: number, h: number): V => [s - B[0], u - B[1], h - B[2]];
  // THE SHELL: a rock. Plates on it like flags of an old road, each worn to a low hill, moss in the joints and over its crown; round its rim a kerb of blocks
  const plate = (s: number, u: number): [number, number, number] => { let b = 9, c = 9, id = 0; for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { const x = i * 0.62 + (j ? 0.31 : 0) + 0.08 * (h2(i, j, 5) - 0.5), y = j * 0.74 + 0.08 * (h2(i, j, 6) - 0.5), d = hy(s - x, (u - y) * 0.94); if (d < b) (c = b), (b = d), (id = (i + 3) * 7 + j + 1); else if (d < c) c = d; } return [c - b, id, b]; };
  const dome = (s: number, u: number, h: number): number => { const [a, b, z] = on(s, u, h), r = Math.pow(Math.pow(ab(a) / LN, 2.3) + Math.pow(ab(b) / W, 2.3), 1 / 2.3), q = Math.pow(Math.pow(r, 2.4) + Math.pow(mx(0, z) / HT, 2.4), 1 / 2.4); return (q - 1) * 0.8; };
  out.push({ n: 'shell', ...box([B], 1.75), m: (s, u, h) => { const [a, b, z] = on(s, u, h), [g, id] = plate(a, b); return noise(a * 1.5 + 3, b * 1.5 + z, 21) * 0.72 + 0.3 * mx(0, z - 0.3) + (g < 0.08 ? 0.24 : 0) + 0.16 * (h2(id, 3) - 0.5) > 0.6 ? MOSS : ROCK; }, v: (s, u, h) => { const [a, b] = on(s, u, h), [g, id, c] = plate(a, b); return (g < 0.045 ? -2.2 : g < 0.1 ? 0.7 : 0) + (h2(id, 7) - 0.5) * 0.9 + (ab(c - 0.17) < 0.018 && g > 0.14 ? -0.9 : 0); }, f: (s, u, h) => { const [a, b, z] = on(s, u, h), [g] = plate(a, b); return mx(dome(s, u, h) - 0.075 * mn(1, g * 3.4) + 0.04, -z - 0.05) * 0.8; } });
  out.push({ n: 'kerb', ...box([B], 1.95), m: (s, u, h) => { const [a, b, z] = on(s, u, h), n = Math.floor((Math.atan2(b / W, a / LN) / 6.2832 + 1) * 17); return noise(a * 2 + 9, b * 2 + z * 2, 23) + (z > 0.02 ? 0.12 : -0.1) + 0.2 * (h2(n, 5) - 0.5) > 0.66 ? MOSS : ROCK; }, v: (s, u, h) => { const [a, b, z] = on(s, u, h), q = (Math.atan2(b / W, a / LN) / 6.2832 + 1) * 17; return (fr(q) < 0.07 || fr(q) > 0.95 ? -2.0 : 0.1) + (h2(Math.floor(q), 6) - 0.5) * 0.8 + (z < -0.1 ? -0.5 : 0.3); }, f: (s, u, h) => { const [a, b, z] = on(s, u, h), q = (Math.atan2(b / W, a / LN) / 6.2832 + 1) * 17, g = mn(fr(q), 1 - fr(q)), i = Math.floor(q), r = Math.pow(Math.pow(ab(a) / LN, 2.3) + Math.pow(ab(b) / W, 2.3), 1 / 2.3), o = 0.07 * (h2(i, 8) - 0.5); return mx((r - 1.075 - o * 0.5 + 0.05 * mx(0, 1 - g / 0.09)) * W * 0.85, (0.86 - r) * W, ab(z + 0.02 + 0.09 * (r - 1) * 0 - o * 0.4) - 0.15 + 0.03 * mx(0, 1 - g / 0.09)) * 0.8; } });
  out.push({ n: 'under', m: HORN, v: () => -1.6, ...box([add(B, [0, 0, -0.25])], 1.7), f: (s, u, h) => { const [a, b, z] = on(s, u, h); return (hy(a / 1.46, b / 1.12, (z + 0.12) / 0.32) - 1) * 0.32; } });
  // (what hangs from its rim: weed out of the river)
  { const W0 = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * 6.283 + 0.2 * h2(i, 1, 31), c: V = [B[0] + cos(a) * LN * 1.07, B[1] + sin(a) * W * 1.07, B[2] - 0.06], l = 0.18 + 0.3 * h2(i, 2, 31); return { a: c, b: add(c, [cos(a) * 0.03, sin(a) * 0.03, -l]), w: 0.05 + 0.05 * h2(i, 3, 31) }; }); out.push({ n: 'weed', m: MOSS, v: (_s, _u, h) => -0.6 + (h > B[2] - 0.12 ? 0.8 : 0), ...box([B, add(B, [0, 0, -0.5])], 1.85), f: (s, u, h) => { let e = 9; for (const q of W0) e = mn(e, capsule(s, u, h, q.a, q.b, q.w, 0.012)); return e; } }); }
  // (legs like piers, folds of hide round them, four blunt claws)
  p.feet.forEach((f, i) => { const q = i & 1 ? -1 : 1, fore = i < 2, a: V = add(B, [fore ? 0.92 : -0.98, 0.7 * q, -0.2]), k: V = [f[0] + (fore ? 0.06 : -0.02), f[1] + 0.03 * q, mx(0.42, f[2] + 0.36)], b: V = [f[0], f[1], f[2] + 0.12]; out.push(flesh(`leg${i}`, [a, k, b], [0.33, 0.27, 0.25], HORN, (s, u, h) => { const w = h - f[2]; return fr(w * 5.2 + 0.25 * sin(Math.atan2(u - f[1], s - f[0]) * 2)) < 0.2 ? -1.5 : noise(s * 4 + 3, u * 4 + h * 4, 33) > 0.66 ? 0.8 : 0; }, 0.12), { n: `claw${i}`, m: TOOTH, v: () => -0.3, ...box([f, add(f, [0.34, 0, 0])], 0.36), f: (s, u, h) => { let e = 9; for (let n = 0; n < 4; n++) { const t = (n - 1.5) * 0.42 + 0.14 * q, c = add(f, [cos(t) * 0.21, sin(t) * 0.23, 0.07]); e = mn(e, capsule(s, u, h, c, add(c, [cos(t) * 0.13, sin(t) * 0.13, -0.035]), 0.062, 0.03)); } return mx(e, f[2] - h); } }); });
  out.push(flesh('tail', p.tail, [0.2, 0.14, 0.02], HORN, (s) => (fr(s * 6) < 0.3 ? -1.2 : 0.2), 0.05));
  // THE NECK, thick as an ox, its skin in rings; THE HEAD: a beak hooked like a gate's bar over a deep lower jaw, brows like eaves, an old man's folds, moss for a beard
  const c = p.neck[p.neck.length - 1], L = norm(p.look), side = norm(cross([0, 0, 1], L)), top = cross(L, side), K = 1.0, H = (a: number, b: number, z: number): V => add(add(add(c, L, a * K), side, b * K), top, z * K), Q = (s: number, u: number, h: number): V => { const d = sub([s, u, h], c); return [dot(d, L) / K, dot(d, side) / K, dot(d, top) / K]; }, jd = p.jaw;
  const ringed = [add(B, [0.8, 0, -0.1]), ...p.neck];
  out.push(flesh('neck', ringed, [0.36, 0.33, 0.27, 0.25], HORN, (s, u, h) => (fr(along(ringed, [s, u, h]) * 8.5 + 0.12 * sin(u * 9)) < 0.22 ? -1.6 : 0.15), 0.12));
  out.push({ n: 'head', m: (s, u, h) => { const [x, y, z] = Q(s, u, h); return z < 0.1 - 0.5 * mx(0, 0.36 - x) && x > 0.16 ? TOOTH : HORN; }, v: (s, u, h) => { const [x, y, z] = Q(s, u, h); const beak = z < 0.1 - 0.5 * mx(0, 0.36 - x) && x > 0.16; return beak ? (x > 0.56 ? 0.5 : -0.4) + (fr(x * 5 + z * 2) < 0.16 ? -1 : 0) : (hy((x - 0.2) / 0.16, (ab(y) - 0.28) / 0.12, (z - 0.06) / 0.09) < 1 ? -1.6 : 0) + (z > 0.2 ? 0.5 : 0) + (fr(x * 4.2 + ab(y) * 2) < 0.18 && x < 0.12 ? -1.1 : 0); }, ...box([c, H(0.8, 0, 0)], 0.5), f: (s, u, h) => {
    const [x, y, z] = Q(s, u, h);
    let e = melt(egg(x, y, z, [0.02, 0, 0.03], [0.4, 0.36, 0.3]), egg(x, y, z, [0.38, 0, 0.0], [0.36, 0.25, 0.22]), 0.12);
    // (the brows; the hook at the end of the beak)
    e = melt(e, capsule(x, ab(y), z, [0.42, 0.13, 0.2], [0.02, 0.31, 0.2], 0.075, 0.09), 0.05);
    e = melt(e, run([[0.6, 0, 0.07], [0.74, 0, -0.04], [0.73, 0, -0.2]], [0.13, 0.085, 0.015], 0.05)(x, y, z), 0.05);
    e = cut(e, hy((x - 0.25) / 1.2, ab(y) - 0.31, z - 0.07) - 0.085, 0.03);
    return mx(e, -(z + 0.1 + 0.0 * x)) * K;
  } });
  out.push({ n: 'jaw', m: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + mx(0, x + 0.1) * 0.5 * jd; return w > -0.135 && ab(y) < 0.2 ? MAW : x > 0.2 && w > -0.26 ? TOOTH : HORN; }, v: () => -0.4, ...box([c, H(0.7, 0, -0.4)], 0.5), f: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + mx(0, x + 0.1) * 0.5 * jd; return mx(melt(egg(x, y, w, [0.06, 0, -0.14], [0.36, 0.31, 0.2]), egg(x, y, w, [0.38, 0, -0.14], [0.29, 0.2, 0.15]), 0.08), w + 0.12) * K * 0.92; } });
  out.push({ n: 'beard', m: MOSS, v: (s, u) => (fr((s + u * 1.7) * 7) < 0.26 ? -1.4 : 0.4), ...box([H(0.2, 0, -0.35), H(0.2, 0, -0.8)], 0.42), f: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + mx(0, x + 0.1) * 0.5 * jd; let e = 9; for (let i = 0; i < 7; i++) { const a = -0.12 + 0.085 * i, b = (i % 3 - 1) * 0.15; e = mn(e, capsule(x, y, w, [a, b, -0.28], [a - 0.05, b * 1.1, -0.5 - 0.16 * h2(i, 9, 41) - (b ? 0 : 0.08)], 0.07, 0.014)); } return e * K; } });
  if ((p.eyes ?? 1) > 0.1) out.push({ ...eyes([H(0.27, 0.25, 0.075), H(0.27, -0.25, 0.075)], 0.068 * (0.55 + 0.45 * (p.eyes ?? 1))) });
  // WHAT HAS GROWN ON IT: a stump of a troll's column and a step or two; a tree, its roots down over the plates like fingers; a chest between them
  { const X = add(B, [-1.24, -0.42, 0.34]); out.push({ n: 'ruin', ...box([X, add(X, [0, 0, 0.9])], 0.62), m: (s, u, h) => (noise(s * 2.4, u * 2.4 + h * 2, 51) + (h > X[2] + 0.75 ? 0.2 : 0) + (h < X[2] + 0.2 ? 0.14 : 0) > 0.7 ? MOSS : ROCK), v: (_s, _u, h) => (fr((h - X[2]) / 0.34) < 0.12 ? -1.7 : 0.35), f: (s, u, h) => { const a = s - X[0], b = u - X[1], z = h - X[2], n = mx(0, Math.floor(z / 0.34)), o = 0.05 * (h2(n, 3, 52) - 0.5), r = 0.24 - 0.02 * n, oct = mx(ab(a + o), ab(b - o), (ab(a + o) + ab(b - o)) * 0.7071) - r + 0.03 * mx(0, ab(fr(z / 0.34) - 0.5) * 2 - 0.7) / 0.3; return mn(mx(oct, z - (p.broken ? 0.3 : 0.68) - 0.5 * (a - b), -z - 0.3), mx(ab(a - 0.34) - 0.18, ab(b + 0.1) - 0.24, z - 0.16, -z - 0.4)) * 0.85; } });
    // (its upper drums, fallen: they lie against the foot of it)
    if (p.broken) { const c = add(B, [-0.82, -0.86, 0.5]), Z = axes(c, [0.8, 0.5, -0.28], [0, 0, 1]); out.push({ n: 'ruins', ...box([c], 0.42), m: (s, u, h) => (noise(s * 3, u * 3 + h * 2, 57) > 0.62 ? MOSS : ROCK), v: (s, u, h) => (fr(Z(s, u, h)[0] / 0.3 + 0.5) < 0.12 ? -1.7 : 0.5), f: (s, u, h) => { const [x, y, z] = Z(s, u, h); return mx(mx(ab(y), ab(z), (ab(y) + ab(z)) * 0.7071) - 0.21, ab(x) - 0.3) * 0.85; } }); } }
  const tr = TRUNK.map((v) => add(B, v)), T0 = tr[0], bark: F = (s, u, h) => { const t = along(tr, [s, u, h]) * (tr.length - 1), k = mn(tr.length - 2, Math.floor(t)), c = mix(tr[k], tr[k + 1], t - k); return fr(Math.atan2(u - c[1], s - c[0]) * 1.3 + h * 0.5) < 0.26 ? -1.5 : 0.7; };
  const br = BRANCHES.map((q) => run(q.map((v) => add(B, v)), q.length > 2 ? [0.095, 0.07, 0.04] : [0.07, 0.035], 0.05));
  const RT = Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + 0.25 + 0.3 * h2(i, 3, 54), r = 0.66 + 0.4 * h2(i, 4, 54), on2 = (k: number, b: number): V => { const x = T0[0] + cos(a + b) * r * k, y = T0[1] + sin(a + b) * r * k; return [x, y, B[2] + HT * Math.pow(mx(0, 1 - Math.pow(Math.pow(Math.pow(ab(x - B[0]) / LN, 2.3) + Math.pow(ab(y - B[1]) / W, 2.3), 1 / 2.3), 2.4)), 1 / 2.4) + 0.05 - 0.05 * k]; }; return run([add(T0, [0, 0, 0.16]), on2(0.42, 0.16), on2(0.72, -0.1), on2(1, 0.12)], [0.12, 0.085, 0.06, 0.025], 0.05); });
  out.push({ n: 'tree', m: (s, u, h) => (noise(s * 3, h * 3 + u, 53) > 0.74 ? MOSS : WOOD), v: bark, ...box([...tr, ...BRANCHES.flat().map((v) => add(B, v)), add(T0, [1, 1, -0.6]), add(T0, [-1, -1, -0.6])], 0.24), f: (s, u, h) => {
    let e = run(tr, [0.2, 0.145, 0.12, 0.1, 0.075, 0.05], 0.08)(s, u, h);
    for (const b of br) e = melt(e, b(s, u, h), 0.05);
    if (h < T0[2] + 0.5) for (const q of RT) e = melt(e, q(s, u, h), 0.06);
    return e;
  } });
  // (creepers that hang from it, a leaf here and there)
  { const cr = CREEPERS.map((q) => q.map((v) => add(B, v))), rope = cr.map((q) => run(q, [0.028, 0.026, 0.02], 0.02)), lf = cr.flatMap((q, k) => Array.from({ length: 5 }, (_, i) => { const t = (i + 0.8) / 5.2 * 2, a = mix(q[Math.floor(t)], q[mn(2, Math.floor(t) + 1)], t % 1), g = i * 2.6 + k; return { a, b: add(a, [cos(g) * 0.1, sin(g) * 0.1, -0.09]) }; })); out.push({ n: 'creeper', m: (s, u, h) => (mn(...rope.map((f) => f(s, u, h))) < 0.012 ? MOSS : LEAF), v: (s, u, h) => (mn(...rope.map((f) => f(s, u, h))) < 0.012 ? -0.4 : 0.6), ...box(cr.flat(), 0.2), f: (s, u, h) => { let e = mn(...rope.map((f) => f(s, u, h))); for (const q of lf) e = mn(e, capsule(s, u, h, q.a, q.b, 0.03, 0.045)); return e; } }); }
  // (its leaves: heaps, each of single broad leaves that hang over one another, the upper over the lower, each with its rib; the hall's own trees have them so)
  const LV: { c: V; n: V; d: V; w: V; l: number; t: number }[][] = HEAPS.map(([m0, r], k) => { const M = add(B, sub(m0, [0, 0, 0.98])), N = Math.round(150 * r[0] * r[1] + 26); return Array.from({ length: N }, (_, i) => { const z = 1 - 1.5 * ((i + 0.5) / N), a = i * 2.39996 + k, q = Math.sqrt(mx(0, 1 - z * z)), n: V = [q * cos(a), q * sin(a), z], g = norm([n[0] / r[0], n[1] / r[1], n[2] / r[2]]), t0 = norm(sub([cos(a) * 0.6 + 0.35 * (h2(i, 1, 60 + k) - 0.5), sin(a) * 0.6 + 0.35 * (h2(i, 2, 60 + k) - 0.5), -0.9], [g[0] * 0, 0, 0])), d = norm(sub(t0, [g[0] * dot(t0, g), g[1] * dot(t0, g), g[2] * dot(t0, g)])), up = norm(add(g, d, -0.32)); return { c: add([M[0] + n[0] * r[0] * 0.95, M[1] + n[1] * r[1] * 0.95, M[2] + n[2] * r[2] * 0.95], up, 0.02 * h2(i, 3, 60 + k)), n: up, d: norm(sub(d, [up[0] * dot(d, up), up[1] * dot(d, up), up[2] * dot(d, up)])), w: cross(up, d), l: 0.19 + 0.05 * h2(i, 4, 60 + k), t: (h2(i, 5, 60 + k) - 0.5) * 1.5 }; }); });
  const leafy = (s: number, u: number, h: number): [number, number] => {
    let e = 9, t = 0;
    HEAPS.forEach(([m0, r], k) => {
      const M = add(B, sub(m0, [0, 0, 0.98])), core = egg(s, u, h, M, [r[0] * 0.9, r[1] * 0.9, r[2] * 0.88]);
      if (core > 0.42) { if (core - 0.26 < e) (e = core - 0.26), (t = 0); return; }
      if (core < e) (e = core), (t = -2.6);
      for (const q of LV[k]) { const a = s - q.c[0], b = u - q.c[1], c = h - q.c[2]; if (a * a + b * b + c * c > 0.12) continue; const x = a * q.d[0] + b * q.d[1] + c * q.d[2], y = a * q.w[0] + b * q.w[1] + c * q.w[2], z = a * q.n[0] + b * q.n[1] + c * q.n[2], g = x / q.l, wide = 0.1 * mx(0.05, 1 - Math.pow(ab(g + 0.12), 2.2)), f = mx(ab(z + 0.35 * y * y / 0.1 + 0.3 * x * x) - 0.016, ab(y) - wide, ab(x) - q.l) * 0.8; if (f < e) (e = f), (t = q.t + (ab(y) < 0.013 ? 1.2 : y > 0 ? 0.35 : -0.45) - (g < -0.45 ? 1.0 : 0)); }
    });
    return [e, t];
  };
  // (`plain`: heaps without a leaf, where they only hide what is behind them)
  if (p.plain) out.push({ n: 'leaves', m: LEAF, ...box(HEAPS.map(([m]) => add(B, sub(m, [0, 0, 0.98]))), 1.12), f: (s, u, h) => mn(...HEAPS.map(([m, r]) => egg(s, u, h, add(B, sub(m, [0, 0, 0.98])), [r[0] * 0.94, r[1] * 0.94, r[2] * 0.92]))) * 0.8 });
  else out.push({ n: 'leaves', m: LEAF, v: (s, u, h) => leafy(s, u, h)[1] + 0.2, ...box(HEAPS.map(([m]) => add(B, sub(m, [0, 0, 0.98]))), 1.12), f: (s, u, h) => leafy(s, u, h)[0] * 0.8 });
  { const c0 = add(B, [0.5, 0.0, 0.79]), Z = axes(c0, [0.62, -0.78, 0], [0.78, 0.62, 0]); const lid = (x: number, y: number, z: number): number => mx(hy(y / 0.22, (z - 0.22) / 0.17) * 0.17 - 0.17, ab(x) - 0.34, 0.22 - z), z3 = (s: number, u: number, h: number): V => { const [x, y] = Z(s, u, h); return [x, y, h - c0[2]]; }; out.push({ n: 'chest', ...box([c0], 0.6), m: (s, u, h) => { const [x, , z] = z3(s, u, h); return ab(ab(x) - 0.24) < 0.04 || ab(z - 0.22) < 0.022 ? IRON : ab(x) < 0.06 && z > 0.14 && z < 0.32 ? TOOTH : WOOD; }, v: (s, u, h) => { const [x, y, z] = z3(s, u, h); return ab(ab(x) - 0.24) < 0.04 ? 0.6 : 0.9 + (fr((z + ab(y) * 0.5) * 8) < 0.2 ? -1.2 : 0); }, f: (s, u, h) => { const [x, y, z] = z3(s, u, h); const chest = mx(ab(x) - 0.34, ab(y) - 0.22, ab(z - 0.06) - 0.17); return (p.broken ? mn(cut(chest, mx(ab(x) - 0.29, ab(y) - 0.17, 0.1 - z), 0.01), mx(ab(x) - 0.34, ab(y - 0.27 - 0.25 * (z - 0.2)) - 0.045, ab(z - 0.39) - 0.18)) : mn(chest, lid(x, y, z))) * 0.9; } });
    // (struck open: the gold in it)
    if (p.broken) out.push({ n: 'gold', m: BELLY, v: (s, u, h) => 1.2 + (fr((s * 1.3 + u) * 11) < 0.3 ? -1.8 : 0) + (fr((s - u * 1.2) * 9 + h * 5) < 0.2 ? 1.2 : 0), ...box([add(c0, [0, 0, 0.18])], 0.4), f: (s, u, h) => { const [x, y, z] = z3(s, u, h); return (egg(x, y, z, [0, 0, 0.12], [0.29, 0.17, 0.15]) + 0.02 * sin(x * 31) * sin(y * 37)) * 0.8; } }); }
  return out;
}
/** (`side`, 0 to 3, as it is seen: the monkey has turned its face half toward whoever looks) */
export const BEASTS: Record<string, (side?: number) => Part[]> = { monkey: (side = 0) => monkey(monkeySits([0.55, -0.55, -0.3, 0.3][side])), monkey_alone: (side = 0) => monkey(monkeySits([0.55, -0.55, -0.3, 0.3][side]), false), finback: () => finback(), hunter: () => hunter(), turtle: () => turtle() };

// ------------------------------------------------------------------------------------------------------------------------------------------ WHAT THEY THROW
/** A coal, a fruit: as large as in the thief's hand, their middle where they are told. */
export function lump(what: 'coal' | 'fruit'): Part[] {
  if (what === 'coal') return [{ n: 'coal', m: (s, u, h) => (noise(s * 7 + 3, u * 7 + h * 6, 91) > 0.5 ? SAIL : ROCK), v: (s, u, h) => (noise(s * 7 + 3, u * 7 + h * 6, 91) > 0.5 ? 2.4 * noise(s * 7 + 3, u * 7 + h * 6, 91) : -2.6), glow: (s, u, h) => (noise(s * 7 + 3, u * 7 + h * 6, 91) > 0.62 ? 6.6 : 0), ...box([[0, 0, 0]], 0.26), f: (s, u, h) => (hy(s, u * 1.12, h * 1.2) - 0.18 + 0.05 * sin(s * 17 + 1) * sin(u * 15) + 0.03 * sin(h * 21)) * 0.8 }];
  const st: V[] = [[0, 0, 0.14], [0.03, 0.03, 0.26], [0.1, 0.04, 0.32]];
  return [{ n: 'fruit', m: RED, v: (s, u, h) => (fr(Math.atan2(u, s) * 1.1 + h) < 0.14 ? -1.6 : 0.2) + (h > 0.1 ? 0.8 : 0), ...box([[0, 0, 0]], 0.26), f: (s, u, h) => hy(s, u, h * 0.94) - 0.19 + 0.05 * mx(0, h - 0.1) }, flesh('stalk', st, [0.03, 0.025, 0.02], WOOD), { n: 'leaf', m: LEAF, v: () => 1.4, ...box([[0.12, -0.05, 0.24]], 0.18), f: (s, u, h) => egg(s, u, h, [0.12, -0.06, 0.24], [0.13, 0.07, 0.025]) }];
}
/** Any of the three in the air, its middle on the ground's own middle. */
export function thrown(what: 'skull' | 'coal' | 'fruit'): Part[] {
  if (what !== 'skull') return lump(what);
  return monkey({ hip: [0, 0, 9], chest: [0, 0, 9.4], head: [0, 0, 9.8], look: [1, 1, 0.2], hands: [[0, 0, -0.2], [0, 0, 8]], elbow: [[1, 0, 0], [1, 0, 0]], feet: [[0, 0, 8], [0, 0, 8]], tail: [[0, 0, 9], [0, 0, 9.1]], holds: 'skull', by: 0, jaw: 0, seat: -9 }, false).filter((q) => q.n === 'skull');
}
/** THE NET, its mesh hung on a round shape: how high it is at `r` from its middle; spokes and rings of rope, stones in its hem. `cuts`: where of it is not there. */
const meshed = (R: number, up: (r: number) => number, spokes: number, rings: number, thick: number, gone: (s: number, u: number, h: number) => boolean = () => false, slant = 0.9): Part[] => {
  const hi = mx(up(0), up(R)) + 0.12, B = { lo: [-R - 0.2, -R - 0.2, -0.12] as V, hi: [R + 0.2, R + 0.2, hi] as V }, rope: F = (s, u, h) => {
    const r = hy(s, u); if (r > R + 0.1) return r - R - 0.06; const z = h - up(mn(r, R)), a = Math.atan2(u, s) / 6.2832; if (gone(s, u, h)) return 0.12;
    let d = ab(r - R); for (let i = 1; i < rings; i++) d = mn(d, ab(r - (R * i) / rings)); // (its rings)
    for (const q of [1, -1]) { const k = fr((a + q * slant * (r / R) * 0.16) * spokes + 0.5) - 0.5; d = mn(d, (ab(k) / spokes) * 6.2832 * mx(0.05, r)); }
    return (hy(d, z * 0.62) - thick) * 0.55;
  };
  const stones = Array.from({ length: spokes }, (_, i) => { const a = ((i + 0.5) / spokes) * 6.2832; return [cos(a) * R, sin(a) * R, up(R) - 0.02] as V; }).filter((c) => !gone(c[0] * 0.97, c[1] * 0.97, c[2]));
  return [{ n: 'net', m: ROPE, v: (s, u) => 0.8 + (fr(hy(s, u) * 6) < 0.2 ? -1 : 0), ...B, f: rope }, { n: 'stones', m: ROCK, v: () => 0.6, ...B, f: (s, u, h) => { let e = 9; for (const c of stones) e = mn(e, egg(s, u, h, c, [0.085, 0.085, 0.075])); return e; } }];
};
/** Flying, open wide, its middle a little behind its hem; over somebody, down to the ground all round him (its near half); torn, two rags of it on the ground. */
export const NET_WIDE = 1.2;
export const netFlies = (turn: number): Part[] => tipped(meshed(NET_WIDE, (r) => 0.36 * (1 - (r / NET_WIDE) ** 2), 10, 4, 0.034), 0.1 * cos(turn), 0.1 * sin(turn), [0, 0, 0.1]).map((q) => q);
/** (it lies on his head and his shoulders and falls from there, wide meshes, so that he is seen in it) */
const LIES_ON: [number, number][] = [[0, 1.66], [0.1, 1.62], [0.2, 1.42], [0.32, 1.22], [0.42, 0.86], [0.55, 0.36], [0.68, 0.06], [0.74, 0.02]];
const drape = (r: number): number => { for (let i = 1; i < LIES_ON.length; i++) if (r <= LIES_ON[i][0]) { const [a, b] = [LIES_ON[i - 1], LIES_ON[i]]; return a[1] + ((b[1] - a[1]) * (r - a[0])) / (b[0] - a[0]); } return 0.02; };
export const netOver = (): Part[] => meshed(0.74, drape, 7, 4, 0.021, (s, u, h) => s + u < -0.1 && h < 1.56, 1.6);
export const netTorn = (): Part[] => [...tipped(meshed(0.95, (r) => 0.05 + 0.05 * sin(r * 9), 9, 4, 0.032, (s, u) => s * 0.8 + u * 0.6 < 0.08 + 0.12 * sin((s - u) * 7)), 0, 0, [0, 0, 0], [0.22, 0.16, 0]), ...tipped(meshed(0.9, (r) => 0.05 + 0.06 * sin(r * 8 + 1), 9, 4, 0.032, (s, u) => s * 0.7 + u * 0.7 > -0.1 + 0.12 * sin((s - u) * 6)), 0, 0, [0, 0, 0], [-0.2, -0.24, 0])];
