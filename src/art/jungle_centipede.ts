// THE GIANT CENTIPEDE of the trolls' jungle (small, one of a crowd), sculpted beside the finback in its engine and under its light (troll_way_beasts.ts): short and heavy, eight broad plates, each one clear plane with
// a light rear edge; one pair of strong hooked legs to a plate, the last pair long, a fork behind it; its front third stands up, so that one looks it in the face: a broad wedge, two sickle fangs that open sideways,
// two long feelers. Told as they are: s forward, u to its left, h up. What it stands like is its SPINE, from its tail's end to the back of its head, and where its legs are in their wave.
import { BELLY, EYE, HEAD, LEGS, MAW, SHELL, TOOTH, add, axes, box, cross, dot, egg, flesh, knee, melt, mix, norm, run, sub } from './troll_way_beasts';
import { capsule } from './solid/shapes';
import type { Part, V } from './troll_way_beasts';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
export type CentPose = {
  /** its spine, tail to neck; where its face goes; how far its fangs are open (0 to 1); */
  spine: V[]; look: V; fangs: number;
  /** its legs' wave: where in it the last pair is (turns), how much further each pair before it, how far a foot goes, how high */
  at: number; lag: number; far: number; high: number;
  /** its feelers: how far they are blown back (0 before it, 1 along its back), and apart */
  blown: number; wide?: number;
  /** how the legs that have no ground under them are held: 0 spread, 1 folded to the belly */
  fold?: number;
};
export type CentShape = { plates: number; width: number; leg: number; head: number };
/** THE ONE TAKEN of three outlines tried (docs/audit/2026-12-26/centipede). */
export const SHAPE: CentShape = { plates: 8, width: 0.27, leg: 0.58, head: 1.12 };
/** Along a curve through its points, even steps of its length: where, and which way it goes. */
function even(P: V[], n: number): { c: V; t: V }[] {
  const Q: V[] = [], M = 14, g = (i: number): V => P[mx(0, mn(P.length - 1, i))];
  for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < M; k++) { const t = k / M, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); Q.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)) as V); }
  Q.push(P[P.length - 1]);
  const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hy(...sub(Q[i], Q[i - 1])));
  return Array.from({ length: n }, (_, k) => { const w = (L[L.length - 1] * k) / (n - 1); let i = 1; while (i < Q.length - 1 && L[i] < w) i++; return { c: mix(Q[i - 1], Q[i], (w - L[i - 1]) / (L[i] - L[i - 1] + 1e-9)), t: norm(sub(Q[mn(Q.length - 1, i + 1)], Q[mx(0, i - 2)])) }; });
}
/** HOW LARGE it is painted: a small one, beside the finback's three tiles. */
export const SIZE = 0.82;
/** All of a figure larger or smaller about the place it stands on: worked out at that size, so that a dot stays a dot. */
const sized = (P: Part[], k: number): Part[] => P.map((q) => { const w = (f: Part['f'], g = 1): Part['f'] => (s, u, h) => f(s / k, u / k, h / k) * g; return { ...q, f: w(q.f, k), m: typeof q.m === 'number' ? q.m : w(q.m), v: q.v && w(q.v), glow: q.glow && w(q.glow), lo: q.lo.map((v) => v * k) as V, hi: q.hi.map((v) => v * k) as V }; });
/** (the same pose with its body swung to the other side) */
export const turnedOver = (p: CentPose): CentPose => ({ ...p, spine: p.spine.map((v) => [v[0], -v[1], v[2]] as V), look: [p.look[0], -p.look[1], p.look[2]] });
export const centipede = (p: CentPose, q: CentShape = SHAPE, size = SIZE): Part[] => sized(built(p, q), size);
function built(p: CentPose, q: CentShape): Part[] {
  const out: Part[] = [], N = q.plates, E = even(p.spine, 2 * N + 1), all = p.spine.reduce((l, v, i) => (i ? l + hy(...sub(v, p.spine[i - 1])) : 0), 0), half = all / N / 2;
  // (its left side carried along the spine, so that where it stands up its belly is before it)
  let left: V = norm(cross([0, 0, 1], [E[0].t[0], E[0].t[1], 0])); const F = E.map(({ c, t }) => { left = norm(sub(left, [t[0] * dot(left, t), t[1] * dot(left, t), t[2] * dot(left, t)])); return { c, t, l: left, n: cross(t, left) }; });
  const broad = (k: number): number => q.width * (0.74 + 0.26 * sin(PI * mn(1, 0.16 + 0.8 * k)) + 0.06 * sin(k * PI));
  // THE BODY under the plates: a pale belly, a seam to a plate
  { const P = F.map((e) => add(e.c, e.n, -0.05)), R = F.map((_, i) => broad(i / (F.length - 1)) * (i ? 0.56 : 0.2)), near = (s: number, u: number, h: number): [number, number, number] => { let e = 9, k = 0; F.forEach((g, i) => { const d = hy(s - g.c[0], u - g.c[1], h - g.c[2]); if (d < e) (e = d), (k = i); }); const d = sub([s, u, h], F[k].c); return [k, dot(d, F[k].n), dot(d, F[k].t)]; };
    out.push(flesh('belly', P, R, (s, u, h) => (near(s, u, h)[1] > -0.03 ? SHELL : BELLY), (s, u, h) => { const [k, n, t] = near(s, u, h), a = (k + t / half) / 2, seam = ab(a - Math.round(a)); return n > -0.03 ? -4 : seam < 0.13 ? -0.8 : 2.4; }, 0.04)); }
  for (let i = 0; i < N; i++) {
    const e = F[2 * i + 1], k = (i + 0.5) / N, w = broad(k), a = half * 1.16, Q = axes(e.c, e.t, e.n), hi = 0.15 * (w / q.width);
    // (its rear edge stands over the one behind it, and catches the light; its rear corners go out to a point each)
    const X = (s: number, u: number, h: number): V => { const [x, z, y] = Q(s, u, h); return [x, y, z + 0.3 * x]; };
    out.push({ n: `plate${i}`, m: SHELL, ...box([e.c], mx(a, w) + 0.16), v: (s, u, h) => { const [x, y] = X(s, u, h); return -2.6 + (x < -a * 0.52 ? 2.9 : x > a * 0.45 ? -1.0 : 0) + (ab(y) > w * 0.86 ? 0.9 : 0); }, f: (s, u, h) => { const [x, y, z] = X(s, u, h), r = Math.pow(Math.pow(ab(x) / a, 4) + Math.pow(ab(y) / (w * (1 - 0.16 * (x / a))), 3.4) + Math.pow(ab(z) / hi, 2.2), 1 / 2.8); return mx(melt((r - 1) * mn(a, w, hi) * 0.8, capsule(x, ab(y), z, [-a * 0.55, w * 0.95, -0.02], [-a * 1.12, w * 1.24, -0.03], 0.045, 0.008), 0.04), -z - 0.05); } });
  }
  // THE LEGS, a pair to a plate but the first of the raised ones: out of the plate's side, high at the knee, a hook at its end
  for (let i = 0; i < N; i++) for (const o of [1, -1]) {
    const e = F[2 * i + 1], w = broad((i + 0.5) / N), up = mx(0, e.c[2] - 0.3), hip = add(add(e.c, e.l, w * 0.72 * o), e.n, -0.05), wave = 2 * PI * (p.at + i * p.lag + (o > 0 ? 0 : 0.5)), fl = norm([e.t[0], e.t[1], 0]);
    if (!i) {
      // (the last pair: a long fork behind it)
      const b = add(add(add(hip, e.t, -0.34), e.l, 0.2 * o), [0, 0, 0.1]), c = add(add(add(hip, e.t, -0.72), e.l, 0.3 * o), [0, 0, 0.05 + 0.04 * sin(wave)]); c[2] = mx(0.06, c[2]);
      out.push(flesh(`leg${i}${o}`, [hip, b, c], [0.052, 0.042, 0.01], LEGS, (s, u, h) => (hy(...sub([s, u, h], c)) < 0.16 ? -1.6 : 0.5), 0.04)); continue;
    }
    let foot: V, K: V;
    if (up < 0.12) {
      const go = cos(wave) * p.far, lift = mx(0, -sin(wave)) * p.high;
      foot = add(add(e.c, e.l, (w + q.leg * 0.8) * o), fl, go + 0.08 * (i - 3)); foot[2] = 0.012 + lift;
      K = knee(hip, foot, q.leg * 0.56, q.leg * 0.66, [0.12 * fl[0], 0.3 * e.l[1] * o, 1]);
    } else {
      const f = p.fold ?? 0, reach = q.leg * 0.84; foot = add(add(add(hip, e.l, reach * (0.86 - 0.6 * f) * o), e.n, -reach * (0.3 + 0.1 * sin(wave))), e.t, reach * (-0.1 + 0.26 * cos(wave)));
      K = knee(hip, foot, q.leg * 0.52, q.leg * 0.5, add(e.t, e.l, 0.9 * o));
    }
    const hook = add(foot, norm(sub(foot, K)), 0.001), tip = add(hook, up < 0.12 ? add([0, 0, -0.02], e.l, -0.05 * o) : add([e.l[0] * -0.07 * o, e.l[1] * -0.07 * o, 0], e.n, -0.05));
    out.push(flesh(`leg${i}${o}`, [hip, mix(hip, K, 0.5), K, mix(K, foot, 0.55), foot], [0.05, 0.05, 0.043, 0.032, 0.02], LEGS, (s, u, h) => { const d = hy(...sub([s, u, h], K)); return d < 0.07 ? 1.7 : 0.1; }, 0.03), { n: `claw${i}${o}`, m: HEAD, v: () => -1.4, ...box([mix(K, foot, 0.72), foot, tip], 0.06), f: run([mix(K, foot, 0.74), foot, tip], [0.03, 0.022, 0.006], 0.02) });
  }
  // THE HEAD: a broad wedge, flat, widest at its cheeks; under it the two great fangs, hinged at its sides
  const G = 1.06 * q.head, neck = F[F.length - 1], L = norm(p.look), side = norm(sub(neck.l, [L[0] * dot(neck.l, L), L[1] * dot(neck.l, L), L[2] * dot(neck.l, L)])), top = cross(L, side), o = add(neck.c, L, 0.1), H = (a: number, b: number, c: number): V => add(add(add(o, L, a * G), side, b * G), top, c * G), W = (s: number, u: number, h: number): V => { const d = sub([s, u, h], o); return [dot(d, L) / G, dot(d, side) / G, dot(d, top) / G]; };
  out.push({ n: 'skull', m: HEAD, ...box([o, H(0.2, 0, 0)], 0.42), v: (s, u, h) => { const [x, y, z] = W(s, u, h); return (x < -0.07 && z > 0 ? 1.7 : 0) + (ab(y) < 0.022 && z > 0 && x < 0.16 ? -1.5 : 0) + (z < -0.035 ? -1.2 : 0.2); }, f: (s, u, h) => { const [x, y, z] = W(s, u, h), b = 0.235 - 0.62 * mx(0, x - 0.02), r = Math.pow(Math.pow(ab(x - 0.05) / 0.235, 2.8) + Math.pow(ab(y) / mx(0.06, b), 2.8) + Math.pow(ab(z - 0.1 * (0.05 - x)) / 0.082, 2.2), 1 / 2.5); return melt((r - 1) * 0.1, egg(x, ab(y), z, [-0.02, 0.15, 0.03], [0.11, 0.08, 0.085]), 0.04) * G * 0.85; } });
  // (each a sickle: a thick orange root out of the cheek, a pale point; open, they stand wide; shut, their points cross before its mouth)
  for (const y of [1, -1]) {
    const g = -0.34 + 1.0 * p.fangs, B = [[0, 0], [0.11, 0.075], [0.23, 0.095], [0.34, 0.055], [0.41, -0.045]].map(([a, b]) => H(0.06 + a * cos(g) - b * sin(g), (0.185 + a * sin(g) + b * cos(g)) * y, -0.085 - 0.12 * a));
    out.push(flesh(`jawroot${y}`, [H(-0.06, 0.15 * y, -0.04), B[0], B[1]], [0.07, 0.082, 0.066], HEAD, () => 0.2, 0.04), { n: `fang${y}`, m: TOOTH, v: (s, u, h) => (W(s, u, h)[2] > -0.1 ? 1.4 : 0.2), ...box(B, 0.09), f: run([mix(B[0], B[1], 0.85), ...B.slice(1)], [0.056, 0.062, 0.06, 0.044, 0.008], 0.03) });
  }
  out.push({ n: 'maw', m: MAW, v: () => 1.0, ...box([H(0.16, 0, -0.08)], 0.2), f: (s, u, h) => { const [x, y, z] = W(s, u, h); return egg(x, y, z, [0.15, 0, -0.08], [0.1, 0.09, 0.04]) * G; } });
  // THE FEELERS: long, from its brow; it runs, and they whip back
  for (const y of [1, -1]) {
    const b = p.blown, w = p.wide ?? 1, a = H(0.1, 0.05 * y, 0.075), Z: V = [0, 0, 1];
    const q1 = (f: number, o: number, z: number): V => add(add(add(a, L, f), side, o * w * y), Z, z), m1 = q1(0.02 - 0.1 * b, 0.06, 0.26 - 0.06 * b), m2 = q1(0.08 - 0.46 * b, 0.28, 0.5 - 0.14 * b), m3 = q1(0.2 - 0.86 * b, 0.56, 0.56 - 0.2 * b), e = q1(0.34 - 1.2 * b, 0.8, 0.44 - 0.18 * b);
    out.push(flesh(`feeler${y}`, [a, m1, m2, m3, e], [0.036, 0.032, 0.028, 0.022, 0.01], HEAD, (s, u, h) => (hy(...sub([s, u, h], a)) < 0.3 ? 1.1 : 1.6), 0.05));
  }
  // (narrow, slanted down to the middle, under a brow: pink at their ends, gold within)
  const lid = (y: number, z: number): number => z - 0.052 - 0.5 * (ab(y) - 0.12);
  out.push({ n: 'eye', m: EYE, glow: (s, u, h) => (ab(ab(W(s, u, h)[1]) - 0.115) < 0.03 ? 7 : 2.3), ...box([o], 0.36), f: (s, u, h) => { const [x, y, z] = W(s, u, h); return (hy((x - 0.165) / 0.055, (ab(y) - 0.12) / 0.062, lid(y, z) / 0.03) - 1) * 0.03 * G; } });
  out.push({ n: 'brow', m: HEAD, v: () => 1.3, ...box([o], 0.4), f: (s, u, h) => { const [x, y, z] = W(s, u, h); return capsule(x, ab(y), z, [0.2, 0.045, 0.052], [0.1, 0.2, 0.115], 0.02, 0.03) * G; } });
  return out;
}

