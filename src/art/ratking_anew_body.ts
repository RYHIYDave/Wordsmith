// THE RAT KING DRAWN ANEW: his body and what it does (ratking_anew.ts: the rat, the tube of rats, the paint). His own measures: x the way
// he looks, y to his left, z up, in tiles; `at` and `yaw` set him in the hall (yaw 0: to the right of the screen; 90: toward the eye).
import { M, V3, Heap, Tube, add, along, cover, cross, crown, curled, dot, greatTail, hollow, jar, limb, mix, mul, norm, onTube, pelt, rat, rng, rope, tubeLen, RatOpt } from './ratking_anew';

export type Pose = {
  size?: number; at?: V3; yaw?: number; seed?: number; bare?: number;
  /** trunk and head as points of their own (else crouched) */
  trunk?: V3[]; head?: V3[]; jaw?: number; bank?: number;
  /** each forepaw: elbow, wrist, paw (else standing); `long`: how much thicker its chain hangs on */
  armL?: V3[]; armR?: V3[]; armFat?: number; legs?: boolean; tail?: V3[] | null; rider?: Partial<Rider> | null; L?: number;
  /** how many of his rats are gone (0 to 1): bare light where they were */
  thin?: number;
  tailR?: number;
};
export type Rider = { point: V3 | null; lean: number; crown: number; L: number; shout: boolean };

/** A LEAF OF AN EAR: thin, round, rosy, its veins; `lit`: a lamp shines through it. `torn`: a bite out of its rim. */
export function ear(H: Heap, root: V3, n: V3, up: V3, r: number, lit = 0, torn = false, back: M = M.Slate): void {
  n = norm(n); const u = norm(add(up, n, -dot(up, n))), t = cross(n, u), c = add(root, u, r * 0.86), N = 14, P = (a: number, k: number, z: number): V3 => add(add(add(c, t, Math.sin(a) * r * k * 0.94), u, Math.cos(a) * r * k), n, z * r); H.owner++;
  const rr = (i: number): number => torn && (i % N === 2 || i % N === 3) ? (i % N === 2 ? 0.62 : 0.8) : 1 - 0.12 * Math.max(0, -Math.cos(i / N * 6.283)) ** 2;
  for (let i = 0; i < N; i++) { const a = i / N * 6.283, b = (i + 1) / N * 6.283, m = P(0, 0, -0.2), low = -Math.cos((a + b) / 2);
    for (const [k0, k1, z0, z1, d] of [[0, 0.62, -0.2, -0.1, -0.9], [0.62, 0.9, -0.1, 0.02, 0.1], [0.9, 1, 0.02, 0.02, 0.9]] as const) { const q = [P(a, k0 * rr(i), z0), P(b, k0 * rr(i + 1), z0), P(b, k1 * rr(i + 1), z1), P(a, k1 * rr(i), z1)] as const; const tn = 2.3 + d + lit * (2.0 - low * 0.6) - Math.max(0, low) * 1.2 + (i % 2) * 0.25; if (k0 === 0) H.tri(m, q[2], q[3], M.Skin, lit ? Math.min(5.4, 2.2 + tn * 0.5) : tn, n, 0.6, lit ? 0.4 : 0); else H.quad(q[0], q[1], q[2], q[3], M.Skin, lit ? Math.min(5.8, 2.6 + tn * 0.55) : tn, n, 0.6, lit ? 0.4 : 0); }
    H.tri(P(0, 0, -0.42), P(a, rr(i), -0.05), P(b, rr(i + 1), -0.05), back, 0.4 + (i % 2) * 0.4, mul(n, -1), 0.5); }
}
/** A RAT'S HEAD, large: a long snout, a jaw with two yellow teeth, eyes, whiskers. `c`: between the ears; `f` its way, `up` its crown. */
export function ratHead(H: Heap, c: V3, f: V3, up: V3, L: number, m: M, tone = 0): V3 {
  f = norm(f); up = norm(add(up, f, -dot(up, f))); const s = cross(up, f), P = (x: number, y: number, z: number): V3 => add(add(add(c, f, x * L), s, y * L), up, z * L); H.owner++;
  const pr = [[-0.2, 0.15, 0.0], [0.0, 0.2, 0.02], [0.2, 0.185, -0.01], [0.42, 0.115, -0.045], [0.64, 0.075, -0.075], [0.76, 0.055, -0.085]], n = 10, ring = pr.map(([x, r, z]) => Array.from({ length: n }, (_, j) => { const a = (j + 0.5) / n * 6.283; return P(x, Math.sin(a) * r, z + Math.cos(a) * r * (Math.cos(a) > 0 ? 0.95 : 0.8)); }));
  for (let i = 0; i < pr.length - 1; i++) for (let j = 0; j < n; j++) { const a = (j + 1) / n * 6.283, o = add(mul(s, Math.sin(a)), up, Math.cos(a)); H.quad(ring[i][j], ring[i + 1][j], ring[i + 1][(j + 1) % n], ring[i][(j + 1) % n], m, tone + (Math.cos(a) > 0.4 ? 0.7 : Math.cos(a) < -0.5 ? -1.2 : 0) + ((i + j) % 2) * 0.35, o, 0.45); }
  limb(H, P(0.74, 0, -0.075), P(0.82, 0, -0.08), 0.062 * L, 0.04 * L, M.Skin, 1.2);
  for (const y of [-1, 1]) { // teeth, eyes, whiskers
    H.owner++; H.quad(P(0.72, y * 0.004, -0.12), P(0.72, y * 0.05, -0.12), P(0.69, y * 0.042, -0.33), P(0.69, y * 0.006, -0.33), M.Ivory, 1.8, f, 0.2); H.quad(P(0.72, y * 0.05, -0.12), P(0.66, y * 0.05, -0.12), P(0.655, y * 0.042, -0.32), P(0.69, y * 0.042, -0.33), M.Ivory, 1.2, mul(s, y), 0.2);
    const e = P(0.245, y * 0.172, 0.06), en = norm(add(add(mul(s, y), f, 0.3), up, 0.35)), et = norm(cross(up, en)), eu = cross(en, et), E = (a: number, r: number, z: number): V3 => add(add(add(e, et, Math.cos(a) * r * L), eu, Math.sin(a) * r * L), en, z * L);
    for (const [r, z, mm, t, g] of [[0.082, 0.012, M.Ink, 0, 0], [0.055, 0.02, M.Honey, 4.2, 1]] as const) for (let q = 1; q < 7; q++) H.tri(E(0, r, z), E(q * 0.785, r, z), E((q + 1) * 0.785, r, z), mm, t, en, 0, g);
    H.quad(E(1.57, 0.052, 0.026), E(0, 0.014, 0.026), E(-1.57, 0.052, 0.026), E(3.14, 0.014, 0.026), M.Ink, 0, en, 0);
    // (a brow that presses down on it: small and mean)
    H.quad(P(0.4, y * 0.07, 0.055), P(0.1, y * 0.17, 0.2), P(0.1, y * 0.215, 0.135), P(0.36, y * 0.15, 0.06), M.Soot, 1.6, up, 0.4);
    for (let k = 0; k < 3; k++) rope(H, [P(0.62, y * 0.07, -0.08), P(0.6 - k * 0.05, y * 0.27, -0.03 - k * 0.05), P(0.52 - k * 0.08, y * 0.46, -0.06 - k * 0.09)], 0.011 * L, 0.005 * L, M.Ivory, 0.4, 4, 3);
  }
  limb(H, P(0.18, 0, -0.17), P(0.58, 0, -0.16), 0.085 * L, 0.04 * L, m, tone - 1.4);
  return P(0.0, 0, 0.17);
}
/** THE LITTLE KING: a small pale rat, mean, hunched in a scrap of red curtain; two round ears push his crown up, one is torn. `c`: where he
 *  sits. `hold`: what one paw has hold of (the giant's ear, like a rein). */
