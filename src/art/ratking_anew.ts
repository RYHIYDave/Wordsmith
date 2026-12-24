// THE RAT KING DRAWN ANEW (floor 12): one enormous rat, crouched, made of thirty to forty real ones that hold one another; the small mean
// king with the crown rides on his head. Numbers in, colours out (tools/ratking_anew_page.ts draws his pages with it). Nothing of the game
// reads this file yet.
//   HOW HE IS BUILT: every part of him (trunk, head, legs, the wheel, the tower) is a path with a thickness (`Tube`). Over it goes his PELT
//   (`pelt`): broad flat planes of fur. In it rats lie along its grain (`cover`, soft), in the great form's own light, so that only an ear,
//   a foot, a tail breaks the line; a handful at his edges stand out whole. Every one is the same rat (`rat`). Between his ribs HONEY LIGHT:
//   the lamp jars he swallowed. Where many are gone the jars themselves are seen (`hollow`).
//   HOW HE IS PAINTED: as the salt worm (salt_worm.ts): a true solid of flat pieces seen as the game's camera sees, one light from the
//   upper left with its own shadow, seven tones a coat that turn violet as they darken, no smoothing. Each piece answers half to its own
//   face and half to the great shape it lies on: so from afar he is ONE rat.
// Measures: tiles. a: across the screen to the right; b: along the ground toward the eye; z: up.
export type V3 = readonly [number, number, number];
export type RGB = readonly [number, number, number];
export const PXA = 45.255, PXB = 22.627, PXZ = 39.192;
export const add = (p: V3, q: V3, k = 1): V3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
export const sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
export const mul = (p: V3, k: number): V3 => [p[0] * k, p[1] * k, p[2] * k];
export const dot = (p: V3, q: V3): number => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
export const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
export const len = (p: V3): number => Math.hypot(p[0], p[1], p[2]);
export const norm = (p: V3): V3 => mul(p, 1 / (len(p) || 1));
export const mix = (p: V3, q: V3, k: number): V3 => add(mul(p, 1 - k), q, k);
const cl = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const rng = (s: number): (() => number) => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ramp = (s: string): RGB[] => s.split(' ').map(hex);

export const LIGHT = norm([-0.66, 0.26, 0.72]);
const EYE: V3 = [0, Math.sqrt(3) / 2, 0.5];

export const enum M { Umber, Slate, Ash, Soot, Skin, Ivory, Crown, Pale, Hollow, Honey, Glass, Ink, Iron, Wine, Water, Brick, Rust, Tar, FurB, FurF, FurL }
const RAMPS: RGB[][] = [
  ramp('#120e1f #221b31 #373046 #524a5e #746c7c #9d959e #cbc4c2'),
  ramp('#0d0d1e #1a1a2f #2c2e44 #454a5f #656c80 #929aa8 #c6ccd2'),
  ramp('#19141f #2e2733 #4b4249 #6d6361 #978b80 #c0b5a4 #e6dcc8'),
  ramp('#0a0918 #131226 #1f1f38 #30324c #494d66 #6a7086 #959dae'),
  ramp('#1c0f20 #341c2f #543240 #7b4e54 #a2726c #c89c8e #e8cab6'),
  ramp('#2e2030 #56402f #8a6a3c #bd9a50 #e2c678 #f5e4a8 #fff8dc'),
  ramp('#1d1220 #3a2230 #6a412a #a06d2c #d2a040 #f3d271 #fff3bc'),
  ramp('#1f1a30 #3a334b #5d5569 #8a8288 #b5ada6 #dcd4c5 #fbf4e2'),
  ramp('#07060f #0a0814 #0e0b1a #130f20 #191426 #20182c #281e32'),
  ramp('#4a1f1c #7d3c1a #b8661e #e2932e #f8c152 #ffe08a #fff4c8'),
  ramp('#14201f #20332f #35514a #587a68 #8ba88a #c6d6ac #f4f4d4'),
  ramp('#05040b #07060f #0a0813 #0d0b18 #110e1d #151122 #1a1528'),
  ramp('#0d0c1a #181728 #28283b #3e3f54 #5a5c70 #7d8090 #a8abb4'),
  ramp('#1a0a1a #321025 #511a2c #762834 #99403f #b96452 #d99578'),
  ramp('#0a1b24 #0e292e #15393a #24544a #46786a #8fae95 #e0e6cb'),
  ramp('#160d1d #2b1a2a #442836 #63393a #8a5238 #b8783e #dfa656'),
  ramp('#150c18 #2a1822 #46292c #684037 #8d5e46 #b48660 #dbb78d'),
  ramp('#09060d #150d16 #261720 #3f272b #6b4742 #ad8274 #f0d3bd'),
  // (a rat's back, flank and belly, whichever coat it wears: what is baked; ratking_pile.ts coatInks says the colours)
  ramp('#0a0918 #131226 #1f1f38 #30324c #494d66 #6a7086 #959dae'), ramp('#0d0d1e #1a1a2f #2c2e44 #454a5f #656c80 #929aa8 #c6ccd2'), ramp('#120e1f #221b31 #373046 #524a5e #746c7c #9d959e #cbc4c2'),
];
const HONEY = RAMPS[M.Honey];

type Tri = { p: [V3, V3, V3]; n: V3; m: M; t: number; o: number; b: number; g: number; q: boolean };
export type Lamp = { p: V3; r: number; k: number };

