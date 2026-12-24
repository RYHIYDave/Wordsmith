// THE RAT KING AS A PILE: a heaving heap of rats, heads and teeth all round, every tail tied into one knot, the little king on top.
// Numbers in, colours out (tools/ratking_pile_page.ts); nothing of the game reads this file yet. The solid and its paint: ratking_anew.ts.
//   ONE RAT (`trueRat`): a body on a path (neck to rump), a head that turns its own way, legs with haunch and hock, a tail on a path of its
//   own. Its fur is not facets: the body takes the light as one round thing, in steps, and strokes of fur lie along it.
//   THE PILE (`pile`): some thirty of them on a mound, rumps to the middle, heads out and down; in the middle THE KNOT (`knot`).
// Measures: tiles; a: right, b: toward the eye, z: up.
import { M, V3, RGB, RAMP_OF, crown, Heap, add, along, cross, dot, len, limb, mix, mul, norm, rng, rope } from './ratking_anew';
import { jar, littleKing, cape } from './ratking_anew_body';

const Z: V3 = [0, 0, 1], cl = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export type Coat = 0 | 1 | 2 | 3 | 4;
/** Three coats: soot, brown, grey; each its back, its flank, its belly. */
const COATS: readonly (readonly [M, number, M, number, M, number])[] = [[M.Soot, 0, M.Slate, -0.5, M.Umber, 0.2], [M.Rust, -0.5, M.Rust, 0.4, M.Ash, 0], [M.Umber, 0, M.Umber, 0.7, M.Ash, 0.5],
  [M.Pale, -0.4, M.Pale, 0.1, M.Pale, 0.5], [M.FurB, 0, M.FurF, 0, M.FurL, 0]];
/** The colours of a coat for what is baked with the fifth one (back, flank, belly: seven tones each). */
export const coatInks = (c: Coat): RGB[][] => [0, 1, 2].map(k => { const [m, t] = [COATS[c][k * 2] as M, COATS[c][k * 2 + 1]], R = RAMP_OF(m); return Array.from({ length: 7 }, (_, i): RGB => { const x = cl(i + t, 0, 6), a = Math.floor(x), f = x - a, p = R[a], q = R[Math.min(6, a + 1)]; return [0, 1, 2].map(j => Math.round(p[j] * (1 - f) + q[j] * f)) as unknown as RGB; }); });
export type TrueOpt = { coat?: Coat; seed?: number; head?: V3; open?: number; legs?: 'run' | 'cling' | 'air' | 'dig' | 'none'; run?: number; tail?: V3[] | null; tailR?: number; tone?: number; fat?: number; wet?: boolean };
// (body, neck to rump: shares of its length)
const RAD = [0.088, 0.118, 0.142, 0.148, 0.152, 0.166, 0.182, 0.178, 0.135, 0.05];

