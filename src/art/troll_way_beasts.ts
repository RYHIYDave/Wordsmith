// THE FOUR BEASTS OF THE WAY TO THE TROLL CHIEFTAIN, sculpted in the engine the place itself is made with (art/solid/world.ts), under its late light, so that one hand has made both.
//   THE THIEF (small): a lean red monkey in a pale mane, a troll's tooth on a rope round its neck, as long as its forearm; it throws what it finds. It never comes close.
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
export const FUR = 0, MANE = 1, FACE = 2, TOOTH = 3, SCALE = 4, BELLY = 5, SAIL = 6, SKIN_ = 7, COAT = 8, ROPE = 9, IRON = 10, WOOD = 11, HORN = 12, ROCK = 13, MOSS = 14, LEAF = 15, EYE = 16, MAW = 17, BONE = 18, HIDE = 19;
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
const melt = (a: number, b: number, k: number): number => { const h = mx(0, k - ab(a - b)) / k; return mn(a, b) - h * h * k * 0.25; };
const cut = (a: number, b: number, k: number): number => { const h = mx(0, k - ab(a + b)) / k; return mx(a, -b) + h * h * k * 0.25; };
const egg = (s: number, u: number, h: number, c: V, r: V): number => (hy((s - c[0]) / r[0], (u - c[1]) / r[1], (h - c[2]) / r[2]) - 1) * mn(r[0], r[1], r[2]);
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a: V): number => hy(a[0], a[1], a[2]), norm = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A run of flesh through points, each with its own thickness, grown into one. */
const run = (P: V[], R: number[], k = 0.05): F => (s, u, h) => { let e = 9; for (let i = 0; i + 1 < P.length; i++) e = melt(e, capsule(s, u, h, P[i], P[i + 1], R[i], R[i + 1]), k); return e; };
/** How far along such a run a point is (0 to 1), and how far round it. */
const along = (P: V[], p: V): number => { let e = 9, t = 0; const n = P.length - 1; for (let i = 0; i < n; i++) { const d = sub(P[i + 1], P[i]), q = sub(p, P[i]), k = mn(1, mx(0, dot(q, d) / (dot(d, d) + 1e-9))), f = len(sub(q, [d[0] * k, d[1] * k, d[2] * k])); if (f < e) (e = f), (t = (i + k) / n); } return t; };
/** Own axes of something held or set on: its middle, which way it goes, which way is its broad side. */
const axes = (o: V, x: V, y0: V): ((s: number, u: number, h: number) => V) => { const a = norm(x), c = norm(cross(a, y0)), b = cross(c, a); return (s, u, h) => { const p = sub([s, u, h], o); return [dot(p, a), dot(p, b), dot(p, c)]; }; };
/** A PART: one thing with an edge of its own where it lies over another (`beast` draws it). `see`: 0 none of that. */
export type Part = { n: string; f: F; m: number | F; v?: F; lo: V; hi: V; glow?: number };
const box = (P: V[], r: number): { lo: V; hi: V } => ({ lo: [0, 1, 2].map((k) => mn(...P.map((p) => p[k])) - r) as V, hi: [0, 1, 2].map((k) => mx(...P.map((p) => p[k])) + r) as V });
const flesh = (n: string, P: V[], R: number[], m: number | F, v?: F, k = 0.05): Part => ({ n, f: run(P, R, k), m, v, ...box(P, mx(...R) + 0.05) });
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
    return { f: (x, y, z) => { const [s, u] = to(x, y); return g(s, u, z) * 0.86; }, m: typeof q.m === 'number' ? q.m : w(q.m), box: [mn(...xs), mn(...ys), mx(-0.4, q.lo[2]), mx(...xs), mx(...ys), q.hi[2]], stand: true, d: 0, paint: (x, y, z) => { const [s, u] = to(x, y); S.v += 0.3 + (q.v ? q.v(s, u, z) : 0); if (q.glow !== undefined) S.glow = q.glow; } };
  }) };
}
export type Drawn = { w: number; h: number; ax: number; ay: number; d: Uint8Array };
/** IT DRAWN: every dot found, then a dark line where one part lies over another that is further off, then the enemy's edge. `sunk`: what is lower than this is under water or grass. */
export function beast(P: Part[], yaw: number, rim = true, sunk = 0.012): Drawn {
  ready();
  const { puts } = placed(P, yaw); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const { box: b } of puts) { x0 = mn(x0, (b[0] - b[4]) * 32); x1 = mx(x1, (b[3] - b[1]) * 32); y0 = mn(y0, (b[0] + b[1]) * 16 - b[5] * A.ZPX); y1 = mx(y1, (b[3] + b[4]) * 16 - b[2] * A.ZPX); }
  x0 = Math.floor(x0) - 3; y0 = Math.floor(y0) - 3; const w = Math.ceil(x1) - x0 + 4, h = Math.ceil(y1) - y0 + 4, C = new Uint8Array(w * h), I = new Int32Array(w * h), Z = new Float32Array(w * h).fill(-9), d = new Uint8Array(w * h * 4);
  A.withThings(puts, () => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = A.look(x0 + i, y0 + j, false); if (!o.c || o.z < sunk) continue; const k = j * w + i; C[k] = o.c; I[k] = o.id; Z[k] = o.z; } });
  const at = (i: number, j: number): number => (i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i; if (!C[k]) continue;
    let c = C[k];
    // (the one further off takes the line, in its own deepest tone)
    for (const q of [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)]) if (q >= 0 && C[q] && Z[q] - Z[k] > (I[q] !== I[k] ? 0.055 : 0.2)) { c = c - ((c - 1) % 9) + (((c - 1) % 9) > 5 ? 1 : 0); break; }
    const [r, g, b] = A.NIGHT[c]; d.set([r, g, b, 255], k * 4);
  }
  if (rim) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (C[k]) continue; for (const q of [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)]) if (q >= 0 && C[q]) { const c = ENEMY_RIM; d.set([parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 235], k * 4); break; } }
  return { w, h, ax: MIDDLE * 0 - x0, ay: MIDDLE * 32 - y0, d };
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
/** Eyes: two, apart, each a dot that burns. */
const eyes = (L: V[], r: number): Part => ({ n: 'eye', m: EYE, glow: 5.4, ...box(L, r + 0.03), f: (s, u, h) => mn(...L.map((c) => hy(s - c[0], u - c[1], h - c[2]) - r)) });