/** A heap of flat pieces, built up and then painted once. `at` stamps what follows with the floor line it stands on (who is before whom). */
export class Heap {
  tris: Tri[] = [];
  lamps: Lamp[] = [];
  owner = 1;
  base = 0;
  /** what follows gives itself up to the great form: hardly a seam round it */
  soft = false;
  xf: ((p: V3) => V3) | null = null;
  /** `n`: the great shape's own way out there; `k`: how much the piece listens to it. `t`: tones up or down. `g`: how much it glows itself. */
  tri(a: V3, b: V3, c: V3, m: M, t = 0, n?: V3, k = 0, g = 0): void {
    let f = norm(cross(sub(b, a), sub(c, a)));
    if (n && dot(f, n) < 0 && k >= 0) f = mul(f, -1);
    const s = n && k > 0 ? norm(add(mul(f, 1 - k), n, k)) : f;
    this.tris.push({ p: [a, b, c], n: s, m, t, o: this.owner, b: this.base, g, q: this.soft });
  }
  quad(a: V3, b: V3, c: V3, d: V3, m: M, t = 0, n?: V3, k = 0, g = 0): void { this.tri(a, b, c, m, t, n, k, g); this.tri(a, c, d, m, t, n, k, g); }
}

/** A path through points, as smooth as a back (Catmull-Rom). */
export function along(P: readonly V3[], u: number): V3 {
  const n = P.length - 1, x = cl(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i;
  const p1 = P[i], p2 = P[i + 1], p0 = P[i - 1] ?? add(p1, sub(p2, p1), -1), p3 = P[i + 2] ?? add(p2, sub(p2, p1), 1);
  const c = (k: 0 | 1 | 2): number => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * f * f * f);
  return [c(0), c(1), c(2)];
}
const lerpA = (A: readonly number[], u: number): number => { const x = cl(u) * (A.length - 1), i = Math.min(A.length - 2, Math.floor(x)), f = x - i, g = f * f * (3 - 2 * f); return A[i] * (1 - g) + A[i + 1] * g; };

