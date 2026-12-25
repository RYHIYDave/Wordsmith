// THE HEART IN THE OPEN: the Fleshmancer's last act without its cage (stills only: tools/flesh_open_look.ts, _onearm_page.py). His heart (art/fleshmancer_heart.ts) three heroes
// high, broken up through the middle of his hall; five thick vessels leave its hole and run out flat over the floor to the walls where his dead sit: each of another
// thickness, each its own long curve, going under the paving for a stretch and out again; never two alike, none of them bent at a knee. The paving itself (its flags
// thrown up, the rim of the hole) is cut out of the hall's own floor by whoever lays the picture together.
// Solids: x toward the eye, y to the right, z up, 39.19 to a tile. Places: `r` to the picture's right, `u` up it, in tiles from the hall's middle.
import { Solid7, ramp7 } from './anew_solid';
import { hash } from './kit';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { FIRE7, at3, clamp, mixn, sq } from './fleshmancer_anew';
import { through } from './fleshmancer_fight';
import { DEEP, MEAT, TUBE } from './fleshmancer_heart';

export const T3 = 39.19;
/** Its measure, how high its middle stands (its point is down in the hole). */
export const GREAT = 74, STANDS = 66;
export const ru = (r: number, u: number, z = 0): V3 => [-u * T3, r * T3, z];
export interface Way { q: readonly (readonly [number, number])[]; r0: number; r1: number; under: readonly (readonly [number, number])[]; st: 'tube' | 'deep' | 'vein' }
/** THE FIVE, and none of them begins at the heart like a limb: they come out from under the broken rim of its hole, a good step from it. The greatest runs from wall to wall and
 * the heart sits upon it as on a pipe. Each goes to somebody: to his dead who sit along the walls. */
export const WAYS: readonly Way[] = [
  // to the giant furthest left; to the one at the right wall; away from the eye, to the two in the corner; toward the eye, to the low wall; and a branch of the second, up to the pair at the right
  { q: [[-1.55, -0.65], [-4.0, -2.0], [-7.4, -1.7], [-10.8, 0.3], [-15.0, 0.7]], r0: 20, r1: 13, under: [], st: 'tube' },
  { q: [[1.6, 0.75], [4.2, 2.3], [7.6, 2.2], [10.8, 3.8], [14.0, 5.6]], r0: 18, r1: 11, under: [], st: 'tube' },
  { q: [[-0.85, 1.75], [-2.3, 4.5], [-1.9, 8.0], [-3.2, 11.5], [-1.3, 15.2]], r0: 14, r1: 9, under: [], st: 'deep' },
  { q: [[0.9, -1.8], [2.3, -4.4], [1.6, -7.8], [-1.6, -10.6], [-3.0, -14.2]], r0: 16, r1: 12, under: [], st: 'deep' },
  { q: [[5.2, 2.4], [6.5, 4.6], [5.9, 8.0], [7.4, 10.8], [7.0, 13.4]], r0: 10, r1: 7, under: [], st: 'vein' },
];
const N_ = 90;
export const wayOf = (w: Way): V3[] => through(w.q.map(([r, u]) => ru(r, u)), N_);
const VEIN2 = ramp7('#140b34', '#251650', '#3a2268', '#54357c', '#72508e', '#957aa6', '#c0a6c4');
const HOT = ramp7('#7a1a54', '#a82a5c', '#d64468', '#f86a74', '#ff947c', '#ffc08c', '#fff0bc');
const WARMFL = ramp7('#4a1248', '#7a1e50', '#a83256', '#cc4c5e', '#e66c68', '#f6927c', '#ffc09c');
const HOLE = ramp7('#08040f', '#08040f', '#0c0616', '#12081e', '#180a26', '#1e0c2c', '#240e32');
export interface OpenStuffs { tube: number; deep: number; vein: number; hot: number; warm: number; hole: number; lip: number; fire: number; black: number; gut: number }
/** `grey`: how far it has died. */
export const openStuffs = (b: Solid7, grey = 0): OpenStuffs => {
  const g = (r: ReturnType<typeof ramp7>): ReturnType<typeof ramp7> => r.map((q) => { const l = q[0] * 0.4 + q[1] * 0.45 + q[2] * 0.15; return [0, 1, 2].map((i) => Math.round((q[i] + (l * [0.96, 0.92, 1.12][i] - q[i]) * 0.8 * grey) * (1 - 0.35 * grey))); }) as never;
  const flesh = (ramp: ReturnType<typeof ramp7>, lift = 0): number => b.stuff({ ramp: g(ramp), gain: 1.5, lift, edge: true, whole: 5, takes: 0.3 });
  return { tube: flesh(TUBE), deep: flesh(DEEP, 0.04), vein: flesh(VEIN2, 0.04), warm: b.stuff({ ramp: WARMFL, gain: 1.5, lift: 0.06, edge: true, whole: 4, takes: 0 }), hot: b.stuff({ ramp: HOT, gain: 1.4, lift: 0.16, edge: true, whole: 4, takes: 0 }), hole: b.stuff({ ramp: HOLE, gain: 0.8, takes: 0 }), lip: flesh(ramp7('#4a1c3c', '#6e3048', '#98505a', '#c07a74', '#dca092', '#efc4ae', '#fbe0cc'), 0.1),
    fire: b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.3, paint: (u, _v, tn) => Math.round(u) - tn }), black: b.stuff({ ramp: ramp7('#120420', '#120420', '#16062a', '#1c0830', '#240a34', '#2c0c38', '#340e3c'), takes: 0 }), gut: flesh(MEAT, -0.02) };
};
/** A VESSEL along `P`: strands lying lengthwise in its wall, three broad and some narrow, slowly wound; a smaller vein grown to its side. `R`: how thick at i; `hot`: 0 to 1, where the
 * beat is in it; `lift`: how high its middle lies over the floor, in its own thickness. */
