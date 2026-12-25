// THE HALL IS HIS BODY: the Fleshmancer's last act as his drawn page has it (docs/audit/2026-12-23/flesh-fight/fight_drawn_2.png): THE HEART.
// A real one, as high as the hero: two chambers with a furrow between them, two ears, three great vessels out of its top, fat and veins over it, wet; deep
// crimson, violet in the shade; in its cracks, as it clenches, the enemy's pink burning to gold. A small cage of bone round it, broken on its right.
// Baked by tools/flesh_heart_bake.ts; drawn by godot/scripts/flesh_heart_fx.gd.
// Lengths are his (art/skeleton.ts): x toward the eye, y to the picture's right, z up; one a picture dot. Of the heart itself: in its own measure R.
import { hash } from './kit';
import { Solid7, along, ramp7, ring } from './anew_solid';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { BONE, FIRE7, at3, clamp, mixn, sq } from './fleshmancer_anew';
import { through } from './fleshmancer_fight';

const D = Math.PI / 180;
export const MEAT = ramp7('#2a0a38', '#480e42', '#6e1342', '#92183e', '#b0263f', '#c93f4c', '#e98584');
export const DEEP = ramp7('#17072a', '#2c0d3c', '#481546', '#6a1f4e', '#8c3058', '#ae4c68', '#d58a94');
export const TUBE = ramp7('#1c0a30', '#3d1440', '#692448', '#984050', '#c26462', '#de9080', '#f5c8b0');
const VEIN = ramp7('#120a30', '#1f1244', '#321c5a', '#48296c', '#63407e', '#836094', '#ab8fb4');
const FAT = ramp7('#3a2040', '#63384a', '#946452', '#bd8f5e', '#d9b674', '#ecd394', '#fbedc0');
const WET = ramp7('#f0b8c0', '#f0b8c0', '#f6ccd0', '#fbdfe0', '#ffeeee', '#fff6f4', '#ffffff');

export interface HeartStuffs { meat: number; deep: number; tube: number; vein: number; fat: number; bone: number; fire: number; black: number; wet: number; arch: number; cut: number; lip: number; lipv: number }
const LIP = ramp7('#4a1c3c', '#6e3048', '#98505a', '#c07a74', '#dca092', '#efc4ae', '#fbe0cc');
const LIPV = ramp7('#251648', '#3c2862', '#5c4680', '#8068a0', '#a08cb8', '#c2b2d0', '#e0d6e8');
/** A great vessel's tones run ALONG it, whatever way it bends: `v` 0 to 1 round it from its lit side (its outer one), over the side toward the eye (0.25), to its
 * shaded one (0.5) and back behind; a few fine lines lengthwise, each beginning and ending where it likes. */
const lengthwise = (tones: readonly number[], lines: readonly (readonly [number, number, number, number])[], far: number) => (u: number, v: number, tn: number): number => {
  const w = v > 0.75 ? v - 1 : v, q = clamp((w + 0.1) / 0.62) * tones.length;
  let t = tones[Math.min(tones.length - 1, Math.floor(q))] - (u > far ? 1 : 0) - (tn < 1 ? 1 : 0);
  for (const [at, u0, u1, d] of lines) if (u > u0 && u < u1 && Math.abs(w - at - 0.012 * Math.sin(u * 9 + at * 40)) < 0.017) t += d;
  return Math.max(0, Math.min(6, t)) - tn;
};
export const heartStuffs = (b: Solid7): HeartStuffs => ({
  meat: b.stuff({ ramp: MEAT, gain: 1.5, lift: 0.0, edge: true, whole: 4, takes: 0.4 }),
  deep: b.stuff({ ramp: DEEP, gain: 1.5, lift: 0.02, edge: true, whole: 3, takes: 0.4 }),
  tube: b.stuff({ ramp: TUBE, gain: 1.5, lift: 0.02, edge: true, whole: 3, takes: 0.4 }),
  vein: b.stuff({ ramp: VEIN, gain: 1.2, lift: 0.06, bold: 1.5, whole: 2, takes: 0.2 }),
  fat: b.stuff({ ramp: FAT, gain: 1.35, lift: 0.0, edge: true, whole: 3, takes: 0.3 }),
  bone: b.stuff({ ramp: BONE, gain: 1.45, lift: 0.0, edge: true, whole: 3, takes: 0.5 }),
  fire: b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.7, paint: (u, _v, tn) => Math.round(u) - tn }),
  black: b.stuff({ ramp: ramp7('#120420', '#120420', '#16062a', '#1c0830', '#1c0830', '#1c0830', '#1c0830'), takes: 0 }),
  arch: b.stuff({ ramp: TUBE, takes: 0.3, paint: lengthwise([6, 6, 5, 5, 4, 3, 2, 2, 1], [[0.075, 0.08, 0.5, -1], [0.16, 0.2, 0.86, -1], [0.27, 0.04, 0.6, -1], [0.33, 0.34, 0.95, -1]], 0.72) }),
  cut: b.stuff({ ramp: VEIN, takes: 0.2, paint: lengthwise([6, 5, 5, 4, 4, 3, 2, 1], [[0.12, 0.1, 0.9, -1], [0.26, 0.0, 0.6, -1]], 2) }),
  lip: b.stuff({ ramp: LIP, gain: 1.5, lift: 0.04, takes: 0.2, bold: 1.2 }),
  lipv: b.stuff({ ramp: LIPV, gain: 1.5, lift: 0.2, takes: 0.2, bold: 1.2 }),
  wet: b.stuff({ ramp: WET, takes: 0, glows: true, bold: 1.6 }),
});

