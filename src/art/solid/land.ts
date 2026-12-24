// LAND CUT IN BENCHES (world.ts `Skin.land`), for places out of doors: what is not floor stands above it in cliffs or falls below it, all of
// it flat treads and upright faces. A place says for each half tile how high it is, in one of a few levels; this file makes of that a shape
// one can ask how far away it is. Knows no place.
//   THE FLOOR IS IN SIGHT: `behind` says how far up the screen from a spot the nearest floor lies; what stands higher than `most` of it would
//     hide somebody. Land, and what stands on it, keeps under it.
import { isFloor } from './world';
import * as A from './world';
import { h2 } from './shapes';
import { hew } from './hewn';
import type { Hewn } from './hewn';

const mx = Math.max, mn = Math.min;
/** Dots of the grids to a tile: the levels are told by halves, the distances kept by quarters. */
const Q = 4, CELL = 2;
let zs: number[] = [], sd: Float32Array[] = [], bf: Float32Array, w4 = 0, h4 = 0;
let lev: Int8Array, w2 = 0, h2n = 0;

/** How many tiles from a spot the floor begins, going down the screen (`way` 1: whose backdrop is it?) or up it (-1: whom would it hide?). */
export function sight(x: number, y: number, way: 1 | -1, most = 18): number {
  for (let k = 0.25; k < most; k += 0.5) for (const [a, b] of [[0, 0], [0.45, -0.45], [-0.45, 0.45]]) if (isFloor(Math.floor(x + way * k + a), Math.floor(y + way * k + b))) return k;
  return most;
}
export const highest = (behind: number): number => mx(0, behind - 0.35) / (2 * A.K / 2);
/** How far a spot is from the nearest floor (tiles; to `most`). */
let fd: Float32Array;
export const fromFloor = (x: number, y: number): number => { const i = Math.floor(x * Q), j = Math.floor(y * Q); return i < 0 || j < 0 || i >= w4 || j >= h4 ? 99 : fd[j * w4 + i]; };