const P0: Omit<CentPose, 'spine'> = { look: [1, 0, -0.3], fangs: 0.55, at: 0.1, lag: 0.16, far: 0.12, high: 0.1, blown: 0.1 };
/** IT STANDS, its front third up in an S. */
export const STANDS: CentPose = { ...P0, look: [1, 0, -0.08], fangs: 0.62, far: 0.05, spine: [[-1.3, 0.24, 0.18], [-1.0, 0.44, 0.2], [-0.62, 0.32, 0.21], [-0.3, 0.02, 0.21], [-0.02, -0.12, 0.27], [0.1, -0.05, 0.62], [0.02, 0.0, 1.0], [0.1, 0, 1.26]] };
/** (the other two outlines tried: longer and thinner, of ten plates; broad and squat, of seven) */
export const OTHERS: [CentShape, V[]][] = [
  [{ plates: 11, width: 0.2, leg: 0.5, head: 0.95 }, [[-1.5, 0.3, 0.16], [-1.16, 0.5, 0.18], [-0.76, 0.34, 0.18], [-0.44, -0.02, 0.18], [-0.1, -0.1, 0.22], [0.12, 0.0, 0.5], [0.1, 0.03, 0.86], [0.26, 0, 1.04]]],
  [{ plates: 7, width: 0.36, leg: 0.52, head: 1.35 }, [[-1.0, 0.5, 0.2], [-0.7, 0.24, 0.24], [-0.36, 0.02, 0.24], [-0.04, -0.03, 0.27], [0.18, 0.0, 0.44], [0.24, 0.0, 0.7], [0.4, 0, 0.84]]],
];
/** ITS BITE: it gathers itself; rears to his chest and stands there a moment, fangs wide; throws its whole length at him; is down on him, and they clap shut; draws itself back. */
export const BITE: CentPose[] = [
  { ...P0, look: [1, 0, -0.02], fangs: 0.75, at: 0.3, blown: 0.35, spine: [[-1.12, 0.2, 0.18], [-0.78, 0.06, 0.21], [-0.44, -0.1, 0.22], [-0.12, -0.03, 0.27], [0.06, 0.04, 0.5], [0.02, 0.05, 0.84], [0.0, 0.02, 1.1], [0.18, 0, 1.26]] },
  { ...P0, look: [1, 0, -0.06], fangs: 1, at: 0.42, far: 0.05, blown: 0.62, wide: 1.25, spine: [[-1.0, 0.14, 0.18], [-0.68, 0.03, 0.2], [-0.36, -0.04, 0.22], [-0.1, 0.0, 0.4], [-0.02, 0.02, 0.76], [-0.06, 0.02, 1.12], [-0.04, 0.01, 1.44], [0.16, 0, 1.6]] },
  { ...P0, look: [1, 0, -0.62], fangs: 1, at: 0.5, far: 0.05, blown: 0.9, spine: [[-0.8, 0.06, 0.2], [-0.46, 0.0, 0.28], [-0.14, 0.0, 0.48], [0.16, 0.0, 0.78], [0.5, 0.0, 1.0], [0.86, 0, 1.0], [1.18, 0, 0.82], [1.4, 0, 0.62]] },
  { ...P0, look: [1, 0, -0.4], fangs: 0, at: 0.6, far: 0.1, blown: 0.8, spine: [[-0.52, 0.0, 0.3], [-0.2, 0.0, 0.42], [0.14, 0.0, 0.36], [0.48, 0.0, 0.23], [0.82, 0.0, 0.2], [1.14, 0, 0.2], [1.44, 0, 0.22], [1.66, 0, 0.21]] },
  { ...P0, look: [1, 0, -0.26], fangs: 0.35, at: 0.75, blown: 0.4, spine: [[-0.86, -0.08, 0.18], [-0.52, -0.03, 0.25], [-0.18, 0.06, 0.3], [0.16, 0.06, 0.24], [0.48, 0, 0.23], [0.74, 0, 0.38], [0.86, 0, 0.66], [1.04, 0, 0.8]] },
];
/** IT RUNS (`at`: where in its one wave, turns): the wave goes through body and legs, head to tail; its feelers whip back. */
export const runs = (at: number): CentPose => { const w = (x: number): number => 0.17 * sin(2 * PI * (at + x * 0.62)); return { ...P0, look: [1, 0.25 * cos(2 * PI * at), -0.16], fangs: 0.45, at, lag: 0.17, far: 0.19, high: 0.15, blown: 0.72, spine: [[-1.2, w(-1.2) * 1.3, 0.18], [-0.82, w(-0.82), 0.21], [-0.44, w(-0.44), 0.21], [-0.06, w(-0.06), 0.21], [0.3, w(0.3) * 0.8, 0.25], [0.6, w(0.6) * 0.6, 0.42], [0.8, w(0.8) * 0.4, 0.66], [1.0, w(1.0) * 0.3, 0.78]] }; };
