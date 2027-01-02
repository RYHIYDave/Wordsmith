// WHERE A GREAT CLUB LANDS (the trolls'; the city's orderly's mallet may use it): THE PAVING GIVES. Half a dozen slabs of the floor's own laying tip up toward the blow, drop
// back, and lie uneven over the dark they were bedded in; two cracks go off from it along the joints, stepwise, never as a star; a low torn skirt of dust and grit runs out and is gone.
// Painted once in numbers, coloured by the floor (STONES); the game lets it lie a second and fades it (godot/scripts/small_trolls.gd slam).
import { Solid7, paint7, ramp7 } from './anew_solid';
import { stage } from './skin';
import type { Px } from '../engine/px';
import type { V3 } from './skeleton';

/** Seven tones each, dark to light, of every floor they stand on: worked out of what the floor's own ground is on the phone (its middle tone), so that what is broken is the floor's.
 *  `prison` is what the sheet is painted in. */
const of = (mid: string): readonly string[] => { const v = [1, 3, 5].map((i) => parseInt(mid.slice(i, i + 2), 16)); return [0.24, 0.42, 0.62, 0.84, 1.08, 1.3, 1.56].map((k) => `#${v.map((c, i) => Math.min(255, Math.round(c * k + (k < 0.7 ? [2, 1, 6][i] : 0))).toString(16).padStart(2, '0')).join('')}`); };
export const STONES: Record<string, readonly string[]> = {
  prison: of('#2b2a36'), f1: of('#212b32'), f2: of('#262a4a'), f3: of('#2b2a36'), f4: of('#2d272b'), f5: of('#2e221a'), f5t: of('#282433'), f6: of('#a9a099'), f7: of('#766d7c'), f8: of('#b58667'),
  // (turf: green above, the earth on its sides)
  f9: ['#17111a', '#2c2022', '#4c3829', '#66753f', '#7b8c4e', '#8fa15b', '#a6b66c'],
  f10: of('#433b30'),
  // (the floors painted anew whose paving is another colour than today's: measured on the phone's picture, from its shade to its light)
  f1n: ['#1a1d40', '#242b58', '#323e70', '#46588c', '#667caa', '#92a8c8', '#c2d4e2'],
  f3n: ['#221839', '#2f234b', '#532b3d', '#6b3a41', '#844a45', '#9e624d', '#b87c58'],
  // (and floor 3 where the furnace's light does not reach)
  f3d: ['#221839', '#2f234b', '#40325c', '#55426c', '#6c557c', '#866c8e', '#a486a0'],
  f4n: ['#2c2b3c', '#434157', '#565861', '#6b5f5e', '#7c6e62', '#a88a66', '#c2a67c'],
  city: ['#12101e', '#1f1d30', '#343247', '#4c4a60', '#68667c', '#878598', '#a8a6b4'],
};
export const SLAM = { w: 208, h: 124, ax: 104, ay: 66 };
/** Its moments, seconds since the blow: the last is how it lies. */
export const SLAM_AT = [0, 0.034, 0.067, 0.1, 0.15, 0.2, 0.27, 0.36, 0.5] as const;
const T = 39.191835884530846, clamp = (v: number): number => Math.max(0, Math.min(1, v));
const hash = (a: number, b: number, s: number): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
/** The slabs, tiles from the blow: middle, half length and half breadth; how far each tips. Rows of the laying: joints meet in a T. */
const LAYING = [
  [[-0.62, -0.5, 0.36, 0.24, 17], [0.16, -0.52, 0.4, 0.24, 25], [-0.38, 0.0, 0.42, 0.24, 28], [0.48, 0.0, 0.42, 0.24, 21], [-0.1, 0.5, 0.36, 0.24, 24], [0.62, 0.5, 0.34, 0.24, 14]],
  [[-0.3, -0.5, 0.42, 0.24, 24], [0.5, -0.5, 0.36, 0.24, 15], [-0.6, 0.0, 0.34, 0.24, 18], [0.12, 0.0, 0.36, 0.24, 30], [0.4, 0.5, 0.42, 0.24, 22]],
] as const;
/** Ground that is no paving (soil, sand, turf, rock): clods of it, no two alike: middle, how big, how far each tips. */
const CLODS = [
  [[-0.56, -0.3, 0.3, 26], [0.06, -0.52, 0.33, 30], [0.6, -0.18, 0.27, 22], [0.38, 0.4, 0.31, 28], [-0.24, 0.5, 0.26, 20], [-0.7, 0.24, 0.2, 16], [0.02, 0.02, 0.22, 6]],
  [[-0.2, -0.5, 0.29, 24], [0.46, -0.44, 0.24, 18], [0.6, 0.14, 0.32, 30], [0.08, 0.52, 0.32, 26], [-0.52, 0.3, 0.28, 28], [-0.62, -0.2, 0.22, 16], [0.02, -0.04, 0.2, 5]],
] as const;
/** The cracks, along the joints: corner after corner, tiles. */
const CRACKS = [
  [[[-0.98, -0.25], [-1.28, -0.25], [-1.28, 0.02], [-1.66, 0.02]], [[0.96, 0.25], [1.2, 0.25], [1.2, 0.75], [1.5, 0.75]]],
  [[[-0.72, -0.74], [-0.72, -1.05], [-1.1, -1.05], [-1.1, -1.4]], [[0.82, 0.74], [0.82, 1.12], [1.22, 1.12]]],
] as const;