/** A RAT'S HEAD: a long wedge of a skull, a jaw that opens, two teeth, a round ear on each side, an eye that catches the light. */
export function trueHead(H: Heap, c: V3, f: V3, up: V3, L: number, coat: Coat, o: { open?: number; seed?: number; tone?: number } = {}): void {
  f = norm(f); let u = add(up, f, -dot(up, f)); if (len(u) < 0.05) u = [0, -1, 0.2]; u = norm(add(u, f, -dot(u, f))); const s = cross(u, f), op = o.open ?? 0.25, K = COATS[coat], tn = o.tone ?? 0, R = rng((o.seed ?? 1) + 50);
  const P = (x: number, y: number, z: number): V3 => add(add(add(c, f, x * L), s, y * L), u, z * L); H.owner++;
  const pr = [[-0.3, 0.2, 0.17, 0.0], [-0.08, 0.235, 0.2, 0.025], [0.14, 0.215, 0.185, 0.02], [0.32, 0.165, 0.142, -0.005], [0.5, 0.122, 0.108, -0.03], [0.64, 0.085, 0.08, -0.045]], n = 10;
  const Q = pr.map(([x, w, h, z]) => Array.from({ length: n }, (_, j) => { const a = (j + 0.5) / n * 6.283, k = Math.cos(a); return P(x, Math.sin(a) * w, z + k * h * (k < 0 ? 0.62 : 1)); }));
  for (let i = 0; i < 5; i++) for (let j = 0; j < n; j++) { const a = (j + 1) / n * 6.283, k = Math.cos(a), out = norm(add(add(mul(s, Math.sin(a)), u, k), f, 0.12)), low = k < -0.35; H.quad(Q[i][j], Q[i + 1][j], Q[i + 1][(j + 1) % n], Q[i][(j + 1) % n], low ? K[4] : k > 0.5 ? K[0] : K[2], tn + (low ? K[5] - 0.6 : k > 0.5 ? K[1] + 0.35 : K[3] + 0.2) + (i > 2 ? 0.5 : 0), out, 0.82); }
  limb(H, P(0.62, 0, -0.045), P(0.7, 0, -0.05), 0.078 * L, 0.045 * L, M.Skin, 1.4);
  // jaw and mouth
  const J = (x: number, y: number, d: number): V3 => P(x, y, -0.1 - (x - 0.05) * op * 1.0 - d);
  if (op > 0.12) H.quad(P(0.16, -0.1, -0.09), P(0.16, 0.1, -0.09), J(0.53, 0.05, 0), J(0.53, -0.05, 0), M.Wine, 0.6, add(u, f, 0.5), 0.4);
  for (const y of [-1, 1]) H.quad(J(0.08, y * 0.13, -0.03), J(0.56, y * 0.058, -0.012), J(0.54, y * 0.02, 0.055), J(0.08, y * 0.05, 0.08), K[4], tn - 0.8, mul(s, y), 0.4);
  H.quad(J(0.08, -0.05, 0.08), J(0.54, -0.02, 0.055), J(0.54, 0.02, 0.055), J(0.08, 0.05, 0.08), K[4], tn - 1.5, mul(u, -1), 0.3);
  H.owner++; const tl = 0.17; for (const y of [-1, 1]) { H.quad(P(0.64, y * 0.004, -0.09), P(0.64, y * 0.05, -0.09), P(0.625, y * 0.04, -0.09 - tl), P(0.625, y * 0.006, -0.09 - tl), M.Ivory, 2.4, f, 0.3); H.quad(P(0.64, y * 0.05, -0.09), P(0.58, y * 0.05, -0.09), P(0.6, y * 0.04, -0.08 - tl), P(0.625, y * 0.04, -0.09 - tl), M.Ivory, 1.8, mul(s, y), 0.3); if (op > 0.2) H.tri(J(0.54, y * 0.004, 0), J(0.54, y * 0.04, 0), add(J(0.55, y * 0.02, 0), u, 0.12 * L), M.Ivory, 1.6, f, 0.3); }
  for (const y of [-1, 1]) {
    // the eye: a black bead in a pale ring of skin, the lamps' light in it
    const e = P(0.235, y * 0.186, 0.075), en = norm(add(add(mul(s, y), f, 0.35), u, 0.5)), et = norm(cross(u, en)), eu = cross(en, et), E = (a: number, r: number, z: number): V3 => add(add(add(e, et, Math.cos(a) * r * L), eu, Math.sin(a) * r * L), en, z * L); H.owner++;
    for (let q = 1; q < 6; q++) H.tri(E(0, 0.07, 0.008), E(q * 0.9, 0.07, 0.008), E((q + 1) * 0.9, 0.07, 0.008), M.Ink, 0, en, 0);
    H.quad(E(2.6, 0.05, 0.02), E(1.0, 0.05, 0.02), E(-0.4, 0.026, 0.02), E(3.9, 0.026, 0.02), M.Honey, 4.6, en, 0, 1);
    // the ear: round and thin, its hollow rose, its back fur
    const N = 9, er = 0.19, c0 = P(-0.06, y * 0.2, 0.2), n0 = norm(add(add(mul(f, 0.7), s, y * 0.75), u, 0.15)), eu2 = norm(add(add(u, s, y * 0.55), n0, -dot(add(u, s, y * 0.55), n0))), et2 = cross(n0, eu2), A = (a: number, k: number, z: number): V3 => add(add(add(add(c0, eu2, er * 0.75 * L), et2, Math.sin(a) * er * k * L * 0.92), eu2, Math.cos(a) * er * k * L), n0, z * L); H.owner++;
    for (let q = 0; q < N; q++) { const a = q / N * 6.283, b = (q + 1) / N * 6.283; H.tri(A(0, 0, -0.03), A(a, 1, 0.01), A(b, 1, 0.01), M.Skin, 0.9 + (q % 2) * 0.2 + tn * 0.5, n0, 0.75); H.tri(A(0, 0, -0.01), A(a, 0.6, 0.004), A(b, 0.6, 0.004), M.Skin, -0.5, n0, 0.75); H.tri(A(0, 0, -0.06), A(a, 1, 0), A(b, 1, 0), K[0], K[1], mul(n0, -1), 0.6); }
    if (R() < 0.75) for (let k = 0; k < 2; k++) rope(H, [P(0.54, y * 0.1, -0.04), P(0.52 - k * 0.06, y * 0.25, 0.0 - k * 0.07), P(0.5 - k * 0.08, y * 0.42, -0.03 - k * 0.12)], 0.009 * L, 0.004 * L, M.Ivory, 0.2, 3, 3);
  }
}
/** ONE RAT, TRUE. `sp`: from its neck to the root of its tail; `up`: which way its back is, along it. L: from the nose to the tail's root. */
export function trueRat(H: Heap, sp: readonly V3[], up: V3 | ((u: number) => V3), L: number, o: TrueOpt = {}): void {
  const U = typeof up === 'function' ? up : (): V3 => up as V3, coat = o.coat ?? 0, K = COATS[coat], seed = o.seed ?? 1, R = rng(seed * 13 + 7), fat = o.fat ?? 1, tn = o.tone ?? 0, n = 12, SD = 12;
  const F = (u: number): { c: V3; t: V3; n: V3; s: V3; r: number } => { const c = along(sp, u), t = norm(add(along(sp, Math.min(1, u + 0.04)), along(sp, Math.max(0, u - 0.04)), -1)); let q = U(u); q = add(q, t, -dot(q, t)); if (len(q) < 0.05) q = add([0.1, 0.2, 1], t, -dot([0.1, 0.2, 1], t)); q = norm(q); const x = u * 9, i = Math.min(8, Math.floor(x)), g = x - i; return { c, t, n: q, s: norm(cross(t, q)), r: (RAD[i] * (1 - g) + RAD[i + 1] * g) * L * fat }; };
  const at = (u: number, a: number, k = 1): V3 => { const f = F(u), h = Math.cos(a); return add(add(f.c, f.s, Math.sin(a) * f.r * k), f.n, h * f.r * k * (h > 0 ? 1.08 : 0.88)); };
  const way = (u: number, a: number): V3 => { const f = F(u); return norm(add(add(mul(f.s, Math.sin(a)), f.n, Math.cos(a)), f.t, u > 0.8 ? 0.5 : 0)); };
  const mat = (a: number): [M, number] => { const h = Math.cos(a); return h > 0.62 ? [K[0], K[1]] : h > -0.45 ? [K[2], K[3]] : [K[4], K[5]]; };
  H.owner++;
  for (let i = 0; i < n; i++) for (let j = 0; j < SD; j++) { const u0 = i / n, u1 = (i + 1) / n, a = (j + 0.5) / SD * 6.283, b = (j + 1.5) / SD * 6.283, m = (a + b) / 2, [mm, t] = mat(m); H.quad(at(u0, a), at(u1, a), at(u1, b), at(u0, b), mm, t + tn, way((u0 + u1) / 2, m), 0.9); }
  // strokes of fur, long, along him: lighter and darker than what they lie on; at his back's line they break it
  for (let i = 0; i < 44; i++) { const u = 0.03 + R() * 0.86, a = (R() - 0.5) * 4.6, l = 0.09 + 0.1 * R(), w = 0.07 + 0.09 * R(), [mm, t] = mat(a), nn = way(u, a), tip = add(at(Math.min(1, u + l), a + (R() - 0.5) * 0.16, 1.0), nn, (0.012 + 0.03 * R()) * L); H.tri(add(at(u, a - w, 1.01), nn, 0.003), tip, add(at(u, a + w, 1.01), nn, 0.003), mm, t + tn + (R() < 0.5 ? 0.95 : -0.95), nn, 0.92); }
  // the head: it looks its own way
  const f0 = F(0), hd = o.head ? norm(o.head) : mul(f0.t, -1), hl = L * 0.37, hc = add(add(f0.c, f0.t, -0.05 * L), hd, 0.09 * L);
  const nk = mix(f0.c, hc, 0.6); limb(H, add(f0.c, f0.t, 0.05 * L), nk, f0.r * 0.98, hl * 0.2, K[2], K[3] + tn, f0.n, 0.8);
  trueHead(H, hc, hd, norm(add(f0.n, Z, 0.55)), hl, coat, { open: o.open ?? 0.2, seed, tone: tn });
  // legs: shoulder, elbow, hand; haunch, hock, long foot
  const mode = o.legs ?? 'cling', ph = o.run ?? 0;
  if (mode !== 'none') for (const [u, hind] of [[0.2, 0], [0.76, 1]] as const) for (const y of [-1, 1]) {
    const f = F(u), T = f.t, N = f.n, S = f.s, q = (x: number, w: number, z: number): V3 => add(add(add(f.c, T, x * L), S, y * w * L), N, z * L); let kn: V3, an: V3, ft: V3; H.owner++;
    const sw = Math.sin((ph + (hind ? 0.5 : 0) + (y > 0 ? 0.12 : 0)) * 6.283), li = Math.max(0, Math.cos((ph + (hind ? 0.5 : 0) + (y > 0 ? 0.12 : 0)) * 6.283)) * 0.06;
    if (mode === 'run') { kn = q(hind ? -0.07 - sw * 0.05 : 0.04 - sw * 0.05, 0.14, -0.1); an = q((hind ? 0.07 : -0.02) - sw * 0.15, 0.15, -0.165 + li); ft = q((hind ? -0.06 : -0.09) - sw * 0.17, 0.155, -0.19 + li); }
    else if (mode === 'dig') { kn = q(hind ? 0.03 : -0.08, 0.17, -0.09); an = q(hind ? 0.17 : -0.12, 0.2, -0.15); ft = q(hind ? 0.12 : -0.21, 0.21, -0.18); }
    else if (mode === 'air') { kn = q(hind ? 0.1 : -0.08, 0.17, -0.06); an = q(hind ? 0.2 : -0.16, 0.23, -0.1); ft = q(hind ? 0.3 : -0.25, 0.25, -0.09); }
    else { kn = q(hind ? -0.03 : 0.0, 0.185, -0.04); an = q(hind ? 0.06 : -0.08, 0.2, -0.13); ft = q(hind ? -0.05 : -0.16, 0.215, -0.155); }
    limb(H, q(0, 0.06, hind ? 0.0 : -0.02), kn, (hind ? 0.115 : 0.068) * L * fat, (hind ? 0.06 : 0.042) * L, K[2], K[3] + tn, norm(add(mul(S, y), N, 0.5)), 0.7); limb(H, kn, an, (hind ? 0.052 : 0.036) * L, 0.024 * L, K[2], K[3] + tn - 0.4, mul(S, y), 0.5); limb(H, an, ft, 0.024 * L, 0.024 * L, M.Skin, 0.7 + tn, N, 0.5);
    const d = norm(add(ft, an, -1)); for (const k of [-0.6, 0, 0.6]) limb(H, ft, add(add(ft, d, 0.055 * L), S, k * 0.05 * L), 0.013 * L, 0.006 * L, M.Skin, 1, N, 0.4);
  }
  if (o.tail !== null) { const e = F(1), root = e.c, tr = (o.tailR ?? 0.034) * L; const P = o.tail ? [root, ...o.tail] : [root, add(add(root, e.t, 0.22 * L), e.n, -0.03 * L), add(add(add(root, e.t, 0.46 * L), e.s, (R() - 0.5) * 0.3 * L), e.n, -0.08 * L), add(add(add(root, e.t, 0.72 * L), e.s, (R() - 0.5) * 0.4 * L), e.n, -0.08 * L)]; H.owner++; rope(H, P, tr, o.tail ? tr * 0.85 : tr * 0.3, o.wet ? M.Tar : M.Skin, 0.1 + tn * 0.5, Math.max(10, P.length * 5), 5, 0, 0.14); }
}
/** It runs over the floor. */
export function runs(H: Heap, c: V3, w: V3, L: number, seed: number, o: TrueOpt & { bend?: number; jarOn?: boolean } = {}): void {
  w = norm([w[0], w[1], 0]); const s: V3 = [-w[1], w[0], 0], ph = o.run ?? (seed * 0.377) % 1, g = 0.17 * L + Math.abs(Math.sin(ph * 6.283)) * 0.03 * L, b = o.bend ?? 0, st = Math.sin(ph * 6.283) * 0.03, P = (x: number, z: number): V3 => add(add(add(c, w, x * L), s, b * x * x * L), Z, g + z * L);
  trueRat(H, [P(0.3, 0.02), P(0.16, 0.035 - st), P(0.0, 0.05 + st), P(-0.2, 0.055 + st), P(-0.42, 0.0)], Z, L, { legs: 'run', coat: (seed % 3) as Coat, seed, open: 0.08, ...o, run: ph });
  if (o.jarOn) jar(H, add(add(c, w, 0.62 * L), Z, g - 0.13 * L), add(Z, w, 0.12), 0.46);
}
export function lies(H: Heap, c: V3, w: V3, L: number, seed: number): void { w = norm([w[0], w[1], 0]); const P = (x: number, z: number): V3 => add(add(c, w, x * L), Z, (0.15 + z) * L); trueRat(H, [P(0.3, 0.02), P(0.15, 0), P(-0.05, 0), P(-0.25, 0.01), P(-0.42, 0.02)], [0.15, 0.5, -0.85], L, { legs: 'air', coat: (seed % 3) as Coat, seed, open: 0.4 }); }
export function flies(H: Heap, c: V3, v: V3, L: number, seed: number, o: TrueOpt = {}): void { const d = norm(v), up = norm(add(add(Z, [Math.sin(seed * 2.1) * 0.5, 0.2, 0]), d, -dot(Z, d))), P = (x: number, z: number): V3 => add(add(c, d, x * L), up, z * L); trueRat(H, [P(0.3, 0.03), P(0.14, 0.06), P(-0.05, 0.05), P(-0.24, 0.01), P(-0.42, -0.05)], up, L, { legs: 'air', coat: (seed % 3) as Coat, seed, open: 0.6, ...o }); }
/** It hangs by its tail from `c`. */
export function hangs(H: Heap, c: V3, face: V3, L: number, seed: number): void { const f = norm([face[0], face[1], 0]), P = (x: number, y: number): V3 => add(add(c, Z, -x * L), f, y * L); trueRat(H, [P(1.3, 0.1), P(1.16, 0.03), P(1.0, -0.01), P(0.8, -0.02), P(0.6, 0)], mul(f, -1), L, { legs: 'air', coat: (seed % 3) as Coat, seed, open: 0.5, head: add(f, Z, -0.7), tail: [P(0.35, 0.02), P(0.15, -0.01), c] }); }