export function littleKing(H: Heap, c: V3, f: V3, o: Partial<Rider> & { run?: number; stand?: boolean; hold?: V3 } = {}): void {
  f = norm([f[0], f[1], 0]); const s: V3 = [-f[1], f[0], 0], L = o.L ?? 1.12, ln = o.lean ?? 0, P = (x: number, y: number, z: number): V3 => add(add(add(c, f, x * L), s, y * L), [0, 0, 1], z * L), U: V3 = [0, 0, 1];
  let hc: V3, hf: V3; const hl = 0.62 * L;
  if (o.run !== undefined) {
    const sp = [P(0.3, 0, 0.3), P(0.2, 0, 0.32), P(0.02, 0, 0.3), P(-0.22, 0, 0.32), P(-0.5, 0, 0.18)];
    rat(H, sp, U, L * 0.95, { coat: M.Pale, run: o.run, k: 0.15, tone: 0.1, seed: 5, eye: false, noEars: true, tail: [P(-0.72, 0.05, 0.22), P(-0.98, -0.08, 0.34), P(-1.25, 0.04, 0.28)] });
    cape(H, [P(0.12, 0, 0.44), P(-0.1, 0, 0.5), P(-0.36, 0, 0.5), P(-0.66, 0, 0.56)], s, 0.26 * L, 0.36 * L); hc = P(0.33, 0, 0.42); hf = norm(add(f, U, -0.12));
  } else {
    // (hunched: the back round, the head thrust out before it, lower than the shoulders)
    const sp = [P(0.2 + ln, 0, 0.6), P(0.1 + ln * 0.8, 0, 0.6), P(-0.06 + ln * 0.5, 0, 0.52), P(-0.14, 0, 0.32), P(-0.06, 0, 0.06)], back = norm(add(mul(f, -1), U, 0.2));
    rat(H, sp, u => mix(norm(add(U, f, -0.2)), back, Math.min(1, u * 2.2)), L * 0.86, { coat: M.Pale, k: 0.15, tone: 0, seed: 5, eye: false, noEars: true, noLegs: true, flat: true, fat: 1.2, tail: [P(-0.32, 0.08, 0.02), P(-0.55, 0.3, 0.05), P(-0.45, 0.6, -0.02)] });
    for (const y of [-1, 1]) { limb(H, P(-0.02, y * 0.13, 0.13), P(0.2, y * 0.2, 0.17), 0.1 * L, 0.065 * L, M.Pale, 0); limb(H, P(0.2, y * 0.2, 0.17), P(0.2, y * 0.2, 0.02), 0.045 * L, 0.04 * L, M.Skin, 0.4); limb(H, P(0.17, y * 0.2, 0.025), P(0.36, y * 0.22, 0.02), 0.045 * L, 0.03 * L, M.Skin, 0.8); }
    cape(H, [P(0.1 + ln * 0.7, 0, 0.72), P(-0.12 + ln * 0.4, 0, 0.68), P(-0.32, 0, 0.4), P(-0.42, 0, 0.06)], s, 0.25 * L, 0.34 * L);
    const arm = (y: number, to: V3): void => { const a = P(0.1 + ln * 0.5, y * 0.16, 0.46), m = mix(a, to, 0.5); H.owner++; limb(H, a, add(m, U, -0.05 * L), 0.06 * L, 0.045 * L, M.Pale, 0.3); limb(H, add(m, U, -0.05 * L), to, 0.042 * L, 0.03 * L, M.Skin, 0.8); limb(H, add(to, U, -0.03 * L), add(to, U, 0.05 * L), 0.05 * L, 0.045 * L, M.Skin, 1.2); };
    if (o.hold) arm(1, o.hold); else arm(1, P(0.3, 0.14, 0.26));
    if (o.point) { const d = norm(o.point); arm(-1, add(P(0.1, -0.16, 0.5), d, 0.44 * L)); H.owner++; limb(H, add(P(0.1, -0.16, 0.5), d, 0.44 * L), add(P(0.1, -0.16, 0.5), d, 0.58 * L), 0.017 * L, 0.012 * L, M.Skin, 1.4); } else arm(-1, P(0.3, -0.14, 0.26));
    hc = P(0.14 + ln, 0, 0.72); hf = norm(add(f, U, -0.22));
  }
  const top = ratHead(H, hc, hf, U, hl, M.Pale, 0.2), hs = norm(cross(U, f));
  for (const y of [-1, 1]) ear(H, add(add(top, hs, y * 0.15 * hl), f, -0.06 * hl), norm(add(add(mul(f, 0.75), hs, y * 0.5), [0, 1, 0], 0.5)), norm(add(U, hs, y * 0.75)), 0.215 * hl * (y > 0 ? 1.05 : 1.1), 0, y > 0, M.Pale);
  if ((o.crown ?? 1) > 0.01) crown(H, add(add(top, U, 0.15 * hl), f, -0.05 * hl), norm(add(U, f, -0.22)), f, 0.27 * hl * (o.crown ?? 1));
}
/** A scrap of red curtain over a back, its hem torn. */
export function cape(H: Heap, sp: V3[], s: V3, w0: number, w1: number): void {
  const n = 6, m = 6, R = rng(77); H.owner++; const Q = (i: number, j: number): V3 => { const u = i / n, c = along(sp, u), t = norm(add(along(sp, Math.min(1, u + 0.05)), along(sp, Math.max(0, u - 0.05)), -1)), o = norm(cross(s, t)), oo = o[2] < 0 && Math.abs(o[2]) > 0.3 ? mul(o, -1) : o, a = (j / m - 0.5) * 2.5, w = w0 + (w1 - w0) * u, rag = i === n ? (j % 2 ? 0.16 : -0.04) * w : 0; return add(add(add(c, s, Math.sin(a) * w), oo, Math.cos(a) * w * 0.95 - w * 0.3), t, rag); };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = along(sp, (i + 0.5) / n), a = Q(i, j), o = norm(add(mix(a, Q(i + 1, j + 1), 0.5), c, -1)); H.quad(a, Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1), M.Wine, -0.5 + (j % 2 ? 0.9 : -0.5) + (R() - 0.5) * 0.5, o, 0.5); }
}

