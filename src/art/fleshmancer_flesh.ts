// THE SKIN OF HIS GREAT ARMS (stills only so far; the measure is docs/audit/2026-12-23/flesh-fight/fight_drawn.png): FLESH, one closed skin over great soft muscles, warm and pale, its
// shade violet. No strap, no stave, no line that runs the length of an arm. What says that it is many men's: THREE SEAMS across a whole arm, sewn with coarse thread, and at each the
// skin changes (rosier, paler, greyer); a finger that was another's; a few thin veins, bruised violet, in the hollows. The hand is of one skin with the forearm it sits on.
// HOW IT IS SHAPED: rings round the limb's line, each pushed out where a muscle lies: the cap of the shoulder, the two of the upper arm (one inside the bend, one outside), the two bellies
// of the forearm under the elbow, thin and flat at the wrist. The rings' points wind slowly round the arm and no two rows are alike, so that a plane of light ends where the muscle does.
// `asFlesh(b)` (art/fleshmancer_hand.ts) before the first limb: every limb, hand, strip and cuff that art/fleshmancer_fight.ts paints on that solid is then painted here (its strips and cuffs are left out). Without
// it nothing changes.
import { ramp7 } from './anew_solid';
import type { RGB, Solid7 } from './anew_solid';
import { hash } from './kit';
import { cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { at3, clamp, mixn } from './fleshmancer_anew';
import { WAX, stitch, through } from './fleshmancer_fight';

/** Whose skin: the page's own; rosier; paler; greyer. One family: dark they all go to the same violet. */
export const SKIN: readonly (readonly RGB[])[] = [
  WAX,
  ramp7('#2e1845', '#582e5a', '#8e4c6c', '#c2747f', '#e29c8e', '#f5c3a9', '#ffe3cd'),
  ramp7('#2f1e48', '#5a3a62', '#8d6078', '#c08c90', '#e2b6a2', '#f5d6ba', '#feecd6'),
  ramp7('#2a1c46', '#503860', '#80597a', '#ad8088', '#cba094', '#e0bfa8', '#f2dcc4'),
];
const VEIN = ramp7('#331c4e', '#4f2a60', '#743c76', '#935086', '#ac6890', '#c4869c', '#d8a4a8');
const SEAM = ramp7('#170c2a', '#1e1032', '#2c1640', '#3c1e4c', '#522a58', '#683664', '#7e4670');
const THREAD = ramp7('#0a0618', '#0c081c', '#100a22', '#160e2a', '#1e1434', '#281a3e', '#34244a');
const NAIL = ramp7('#3a2448', '#674260', '#9a7078', '#c8a090', '#e6cbac', '#f7e6c8', '#fff6e2');
const RIB = ramp7('#241c38', '#463c52', '#746a70', '#a49a8a', '#cbc2a4', '#e8e0c4', '#fbf6e2');
export interface Flesh { skin: number[]; seam: number; thread: number; vein: number; nail: number; rib: number }
const OWN = new WeakMap<Solid7, Flesh>();
export const fleshOf = (b: Solid7): Flesh => {
  let q = OWN.get(b);
  if (!q) OWN.set(b, (q = {
    skin: SKIN.map((ramp) => b.stuff({ ramp, gain: 1.42, lift: 0.0, edge: true, whole: 6, takes: 0.5, least: 1 })), seam: b.stuff({ ramp: SEAM, gain: 1.1, lift: 0, takes: 0, bold: 1.3 }),
    thread: b.stuff({ ramp: THREAD, takes: 0, bold: 1.7 }), vein: b.stuff({ ramp: VEIN, gain: 1.3, lift: 0.02, takes: 0.2, bold: 1.2 }), nail: b.stuff({ ramp: NAIL, gain: 1.2, lift: 0.02, whole: 2, takes: 0.4 }), rib: b.stuff({ ramp: RIB, gain: 1.35, lift: 0.04, edge: true, whole: 2, bold: 1.2 }),
  }));
  return q;
};
const RAD = Math.PI / 180, far = (a: number, c: number): number => Math.abs(((((a - c) % 360) + 540) % 360) - 180), bell = (d: number, w: number): number => Math.exp(-((d / w) ** 2));
const sq = (v: V3, t: V3, or: V3 = [0.3, 0.9, 0.2]): V3 => norm(sub(v, mul(t, dot(v, t))), norm(cross(t, or)));

/** What lies under the skin at `u` (0 its root, 1 its end; `e` the elbow), `g` degrees round it from the inside of its bend: how far out it stands (1: as thick as said). */
function under(u: number, g: number, e: number, k: number): number {
  const up = clamp(u / e), lo = clamp((u - e) / (1 - e)), M = (at: number, long: number, on: number, wide: number, high: number, w: number): number => high * bell(w - at, long) * bell(far(g, on), wide);
  let r = 1;
  if (u < e + 0.06) r += M(0.12, 0.17, 170, 80, 0.26, up) + M(0.6, 0.23, 8, 52, 0.3, up) + M(0.54, 0.2, 188, 58, 0.26, up) - M(0.98, 0.16, 184, 70, 0.13, up) - M(0.6, 0.28, 98, 26, 0.12, up) - M(0.6, 0.28, 270, 26, 0.12, up);
  if (u > e - 0.06) r += M(0.22, 0.21, 118, 52, 0.27, lo) + M(0.3, 0.24, 316, 54, 0.23, lo) - M(0.36, 0.3, 42, 26, 0.11, lo) - M(0.36, 0.3, 214, 22, 0.08, lo) - M(0.02, 0.1, 184, 70, 0.13, lo) + M(0.0, 0.05, 182, 24, 0.07, lo);
  return 1 + (r - 1) * k;
}
export interface LimbLook { /** Where along it two skins meet; whose skins, from its root on. */ cuts?: readonly number[]; whose?: readonly number[]; /** How strongly its muscles stand out. */ full?: number; /** Its elbow, 0 to 1 (found by itself). */ elbow?: number; veins?: boolean; /** Drawn shut and sewn at its end. */ shut?: boolean;
  /** His ribs, bent round it: where along it, where they begin and end (degrees round it), how thick. */ ribs?: readonly { u: number; g0: number; g1: number; r: number; lean?: number }[] }
/** A LIMB OF FLESH along `Q`, `r` thick at even places of it. Gives back its line, as `limb` does. */
export function fleshLimb(b: Solid7, name: string, Q: readonly V3[], r: readonly number[], ref: V3, seed = 1, n = 12, o: LimbLook = {}): V3[] {
  const F = fleshOf(b), P = through(Q, n), big = Math.max(...r), m = Q.length - 1;
  const at = (u: number): V3 => { const k = clamp(u) * n, i = Math.min(n - 1, Math.floor(k)); return lerp3(P[i], P[i + 1], k - i); }, way = (u: number): V3 => norm(sub(at(Math.min(1, u + 0.04)), at(Math.max(0, u - 0.04))));
  const R = (u: number): number => { const v = clamp(u) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(v)), k = v - i; return mixn(r[i], r[i + 1], k * k * (3 - 2 * k)); };
  // (where it bends most is its elbow, and the inside of that bend is where its first muscle lies)
  let e = o.elbow ?? 0, turn = 0, inn: V3 = ref;
  for (let i = 1; i < m; i++) { const a = norm(sub(Q[i], Q[i - 1])), c = norm(sub(Q[i + 1], Q[i])), w = 1 - dot(a, c); if (w > turn) { turn = w; if (!o.elbow) e = i / m; inn = norm(sub(c, a), ref); } }
  if (!o.elbow && (turn < 0.03 || m < 3)) e = 0.55;
  if (turn < 0.03) inn = ref;
  const X: V3[] = [], N = Math.max(8, Math.round(n * 1.25)), C = big > 8 ? 13 : 9, full = o.full ?? 1;
  // (its own frame, carried along it, so that nothing on it turns by itself)
  for (let i = 0; i <= N; i++) X.push(sq(i ? X[i - 1] : inn, way(i / N)));
  { const i = Math.round(e * N), t = way(i / N), w = sq(inn, t), g = Math.atan2(dot(w, cross(t, X[i])), dot(w, X[i])); for (let j = 0; j <= N; j++) { const T = way(j / N), y = cross(T, X[j]); X[j] = norm(at3(mul(X[j], Math.cos(g)), y, Math.sin(g))); } }
  const frame = (u: number): [V3, V3] => { const k = clamp(u) * N, i = Math.min(N - 1, Math.floor(k)), t = way(u), x = sq(lerp3(X[i], X[i + 1], k - i), t); return [x, cross(t, x)]; };
  const skin = (u: number, g: number, off = 0): V3 => { const [x, y] = frame(u), flat = 1 - 0.16 * clamp((u - 0.8) / 0.2) * Math.abs(Math.cos(g * RAD)), q = R(u) * under(u, g, e, full) * flat + off; return at3(at(u), x, Math.cos(g * RAD) * q, y, Math.sin(g * RAD) * q); };
  const outward = (u: number, g: number): V3 => { const [x, y] = frame(u); return at3(mul(x, Math.cos(g * RAD)), y, Math.sin(g * RAD)); };
  // --- WHERE TWO MEN MEET: across it, a little askew, never a straight ring
  const cuts = o.cuts ?? (big < 6 ? [] : turn < 0.14 && !o.elbow ? [0.52] : [0.24, e + 0.03, e + 0.52 * (1 - e)]), whose = o.whose ?? [...[[3, 1, 2], [2, 3, 1], [3, 1, 2], [1, 2, 1]][((seed % 4) + 4) % 4].slice(0, cuts.length), cuts.length > 1 ? 0 : 2], tilt = (k: number): number => 0.028 + 0.02 * hash(k, seed, 41);
  const line = (k: number, g: number): number => cuts[k] + tilt(k) * Math.cos((g - 360 * hash(k, seed, 42)) * RAD) + 0.008 * Math.sin((g * 3 + k * 80) * RAD);
  const S = (k: number): number => F.skin[(((whose[k % whose.length] % 4) + 4) % 4)];
  for (let k = 0; k <= cuts.length; k++) {
    const a0 = (g: number): number => (k ? line(k - 1, g) : 0), a1 = (g: number): number => (k < cuts.length ? line(k, g) : 1), long = (k < cuts.length ? cuts[k] : 1) - (k ? cuts[k - 1] : 0), M = Math.max(2, Math.round(long * N));
    const rows = Array.from({ length: M + 1 }, (_, i) => Array.from({ length: C }, (_q, j) => {
      const v = i / M, u0 = (k ? cuts[k - 1] : 0) + long * v, g = ((j + 0.34 * (hash(i, j, seed + k * 7) - 0.5)) / C) * 360 + 130 * u0 + seed * 40, gg = g, u = mixn(a0(gg), a1(gg), clamp(v + (i > 0 && i < M ? (0.3 * (hash(j, i, seed + 3) - 0.5)) / M : 0)));
      // (it draws in where it is sewn, and swells a little beside it)
      const seam = Math.min(k ? (u - a0(gg)) * N : 9, k < cuts.length ? (a1(gg) - u) * N : 9), pull = -0.07 * bell(seam, 0.35) + 0.035 * bell(seam - 1, 0.7);
      return skin(u, gg, R(u) * (pull + (i > 0 && i < M ? 0.055 * (hash(i, j, seed + 23) - 0.5) + 0.03 * (hash(i, seed, 29) - 0.5) : 0)));
    }));
    // (its two ends are round, never sawn off: what looks out beside his hood is a shoulder)
    const dome = (row: readonly V3[], c: V3, t: V3): V3[][] => [[0.42, 0.8], [0.66, 0.42]].map(([out, w]) => row.map((p) => at3(at3(c, sub(p, c), w), t, out * r[row === rows[0] ? 0 : r.length - 1])));
    const head = k === 0 ? dome(rows[0], P[0], mul(way(0), -1)).reverse() : [], tail = k === cuts.length && o.shut ? dome(rows[M], P[n], way(1)) : [], H0 = head.length; rows.unshift(...head); rows.push(...tail);
    b.loft(`${name}${k}`, S(k), rows, { cap: [k === 0, k === cuts.length], dk: (i, j) => 0.025 * (hash(i - H0, j, seed + 11) - 0.5) - (i - H0 === M - 1 && k < cuts.length ? 0.03 : 0) });
  }
  // --- THE SEAM: a thin dark line drawn into the skin, and coarse thread across it, no two stitches alike
  const th = Math.max(0.6, 0.052 * big);
  for (let k = 0; k < cuts.length; k++) {
    const G = 26, L = Array.from({ length: G }, (_, i) => (i / G) * 360), w = 0.5 / Math.max(1, Math.hypot(...sub(at(cuts[k] + 0.02), at(cuts[k] - 0.02))) / 0.04);
    b.loft(`${name}s${k}`, F.seam, [-1, 1].map((q) => L.map((g) => skin(line(k, g) + q * w, g, 0.12 - 0.05 * R(cuts[k])))));
    const K = Math.max(6, Math.round((2 * Math.PI * R(cuts[k])) / 6.6));
    for (let i = 0; i < K; i++) {
      const g = ((i + 0.5 * (hash(i, k, seed) - 0.5)) / K) * 360, u = line(k, g), O = outward(u, g), t = way(u), long = (0.15 + 0.07 * hash(i, k, 9)) * R(cuts[k]) + 0.9;
      stitch(b, F.thread, skin(u, g, -0.02 * R(u)), norm(at3(t, cross(t, O), 0.55 * (hash(i, 7, seed + k) - 0.5))), O, long, th);
    }
  }
  // --- A FEW THIN VEINS, where it is hollow: up out of the wrist and over the forearm; one in the bend
  if (o.veins !== false && big > 8) for (const [q, [u0, u1, g0, g1]] of ([[0.965, 0.86, 58, 20], [e + 0.1 * (1 - e), e - 0.2 * e, 70, 104], [0.9, 0.8, 246, 276]] as const).entries()) {
    const Z = 9, wd = (0.028 + 0.012 * hash(q, seed, 5)) * big, pt = (i: number, s: number): V3 => { const v = i / Z, u = mixn(u0, u1, v), g = mixn(g0, g1, v) + 13 * Math.sin(v * 9 + q * 2 + seed); return skin(u, g + (s * wd * (1 - 0.6 * v) * 57.3) / Math.max(3, R(u)), 0.28); };
    for (let i = 0; i < Z; i++) if (!cuts.some((c) => Math.abs(mixn(u0, u1, (i + 0.5) / Z) - c) < 0.03)) b.quad(`${name}v${q}`, F.vein, pt(i, -1), pt(i, 1), pt(i + 1, 1), pt(i + 1, -1));
  }
  // --- HIS RIBS round it: each flat on the skin, its two ends pressed into it
  for (const [q, z] of (o.ribs ?? []).entries()) {
    const Z = 14; b.loft(`${name}rb${q}`, F.rib, Array.from({ length: Z + 1 }, (_, i) => { const v = i / Z, g = mixn(z.g0, z.g1, v), u = z.u + (z.lean ?? 0) * (v - 0.5), O = outward(u, g), c = skin(u, g, z.r * (0.55 - 2.1 * bell(Math.min(v, 1 - v), 0.09))), t = way(u), w = z.r * mixn(1.15, 0.72, v); return [0, 1, 2, 3, 4, 5].map((j) => { const a = ((j + 0.5) / 6) * Math.PI * 2; return at3(c, t, Math.cos(a) * w, O, Math.sin(a) * w * 0.72); }); }), { cap: [true, true], dk: (_i, j) => (j < 3 ? 0.03 : -0.06) });
  }
  // --- (what is cut off: drawn together at its end, and sewn shut)
  if (o.shut) { const t = way(1), re = r[r.length - 1], c = at3(P[n], t, 0.6 * re), [x, y] = frame(1); for (let i = 0; i < 3; i++) stitch(b, F.thread, at3(c, y, (i - 1) * 0.42 * re, t, 0.06 * re - 0.1 * re * Math.abs(i - 1)), x, t, 0.36 * re, th); b.quad(`${name}sh`, F.seam, at3(c, y, -0.62 * re, t, -0.12 * re), at3(c, x, 0.5, t, 0.12 * re), at3(c, y, 0.62 * re, t, -0.12 * re), at3(c, x, -0.5, t, 0.12 * re)); }
  return P;
}
/** WHAT HIS FIRE MAKES OF SKIN (art/fleshmancer_lit.ts `litByFire`): it stays skin: rosier where the light is weak, warm and pale where it is strong, never yellow. */
const UPS = [0, 0, 1, 1, 1], TIMES: readonly RGB[] = [[1, 1, 1], [1.05, 0.98, 0.97], [1.02, 0.97, 0.95], [1.04, 0.98, 0.92], [1.04, 1.0, 0.91]], PLUS: readonly RGB[] = [[0, 0, 0], [6, 1, 2], [4, 0, 0], [6, 2, 0], [10, 8, 2]];
export const fireOnFlesh = (b: Solid7) => (m: number, t: number, step: number): RGB | null => {
  const F = OWN.get(b); if (!F || !step || (!F.skin.includes(m) && m !== F.nail && m !== F.vein)) return null;
  const c = b.stuffs[m].ramp[Math.min(6, t + UPS[step])]; return [0, 1, 2].map((i) => Math.min(255, Math.round(c[i] * TIMES[step][i] + PLUS[step][i]))) as unknown as RGB;
};