/** THE KNOT: a hundred tails drawn into one great knot, as a rope is knotted (a trefoil drawn tight), tarred and wet, ends of tails standing
 *  out of it. `r`: half as wide as it is; `f`: which way its face looks; `T`: where tails run out to, taut. */
export function knot(H: Heap, c: V3, r: number, f: V3, T: readonly V3[], seed = 1, taut = 0.2): void {
  f = norm(f); const x = norm(cross(Z, f)), y = cross(f, x), R = rng(seed + 31), k = r / 3.05, W = (p: V3): V3 => add(add(add(c, x, p[0]), y, p[1]), f, p[2]);
  const C = (t: number): V3 => { const q = 2 + Math.cos(3 * t); return [Math.sin(t) * k + 2 * Math.sin(2 * t) * k * 0.98, Math.cos(t) * k - 2 * Math.cos(2 * t) * k * 0.98, -Math.sin(3 * t) * k * 0.95 + 0 * q]; };
  // the dark in the middle of it, so that no light falls through
  H.owner++; limb(H, add(c, f, -r * 0.35), add(c, f, r * 0.02), r * 0.55, r * 0.5, M.Tar, -1.5, f, 0.3);
  const st: readonly (readonly [number, number, M, number])[] = [[0.0, 0.3, M.Tar, 0.7], [1.26, 0.31, M.Skin, -0.5], [2.51, 0.3, M.Tar, 0.2], [3.77, 0.33, M.Skin, 0.3], [5.03, 0.3, M.Tar, -0.4]], n = 72;
  for (const [ph, w, m, t0] of st) { H.owner++; const P: V3[] = []; for (let i = 0; i <= n; i++) { const t = i / n * 6.2832, p = C(t), q = norm(add(C(t + 0.02), C(t - 0.02), -1)), a = norm(cross(q, [0.1, 0.2, 1])), b = cross(q, a), g = ph + t * 1.0; P.push(W(add(add(p, a, Math.cos(g) * k * 0.56), b, Math.sin(g) * k * 0.56))); }
    rope(H, P, k * w * 1.35, k * w * 1.35, m, t0, 110, 7, 0, 0.1); }
  // a turn drawn round its neck
  for (let i = 0; i < 3; i++) { H.owner++; const P: V3[] = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * 6.283 + 0.4; P.push(W([Math.cos(a) * r * 0.42, -r * 0.88 + i * r * 0.13 + Math.sin(a) * r * 0.06, Math.sin(a) * r * 0.4])); } rope(H, P, r * 0.085, r * 0.085, i % 2 ? M.Skin : M.Tar, i % 2 ? -0.3 : 0.4, 24, 5, 0, 0.1); }
  // the ends that stand out
  for (let i = 0; i < 9; i++) { const a = R() * 6.283, d = norm([Math.cos(a), Math.sin(a), 0.5 + R() * 0.6]), p = mul(d, r * 0.72); H.owner++; rope(H, [W(p), W(add(mul(d, r * 1.05), [0, 0, 0.05])), W(add(mul(d, r * 1.25), [R() * 0.2 - 0.1, -0.12, 0.08])), W(add(mul(d, r * 1.3), [R() * 0.3 - 0.15, -0.28, 0.1]))], r * 0.055, r * 0.016, M.Skin, 0.4, 8, 4, 0, 0.12); }
  // tar that drips
  for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.5, p = W([Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, r * 0.2]); H.owner++; limb(H, p, add(p, Z, -r * (0.14 + 0.2 * R())), r * 0.05, r * 0.02, M.Tar, 1.4); }
  for (const q of T) { const d = norm(add(q, c, -1)), a = add(c, d, r * 0.6), m = add(mix(a, q, 0.5), Z, -taut * len(add(q, a, -1)) * 0.3); H.owner++; rope(H, [a, m, q], 0.072, 0.05, R() < 0.35 ? M.Tar : M.Skin, R() * 0.9 - 0.4, 12, 5, 0, 0.14); }
}