// ------------------------------------------------------------------------------------------------------------------------------------------ THE THIEF
export type MonkeyPose = { hip: V; chest: V; head: V; look: V; hands: [V, V]; feet: [V, V]; tail: V[]; holds: 'skull' | 'coal' | 'fruit' | ''; jaw: number; elbow: [V, V] };
export const MONKEY_SITS: MonkeyPose = {
  hip: [-0.14, 0, 0.3], chest: [0.02, 0.02, 0.72], head: [0.27, -0.03, 1.12], look: [1, -0.1, 0.0], hands: [[-0.2, 0.56, 1.42], [0.44, -0.34, 0.07]], elbow: [[-0.5, 1, 0.1], [-0.7, -0.7, 0.2]],
  feet: [[0.14, 0.27, 0.02], [0.1, -0.22, 0.02]], tail: [[-0.24, 0, 0.26], [-0.56, 0.02, 0.1], [-0.84, 0.0, 0.24], [-0.94, -0.03, 0.56], [-0.8, -0.05, 0.88], [-0.56, -0.05, 0.94], [-0.46, -0.04, 0.76], [-0.58, -0.03, 0.66]], holds: 'skull', jaw: 0.2,
};
export function monkey(p: MonkeyPose = MONKEY_SITS): Part[] {
  // (its head is told at the size of a real one and made so much larger: at a glance it is the face one knows it by)
  const K = 1.36, out: Part[] = [], L = norm(p.look), side = norm(cross([0, 0, 1], L)), top = cross(L, side), H = (a: number, b: number, c: number): V => add(add(add(p.head, L, a * K), side, b * K), top, c * K), Q = (s: number, u: number, h: number): V => { const d = sub([s, u, h], p.head); return [dot(d, L) / K, dot(d, side) / K, dot(d, top) / K]; };
  // (tail: long, thick at its root, a dark tuft at its end)
  out.push(flesh('tail', p.tail, p.tail.map((_, i) => 0.062 - 0.026 * (i / (p.tail.length - 1))), (s, u, h) => (along(p.tail, [s, u, h]) > 0.86 ? COAT : FUR), (s, u, h) => (along(p.tail, [s, u, h]) > 0.86 ? 0.5 : 0), 0.03));
  // (trunk: narrow at the waist, deep in the chest; a paler belly)
  const mid = mix(p.hip, p.chest, 0.52);
  out.push({ ...flesh('trunk', [p.hip, mid, p.chest], [0.2, 0.17, 0.22], (s, u, h) => (s > mix(p.hip, p.chest, mn(1, mx(0, (h - p.hip[2]) / (p.chest[2] - p.hip[2] + 0.01))))[0] + 0.12 && ab(u) < 0.13 ? MANE : FUR), undefined, 0.12) });
  p.feet.forEach((f, i) => { const q = i ? -1 : 1, a: V = add(p.hip, [0.0, 0.13 * q, 0.0]), b: V = [f[0] - 0.02, f[1], f[2] + 0.07], k = knee(a, b, 0.4, 0.4, [0.7, 0.5 * q, 0.8]); out.push(flesh(`leg${i}`, [a, mix(a, k, 0.5), k, mix(k, b, 0.55), b], [0.13, 0.135, 0.085, 0.062, 0.05], FUR, undefined, 0.05), ...foot(`foot${i}`, [f[0] - 0.06, f[1], 0], 0.25 * q, 0.24, 0.085, 4, FACE, FACE)); });
  p.hands.forEach((f, i) => {
    const q = i ? -1 : 1, a: V = add(p.chest, [0.04, 0.17 * q, 0.06]), k = knee(a, f, 0.42, 0.44, p.elbow[i]), w = mix(k, f, 0.86);
    // (long arms: thin at the wrist, a fringe of longer hair under the forearm)
    out.push(flesh(`arm${i}`, [a, mix(a, k, 0.55), k, mix(k, w, 0.4), w], [0.105, 0.088, 0.068, 0.082, 0.048], FUR, undefined, 0.04));
    if (i === 0 && p.holds) out.push(fist('hand0', f, [1, 0.2, 0], sub(k, f), 0.95, FACE)); else { const n = norm(sub(f, k)); out.push(...foot(`hand${i}`, [f[0] - 0.05, f[1], mx(0, f[2] - 0.06)], -0.2, 0.2, 0.075, 4, FACE, FACE)); void n; }
  });
  if (p.holds === 'skull') { const c = add(p.hands[0], [0.0, 0.0, 0.19]); out.push({ n: 'skull', m: (s, u, h) => (hy((s - c[0] - 0.15) / 0.06, (ab(u - c[1]) - 0.062) / 0.045, (h - c[2] - 0.0) / 0.05) < 1 || hy((s - c[0] - 0.17) / 0.05, (u - c[1]) / 0.022, (h - c[2] + 0.07) / 0.035) < 1 ? MAW : BONE), v: (_s, _u, h) => (h < c[2] - 0.11 ? -0.4 : 0.5), ...box([c], 0.25), f: (s, u, h) => { let e = melt(egg(s, u, h, c, [0.165, 0.14, 0.14]), egg(s, u, h, add(c, [0.09, 0, -0.1]), [0.09, 0.085, 0.075]), 0.04); for (const q of [-1, 1]) e = cut(e, hy(s - c[0] - 0.16, u - c[1] - 0.062 * q, h - c[2]) - 0.05, 0.01); return e; } }); }
  // THE MANE: a ruff of pale hair that stands out round the face like rays, and falls from there over shoulders and back in heavy locks
  const back = H(-0.16, 0, 0.0), sh = add(p.chest, [-0.06, 0, 0.1]);
  const rays = (s: number, u: number, h: number): number => { const [, y, z] = Q(s, u, h); return ab(fr((Math.atan2(y, z) / 6.2832) * 11 + 0.25) - 0.5) * 2; };
  out.push({ n: 'mane', m: MANE, ...box([back, sh, add(sh, [-0.1, 0, -0.34])], 0.48), v: (s, u, h) => { const [x, y, z] = Q(s, u, h), r = hy(y, z); return x > -0.24 && r > 0.1 ? (rays(s, u, h) > 0.62 ? -1.2 : 0.5) + (r > 0.25 ? 0.5 : -0.5) : (fr(Math.atan2(u - p.chest[1], h - p.chest[2] - 0.5) * 2.3 + s) < 0.25 ? -1.3 : 0.2) + (h < p.chest[2] ? -0.5 : 0.1); }, f: (s, u, h) => {
    const [x, y, z] = Q(s, u, h), an = rays(s, u, h);
    let e = (hy((x + 0.1) / 0.105, y / (0.272 - 0.045 * an), (z - 0.005) / (0.262 - 0.045 * an)) - 1) * 0.1 * K;
    e = melt(e, egg(s, u, h, add(sh, [-0.05, 0, -0.03]), [0.25, 0.33, 0.24]), 0.1);
    e = melt(e, egg(s, u, h, add(sh, [-0.2, 0, -0.18]), [0.15, 0.21, 0.24]), 0.1);
    return cut(e, mx(hy(y, z) - 0.135, -0.1 - x) * K, 0.03);
  } });
  // THE HEAD: blue cheeks in ridges, a red one down the nose between them, a low brow like a shelf, deep-set eyes, two fangs over the lip
  const jaw = p.jaw;
  out.push({ n: 'face', m: (s, u, h) => { const [x, y, z] = Q(s, u, h); return z > 0.088 - 0.1 * x || x < -0.04 ? FUR : hy((x - 0.262) / 0.05, (ab(y) - 0.03) / 0.018, (z + 0.012) / 0.02) < 1 ? MAW : ab(y) < 0.034 && x > 0.1 ? SAIL : FACE; }, v: (s, u, h) => { const [x, y, z] = Q(s, u, h); return z > 0.088 - 0.1 * x ? 0.2 : ab(y) < 0.034 && x > 0.1 ? -0.3 : x > 0.1 && z > -0.045 ? (fr((ab(y) + z * 0.4) * 24) < 0.34 ? -1.3 : 0.7) : -0.2; }, ...box([p.head], 0.5), f: (s, u, h) => {
    const [x, y, z] = Q(s, u, h);
    let e = melt(hy(x + 0.03, y, z * 1.02) - 0.145, capsule(x, y, z, [0.1, 0, -0.025], [0.225, 0, -0.03], 0.082, 0.07), 0.05);
    e = melt(e, capsule(x, ab(y), z, [0.115, 0, 0.09], [0.06, 0.12, 0.075], 0.036, 0.034), 0.02);
    return cut(e, hy(x - 0.132, ab(y) - 0.07, z - 0.036) - 0.038, 0.008) * K;
  } });
  out.push({ n: 'jaw', m: (s, u, h) => (Q(s, u, h)[2] > -0.098 && Q(s, u, h)[0] > 0.05 ? MAW : FACE), v: () => -0.6, ...box([p.head], 0.5), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return capsule(x, y, z, [0.03, 0, -0.1], [0.2, 0, -0.108 - 0.12 * jaw], 0.064, 0.05) * K; } });
  out.push({ n: 'fang', m: TOOTH, v: () => 1.4, ...box([p.head], 0.5), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return capsule(x, ab(y), z, [0.236, 0.05, -0.07], [0.25, 0.055, -0.175], 0.024, 0.008) * K; } });
  out.push(eyes([H(0.128, 0.068, 0.034), H(0.128, -0.068, 0.034)], 0.042));
  // A TROLL'S TOOTH on a rope, as long as its forearm: the thief's treasure
  const n0 = add(p.chest, [0.15, 0.0, 0.17]), t0 = add(p.chest, [0.3, -0.02, -0.06]), t1 = add(t0, [0.05, -0.02, -0.19]), t2 = add(t0, [0.03, -0.12, -0.36]);
  out.push({ n: 'cord', m: COAT, v: (s, u) => (fr((s + u) * 14) < 0.35 ? -1 : 0.4), ...box([p.chest], 0.45), f: (s, u, h) => capsule(s, ab(u - p.chest[1]), h, [n0[0] - 0.02, 0.2, n0[2] + 0.0], [t0[0], 0.02, t0[2] + 0.06], 0.026, 0.026) });
  out.push({ n: 'tooth', m: (s, u, h) => (h > t0[2] - 0.035 ? COAT : TOOTH), v: (s, u, h) => 0.7 + (fr((h - t0[2]) * 11 + u * 3) < 0.16 ? -0.9 : 0), ...box([t0, t2], 0.12), f: run([add(t0, [0, 0, 0.03]), t1, t2], [0.078, 0.066, 0.012], 0.03) });
  return out;
}