export function paintSlam(kind: number, i: number): Px {
  const b = new Solid7(), s = SLAM_AT[i], grey = ramp7(...STONES.prison), stone = b.stuff({ ramp: grey, gain: 1.35, lift: 0.06, whole: 3 }), side = b.stuff({ ramp: grey, gain: 1.2, lift: -0.16 }), flat = b.stuff({ ramp: grey, glows: true, takes: 0, paint: (u, _v, t) => Math.round(u) - t });
  const P = (x: number, y: number, z = 0): V3 => [x * T, -y * T, z], uv = (t: number): [number, number, number, number, number, number] => [t, 0, t, 0, t, 0];
  const quad = (n: string, a: V3, c: V3, d: V3, e: V3, t: number): void => { b.tri(n, flat, a, c, d, 0, -1, uv(t)); b.tri(n, flat, a, d, e, 0, -1, uv(t)); };
  // THE SLABS: up in two pictures, held for one, down again by 0.27 s, a last knock, and never quite home
  const up = s < 0.05 ? s / 0.05 : s < 0.1 ? 1 : s < 0.27 ? 1 - ((s - 0.1) / 0.17) ** 2 : 0, knock = s >= 0.27 && s < 0.45 ? 0.16 * Math.sin(((s - 0.27) / 0.18) * Math.PI) : 0;
  const ground = kind > 1;
  if (ground) CLODS[kind - 2].forEach(([cx, cy, big, tip], n) => {
    const lies = 5 + 7 * hash(n, kind, 31), a = ((lies + (tip - lies) * Math.max(up, knock)) * Math.PI) / 180, far = Math.hypot(cx, cy) || 1, ox = cx / far, oy = cy / far, N = 6, th = 5.5;
    const R = (j: number): number => big * (0.72 + 0.5 * hash(j, n + kind * 9, 33)), at = (j: number, k: number): [number, number] => { const q = (j / N) * Math.PI * 2 + 0.4 * hash(n, 1, 34); return [Math.cos(q) * R(j) * k, Math.sin(q) * R(j) * k]; };
    if (s > 0) for (let j = 0; j < N; j++) { const p = at(j, 1.3), q = at((j + 1) % N, 1.3); b.tri(`bed${n}`, flat, P(cx, cy, 0.05), P(cx + p[0], cy + p[1], 0.05), P(cx + q[0], cy + q[1], 0.05), 0, -1, uv(0)); }
    // (it turns up about its inner side; its foot is narrower than its top)
    const V = (j: number, top: boolean): V3 => { const [u, v] = at(j, top ? 1 : 0.82), o = u * ox + v * oy + big, t = -u * oy + v * ox, r = o * Math.cos(a) - (top ? Math.sin(a) * 2 / T : 0) - big, z = o * Math.sin(a) * T + (top ? 2 : 2 - th) * Math.cos(a); return P(cx + r * ox - t * oy, cy + r * oy + t * ox, Math.max(0.1, z)); };
    const hi = Array.from({ length: N }, (_, j) => V(j, true)), lo = Array.from({ length: N }, (_, j) => V(j, false));
    for (let j = 0; j < N; j++) b.quad(`side${n}`, side, lo[j], lo[(j + 1) % N], hi[(j + 1) % N], hi[j], -0.06);
    for (let j = 1; j < N - 1; j++) b.tri(`top${n}`, stone, hi[0], hi[j], hi[j + 1], (hash(n, j >> 1, 35) - 0.5) * 0.14);
  });
  else LAYING[kind].forEach(([cx, cy, hx, hy, tip], n) => {
    const lies = 3 + 4 * hash(n, kind, 11), a = ((lies + (tip - lies) * Math.max(up, knock)) * Math.PI) / 180, far = Math.hypot(cx, cy) || 1, along = Math.abs(cx) * hy > Math.abs(cy) * hx, sg = along ? Math.sign(cx) || 1 : Math.sign(cy) || 1;
    // (the bed it lay in, dark, a little wider than it)
    if (s > 0) quad(`bed${n}`, P(cx - hx - 0.03, cy - hy - 0.03, 0.05), P(cx + hx + 0.03, cy - hy - 0.03, 0.05), P(cx + hx + 0.03, cy + hy + 0.03, 0.05), P(cx - hx - 0.03, cy + hy + 0.03, 0.05), 0);
    // (it turns about its inner edge: its outer edge rises, its face looks in at the blow)
    const g = 0.025, X = hx - g, Y = hy - g, th = 3.4, C = (u: number, v: number, w: number): V3 => {
      const q = along ? sg * u * X + X : sg * v * Y + Y, base = along ? cx - sg * X : cy - sg * Y, r = q * Math.cos(a) * 1, z = q * Math.sin(a) * T + (w ? 1.2 : 1.2 - th) * Math.cos(a), k = base + sg * (r - (w ? 0 : (-th * Math.sin(a)) / T) * 0) - (w ? sg * (Math.sin(a) * 1.2) / T : 0);
      return along ? P(k, cy + v * Y, z) : P(cx + u * X, k, z);
    };
    // (a corner gone from one in three)
    const bite = hash(n, kind, 13) > 0.6 ? 0.45 : 0.08, ring = (w: number): V3[] => [C(-1, -1, w), C(1 - bite, -1, w), C(1, -1 + bite, w), C(1, 1, w), C(-1, 1, w)], lo = ring(0), hi = ring(1);
    for (let j = 0; j < 5; j++) b.quad(`side${n}`, side, lo[j], lo[(j + 1) % 5], hi[(j + 1) % 5], hi[j]);
    for (let j = 1; j < 4; j++) b.tri(`top${n}`, stone, hi[0], hi[j], hi[j + 1], (hash(n, 3, 17) - 0.5) * 0.12 + (far < 0.3 ? -0.05 : 0));
  });
  // THE CRACKS: they run out along the joints, dark, a lit lip on their lower side, thinner as they go
  if (!ground) for (const [n, c] of CRACKS[kind].entries()) c.slice(1).forEach(([x1, y1], j) => {
    const [x0, y0] = c[j], k = clamp((s * 14 - j * 0.6)), xe = x0 + (x1 - x0) * k, ye = y0 + (y1 - y0) * k, w = 0.035 - 0.009 * j;
    if (k <= 0) return;
    const ax = Math.abs(x1 - x0) > Math.abs(y1 - y0), dx = ax ? 0 : w, dy = ax ? w : 0;
    quad(`crk${n}`, P(x0 - dx, y0 - dy, 0.1), P(xe - dx, ye - dy, 0.1), P(xe + dx, ye + dy, 0.1), P(x0 + dx, y0 + dy, 0.1), 0);
    quad(`lip${n}`, P(x0 + dx, y0 + dy, 0.12), P(xe + dx, ye + dy, 0.12), P(xe + dx * 1.7, ye + dy * 1.7, 0.12), P(x0 + dx * 1.7, y0 + dy * 1.7, 0.12), 4);
  });
  // THE DUST: a low skirt of torn heaps, none like the next, bare floor between them; the grit thrown before it
  const k = clamp(s / 0.34), go = 1 - (1 - k) ** 2;
  if (s > 0 && k < 1) for (let n = 0; n < 11; n++) {
    if (hash(n, kind, 21) < k * 1.15 - 0.3) continue;
    const a = (n / 11) * Math.PI * 2 + 0.5 * hash(n, 1, 21), r = 0.5 + (0.75 + 0.4 * hash(n, 2, 21)) * go, w = (0.2 + 0.2 * hash(n, 3, 21)) * (1 - 0.4 * k), h = (4 + 7 * hash(n, 4, 21)) * (1 - 0.7 * k), c = Math.cos(a), d = Math.sin(a), t = Math.round(5 - 2 * k), at = (o: number, q: number, z: number): V3 => P(c * (r + o) - d * q, d * (r + o) + c * q, z);
    b.tri(`du${n}`, flat, at(0, -w, 0.3), at(0.05, w * 0.2, 0.3), at(-0.02, -w * 0.4, h), 0, -1, uv(t)); b.tri(`du${n}`, flat, at(0.03, -w * 0.5, 0.3), at(0, w, 0.3), at(-0.03, w * 0.45, h * 0.7), 0, -1, uv(t - 1)); b.tri(`du${n}`, flat, at(0, -w, 0.3), at(0, w, 0.3), at(0.24 + 0.1 * k, w * (hash(n, 5, 21) - 0.5), 0.3), 0, -1, uv(t - 1));
  }
  if (s > 0 && s < 0.45) for (let n = 0; n < 14; n++) {
    const a = hash(n, 1, 23) * Math.PI * 2, r = (0.3 + 1.2 * hash(n, 2, 23)) * clamp(s / 0.36) + 0.3, h = (14 + 22 * hash(n, 3, 23)) * 4 * clamp(s / 0.4) * (1 - clamp(s / 0.4)) + 0.8, z = 0.9 + 1.3 * hash(n, 4, 23), c = P(Math.cos(a) * r, Math.sin(a) * r, h);
    b.block(`gr${n}`, stone, c, [z, 0, 0], [0, z * 0.8, 0], [0, 0, z * 0.6]);
  }
  const dr = paint7(b, stage('front', SLAM.ax, SLAM.ay, SLAM), [], SLAM.w, SLAM.h, null), d = dr.px.d;
  // (no line round it: it is floor)
  for (let q = 0; q < dr.stuff.length; q++) if (dr.stuff[q] < 0) d[q * 4 + 3] = 0;
  return dr.px;
}