/** Distances to the nearest cell where `f` holds, on the grid of quarters, exact (two sweeps of parabolas). */
function edt(f: Uint8Array): Float32Array {
  const n = mx(w4, h4), o = new Float32Array(w4 * h4), g = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), d = new Float64Array(n);
  const line = (m: number): void => {
    let k = 0; v[0] = 0; z[0] = -1e12; z[1] = 1e12;
    for (let q = 1; q < m; q++) {
      let s = 0;
      for (;;) { s = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); if (s > z[k] || k === 0) break; k--; }
      if (s <= z[k]) s = z[k] + 1e-9;
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e12;
    }
    k = 0;
    for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + g[v[k]]; }
  };
  for (let i = 0; i < w4; i++) { for (let j = 0; j < h4; j++) g[j] = f[j * w4 + i] ? 0 : 1e7; line(h4); for (let j = 0; j < h4; j++) o[j * w4 + i] = d[j]; }
  for (let j = 0; j < h4; j++) { for (let i = 0; i < w4; i++) g[i] = o[j * w4 + i]; line(w4); for (let i = 0; i < w4; i++) o[j * w4 + i] = Math.sqrt(d[i]) / Q; }
  return o;
}
/** Distances smoothed over some half a tile: a stair of small steps becomes one slanting face, a straight edge stays as it is. */
function smooth(a: Float32Array, r: number): Float32Array {
  const o = new Float32Array(a.length), t = new Float32Array(a.length), n = 2 * r + 1;
  for (let j = 0; j < h4; j++) for (let i = 0; i < w4; i++) { let q = 0; for (let k = -r; k <= r; k++) q += a[j * w4 + mx(0, mn(w4 - 1, i + k))]; t[j * w4 + i] = q / n; }
  for (let j = 0; j < h4; j++) for (let i = 0; i < w4; i++) { let q = 0; for (let k = -r; k <= r; k++) q += t[mx(0, mn(h4 - 1, j + k)) * w4 + i]; o[j * w4 + i] = q / n; }
  return o;
}
const signed = (f: Uint8Array): Float32Array => { const g = f.map((v) => 1 - v), p = edt(f), q = edt(g); for (let c = 0; c < p.length; c++) p[c] = p[c] > 0 ? p[c] - 0.125 : 0.125 - q[c]; return p; };
/** Whether a quarter's middle is on the floor (its slanting corners too). */
const onFloor = (i: number, j: number, x = (i + 0.5) / Q, y = (j + 0.5) / Q): boolean => {
  const a = Math.floor(x), b = Math.floor(y);
  if (isFloor(a, b)) return true;
  const c = A.cutAt(a, b), u = x - a, v = y - b;
  return !!c && (c === 1 || c === 5 ? u + v < 1 : c === 2 || c === 6 ? u + v > 1 : c === 4 || c === 8 ? v < u : u < v);
};
/** A place whose benches are hewn in blocks (hewn.ts) says so after `shape`; every other is as `shape` left it. */
let hewn: Hewn | null = null;
export function cutInBlocks(most: (x: number, y: number) => number, keep: (x: number, y: number) => boolean, bright: (x: number, y: number) => boolean = () => true, loose = 1): Hewn {
  hewn = hew(lev, w2, most, (x, y) => onFloor(Math.floor(x * Q), Math.floor(y * Q), x, y), keep, bright, loose);
  return hewn;
}
/** First: the floor is known (after world.begin). */
export function measure(): void {
  hewn = null;
  w4 = A.W * Q; h4 = A.H * Q;
  const f = new Uint8Array(w4 * h4);
  for (let j = 0; j < h4; j++) for (let i = 0; i < w4; i++) f[j * w4 + i] = onFloor(i, j) ? 1 : 0;
  fd = edt(f);
  bf = smooth(smooth(signed(f), 2), 2);
}
/** How far outside the floor's own smoothed line a spot is (below 0: on it), for a place that makes a land of its own (slate.ts). */
export function floorLine(x: number, y: number): number {
  const u = x * Q - 0.5, v = y * Q - 0.5, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i >= w4 - 1 || j >= h4 - 1) return 9;
  const a = u - i, b = v - j, c = j * w4 + i;
  return (bf[c] * (1 - a) + bf[c + 1] * a) * (1 - b) + (bf[c + w4] * (1 - a) + bf[c + w4 + 1] * a) * b;
}
/** Then the land: its levels, low to high, and which of them a spot is on (-1: nothing there); `most`: the highest it may be there. Lone cells take their neighbours' level. */
export function shape(levels: number[], at: (x: number, y: number) => number, most: (x: number, y: number) => number = () => 99): void {
  const cap = (i: number, j: number): number => most((i + 0.5) / CELL, (j + 0.5) / CELL);
  zs = levels; w2 = A.W * CELL; h2n = A.H * CELL;
  let a = new Int8Array(w2 * h2n);
  for (let j = 0; j < h2n; j++) for (let i = 0; i < w2; i++) a[j * w2 + i] = i < 3 || j < 3 || i > w2 - 4 || j > h2n - 4 ? -1 : at((i + 0.5) / CELL, (j + 0.5) / CELL);
  // (small lone pieces go: each cell the middle one of the five by five round it)
  {
    const b = a.slice(), T: number[] = [];
    for (let j = 2; j < h2n - 2; j++) for (let i = 2; i < w2 - 2; i++) { T.length = 0; for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) if (fromFloor((i + p + 0.5) / CELL, (j + q + 0.5) / CELL) > 0) T.push(a[(j + q) * w2 + i + p]); if (T.length) { T.sort((p, q) => p - q); b[j * w2 + i] = mn(cap(i, j), T[T.length >> 1]); } }
    a = b;
  }
  for (let n = 0; n < 2; n++) {
    const b = a.slice();
    for (let j = 1; j < h2n - 1; j++) for (let i = 1; i < w2 - 1; i++) {
      const c = j * w2 + i, L = [a[c - 1], a[c + 1], a[c - w2], a[c + w2]], same = L.filter((q) => q === a[c]).length;
      if (same < 2) { const m = L.sort((p, q) => p - q); b[c] = mn(a[c] < m[1] ? 99 : a[c], m[1]) === m[1] ? m[1] : m[1]; }
    }
    a = b;
  }
  // (no lone pillars, no lone pits: a piece of a lift smaller than four tiles goes down to what is round it)
  for (let k = levels.length - 1; k > 0; k--) {
    const seen = new Uint8Array(w2 * h2n);
    for (let c = 0; c < a.length; c++) {
      if (seen[c] || a[c] < k) continue;
      const own = [c]; seen[c] = 1;
      let edge = false;
      for (let q = 0; q < own.length; q++) for (const e of [1, -1, w2, -w2]) { const n = own[q] + e; if (!seen[n] && a[n] >= k) { seen[n] = 1; own.push(n); } if (zs[k] > 0 && zs[k] < 0.6) edge = true; }
      if (own.length < 16 && !edge) for (const q of own) if (a[q] === k) a[q] = k - 1; else a[q] = mn(a[q], k - 1) as number;
    }
  }
  lev = a;
  // (each lift goes on under the floor as it is at its edge, and is cut off by the floor's own smoothed line: `near`)
  const ext = new Int8Array(w4 * h4);
  for (let j = 0; j < h4; j++) for (let i = 0; i < w4; i++) ext[j * w4 + i] = fd[j * w4 + i] > 0 ? lev[Math.floor(j / 2) * w2 + Math.floor(i / 2)] : -2;
  for (let n = 0; n < 6; n++) { const b = ext.slice(); for (let j = 1; j < h4 - 1; j++) for (let i = 1; i < w4 - 1; i++) { const c = j * w4 + i; if (ext[c] === -2) b[c] = mx(ext[c - 1], ext[c + 1], ext[c - w4], ext[c + w4]); } ext.set(b); }
  sd = zs.map((_, k) => { const f = new Uint8Array(w4 * h4); for (let c = 0; c < f.length; c++) f[c] = ext[c] >= k ? 1 : 0; return smooth(smooth(signed(f), 2), 1); });
}
/** Which level a spot is on, and how high that is (-99: none). */
export const levelAt = (x: number, y: number): number => {
  if (hewn) return fromFloor(x, y) === 0 ? -1 : hewn.level(x, y);
  const i = Math.floor(x * CELL), j = Math.floor(y * CELL); return i < 0 || j < 0 || i >= w2 || j >= h2n || fromFloor(x, y) === 0 ? -1 : lev[j * w2 + i]; };