const FLANK = (s: number, th: number): M => { const c = Math.cos(th); void s; return c > 0.55 ? M.Slate : c > -0.25 ? M.Umber : M.Soot; };
export type Made = { nose: V3; crownAt: V3; paw: V3; rats: number; heart: V3 };
/** HE HIMSELF: one great rat in broad planes of fur; the rats give themselves up to it, an ear, a foot, a tail breaking the line, and only a
 *  handful at its edges stand out whole. Between his ribs the lamps burn. */
export function theKing(H: Heap, o: Pose = {}): Made {
  const g = o.size ?? 1, y0 = (o.yaw ?? 0) * Math.PI / 180, cy = Math.cos(y0), sy = Math.sin(y0), at = o.at ?? [0, 0, 0], seed = o.seed ?? 1, bare = o.bare ?? 0.32, L = o.L ?? 1.32, gg = Math.max(0.66, g);
  const D = (p: V3): V3 => [p[0] * cy - p[1] * sy, p[0] * sy + p[1] * cy, p[2]], W = (p: V3): V3 => add(at, D(mul(p, g))), WW = (P: readonly V3[]): V3[] => P.map(W), sz = (A: number[]): number[] => A.map(v => v * g), Up: V3 = [0, 0, 1];
  let n = 0;
  const trunk = o.trunk ?? [[-2.2, 0, 0.8], [-1.55, 0, 1.3], [-0.55, 0, 1.62], [0.5, 0, 1.45], [1.35, 0, 1.4]] as V3[];
  const head0 = o.head ?? [[1.0, 0, 1.7], [1.75, 0, 1.86], [2.6, 0, 1.5], [3.45, 0, 1.12], [4.1, 0, 0.92]] as V3[], hold = Math.min(1, Math.max(0, head0[0][2] - 0.9) / 0.7);
  // (he carries his head up: the long snout lies in the light)
  const head = head0.map((p, i): V3 => [p[0], p[1], p[2] + [0.12, 0.2, 0.36, 0.46, 0.46][i] * hold]);
  const Tq: Tube = { P: WW(trunk), w: sz([0.55, 1.15, 1.3, 1.08, 0.8]), h: sz([0.55, 1.12, 1.24, 1.05, 0.8]) }, Hq: Tube = { P: WW(head), w: sz([0.74, 0.92, 0.66, 0.37, 0.21]), h: sz([0.74, 0.84, 0.58, 0.35, 0.2]) };
  const wild = (o.thin ?? 0) > 0 || bare > 0.7, tl = tubeLen(Tq);
  H.lamps.push({ p: along(Tq.P, 0.5), r: 1.75 * g, k: 0.55 + bare }, { p: add(along(Tq.P, 0.55), Up, -1.15 * g), r: 1.3 * g, k: 0.5 });
  const stand = (sp: V3[], up: V3 | ((u: number) => V3), l: number, coat: M, se: number, ex: RatOpt = {}): void => { rat(H, sp, up, l, { coat, cling: true, k: 0.12, seed: seed + se, tone: 0.1, fat: 0.98, fine: true, ...ex }); n++; };
  const onto = (Q: Tube, s0: number, s1: number, t0: number, t1: number, out: number, l: number): { sp: V3[]; up: (u: number) => V3 } => { const sp: V3[] = [], ups: V3[] = []; for (let q = 0; q <= 6; q++) { const u = q / 6, e = onTube(Q, s1 + (s0 - s1) * u, t1 + (t0 - t1) * u); sp.push(add(e.p, e.n, l * (out + [0.1, 0.09, 0.05, 0.02, 0, 0, -0.02][q]))); ups.push(e.n); } return { sp, up: u => { const x = u * 6, a = Math.min(5, Math.floor(x)); return mix(ups[a], ups[a + 1], x - a); } }; };
  // --- the lamps between his ribs: a row of warm slits along each flank
  const nr = g > 0.85 ? 5 : g > 0.6 ? 4 : 3, slit = (i: number): number => 0.36 + (i + 0.5) / nr * 0.38, near = (s: number, th: number): boolean => { const a = Math.abs(th > Math.PI ? th - 2 * Math.PI : th); return a > 0.95 && a < 2.05 && s > 0.35 && s < 0.75; };
  if (wild) {
    hollow(H, Tq, 0.14, seed, 0.6); const R = rng(seed + 55);
    for (let i = 0; i < 30; i++) { const u = 0.16 + R() * 0.7, a = onTube(Tq, u, R() * 6.283), c = mix(along(Tq.P, u), a.p, 0.6 + R() * 0.12); jar(H, c, norm([R() - 0.5, R() - 0.5, R() * 0.8 - 0.1]), 0.74 * Math.max(0.75, g), R() < 0.85 ? 1 : 0); }
    H.lamps.push({ p: along(Tq.P, 0.25), r: 2.2 * g, k: 1.3 }, { p: along(Tq.P, 0.7), r: 2.0 * g, k: 1.3 });
    n += cover(H, Tq, { L, seed: seed * 17 + 1, belly: 0.6, wild: 0.6, coat: th => FLANK(0, th), bald: Math.max(0.25, o.thin ?? 0), k: 0.45, row: 0.7 });
  } else {
    pelt(H, Tq, { seed, n: 8, coat: FLANK, f: 0.98, tone: (s, th) => near(s, th) ? -1.6 : 0 });
    // (who lies in the pelt: flat, in the great form's own light)
    n += cover(H, Tq, { L, seed: seed * 17 + 1, belly: 0.5, wild: 0.35, coat: th => FLANK(0, th), k: 0.86, soft: true, flat: true, sunk: 0.1, row: 1.0, side: 0.5, lift: 0.75, tailLen: 0.8, fat: 1.05, skip: near });
    for (const s of [-1, 1]) for (let i = 0; i < nr; i++) { const u = slit(i), q = (a: number, d: number, z: number): V3 => { const e = onTube(Tq, u + d * g / tl + (a - 1.5) * 0.03, s * a); return add(e.p, e.n, z * g); }, hh = [0.4, 0.52, 0.55, 0.5, 0.38][i + (nr < 5 ? 1 : 0)] ?? 0.45; H.owner++;
      for (const [w, a0, a1, z, t] of [[0.15, 1.5 - hh, 1.5 + hh, 0.025, 1.9], [0.1, 1.5 - hh * 0.82, 1.5 + hh * 0.8, 0.035, 3.6], [0.045, 1.5 - hh * 0.55, 1.5 + hh * 0.5, 0.045, 5.4]] as const) { const m = 6; for (let k = 0; k < m; k++) { const f0 = k / m, f1 = (k + 1) / m, W0 = w * Math.sin(Math.PI * (0.1 + 0.85 * f0)) ** 0.7, W1 = w * Math.sin(Math.PI * (0.1 + 0.85 * f1)) ** 0.7, A0 = a0 + (a1 - a0) * f0, A1 = a0 + (a1 - a0) * f1; H.quad(q(A0, -W0, z), q(A0, W0, z), q(A1, W1, z), q(A1, -W1, z), M.Honey, t, undefined, 0, 1); } }
      if (s > 0 || true) H.lamps.push({ p: q(1.5, 0, 0.16), r: 0.5 * g, k: 0.55 }); }
    // (his ribs: rats that hang side by side, noses up, flat against him)
    for (const s of [-1, 1]) for (let i = 0; i <= nr; i++) { const u = 0.36 + i / nr * 0.38, sp: V3[] = [], ups: V3[] = [], l = 1.12 * g; for (let q = 0; q <= 5; q++) { const a = 0.98 + q / 5 * 1.02, e = onTube(Tq, u + (a - 1.5) * 0.03, s * a); sp.push(add(e.p, e.n, 0.02 * g)); ups.push(e.n); } rat(H, sp, v => { const x = v * 5, a = Math.min(4, Math.floor(x)); return mix(ups[a], ups[a + 1], x - a); }, l, { coat: i % 2 ? M.Umber : M.Slate, cling: true, tidy: true, noLegs: true, flat: true, k: 0.55, fat: 0.56, seed: seed + 200 + i, tone: -0.1, tail: null, soft: true }); n++; }
  }
  // his great tail
  if (o.tail !== null) greatTail(H, o.tail ? WW(o.tail) : WW([[-2.1, 0, 0.8], [-2.8, 0.2, 0.4], [-3.6, 0.7, 0.18], [-4.5, 0.7, 0.16], [-5.3, 0.1, 0.12], [-5.9, -0.3, 0.1]]), (o.tailR ?? 0.3) * Math.sqrt(g), seed);
  // --- the legs behind; on each haunch one sleeps, curled up, its head on its tail
  if (o.legs !== false) for (const s of [-1, 1]) {
    const q: Tube = { P: WW([[-1.35, s * 0.75, 1.4], [-1.05, s * 1.02, 0.95], [-1.0, s * 1.1, 0.42]]), w: sz([0.55, 0.85, 0.42]), h: sz([0.55, 0.85, 0.42]), up: D([-1, s * 0.6, 0]) };
    pelt(H, q, { seed: seed + 3 + s, n: 5, sd: 10, coat: () => M.Umber }); curled(H, W([-1.1, s * 1.72, 1.02]), D([-0.05, s, 0.42]), D([0.72, 0, 0.6]), 2.15 * gg, { coat: M.Umber, seed: seed + 40 + s, tone: 0.6, k: 0.5 }, -s); n++;
    const f = WW([[-1.25, s * 1.2, 0.2], [-0.3, s * 1.3, 0.16]]); limb(H, W([-1.15, s * 1.1, 0.6]), W([-1.2, s * 1.2, 0.22]), 0.42 * g, 0.26 * g, M.Umber, 0); limb(H, W([-1.25, s * 1.2, 0.2]), W([-0.5, s * 1.28, 0.2]), 0.24 * g, 0.24 * g, M.Umber, 0.2); paw(H, f[0], f[1], 0.21 * g, seed + s);
  }
  // --- the arms
  const fat = o.armFat ?? 1, arms = [o.armR ?? [[0.85, -1.05, 0.8], [1.2, -1.1, 0.32], [1.75, -1.1, 0.18]] as V3[], o.armL ?? [[0.85, 1.05, 0.8], [1.2, 1.1, 0.32], [1.75, 1.1, 0.18]] as V3[]];
  let pawAt: V3 = [0, 0, 0];
  if (o.legs !== false || o.armL || o.armR) for (const k of [0, 1]) {
    const s = k ? 1 : -1, a = arms[k], free = k ? o.armL : o.armR, end = W(a[a.length - 1]), wr = W(a[a.length - 2]), p = WW([[0.85, s * 0.6, 1.4], ...a.slice(0, -1)]); if (free) p.push(mix(wr, end, 0.8)); const ln = p.length;
    const q: Tube = { P: p, w: sz(ln > 3 ? [0.55, 0.44, 0.4, 0.37, 0.36, 0.35].slice(0, ln).map(v => v * fat) : [0.55, 0.44, 0.27]), h: sz(ln > 3 ? [0.6, 0.44, 0.38, 0.35, 0.34, 0.33].slice(0, ln).map(v => v * fat) : [0.62, 0.46, 0.27]), up: Math.abs(dot(norm(add(p[ln - 1], p[0], -1)), Up)) > 0.7 ? D([1, 0, 0]) : undefined };
    if (free) { hollow(H, q, Math.min(bare, 0.4) * 0.7, seed + 9 + s, 0.8, 8, 8); n += cover(H, q, { L: L * 0.95, seed: seed * 19 + 11 + s, belly: 2, wild: 0.3, tailLen: 0.7, coats: [M.Slate, M.Umber, M.Ash], k: 0.4, row: 0.7, side: 0.45 }); }
    else { pelt(H, q, { seed: seed + 9 + s, n: 6, sd: 9, coat: (_, th) => Math.cos(th) > -0.3 ? M.Umber : M.Soot }); // (one holds on at his elbow)
      const e = W([0.95, s * 1.42, 1.0]); stand([add(e, D([0.05, 0, 0.62]), 1), add(e, D([0.02, s * 0.08, 0.4]), 1), e, add(e, D([-0.08, 0.02 * s, -0.36]), 1), add(e, D([-0.16, -0.05 * s, -0.62]), 1)], D([0.1, s, 0.25]), 1.2, M.Ash, 66 + s); }
    if (!free) limb(H, along(p, 0.8), add(end, D([1, 0, 0]), -0.1 * g), 0.3 * g, 0.26 * g, M.Umber, 0); paw(H, wr, end, (free ? 0.36 * fat : 0.3) * g, seed + 5 + s); if (free) pawAt = end;
  }
  // --- those who stand out on the line of his back: shoulder, back, rump
  if (!wild) for (const [u, th, l, c, se] of [[0.86, 0.3, 1.3, M.Umber, 31], [0.47, -0.2, 1.4, M.Ash, 33], [0.14, 0.2, 1.3, M.Umber, 35]] as const) { if (g < 0.6 && se === 33) continue; const e = onto(Tq, u - l * 0.5 / tl, u + l * 0.5 / tl, th - 0.12, th + 0.1, 0.17, l); stand(e.sp, e.up, l, c, se); }
  // --- HIS HEAD: planes of fur over a long skull, four flat ones laid along the snout
  const hf = norm(add(along(Hq.P, 0.75), along(Hq.P, 0.35), -1)), nose = along(Hq.P, 1), sid = norm(cross(Up, hf)), hu = cross(hf, sid), at2 = (u: number, y: number, z: number): V3 => add(add(along(Hq.P, u), sid, y * g), hu, z * g);
  pelt(H, Hq, { seed: seed + 1, n: 7, sd: 12, coat: (_, th) => Math.cos(th) > -0.35 ? M.Umber : M.Soot, tone: (s, th) => (Math.cos(th) > 0.45 ? 1.7 : Math.cos(th) < -0.35 ? -1.1 : 0.2) + (s > 0.5 ? 0.3 : 0), k: 0.6 });
  const lay = (s0: number, s1: number, t0: number, t1: number, l: number, coat: M, se: number, tone: number): void => { const e = onto(Hq, s1, s0, t1, t0, -0.05, l); rat(H, e.sp, e.up, l, { coat, cling: true, tidy: true, noLegs: true, flat: true, soft: true, k: 0.7, seed: seed + se, tone, tail: null, fat: 0.78 }); n++; };
  for (const s of [-1, 1]) { lay(0.34, 0.93, s * 0.36, s * 0.42, 1.95 * g, s > 0 ? M.Ash : M.Umber, 7 + s, 1.0); lay(0.5, 0.94, s * 1.45, s * 1.3, 1.45 * g, M.Umber, 11 + s, 0.1); }
  for (const s of [-1, 1]) {
    // his eye: high on the head, large, round, honey-bright, a slit in it
    const e = onTube(Hq, 0.37, s * -0.86), c = add(e.p, e.n, 0.0), en = norm(add(add(e.n, [0, 1, 0], 0.15), hf, 0.1)), t = norm(add(hf, en, -dot(hf, en))), v = cross(en, t), vv = dot(v, hu) < 0 ? mul(v, -1) : v, r = 0.3 * g, E = (a: number, k: number, z: number): V3 => add(add(add(c, t, Math.cos(a) * r * k), vv, Math.sin(a) * r * k), en, z * g); H.owner++;
    for (const [k, z, m, tn, gl] of [[1.26, 0.05, M.Ink, 0, 0], [1.0, 0.08, M.Honey, 3.1, 1], [0.74, 0.09, M.Honey, 4.4, 1]] as const) for (let q = 1; q < 11; q++) H.tri(E(0.26, k, z), E(0.26 + q * 0.5236, k, z), E(0.26 + (q + 1) * 0.5236, k, z), m, tn, en, 0, gl);
    H.quad(E(1.57, 0.86, 0.1), E(0, 0.2, 0.1), E(-1.57, 0.86, 0.1), E(3.14, 0.2, 0.1), M.Ink, 0, en, 0); H.quad(E(2.3, 0.72, 0.11), E(2.0, 0.5, 0.11), E(2.5, 0.38, 0.11), E(2.75, 0.58, 0.11), M.Honey, 6, en, 0, 1);
    // (the lid: it comes down slantwise over the top of it, lower toward the nose)
    H.owner++; const lid = [0.15, 0.6, 1.05, 1.5, 1.95, 2.4, 2.85]; for (let q = 0; q < 6; q++) { const x = (a: number): V3 => { const k = 1.3 * Math.cos(a), y = 0.42 - 0.2 * k; return add(add(add(c, t, k * r), vv, y * r), en, 0.13 * g); }; H.quad(E(lid[q], 1.36, 0.1), E(lid[q + 1], 1.36, 0.1), x(lid[q + 1]), x(lid[q]), M.Umber, 0.3 + (q % 2) * 0.4, add(vv, en, 0.5), 0.6); }
    H.lamps.push({ p: E(0, 0, 0.35), r: 0.55 * g, k: 0.5 });
    // (his brow: one lies over it, whole)
    const b0 = E(0.2, 1.9, 0.2), b1 = add(E(2.5, 2.5, 0.12), vv, 0.1 * g), bm = add(mix(b0, b1, 0.5), vv, 0.24 * g); stand([b0, mix(b0, bm, 0.6), bm, mix(bm, b1, 0.55), b1], norm(add(vv, en, 0.7)), 1.0 * gg, s > 0 ? M.Slate : M.Umber, 60 + s, { tone: 0.2, fat: 0.9, tail: null });
    // his ears: thin round leaves, seen broad; the hall's lamp shines through the farther one
    const far = s * sid[1] < 0, el = onTube(Hq, 0.12, s * -0.62), n0 = norm(add(add(mul(hf, 0.45), sid, s * 0.3), [0, 1, 0], 0.75)); ear(H, add(el.p, Up, -0.08 * g), n0, norm(add(add(Up, sid, s * 0.42), hf, far ? 0.18 : -0.22)), 0.62 * g, far ? 1 : 0, false, M.Umber);
    // whiskers: tails
    for (let k = 0; k < 4; k++) { const w0 = at2(0.9, s * 0.19, -0.06), d = norm(add(add(mul(sid, s), hf, 0.4 - k * 0.3), hu, 0.28 - k * 0.24)); H.owner++; rope(H, [w0, add(w0, d, 0.6 * g), add(add(w0, d, 1.2 * g), hu, -0.2 * g)], 0.03, 0.01, M.Skin, 1.2, 7, 4); }
  }
  // nose, jaw, and the two long yellow teeth that are always to be seen
  H.owner++; limb(H, add(nose, hf, -0.12 * g), add(nose, hf, 0.1 * g), 0.24 * g, 0.17 * g, M.Skin, 3.4); limb(H, add(nose, hf, 0.08 * g), add(nose, hf, 0.15 * g), 0.16 * g, 0.08 * g, M.Skin, 3.8); for (const s of [-1, 1]) limb(H, add(add(nose, hf, 0.12 * g), sid, s * 0.1 * g), add(add(nose, hf, 0.17 * g), sid, s * 0.11 * g), 0.045 * g, 0.03 * g, M.Ink, 0);
  const jw = o.jaw ?? 0.12, Jq: Tube = { P: [at2(0.26, 0, -0.5), at2(0.55, 0, -0.5 - jw * 0.35), at2(0.9, 0, -0.3 - jw)], w: sz([0.5, 0.36, 0.13]), h: sz([0.34, 0.2, 0.09]) }; pelt(H, Jq, { seed: seed + 92, n: 4, sd: 8, coat: () => M.Soot, tone: () => -0.6 });
  if (jw > 0.2) { H.owner++; H.quad(at2(0.4, 0.4, -0.3), at2(0.4, -0.4, -0.3), at2(0.86, -0.12, -0.24 - jw * 0.9), at2(0.86, 0.12, -0.24 - jw * 0.9), M.Wine, 1, Up, 0.5); H.lamps.push({ p: at2(0.6, 0, -0.35 - jw * 0.3), r: 0.8 * g, k: 0.9 }); }
  for (const s of [-1, 1]) { const T = (x: number, y: number, z: number): V3 => add(add(add(nose, hf, x * g), sid, y * g), hu, z * g), ln = 0.92; H.owner++;
    H.quad(T(0.02, s * 0.012, -0.12), T(0.02, s * 0.17, -0.12), T(-0.1, s * 0.14, -ln), T(-0.1, s * 0.02, -ln), M.Ivory, 2.6, hf, 0.2); H.quad(T(0.02, s * 0.17, -0.12), T(-0.18, s * 0.17, -0.12), T(-0.2, s * 0.13, -ln * 0.94), T(-0.1, s * 0.14, -ln), M.Ivory, 3, mul(sid, s), 0.2); H.quad(T(-0.18, s * 0.012, -0.12), T(-0.18, s * 0.17, -0.12), T(-0.2, s * 0.13, -ln * 0.94), T(-0.18, s * 0.02, -ln * 0.94), M.Ivory, -0.6, mul(hf, -1), 0); }
  // the little king rides behind the ears, one of them in his paw like a rein
  const seat = add(onTube(Hq, -0.02, 0).p, Up, -0.02), near2 = sid[1] >= 0 ? 1 : -1, rein = add(add(onTube(Hq, 0.12, near2 * -0.62).p, Up, 1.0 * g), sid, near2 * 0.2 * g);
  if (o.rider !== null) littleKing(H, seat, turnToEye(D([1, 0, 0])), { L: 1.45, hold: rein, ...o.rider });
  return { nose, crownAt: add(seat, Up, 0.9), paw: pawAt, rats: n, heart: along(Tq.P, 0.55) };
}
/** (he sits a little turned to whoever looks: his face is the one that is known again) */
const turnToEye = (d: V3): V3 => norm(add(d, [0, 1, 0], 0.4));
/** A PAW: a broad back of fur, four rosy fingers with a joint in each, a long yellow claw on every one. */
export function paw(H: Heap, a: V3, b: V3, r: number, seed = 1, spread = 0.75): void {
  const f = norm(add(b, a, -1)), s = norm(cross([0, 0.01, 1], f)), u0 = cross(f, s), u = u0[2] < 0 ? mul(u0, -1) : u0; H.owner++; void seed;
  limb(H, add(b, f, -r * 1.5), add(add(b, f, r * 0.35), u, -r * 0.1), r * 1.12, r * 1.05, M.Umber, 0.4);
  for (let i = 0; i < 4; i++) { const k = (i - 1.5) / 1.5, d = norm(add(f, s, k * spread * 0.7)), p0 = add(add(b, s, k * r * 0.95), f, r * 0.1), p1 = add(add(p0, d, r * 1.0), u, r * 0.22), p2 = add(add(p0, d, r * 1.8), u, -r * 0.35), p3 = add(add(p2, d, r * 1.25), u, -r * 0.4); H.owner++;
    limb(H, p0, p1, r * 0.4, r * 0.33, M.Umber, 0.2); limb(H, p1, p2, r * 0.32, r * 0.25, M.Skin, 0.6);
    for (const e of [-1, 1]) H.tri(add(p2, u, r * 0.22), add(add(p2, s, e * r * 0.2), u, -r * 0.12), p3, M.Ivory, e < 0 ? 1.4 : 0.2, add(mul(s, e), u, 0.8), 0); }
}