// ------------------------------------------------------------------------------------------------------------------------------------------ THE FINBACK
export type FinPose = { hip: V; chest: V; head: V; look: V; tail: V[]; feet: [V, V, V, V]; jaw: number; sail: number };
export const FIN_STANDS: FinPose = { hip: [-0.4, 0, 0.5], chest: [0.24, 0, 0.46], head: [0.76, -0.04, 0.5], look: [1, -0.18, -0.1], tail: [[-0.5, 0, 0.5], [-0.86, 0.03, 0.44], [-1.2, 0.0, 0.3], [-1.52, -0.1, 0.24], [-1.78, -0.24, 0.36]], feet: [[0.52, 0.42, 0], [0.3, -0.44, 0], [-0.3, 0.46, 0], [-0.52, -0.44, 0]], jaw: 0.5, sail: 1 };
export function finback(p: FinPose = FIN_STANDS): Part[] {
  const out: Part[] = [], L = norm(p.look), side = norm(cross([0, 0, 1], L)), top = cross(L, side), H = (a: number, b: number, c: number): V => add(add(add(p.head, L, a), side, b), top, c), Q = (s: number, u: number, h: number): V => { const d = sub([s, u, h], p.head); return [dot(d, L), dot(d, side), dot(d, top)]; };
  // (hide: dark over the back, a pale flank below a wavy line, three bars down it)
  const mid: V = mix(p.hip, p.chest, 0.5), hide = (P: V[]) => (s: number, u: number, h: number): number => { let e = 9, z = 0; for (let i = 0; i + 1 < P.length; i++) { const d = sub(P[i + 1], P[i]), k = mn(1, mx(0, dot(sub([s, u, h], P[i]), d) / dot(d, d))), c = add(P[i], d, k), f = len(sub([s, u, h], c)); if (f < e) (e = f), (z = h - c[2]); } return z < -0.045 + 0.02 * sin(s * 13) ? BELLY : SCALE; };
  const bars = (s: number, _u: number, _h: number): number => (fr(s * 2.7 + 0.1) < 0.3 ? -1.2 : 0.2);
  const T0 = [p.hip, ...p.tail];
  out.push(flesh('tail', T0, T0.map((_, i) => 0.16 * Math.pow(1 - i / T0.length, 1.15) + 0.018), hide(T0), bars, 0.05));
  out.push(flesh('trunk', [p.hip, mid, p.chest], [0.17, 0.19, 0.175], hide([p.hip, mid, p.chest]), bars, 0.1));
  const nk = add(p.head, L, -0.1);
  out.push(flesh('neck', [p.chest, mix(p.chest, nk, 0.55), nk], [0.165, 0.125, 0.11], hide([p.chest, nk]), bars, 0.07));
  // (legs: long, bent high beside the body, thin shins, three long toes)
  p.feet.forEach((f, i) => { const q = i & 1 ? -1 : 1, fore = i < 2, a: V = fore ? add(p.chest, [0.02, 0.13 * q, -0.02]) : add(p.hip, [0.0, 0.13 * q, -0.02]), b: V = [f[0] - 0.03, f[1], f[2] + 0.06], la = fore ? 0.3 : 0.4, lb = fore ? 0.36 : 0.44, k = knee(a, b, la, lb, [fore ? -0.55 : 0.75, 0.9 * q, 1.0]); out.push(flesh(`leg${i}`, [a, mix(a, k, 0.55), k, mix(k, b, 0.5), b], fore ? [0.085, 0.078, 0.054, 0.046, 0.034] : [0.12, 0.112, 0.066, 0.056, 0.038], SCALE, (s, u, h) => (fr(len(sub([s, u, h], a)) * 5.5) < 0.28 ? -1.0 : 0.2), 0.04), ...foot(`foot${i}`, [f[0] - 0.05, f[1], f[2]], (fore ? 0.3 : 0.15) * q, 0.24, 0.05, 3, SCALE, TOOTH)); });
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
  out.push({ n: 'skull', m: (s, u, h) => { const [x, y, z] = Q(s, u, h); return z < -0.035 ? BELLY : hy((x - 0.33) / 0.03, (ab(y) - 0.035) / 0.014, (z - 0.02) / 0.016) < 1 ? MAW : SCALE; }, v: (s, u, h) => { const [x, y, z] = Q(s, u, h); return (ab(y) < 0.028 && z > 0 ? 0.8 : 0) + (z < -0.035 ? 0.4 : 0) + (x > 0.03 && x < 0.1 && z < 0.05 ? -0.8 : 0); }, ...box([p.head, H(0.36, 0, 0)], 0.2), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); let e = melt(egg(x, y, z, [-0.02, 0, 0.01], [0.16, 0.115, 0.1]), capsule(x, y, z, [0.08, 0, 0.0], [0.35, 0, -0.012], 0.082, 0.046), 0.06); e = melt(e, capsule(x, ab(y), z, [-0.06, 0.085, 0.075], [0.12, 0.066, 0.068], 0.028, 0.02), 0.02); return mx(e, -(z + 0.052)); } });
  out.push({ n: 'jaw', m: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + 0.055 + x * jd; return w > -0.018 && ab(y) < 0.05 ? MAW : BELLY; }, ...box([p.head, H(0.36, 0, -0.1)], 0.2), f: (s, u, h) => { const [x, y, z] = Q(s, u, h), w = z + 0.062 + mx(0, x + 0.04) * jd; return mx(melt(capsule(x, y, w, [-0.08, 0, -0.01], [0.32, 0, 0], 0.085, 0.045), 9, 0.01), w - 0.004) * 0.9; } });
  out.push({ n: 'teeth', m: TOOTH, v: () => 1.3, ...box([p.head, H(0.36, 0, -0.1)], 0.2), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); let e = 9; for (let i = 0; i < 4; i++) { const a = 0.13 + i * 0.062, b = 0.062 - 0.006 * i; e = mn(e, capsule(x, ab(y), z, [a, b, -0.045], [a + 0.006, b, -0.1], 0.016, 0.004)); const w = z + 0.055 + (a + 0.03) * jd; if (i < 3) e = mn(e, capsule(x, ab(y), w, [a + 0.03, b - 0.004, 0], [a + 0.03, b - 0.004, 0.045], 0.014, 0.004)); } return e; } });
  out.push(eyes([H(0.045, 0.1, 0.045), H(0.045, -0.1, 0.045)], 0.03));
  return out;
}