export type RatOpt = { coat?: M; tail?: V3[] | null; run?: number; cling?: boolean; bite?: boolean; k?: number; fat?: number; dead?: boolean; tone?: number; tailLen?: number; seed?: number; eye?: boolean; crown?: number; big?: boolean; g?: number; tidy?: boolean; noLegs?: boolean; noEars?: boolean; fine?: boolean; flat?: boolean; soft?: boolean; sleek?: boolean };
// (how thick a rat is from nose to rump, and how high its back stands: shares of its length)
const FAT0 = [0.03, 0.068, 0.112, 0.128, 0.112, 0.152, 0.208, 0.24, 0.2, 0.07];
const AT0 = [0, 0.05, 0.13, 0.215, 0.3, 0.42, 0.59, 0.77, 0.92, 1];
// (and how its back humps behind the neck)
const HUMP = (u: number): number => u < 0.3 ? 0 : 0.075 * Math.sin((u - 0.3) / 0.7 * Math.PI);
/** ONE RAT: `sp` its spine from the nose to the rump, `up` its own way up at each end of it. */
export function rat(H: Heap, sp: readonly V3[], up: V3 | ((u: number) => V3), L: number, o: RatOpt = {}): void {
  const twice = (A: number[]): number[] => A.flatMap((v, i) => i ? [(A[i - 1] + v) / 2, v] : [v]), AT = o.fine ? twice(AT0) : AT0, FAT = o.fine ? twice(FAT0) : FAT0, q2 = o.fine ? 2 : 1;
  const R = rng((o.seed ?? 1) * 7 + 3), coat = o.coat ?? M.Umber, k = o.k ?? 0.35, fat = o.fat ?? 1, big = o.big === true;
  const U = typeof up === 'function' ? up : (): V3 => up as V3;
  H.owner++; const was = H.soft; H.soft = o.soft === true;
  const SD = big ? 10 : 7, ring: V3[][] = [], back: V3[][] = [], C: V3[] = [], T: V3[] = [], S: V3[] = [], N: V3[] = [];
  const nR = AT.length;
  for (let i = 0; i < nR; i++) {
    const u = AT[i], c0 = along(sp, u), t = norm(sub(along(sp, Math.min(1, u + 0.04)), along(sp, Math.max(0, u - 0.04))));
    let n = U(u); n = norm(add(n, t, -dot(n, t))); const s = norm(cross(t, n));
    const c = add(c0, n, (o.flat ? 0 : HUMP(u)) * L * fat); C.push(c); T.push(t); S.push(s); N.push(n);
    const mk = (f: number): V3[] => { const q: V3[] = []; for (let j = 0; j < SD; j++) { const a = (j + 0.5) / SD * Math.PI * 2, w = FAT[i] * L * fat * f, h = w * (Math.cos(a) > 0 ? 1.12 : 0.8); q.push(add(add(c, s, Math.sin(a) * w), n, Math.cos(a) * h)); } return q; };
    ring.push(mk(1)); back.push(mk(1.13));
  }
  const pat = Math.floor(R() * 4);
  for (let i = 0; i < nR - 1; i++) for (let j = 0; j < SD; j++) {
    const j2 = (j + 1) % SD, a = (j + 1) / SD * Math.PI * 2, top = Math.cos(a), out = norm(add(mul(S[i], Math.sin(a)), N[i], Math.cos(a)));
    const rag = o.sleek ? 0.3 : i > 2 * q2 && i < nR - 2 ? 1 : 0.5;
    // (each plate's hinder edge stands off a little over the next: a pelt of shingles, not a balloon)
    const p2 = mix(ring[i + 1][j], back[i + 1][j], rag * (0.5 + R())), p3 = mix(ring[i + 1][j2], back[i + 1][j2], rag * (0.5 + R()));
    const belly = top < -0.45, t = (o.tone ?? 0) + (belly ? 0.5 : top > 0.7 && pat === 1 ? -0.9 : 0) + (R() - 0.5) * 0.85 + (i < 2 * q2 ? 0.4 : 0);
    const mm = i < q2 ? M.Skin : coat;
    H.quad(ring[i][j], p2, p3, ring[i][j2], mm, t, k > 0 ? norm(add(mul(out, 0.8), U(AT[i]), 0.6)) : out, k, 0);
    if (rag === 1 && top > 0.1 && R() < 0.4) { // (a tuft, torn off the line of the back)
      const m0 = mix(p2, p3, 0.5), tip = add(add(m0, T[i], L * (0.05 + 0.05 * R())), out, L * (0.028 + 0.03 * R()));
      H.tri(p2, tip, p3, coat, t + 0.3, out, k);
    }
  }
  // the head's own things
  const hd = 2 * q2, h3 = 3 * q2, W = FAT[hd] * L * fat;
  for (const s of o.noEars ? [] : [-1, 1]) {
    // (a round ear, thin and rosy)
    const en = norm(add(add(mul(T[h3], -0.55), S[h3], s * 0.65), N[h3], 0.35)), er = W * (o.tidy ? 0.74 : 0.86), ec = add(add(C[h3], S[h3], s * W * 0.8), N[h3], W * 0.95 + er * 0.35), ex = norm(cross(en, [T[h3][0], T[h3][1], T[h3][2]])), ey = norm(cross(ex, en)), rim: V3[] = [];
    for (let q = 0; q < 8; q++) rim.push(add(add(ec, ex, Math.cos(q * 0.785 + 0.4) * er), ey, Math.sin(q * 0.785 + 0.4) * er));
    const inr = rim.map(v => add(mix(v, ec, 0.34), en, 0.012 * L)), nn = add(N[h3], S[h3], s * 0.5);
    for (let q = 1; q < 7; q++) { H.tri(rim[0], rim[q], rim[q + 1], M.Skin, (o.tidy ? -0.4 : 0.1) + (q % 2) * 0.3, nn, k * 0.5); H.tri(inr[0], inr[q], inr[q + 1], M.Skin, (o.tidy ? -0.9 : -0.5), nn, k * 0.5); }
    if (o.eye !== false) {
      const q = add(add(C[hd], S[hd], s * W * 0.86), N[hd], W * 0.52), r = W * (big ? 0.24 : 0.36);
      H.quad(add(q, T[hd], -r), add(q, N[hd], r), add(q, T[hd], r), add(q, N[hd], -r), M.Ink, 0, S[hd], 0);
      const qq = add(add(q, S[hd], s * r * 0.3), T[hd], -r * 0.25);
      if (!o.dead) H.quad(add(qq, T[hd], -r * 0.42), add(qq, N[hd], r * 0.5), add(qq, T[hd], r * 0.42), add(qq, N[hd], -r * 0.42), M.Pale, 4.5, mul(S[hd], s), 0, 1);
    }
  }
  if (o.bite) { // (his two teeth, long and yellow)
    const j0 = add(C[q2], N[q2], -0.05 * L); for (const s of [-0.4, 0.4]) { const a = add(j0, S[1], s * 0.05 * L); H.tri(add(a, S[1], -0.018 * L), add(a, S[1], 0.018 * L), add(add(a, N[1], -0.1 * L), T[1], -0.01 * L), M.Ivory, 0.6, mul(T[1], -1), 0); }
  }
  // legs (a rat in the heap tucks its feet in and keeps its colour, so that ears and noses are what one sees)
  const G = -0.17 * L * fat;
  const FM = o.tidy ? coat : M.Skin;
  if (!o.noLegs) for (const [i, f, back2] of [[5 * q2, 0, 0], [7 * q2, 1, 1]] as const) for (const s of [-1, 1]) {
    const ph = o.run === undefined ? 0 : Math.sin(o.run * Math.PI * 2 + (f ? Math.PI : 0) + (s > 0 ? 0.5 : 0));
    const lift = o.run === undefined ? 0 : Math.max(0, Math.cos(o.run * Math.PI * 2 + (f ? Math.PI : 0) + (s > 0 ? 0.5 : 0))) * 0.07 * L;
    const hip = add(add(C[i], S[i], s * FAT[i] * L * fat * 0.75), N[i], -0.02 * L);
    let foot: V3, knee: V3;
    if (o.dead) { foot = add(add(hip, N[i], 0.2 * L), S[i], s * 0.05 * L); knee = add(add(hip, N[i], 0.1 * L), S[i], s * 0.12 * L); }
    else if (o.cling) { foot = add(add(add(hip, S[i], s * (o.tidy ? 0.07 : 0.13) * L), T[i], (f ? 0.12 : -0.13) * L), N[i], G * 0.7); knee = add(mix(hip, foot, 0.5), N[i], 0.05 * L); }
    else { foot = add(add(add(hip, S[i], s * 0.05 * L), T[i], (o.run === undefined ? (f ? 0.02 : -0.05) : -ph * 0.23) * L), N[i], G + 0.02 * L + lift); knee = add(add(mix(hip, foot, 0.5), T[i], (f ? -0.09 : 0.05) * L), S[i], s * 0.03 * L); }
    limb(H, hip, knee, (back2 ? 0.085 : 0.055) * L, 0.04 * L, coat, (o.tone ?? 0) - 0.3, N[i], k);
    limb(H, knee, foot, 0.04 * L, 0.024 * L, back2 ? coat : FM, 0, N[i], k);
    const toe = add(foot, T[i], -(f ? 0.11 : 0.07) * L); limb(H, foot, toe, 0.026 * L, 0.03 * L, FM, 0.4, N[i], k);
  }
  // tail
  if (o.tail !== null) {
    const TL = (o.tailLen ?? 0.95) * L, r0 = C[nR - 1], q: V3[] = o.tail ? [r0, ...o.tail] : [r0];
    if (!o.tail) { const w = (R() - 0.5) * 1.1; for (let i = 1; i <= 4; i++) q.push(add(add(add(r0, T[nR - 1], TL * i / 4), S[nR - 1], Math.sin(i * 1.3 + w * 3) * 0.13 * TL), N[nR - 1], o.cling ? -0.03 * L : -0.05 * L * Math.min(i, 2))); }
    rope(H, q, (o.tidy ? 0.03 : 0.038) * L, 0.012 * L, M.Skin, (o.tone ?? 0) - (o.tidy ? 0.9 : 0.1), 10, 4);
  }
  H.soft = was;
}
export function limb(H: Heap, a: V3, b: V3, r0: number, r1: number, m: M, t = 0, n?: V3, k = 0): void {
  const T = norm(sub(b, a)); let S = cross(T, [0, 0, 1]); if (len(S) < 0.1) S = [1, 0, 0]; S = norm(S); const N = cross(S, T), A: V3[] = [], B: V3[] = [];
  for (let j = 0; j < 5; j++) { const g = j / 5 * Math.PI * 2, d = add(mul(S, Math.cos(g)), N, Math.sin(g)); A.push(add(a, d, r0)); B.push(add(b, d, r1)); }
  for (let j = 0; j < 5; j++) { const g = (j + 0.5) / 5 * Math.PI * 2, d = add(mul(S, Math.cos(g)), N, Math.sin(g)), j2 = (j + 1) % 5; H.quad(A[j], B[j], B[j2], A[j2], m, t, n ? norm(add(d, n, k * 0.7)) : d, 0.4); }
  for (let j = 1; j < 4; j++) H.tri(B[0], B[j], B[j + 1], m, t, T, 0);
}
export function rope(H: Heap, P: readonly V3[], r0: number, r1: number, m: M, t = 0, n = 14, sd = 5, tw = 0, ringed = 0.35): void {
  let pr: V3[] | null = null, pd: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, c = along(P, u), T = norm(sub(along(P, Math.min(1, u + 0.02)), along(P, Math.max(0, u - 0.02)))); let S = cross(T, [0.01, 0.02, 1]); S = norm(S); const N = cross(S, T), r = r0 + (r1 - r0) * u, q: V3[] = [], d: V3[] = [];
    for (let j = 0; j < sd; j++) { const g = (j / sd + tw * u) * Math.PI * 2, e = add(mul(S, Math.cos(g)), N, Math.sin(g)); d.push(e); q.push(add(c, e, r)); }
    if (pr) for (let j = 0; j < sd; j++) { const j2 = (j + 1) % sd; H.quad(pr[j], q[j], q[j2], pr[j2], m, t + (i % 2 ? ringed : -ringed) + (ringed < 0.3 ? 0.45 * Math.sin(i * 1.7 + j * 2.3) * Math.sin(i * 0.43 + 1) : 0), norm(add(pd[j], d[j2])), 0.5); }
    pr = q; pd = d;
  }
}