/** HIS ROLL: the whole of him one wheel, the rats running round it; the little king runs on top as on a barrel. `way`: where it rolls to. */
export function wheel(H: Heap, c: V3, R0: number, way: V3, o: { seed?: number; bare?: number; turn?: number; king?: boolean; W?: number; L?: number; speed?: number } = {}): number {
  way = norm([way[0], way[1], 0]); const ax: V3 = [-way[1], way[0], 0], seed = o.seed ?? 1, bare = o.bare ?? 0.45, L = o.L ?? 1.36, w = o.W ?? 0.72, mid = add(c, [0, 0, 1], R0), R = rng(seed);
  // (a wheel with a thickness: a ring of rats three abreast on its tread, two rings of them on each face; honey light in the hub)
  const P = (g: number, r: number, y: number): V3 => add(add(add(mid, way, Math.cos(g) * r), [0, 0, 1], Math.sin(g) * r), ax, y);
  H.lamps.push({ p: mid, r: R0 * 1.35, k: 1.1 }); H.owner++;
  const n = 22, prof = [[0.12, 1], [0.6, 0.95], [0.86, 0.7], [0.9, 0]] as const; let cnt = 0;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, [r0, y0] = prof[k], [r1, y1] = prof[k + 1], v = 0.5 + 0.35 * Math.sin(i * 1.7 + k * 2 + seed) + (R() - 0.5) * 0.4, hot = k < 2 && v < bare; H.quad(P(a, r0 * R0, s * y0 * w * 0.8), P(b, r0 * R0, s * y0 * w * 0.8), P(b, r1 * R0, s * y1 * w * 0.8), P(a, r1 * R0, s * y1 * w * 0.8), hot ? M.Honey : M.Hollow, hot ? 2 + R() * 2.4 + (k === 0 ? 1 : 0) : 0, mul(ax, s), 0.6, hot ? 1 : 0); }
  const tu = (o.turn ?? 0) * 6.283;
  const ringOf = (r: number, y: number, up: (g: number) => V3, m: number, LL: number, coats: M[], se: number): void => { for (let i = 0; i < m; i++) { const g = tu + (i + (R() - 0.5) * 0.25) / m * 6.283, da = LL / r / 6, sp: V3[] = []; for (let q = 0; q <= 6; q++) sp.push(add(P(g + (q - 3) * da, r, y + Math.sin(q * 1.1 + i) * 0.03), up(g + (q - 3) * da), LL * (q === 0 ? 0.13 : 0.05))); const tl: V3[] = [1, 2, 3].map(q => add(P(g + 3 * da + q * 0.2 * LL / r, r * (1 + 0.03 * q), y), up(g), 0.04)); rat(H, sp, u => up(g + (u * 6 - 3) * da), LL, { coat: coats[i % coats.length], cling: true, k: 0.5, tail: tl, seed: se + i, run: (i * 0.37) % 1 }); cnt++; } };
  const rad = (g: number): V3 => add(mul(way, Math.cos(g)), [0, 0, 1], Math.sin(g));
  for (const y of [-0.62, 0, 0.62]) ringOf(R0 * 0.94, y * w, g => norm(add(rad(g), ax, y * 0.9)), Math.round(6.283 * R0 / (L * 0.95)), L, [M.Umber, M.Slate, M.Ash, M.Umber, M.Soot], seed * 5 + Math.round(y * 9));
  for (const s of [-1, 1]) for (const [r, m] of [[0.7, 0], [0.4, 1]] as const) ringOf(R0 * r, s * w * (0.92 + m * 0.12), g => norm(add(mul(ax, s), rad(g), 0.35 * (1 - m))), Math.max(3, Math.round(6.283 * R0 * r / (L * 0.98))), L * 0.94, m ? [M.Ash, M.Umber] : [M.Umber, M.Soot, M.Umber, M.Slate], seed * 9 + s + m * 40);
  for (const s of [-1, 1]) { curled(H, P(0, 0, s * w * 1.0), mul(ax, s), way, L * 1.05, { coat: M.Slate, seed: seed + 7 }, 1, 4.9); cnt++; }
  for (let i = 0; i < 9; i++) { const g = R() * 6.283, y = (R() - 0.5) * 1.6 * w, p = P(g, R0 * 1.05, y), d = norm(add(cross(ax, rad(g)), rad(g), 0.5)); H.owner++; rope(H, [p, add(p, d, -0.35), add(add(p, d, -0.75), rad(g), 0.12)], 0.04, 0.012, M.Skin, 0.2, 6, 4); }
  if (o.king !== false) littleKing(H, add(mid, [0, 0, 1], R0 + 0.1), way, { run: 0.3, L: 1.12 });
  return cnt;
}
/** A RAT RUNNING on the floor. */
export function runner(H: Heap, c: V3, way: V3, L: number, seed: number, o: { coat?: M; bend?: number; air?: number } = {}): void {
  way = norm([way[0], way[1], 0]); const s: V3 = [-way[1], way[0], 0], b = o.bend ?? 0, z = 0.19 * L + (o.air ?? 0), ph = (seed * 0.377) % 1, hop = Math.abs(Math.sin(ph * 6.283)) * 0.06 * L, P = (x: number, zz: number): V3 => add(add(add(c, way, x * L), s, b * x * x * L), [0, 0, 1], z + hop + zz * L);
  rat(H, [P(0.52, 0.02), P(0.32, 0.07), P(0.05, 0.02), P(-0.2, 0.07), P(-0.48, -0.02)], [0, 0, 1], L, { coat: o.coat ?? [M.Umber, M.Slate, M.Ash, M.Soot][seed & 3], run: ph, k: 0.15, seed, fat: 0.84 });
}
/** A RAT THAT HAS LOST HOLD: on its back, legs in the air. */
export function onBack(H: Heap, c: V3, way: V3, L: number, seed: number): void {
  way = norm([way[0], way[1], 0]); const P = (x: number, z: number): V3 => add(add(c, way, x * L), [0, 0, 1], 0.18 * L + z * L);
  rat(H, [P(0.5, 0.03), P(0.3, 0.02), P(0, 0), P(-0.25, 0.02), P(-0.46, 0.05)], [0.12, 0.35, -0.93], L, { coat: [M.Umber, M.Ash, M.Slate][seed % 3], dead: true, k: 0.1, seed, fat: 0.95 });
}
/** A RAT IN THE AIR, thrown, legs out, tail after it. */
export function flung(H: Heap, c: V3, v: V3, L: number, seed: number): void {
  const d = norm(v), up = norm(add([0, 0, 1], [Math.sin(seed * 2.1), Math.cos(seed * 1.3), 0], 0.8)), q = norm(add(up, d, -dot(up, d))), P = (x: number, z: number): V3 => add(add(c, d, x * L), q, z * L);
  rat(H, [P(0.5, 0.02), P(0.3, 0.08), P(0, 0.05), P(-0.25, 0), P(-0.45, -0.06)], q, L, { coat: [M.Umber, M.Ash, M.Slate, M.Soot][seed & 3], cling: true, k: 0.1, seed, bite: true, fat: 0.86, tail: [P(-0.65, -0.12), P(-0.9, -0.05), P(-1.15, -0.16)] });
}
/** A RAT SWIMMING: its nose up, only head and back above the water, a fold of it before its breast. */
export function swimmer(H: Heap, c: V3, way: V3, L: number, seed: number): void {
  way = norm([way[0], way[1], 0]); const s: V3 = [-way[1], way[0], 0], P = (x: number, y: number, z: number): V3 => add(add(add(c, way, x * L), s, y * L), [0, 0, 1], z * L);
  rat(H, [P(0.5, 0, 0.32), P(0.36, 0, 0.24), P(0.1, 0, 0.1), P(-0.18, 0, 0.08), P(-0.46, 0, 0.0)], [0, 0, 1], L, { coat: [M.Umber, M.Ash, M.Slate, M.Soot][seed & 3], noLegs: true, k: 0.15, seed, fat: 0.86, tail: [P(-0.7, 0.05, 0.05), P(-0.95, -0.06, 0.06), P(-1.15, 0.04, 0.04)] });
  H.owner++; for (const y of [-1, 1]) { H.tri(P(0.34, 0, 0.14), P(-0.1, y * 0.32, 0.1), P(0.0, y * 0.2, 0.16), M.Water, 2.2, [0, 0, 1], 0.8); H.tri(P(-0.1, y * 0.32, 0.1), P(-0.5, y * 0.44, 0.08), P(-0.2, y * 0.3, 0.12), M.Water, 1.2, [0, 0, 1], 0.8); }
}
/** THE TOWER: they climb one another; then all of it leans and comes down whole along a line. `P`: its line, foot to top. */
export function tower(H: Heap, P: V3[], o: { seed?: number; bare?: number; r0?: number; r1?: number; king?: V3 | null } = {}): number {
  const seed = o.seed ?? 1, r0 = o.r0 ?? 0.95, r1 = o.r1 ?? 0.45, q: Tube = { P, w: [r0 * 1.35, r0, r0 * 0.86, r1 * 1.3, r1], h: [r0 * 1.35, r0, r0 * 0.86, r1 * 1.3, r1], up: [0, 1, 0.05] };
  for (const u of [0.15, 0.4, 0.65]) H.lamps.push({ p: along(P, u), r: r0 * 1.5, k: 0.7 });
  hollow(H, q, o.bare ?? 0.4, seed, 0.82, 18, 12); const n = cover(H, q, { L: 1.4, seed: seed * 31, belly: 2, wild: 0.7, tailLen: 0.7 });
  const top = along(P, 1), d = norm(add(top, along(P, 0.93), -1)); if (o.king !== null) littleKing(H, add(top, d, 0.05), o.king ?? [1, 0.2, 0], { L: 1.12, lean: 0.12, point: o.king ? [o.king[0], o.king[1], -0.5] : null });
  return n;
}
export { jar };