/** THE HEART at `c`, `R` its measure (it is about 1.9 of it high, with its vessels 2.6). `swell` 0 to 1: full, about to clench; `clench` 0 to 1;
 * `hot` 0 to 1: how far his fire shows in its cracks; `dead`: slack and grey, its fire out. */
export function heart(b: Solid7, m: HeartStuffs, c: V3, R: number, swell: number, clench: number, hot: number, fine = false): void {
  const wide = 1 + 0.11 * swell - 0.25 * clench, tall = 1 + 0.04 * swell - 0.13 * clench, wring = 24 * clench;
  // --- the two chambers: rings along a leaning line from their broad base to the point, low on the right
  const base: V3 = [-0.02, -0.14, 0.4], tip: V3 = [0.3, 0.44, -1.22 * tall], way = norm(sub(tip, base));
  const X = sq([1, 0, 0], way), Y = cross(way, X), len = Math.hypot(...sub(tip, base));
  const PROF = [[-0.1, 0.42], [0.02, 0.66], [0.14, 0.8], [0.3, 0.91], [0.46, 0.89], [0.62, 0.77], [0.77, 0.58], [0.89, 0.33], [0.97, 0.16], [1.01, 0.03]] as const;
  const prof = (u: number): number => { let i = 0; while (i < PROF.length - 2 && PROF[i + 1][0] < u) i++; const k = clamp((u - PROF[i][0]) / (PROF[i + 1][0] - PROF[i][0])); return mixn(PROF[i][1], PROF[i + 1][1], k * k * (3 - 2 * k) * 0.5 + k * 0.5); };
  // (90 is the picture's right... `g`: 0 toward the eye; the furrow runs down the front a little right of its middle, slanting to the point)
  const FUR = (u: number): number => -26 + 34 * u, near = (g: number, at: number, w: number): number => { const d = ((((g - at) % 360) + 540) % 360) - 180; return Math.exp(-(d * d) / (w * w)); };
  const body = (u: number, g: number, o = 0): V3 => {
    const turn = g + wring * u, a = turn * D, side = near(g, FUR(u) + 62, 48), other = near(g, FUR(u) - 62, 48);
    const f = 1 + 0.09 * side * (1 - 0.3 * u) + 0.12 * other * (1 - u) - 0.19 * near(g, FUR(u), 13) * (0.35 + clamp(u * 3)) - 0.1 * near(g, FUR(u) + 180, 16);
    const r = prof(u) * wide * f + o, p = at3(at3(base, way, len * u), X, Math.cos(a) * r * 0.86, Y, -Math.sin(a) * r);
    return add(c, mul(p, R));
  };
  const out = (u: number, g: number): V3 => norm(sub(body(u, g, 0.2), body(u, g, 0)));
  const U = [-0.1, 0.02, 0.14, 0.27, 0.4, 0.53, 0.66, 0.78, 0.89, 0.97, 1.01], N = fine ? 30 : 18;
  b.loft('body', m.meat, U.map((u) => Array.from({ length: N }, (_, j) => body(u, (j / N) * 360))), { cap: [true, true], dk: (i, j) => 0.05 * (hash(i, j, 3) - 0.5) + (j % 2 ? -0.02 : 0.02) });
  // (its flesh lies in long flat bands, slantwise from the base to the point: each a plate of its own, thin, an edge of light on it)
  const BANDS = [[8, 0.12, 0.62, 12], [30, 0.16, 0.8, 13], [52, 0.1, 0.7, 13], [74, 0.14, 0.76, 13], [96, 0.1, 0.6, 12], [-58, 0.14, 0.66, 13], [-78, 0.1, 0.72, 13], [-98, 0.12, 0.6, 12]] as const;
  // (`fine`: at the size of his last act in the open, three heroes high: between the bands their strands, long and narrow, each with its edge of light)
  if (fine) for (let k = 0; k < 34; k++) { const g0 = -118 + k * 7.1 + 5 * (hash(k, 1, 31) - 0.5), u0 = 0.1 + 0.3 * hash(k, 2, 31), u1 = Math.min(0.93, u0 + 0.22 + 0.36 * hash(k, 3, 31)), w = 2.6 + 2.4 * hash(k, 4, 31); b.loft(`str${k}`, m.meat, Array.from({ length: 8 }, (_, i) => { const v = i / 7, u = mixn(u0, u1, v), g = g0 + 30 * (u - 0.3), q = w * Math.sin(Math.PI * clamp(0.05 + 0.9 * v)) + 0.3; return [body(u, g - q, 0.028), body(u, g - q * 0.3, 0.046), body(u, g + q * 0.6, 0.044), body(u, g + q, 0.028)]; }), { open: true, dk: (_i, j) => [0.02, 0.0, -0.1][j] + 0.05 * (hash(k, 6, 31) - 0.5) }); }
  BANDS.forEach(([g0, u0, u1, w], k) => b.loft(`band${k}`, m.meat, Array.from({ length: 7 }, (_, i) => { const v = i / 6, u = mixn(u0, u1, v), g = g0 + 30 * (u - 0.3), s = w * Math.sin(Math.PI * clamp(0.08 + 0.84 * v)) + 1; return [body(u, g - s, 0.0), body(u, g - s * 0.55, 0.035), body(u, g + s * 0.5, 0.04), body(u, g + s, 0.0)]; }), { open: true, dk: (i, j) => [-0.05, 0.03, -0.05][j] + 0.05 * (hash(i, k, 5) - 0.5) }));
  /** A line laid on it: a vessel, `r` thick (R), through places (u, g). */
  const lay = (nm: string, st: number, Q: readonly (readonly [number, number])[], r0: number, r1: number, up = 0.03, n = 10): V3[] => {
    const P = through(Q.map(([u, g]) => [u, g, 0] as V3), n).map((q) => ({ u: q[0], g: q[1] }));
    const L = P.map((q) => body(q.u, q.g, up));
    b.loft(nm, st, along(L.map((p, i) => { const w = mixn(r0, r1, i / n) * R * (1 + 0.12 * Math.sin(i * 2.1 + r0 * 90)); return { p, x: w, y: w }; }), [1, 0, 0.2], 5), { cap: [true, true] });
    return L;
  };
  // --- FAT: along the collar between chambers and ears, and down the furrow: flat lumps, uneven, thin toward the point
  for (let k = 0; k < 7; k++) { const g = -88 + k * 27 + 9 * (hash(k, 1, 1) - 0.5), u = 0.06 + 0.035 * Math.sin(k * 1.9), w = 8 + 7 * hash(k, 2, 1), h = 0.04 + 0.055 * hash(k, 3, 1); b.loft(`fat${k}`, m.fat, [-1, -0.5, 0.4, 1].map((v, i) => [body(u + v * h, g - w * [0.4, 0.9, 1, 0.5][i], 0.0), body(u + v * h, g - w * 0.3, 0.09), body(u + v * h, g + w * 0.4, 0.085), body(u + v * h, g + w * [0.5, 1, 0.8, 0.4][i], 0.0)]), { open: true, dk: (i) => [0.03, 0, -0.06][i] }); }
  for (let k = 0; k < 6; k++) { const u = 0.17 + k * 0.105, g = FUR(u) + 5 * (hash(k, 4, 1) - 0.5), w = (11 - 1.3 * k) * (0.8 + 0.5 * hash(k, 5, 1)); b.loft(`ftf${k}`, m.fat, [-0.06, -0.02, 0.03, 0.075].map((v, i) => [body(u + v, g - w * [0.3, 1, 0.8, 0.2][i], -0.02), body(u + v, g, 0.045), body(u + v, g + w * [0.5, 0.7, 1, 0.3][i], -0.02)]), { open: true, dk: (i) => [0.02, 0, -0.06][i] }); }
  // --- THE VESSELS ON IT: the red one down the furrow with its branches, the violet one beside it
  lay('art', m.tube, [[0.04, -34], [0.2, -19], [0.42, -12], [0.66, -4], [0.88, 6]], 0.052, 0.024, 0.075, 12);
  lay('art1', m.tube, [[0.24, -17], [0.34, 10], [0.5, 34], [0.62, 44]], 0.036, 0.014, 0.05);
  lay('art2', m.tube, [[0.44, -11], [0.55, 8], [0.7, 24]], 0.03, 0.013, 0.05, 7);
  lay('vn', m.vein, [[0.1, -46], [0.26, -31], [0.46, -23], [0.62, -16]], 0.042, 0.022, 0.05, 9);
  lay('vn1', m.vein, [[0.2, -36], [0.34, -56], [0.5, -70], [0.66, -74]], 0.034, 0.013, 0.05);
  lay('vn2', m.vein, [[0.34, -57], [0.5, -50], [0.62, -40]], 0.024, 0.011, 0.045, 6);
  lay('vn3', m.vein, [[0.12, 40], [0.26, 58], [0.44, 66], [0.6, 78]], 0.034, 0.013, 0.05);
  if (fine) for (const [k, st, Q, r0] of [[0, m.tube, [[0.3, 5], [0.4, 22], [0.44, 40], [0.52, 52]], 0.014], [1, m.tube, [[0.5, 33], [0.6, 30], [0.72, 36]], 0.013], [2, m.tube, [[0.55, 9], [0.66, 2], [0.78, 8]], 0.012], [3, m.vein, [[0.36, -56], [0.44, -84], [0.56, -98]], 0.018], [4, m.vein, [[0.52, -71], [0.62, -58], [0.74, -56]], 0.014], [5, m.vein, [[0.28, 58], [0.4, 82], [0.54, 92]], 0.018], [6, m.tube, [[0.18, -20], [0.26, -40], [0.32, -46], [0.44, -44]], 0.016], [7, m.vein, [[0.5, -49], [0.6, -36], [0.72, -34], [0.8, -26]], 0.013]] as const) lay(`cap${k}`, st, Q, r0, r0 * 0.4, 0.062, 8);
  // --- THE EARS: folded, frilled, darker than the chambers, one either side of its top
  const ear = (nm: string, o: V3, rx: number, ry: number, rz: number, q: number): void => {
    const at = add(c, mul(o, R)), k = 1 + 0.12 * clench - 0.04 * swell, row = (z: number, s: number, dx = 0): V3[] => ring(add(at, mul([dx, 0, z * rz], R)), [rx * s * R * k, 0, 0], [0, ry * s * R * k, 0], 14, (g, j) => 1 + (j % 2 ? 0.07 : -0.09) * (z < 0.5 ? 1 : 0.4) + 0.06 * Math.sin(g * D * 2 + q));
    b.loft(nm, m.deep, [row(-1, 0.3), row(-0.72, 0.8, 0.02), row(-0.25, 1.05, 0.04), row(0.25, 0.98, 0.02), row(0.7, 0.66), row(1, 0.12)], { cap: [true, true], dk: (i, j) => (j % 2 ? -0.08 : 0.04) - (i > 3 ? 0 : 0.0) });
  };
  ear('earR', [0.1, -0.74, 0.44], 0.4, 0.34, 0.4, 0.4);
  ear('earL', [-0.02, 0.5, 0.42], 0.34, 0.3, 0.3, 2.1);
  // --- THE THREE GREAT VESSELS: out of the top, up. They jump as it clenches. (aorta behind, the lung's trunk before it, the vein at the left)
  const j = 0.17 * clench - 0.03 * swell, fat_ = 1 + 0.16 * clench;
  const pipe = (nm: string, st: number, Q: readonly V3[], r: readonly number[], n = 9): V3[] => { const P = through(Q, n); b.loft(nm, st, along(P.map((p, i) => { const u = (i / n) * (r.length - 1), a = Math.min(r.length - 2, Math.floor(u)), w = mixn(r[a], r[a + 1], u - a) * R * fat_ * (1 + 0.04 * Math.sin(i * 2.6)); return { p: add(c, mul(p, R)), x: w, y: w }; }), [1, 0, 0], 9, 10), { cap: [true, true], dk: (i, q) => (i % 3 === 0 ? -0.05 : 0.02) + (q % 3 === 0 ? -0.04 : 0.01) }); return P; };
  /** A vessel whose light runs along it: `out`: where its lit side looks, by where it is. `open`: cut through at its end: a torn pale lip round a dark hole. */
  const vessel = (nm: string, st: number, Q: readonly V3[], r: readonly number[], out: (p: V3) => V3, n: number, open = -1, seed = 0): void => {
    const P = through(Q, n), N_ = 16, rings = P.map((p, i) => {
      const u = (i / n) * (r.length - 1), a = Math.min(r.length - 2, Math.floor(u)), w = mixn(r[a], r[a + 1], u - a) * fat_, t = norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])), X = sq(out(p), t), e = cross(X, t), Y = e[0] < 0 ? mul(e, -1) : e;
      return Array.from({ length: N_ }, (_, k) => { const g = (k / N_) * 2 * Math.PI; return at3(at3(p, X, Math.cos(g) * w), Y, Math.sin(g) * w); });
    });
    const put = (L: V3[]): V3[] => L.map((p) => add(c, mul(p, R)));
    b.loft(nm, st, rings.map(put), { cap: [true, open < 0] });
    if (open < 0) return;
    // (its end: the wall turned out a little and torn, higher here and lower there; inside it is dark)
    const e = P[n], t = norm(sub(P[n], P[n - 1])), last = rings[n], wide = Math.hypot(...sub(last[0], e));
    // (torn: the wall behind stands up in two or three ragged tongues, the one before is ripped down)
    const tear = last.map((p, k) => { const back = clamp(0.5 - (p[0] - e[0]) / (2 * wide)), s_ = Math.sin(((p[1] - e[1]) / wide) * 1.4 + seed); return wide * (0.1 + (seed === 1 ? 0.45 : 0.75) * back * (0.45 + 0.75 * hash(k >> 1, seed, 41)) - 0.32 * (1 - back) * (0.5 + 0.5 * s_)); });
    const lip = last.map((p, k) => at3(at3(e, sub(p, e), 1.05), t, tear[k])), in_ = last.map((p, k) => at3(at3(e, sub(p, e), 0.8), t, tear[k] - 0.06 * wide)), deep = last.map((p) => at3(at3(e, sub(p, e), 0.72), t, -0.5 * wide));
    b.loft(`${nm}w`, st, [last, lip].map(put));
    b.loft(`${nm}l`, open, [lip, in_].map(put));
    b.loft(`${nm}h`, m.black, [in_, deep].map(put), { cap: [false, true] });
  };
  const HUB: V3 = [-0.22, 0.26, 0.86], outward = (p: V3): V3 => add(sub(p, HUB), [0, 0, 0.05]);
  vessel('aorta', m.arch, [[-0.16, -0.02, 0.5], [-0.12, -0.1, 0.86], [-0.14, 0.04, 1.2 + j], [-0.22, 0.34, 1.32 + j], [-0.3, 0.6, 1.12 + j], [-0.34, 0.66, 0.8]], [0.24, 0.24, 0.225, 0.2, 0.18, 0.16], outward, 18);
  pipe('lung', m.deep, [[0.3, -0.22, 0.4], [0.32, -0.06, 0.66], [0.22, 0.18, 0.88 + j * 0.6], [0.02, 0.44, 0.94 + j * 0.6], [-0.12, 0.66, 0.9 + j * 0.6]], [0.23, 0.215, 0.19, 0.15, 0.12], 9);
  // (three stumps on the arch, cut open; they stand away from it, each its own way)
  const left = (): V3 => [0, -0.8, 0.6];
  vessel('st1', m.arch, [[-0.12, -0.04, 1.12 + j], [-0.13, -0.12, 1.38 + j], [-0.14, -0.23, 1.6 + j]], [0.15, 0.125, 0.12], left, 6, m.lip, 1);
  vessel('st2', m.arch, [[-0.2, 0.22, 1.3 + j], [-0.22, 0.22, 1.48 + j], [-0.24, 0.17, 1.62 + j]], [0.1, 0.08, 0.075], left, 5, m.lip, 2);
  vessel('st3', m.arch, [[-0.24, 0.4, 1.26 + j], [-0.24, 0.5, 1.44 + j], [-0.22, 0.65, 1.58 + j]], [0.12, 0.1, 0.1], left, 5, m.lip, 3);
  // (the violet one: broad at its foot, leaning away, forked in two short branches, cut)
  vessel('cava', m.cut, [[-0.02, -0.55, 0.46], [-0.04, -0.62, 0.78], [-0.04, -0.72, 1.02 + j * 0.7], [-0.04, -0.8, 1.13 + j]], [0.24, 0.19, 0.165, 0.15], left, 8);
  vessel('cavl', m.cut, [[-0.04, -0.75, 1.0 + j], [-0.06, -0.9, 1.17 + j], [-0.06, -1.08, 1.28 + j]], [0.15, 0.125, 0.115], left, 5, m.lipv, 4);
  vessel('cavr', m.cut, [[-0.05, -0.75, 1.0 + j], [-0.08, -0.73, 1.26 + j], [-0.12, -0.66, 1.5 + j]], [0.14, 0.105, 0.095], left, 5, m.lipv, 5);
  // (fat where they leave it)
  for (let k = 0; k < 5; k++) { const p = add(c, mul([0.34 - 0.03 * k, -0.42 + k * 0.17, 0.5 + 0.05 * Math.sin(k * 2.3)] as V3, R)), w = (0.11 + 0.05 * hash(k, 9, 1)) * R; b.ball(`fb${k}`, m.fat, p, [w * 0.7, 0, 0], [0, w * 1.2, 0], [0, 0, w * 0.72], 4, 7); }
  // --- ITS CRACKS: dry seams that gape as it clenches; pink, then gold in the deepest place of them. Forked, thin at the ends; never two beside each other.
  const open = 0.18 + 0.82 * hot, crack = (nm: string, Q: readonly (readonly [number, number, number])[]): void => {
    for (let i = 0; i + 1 < Q.length; i++) {
      const [u0, g0, w0] = Q[i], [u1, g1, w1] = Q[i + 1], q = (u: number, g: number, w: number, s: number, o: number): V3 => body(u + 0.012 * s * w, g + s * w * 7, o);
      b.quad(nm, m.black, q(u0, g0, w0 * 1.7, -1, 0.05), q(u0, g0, w0 * 1.7, 1, 0.05), q(u1, g1, w1 * 1.7, 1, 0.05), q(u1, g1, w1 * 1.7, -1, 0.05));
      if (hot > 0.06) { const k = open, t = (w: number): number => (hot < 0.35 ? 2 : w > 0.75 && hot > 0.75 ? 5 : w > 0.4 && hot > 0.5 ? 4 : 3); b.quad(`${nm}f`, m.fire, q(u0, g0, w0 * k * 1.15, -1, 0.065), q(u0, g0, w0 * k * 1.15, 1, 0.065), q(u1, g1, w1 * k * 1.15, 1, 0.065), q(u1, g1, w1 * k * 1.15, -1, 0.065), 0, -1, [t(w0), 0, t(w1), 0]); }
    }
  };
  crack('ck1', [[0.13, 64, 0.12], [0.2, 50, 0.55], [0.27, 53, 0.9], [0.36, 40, 1.05], [0.43, 43, 0.75], [0.55, 27, 0.5], [0.66, 29, 0.1]]);
  crack('ck1a', [[0.36, 41, 0.8], [0.38, 57, 0.5], [0.46, 68, 0.12]]);
  crack('ck2', [[0.3, -44, 0.1], [0.38, -38, 0.6], [0.47, -42, 0.85], [0.56, -30, 0.55], [0.72, -27, 0.1]]);
  if (hot > 0.15) b.glows.push({ a: body(0.36, 45, 0.25), b: body(0.36, 45, 0.3), r: R * 0.42, k: 0.75 * hot }, { a: body(0.47, -42, 0.25), b: body(0.47, -42, 0.3), r: R * 0.34, k: 0.6 * hot });
  // --- WET: a few hard lights on what is turned to the light
  for (const [u0, g0, u1, g1, w] of [[0.2, -72, 0.36, -64, 2.6], [0.26, 14, 0.33, 19, 2.2], [0.5, -62, 0.55, -59, 1.6]] as const) b.quad('wet', m.wet, body(u0, g0 - w, 0.06), body(u0, g0 + w, 0.06), body(u1, g1 + w * 0.8, 0.06), body(u1, g1 - w * 0.6, 0.06));
}