/** A path with a thickness: what the rats lie on. `w` and `h`: half as wide, half as high, along it. */
export type Tube = { P: V3[]; w: number[]; h: number[]; up?: V3 };
export type Spot = { p: V3; n: V3; t: V3; r: number };
export function onTube(Q: Tube, s: number, th: number): Spot {
  const u = cl(s), c = along(Q.P, u), t = norm(sub(along(Q.P, Math.min(1, u + 0.03)), along(Q.P, Math.max(0, u - 0.03))));
  let up = Q.up ?? [0, 0, 1] as V3; if (Math.abs(dot(up, t)) > 0.94) up = [0.3, 1, 0]; up = norm(add(up, t, -dot(up, t))); const sd = norm(cross(t, up)), w = lerpA(Q.w, u), h = lerpA(Q.h, u);
  const over = (s - u) * tubeLen(Q);
  return { p: add(add(add(c, sd, Math.sin(th) * w), up, Math.cos(th) * h), t, over), n: norm(add(mul(sd, Math.sin(th) / Math.max(w, 0.02)), up, Math.cos(th) / Math.max(h, 0.02))), t, r: (w + h) / 2 };
}
export const tubeLen = (Q: Tube): number => { let l = 0, p = Q.P[0]; for (let i = 1; i <= 20; i++) { const q = along(Q.P, i / 20); l += len(sub(q, p)); p = q; } return l; };
/** The dark hollow under the rats, and the honey light in it. `open`: how much of it is bare light, 0 to 1. */
export function hollow(H: Heap, Q: Tube, open: number, seed: number, f = 0.84, n = 14, sd = 14): void {
  const R = rng(seed + 91); H.owner++;
  const at = (i: number, j: number): V3 => { const s = onTube(Q, i / n, j / sd * Math.PI * 2), c = along(Q.P, i / n); return mix(c, s.p, f); };
  const N: number[] = []; for (let i = 0; i < 7; i++) N.push(R() * 6.28);
  for (let i = 0; i < n; i++) for (let j = 0; j < sd; j++) {
    const a = j / sd * 6.283, v = 0.5 + 0.25 * (Math.sin(i * 0.8 + N[0] + Math.sin(a * 2 + N[1])) + Math.sin(a * 3 + N[2] + i * 0.5)) + (R() - 0.5) * 0.25, o = onTube(Q, (i + 0.5) / n, (j + 0.5) / sd * 6.283).n;
    const hot = open > 0 && v < open ? (open - v) / Math.max(open, 0.2) : -1;
    H.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), hot > 0 ? M.Honey : M.Hollow, hot > 0 ? 1.6 + hot * 5 : 0, o, 0.5, hot > 0 ? 1 : 0);
  }
}
export type CoverOpt = { L: number; seed: number; dir?: number; coats?: M[]; from?: number; to?: number; belly?: number; row?: number; side?: number; wild?: number; out?: number; skip?: (s: number, th: number) => boolean; k?: number; tone?: number; bald?: number; tailLen?: number; fat?: number; lift?: number; soft?: boolean; flat?: boolean; sunk?: number; coat?: (th: number, r: number) => M };
/** RATS LAID ALONG A TUBE, their noses the way it goes (`dir` -1: the other way). Gives how many. */
export function cover(H: Heap, Q: Tube, o: CoverOpt): number {
  const R = rng(o.seed), l = tubeLen(Q), L = o.L, coats = o.coats ?? [M.Umber, M.Umber, M.Ash, M.Slate, M.Umber, M.Soot], rows = Math.max(1, Math.round(l * ((o.to ?? 1) - (o.from ?? 0)) / (L * (o.row ?? 0.74))));
  let n = 0;
  for (let i = 0; i < rows; i++) {
    const s0 = (o.from ?? 0) + (i + 0.5) / rows * ((o.to ?? 1) - (o.from ?? 0)), r = onTube(Q, s0, 0).r, m = Math.max(1, Math.round(2 * Math.PI * r / (L * (o.side ?? 0.41))));
    for (let j = 0; j < m; j++) {
      const th = ((j + (i % 2) * 0.5 + (R() - 0.5) * 0.3) / m) * Math.PI * 2, bel = Math.cos(th) < -(o.belly ?? 0.75), s = s0 + (R() - 0.5) * 0.35 * L / l, phi = (R() - 0.5) * (o.wild ?? 0.9) + (R() < 0.1 * (o.wild ?? 0.9) ? 1.2 : 0), c = o.coat ? o.coat(th, R()) : coats[Math.floor(R() * coats.length)], se = Math.floor(R() * 9999), LL = L * (0.86 + R() * 0.26);
      if (bel || (o.skip && o.skip(s, th)) || R() < (o.bald ?? 0)) continue;
      const d = o.dir ?? 1, spot = (u: number): Spot => onTube(Q, s + d * Math.cos(phi) * u * LL / l, th + Math.sin(phi) * u * LL / Math.max(r, 0.25));
      const sp: V3[] = [], ups: V3[] = [];
      for (let q = 0; q <= 6; q++) { const u = 0.5 - q / 6, e = spot(u); sp.push(add(e.p, e.n, LL * ((o.out ?? 0.02) + [0.3, 0.29, 0.2, 0.1, 0.02, -0.05, -0.1][q] * (o.lift ?? 1) - (o.sunk ?? 0)))); ups.push(e.n); }
      const tl: V3[] = []; for (let q = 1; q <= 4; q++) { const e = spot(-0.5 - q * 0.2 * (o.tailLen ?? 1)), w = Math.sin(q * 1.7 + se) * 0.09 * LL; tl.push(add(add(e.p, e.n, LL * 0.05), cross(e.n, e.t), w)); }
      rat(H, sp, u => { const x = u * 6, a = Math.min(5, Math.floor(x)); return mix(ups[a], ups[a + 1], x - a); }, LL, { coat: c, cling: true, k: o.k ?? 0.62, tail: tl, seed: se, tone: (o.tone ?? 0) + (R() - 0.5) * (o.soft ? 0.5 : 1.1), fat: o.fat ?? 1, tidy: true, soft: o.soft, flat: o.flat });
      n++;
    }
  }
  return n;
}
/** A RAT CURLED UP on a spot: his cheek, his haunch, his shoulder. `up`: out of the great shape; `ax`: where its nose lies. */
export function curled(H: Heap, c: V3, up: V3, ax: V3, L: number, o: RatOpt = {}, turn = 1, arc = 3.9): void {
  up = norm(up); const x = norm(add(ax, up, -dot(ax, up))), y = cross(up, x), r = L / arc, sp: V3[] = [], P = (g: number, rr: number, z: number): V3 => add(add(add(c, x, Math.cos(g) * rr), y, Math.sin(g) * rr), up, z);
  // (the nose lies in upon the rump: the last turn of the neck comes inward and up)
  for (let i = 0; i <= 10; i++) { const u = i / 10, inn = Math.max(0, 1 - u / 0.34); sp.push(P(turn * arc * (u + inn * 0.02), r * (1 - 0.3 * inn), L * (0.1 + 0.2 * inn))); }
  const tl: V3[] = []; for (let i = 1; i <= 7; i++) tl.push(P(turn * (arc + i * 0.36), r * (1.3 + 0.06 * i), L * (0.12 - 0.006 * i)));
  rat(H, sp, u => norm(add(up, P(turn * arc * u, 1, 0), 0)), L, { cling: false, k: 0.25, tail: tl, fat: 1.12, flat: true, sleek: true, noLegs: true, ...o });
}
/** A PELT: the great form itself, in broad flat planes that lap like shingles. `coat` by where on it. */
export function pelt(H: Heap, Q: Tube, o: { n?: number; sd?: number; seed?: number; coat: (s: number, th: number) => M; tone?: (s: number, th: number) => number; f?: number; skip?: (s: number, th: number) => boolean; k?: number }): void {
  const n = o.n ?? 9, sd = o.sd ?? 14, R = rng((o.seed ?? 1) + 400), f = o.f ?? 1, was = H.soft; H.owner++; H.soft = true;
  const P = (i: number, j: number, q: number): V3 => { const a = (j + (i % 2) * 0.5) / sd * 6.283; return mix(along(Q.P, i / n), onTube(Q, i / n, a).p, f * q); };
  for (let i = 0; i < n; i++) for (let j = 0; j < sd; j++) {
    const s = (i + 0.5) / n, th = Math.atan2(Math.sin((j + 0.75) / sd * 6.283), Math.cos((j + 0.75) / sd * 6.283)); if (o.skip?.(s, th)) continue;
    const e = onTube(Q, s, th), m = o.coat(s, th), t = (o.tone?.(s, th) ?? 0) + (R() - 0.5) * 0.7, a = P(i, j, 1.0), b = P(i, j + 1, 1.0), d = (i + 1) % 2 ? 0 : 0;
    // (the hinder edge of each lies under the one before: noses forward, fur back)
    const c = P(i + 1, j + d, 1 - 0.02), g = P(i + 1, j + 1, 1 - 0.02), tip = add(mix(add(a, e.t, -0.12), add(b, e.t, -0.12), 0.3 + R() * 0.4), e.n, 0.03 + R() * 0.04);
    H.quad(a, b, g, c, m, t, e.n, o.k ?? 0.7); H.tri(a, tip, b, m, t + 0.25, e.n, o.k ?? 0.7);
  }
  H.soft = was;
}
/** THE GREAT TAIL: tails wound into one rope. */
export function greatTail(H: Heap, P: readonly V3[], r: number, seed = 1, ends = true): void {
  const n = 46, st = 5, R = rng(seed); H.owner++;
  rope(H, P, r * 0.72, r * 0.16, M.Hollow, 1, 30, 6);
  for (let k = 0; k < st; k++) {
    H.owner++; const q: V3[] = [];
    for (let i = 0; i <= n; i++) { const u = i / n, c = along(P, u), T = norm(sub(along(P, Math.min(1, u + 0.02)), along(P, Math.max(0, u - 0.02)))), S = norm(cross(T, [0.01, 0.02, 1])), N = cross(S, T), g = (k / st + u * 4.6) * Math.PI * 2, w = r * (1 - u * 0.82) * 0.66; q.push(add(add(c, S, Math.cos(g) * w), N, Math.sin(g) * w)); }
    rope(H, q, r * 0.42, r * 0.09, M.Skin, [-0.5, 0.2, -0.9, 0.5, -0.2][k], 64, 5);
  }
  if (ends) for (let k = 0; k < 6; k++) { const u = 0.35 + k * 0.11, c = along(P, u), a = R() * 6.28, d: V3 = [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.12 + R() * 0.2]; H.owner++; rope(H, [c, add(c, d, 0.6), add(add(c, d, 1.2), [0, 0, -0.1])], 0.045, 0.014, M.Skin, 0.2, 6, 4); }
}
/** A LAMP JAR of the undercity: honey light in green glass, an iron lid. */
export function jar(H: Heap, c: V3, ax: V3, h: number, lit = 1): void {
  ax = norm(ax); let S = cross(ax, [0.2, 1, 0.1]); S = norm(S); const N = cross(S, ax), pr = [[0, 0.3], [0.08, 0.36], [0.55, 0.36], [0.72, 0.24], [0.8, 0.22]], q: V3[][] = []; H.owner++;
  for (const [u, r] of pr) q.push(Array.from({ length: 7 }, (_, j) => add(add(add(c, ax, u * h), S, Math.cos(j / 7 * 6.283) * r * h), N, Math.sin(j / 7 * 6.283) * r * h)));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const j2 = (j + 1) % 7, o = norm(sub(mix(q[i][j], q[i + 1][j2], 0.5), add(c, ax, h * 0.4))), hot = lit > 0 && i === 1; H.quad(q[i][j], q[i + 1][j], q[i + 1][j2], q[i][j2], hot || (lit > 0.5 && i === 2) ? M.Honey : M.Glass, hot ? 5.2 - (j % 3) * 0.9 : i === 2 ? 3.4 : 0.5, o, 0.5, hot || i === 2 ? lit : 0); }
  for (let j = 1; j < 6; j++) H.tri(q[0][0], q[0][j], q[0][j + 1], M.Glass, 0, mul(ax, -1), 0);
  limb(H, add(c, ax, 0.8 * h), add(c, ax, 0.96 * h), 0.26 * h, 0.24 * h, M.Iron, 0.5);
}
/** THE CROWN: beaten gold, five uneven points, one bent; a head and a half wide. */
export function crown(H: Heap, c: V3, up: V3, fw: V3, r: number): void {
  up = norm(up); const f = norm(add(fw, up, -dot(fw, up))), s = cross(up, f), n = 10, P = (g: number, k: number, z: number): V3 => add(add(add(c, f, Math.cos(g) * r * k), s, Math.sin(g) * r * k), up, z * r); H.owner++;
  const hi = [1.35, 0, 1.1, 0, 1.45, 0, 0.75, 0, 1.25, 0];
  for (let i = 0; i < n; i++) { const g0 = i / n * 6.283, g1 = (i + 1) / n * 6.283, o = norm(sub(P((g0 + g1) / 2, 1, 0), c)), z = (j: number): number => 0.55 + hi[j % n];
    for (const [q, w, t] of [[1.0, 1, 0.4], [0.88, -1, -1.6]] as const) H.quad(P(g0, q, 0), P(g1, q, 0), P(g1, q * 1.12, z(i + 1)), P(g0, q * 1.12, z(i)), M.Crown, t + (i % 2) * 0.3, mul(o, w), 0.3);
    H.quad(P(g0, 1.05, -0.06), P(g1, 1.05, -0.06), P(g1, 1.09, 0.24), P(g0, 1.09, 0.24), M.Crown, 1, o, 0.2); }
}