/** (as `shape` left it, hewn or not: for what must not move) */
export const plainHeight = (x: number, y: number): number => { const i = Math.floor(x * CELL), j = Math.floor(y * CELL); return i < 0 || j < 0 || i >= w2 || j >= h2n || fromFloor(x, y) === 0 || lev[j * w2 + i] < 0 ? -99 : zs[lev[j * w2 + i]]; };
export const heightAt = (x: number, y: number): number => {
  if (hewn) return fromFloor(x, y) === 0 ? -99 : hewn.height(x, y);
  const l = levelAt(x, y); return l < 0 ? -99 : zs[l]; };
/** How far the foot of a cliff is (only where the benches are hewn). */
export const footAway = (x: number, y: number): number => (hewn ? hewn.foot(x, y) : 9);
/** How far inside its own level's edge a spot lies. */
export function rim(x: number, y: number, k: number): number {
  if (hewn) return hewn.rim(x, y);
  const u = x * Q - 0.5, v = y * Q - 0.5, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i >= w4 - 1 || j >= h4 - 1) return 9;
  const a = u - i, b = v - j, c = j * w4 + i, S = sd[k];
  return (S[c] * (1 - a) + S[c + 1] * a) * (1 - b) + (S[c + w4] * (1 - a) + S[c + w4 + 1] * a) * b;
}
/** How far a point is from the land. */
export function near(x: number, y: number, z: number): number {
  if (hewn) return hewn.near(x, y, z);
  const u = x * Q - 0.5, v = y * Q - 0.5, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i >= w4 - 1 || j >= h4 - 1) return 0.9;
  const a = u - i, b = v - j, c = j * w4 + i, p = (1 - a) * (1 - b), q = a * (1 - b), r = (1 - a) * b, s = a * b;
  const floor = bf[c] * p + bf[c + 1] * q + bf[c + w4] * r + bf[c + w4 + 1] * s;
  let d = mx(floor - APRON, z); // (the floor goes on a little past its tiles, to that line)
  for (let k = 0; k < zs.length; k++) {
    if (z - zs[k] > d) continue;
    const S = sd[k], e = S[c] * p + S[c + 1] * q + S[c + w4] * r + S[c + w4 + 1] * s, t = mx(e, z - zs[k], zs[k] > 0 ? APRON - 0.04 - floor : -9);
    if (t < d) d = t;
  }
  return mx(d, A.FOOT - z);
}
const APRON = 0.16;
export const landAt = (i: number, j: number): boolean => { for (const [a, b] of [[0.2, 0.2], [0.7, 0.2], [0.2, 0.7], [0.7, 0.7]]) if (levelAt(i + a, j + b) >= 0) return true; return false; };
/** Spots strewn over the land, none nearer to another than `gap`. */
export function strew(gap: number, seed: number, f: (x: number, y: number, z: number, r: number) => void): void {
  const g = gap;
  for (let j = 1; j < A.H / g - 1; j++) for (let i = 1; i < A.W / g - 1; i++) {
    const x = (i + 0.2 + 0.6 * h2(i, j, seed)) * g, y = (j + 0.2 + 0.6 * h2(i, j, seed + 1)) * g, z = heightAt(x, y);
    if (z > -90) f(x, y, z, h2(i, j, seed + 2));
  }
}
