// THE CASTLE'S ROOFS (floor 19): black slate on the head of every wall, a gilded ridge along it. Each rises from its eaves toward the middle of what it lies on, as steep on every side: so a wall
// has a long gable, a broad block between two rooms a hipped roof, and no head of a wall looks like a floor one could walk on. The low sun comes over them from the upper left.
import * as A from './solid/world';
import { h2, noise } from './solid/shapes';
import { ASHLAR, GOLD, SLATE } from './keep_things';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
const STEEP = 0.58, MOST = 1.3;
let W = 0, H = 0, high = new Float32Array(0);
/** Round each tile the tiles where its roof ends: where, and on which side (0 left, 1 right, 2 behind, 3 before). */
let ends: (Int16Array | null)[] = [];
/** `how(i, j)`: how high the wall's eaves are there; 0: no wall; below 0: a wall with a head of its own (a roof leans against it). */
export function layRoofs(w: number, h: number, how: (i: number, j: number) => number): void {
  W = w; H = h; high = new Float32Array(w * h); ends = new Array(w * h).fill(null);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) high[j * w + i] = how(i, j);
}
export const isRoof = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < W && j < H && high[j * W + i] > 0;
function endsOf(i: number, j: number): Int16Array {
  const c = j * W + i, was = ends[c]; if (was) return was;
  const out: number[] = [], h0 = high[c];
  for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const x = i + a, y = j + b, h = x < 0 || y < 0 || x >= W || y >= H ? 0 : high[y * W + x]; if (h === 0 || (h > 0 && h < h0 - 0.05)) out.push(x, y); }
  return (ends[c] = Int16Array.from(out));
}
const D = [9, 9, 9, 9];
/** How far it is to the eaves, on each of the four sides (a tile askew counts for the side it is farther off on). */
function far(i: number, j: number, x: number, y: number): number {
  const E = endsOf(i, j); D[0] = D[1] = D[2] = D[3] = 9;
  for (let k = 0; k < E.length; k += 2) { const ax = mx(E[k] - x, x - E[k] - 1, 0), ay = mx(E[k + 1] - y, y - E[k + 1] - 1, 0), s = ax >= ay ? (E[k] < x ? 0 : 1) : E[k + 1] < y ? 2 : 3, d = mx(ax, ay); if (d < D[s]) D[s] = d; }
  return mn(D[0], D[1], D[2], D[3]);
}
const ridge = (d: number): boolean => (ab(D[0] - D[1]) < 0.13 && mn(D[0], D[1]) < d + 0.02) || (ab(D[2] - D[3]) < 0.13 && mn(D[2], D[3]) < d + 0.02);
/** How high the roof is over its eaves. */
export function roofOver(i: number, j: number, x: number, y: number): number { const d = far(i, j, x, y); return mn(d, MOST) * STEEP + (d > 0.3 && ridge(d) ? 0.05 : 0); }
/** Its slates, course over course, and the gilt along the ridge. */
export function slates(x: number, y: number): void {
  const d = far(Math.floor(x), Math.floor(y), x, y);
  S.gloss = 0;
  if (d > 0.3 && ridge(d)) { S.m = GOLD; S.v = ab(D[0] - D[1]) < 0.13 && mn(D[0], D[1]) < d + 0.02 ? (D[0] < D[1] ? 1.5 : 0.1) : D[2] < D[3] ? 1.3 : 0.2; return; }
  const s = D[0] <= d + 1e-6 ? 0 : D[1] <= d + 1e-6 ? 1 : D[2] <= d + 1e-6 ? 2 : 3, along = s < 2 ? y : x, c = 0.17, n = Math.floor(d / c), f = d / c - n, q = along / 0.23 + 0.5 * (n & 1) + h2(n, s, 301) * 0.2, k = Math.floor(q), g = q - k, t = h2(k, n + s * 31, 302);
  // (the two far slopes have the evening on them; the two one sees are black)
  S.m = s === 0 || s === 2 ? ASHLAR : SLATE;
  S.v = [0.55, -1.25, -0.25, -0.8][s] + (t < 0.12 ? -0.8 : t > 0.9 ? 0.8 : (t - 0.5) * 0.35) + (noise(x * 0.5, y * 0.5, 303) - 0.5) * 0.7 + (f < 0.16 ? -0.9 : 0) + (g < 0.09 ? -0.55 : 0);
}