/** How the picture is made: every dot asks which piece it is, what the light and its shadow say, and takes one tone. */
export const RAMP_OF = (m: M): readonly RGB[] => RAMPS[m];
/** The place of a dot in a list of colours: its material and its tone (0: nothing; 255: the edge round him). */
export const place = (m: M, tone: number): number => 1 + m * 7 + tone;
export type Pic = { ix: Uint8Array; w: number; h: number; ax: number; ay: number; px: Uint8Array; own: Int32Array; base: Float32Array; shade: Uint8Array };
export function paint(H: Heap, w: number, h: number, ax: number, ay: number, sc = 1, o: { rim?: boolean; amb?: number; ground?: boolean; honey?: number } = {}): Pic {
  const ix = new Uint8Array(w * h); const N = w * h, zb = new Float32Array(N).fill(-1e9), id = new Int32Array(N).fill(-1), px = new Uint8Array(N * 4), own = new Int32Array(N), base = new Float32Array(N), shade = new Uint8Array(N);
  const X = (p: V3): number => ax + p[0] * PXA * sc, Y = (p: V3): number => ay + (p[1] * PXB - p[2] * PXZ) * sc;
  const T = H.xf ? H.tris.map(t => ({ ...t, p: t.p.map(H.xf!) as [V3, V3, V3] })) : H.tris;
  const fill = (x0: number, y0: number, d0: number, x1: number, y1: number, d1: number, x2: number, y2: number, d2: number, W: number, HH: number, f: (i: number, d: number) => void): void => {
    const A = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(A) < 1e-9) return;
    for (let y = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5)); y <= Math.min(HH - 1, Math.floor(Math.max(y0, y1, y2) - 0.5)); y++) for (let x = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - 0.5)); x <= Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - 0.5)); x++) {
      const qx = x + 0.5, qy = y + 0.5, a = ((x1 - qx) * (y2 - qy) - (x2 - qx) * (y1 - qy)) / A, b = ((x2 - qx) * (y0 - qy) - (x0 - qx) * (y2 - qy)) / A, c = 1 - a - b;
      if (a < 0 || b < 0 || c < 0) continue; f(y * W + x, a * d0 + b * d1 + c * d2);
    } };
  T.forEach((t, k) => { const [a, b, c] = t.p; fill(X(a), Y(a), dot(a, EYE), X(b), Y(b), dot(b, EYE), X(c), Y(c), dot(c, EYE), w, h, (i, d) => { if (d > zb[i]) { zb[i] = d; id[i] = k; } }); });
  // (his own shadow, seen from the light)
  const u1 = norm(cross(LIGHT, [0, 0, 1])), v1 = cross(u1, LIGHT), sR = 34 * sc; let mu = 1e9, mv = 1e9, Mu = -1e9, Mv = -1e9;
  for (const t of T) for (const p of t.p) { const a = dot(p, u1), b = dot(p, v1); mu = Math.min(mu, a); Mu = Math.max(Mu, a); mv = Math.min(mv, b); Mv = Math.max(Mv, b); }
  const SW = Math.min(4000, Math.ceil((Mu - mu) * sR) + 4), SH = Math.min(4000, Math.ceil((Mv - mv) * sR) + 4), sm = new Float32Array(Math.max(1, SW * SH)).fill(-1e9);
  for (const t of T) { if (t.g > 0.5) continue; const q = t.p.map(p => [(dot(p, u1) - mu) * sR + 1, (dot(p, v1) - mv) * sR + 1, dot(p, LIGHT)]); fill(q[0][0], q[0][1], q[0][2], q[1][0], q[1][1], q[1][2], q[2][0], q[2][1], q[2][2], SW, SH, (i, d) => { if (d > sm[i]) sm[i] = d; }); }
  const dark = (p: V3, off: number): boolean => { const x = Math.floor((dot(p, u1) - mu) * sR + 1), y = Math.floor((dot(p, v1) - mv) * sR + 1); return x >= 0 && y >= 0 && x < SW && y < SH && sm[y * SW + x] > dot(p, LIGHT) + off; };
  const tone = new Float32Array(N).fill(-9), hon = new Float32Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, sx = (x + 0.5 - ax) / (PXA * sc), sy = (y + 0.5 - ay) / sc;
    if (o.ground !== false) { const g: V3 = [sx, sy / PXB, 0.01]; if (dark(g, 0.05)) shade[i] = 255; }
    if (id[i] < 0) continue;
    const t = T[id[i]], d = zb[i];
    // (the dot's own place: b*PXB - z*PXZ = sy, b*EYE1 + z*EYE2 = d)
    const z = (d - EYE[1] * sy / PXB) / (EYE[2] + EYE[1] * PXZ / PXB), b = (sy + z * PXZ) / PXB, p: V3 = [sx, b, z];
    own[i] = t.o; base[i] = b;
    if (t.g > 0) { tone[i] = t.t; continue; }
    const n = dot(t.n, EYE) < 0 && t.m !== M.Hollow ? add(t.n, EYE, -2 * dot(t.n, EYE)) : t.n, l = Math.max(0, dot(n, LIGHT)), sh = l > 0 && dark(add(p, n, 0.03), 0.07);
    let v = (o.amb ?? 0.95) + 0.95 * Math.max(0, n[2]) + 0.35 * Math.max(0, -n[0]) + (sh ? 0.5 * l : 4.3 * l);
    let oc = 0; for (const [ox, oy] of [[-3, -2], [3, -2], [-2, 3], [2, 3], [0, -5], [5, 0], [-5, 0]]) { const xx = x + ox * sc, yy = y + oy * sc, j = Math.round(yy) * w + Math.round(xx); if (xx >= 0 && yy >= 0 && xx < w - 1 && yy < h - 1 && zb[j] - d > 0.09 && zb[j] - d < 1.4) oc++; }
    v -= oc * 0.27; tone[i] = v + t.t;
    let hk = 0; for (const L of H.lamps) { const q = sub(L.p, p), dd = len(q); if (dd < L.r) hk += L.k * Math.max(0, 0.25 + 0.75 * dot(n, mul(q, 1 / dd))) * (1 - dd / L.r) ** 1.3; } hon[i] = hk * (o.honey ?? 1);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (id[i] < 0) continue; const t = T[id[i]]; let v = tone[i];
    if (t.g <= 0) {
      const at = (dx: number, dy: number): number => { const xx = x + dx, yy = y + dy; return xx < 0 || yy < 0 || xx >= w || yy >= h ? i : yy * w + xx; };
      const l = at(-1, 0), u = at(0, -1), r = at(1, 0), dn = at(0, 1);
      // (a dark line in the seam under whoever lies on top; an edge of light on whoever's edge is turned to the light)
      if ([l, u, r, dn].some(j => id[j] >= 0 && own[j] !== own[i] && zb[j] > zb[i] + 0.035)) v -= t.q && T[id[l]]?.q !== false && T[id[u]]?.q !== false && T[id[r]]?.q !== false && T[id[dn]]?.q !== false ? 0.8 : 1.7;
      else if ((own[u] !== own[i] || own[l] !== own[i]) && zb[i] > Math.max(zb[u], zb[l]) + 0.05 && v > 2.4) v += 0.9;
    }
    const T7 = Math.round(cl(Math.floor(v), 0, 6)); let c: readonly number[] = RAMPS[t.m][T7]; ix[i] = place(t.m, T7);
    if (t.g <= 0 && hon[i] > 0.1) { const hs = Math.min(3, Math.floor(hon[i] * 5)), hc = HONEY[cl(Math.round(T7 * 0.5 + hs * 0.95), 0, 5)], kk = [0.18, 0.4, 0.6, 0.76][hs]; c = c.map((q, j) => q * (1 - kk) + hc[j] * kk); }
    px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = t.m === M.Water && t.b >= 0 ? (T7 >= 4 ? 240 : 172) : 255;
  }
  if (o.rim !== false) { const s = px.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (id[i] >= 0) continue; const j = [i - 1, i + 1, i - w, i + w].find(q => id[q] >= 0); if (j === undefined || T[id[j]].m === M.Water) continue; void s; px.set([84, 34, 66, 235], i * 4); ix[i] = 255; base[i] = base[j]; own[i] = own[j]; } }
  return { ix, w, h, ax, ay, px, own, base, shade };
}