export type PileOpt = { yaw?: number; size?: number; seed?: number; look?: V3; king?: boolean; thin?: (a: number) => boolean; lean?: number; walk?: number; bare?: number; knotUp?: number; kingRun?: number; crown?: number; point?: V3 | null; hold?: V3; loose?: boolean; squeal?: boolean; tight?: number };
export type PileMade = { top: V3; knot: V3; rats: number };
/** THE PILE. `yaw`: where its open side looks (90: to the eye). `look`: where the hero stands. */
export function pile(H: Heap, at: V3, o: PileOpt = {}): PileMade {
  const g = o.size ?? 1, seed = o.seed ?? 1, R = rng(seed * 3 + 1), y0 = (o.yaw ?? 90) * Math.PI / 180, L = 1.92, kr = 0.98 * Math.sqrt(g), look = o.look ?? add(at, [5, 1.5, 0.8]);
  const top = 2.2 * g, K = add(at, [Math.cos(y0) * 0.62 * g, Math.sin(y0) * 0.62 * g, top + (o.knotUp ?? 0)]), rad = (z: number): number => { const u = cl(z / (3.0 * g), 0, 1); return g * (2.05 * (1 - u) ** 0.6 + 0.62); };
  // the dark inside, and the jars in it
  H.owner++; for (let i = 0; i < 9; i++) for (let j = 0; j < 18; j++) { const z0 = i / 9 * 2.3 * g, z1 = (i + 1) / 9 * 2.3 * g, a = j / 18 * 6.283, b = (j + 1) / 18 * 6.283, P = (z: number, w: number): V3 => add(at, [Math.cos(w) * rad(z) * 0.62, Math.sin(w) * rad(z) * 0.55, z]); H.quad(P(z0, a), P(z0, b), P(z1, b), P(z1, a), M.Hollow, 0, [Math.cos(a), Math.sin(a), 0.4], 0.8); }
  const nj = Math.round(15 * g * (1 + (o.bare ?? 0))); for (let i = 0; i < nj; i++) { const a = i * 2.4 + seed, z = (0.25 + 1.75 * ((i * 0.618) % 1)) * g, r = rad(z) * 0.74; jar(H, add(at, [Math.cos(a) * r, Math.sin(a) * r, z]), norm([R() - 0.5, R() - 0.5, 0.7]), 0.6); H.lamps.push({ p: add(at, [Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, z + 0.2]), r: 0.95, k: 0.75 }); }
  // those underneath: backs in the dark, crosswise, that fill him
  for (const [z0, m] of [[0.35, 8], [0.95, 7], [1.5, 6]] as const) for (let i = 0; i < (g < 0.6 ? m - 2 : m); i++) { if (z0 > 1.7 * g) continue; const a = y0 + (i + 0.5 * (z0 > 0.6 ? 1 : 0) + R() * 0.4) / m * 6.283, l = L * 0.95, r = rad(z0) * 0.68, dr = i % 2 ? 1 : -1, tilt = (R() - 0.5) * 0.9, sp = [0.34, 0.18, 0, -0.18, -0.36].map((d): V3 => { const aa = a + dr * d * l / Math.max(0.8, r); return add(at, [Math.cos(aa) * r, Math.sin(aa) * r, Math.max(0.2, z0 * Math.min(1, g + 0.15) + d * tilt * l)]); }); if (o.thin?.(a)) continue; trueRat(H, sp, norm([Math.cos(a), Math.sin(a), 0.6]), l, { coat: Math.floor(R() * 3) as Coat, seed: 300 + i + Math.round(z0 * 10), tone: -0.9, legs: 'none', fat: 1.15, tail: null }); }
  // the rats, in tiers: rump and tail to the middle, the head out and down, no two alike
  const tiers: readonly (readonly [number, number, number])[] = g > 0.85 ? [[0.0, 11, 0], [0.78, 9, 0.35], [1.5, 7, 0.1], [2.12, 5, 0.5]] : g > 0.6 ? [[0.0, 9, 0], [0.75, 7, 0.35], [1.35, 5, 0.1]] : [[0.0, 7, 0], [0.7, 5, 0.35]], tails: V3[] = []; let n = 0;
  for (const [z0, m, off] of tiers) for (let i = 0; i < m; i++) {
    const a = y0 + (i + off + (R() - 0.5) * 0.36) / m * 6.283, se = Math.floor(R() * 999), da = Math.atan2(Math.sin(a - y0), Math.cos(a - y0)); if (o.thin?.(a)) continue;
    if ((z0 > 1.9 && Math.abs(da) < 1.0) || (z0 > 1.3 * g && z0 < 1.9 && Math.abs(da) < 0.3 && g > 0.6)) continue; // (the pile parts before the knot)
    // its way over the mound: mostly down and out, some slantwise, some across; the neck lifts, the head looks at the hero if he can be seen
    const sl = (i % 3 === 0 ? 0.25 : i % 3 === 1 ? 0.95 : -0.85) + (R() - 0.5) * 0.4, l = L * (0.92 + 0.16 * R()), low = z0 === 0, zc = z0 + (R() - 0.5) * 0.16 * g + (low ? 0.24 : 0.28);
    const S = (d: number): V3 => { // (d: how far along it, from the middle of its body toward its head)
      const z = Math.max(low ? 0.25 : 0.2, zc - (low ? d * 0.12 : d * Math.cos(sl) * 0.62)), aa = a + Math.sin(sl) * d / Math.max(0.9, rad(zc)), r = rad(z) * 0.92 + (low ? d * Math.cos(sl) * 0.75 : d * Math.cos(sl) * 0.42 + 0.0) + 0.1; return add(at, [Math.cos(aa) * r, Math.sin(aa) * r, z]); };
    const out: V3 = [Math.cos(a), Math.sin(a), 0], sp = [add(S(0.36 * l), Z, low ? 0.12 : 0.2), add(S(0.2 * l), Z, 0.07), S(0.02 * l), S(-0.17 * l), S(-0.36 * l)], up = norm(add(out, Z, low ? 1.6 : 0.8));
    let hd = norm(add(look, sp[0], -1)); const nat = norm(add(add(sp[0], sp[1], -1), out, 0.25)); hd = dot(hd, out) > -0.15 ? norm(add(mul(nat, 0.75), hd, 0.9)) : norm(add(nat, out, 0.4)); hd = norm([hd[0], hd[1], cl(hd[2], -0.14, 0.4)]);
    const rump = sp[4], kd = add(K, add(rump, K, -1), 0.28), md = add(mix(rump, kd, 0.5), add(mul(out, 0.22), Z, 0.12));
    trueRat(H, sp, up, l, { coat: (se % 3) as Coat, seed: se, head: hd, open: o.squeal ? 0.75 : 0.15 + 0.6 * R() * R(), legs: low ? 'dig' : 'cling', tail: o.loose ? [add(rump, [0, 0, -0.1]), add(add(rump, out, -0.3), [R() * 0.6 - 0.3, R() * 0.5, 0.35]), add(add(rump, out, -0.2), [R() * 1.4 - 0.7, R() * 0.9 - 0.2, 0.55 + 0.3 * R()])] : [md, kd], tailR: 0.036, tone: 0.25, wet: se % 4 === 0 }); n++; tails.push(kd);
  }
  if (o.loose) for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, d: V3 = [Math.cos(a), Math.sin(a), 0], c = add(at, [Math.cos(a + 1) * 0.35, Math.sin(a + 1) * 0.35, 2.0 * g + i * 0.16]); trueRat(H, [0.34, 0.18, 0, -0.18, -0.36].map((x, k): V3 => add(add(c, d, x * L), Z, [0.06, 0.1, 0.1, 0.02, -0.12][k])), Z, L, { coat: (i % 3) as Coat, seed: 80 + i, open: 0.3, tone: 0.3 }); }
  if (!o.loose) knot(H, K, kr, norm([Math.cos(y0), Math.sin(y0), 0.5]), [], seed);
  const seat = add(K, Z, kr * 0.92), kf: V3 = norm([look[0] - at[0], look[1] - at[1] + 1.2, 0]);
  if (o.king !== false) littleKing(H, seat, kf, { L: 1.45, point: o.point ?? null, crown: o.crown, hold: o.hold });
  return { top: seat, knot: K, rats: n };
}

