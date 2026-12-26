// THE HEART IN THE OPEN: the Fleshmancer's last act without its cage (stills only: tools/flesh_open_look.ts, _onearm_page.py). His heart (art/fleshmancer_heart.ts) three heroes
// high, broken up through the middle of his hall, and FIVE GREAT BLOOD VESSELS that run out over the floor to the walls where his dead sit. Three leave its hole, each of another
// thickness, at uneven ways, no two opposite each other; two go down under the paving a stride from it and come up again farther out, the slabs heaved over them (whoever lays the
// picture together heaves them: the hall's own flags).
// WHAT A VESSEL IS MADE OF: deep crimson (the arteries) or dark violet (the veins); thick and thin along its length, drawn in by rings at uneven places and swollen between them;
// a broken wet light on its top; small veins of the other colour across it; here and there a branch that goes down between two flags. No strands lengthwise, nothing brown: that was wood.
// Solids: x toward the eye, y to the right, z up, 39.19 to a tile. Places: `r` to the picture's right, `u` up it, in tiles from the hall's middle.
import { Solid7, ramp7 } from './anew_solid';
import type { RGB } from './anew_solid';
import { hash } from './kit';
import { add, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { FIRE7, at3, clamp, mixn, sq } from './fleshmancer_anew';
import { through } from './fleshmancer_fight';
import { litByFire } from './fleshmancer_lit';

export const T3 = 39.19;
/** Its measure, how high its middle stands (its point is down in the hole). */
export const GREAT = 74, STANDS = 66;
export const ru = (r: number, u: number, z = 0): V3 => [-u * T3, r * T3, z];
/** `q`: its way; `r0`, `r1`: how thick at the heart's end and at the wall's; `deep`: it is under the paving up to this place of `q` (from the hole to where it comes up). */
export interface Way { q: readonly (readonly [number, number])[]; r0: number; r1: number; st: 'art' | 'vein'; deep?: readonly (readonly [number, number])[]; 
  /** Its branches: where along it, on which side, how long (tiles), how thick; `cut`: which of them are cut short and open (the others go down a crack between the flags). */
  forks?: readonly (readonly [number, number, number, number])[]; cut?: readonly boolean[] }
export const WAYS: readonly Way[] = [
  // the greatest, to the table where he chalks a body out: the one that tears loose
  { q: [[-1.7, -0.75], [-4.1, -2.15], [-7.6, -1.7], [-11.0, 0.9], [-15.4, 3.0]], r0: 21, r1: 12, st: 'art', forks: [[0.5, 1, 2.3, 8.5], [0.7, -1, 1.0, 7]], cut: [false, true] },
  // under the floor from the hole; up again to the right, to the one at the right wall
  { deep: [[1.5, 0.75], [3.2, 1.25], [5.0, 1.8]], q: [[5.0, 1.8], [7.9, 2.0], [10.9, 4.2], [14.8, 6.9]], r0: 17, r1: 11, st: 'art', forks: [[0.4, -1, 2.0, 8]], cut: [false] },
  // away from the eye, thin, to the pair at the right
  { q: [[0.75, 1.75], [2.2, 4.2], [1.7, 7.4], [4.4, 10.4], [6.6, 13.8]], r0: 11, r1: 7, st: 'vein', forks: [[0.4, -1, 1.0, 5.5]], cut: [true] },
  // toward the eye, to the low wall
  { q: [[1.25, -1.45], [3.0, -3.9], [2.7, -7.2], [-0.4, -10.4], [-3.6, -13.6]], r0: 16, r1: 11, st: 'vein', forks: [[0.42, 1, 2.0, 7.5]], cut: [false] },
  // under the floor from the hole; up again far to the upper left, to the first of his giants
  { deep: [[-0.95, 1.7], [-1.9, 3.4], [-2.7, 5.3]], q: [[-2.7, 5.3], [-4.3, 7.2], [-3.3, 9.6], [-5.2, 12.8]], r0: 13, r1: 8, st: 'art', forks: [[0.4, -1, 1.0, 6.5]], cut: [true] },
];
/** A way as places three lengths apart. */
export const wayOf = (w: Way, deep = false): V3[] => { const Q = (deep ? w.deep ?? [] : w.q).map(([r, u]) => ru(r, u)); if (Q.length < 2) return []; const L = Q.reduce((s, p, i) => s + (i ? Math.hypot(...sub(p, Q[i - 1])) : 0), 0); return through(Q, Math.round(L / 3)); };
/** What is left of them when the heart has stopped: the skin of a vessel, ashen, violet in the shade. */
const ASH = ramp7('#14101f', '#272036', '#3d344c', '#574b62', '#74677c', '#93869a', '#b6aab8');
const ART = ramp7('#17041f', '#35082c', '#5c0c34', '#861438', '#ab223c', '#c93f45', '#e8776a');
const VEIN = ramp7('#0c0624', '#1a0d3c', '#2c1654', '#41216a', '#593280', '#785196', '#a684b8');
const HOT = ramp7('#7a1a54', '#a82a5c', '#d64468', '#f86a74', '#ff947c', '#ffc08c', '#fff0bc');
const WARMFL = ramp7('#4a1248', '#7a1e50', '#a83256', '#cc4c5e', '#e66c68', '#f6927c', '#ffc09c');
const HOLE = ramp7('#08040f', '#08040f', '#0c0616', '#12081e', '#180a26', '#1e0c2c', '#240e32');
export interface OpenStuffs { art: number; vein: number; hot: number; warm: number; hole: number; lip: number; fire: number; black: number; gut: number; wet: number; wetv: number; thinv: number; thina: number; gush: number }
/** `grey`: how far it has died. */
export const openStuffs = (b: Solid7, grey = 0): OpenStuffs => {
  const g = (r: ReturnType<typeof ramp7>, dim = 0.35): ReturnType<typeof ramp7> => r.map((q) => { const l = q[0] * 0.4 + q[1] * 0.45 + q[2] * 0.15; return [0, 1, 2].map((i) => Math.round((q[i] + (l * [0.96, 0.92, 1.12][i] - q[i]) * 0.86 * grey) * (1 - dim * grey))); }) as never;
  const flesh = (ramp: ReturnType<typeof ramp7>, lift = 0, gain = 1.45): number => b.stuff({ ramp: grey ? (ramp.map((q, j) => [0, 1, 2].map((i) => Math.round(q[i] + (ASH[j][i] - q[i]) * grey))) as never) : ramp, gain, lift, whole: 6, takes: 0.3, least: 1 });
  const wet = (c: string, d: string): number => b.stuff({ ramp: g(ramp7(d, d, d, c, c, c, c), 0.55), takes: 0, glows: true, bold: 1.5, paint: (u, _v, tn) => (u > 0.5 ? 4 : 1) - tn });
  return { gush: b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.2 }), art: flesh(ART, -0.02), vein: flesh(VEIN, 0.0), thinv: flesh(VEIN, 0.05, 1.2), thina: flesh(ART, 0.06, 1.2), wet: wet('#ffcfc0', '#ef8a7c'), wetv: wet('#d9c8f4', '#8f6cba'),
    warm: b.stuff({ ramp: WARMFL, gain: 1.4, lift: 0.04, whole: 4, takes: 0 }), hot: b.stuff({ ramp: HOT, gain: 1.3, lift: 0.14, whole: 4, takes: 0 }), hole: b.stuff({ ramp: HOLE, gain: 0.8, takes: 0 }), lip: flesh(ramp7('#4a1230', '#7a2040', '#b04858', '#d8807a', '#f0aa98', '#fccfbc', '#fff0e4'), 0.12),
    fire: b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.3, paint: (u, _v, tn) => Math.round(u <= 1 ? 3 + 2.2 * u : u) - tn }), black: b.stuff({ ramp: ramp7('#120420', '#120420', '#16062a', '#1c0830', '#240a34', '#2c0c38', '#340e3c'), takes: 0 }), gut: flesh(ramp7('#2a0a2c', '#4c0e34', '#781640', '#a02644', '#c23e4c', '#de6a62', '#f4a48e'), 0.02) };
};
/** Where the light sits on a wet thing here, seen by the phone: between the hall's light and the eye. */
const SHINE: V3 = norm([1.286, -0.62, 1.2]);
export interface Vessel { P: readonly V3[]; R: (i: number) => number; st: 'art' | 'vein'; seed: number; hot?: (i: number) => number; up?: V3; lift?: number; wet?: number; small?: boolean; rings?: number; flat?: number }
/** A VESSEL along `P` (places about three lengths apart). Gives back its rings of points. */
export function vessel(b: Solid7, m: OpenStuffs, nm: string, v: Vessel): V3[][] {
  const { P, R, seed: sd } = v, n = P.length - 1, C = 20, hot = v.hot ?? (() => 0), wall = v.st === 'art' ? m.art : m.vein, shine = v.st === 'art' ? m.wet : m.wetv, thin = v.st === 'art' ? m.thinv : m.thina;
  // (its own frame, carried along it, so that nothing on it turns by itself)
  const T = P.map((_, i) => norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]))), X: V3[] = [sq(v.up ?? [0, 0, 1], T[0])];
  for (let i = 1; i <= n; i++) X.push(sq(v.up && !v.small ? X[i - 1] : v.up ?? [0, 0, 1], T[i]));
  const S: number[] = [0]; for (let i = 1; i <= n; i++) S.push(S[i - 1] + Math.hypot(...sub(P[i], P[i - 1])));
  // THE RINGS that draw it in: at uneven places, each with its own strength, deeper on one side; between them it swells
  const cut: { s: number; k: number; g: number }[] = [{ s: -R(0) * (0.6 + hash(sd, 1, 3)), k: 0.4, g: 0 }];
  while (cut[cut.length - 1].s < S[n] + 4 * R(n)) { const c = cut[cut.length - 1], q = cut.length, i = Math.min(n, Math.max(0, S.findIndex((s) => s > c.s))); cut.push({ s: c.s + R(i) * (v.rings ?? 1) * (1.9 + 6.4 * hash(q, sd, 11) ** 1.3), k: 0.25 + 0.75 * hash(q, sd, 12) ** 1.4, g: 6.28 * hash(q, sd, 13) }); }
  const near = (s: number): [number, number] => { let q = 0; while (q + 2 < cut.length && cut[q + 1].s <= s) q++; return [q, (s - cut[q].s) / (cut[q + 1].s - cut[q].s)]; };
  const swell = (i: number, g: number): number => {
    const [q, u] = near(S[i]), a = cut[q], c = cut[q + 1], gap = (c.s - a.s) / R(i), dip = (r: typeof a): number => r.k * (0.62 + 0.38 * Math.cos(g - r.g)) * Math.exp(-(((S[i] - r.s) / (0.3 * R(i))) ** 2));
    return 1 + (0.02 + 0.045 * Math.min(3.4, gap / 2)) * (0.4 + 1.2 * hash(q, sd, 14)) * Math.sin(Math.PI * clamp(u) ** (0.7 + 0.8 * hash(q, sd, 15))) - 0.17 * dip(a) - 0.17 * dip(c) + 0.03 * Math.sin(g * 2 + S[i] * 0.05 + sd);
  };
  const crease = (i: number): number => { const [q] = near(S[i]); return Math.max(...[cut[q], cut[q + 1]].map((r) => r.k * Math.exp(-(((S[i] - r.s) / (0.2 * R(i) + 1)) ** 2)))); };
  // (`flat`: empty: it lies like a stocking, its top sunk in between two soft edges)
  const at = (i: number, g: number, o = 0): V3 => { const e = ((((g + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI, sunk = (v.flat ?? 0) * Math.exp(-((e / 0.75) ** 2)), y = cross(T[i], X[i]), r = R(i) * swell(i, g) * (1 + 0.42 * hot(i) ** 1.4) + o; return at3(at3(at3(P[i], v.up && !v.small ? X[i] : [0, 0, 1], R(i) * (v.lift ?? 0)), X[i], Math.cos(g) * r * 0.94 * (1 - 0.42 * (v.flat ?? 0) - 0.5 * sunk)), y, Math.sin(g) * r); };
  const rings = P.map((_, i) => Array.from({ length: C }, (_q, k) => at(i, (k / C) * Math.PI * 2)));
  for (let i = 0; i < n; i++) { const h = hot(i + 0.5), c = crease(i); b.loft(nm, h > 0.62 ? m.hot : h > 0.2 ? m.warm : wall, [rings[i], rings[i + 1]], { dk: () => -0.13 * c + (h > 0.62 ? (h - 0.8) * 0.4 : h > 0.2 ? (h - 0.4) * 0.35 : 0) }); }
  // its fire, where the beat is: long dry splits in its wall, along it
  for (let i = 1; i < n - 2; i++) { const h = hot(i); if (h < 0.25 || hash(i >> 1, sd, 5) < 0.4) continue; const a = (hash(i >> 2, sd, 6) - 0.5) * 1.7, w = 0.05 + 0.09 * h * hash(i, sd, 7), a2 = a + 0.2 * (hash(i, sd, 8) - 0.5); b.quad(`${nm}f`, m.fire, at(i, a - w, 0.8), at(i, a + w, 0.8), at(i + 1, a2 + w * 0.6, 0.8), at(i + 1, a2 - w * 0.6, 0.8), 0, -1, [h > 0.8 ? 5 : 4, 0, h > 0.8 ? 5 : 3, 0]); }
  // --- SMALL VEINS ACROSS IT, of the other colour: each comes up one side, wanders over the top and forks
  const line = (Q: [number, number][], r0: number, r1: number, name: string): void => { const L = Q.map(([i, g]) => { const j = clamp(i, 0, n), a = Math.floor(Math.min(n - 1, j)); return lerp3(at(a, g, 0.3), at(a + 1, g, 0.3), j - a); }); b.loft(name, thin, L.map((p, i) => { const t = norm(sub(L[Math.min(L.length - 1, i + 1)], L[Math.max(0, i - 1)])), a = sq([0.3, 0.1, 1], t), c = cross(t, a), r = mixn(r0, r1, i / (L.length - 1)); return Array.from({ length: 5 }, (_, k) => at3(at3(p, a, Math.cos(k * 1.257) * r), c, Math.sin(k * 1.257) * r)); }), { cap: [true, true] }); };
  if (!v.small) for (let s = R(0) * 0.8, q = 0; s < S[n] - R(n); q++) {
    const i0 = S.findIndex((x) => x > s), r = R(i0), L = (1.6 + 2.2 * hash(q, sd, 21)) * r, sg = hash(q, sd, 22) > 0.5 ? 1 : -1, g0 = sg * (1.5 - 0.3 * hash(q, sd, 23)), g1 = -sg * (0.5 + 0.9 * hash(q, sd, 24)), N = 9;
    const Q = Array.from({ length: N + 1 }, (_, k) => { const u = k / N, i = S.findIndex((x) => x > Math.min(S[n] - 0.1, s + L * u)); return [i, mixn(g0, g1, u) + 0.24 * Math.sin(u * 7 + q * 2)] as [number, number]; });
    if (hot(i0) < 0.2 && hot(Q[N][0]) < 0.2) { line(Q, r * 0.1, r * 0.05, `${nm}v${q}`); const [i, g] = Q[5]; line([[i, g], [i + r * 0.12, g + sg * 0.3], [i + r * 0.3, g + sg * 0.42], [i + r * 0.42, g + sg * 0.75]], r * 0.07, r * 0.03, `${nm}w${q}`); }
    s += L * (0.75 + 0.9 * hash(q, sd, 25));
  }
  // --- THE WET LIGHT on it: dashes along where it shines, broken at every ring, no two as long; a thinner row beside it
  if ((v.wet ?? 1) > 0) for (const [row, dg, wd] of [[0, 0, 0.115], [1, 0.4, 0.05]] as const) for (let q = 0; q + 1 < cut.length; q++) {
    const a = cut[q], c = cut[q + 1], gap = c.s - a.s; if (hash(q, sd + row, 31) < (row ? 0.5 : 0.15)) continue;
    const s0 = a.s + gap * (0.14 + 0.3 * hash(q, sd + row, 32)), s1 = Math.min(c.s - gap * 0.16, s0 + Math.min(R(0) * 2.6, gap * (0.24 + 0.4 * hash(q, sd + row, 33)))), i0 = S.findIndex((x) => x > s0), i1 = S.findIndex((x) => x > s1); if (i0 < 1 || i1 < 0 || i1 - i0 < 2 || i1 >= n) continue;
    for (let i = i0; i < i1; i++) { if (hot(i) > 0.2) continue; const f = (j: number): [number, number] => { const y = cross(T[j], X[j]), g = Math.atan2(dot(SHINE, y), dot(SHINE, X[j])) + dg, u = (j - i0) / (i1 - i0); return [g, wd * (v.wet ?? 1) * Math.sin(Math.PI * clamp(0.08 + 0.84 * u)) ** 0.7]; }, [g, w] = f(i), [g2, w2] = f(i + 1); b.quad(`${nm}l${row}`, shine, at(i, g - w, 0.9), at(i, g + w, 0.9), at(i + 1, g2 + w2, 0.9), at(i + 1, g2 - w2, 0.9), 0, -1, [row ? 0 : 1, 0, row ? 0 : 1, 0]); }
  }
  return rings;
}
/** WHAT IT PUMPS: the enemy's fire as a thick liquid: gold where it is turned to the eye, pink round its edge. (whoever builds a solid with it asks for it: `gushes`) */
const EYE: V3 = [0.866, 0, 0.5];
export function gushes(b: Solid7, m: OpenStuffs, then?: (P: V3, n: V3, st: number, t: number) => RGB | null): void {
  b.lamp = (P, n, st, t) => (st === m.gush ? ((e) => FIRE7[e > 0.97 ? 6 : e > 0.86 ? 5 : e > 0.6 ? 4 : e > 0.3 ? 3 : 2])(dot(n, EYE)) : then?.(P, n, st, t) ?? null);
}
/** A HEAVY DROP at `p` going `v`: round and full where it goes, a little drawn out behind, blunt there too: never a point, or it is a flame. */
export function drop(b: Solid7, m: OpenStuffs, nm: string, p: V3, v: V3, r: number, tail = 1): void {
  const d = norm(v), x = sq([0.3, 0.2, 1], d), y = cross(d, x), N = r > 4 ? 14 : 9, Q = [[0.98, 0.16], [0.9, 0.46], [0.7, 0.74], [0.4, 0.94], [0.05, 1], [-0.32, 0.93], [-0.68 * tail, 0.76], [-0.98 * tail, 0.55], [-1.2 * tail, 0.34], [-1.28 * tail, 0.12]];
  b.loft(nm, m.gush, Q.map(([u, w]) => Array.from({ length: N }, (_, k) => { const g = (k / N) * Math.PI * 2, q = r * w * (1 + 0.05 * Math.sin(g * 2 + r)); return at3(at3(at3(p, d, u * r), x, Math.cos(g) * q), y, Math.sin(g) * q); })), { cap: [true, true] });
}
/** A CUT VESSEL, as the ones on the heart's own top are: a dark hole, its wall thick, its rim pale and torn, higher here and lower there, never round; `rags`: strips of the wall that hang from it.
 * `glow`: what it pumps, seen deep in it, low on one side. */
export function tornEnd(b: Solid7, m: OpenStuffs, nm: string, last: readonly V3[], way: V3, sd: number, o: { fall?: V3; rags?: readonly (readonly [number, number, number])[]; glow?: boolean; st?: number; tear?: number } = {}): V3 {
  const N = last.length, c = mul(last.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / N), wide = Math.hypot(...sub(last[0], c)), fall = o.fall ?? [0, 0, -1], st = o.st ?? m.art, T = o.tear ?? 1;
  const tear = last.map((_, k) => { const g = (k / N) * 6.2832; return wide * T * (0.26 + 0.2 * Math.sin(g + sd) + 0.09 * Math.sin(g * 2 + sd * 2) + 0.05 * (hash(k, sd, 47) - 0.5)); }), q = (k: number, r: number, u: number): V3 => at3(at3(c, sub(last[k], c), r), way, u), K = last.map((_, k) => k);
  b.loft(`${nm}w`, st, [last, K.map((k) => q(k, 1.16, tear[k] * 0.8)), K.map((k) => q(k, 1.2, tear[k]))], { dk: (_i, k) => (k % 4 ? 0 : -0.08) });
  b.loft(`${nm}l`, m.lip, [K.map((k) => q(k, 1.2, tear[k])), K.map((k) => q(k, 1.06, tear[k] + 0.07 * wide)), K.map((k) => q(k, 0.88, tear[k] - 0.02 * wide))], { dk: (i) => (i ? -0.12 : 0.04) });
  b.loft(`${nm}g`, m.gut, [K.map((k) => q(k, 0.88, tear[k] - 0.02 * wide)), K.map((k) => q(k, 0.78, -0.5 * wide))], { dk: () => -0.25 }); b.loft(`${nm}h`, m.black, [K.map((k) => q(k, 0.78, -0.5 * wide)), K.map((k) => q(k, 0.5, -1.5 * wide))], { cap: [false, true] });
  if (o.glow) { const lo = norm(sub(fall, mul(way, dot(fall, way)))), si = cross(way, lo); b.loft(`${nm}f`, m.gush, [-0.55, -0.2, 0.15].map((u) => Array.from({ length: 9 }, (_, k) => at3(at3(at3(c, lo, 0.36 * wide), way, u * wide), lo, Math.cos(k * 0.698) * wide * 0.34 * (1 - Math.max(0, u)), si, Math.sin(k * 0.698) * wide * 0.52 * (1 - Math.max(0, u))))), { cap: [true, true] }); b.glows.push({ a: at3(c, way, wide), b: at3(c, way, wide * 2.4), r: wide * 2, k: 0.8 }); }
  for (const [i, [g0, L, w0]] of (o.rags ?? []).entries()) {
    const k = Math.round((g0 / 360) * N) % N, ot = norm(sub(last[k], c)), sd_ = norm(cross(way, ot)); let p = q(k, 1.14, tear[k] * 0.7), d = norm(at3(at3(way, ot, 0.9), fall, 0.3)); const rows: V3[][] = [];
    for (let j = 0; j <= 7; j++) { const u = j / 7, w = wide * w0 * (1 - u) ** 0.6 * (0.8 + 0.4 * hash(j, i, sd)) + 0.3; rows.push([at3(p, sd_, -w), at3(p, ot, 0.8), at3(p, sd_, w)]); d = norm(at3(d, fall, 0.42, sd_, 0.12 * Math.sin(j + i))); p = at3(p, d, (wide * L) / 7); }
    b.loft(`${nm}r${i}`, m.gut, rows, { open: true, back: st, dk: (_i, j) => (j ? -0.08 : 0.04) });
  }
  return c;
}
/** WHAT IT PUMPS LEAVES IT AS ONE THICK SURGE: out of the open end at `c`, as wide as that (`wide`), thrown `V` lengths a second; it bulges with each beat, bends over by its own weight, and
 * only at `whole` seconds breaks: first into two or three great lumps that still hang together, then into heavy drops, the farther the wider apart. Gives back where drops have reached the floor. */
export function surge(b: Solid7, m: OpenStuffs, c: V3, V: V3, wide: number, whole: number, seed: number, floor = 1): V3[] {
  const G = -270, at_ = (t: number): V3 => at3(at3(c, V, t), [0, 0, 1], 0.5 * G * t * t), vel = (t: number): V3 => at3(V, [0, 0, 1], G * t), on: V3[] = [], n = 26;
  const h = (k: number, j: number): number => hash(k, j, seed), rows: V3[][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, t = whole * u, d = norm(vel(t)), x = sq([1, 0, 0.2], d), y = cross(d, x), w = wide * (1 + 0.17 * Math.sin(u * 15 + 0.6) * (0.25 + u)) * (1 - 0.3 * u) * (u > 0.9 ? 1 - 0.75 * ((u - 0.9) / 0.1) ** 2 : 1);
    rows.push(Array.from({ length: 16 }, (_, k) => { const g = (k / 16) * Math.PI * 2, q = w * (1 + 0.07 * Math.sin(g * 3 + u * 9) * u); return at3(at3(at_(t), x, Math.cos(g) * q), y, Math.sin(g) * q); }));
  }
  b.loft('drsurge', m.gush, rows, { cap: [true, true] });
  // (the lumps, then the drops: each falls its own way, heavy ones first)
  const L: [number, number, number][] = (whole > 0.5 ? [[0.07, 0.7, 0], [0.17, 0.58, 0.03], [0.29, 0.64, 0.04], [0.43, 0.46, 0.07], [0.58, 0.56, 0.05], [0.75, 0.42, 0.08], [0.92, 0.48, 0.05], [1.1, 0.38, 0.08], [1.29, 0.44, 0.05], [1.46, 0.36, 0.07], [1.62, 0.4, 0.05], [1.72, 0.34, 0.12]] : [[0.05, 0.62, 0], [0.11, 0.5, 0.05], [0.19, 0.56, 0.05], [0.28, 0.4, 0.09], [0.38, 0.46, 0.07]]).map(([t, r, o]) => [whole + t, r, o]);
  L.forEach(([t, r, off], k) => {
    const a = h(k, 2) * 6.28, d = norm(V), x = sq([0, 0, 1], d), y = cross(d, x), sp = Math.hypot(...V), v0 = at3(at3(V, x, Math.cos(a) * sp * off), y, Math.sin(a) * sp * off), p = at3(at3(c, v0, t), [0, 0, 1], 0.5 * G * t * t), R = wide * r;
    if (p[2] < floor + R) { on.push([p[0], p[1], 0]); return; }
    drop(b, m, `dr${k}`, p, at3(v0, [0, 0, 1], G * t), R, 0.85 + 0.3 * h(k, 6));
    // (a small one or two that it has lost)
    for (let q = 0; q < 2; q++) { const s = h(k, 11 + q); if (s < 0.45) continue; const p2 = at3(at3(at3(p, x, (h(k, 12 + q) - 0.5) * wide * 3.4), y, (h(k, 14 + q) - 0.5) * wide * 3.4), [0, 0, 1], -wide * (0.4 + s)); if (p2[2] > floor + 2) drop(b, m, `dr${k}_${q}`, p2, vel(t), wide * (0.1 + 0.09 * s), 0.8); }
  });
  return on;
}
/** The way of a branch: off at a slant from place `i0` of its vessel, `L` tiles long. */
export function forkWay(P: readonly V3[], i0: number, S: number, L: number, r: number): V3[] {
  const t = norm(sub(P[i0 + 1], P[i0 - 1])), s: V3 = [-t[1] * S, t[0] * S, 0];
  return through([at3(P[i0], s, r * 0.3), at3(P[i0], t, 0.3 * L * T3, s, r + 0.22 * L * T3), at3(P[i0], t, 0.6 * L * T3, s, r + 0.5 * L * T3), at3(P[i0], t, 0.82 * L * T3, s, r + 0.86 * L * T3)], Math.max(8, Math.round((L * T3 * 1.2) / 3)));
}
/** THE FLOOR'S LAYER: the vessels as they lie. `beat`: how far out it has run, in tiles from the hole's edge (null: they lie still); `skip`: one is not there; `flat`: how far they are spent;
 * `reach`: how far out they have grown, in tiles. What lies under the paving shows its back only, for the gaps between the heaved slabs. */
/** (`only`: this one alone; `lump`: so far out he swims in it, a bulge that runs along under its skin) */
export function openFloor(b: Solid7, m: OpenStuffs, beat: number | null, o: { skip?: number; flat?: number; reach?: number; only?: number; lump?: number } = {}): void {
  const fl = o.flat ?? 0, bulge = (u: number): number => (o.lump === undefined ? 0 : Math.exp(-(((u - o.lump) / 0.62) ** 2)));
  WAYS.forEach((w, k) => {
    if (k === o.skip || (o.only !== undefined && k !== o.only)) return;
    const D = wayOf(w, true), d0 = D.length, P0 = wayOf(w), n0 = P0.length - 1, far = (i: number): number => ((d0 + i) * 3) / T3, n = Math.min(n0, Math.round(((o.reach ?? 99) * T3) / 3) - d0);
    const heat = (u: number): number => (beat === null ? 0.5 * bulge(u) : Math.exp(-(((u - beat) / (u > beat ? 0.75 : 2.3)) ** 2))), hot = (i: number): number => heat(far(i));
    const R = (i: number): number => mixn(w.r0, w.r1, (i / n0) ** 0.8) * (1 + 0.1 * Math.sin(i * 0.052 + k * 2) + 0.06 * Math.sin(i * 0.13 + k)) * (1 + 0.08 * fl) * (1 + 0.5 * bulge(far(i)));
    if (d0) { const N = Math.min(d0 - 1, Math.round(((o.reach ?? 99) * T3) / 3)); if (N > 3) vessel(b, m, `dp${k}`, { P: D.slice(0, N + 1).map((p) => at3(p, [0, 0, 1], -0.62 * w.r0)), R: (i) => w.r0 * 0.92 * (1 + 0.4 * bulge((i * 3) / T3)), flat: fl, st: w.st, seed: k * 7 + 5, hot: (i) => heat((i * 3) / T3), wet: 1 - 0.8 * fl }); }
    if (n < 4) return;
    // (where it comes up out of the floor its first stretch climbs; where it leaves the hole it comes over the edge)
    const P = P0.slice(0, n + 1), Q = P.map((p, i) => at3(p, [0, 0, 1], R(i) * ((d0 ? -1.9 * clamp(1 - i / 16) ** 1.5 : -1.2 * clamp(1 - i / 7)) - 0.16 * fl)));
    vessel(b, m, `vs${k}`, { P: Q, R, flat: fl, st: w.st, seed: k * 7 + 3, hot, lift: 0.32, wet: 1 - 0.8 * fl });
    // (its branches: off at a slant, thinner, down between two flags)
    for (const [q, [u, S, L, r]] of (w.forks ?? []).entries()) {
      const i0 = Math.round(u * n0); if (i0 >= n - 2) continue; const Z = forkWay(P, i0, S, L, R(i0));
      // (`cut`: a short stump, open like the ones on the heart; if not, it goes down a crack between the flags, as thick as it is: its last piece bends straight down. A branch that thins out is a twig)
      const cutS = !!w.cut?.[q], M = Z.length - 1, thick = (i: number): number => mixn(r * 1.2, r * 0.95, i / M), knee = 1.35 * r, back = (i: number): number => Math.hypot(...sub(Z[M], Z[Math.max(0, Math.min(M, i))]));
      const G = cutS ? Z : Z.map((p, i) => { const e = clamp(1 - back(i) / knee); return at3(at3(p, [0, 0, 1], -3.1 * r * e ** 1.6), norm(sub(Z[M], Z[M - 2])), -0.55 * knee * e ** 2); });
      const rr = vessel(b, m, `fk${k}${q}`, { P: G.map((p) => at3(p, [0, 0, 1], -0.3 * r * fl)), R: thick, st: w.st, flat: fl, seed: k * 5 + q + 40, small: true, lift: 0.3, wet: 1 - 0.8 * fl, hot: () => 0.55 * hot(i0) });
      if (cutS) tornEnd(b, m, `fe${k}${q}`, rr[M], norm(sub(G[M], G[M - 2])), 5 + k + q, { tear: 0.5, st: w.st === 'art' ? m.art : m.vein });
    }
  });
}
/** ONE OF THEM TORN LOOSE: it still comes out of the hole and lies over the floor for a stretch; from `foot` on its own pressure has thrown it up, as a burst pipe is thrown: thickest at its
 * foot, thinner and thinner in an S, its end FLUNG UP AND OPEN, and out of that, as wide as it, one thick surge. `lies`: down again, along the floor to `to`. The heart's light and the light of
 * what it pumps lie on it. */
export function reared(b: Solid7, m: OpenStuffs, foot: V3, to: V3, lies: boolean, high: number, r0 = 24): { end: V3; way: V3; wet: V3[] } {
  const d = norm([to[0] - foot[0], to[1] - foot[1], 0]), far = Math.hypot(to[0] - foot[0], to[1] - foot[1]), s: V3 = [-d[1], d[0], 0], h = high / 200, U = (x: number, y: number, z: number): V3 => add(foot, [x * h, y * h, z * h]);
  const Q = lies ? [at3(foot, [0, 0, 1], -22), at3(at3(foot, d, far * 0.09), [0, 0, 1], 9), at3(at3(foot, d, far * 0.3, s, 11), [0, 0, 1], 3), at3(at3(foot, d, far * 0.56, s, -9), [0, 0, 1], 2), at3(at3(foot, d, far * 0.8, s, 7), [0, 0, 1], 2), at3(foot, d, far)]
    : [ru(-1.7, -0.75, -16), ru(-2.7, -1.45, 5), ru(-3.9, -2.05, 7), ru(-5.0, -2.25, 11), U(0, -13, 26), U(-2, -29, 58), U(-2, -25, 90), U(0, -5, 116), U(3, 14, 140), U(6, 22, 166), U(9, 20, 191), U(13, 11, 214)];
  const L = Q.reduce((q, p, i) => q + (i ? Math.hypot(...sub(p, Q[i - 1])) : 0), 0) * 1.03, n = Math.round(L / 3), P = through(Q, n), f = lies ? 0 : Math.max(0, P.findIndex((p) => p[2] > 30)) / n;
  const R = (i: number): number => { const u = (i / n - f) / (1 - f); return r0 * (u < 0 ? 1.06 + 0.24 * Math.exp(u * 7) : mixn(lies ? 1.12 : 1.3, 0.72, u ** 0.8)) * (u > 0.93 ? 1 + 1.6 * (u - 0.93) : 1) * (1 + 0.05 * Math.sin(i * 0.17) + 0.03 * Math.sin(i * 0.31 + 1)); };
  const rings = vessel(b, m, 'rear', { P, R, st: 'art', seed: 4, up: lies ? undefined : [0, 0, 1], lift: lies ? 0.4 : 0 }), way = norm(sub(P[n], P[n - 3]));
  const c = tornEnd(b, m, 'rend', rings[n], way, lies ? 9 : 2, { fall: lies ? norm(at3(d, [0, 0, -1], 0.6)) : [0, 0, -1], glow: true, tear: 0.8 }), mouth = R(n);
  // (the stump of a lesser vessel that left it, cut short, open like it)
  if (!lies) {
    const i = Math.round(n * 0.6), t = norm(sub(P[i + 1], P[i - 1])), x = sq(EYE, t), y = cross(t, x), g = 0.85, r = 6, ot = norm(at3(at3(mul(x, Math.cos(g)), y, Math.sin(g)), t, 0.55)), Z = [0.55, 0.85, 1.1, 1.65].map((v) => at3(P[i], ot, R(i) * v));
    const rr = vessel(b, m, 'sb', { P: Z, R: (j) => r * [1.5, 1.15, 1, 1.02][j], st: 'art', seed: 61, small: true, up: [0.4, 0.2, 1], wet: 0 }); tornEnd(b, m, 'se', rr[3], ot, 22, { tear: 0.6 });
  }
  // (it leaps UP out of it, more than twice as high as it is wide, and only then bends over to the side it will fall to: what goes straight down out of a bent end is a tap, or a snake that spits)
  const V: V3 = lies ? at3(mul(d, 76), [0, 0, 1], 52) : [34, -62, 206], wet = surge(b, m, at3(c, way, -0.25 * mouth), V, mouth * (lies ? 0.62 : 0.92), lies ? 0.3 : 0.74, 5);
  litByFire(b, [{ at: at3(c, way, r0 * 1.2), r: 40, k: 0.85 }, { at: [30, 0, GREAT * 0.9], r: 230, k: 1.1, skip: /^(rear|rend|dr|gush)/ }]); gushes(b, m, b.lamp ?? undefined);
  return { end: P[n], way, wet };
}
/** THE HEART WHEN IT HAS STOPPED: A BAG THAT HAS BEEN EMPTIED. Its top has fallen in, a shallow sag; from the edge of that long soft folds hang down to the floor and lie out on it in round
 * lobes. The great vessels that stood on it have gone limp and lie across it as they fell, their openings toward us. Dead flesh: ash and mauve, the last blood dark in the creases; nothing beige,
 * nothing that runs out in points (that was the stump of a tree). `H`: how high its edge stands. */
export function emptied(b: Solid7, H = 52, wide = 90): void {
  const soft = (r: ReturnType<typeof ramp7>, gain = 1.6, lift = 0): number => b.stuff({ ramp: r, gain, lift, whole: 9, takes: 0.25 });
  const skin = soft(ramp7('#1c0a22', '#3a1130', '#5c2440', '#7a4358', '#94667a', '#ab8594', '#c4a6ae')), pale = soft(ramp7('#22102a', '#441a38', '#6a344c', '#8e5666', '#ae7c84', '#c69c9e', '#dcbcb8'), 1.45, 0.02), blue = soft(ramp7('#120c24', '#221a3e', '#382c58', '#52446e', '#6e6086', '#8c7f9e', '#aca2b6'), 1.45, 0.02);
  const dark = b.stuff({ ramp: ramp7('#07040d', '#0b0714', '#110918', '#180c20', '#20102a', '#2a1634', '#341c3e'), takes: 0 }), vein = b.stuff({ ramp: ramp7('#150a24', '#241438', '#38244e', '#503862', '#6a5076', '#846a8c', '#9e86a2'), gain: 1.2, takes: 0 });
  const N = 162, M = 46, sm = (x: number): number => { const v = clamp(x); return v * v * (3 - 2 * v); }, ph = (g: number): number => g * 9 + 1.5 * Math.sin(g + 0.7) + 1.1 * Math.sin(g * 2 + 2.1);
  // (a fold: a broad round lobe, then a narrow crease)
  const fold = (g: number, v: number): number => 2 * Math.abs(Math.cos((ph(g) + 0.7 * Math.sin(v * 3.4 + g)) / 2)) ** 0.75 - 1;
  // (`v`: 0 the bottom of its fallen top, 0.42 its edge, 1 the hem on the floor; `g`: 0 toward the eye, a quarter turn to the picture's right)
  const at = (v: number, g: number, off = 0): V3 => {
    const eh = H * (0.76 - 0.2 * Math.cos(g - 0.4) + 0.09 * Math.sin(g * 2 + 0.9) + 0.05 * Math.sin(g * 3 + 1)), er = wide * (0.56 + 0.05 * Math.sin(g * 2 + 1)), hem = wide * (1.0 + 0.07 * Math.sin(g * 2 + 0.4) + 0.04 * Math.sin(g * 3 + 1.8)), f = fold(g, v);
    let r: number, z: number;
    if (v < 0.42) { const u = v / 0.42, q = clamp((u - 0.35) / 0.65), x = Math.cos(g) * u, y = Math.sin(g) * u; r = er * (0.03 + 0.97 * u) * (1 + 0.03 * f * q ** 2); z = mixn(H * 0.36, eh, sm(q)) + 1.6 * f * q ** 2 + 3 * (1 - q) * Math.sin(x * 5 + y * 3.4 + 1) * Math.cos(y * 4.6 - x * 2) * Math.min(1, u * 3); }
    else {
      const u = (v - 0.42) / 0.58, over = Math.sin((Math.min(1, u / 0.26) * Math.PI) / 2), out = clamp((u - 0.22) / 0.78) ** 1.8;
      r = mixn(er, hem, 0.15 * over + 0.85 * out) * (1 + (0.03 + 0.075 * u ** 0.7) * f); z = eh * (1 - sm(u / 0.92)) * (1 - 0.05 * over) + (u > 0.62 ? 5 * (0.45 + 0.55 * f) * Math.sin(Math.PI * clamp((u - 0.62) / 0.38)) ** 0.8 : 0);
    }
    return [-4 + Math.cos(g) * (r + off) * 0.94, Math.sin(g) * (r + off) * 1.1, Math.max(0, z + off * 0.6)];
  };
  b.loft('sackskin', skin, Array.from({ length: M + 1 }, (_, i) => Array.from({ length: N }, (_q, j) => at(i / M, (j / N) * Math.PI * 2))), { cap: [true, false], dk: (i, j) => { const v = i / M, u = v / 0.42, f = fold(((j + 0.5) / N) * Math.PI * 2, v); return (u < 1 ? -0.09 * (1 - u ** 2) : 0) - (u > 0.8 ? 0.13 * clamp(-f - 0.15) : 0); } });
  // (its own small vessels run down it, dry)
  for (const [q, [g0, v0, v1]] of ([[0.42, 0.46, 0.9], [5.75, 0.44, 0.86], [1.0, 0.44, 0.8]] as const).entries()) for (let i = 0; i < 16; i++) { const v = (k: number): number => mixn(v0, v1, k / 16), g = (k: number): number => g0 + 0.1 * Math.sin(k * 0.5 + q) + 0.012 * k, w = 0.015 * (1 - i / 22); b.quad(`sackv${q}`, vein, at(v(i), g(i) - w, 0.7), at(v(i), g(i) + w, 0.7), at(v(i + 1), g(i + 1) + w, 0.7), at(v(i + 1), g(i + 1) - w, 0.7)); }
  // --- THE GREAT VESSELS, limp: `Q`: over what they lie; each may end in an opening that has fallen half together
  const tube = (nm: string, m: number, Q: readonly V3[], r0: number, r1: number, flat: number, open = true): void => {
    const K = 26, P = through(Q, K), C = 20, rows = P.map((p, i) => { const t = norm(sub(P[Math.min(K, i + 1)], P[Math.max(0, i - 1)])), n = sq([0.35, 0, 1], t), y = cross(t, n), r = mixn(r0, r1, i / K) * (1 + 0.06 * Math.sin(i * 0.8)); return Array.from({ length: C }, (_, k) => { const g = (k / C) * Math.PI * 2, dent = 1 - 0.45 * Math.exp(-((Math.min(g, Math.PI * 2 - g) / 0.6) ** 2)) * (1 - flat); return at3(at3(p, n, (Math.cos(g) * dent + 0.75) * r * flat), y, Math.sin(g) * r * (1 + 0.35 * (1 - flat))); }); });
    b.loft(nm, m, rows, { cap: [true, !open] }); if (!open) return;
    const last = rows[K], c = mul(last.reduce((q, p) => add(q, p), [0, 0, 0] as V3), 1 / C), way = norm(sub(P[K], P[K - 2])), ringAt = (k: number, u: number): V3[] => last.map((p) => at3(at3(c, sub(p, c), k), way, u));
    b.loft(`${nm}l`, pale, [ringAt(1.0, 0), ringAt(1.14, r1 * 0.2), ringAt(1.1, r1 * 0.34), ringAt(0.82, r1 * 0.24)]); b.loft(`${nm}d`, dark, [ringAt(0.82, r1 * 0.24), ringAt(0.68, -r1 * 0.4)], { cap: [false, true] });
  };
  const on = (g: number, v: number, up = 0): V3 => at3(at(v, g), [0, 0, 1], up);
  // (two, and no more: the great bow, fallen forward over the edge at the right, and the violet one at the left; both run down with the folds and end on the floor)
  tube('sackt1', pale, [on(3.3, 0.2, -5), on(2.5, 0.3, 1), on(1.8, 0.41, 2), on(1.3, 0.56, 1), on(0.98, 0.78, 0), on(0.84, 0.97, 1), at3(on(0.8, 1), [0.75, 0.45, 0], 10)], 11.5, 10, 0.5);
  tube('sackt2', blue, [on(3.7, 0.24, -4), on(4.3, 0.37, 1), on(4.7, 0.47, 1), on(5.02, 0.66, 0), on(5.2, 0.9, 1), at3(on(5.24, 1), [0.7, -0.5, 0], 9)], 9, 8, 0.5);
}