export function vesselAlong(b: Solid7, m: OpenStuffs, nm: string, st: number, P: readonly V3[], R: (i: number) => number, hot: (i: number) => number, o: { lift?: number; up?: V3; twist?: number; vein?: boolean; from?: number; to?: number; seed?: number } = {}): V3[][] {
  const n = P.length - 1, i0 = o.from ?? 0, i1 = o.to ?? n, up = o.up ?? [0, 0, 1], C = 18, tw = o.twist ?? 0.045, sd = o.seed ?? 0, STR = [1.06, 1.0, 0.93, 1.03, 1.07, 1.0, 0.92, 1.04, 1.05, 0.94, 1.03, 1.08, 1.02, 0.93, 1.04, 1.06, 0.98, 0.93];
  const F = (i: number): { p: V3; t: V3; x: V3; y: V3 } => { const t = norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])), x = sq(up, t); return { p: at3(P[i], up, R(i) * (o.lift ?? 0.3)), t, x, y: cross(t, x) }; };
  const rings = Array.from({ length: i1 - i0 + 1 }, (_, q) => { const i = i0 + q, { p, x, y } = F(i), r = R(i); return Array.from({ length: C }, (_, k) => { const g = (k / C) * Math.PI * 2 + i * tw, w = r * STR[(k + sd) % C]; return at3(at3(p, x, Math.cos(g) * w * 0.86), y, Math.sin(g) * w); }); });
  for (let q = 0; q < rings.length - 1; q++) { const h = hot(i0 + q + 0.5); b.loft(`${nm}`, h > 0.62 ? m.hot : h > 0.2 ? m.warm : st, [rings[q], rings[q + 1]], { dk: (_i, k) => (STR[(k + sd) % C] < 0.96 ? -0.12 : STR[(k + sd) % C] > 1.05 ? 0.04 : 0) + (h > 0.62 ? (h - 0.8) * 0.4 : h > 0.2 ? (h - 0.4) * 0.35 : 0) }); }
  // (its fire, where the beat is: long dry splits in its wall, forked, along it)
  for (let q = 1; q < rings.length - 2; q++) { const i = i0 + q, h = hot(i); if (h < 0.22 || hash(q, sd, 5) < 0.3) continue; const a = (hash(q >> 1, sd, 6) - 0.5) * 1.7, A = F(i), B = F(i + 1), e = (f: typeof A, r: number, g: number): V3 => at3(at3(f.p, f.x, Math.cos(g) * r * 0.95), f.y, Math.sin(g) * r * 1.1), w = 0.05 + 0.09 * h * hash(q, sd, 7), a2 = a + 0.3 * (hash(q, sd, 8) - 0.5); b.quad(`${nm}f`, m.fire, e(A, R(i), a - w), e(A, R(i), a + w), e(B, R(i + 1), a2 + w * 0.6), e(B, R(i + 1), a2 - w * 0.6), 0, -1, [h > 0.8 ? 5 : 4, 0, h > 0.8 ? 5 : 3, 0]); }
  if (o.vein !== false) { const V = rings.map((_, q) => { const i = i0 + q, f = F(i), g = -0.9 + 0.7 * Math.sin(i * 0.13 + sd) , r = R(i); return { p: at3(at3(f.p, f.x, Math.cos(g) * r * 0.92), f.y, Math.sin(g) * r * 1.06), r: r * (0.17 + 0.03 * Math.sin(i * 0.4)) * Math.min(1, q / 4 + 0.2, (rings.length - 1 - q) / 5 + 0.2) }; }); const W = V.map((v, q) => { const t = norm(sub(V[Math.min(V.length - 1, q + 1)].p, V[Math.max(0, q - 1)].p)), x = sq([0, 0, 1], t), y = cross(t, x); return Array.from({ length: 6 }, (_, k) => at3(at3(v.p, x, Math.cos(k * 1.047) * v.r), y, Math.sin(k * 1.047) * v.r)); }); b.loft(`${nm}v`, st === m.vein ? m.tube : m.vein, W, { cap: [true, true] }); }
  return rings;
}
/** Torn open at its end: the wall in ragged tongues round a dark throat; `fire`: it streams. */
export function tornEnd(b: Solid7, m: OpenStuffs, nm: string, last: readonly V3[], way: V3, sd: number): void {
  const c = mul(last.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / last.length), wide = Math.hypot(...sub(last[0], c)), tear = last.map((_, k) => wide * (0.12 + 0.85 * Math.max(0, hash(k >> 1, sd, 41) - 0.3)));
  const lip = last.map((p, k) => at3(at3(c, sub(p, c), 1.1), way, tear[k])), in_ = last.map((p, k) => at3(at3(c, sub(p, c), 0.76), way, tear[k] - 0.1 * wide)), deep = last.map((p) => at3(at3(c, sub(p, c), 0.66), way, -0.9 * wide));
  b.loft(`${nm}w`, m.gut, [last, lip]); b.loft(`${nm}l`, m.lip, [lip, in_]); b.loft(`${nm}h`, m.black, [in_, deep], { cap: [false, true] });
}
/** THE FLOOR'S LAYER: the breaks the vessels lie in, and they. `beat`: how far out it has run (0 at the heart, 1 at the walls; null: they lie flat); `skip`: one is not there. */
export function openFloor(b: Solid7, m: OpenStuffs, beat: number | null, o: { skip?: number; flat?: number; reach?: number } = {}): void {
  WAYS.forEach((w, k) => {
    if (k === o.skip) return;
    const P = wayOf(w), n = P.length - 1, L = 1, far = (i: number): number => (i / n) * L, hot = (i: number): number => (beat === null ? 0 : Math.exp(-(((far(i) - beat) / (far(i) > beat ? 0.05 : 0.17)) ** 2)));
    const R = (i: number): number => mixn(w.r0, w.r1, (i / n) ** 0.8) * (1 + 0.05 * Math.sin(i * 0.21 + k * 2)) * (1 + 0.4 * hot(i) ** 1.5), top = Math.round(n * (o.reach ?? 1));
    // (under the paving here and there: from-to of its length)
    const cut = [0, ...w.under.flat().map((v) => Math.round(v * n)), top];
    for (let c = 0; c < cut.length; c += 2) {
      const i0 = cut[c], i1 = Math.min(top, cut[c + 1]); if (i1 - i0 < 3) continue;
      const side = (i: number): V3 => { const t = norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])); return [-t[1], t[0], 0]; };
      const dive = (i: number): number => { const a = c > 0 ? (i - i0) / 4 : 9, e = c + 2 < cut.length ? (i1 - i) / 4 : 9; return clamp(Math.min(a, e)); };
      b.loft(`gash${k}${c}`, m.hole, Array.from({ length: i1 - i0 + 1 }, (_, q) => { const i = i0 + q, r = R(i) + 3; return [at3(at3(P[i], side(i), -r * (1 + 0.45 * (hash(i, k, 1) - 0.3))), [0, 0, 1], 0.05), at3(at3(P[i], side(i), r * (1 + 0.45 * (hash(i, k, 2) - 0.3))), [0, 0, 1], 0.05)]; }), { open: true });
      vesselAlong(b, m, `vs${k}${c}`, m[w.st], P.map((p, i) => at3(p, [0, 0, 1], (dive(i) - 1) * R(i) * 1.9)), (i) => R(i) * (1 - 0.35 * (o.flat ?? 0)), hot, { lift: 0.3 * (1 - 0.8 * (o.flat ?? 0)), from: i0, to: i1, seed: k * 3 });
    }
  });
}
/** ONE OF THEM TORN LOOSE and reared: out of its break at `foot`, up and back, and over toward `to`; `k` 0 upright to 1 lying along the floor. */
export function reared(b: Solid7, m: OpenStuffs, foot: V3, to: V3, k: number, high: number, r0 = 18): { end: V3; way: V3 } {
  const d = norm([to[0] - foot[0], to[1] - foot[1], 0]), far = Math.hypot(to[0] - foot[0], to[1] - foot[1]), P0 = [at3(foot, [0, 0, 1], -26), at3(at3(foot, d, -6), [0, 0, 1], high * 0.18), at3(at3(foot, d, -34), [0, 0, 1], high * 0.44), at3(at3(foot, d, -50), [0, 0, 1], high * 0.68), at3(at3(foot, d, -30), [0, 0, 1], high * 0.9), at3(at3(foot, d, 18), [0, 0, 1], high * 1.04)];
  const s: V3 = [-d[1], d[0], 0], P1 = [at3(foot, [0, 0, 1], -20), at3(at3(foot, d, far * 0.1), [0, 0, 1], 9), at3(at3(foot, d, far * 0.32, s, 7), [0, 0, 1], 2), at3(at3(foot, d, far * 0.56, s, -5), [0, 0, 1], 1), at3(at3(foot, d, far * 0.8, s, 4), [0, 0, 1], 0), at3(foot, d, far)];
  const P = through(P0.map((p, i) => lerp3(p, P1[i], k)), 40), n = 40, R = (i: number): number => mixn(r0, r0 * 0.78, i / n) * (1 + 0.05 * Math.sin(i * 0.5)) * (i > 36 ? 1 + 0.05 * (i - 36) : 1), up: V3 = k > 0.5 ? [0, 0, 1] : norm(at3(mul(d, -1), [0, 0, 1], 0.2));
  const rings = vesselAlong(b, m, 'rear', m.tube, P, R, (i) => (i / n > 0.8 && k < 0.5 ? (i / n - 0.8) * 4 : 0), { lift: k > 0.5 ? 0.55 : 0, up, twist: 0.05, seed: 4 });
  const way = norm(sub(P[n], P[n - 1])); tornEnd(b, m, 'rend', rings[rings.length - 1], way, 9);
  // (what it hung in the floor by, torn: strings of itself along its under side)
  for (let q = 0; q < 9; q++) { const i = 5 + q * 3.6 | 0, p = P[i], t = norm(sub(P[i + 1], P[i - 1])), o = norm(at3(mul(up, -1), cross(t, up), (hash(q, 2, 3) - 0.5) * 1.6)), L = 8 + 15 * hash(q, 1, 3), e = at3(at3(at3(p, o, R(i) + L * 0.8), [0, 0, 1], -L * 0.7), t, 4 * (hash(q, 5, 3) - 0.5)); if (e[2] < 1) continue; const a = at3(p, o, R(i) * 0.8), mid = at3(lerp3(a, e, 0.5), o, L * 0.2); b.loft(`rt${q}`, m.deep, [a, mid, e].map((c, j) => [0, 1, 2, 3].map((g) => at3(at3(c, t, Math.cos(g * 1.57) * [2.6, 1.7, 0.5][j]), [0, 0, 1], Math.sin(g * 1.57) * [2.6, 1.7, 0.5][j]))), { cap: [false, true] }); }
  return { end: P[n], way };
}