/** HE WALKS: the pile rolls over itself. The rats go round it as a track goes round its wheels: up at the back, over the top, down before
 *  it and under. `ph` 0 to 1: one rat's place further. One pale one can be followed. */
export function walks(H: Heap, at: V3, way: V3, ph: number, seed = 1): void {
  const f = norm([way[0], way[1], 0]), s: V3 = [-f[1], f[0], 0], R = rng(seed), L = 1.85, lanes: readonly (readonly [number, number, number])[] = [[-2.2, 0.5, 5], [-1.6, 0.8, 6], [-0.85, 1, 7], [0.95, 0.98, 7], [1.65, 0.74, 6], [2.25, 0.46, 5]], W = (x: number, y: number, z: number): V3 => add(add(add(at, f, x), s, y), Z, z), sway = Math.sin(ph * 6.283) * 0.12;
  // the line they go round, seen from the side: long at the foot, leaning a little into its way
  const prof: V3[] = [[-3.0, 0.22, 0], [-2.35, 0.9, 0], [-1.45, 1.75, 0], [-0.1, 2.28 + sway, 0], [1.35, 1.95, 0], [2.4, 1.05, 0], [3.05, 0.25, 0]];
  H.owner++; for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const P = (u: number, v: number): V3 => { const q = along(prof, u), y = (v - 0.5) * 2; return W(q[0] * 0.62, y * 1.9, q[1] * 0.74 * (1 - 0.62 * y * y)); }; H.quad(P(i / 12, j / 6), P((i + 1) / 12, j / 6), P((i + 1) / 12, (j + 1) / 6), P(i / 12, (j + 1) / 6), M.Hollow, 0, Z, 0.4); }
  for (let i = 0; i < 12; i++) { const x = -1.9 + (i % 6) * 0.75, y = i < 6 ? 1.45 : -1.4, z = 0.3 + ((i * 0.618) % 1) * 0.9 * (1 - Math.abs(x) / 3); jar(H, W(x, y, z), norm([R() - 0.5, R() - 0.5, 0.6]), 0.58); H.lamps.push({ p: W(x, y * 1.25, z + 0.2), r: 1.0, k: 0.7 }); }
  for (const [j, [y1, hi, per]] of lanes.entries()) for (let i = 0; i < per; i++) {
    const y = y1 + (R() - 0.5) * 0.62, up1 = (R() - 0.35) * 0.3, place = (i + ph + (j % 2) * 0.5 + (R() - 0.5) * 0.62) / per, u0 = place - Math.floor(place), l = L * (0.93 + 0.14 * R()), one = j === 3 && i === 1, se = i * 7 + j * 31 + seed, tw = (R() - 0.5) * 1.5, wd = 0.55 + 0.45 * hi, Q = (u: number): V3 => { const q = along(prof, cl(u, 0, 1)); return [q[0] * wd, 0.2 + (q[1] - 0.2) * hi, 0]; };
    const du = 0.092 / wd, at2 = (u: number, d: number): V3 => { const q = Q(u); return W(q[0], y + tw * d, q[1] + 0.12 + up1 + Math.max(0, d - 0.4) * 0.28); }, sp = [2, 1, 0, -1, -2].map(k => at2(u0 + k * du * 0.5, k * 0.5)), nn = (u: number): V3 => { const a = Q(u + 0.05), b = Q(u - 0.05), t = norm([a[0] - b[0], a[1] - b[1], 0]); return norm(add(add(mul(f, -t[1]), Z, Math.max(0.2, t[0])), s, y * 0.45)); }, n0 = nn(u0), foot = u0 < 0.1 || u0 > 0.88;
    // (who is just going under or coming up is only half there: he lies low at the foot of it)
    if (len(add(sp[0], sp[4], -1)) < 0.35 * l) { const end = u0 > 0.5 ? 1 : -1, c = Q(u0 > 0.5 ? 1 : 0); for (let k = 0; k < 5; k++) sp[k] = W(c[0] + end * (end > 0 ? (2 - k) * 0.17 * l - 0.1 : (k - 2) * 0.17 * l + 0.1), y + tw * (k - 2) * 0.2, 0.24); }
    const K = W(0, 0.55, 2.3), rump = sp[4]; trueRat(H, sp, n0, l, { coat: one ? 2 : ([0, 1, 0, 2, 1][Math.floor(R() * 5)] as Coat), seed: se, tone: one ? 2.1 : 0.1, legs: foot ? 'dig' : 'cling', head: norm(add(norm(add(sp[0], sp[1], -1)), [(R() - 0.5) * 0.8, 0.5 * R(), 0.25], 1)), open: 0.12 + 0.4 * R() * R(), tail: [add(mix(rump, K, 0.4), Z, 0.05), mix(rump, K, 0.8)], tailR: 0.032 });
  }
  const K = W(0, 0.62, 2.28 + sway); knot(H, K, 0.92, norm(add([0, 1, 0.6], f, 0.1)), [], seed); littleKing(H, add(K, Z, 0.85), f, { L: 1.45, lean: 0.06 * Math.sin(ph * 6.283 + 1) });
}
/** A STRING OF RATS tied tail to tail, swung like a flail along `P`, their teeth first. */
export function flail(H: Heap, P: V3[], n: number, o: { seed?: number; slack?: boolean; ball?: boolean } = {}): void {
  const seed = o.seed ?? 1, L = 1.7; H.owner++; rope(H, P, 0.105, 0.07, M.Skin, 0.3, 34, 6, 1.5, 0.16);
  for (let i = 0; i < n; i++) { const u = (i + 0.75) / (n + 0.1), c = along(P, u), t = norm(add(along(P, Math.min(1, u + 0.04)), along(P, Math.max(0, u - 0.04)), -1)), side = norm(cross(Z, t)), y = i === n - 1 ? 0 : (i % 2 ? 1 : -1), Q = (x: number, w: number, z: number): V3 => add(add(add(c, t, x * L), side, y * w * L), Z, z * L);
    H.owner++; for (let k = 0; k < 2; k++) rope(H, [Q(-0.03 + k * 0.03, 0.05, 0.03), Q(-0.01 + k * 0.03, 0, 0.055), Q(0.0 + k * 0.03, -0.05, -0.03)], 0.06, 0.06, M.Tar, 0.8, 5, 5);
    const lz = o.slack ? 0.06 : 0; trueRat(H, [Q(0.68, 0.26, lz), Q(0.55, 0.24, lz + 0.03), Q(0.38, 0.19, lz + 0.03), Q(0.22, 0.12, lz + 0.02), Q(0.08, 0.05, lz)], norm(add(Z, side, y * 0.4)), L, { coat: ((i + seed) % 3) as Coat, seed: seed + i * 5, legs: o.slack ? 'dig' : 'air', open: o.slack ? 0.3 : 0.8, tail: null, tone: 0.3, head: norm(add(add(t, side, y * 0.25), Z, 0.05)) }); }
}
/** THE STAR: they want to go three ways at once; every tail is drawn tight and the knot hangs bare in the middle of them. `r`: how far out. */
export function star(H: Heap, at: V3, r: number, o: { seed?: number; z?: number; ways?: number[]; per?: number; king?: boolean } = {}): V3 {
  const seed = o.seed ?? 1, R = rng(seed + 5), K = add(at, Z, o.z ?? 1.25), L = 1.75, T: V3[] = [], per = o.per ?? 8;
  for (const [w, d0] of (o.ways ?? [195, -28, 78]).entries()) for (let i = 0; i < per; i++) { const row = i < 3 ? 0 : i < 6 ? 1 : 2, k = i < 3 ? i - 1 : i < 6 ? i - 4 : i - 6.5, a = d0 * Math.PI / 180 + k * (row === 2 ? 0.2 : 0.27) * (3.2 / (r + row * 0.7)) + (R() - 0.5) * 0.06, rr = r + row * 1.25 + (R() - 0.5) * 0.35, d: V3 = [Math.cos(a), Math.sin(a), 0], l = L * (0.93 + 0.14 * R()), Q = (x: number, z: number): V3 => add(add(add(at, d, rr + x * l), Z, z * l), [0, 0, 0]), se = w * 40 + i * 7 + seed;
    trueRat(H, [Q(0.34, 0.14), Q(0.19, 0.13), Q(0.02, 0.17), Q(-0.17, 0.22), Q(-0.36, 0.24)], Z, l, { coat: (se % 3) as Coat, seed: se, legs: 'dig', open: 0.75, head: norm(add(d, Z, 0.12 + 0.2 * R())), tone: 0.25, tail: null }); T.push(Q(-0.37, 0.24)); }
  knot(H, K, 0.95, [0.12, 0.85, 0.45], T, seed, 0.02);
  if (o.king !== false) littleKing(H, add(K, Z, 0.84), [0.8, 0.6, 0], { L: 1.45, lean: 0.24, hold: add(K, [0.5, 0.75, 0.55]) });
  return K;
}