// ------------------------------------------------------------------------------------------------------------------------------------------ THE TROLL HUNTER
export type HunterPose = { hip: V; chest: V; head: V; look: V; hands: [V, V]; feet: [V, V]; elbow: [V, V]; spear: [V, V]; net: 'held' | 'gone'; lean: number };
export const HUNTER_STANDS: HunterPose = { hip: [-0.14, 0, 1.0], chest: [0.02, 0.0, 1.6], head: [0.44, 0.03, 1.72], look: [1, 0.1, -0.24], hands: [[0.42, 0.36, 1.12], [0.4, -0.42, 1.2]], elbow: [[-0.6, 0.9, -0.3], [-0.7, -0.9, -0.3]], feet: [[0.2, 0.22, 0], [-0.24, -0.24, 0]], spear: [[0.3, -0.45, 0.04], [0.52, -0.4, 2.62]], net: 'held', lean: 0 };
export function hunter(p: HunterPose = HUNTER_STANDS): Part[] {
  const out: Part[] = [], L = norm(p.look), side = norm(cross([0, 0, 1], L)), top = cross(L, side), H = (a: number, b: number, c: number): V => add(add(add(p.head, L, a), side, b), top, c), Q = (s: number, u: number, h: number): V => { const d = sub([s, u, h], p.head); return [dot(d, L), dot(d, side), dot(d, top)]; };
  // (legs: long, thin, always a little bent; great bare feet)
  p.feet.forEach((f, i) => { const q = i ? -1 : 1, a: V = add(p.hip, [0, 0.12 * q, -0.02]), b: V = [f[0] - 0.02, f[1], f[2] + 0.12], k = knee(a, b, 0.52, 0.52, [1, 0.25 * q, 0.1]); out.push(flesh(`leg${i}`, [a, mix(a, k, 0.5), k, mix(k, b, 0.35), b], [0.125, 0.115, 0.08, 0.088, 0.052], SKIN_, (s, u, h) => (hy(s - k[0] - 0.05, u - k[1], h - k[2]) < 0.075 ? 0.9 : 0), 0.05), ...foot(`foot${i}`, [f[0] - 0.09, f[1], f[2]], 0.18 * q, 0.34, 0.115, 3, SKIN_, HORN)); });
  // (the back: one long bow from the hips over the hump to the neck)
  const hump = add(p.chest, [-0.1, 0, 0.12]), nk = add(p.head, L, -0.17);
  out.push(flesh('trunk', [p.hip, mix(p.hip, p.chest, 0.5), p.chest], [0.17, 0.165, 0.23], SKIN_, undefined, 0.12), flesh('neck', [add(p.chest, [0.06, 0, 0.1]), mix(add(p.chest, [0.06, 0, 0.1]), nk, 0.5), nk], [0.14, 0.105, 0.09], SKIN_, (_s, _u, h) => (fr(h * 9) < 0.2 ? -0.8 : 0), 0.06));
  // THE COAT: a hide with the hair turned in, wet and dark, thrown over the hump and tied at the throat; it hangs in broad folds, its hem torn; behind, down to the knee
  const fold = (s: number, u: number): number => sin(Math.atan2(u, s + 0.1) * 7 + 0.6) , hemAt = (s: number, u: number): number => { const a = Math.atan2(u, s + 0.1), front = mx(0, cos(a)); return p.chest[2] - 0.92 + 0.62 * front + 0.1 * ab(fr(a * 1.9 + 0.2) - 0.5) * 2 + 0.07 * sin(a * 9); };
  const C0 = add(p.chest, [-0.04, 0, 0.0]);
  out.push({ n: 'coat', m: (s, u, h) => (h < hemAt(s, u) + 0.055 ? HIDE : COAT), ...box([p.chest, add(p.chest, [-0.2, 0, -0.95])], 0.6), v: (s, u, h) => (fold(s, u) > 0.45 ? 0.9 : fold(s, u) < -0.5 ? -1.2 : 0) * mn(1, mx(0, (p.chest[2] + 0.1 - h) * 2.4)) + (h > p.chest[2] + 0.13 ? 0.5 : 0), f: (s, u, h) => {
    const z = p.chest[2] + 0.2 - h, d = mx(0, z), c = mix(C0, add(p.hip, [-0.1, 0, 0]), mn(1, d / 0.8)), rs = 0.3 + 0.045 * d + 0.03 * fold(s, u) * mn(1, d * 1.4), ru = 0.36 + 0.02 * d + 0.03 * fold(s, u) * mn(1, d * 1.4);
    let e = z > 0.16 ? (hy((s - c[0]) / rs, (u - c[1]) / ru) - 1) * mn(rs, ru) : egg(s, u, h, add(C0, [-0.04, 0, 0.03]), [0.33, 0.385, 0.26]);
    e = melt(e, egg(s, u, h, hump, [0.27, 0.3, 0.2]), 0.12);
    // (open down the front)
    const gap = mx(0.13 - s + c[0], ab(u - c[1]) - 0.05 - 0.14 * mn(1, d * 1.2), 0.1 - z);
    return mx(ab(e + 0.02) - 0.034, hemAt(s, u) - h, -gap) * 0.85;
  } });
  out.push({ n: 'knot', m: ROPE, v: () => 0.5, ...box([add(p.chest, [0.28, 0, 0.12])], 0.16), f: (s, u, h) => { const c = add(p.chest, [0.27, 0, 0.1]); return mn(egg(s, u, h, c, [0.055, 0.075, 0.055]), capsule(s, u, h, c, add(c, [0.02, 0.05, -0.2]), 0.022, 0.016), capsule(s, u, h, c, add(c, [0.02, -0.04, -0.16]), 0.022, 0.016)); } });
  // (arms, bare, to the knees)
  p.hands.forEach((f, i) => { const q = i ? -1 : 1, a: V = add(p.chest, [0.05, 0.29 * q, 0.03]), k = knee(a, f, 0.46, 0.46, p.elbow[i]), w = mix(k, f, 0.9); out.push(flesh(`arm${i}`, [a, mix(a, k, 0.5), k, mix(k, w, 0.35), w], [0.11, 0.09, 0.068, 0.076, 0.046], SKIN_, undefined, 0.04), { n: `cuff${i}`, m: HIDE, v: (s, u, h) => (fr(len(sub([s, u, h], f)) * 13) < 0.3 ? -1.1 : 0.4), ...box([mix(k, f, 0.6), mix(k, f, 0.84)], 0.12), f: run([mix(k, f, 0.58), mix(k, f, 0.84)], [0.088, 0.066]) }); });
  // THE SPEAR: a sapling scraped white, its iron one long hook with a point beyond it
  const [b0, b1] = p.spear, sd = norm(sub(b1, b0)), fw: V = norm(sub([1, 0, 0], [sd[0] * sd[0], sd[1] * sd[0], sd[2] * sd[0]])), at = (a: number, b: number): V => add(add(b1, sd, a), fw, b);
  out.push(fist('hand1', p.hands[1], sd, [-1, -0.4, 0], 1.35, SKIN_));
  out.push({ ...flesh('shaft', [b0, mix(b0, b1, 0.5), b1], [0.03, 0.036, 0.032], (s, u, h) => (len(sub([s, u, h], b1)) < 0.2 ? HIDE : WOOD), (s, u, h) => (len(sub([s, u, h], b1)) < 0.2 ? (fr(h * 16) < 0.4 ? -1 : 0.5) : 1.5 + (fr(h * 3.1) < 0.1 ? -1.4 : 0)), 0.01) });
  out.push({ n: 'iron', m: IRON, v: (s, u, h) => (dot(sub([s, u, h], b1), fw) > 0.13 ? 1.0 : 0), ...box([at(0.5, 0), at(-0.2, 0.3)], 0.12), f: (s, u, h) => mn(run([b1, at(0.2, 0.01), at(0.5, 0.05)], [0.05, 0.044, 0.006], 0.02)(s, u, h), run([at(0.08, 0.02), at(0.16, 0.16), at(0.07, 0.29), at(-0.1, 0.27), at(-0.17, 0.2)], [0.04, 0.042, 0.038, 0.028, 0.006], 0.02)(s, u, h)) });
  // THE NET, gathered over his arm: ropes thick as a thumb, knotted, stones tied into its hem, swinging at his knee
  if (p.net === 'held') {
    const c = p.hands[0], G = Array.from({ length: 7 }, (_, i) => { const t = i / 6 - 0.5, a = t * 1.9; return { a: add(c, [0.03 + 0.05 * cos(a), 0.05 * sin(a), 0.02]) as V, m: add(c, [0.1 + 0.1 * cos(a), 0.05 + 0.23 * sin(a), -0.34 - 0.03 * (i & 1)]) as V, b: add(c, [0.08 + 0.13 * cos(a), 0.05 + 0.27 * sin(a), -0.62 - 0.08 * h2(i, 4)]) as V }; });
    out.push(fist('hand0', c, [0.2, 1, 0], [-1, 0.2, 0.2], 1.35, SKIN_));
    const ropes: F = (s, u, h) => { let e = 9; for (let i = 0; i < 7; i++) { const q = G[i]; e = mn(e, capsule(s, u, h, q.a, q.m, 0.022, 0.02), capsule(s, u, h, q.m, q.b, 0.02, 0.018)); if (i < 6) { const r = G[i + 1]; for (const k of [0.45, 0.85]) e = mn(e, capsule(s, u, h, mix(q.a, q.m, k), mix(r.a, r.m, k + 0.14), 0.018, 0.018), capsule(s, u, h, mix(r.a, r.m, k), mix(q.a, q.m, k + 0.14), 0.018, 0.018)); e = mn(e, capsule(s, u, h, mix(q.m, q.b, 0.4), mix(r.m, r.b, 0.7), 0.018, 0.018), capsule(s, u, h, mix(r.m, r.b, 0.4), mix(q.m, q.b, 0.7), 0.018, 0.018)); } } return e; };
    out.push({ n: 'net', m: ROPE, v: () => 0.7, ...box(G.flatMap((q) => [q.a, q.m, q.b]), 0.08), f: ropes });
    out.push({ n: 'stones', m: ROCK, v: (s, u) => (fr((s + u) * 9) < 0.2 ? -1 : 0.6), ...box(G.map((q) => q.b), 0.12), f: (s, u, h) => { let e = 9; G.forEach((q, i) => { if (i % 2 === 0) e = mn(e, egg(s, u, h, add(q.b, [0, 0, -0.05]), [0.07, 0.066, 0.08])); }); return e; } });
  }
  // (at his belt behind: a snare of iron jaws)
  { const c = add(p.hip, [-0.33, 0.02, -0.02]), Z = axes(c, [0, 1, 0], [0.1, 0, 1]); out.push({ n: 'snare', m: IRON, v: (s, u, h) => { const [x, y] = Z(s, u, h); return fr(Math.atan2(y, x) * 2.4) < 0.3 ? 1.2 : -0.2; }, ...box([c], 0.3), f: (s, u, h) => { const [x, y, z] = Z(s, u, h), a = Math.atan2(y, x), r = 0.17 - 0.035 * ab(fr(a * 2.4) - 0.5) * 2; return hy(hy(x, y) - r, z) - 0.026; } }); }
  // THE HEAD: long and low, a nose like a root that hangs over the lip, an underjaw with two thin tusks, narrow eyes, ears laid back, long as his hand
  out.push({ n: 'head', m: (s, u, h) => { const [x, y, z] = Q(s, u, h); return ab(z + 0.095 - 0.03 * x) < 0.014 && x > 0.06 ? MAW : SKIN_; }, v: (s, u, h) => { const [x, y, z] = Q(s, u, h); return (ab(y) < 0.03 && x > 0.12 && z > -0.1 ? 1.2 : 0) + (z > 0.06 && x > 0.06 && z < 0.1 ? 0.7 : 0) + (hy((x - 0.1) / 0.07, (ab(y) - 0.075) / 0.05, (z - 0.01) / 0.04) < 1 ? -1.6 : 0) + (ab(y) > 0.06 && z < -0.02 && z > -0.08 && x > 0.05 ? 0.5 : 0); }, ...box([p.head, H(0.4, 0, -0.1)], 0.26), f: (s, u, h) => {
    const [x, y, z] = Q(s, u, h);
    let e = melt(egg(x, y, z, [-0.04, 0, 0.03], [0.19, 0.13, 0.14]), egg(x, y, z, [0.11, 0, -0.06], [0.14, 0.11, 0.1]), 0.08);
    e = melt(e, capsule(x, ab(y), z, [0.15, 0.0, 0.075], [0.07, 0.12, 0.07], 0.034, 0.03), 0.03);
    e = melt(e, run([[0.14, 0, 0.035], [0.27, 0, 0.0], [0.33, 0, -0.085], [0.315, 0, -0.14]], [0.036, 0.046, 0.05, 0.03], 0.03)(x, y, z), 0.025);
    e = melt(e, capsule(x, y, z, [0.02, 0, -0.135], [0.235, 0, -0.145], 0.085, 0.062), 0.035);
    return cut(e, hy(x - 0.145, ab(y) - 0.066, z - 0.028) - 0.03, 0.01);
  } });
  out.push({ n: 'tusk', m: TOOTH, v: () => 1.2, ...box([p.head, H(0.3, 0, 0)], 0.25), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return run([[0.21, 0.062, -0.12], [0.255, 0.092, -0.05], [0.245, 0.1, 0.03]], [0.024, 0.02, 0.005], 0.01)(x, ab(y), z); } });
  out.push(eyes([H(0.152, 0.066, 0.026), H(0.152, -0.066, 0.026)], 0.024));
  for (const q of [-1, 1]) { const a = H(-0.04, 0.11 * q, 0.03), b = H(-0.2, 0.22 * q, 0.06), c = H(-0.42, 0.27 * q, -0.02); out.push({ n: `ear${q}`, m: SKIN_, v: (s, u, h) => (along([a, b, c], [s, u, h]) > 0.3 && along([a, b, c], [s, u, h]) < 0.75 && dot(sub([s, u, h], b), side) * q > 0.0 ? -0.9 : 0.3), ...box([a, b, c], 0.12), f: run([a, b, c], [0.045, 0.058, 0.008], 0.03) }); }
  // (a few long hairs, tied up behind with a finger bone)
  { const a = H(-0.14, 0, 0.12), b = H(-0.3, 0.0, 0.2), c = H(-0.46, 0.03, 0.02), d = H(-0.5, 0.05, -0.2); out.push(flesh('hair', [a, b, c, d], [0.05, 0.042, 0.048, 0.01], MOSS, (s, u, h) => (fr(along([a, b, c, d], [s, u, h]) * 6 + u * 9) < 0.3 ? -1.2 : 0), 0.03), { n: 'pin', m: BONE, v: () => 0.9, ...box([b], 0.18), f: (s, u, h) => capsule(s, u, h, add(b, side, -0.12), add(b, side, 0.12), 0.02, 0.02) }); }
  return out;
}

