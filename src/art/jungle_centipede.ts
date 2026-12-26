// THE GIANT CENTIPEDE of the trolls' jungle (small, one of a crowd), sculpted beside the finback in its engine and under its light (troll_way_beasts.ts): short and heavy, eight broad plates, each one clear plane with
// a light rear edge; one pair of long thin legs to a plate, one knee arched high, a yellow hook at the end, the last pair a fork behind it; its front half ALWAYS stands up, bent back like a cobra, the pale belly before it
// and the legs of those plates spread open like ribs: a small smooth shield of a head, two yellow eyes, two sickle fangs that open sideways, two long feelers. Told as they are: s forward, u to its left, h up. What it stands like is its SPINE, from its tail's end to the back of its head, and where its legs are in their wave.
import { BELLY, EYE, HEAD, LEGS, MAW, ROCK, SHELL, TOOTH, add, axes, box, cross, dot, egg, flesh, knee, melt, mix, norm, run, sub } from './troll_way_beasts';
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
  /** how the legs that have no ground under them are held: 0 spread, 1 folded to the belly; `clench`: where in it (turns) the shutting and opening that goes down them one after the other is */
  fold?: number; clench?: number;
  /** its feelers feeling about: where in it (turns); lying limp on the ground, 0 to 1 */
  feel?: number; limp?: number;
  /** its body turned round itself, 1 on its left side, -1 on its right; all its legs drawn in to its belly, 0 to 1 */
  roll?: number; drawn?: number;
  /** its feet on the ground: 0 where they were set down (`Feet`), 1 going, as in its run */
  loose?: number;
};
/** Where feet stand that stay where they were set down: pair and side ("3-1"). */
export type Feet = Record<string, V>;
export type CentShape = { plates: number; width: number; leg: number; head: number };
/** THE ONE TAKEN of three outlines tried (docs/audit/2026-12-26/centipede). */
export const SHAPE: CentShape = { plates: 8, width: 0.27, leg: 0.88, head: 0.9 };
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
export const centipede = (p: CentPose, q: CentShape = SHAPE, size = SIZE, set?: Feet): Part[] => sized(built(p, q, set), size);
const soft = (a: number, b: number, x: number): number => { const k = mx(0, mn(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** (its walk: the share of its round a foot is on the ground, set down before it and carried back under it at one pace, so that it stays where it is set down) */
export const DUTY = 0.55;
const steps = (u0: number, far: number, high: number): [number, number] => { const u = ((u0 % 1) + 1) % 1; return u < DUTY ? [far * (1 - (2 * u) / DUTY), 0] : [far * (-1 + 2 * soft(0, 1, (u - DUTY) / (1 - DUTY))), high * sin(((u - DUTY) / (1 - DUTY)) * PI)]; };
/** Where each pair's feet stand under it as it is posed. */
export function feetOf(p: CentPose, pairs: number[], q: CentShape = SHAPE): Feet { const out: Feet = {}; built(p, q, undefined, out); return Object.fromEntries(Object.entries(out).filter(([k]) => pairs.includes(Number(k.slice(0, 1))))); }
function built(p: CentPose, q: CentShape, set?: Feet, tell?: Feet): Part[] {
  const out: Part[] = [], N = q.plates, E = even(p.spine, 2 * N + 1), all = p.spine.reduce((l, v, i) => (i ? l + hy(...sub(v, p.spine[i - 1])) : 0), 0), half = all / N / 2;
  // (its left side carried along the spine, so that where it stands up its belly is before it)
  const go0 = E.find((e) => hy(e.t[0], e.t[1]) > 0.05)?.t ?? [1, 0, 0]; let left: V = norm(cross([0, 0, 1], [go0[0], go0[1], 0])); const F = E.map(({ c, t }) => { left = norm(sub(left, [t[0] * dot(left, t), t[1] * dot(left, t), t[2] * dot(left, t)])); return { c, t, l: left, n: cross(t, left) }; });
  // (what stands up is square to where it looks: its ribs open to both sides of its face)
  { const Y = norm(cross([0, 0, 1], [p.look[0], p.look[1], 0])); for (const g of F) { const k = mx(0, mn(1, (g.c[2] - 0.3) / 0.35)) * (1 - ab(p.roll ?? 0)); if (!k) continue; const m = mix(g.l, Y, k), d = dot(m, g.t); g.l = norm(sub(m, [g.t[0] * d, g.t[1] * d, g.t[2] * d])); g.n = cross(g.t, g.l); } }
  if (p.roll) { const a = p.roll * PI * 0.4, c = cos(a), n = sin(a); for (const g of F) { const l = g.l, up = g.n; g.l = add([l[0] * c, l[1] * c, l[2] * c], up, n); g.n = add([up[0] * c, up[1] * c, up[2] * c], l, -n); } }
  const broad = (k: number): number => q.width * (0.74 + 0.26 * sin(PI * mn(1, 0.16 + 0.8 * k)) + 0.06 * sin(k * PI));
  // THE BODY under the plates: a pale belly, a seam to a plate
  { const P = F.map((e) => add(e.c, e.n, -0.05)), R = F.map((_, i) => broad(i / (F.length - 1)) * (i ? (i < F.length - 1 ? 0.56 : 0.34) : 0.2)), near = (s: number, u: number, h: number): [number, number, number] => { let e = 9, k = 0; F.forEach((g, i) => { const d = hy(s - g.c[0], u - g.c[1], h - g.c[2]); if (d < e) (e = d), (k = i); }); const d = sub([s, u, h], F[k].c); return [k, dot(d, F[k].n), dot(d, F[k].t)]; };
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
      const b = add(add(add(hip, e.t, -0.34), e.l, 0.2 * o), [0, 0, 0.1]), c = add(add(add(hip, e.t, -0.72), e.l, 0.3 * o), [0, 0, 0.05 + 0.04 * sin(wave)]); if (e.c[2] > 0.1) (c[2] = mx(0.06, c[2])), (b[2] = mx(0.07, b[2]));
      out.push(flesh(`leg${i}${o}`, [hip, b, c], [0.052, 0.042, 0.01], LEGS, (s, u, h) => (hy(...sub([s, u, h], c)) < 0.16 ? -1.6 : 0.5), 0.04)); continue;
    }
    const Z: V = [0, 0, 1], air = soft(0.05, 0.19, up), len = q.leg * (1 - 0.42 * air * mx(0, (i - N / 2) / (N / 2)));
    const [go, lift] = steps(p.at - i * p.lag + (o > 0 ? 0 : 0.5), p.far, p.high), mine = add(add(e.c, e.l, (w + q.leg * 0.66) * o), fl, go + 0.2 * (i - 2)); mine[2] = 0.012 + lift;
    const was = set?.[`${i}${o > 0 ? '+' : '-'}`], down = was ? mix(was, mine, p.loose ?? 0) : mine; if (tell) tell[`${i}${o > 0 ? '+' : '-'}`] = mine;
    // (no ground under it: out to its side like a rib, the knee high, the hook hanging)
    const f = mn(1, (p.fold ?? 0) + (p.clench === undefined ? 0 : 0.62 * Math.pow(mx(0, sin(2 * PI * (p.clench + i * 0.17))), 1.5))), rib = add(add(add(hip, e.l, len * (0.88 - 0.6 * f) * o), e.n, len * (0.06 - 0.08 * sin(wave) - 0.42 * f)), Z, len * (0.17 - 0.07 * cos(wave) - 0.1 * f));
    // (drawn in, as the dead have them, or still under the ground)
    const shut = mx(p.drawn ?? 0, soft(0.14, -0.04, e.c[2])), held = add(add(add(e.c, e.n, -len * (0.5 + 0.05 * sin(i * 2.4 + o))), e.l, 0.1 * o), e.t, len * 0.16 * sin(i * 1.7 + o));
    const foot: V = mix(mix(down, rib, air), held, shut), l1 = len * 0.5, l2 = len * (0.62 - 0.06 * air), bend: V = mix(mix([0.1 * fl[0], 0.25 * e.l[1] * o, 1], add(Z, e.l, 0.3 * o), air), add([e.l[0] * o, e.l[1] * o, e.l[2] * o], e.n, -0.35), shut);
    const K = knee(hip, foot, l1, l2, bend);
    const hook = foot, tip = add(add(hook, Z, -0.02 - 0.11 * air * (1 - shut)), e.l, -0.03 * o);
    out.push(flesh(`leg${i}${o}`, [hip, K, mix(K, foot, 0.6)], [0.046, 0.038, 0.03], LEGS, (s, u, h) => (hy(...sub([s, u, h], K)) < 0.07 ? 1.4 : -0.5), 0.015), { n: `claw${i}${o}`, m: LEGS, v: () => 2.4, ...box([mix(K, foot, 0.6), foot, tip], 0.07), f: run([mix(K, foot, 0.62), foot, tip], [0.032, 0.026, 0.012], 0.015) });
  }
  // THE HEAD: a broad wedge, flat, widest at its cheeks; under it the two great fangs, hinged at its sides
  const G = 1.06 * q.head, neck = F[F.length - 1], L = norm(p.look), side = norm(sub(neck.l, [L[0] * dot(neck.l, L), L[1] * dot(neck.l, L), L[2] * dot(neck.l, L)])), top = cross(L, side), o = add(neck.c, L, 0.13), H = (a: number, b: number, c: number): V => add(add(add(o, L, a * G), side, b * G), top, c * G), W = (s: number, u: number, h: number): V => { const d = sub([s, u, h], o); return [dot(d, L) / G, dot(d, side) / G, dot(d, top) / G]; };
  out.push({ n: 'skull', m: HEAD, ...box([o, H(0.2, 0, 0)], 0.42), v: (s, u, h) => { const [x, , z] = W(s, u, h); return z < -0.035 ? -1.6 : x < 0.07 ? 1.5 : -0.5; }, f: (s, u, h) => { const [x, y, z] = W(s, u, h), b = 0.235 - 0.62 * mx(0, x - 0.02), r = Math.pow(Math.pow(ab(x - 0.05) / 0.235, 2.8) + Math.pow(ab(y) / mx(0.06, b), 2.8) + Math.pow(ab(z - 0.1 * (0.05 - x)) / 0.082, 2.2), 1 / 2.5); return melt((r - 1) * 0.1, egg(x, ab(y), z, [-0.02, 0.15, 0.03], [0.11, 0.08, 0.085]), 0.04) * G * 0.85; } });
  // (each a sickle: a thick orange root out of the cheek, a pale point; open, they stand wide; shut, their points cross before its mouth)
  for (const y of [1, -1]) {
    const g = -0.34 + 1.0 * p.fangs, B = [[0, 0], [0.11, 0.075], [0.23, 0.095], [0.34, 0.055], [0.41, -0.045]].map(([a, b]) => H(0.06 + a * cos(g) - b * sin(g), (0.185 + a * sin(g) + b * cos(g)) * y, -0.085 - 0.12 * a));
    out.push(flesh(`jawroot${y}`, [H(-0.06, 0.15 * y, -0.04), B[0], B[1]], [0.07, 0.082, 0.066], HEAD, () => 0.2, 0.04), { n: `fang${y}`, m: TOOTH, v: (s, u, h) => (W(s, u, h)[2] > -0.1 ? 1.4 : 0.2), ...box(B, 0.09), f: run([mix(B[0], B[1], 0.85), ...B.slice(1)], [0.056, 0.062, 0.06, 0.044, 0.008], 0.03) });
  }
  out.push({ n: 'maw', m: MAW, v: () => 1.0, ...box([H(0.16, 0, -0.08)], 0.2), f: (s, u, h) => { const [x, y, z] = W(s, u, h); return egg(x, y, z, [0.15, 0, -0.08], [0.1, 0.09, 0.04]) * G; } });
  // THE FEELERS: long, from its brow; it runs, and they whip back
  for (const y of [1, -1]) {
    const b = p.blown, w = p.wide ?? 1, a = H(0.04, 0.09 * y, 0.07), Z: V = [0, 0, 1], lie = p.limp ?? 0, flat = norm([-L[1], L[0], 0]), feel = (n: number): number => (p.feel === undefined ? 0 : sin(2 * PI * (p.feel + (y > 0 ? 0 : 0.37)) - n * 0.9) * n);
    const q1 = (f: number, o: number, z: number, n = 0): V => { const v = add(add(add(a, L, f + 0.05 * feel(n)), side, o * w * y), Z, z + 0.075 * feel(n)); if (!lie) return v; const d = add(add(a, L, f + 0.12 * n), flat, o * 0.55 * y); d[2] = mx(0.035, a[2] - 0.2 * n); return mix(v, d, lie); };
    const m1 = q1(0.02 - 0.1 * b, 0.06, 0.26 - 0.06 * b, 0.4), m2 = q1(0.08 - 0.46 * b, 0.28, 0.5 - 0.14 * b, 1), m3 = q1(0.2 - 0.86 * b, 0.56, 0.56 - 0.2 * b, 1.7), e = q1(0.34 - 1.2 * b, 0.8, 0.44 - 0.18 * b, 2.4);
    out.push(flesh(`feeler${y}`, [a, m1, m2, m3, e], [0.034, 0.03, 0.026, 0.022, 0.01], HEAD, () => 0.4, 0.05));
  }
  // (two plain eyes, yellow, at the corners of the shield)
  out.push({ n: 'eye', m: EYE, glow: () => 7.4, ...box([o], 0.36), f: (s, u, h) => { const [x, y, z] = W(s, u, h); return (hy(x - 0.15, ab(y) - 0.135, z - 0.05) - 0.05) * G; } });
  return out;
}

const P0: Omit<CentPose, 'spine'> = { look: [1, 0, -0.3], fangs: 0.55, at: 0.1, lag: 0.16, far: 0.12, high: 0.1, blown: 0.1, wide: 1, fold: 0, limp: 0, roll: 0, drawn: 0, loose: 0 };
/** IT STANDS, its front half up, bent back like a cobra. */
export const STANDS: CentPose = { ...P0, look: [1, 0, -0.12], fangs: 0.62, far: 0.05, spine: [[-1.34, 0.3, 0.18], [-1.0, 0.42, 0.2], [-0.62, 0.26, 0.21], [-0.26, 0.0, 0.21], [0.06, -0.08, 0.3], [0.2, -0.03, 0.66], [0.1, 0, 1.08], [-0.02, 0, 1.46], [0.1, 0, 1.76]] };
/** (the other two outlines tried: longer and thinner, of ten plates; broad and squat, of seven) */
export const OTHERS: [CentShape, V[]][] = [
  [{ plates: 11, width: 0.2, leg: 0.5, head: 0.95 }, [[-1.5, 0.3, 0.16], [-1.16, 0.5, 0.18], [-0.76, 0.34, 0.18], [-0.44, -0.02, 0.18], [-0.1, -0.1, 0.22], [0.12, 0.0, 0.5], [0.1, 0.03, 0.86], [0.26, 0, 1.04]]],
  [{ plates: 7, width: 0.36, leg: 0.52, head: 1.35 }, [[-1.0, 0.5, 0.2], [-0.7, 0.24, 0.24], [-0.36, 0.02, 0.24], [-0.04, -0.03, 0.27], [0.18, 0.0, 0.44], [0.24, 0.0, 0.7], [0.4, 0, 0.84]]],
];
/** ITS BITE: it gathers itself; rears to his chest and stands there a moment, fangs wide; throws its whole length at him; is down on him, and they clap shut; draws itself back. */
export const BITE: CentPose[] = [
  { ...P0, look: [1, 0, -0.06], fangs: 0.75, at: 0.3, blown: 0.35, spine: [[-1.24, 0.2, 0.18], [-0.9, 0.1, 0.21], [-0.54, -0.1, 0.22], [-0.2, -0.05, 0.24], [0.06, 0.0, 0.34], [0.12, 0.03, 0.68], [-0.06, 0.03, 1.02], [-0.16, 0.01, 1.34], [0.02, 0, 1.56]] },
  { ...P0, look: [1, 0, -0.1], fangs: 1, at: 0.42, far: 0.05, blown: 0.62, wide: 1.25, spine: [[-1.1, 0.14, 0.18], [-0.76, 0.03, 0.2], [-0.42, -0.04, 0.22], [-0.1, 0.0, 0.3], [0.1, 0.02, 0.62], [0.06, 0.02, 1.04], [-0.06, 0.01, 1.46], [-0.08, 0, 1.8], [0.1, 0, 2.02]] },
  { ...P0, look: [1, 0, -0.62], fangs: 1, at: 0.5, far: 0.05, blown: 0.9, spine: [[-0.96, 0.06, 0.2], [-0.62, 0.0, 0.25], [-0.38, 0.0, 0.33], [-0.14, 0.0, 0.48], [0.08, 0.0, 0.72], [0.42, 0.0, 1.0], [0.82, 0, 1.08], [1.18, 0, 0.92], [1.46, 0, 0.66]] },
  { ...P0, look: [1, 0, -0.4], fangs: 0, at: 0.6, far: 0.1, blown: 0.8, spine: [[-0.72, 0.0, 0.26], [-0.36, 0.0, 0.4], [-0.06, 0.0, 0.42], [0.2, 0.0, 0.34], [0.46, 0.0, 0.24], [0.78, 0.0, 0.2], [1.14, 0, 0.2], [1.48, 0, 0.22], [1.74, 0, 0.21]] },
  { ...P0, look: [1, 0, -0.2], fangs: 0.35, at: 0.75, blown: 0.4, spine: [[-1.02, -0.08, 0.18], [-0.66, -0.03, 0.22], [-0.3, 0.06, 0.25], [0.06, 0.06, 0.22], [0.38, 0, 0.26], [0.6, 0, 0.5], [0.6, 0, 0.86], [0.56, 0, 1.12], [0.74, 0, 1.32]] },
];
/** (drawn down into itself; and thrown back as high as it goes, over its own rear: from there it comes down) */
export const GATHERS: CentPose = { ...P0, look: [1, 0, 0.05], fangs: 0.8, at: 0.3, blown: 0.4, fold: 0.25, spine: [[-1.28, 0.24, 0.18], [-0.96, 0.18, 0.22], [-0.62, -0.06, 0.25], [-0.3, -0.08, 0.25], [-0.04, 0.0, 0.32], [0.08, 0.04, 0.6], [-0.04, 0.04, 0.9], [-0.14, 0.02, 1.14], [0.02, 0, 1.28]] };
export const TOPS: CentPose = { ...P0, look: [1, 0, 0.12], fangs: 1.05, at: 0.42, far: 0.05, blown: 0.55, wide: 1.25, spine: [[-1.2, 0.16, 0.18], [-0.86, 0.04, 0.2], [-0.52, -0.04, 0.22], [-0.2, 0.0, 0.3], [0.02, 0.02, 0.6], [-0.04, 0.02, 1.04], [-0.24, 0.01, 1.46], [-0.4, 0, 1.84], [-0.3, 0, 2.12]] };
export const FALLS: CentPose = { ...P0, look: [1, 0, -0.45], fangs: 1.1, at: 0.5, far: 0.05, blown: 1, spine: [[-1.0, 0.08, 0.19], [-0.64, 0.0, 0.25], [-0.28, 0.0, 0.4], [0.0, 0.0, 0.7], [0.16, 0.0, 1.06], [0.32, 0, 1.4], [0.54, 0, 1.66], [0.78, 0, 1.76], [1.0, 0, 1.66]] };
/** IT RUNS (`at`: where in its one wave, turns), its front half up all the while and leaning on: its rear goes low, the wave through body and legs from tail to head, its weight to the side its feet are on. */
export const FAR = 0.33;
/** (how far one round of its legs carries it, tiles: the game turns its pictures by the way it has gone) */
export const ROUND = ((2 * FAR) / DUTY) * SIZE;
export const runs = (at: number): CentPose => { const w = (x: number): number => 0.17 * sin(2 * PI * (at - x * 0.42)), h = (x: number): number => 0.03 * cos(4 * PI * (at - x * 0.42)); return { ...P0, look: [1, 0.16 * cos(2 * PI * at), -0.16], fangs: 0.5 + 0.12 * sin(4 * PI * at), at, lag: 0.17, far: FAR, high: 0.17, blown: 0.78 + 0.08 * sin(2 * PI * at), feel: at, spine: [[-1.34, w(-1.34) * 1.3, 0.17], [-0.98, w(-0.98), 0.19 + h(-0.98)], [-0.6, w(-0.6), 0.2 + h(-0.6)], [-0.22, w(-0.22), 0.21 + h(-0.22)], [0.16, w(0.14) * 0.8, 0.28 + h(0.16)], [0.42, w(0.36) * 0.62, 0.58 + h(0.3)], [0.47, w(0.5) * 0.55, 0.98 + h(0.5) * 1.3], [0.47, w(0.7) * 0.5, 1.3 + h(0.6) * 1.5], [0.66, w(0.9) * 0.48, 1.54 + h(0.7) * 1.6]] }; };

// ---------------------------------------------------------------------------------------------------------------- ITS MOVES (troll_way_clips.ts sets them to their frames)
const on = (p: CentPose, by: V, from = 3): V[] => p.spine.map((v, i) => { const k = soft(from, 8, i); return [v[0] + by[0] * k, v[1] + by[1] * k, v[2] + by[2] * k]; });
/** IT STANDS THERE and sways, `at` where in it (turns): its feelers feel, the legs before its belly shut and open one after the other. */
export const sways = (at: number): CentPose => { const a = 2 * PI * at; return { ...STANDS, spine: on(STANDS, [0.05 * sin(2 * a + 0.6), 0.11 * sin(a), 0.045 * sin(2 * a)], 3), look: [1, 0.2 * sin(a - 0.7), -0.12 + 0.06 * sin(2 * a)], fangs: 0.62 + 0.2 * sin(2 * a + 1), feel: 2 * at, clench: at }; };
/** (down, its pincers in the ground to the root; straining, its body back and its head still held; torn loose) */
export const STUCK: CentPose = { ...P0, look: [0.62, 0, -1], fangs: 0.42, at: 0.6, far: 0.05, blown: 0.72, spine: [[-0.86, 0.0, 0.22], [-0.5, 0.0, 0.42], [-0.1, 0.0, 0.5], [0.24, 0.0, 0.36], [0.56, 0.0, 0.24], [0.88, 0, 0.21], [1.18, 0, 0.24], [1.44, 0, 0.34], [1.62, 0, 0.4]] };
export const WHIPS: CentPose = { ...STUCK, blown: 0.2, spine: [[-0.92, 0.0, 0.34], [-0.56, 0.0, 0.3], [-0.18, 0.0, 0.24], [0.2, 0.0, 0.3], [0.54, 0.0, 0.42], [0.88, 0, 0.44], [1.18, 0, 0.36], [1.44, 0, 0.36], [1.62, 0, 0.39]] };
export const STRAINS: CentPose = { ...STUCK, look: [0.8, 0, -1], fangs: 0.3, blown: 0.45, spine: [[-1.2, 0.1, 0.18], [-0.86, 0.06, 0.22], [-0.5, 0.0, 0.3], [-0.12, -0.04, 0.5], [0.24, -0.04, 0.78], [0.62, 0, 0.86], [1.0, 0, 0.72], [1.34, 0, 0.52], [1.58, 0, 0.42]] };
export const LOOSE: CentPose = { ...P0, look: [1, 0.12, 0.4], fangs: 1, at: 0.8, blown: 0.1, wide: 1.2, spine: [[-1.3, 0.22, 0.18], [-0.98, 0.2, 0.2], [-0.62, 0.1, 0.22], [-0.28, 0.0, 0.24], [0.02, -0.03, 0.44], [0.12, 0.02, 0.84], [0.02, 0.08, 1.22], [0.04, 0.12, 1.5], [0.26, 0.12, 1.64]] };
/** THE HOLD: it crouches, springs with all of its length, comes down on him with its legs shut round him, and goes backward with him. */
export const CROUCH: CentPose = { ...P0, look: [1, 0, 0.12], fangs: 0.9, at: 0.2, far: 0.05, blown: 0.55, spine: [[-1.2, 0.3, 0.2], [-0.92, 0.1, 0.3], [-0.62, -0.14, 0.34], [-0.36, -0.12, 0.3], [-0.2, 0.06, 0.3], [-0.24, 0.12, 0.52], [-0.36, 0.06, 0.76], [-0.3, 0, 0.98], [-0.06, 0, 1.04]] };
export const SPRINGS: CentPose = { ...P0, look: [1, 0, 0.15], fangs: 1, at: 0.3, far: 0.05, blown: 1, spine: [[-1.1, 0.0, 0.2], [-0.82, 0.0, 0.34], [-0.52, 0.0, 0.6], [-0.22, 0.0, 0.9], [0.1, 0.0, 1.16], [0.44, 0, 1.34], [0.78, 0, 1.42], [1.08, 0, 1.4], [1.32, 0, 1.34]] };
export const OVER: CentPose = { ...P0, look: [1, 0, -0.25], fangs: 1, at: 0.4, far: 0.05, blown: 0.6, wide: 1.2, spine: [[-0.92, 0.0, 0.5], [-0.62, 0.0, 0.72], [-0.3, 0.0, 0.94], [0.02, 0.0, 1.14], [0.3, 0.0, 1.38], [0.48, 0, 1.66], [0.56, 0, 1.96], [0.6, 0, 2.22], [0.76, 0, 2.36]] };
export const HOLDS: CentPose = { ...P0, look: [1, 0, -0.95], fangs: 0.1, at: 0.5, far: 0.3, high: 0.14, blown: 0.5, fold: 0.85, spine: [[-1.1, 0.1, 0.18], [-0.76, 0.02, 0.21], [-0.4, -0.03, 0.22], [-0.04, 0.0, 0.26], [0.26, 0.0, 0.5], [0.5, 0, 0.74], [0.74, 0, 0.84], [0.98, 0, 0.72], [1.12, 0, 0.54]] };
/** (over the edge: straight up and over it) */
export const REACHES: CentPose = { ...P0, look: [1, 0, 0.5], fangs: 0.8, at: 0.3, blown: 0.8, spine: [[-0.72, 0.1, 0.18], [-0.44, 0.0, 0.24], [-0.2, 0.0, 0.42], [-0.06, 0.0, 0.76], [0.02, 0.0, 1.12], [0.06, 0, 1.48], [0.12, 0, 1.82], [0.22, 0, 2.1], [0.4, 0, 2.28]] };
/** STRUCK from before: its front is thrown back over its own rear; from behind: down on its face. */
export const BACKWARD: CentPose = { ...P0, look: [0.7, 0.35, 0.95], fangs: 1, at: 0.2, far: 0.05, blown: -0.08, wide: 1.4, spine: [[-1.36, 0.3, 0.18], [-1.04, 0.42, 0.2], [-0.7, 0.28, 0.21], [-0.38, 0.04, 0.24], [-0.12, -0.05, 0.42], [-0.16, 0.04, 0.8], [-0.42, 0.16, 1.1], [-0.72, 0.26, 1.28], [-0.86, 0.32, 1.46]] };
export const FORWARD: CentPose = { ...P0, look: [0.8, -0.3, -0.8], fangs: 0.8, at: 0.2, far: 0.05, blown: 1.05, spine: [[-1.2, 0.34, 0.24], [-0.86, 0.4, 0.34], [-0.5, 0.22, 0.34], [-0.14, 0.0, 0.28], [0.18, -0.08, 0.38], [0.46, -0.1, 0.66], [0.76, -0.14, 0.84], [1.04, -0.2, 0.78], [1.22, -0.26, 0.62]] };
/** DEAD, on its side: curled as they are found, its legs drawn in to its belly, its back outward; `k` how tight, `lies` 1 with its middle to its left, -1 to its right. */
export const curled = (k: number, lies: number): CentPose => ({ ...P0, at: 0.3, far: 0, blown: 0, limp: 1, fangs: 0.3 + 0.4 * (1 - k), roll: lies, drawn: 0.45 + 0.55 * k, look: ((): V => { const a = PI * (0.14 + 0.1 * k) + PI / 2 - 0.35; return [cos(a), sin(a) * lies, -0.1]; })(),
  spine: Array.from({ length: 9 }, (_, i): V => { const u = i / 8, a = PI * (-1.0 + 0.16 * (1 - k) + u * (1.24 - 0.26 * (1 - k))), R = (0.94 - 0.24 * u) * (1.26 - 0.26 * k); return [cos(a) * R - 0.08, (sin(a) * R * 0.92 + 0.42) * lies, 0.2 + 0.03 * u]; }) });
/** (falling: its front goes over to that side, all of its length after it) */
export const TOPPLES = (lies: number): CentPose => ({ ...P0, look: [0.7, 0.75 * lies, 0.1], fangs: 1, at: 0.3, far: 0.05, blown: 0.1, limp: 0, roll: 0.5 * lies, drawn: 0.25, spine: [[-1.2, 0.2 * lies, 0.2], [-0.92, 0.18 * lies, 0.23], [-0.58, 0.04 * lies, 0.26], [-0.22, -0.06 * lies, 0.3], [0.1, -0.04 * lies, 0.44], [0.32, 0.16 * lies, 0.72], [0.4, 0.46 * lies, 0.92], [0.42, 0.78 * lies, 0.86], [0.44, 1.02 * lies, 0.7]] });
/** OUT OF THE GROUND between two stones, its head first: `out` 0 all of it under, 1 its front out and high, 2 the rest drawn after it. */
export const DEEP: CentPose = { ...P0, look: [0.35, 0, 1], fangs: 0.2, at: 0.1, blown: 1, fold: 0.9, spine: Array.from({ length: 9 }, (_, i): V => [-0.84, 0, -3.3 + i * 0.37]) };
export const COMES: CentPose = { ...P0, look: [0.8, 0, 0.35], fangs: 0.9, at: 0.2, blown: 0.7, fold: 0.5, spine: [[-0.86, 0, -2.0], [-0.86, 0, -1.6], [-0.86, 0, -1.2], [-0.86, 0, -0.8], [-0.86, 0, -0.38], [-0.84, 0, 0.04], [-0.8, 0, 0.46], [-0.7, 0, 0.84], [-0.48, 0, 1.06]] };
export const CLEAR: CentPose = { ...P0, look: [1, 0, -0.3], fangs: 1, at: 0.4, blown: 0.8, spine: [[-0.9, 0, -0.95], [-0.88, 0, -0.55], [-0.84, 0, -0.12], [-0.7, 0, 0.26], [-0.38, 0, 0.46], [-0.02, 0, 0.62], [0.22, 0, 0.88], [0.38, 0, 1.08], [0.6, 0, 1.12]] };
export const DRAGS: CentPose = { ...P0, look: [1, 0.1, -0.1], fangs: 0.6, at: 0.6, blown: 0.4, spine: [[-1.02, 0.02, -0.16], [-0.86, 0.1, 0.14], [-0.54, 0.16, 0.24], [-0.2, 0.0, 0.22], [0.1, -0.06, 0.32], [0.24, -0.02, 0.68], [0.16, 0.02, 1.06], [0.1, 0.02, 1.4], [0.24, 0, 1.64]] };
/** (the two stones that are heaved up as it comes, `up` 0 to 1) */
export const stonesUp = (up: number): Part[] => ([[-0.62, 0.5, 0.27, 0.2, 0.34, 0.5], [-1.04, -0.46, 0.3, 0.23, 0.42, -0.4]] as const).map(([s0, u0, a, b, c, tip], i) => { const h0 = (0.12 + 0.42 * up) * SIZE - 0.42, Q = axes([s0 * SIZE, u0 * SIZE, h0], norm([1, 0.4 * tip, 0.5 * tip * up]), [0, 0, 1]); return { n: `rock${i}`, m: ROCK, v: (s, u, h) => (h > h0 + 0.16 ? 1.2 : -0.4), ...box([[s0 * SIZE, u0 * SIZE, h0]], 0.56), f: (s, u, h) => { const [x, y, z] = Q(s, u, h); return (Math.pow(Math.pow(ab(x) / a, 5) + Math.pow(ab(z) / b, 5) + Math.pow(ab(y) / c, 5), 0.2) - 1) * mn(a, b); } }; });
/** Its feet where they stand through all it does on the spot: its rear's as it stands, its front's where they come down with its bite. */
export const REAR: Feet = feetOf(STANDS, [0, 1, 2, 3]);
export const SET: Feet = { ...REAR, ...feetOf(STUCK, [4, 5, 6, 7]) };