export type KingPose = { do: 'sit' | 'shout' | 'run' | 'back' | 'look'; run?: number; crown?: boolean; f: V3 };
/** THE LITTLE KING in the same fur as his rats: pale, hunched, a scrap of red curtain on his back, two round ears that push his crown up. */
export function rider(H: Heap, c: V3, o: KingPose): void {
  const f = norm([o.f[0], o.f[1], 0]), s: V3 = [-f[1], f[0], 0], L = 1.62, P = (x: number, y: number, z: number): V3 => add(add(add(c, f, x * L), s, y * L), Z, z * L); let hc: V3, hf: V3, up: V3 = Z;
  if (o.do === 'run') {
    const g = 0.18 + Math.abs(Math.sin((o.run ?? 0) * 6.283)) * 0.03; trueRat(H, [P(0.28, 0, g + 0.04), P(0.14, 0, g + 0.05), P(-0.02, 0, g + 0.05), P(-0.2, 0, g + 0.05), P(-0.4, 0, g)], Z, L, { coat: 3, legs: 'run', run: o.run ?? 0, seed: 5, open: 0.15 });
    cape(H, [P(0.17, 0, g + 0.13), P(0.0, 0, g + 0.21), P(-0.2, 0, g + 0.23), P(-0.46, 0, g + 0.24)], s, 0.2 * L, 0.28 * L); hc = P(0.39, 0, g + 0.08); hf = f;
  } else if (o.do === 'back') { trueRat(H, [P(0.3, 0, 0.17), P(0.15, 0, 0.15), P(-0.05, 0, 0.15), P(-0.25, 0, 0.16), P(-0.42, 0, 0.17)], [0.15, 0.5, -0.85], L, { coat: 3, legs: 'air', seed: 5, open: 0.6 }); return; }
  else {
    const hi = o.do === 'shout' ? 0.1 : 0; hf = norm(add(f, Z, o.do === 'shout' ? 0.25 : -0.12)); if (o.do === 'look') hf = norm(add(hf, s, 0.9));
    trueRat(H, [P(0.13, 0, 0.5 + hi), P(0.05, 0, 0.44 + hi), P(-0.07, 0, 0.34 + hi * 0.5), P(-0.11, 0, 0.2), P(-0.04, 0, 0.05)], norm(add(mul(f, -1), Z, 0.35)), L, { coat: 3, legs: 'none', seed: 5, open: o.do === 'shout' ? 0.85 : 0.2, head: hf, fat: 1.12, tail: [P(-0.26, 0.1, 0.03), P(-0.42, 0.26, 0.04), P(-0.34, 0.46, 0.0)] });
    for (const y of [-1, 1]) { H.owner++; limb(H, P(0, y * 0.1, 0.1), P(0.18, y * 0.16, 0.15), 0.1 * L, 0.06 * L, M.Pale, 0); limb(H, P(0.18, y * 0.16, 0.15), P(0.15, y * 0.17, 0.02), 0.04 * L, 0.03 * L, M.Pale, -0.4); limb(H, P(0.13, y * 0.17, 0.02), P(0.32, y * 0.19, 0.015), 0.034 * L, 0.022 * L, M.Skin, 0.8);
      const a = P(0.08, y * 0.13, 0.36 + hi), b = o.do === 'shout' && y > 0 ? P(0.5, 0.12, 0.5) : P(0.27, y * 0.1, 0.24); H.owner++; limb(H, a, mix(a, b, 0.55), 0.052 * L, 0.036 * L, M.Pale, 0.3); limb(H, mix(a, b, 0.55), b, 0.033 * L, 0.024 * L, M.Skin, 0.8); }
    cape(H, [P(0.06, 0, 0.55 + hi), P(-0.1, 0, 0.5 + hi), P(-0.25, 0, 0.28), P(-0.32, 0, 0.03)], s, 0.18 * L, 0.27 * L); hc = add(P(0.13, 0, 0.5 + hi), hf, 0.09 * L); up = norm(add(Z, f, -0.1));
  }
  if (o.crown !== false) crown(H, add(add(hc, up, 0.135 * L), hf, -0.05 * L), norm(add(up, f, -0.2)), f, 0.145 * L);
}