// ------------------------------------------------------------------------------------------------------------------------------------------ THE OLD TURTLE
export type TurtlePose = { body: V; neck: V[]; look: V; feet: [V, V, V, V]; jaw: number; tail: V[] };
export const TURTLE_STANDS: TurtlePose = { body: [0, 0, 0.98], neck: [[1.12, 0.0, 0.92], [1.52, 0.05, 0.98], [1.86, 0.1, 1.18]], look: [1, 0.1, -0.12], feet: [[1.0, 1.02, 0], [0.8, -1.04, 0], [-1.0, 1.0, 0], [-1.12, -0.98, 0]], jaw: 0.35, tail: [[-1.45, 0, 0.72], [-1.82, 0.05, 0.5], [-2.12, 0.16, 0.24]] };
/** Leaf heaps of the tree on its back: [middle, how large]. */
const HEAPS: [V, V][] = [[[-0.34, 0.1, 2.72], [0.86, 0.8, 0.42]], [[0.2, -0.44, 2.42], [0.56, 0.54, 0.32]], [[-0.94, 0.46, 2.36], [0.56, 0.52, 0.32]], [[-0.2, 0.62, 2.34], [0.46, 0.42, 0.28]]];
export function turtle(p: TurtlePose = TURTLE_STANDS): Part[] {
  const out: Part[] = [], B = p.body, W = 1.28, LN = 1.62, HT = 0.86, on = (s: number, u: number, h: number): V => [s - B[0], u - B[1], h - B[2]];
  // THE SHELL: a rock. Plates on it like flags of an old road, each worn to a low hill, moss in the joints and over its crown; round its rim a kerb of blocks
  const plate = (s: number, u: number): [number, number, number] => { let b = 9, c = 9, id = 0; for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { const x = i * 0.62 + (j ? 0.31 : 0) + 0.08 * (h2(i, j, 5) - 0.5), y = j * 0.74 + 0.08 * (h2(i, j, 6) - 0.5), d = hy(s - x, (u - y) * 0.94); if (d < b) (c = b), (b = d), (id = (i + 3) * 7 + j + 1); else if (d < c) c = d; } return [c - b, id, b]; };
  const dome = (s: number, u: number, h: number): number => { const [a, b, z] = on(s, u, h), r = Math.pow(Math.pow(ab(a) / LN, 2.3) + Math.pow(ab(b) / W, 2.3), 1 / 2.3), q = Math.pow(Math.pow(r, 2.4) + Math.pow(mx(0, z) / HT, 2.4), 1 / 2.4); return (q - 1) * 0.8; };
  out.push({ n: 'shell', ...box([B], 1.75), m: (s, u, h) => { const [a, b, z] = on(s, u, h), [g, id] = plate(a, b); return noise(a * 1.7 + 3, b * 1.7 + z, 21) * 0.72 + (z > 0.62 ? 0.2 : 0) + (g < 0.07 ? 0.22 : 0) + 0.12 * (h2(id, 3) - 0.5) > 0.68 ? MOSS : ROCK; }, v: (s, u, h) => { const [a, b] = on(s, u, h), [g, id, c] = plate(a, b); return (g < 0.045 ? -2.2 : g < 0.1 ? 0.7 : 0) + (h2(id, 7) - 0.5) * 0.9 + (ab(c - 0.17) < 0.018 && g > 0.14 ? -0.9 : 0); }, f: (s, u, h) => { const [a, b, z] = on(s, u, h), [g] = plate(a, b); return mx(dome(s, u, h) - 0.075 * mn(1, g * 3.4) + 0.04, -z - 0.05) * 0.8; } });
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
  out.push(eyes([H(0.27, 0.262, 0.075), H(0.27, -0.262, 0.075)], 0.052));
  // WHAT HAS GROWN ON IT: a stump of a troll's column and a step or two; a tree, its roots down over the plates like fingers; a chest between them
  { const X = add(B, [0.52, 0.42, 0.62]); out.push({ n: 'ruin', ...box([X, add(X, [0, 0, 0.9])], 0.62), m: (s, u, h) => (noise(s * 2.4, u * 2.4 + h * 2, 51) + (h > X[2] + 0.75 ? 0.2 : 0) + (h < X[2] + 0.2 ? 0.14 : 0) > 0.7 ? MOSS : ROCK), v: (_s, _u, h) => (fr((h - X[2]) / 0.34) < 0.12 ? -1.7 : 0.35), f: (s, u, h) => { const a = s - X[0], b = u - X[1], z = h - X[2], n = mx(0, Math.floor(z / 0.34)), o = 0.05 * (h2(n, 3, 52) - 0.5), r = 0.24 - 0.02 * n, oct = mx(ab(a + o), ab(b - o), (ab(a + o) + ab(b - o)) * 0.7071) - r + 0.03 * mx(0, ab(fr(z / 0.34) - 0.5) * 2 - 0.7) / 0.3; return mn(mx(oct, z - 0.98 - 0.5 * (a - b), -z - 0.3), mx(ab(a - 0.34) - 0.18, ab(b + 0.1) - 0.24, z - 0.16, -z - 0.4)) * 0.85; } }); }
  const T0 = add(B, [-0.36, -0.08, 0.72]), tr: V[] = [T0, add(T0, [0.12, 0.1, 0.42]), add(T0, [-0.06, 0.06, 0.82]), add(T0, [0.02, 0.18, 1.1])], bark: F = (s, u, h) => (fr(Math.atan2(u - T0[1], s - T0[0]) * 1.9 + h * 0.7) < 0.26 ? -1.4 : 0.3);
  out.push({ n: 'tree', m: (s, u, h) => (noise(s * 3, h * 3 + u, 53) > 0.72 ? MOSS : WOOD), v: bark, ...box([...tr, add(T0, [0, 0, -0.4]), add(T0, [0.7, -0.5, 0.95]), add(T0, [-0.6, 0.6, 0.9])], 0.6), f: (s, u, h) => {
    let e = run(tr, [0.17, 0.115, 0.1, 0.07], 0.08)(s, u, h);
    for (const q of [[0.52, -0.34, 0.98], [-0.52, 0.44, 0.9], [0.14, 0.62, 0.86]]) e = melt(e, capsule(s, u, h, tr[1 + (q[1] > 0 ? 1 : 0)], add(T0, q as V), 0.075, 0.035), 0.05);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = 0.42 + 0.3 * h2(i, 4, 54), g: V = [T0[0] + cos(a) * r, T0[1] + sin(a) * r, 0], z = B[2] + HT * Math.pow(mx(0, 1 - Math.pow(Math.pow(Math.pow(ab(g[0] - B[0]) / LN, 2.3) + Math.pow(ab(g[1] - B[1]) / W, 2.3), 1 / 2.3), 2.4)), 1 / 2.4); e = melt(e, capsule(s, u, h, add(T0, [0, 0, 0.1]), [g[0], g[1], z + 0.02], 0.09, 0.04), 0.05); }
    return e;
  } });
  // (its leaves: heaps, each of broad leaves that lie over one another; torn below)
  const leafy = (s: number, u: number, h: number): [number, number, number] => { let e = 9, t = 0, i0 = 0; HEAPS.forEach(([m, r], i) => { const M = add(B, sub(m, [0, 0, 0.98])), a = (s - M[0]) / r[0], b = (u - M[1]) / r[1], z = (h - M[2]) / r[2], q = hy(a, b, z), n1 = q > 0.3 ? q : 0.3, row = (1 - z / n1) * 3.1, k = Math.floor(row), an = Math.atan2(b, a) * (2.4 + k * 1.3) / 1.4 + k * 0.5 + i, g = fr(an), f = fr(row), lap = 0.1 * (1 - f) * (1 - ab(g - 0.5) * 1.1), d = (q - 1 - lap + 0.05 + (z < -0.3 ? 0.12 * ab(g - 0.5) * 2 : 0)) * mn(r[0], r[1], r[2]); if (d < e) (e = d), (t = (f < 0.22 ? -1.3 : 0.5) + (g < 0.5 ? 0.45 : -0.45) + (ab(g - 0.5) < 0.05 ? 0.7 : 0)), (i0 = i); }); return [e, t, i0]; };
  out.push({ n: 'leaves', m: LEAF, v: (s, u, h) => leafy(s, u, h)[1], ...box(HEAPS.map(([m]) => add(B, sub(m, [0, 0, 0.98]))), 0.98), f: (s, u, h) => leafy(s, u, h)[0] * 0.75 });
  { const c0 = add(B, [0.34, -0.42, 0.7]), Z = axes(c0, [0.94, -0.34, -0.12], [0.34, 0.94, 0]); const lid = (x: number, y: number, z: number): number => mx(hy(y / 0.22, (z - 0.22) / 0.17) * 0.17 - 0.17, ab(x) - 0.34, 0.22 - z), z3 = (s: number, u: number, h: number): V => { const [x, y] = Z(s, u, h); return [x, y, h - c0[2]]; }; out.push({ n: 'chest', ...box([c0], 0.6), m: (s, u, h) => { const [x, , z] = z3(s, u, h); return ab(ab(x) - 0.24) < 0.04 || ab(z - 0.22) < 0.022 ? IRON : ab(x) < 0.06 && z > 0.14 && z < 0.32 ? TOOTH : WOOD; }, v: (s, u, h) => { const [x, y, z] = z3(s, u, h); return ab(ab(x) - 0.24) < 0.04 ? 0.6 : 0.9 + (fr((z + ab(y) * 0.5) * 8) < 0.2 ? -1.2 : 0); }, f: (s, u, h) => { const [x, y, z] = z3(s, u, h); return mn(mx(ab(x) - 0.34, ab(y) - 0.22, ab(z - 0.06) - 0.17), lid(x, y, z)) * 0.9; } }); }
  return out;
}
export const BEASTS: Record<string, () => Part[]> = { monkey: () => monkey(), finback: () => finback(), hunter: () => hunter(), turtle: () => turtle() };