/** THE CAGE OF BONE round it: ribs from a spine behind, thin, their fronts open; on the picture's right two are broken off. */
export function cage(b: Solid7, m: HeartStuffs, c: V3, R: number, give = 0): void {
  const RIBS = [[1, 0.52, 1.02, 0.55], [1, 0.02, 1.14, 0.3], [1, -0.5, 0.98, 0.9], [-1, 0.6, 1.04, 0.8], [-1, 0.1, 1.16, 0.86], [-1, -0.42, 1.06, 0.8]] as const;
  RIBS.forEach(([S, z, w0, far], k) => {
    const w = w0 * (1 + 0.04 * give), Q = through(([[-0.92, 0.06 * S, z + 0.2], [-0.62, w * 0.78 * S, z + 0.18], [0.08, w * S, z], [0.72, w * 0.66 * S, z - 0.2], [0.98, w * 0.26 * S, z - 0.3]] as V3[]).map((v) => add(c, mul(v, R))), 12), n = far < 1 ? Math.round(12 * (0.35 + far * 0.6)) : 12, P = Q.slice(0, n + 1);
    b.loft(`cg${k}`, m.bone, along(P.map((p, i) => { const r = R * 0.06 * (i === n ? (far < 1 ? 0.75 : 0.45) : 1.05 - 0.25 * (i / 12) + 0.08 * hash(i, k, 3)); return { p, x: r * 1.3, y: r * 0.7 }; }), [0, 0, 1], 6, 30), { cap: [true, true], dk: (i, j) => (j % 3 === 1 ? 0.03 : -0.05) + 0.06 * (hash(i, k, 7) - 0.5) });
    // (broken: splinters at its end)
    if (far < 1) for (let q = 0; q < 3; q++) { const e = P[n], d = norm(sub(P[n], P[n - 1])), s: V3 = [0, 0, (q - 1) * 0.045 * R]; b.loft(`sp${k}${q}`, m.bone, along([{ p: add(e, s), x: R * 0.035, y: R * 0.03 }, { p: add(at3(e, d, R * (0.1 + 0.1 * hash(q, k, 1))), mul(s, 1.3)), x: 0.1, y: 0.1 }], [1, 0, 0], 4), { cap: [true, true] }); }
  });
  for (let k = 0; k < 6; k++) b.block(`cv${k}`, m.bone, add(c, [-0.98 * R, 0, (0.8 - k * 0.32) * R]), [0.1 * R, 0, 0], [0, 0.13 * R, 0], [0, 0, 0.12 * R]);
}
export { lerp3 };
/** Its light: the heroes' own way, a little more from before it (it hangs over the hall, nothing stands before it). */
export const HEART_LIGHT: V3 = [-0.55, 0.8, 0.5];
