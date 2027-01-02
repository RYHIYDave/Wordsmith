// THE UNFINISHED CUT AS A WORKING QUARRY (floor 6, godot/scripts/quarry_anew.gd): one stands IN the cut. The map, the things on it and he in his wall
// are quarry_anew.ts's; this file says how the stone stands round them. Baked by tools/godot_solid.ts (place `quarry`); where men work in it: tools/quarry_plan.ts.
//   THE LAND: up the screen from a floor the rock rises in great sawn steps, each man high to twice man high; down the screen the cut goes on: one dry step, then steps
//     under still green water, clear at the edge, lost in the dark farther out. All of it right angles, on a lattice of LAT tiles: no stair of small corners.
//   THE RAW ROCK stands over the sawn steps and between them (`rawNear`): the mountain that is being cut, in broken blocks as the golems are made of, moss and firs on it. Its
//     rough skin ends where the saw began. One side of the water is of it too.
//   THE FLOOR goes on to that lattice, so that a wall's foot is one straight line (where the map's own floor ends sooner, those tiles are floor too: `laid`).
//   THE STONE is the old one's own (LIME, HARD: the golems and he are cut from it); the floor is the same stone sawn (SAWN), a tone calmer.
//   THE LIGHT: hard high sun from the left, short sharp shadows; the water throws a few bright lines on the step over it.
import * as A from './solid/world';
import * as G from './solid/land';
import { capsule, h2, noise } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Layout, Obj, RGB, Skin } from './solid/world';
import type { Laid, Mover, Thing } from './king_tomb';
import * as Q from './quarry_anew';
import { area, turn } from './yard_anew';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
const { LIME, HARD, WARM, GRASS, WOOD, IRON, ROPE } = Q;
/** What this look adds to the quarry's stuffs. */
export const SAWN = Q.RAMPS.length, WATER = SAWN + 1, SHOAL = SAWN + 2, SUNK = SAWN + 3, CHALK = SAWN + 4;
const lerp = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((q) => Math.round(a[q] + (b[q] - a[q]) * t)) as RGB;
export const MORE: RGB[][] = [
  /* sawn  */ [[32, 38, 70], [42, 54, 88], [59, 75, 109], [80, 96, 128], [122, 114, 130], [190, 160, 124], [208, 181, 140], [221, 196, 154], [235, 212, 168]],
  /* water */ [[8, 24, 38], [11, 34, 46], [14, 46, 54], [20, 62, 64], [30, 84, 78], [54, 116, 98], [98, 154, 126], [160, 200, 164], [226, 240, 214]],
  /* shoal */ Q.RAMPS[LIME].map((c, i) => lerp(c, [36 + i * 4, 100 + i * 8, 80 + i * 6], 0.7)),
  /* sunk  */ Q.RAMPS[LIME].map((c, i) => lerp(c, [16 + i * 3, 64 + i * 6, 62 + i * 5], 0.88)),
  /* chalk: the stone's own dust */ [[32, 38, 70], [42, 54, 88], [62, 78, 112], [92, 106, 136], [140, 136, 150], [206, 190, 166], [226, 211, 186], [240, 228, 206], [250, 242, 226]],
];
/** The light's way over the floor for each unit it falls. */
export const SUN: [number, number] = [0.84, -0.5];

// --- the land ---
const LAT = 4, E = 4;
/** How high the steps stand: over the floor, and down from it; where the water stands. */
export const RISE = [1.75, 4.05, 6.55], FALLS = [-0.85, -2.1, -3.25, -4.7, -6.4], SEA = -1.62;
type Band = { hi: number; m: Uint8Array; d: Float32Array };
/** Where the rock is as it grew: 0 sawn, 1 raw behind the first step, 2 raw from the floor up, 3 (at the water) raw down into it; how far inside such a piece a spot is. */
let raw: Uint8Array = new Uint8Array(0), rawIn: Float32Array = new Float32Array(0), rawTop: Float32Array = new Float32Array(0), off: Float32Array = new Float32Array(0), rawCap: Float32Array = new Float32Array(0);
let bands: Band[] = [], top: Int8Array, gw = 0, gh = 0, wet: Uint8Array, foot: Float32Array, boss: number[] = [0, 0], perch: number[] = [0, 0];
type Rect = { x0: number; y0: number; x1: number; y1: number; r: number };
/** The rectangle of a field cut up at right angles that a spot is in: none longer than `most`, none shorter than `least`. */
export function piece(x: number, y: number, fw: number, fh: number, most: number, least: number, seed: number): Rect {
  const row = Math.floor(y / fh), sh = Math.floor(h2(row, 5, seed) * fw * 2) / 2, i = Math.floor((x + sh) / fw);
  let x0 = i * fw - sh, y0 = row * fh, x1 = x0 + fw, y1 = y0 + fh;
  for (let n = 0; n < 6; n++) {
    const w = x1 - x0, h = y1 - y0, a = Math.round(x0 * 4), b = Math.round(y0 * 4), l = mx(w, h);
    if (l <= most && (l < least * 2 || h2(a, b, seed + 1 + n) < 0.6)) break;
    const c = mx(least, mn(l - least, Math.round((0.3 + 0.4 * h2(a, b, seed + 11 + n)) * l * 4) / 4));
    if (w >= h) (x < x0 + c ? (x1 = x0 + c) : (x0 += c)); else if (y < y0 + c) y1 = y0 + c; else y0 += c;
  }
  return { x0, y0, x1, y1, r: h2(Math.round(x0 * 4), Math.round(y0 * 4), seed + 31) };
}
const inHall = (x: number, y: number): boolean => Math.hypot((x - boss[0]) * 0.94, y - boss[1]) < 19 || Math.hypot(x - perch[0], y - perch[1]) < 15;
/** HIS HALL keeps the map's own round shape, its rough wall at its foot all round; everywhere else the floor goes on to the lattice. */
export const HALL = 15.5;
const hallOwn = (x: number, y: number): boolean => Math.hypot(x - boss[0], y - boss[1] + 0.8) < HALL;
/** The floor gone on to the lattice; the pools cut into it (`P`: x0, y0, x1, y1, on the lattice). */
function laid(L: Layout, P: number[][]): void {
  const T = L.tiles.slice();
  for (let j = 0; j < L.h; j += LAT) for (let i = 0; i < L.w; i += LAT) {
    let any = false;
    for (let b = 0; b < LAT; b++) for (let a = 0; a < LAT; a++) if (i + a < L.w && j + b < L.h && T[(j + b) * L.w + i + a] === 1) any = true;
    if (P.some((q) => i >= q[0] && i < q[2] && j >= q[1] && j < q[3])) any = false;
    for (let b = 0; b < LAT; b++) for (let a = 0; a < LAT; a++) if (i + a < L.w && j + b < L.h) { const c = (j + b) * L.w + i + a; L.tiles[c] = any && (T[c] === 1 || !hallOwn(i + a + 0.5, j + b + 0.5)) ? 1 : 0; L.cut[c] = 0; }
  }
}
/** Distance (by the longer side) to the nearest cell that is `on`, in cells, to 80. */
function far(m: Uint8Array, on: number): Float32Array {
  const o = new Float32Array(m.length), W = gw, H = gh;
  for (let c = 0; c < m.length; c++) o[c] = m[c] === on ? 0 : 80;
  for (let j = 1; j < H; j++) for (let c = j * W + 1; c < j * W + W - 1; c++) if (o[c]) o[c] = mn(o[c], 1 + mn(o[c - 1], o[c - W], o[c - W - 1], o[c - W + 1]));
  for (let j = H - 2; j >= 0; j--) for (let c = j * W + W - 2; c > j * W; c--) if (o[c]) o[c] = mn(o[c], 1 + mn(o[c + 1], o[c + W], o[c + W - 1], o[c + W + 1]));
  return o;
}
/** WHAT A PIECE OF THE LATTICE IS: 1 floor, 2 rock that stands up (the floor lies down the screen from it and nobody is hidden), 3 the cut going on down into the water, 0 never seen. */
export function kindOf(i: number, j: number, pools: number[][]): number {
  for (let b = 0; b < LAT; b++) for (let a = 0; a < LAT; a++) if (A.isFloor(i + a, j + b)) return 1;
  if (pools.some((q) => i >= q[0] && i < q[2] && j >= q[1] && j < q[3])) return 3;
  const x = i + LAT / 2, y = j + LAT / 2, kf = G.sight(x, y, 1, 20), kb = G.sight(x, y, -1, 24);
  return kf < 15 && (kf < 3 ? kb > 13 : kf < kb * 0.3) ? 2 : kb < 24 || G.fromFloor(x, y) < 15 ? 3 : 0;
}
/** Every quarter of a tile told how high it stands, then for each height how far off its edge is. */
function hew(sawnAt: number[][], brokenAt: number[][], clean: number[][], pools: number[][]): void {
  const within = (b: number[][], x: number, y: number): boolean => b.some((q) => x > q[0] && y > q[1] && x < q[2] && y < q[3]);
  gw = A.W * E; gh = A.H * E;
  const N = gw * gh, kind = new Uint8Array(N), cap = new Float32Array(N).fill(99); // (0 nothing, 1 floor, 2 up, 3 down)
  for (let j = 0; j < A.H; j += LAT) for (let i = 0; i < A.W; i += LAT) {
    const k = kindOf(i, j, pools);
    for (let b = 0; b < LAT * E; b++) for (let a = 0; a < LAT * E; a++) { const p = i * E + a, q = j * E + b; if (p < gw && q < gh) kind[q * gw + p] = k !== 1 ? k : A.isFloor(Math.floor(p / E), Math.floor(q / E)) ? 1 : 2; }
  }
  for (let j = 2; j < gh - 2; j += 4) for (let i = 2; i < gw - 2; i += 4) if (kind[j * gw + i] === 2) {
    const c = G.highest(G.sight((i + 0.5) / E, (j + 0.5) / E, -1, 16));
    for (let b = -2; b < 2; b++) for (let a = -2; a < 2; a++) cap[(j + b) * gw + i + a] = c;
  }
  const up = kind.map((k) => (k === 2 ? 1 : 0)), floor = kind.map((k) => (k === 1 ? 1 : 0)), fromUp = far(up, 0), fromFloor = far(floor, 1);
  const z = new Float32Array(N).fill(-99);
  raw = new Uint8Array(N); rawCap = cap; off = fromFloor.map((v) => (v - 0.5) / E);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const c = j * gw + i, x = (i + 0.5) / E, y = (j + 0.5) / E;
    if (kind[c] === 1) { z[c] = 0; continue; }
    if (kind[c] === 2) {
      const D = fromUp[c] / E, R = piece(x, y, 12, 12, 9, 5, 301), T = piece(x, y, 12, 12, 8, 4, 331), P = piece(x, y, 6, 6, 3, 1.5, 351);
      const a = 2 + Math.floor(R.r * 5) / 4, b = a + 2.25 + Math.floor(T.r * 5) / 4;
      // (sawn where men have worked: some pieces of the wall; over the first step and to either side of it the rock stands as it grew)
      const W = piece(x, y, 14, 14, 10, 6, 371), cut = !inHall(x, y) && (within(sawnAt, x, y) || W.r < 0.5);
      if (hallOwn(x, y) && cap[c] < 1.6) cap[c] = 1.2 + 0.4 * noise(x * 0.5, y * 0.5, 385);
      if (!cut && (cap[c] > 1.6 || hallOwn(x, y))) { raw[c] = 2; z[c] = 0; continue; }
      let k = D > b ? 2 : D > a ? 1 : 0;
      if ((k || D > a - 0.75) && T.r < 0.72 && cap[c] > RISE[0] + 1.4) { raw[c] = 1; z[c] = RISE[0]; continue; }
      while (k > 0 && RISE[k] > cap[c]) k--;
      let h = RISE[k];
      // (here and there a piece of a step is taken out already, half as deep as the step)
      const rim = k === 0 ? D : k === 1 ? D - a : D - b;
      if (rim < 1.8 && P.r < 0.2) h -= k ? 1.15 : 0.85;
      z[c] = mn(h, mx(0.45, cap[c]));
      continue;
    }
    if (kind[c] === 3) {
      const D = fromFloor[c] / E, R = piece(x, y, 12, 12, 9, 5, 311), a = 1.25 + Math.floor(R.r * 3) / 4, w = 1 + Math.floor(h2(Math.round(R.x0), Math.round(R.y0), 312) * 4) / 4;
      if (!within(clean, x, y) && (within(brokenAt, x, y) || h2(Math.round(R.x0), Math.round(R.y0), 313) < 0.3)) { raw[c] = 3; z[c] = FALLS[4]; continue; }
      // (each piece was cut as deep as somebody needed: no two steps lie alike, some stand out into the next, and farther out they are lost)
      const P = piece(x, y, 6, 6, 3.25, 1.25, 361), D1 = D - (P.r - 0.5) * 1.5, off = -Math.floor(h2(Math.round(P.x0 * 4), Math.round(P.y0 * 4), 362) * 4) * 0.2;
      z[c] = D1 <= a ? FALLS[0] + (D > 0.8 ? off * 0.5 : 0) : D1 <= a + w ? FALLS[1] + off * 0.6 : D1 <= a + w + 1.5 ? FALLS[2] + off : D1 <= a + w + 3.5 ? FALLS[3] + off : FALLS[4];
    }
  }
  const hs = [...new Set(z)].filter((h) => h > -90).sort((a, b) => a - b);
  top = new Int8Array(N).fill(-1);
  bands = hs.map((hi, n) => {
    const m = new Uint8Array(N);
    for (let c = 0; c < N; c++) if (z[c] >= hi - 1e-4) { m[c] = 1; top[c] = n; }
    const p = far(m, 1), q = far(m, 0), d = new Float32Array(N);
    for (let c = 0; c < N; c++) d[c] = (m[c] ? 0.5 - q[c] : p[c] - 0.5) / E;
    return { hi, m, d };
  });
  wet = kind.map((k) => (k === 3 ? 1 : 0));
  // (how far off the foot of what stands up is; how deep in its piece of raw rock a spot lies)
  { const q = far(up, 1); foot = q.map((v) => (v - 0.5) / E); }
  { const m = raw.map((k) => (k ? 1 : 0)), p = far(m, 1), q = far(m, 0); rawIn = new Float32Array(N); for (let c = 0; c < N; c++) rawIn[c] = (m[c] ? q[c] - 0.5 : 0.5 - p[c]) / E; }
  seeds.clear(); single.clear();
  // (how high it can be round a spot: a line over that need not ask after its blocks)
  {
    const H = new Float32Array(N).fill(-9);
    for (let c = 0; c < N; c++) if (raw[c]) H[c] = rawHigh((c % gw + 0.5) / E, (Math.floor(c / gw) + 0.5) / E, raw[c], cap[c], raw[c] === 3 ? off[c] : rawIn[c]) + 0.85;
    rawTop = H;
    for (const w of [1, gw]) { const T = rawTop; rawTop = new Float32Array(N).fill(-9); for (let c = 6 * w; c < N - 6 * w; c++) { let m = -9; for (let k = -6; k <= 6; k++) m = mx(m, T[c + k * w]); rawTop[c] = m; } }
  }
}
const cell = (x: number, y: number): number => { const i = Math.floor(x * E), j = Math.floor(y * E); return i < 1 || j < 1 || i >= gw - 2 || j >= gh - 2 ? -1 : j * gw + i; };
function at(d: Float32Array, x: number, y: number): number {
  const u = x * E - 0.5, v = y * E - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, c = j * gw + i;
  return (d[c] * (1 - a) + d[c + 1] * a) * (1 - b) + (d[c + gw] * (1 - a) + d[c + gw + 1] * a) * b;
}
/** The same to the hair near an edge, so that a sawn corner is a corner. */
function edgeOf(b: Band, x: number, y: number): number {
  const d = at(b.d, x, y);
  if (ab(d) > 0.3) return d;
  const i = Math.floor(x * E), j = Math.floor(y * E), on = b.m[j * gw + i];
  let e = 0.5;
  for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) if (b.m[(j + q) * gw + i + p] !== on) e = mn(e, mx((i + p) / E - x, x - (i + p + 1) / E, (j + q) / E - y, y - (j + q + 1) / E));
  return on ? -e : e;
}
/** THE RAW ROCK: a pile of broken blocks with flat sides, no two alike, each there or not, whole: the room is shared out among points strewn through it (each owns what is nearest
 *  to it), and the rock is what those own that lie in the mountain. `rawBase`: how far a spot is from the mountain's plain shape: steep from its foot up, its slope uneven. */
const GR = [0.86, 0.86, 0.66];
function rawBase(x: number, y: number, z: number): number {
  const c = cell(x, y);
  if (c < 0) return 9;
  const D = at(rawIn, x, y);
  if (D < -1.6) return -D;
  // (what kind of piece it is: told by the nearest cell that is raw)
  let k = raw[c], q = c;
  if (!k) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) for (const n of [2, 4, 6]) { const p = c + a * n + b * n * gw; if (!k && raw[p]) (k = raw[p]), (q = p); }
  if (!k) return mx(0.5, -D);
  return mx((k === 3 ? 0.05 : 0.32) - D, (z - rawHigh(x, y, k, rawCap[q], k === 3 ? at(off, x, y) : D)) * 0.75);
}
/** How high the plain shape stands (`D`: how deep in its piece; of the broken side of the water, how far off the floor: it goes down from there and does not rise again). */
function rawHigh(x: number, y: number, k: number, cap: number, D: number): number {
  const n = noise(x * 0.33, y * 0.33, 381), m = noise(x * 0.9, y * 0.9, 382);
  return k === 3 ? -0.15 - mx(0, D) * (0.42 + 0.55 * n) - m * 0.7 : mn(cap - 0.5, 7.6, (k === 1 ? RISE[0] : 0) + 0.7 + mx(0, D) * (1.1 + 1.1 * n) + (m - 0.4) * 1.5);
}
const seeds = new Map<number, Float64Array>(), single = new Map<number, number[]>();
function seedOf(p: number, q: number, t: number): number[] {
  const key = ((t + 16) * 512 + q) * 512 + p, was = single.get(key);
  if (was) return was;
  const s = t * 977, X = (p + 0.5 + (h2(p, q, s + 1) - 0.5) * 0.8) * GR[0], Y = (q + 0.5 + (h2(p, q, s + 2) - 0.5) * 0.8) * GR[1], Z = (t + 0.5 + (h2(p, q, s + 3) - 0.5) * 0.7) * GR[2], B = rawBase(X, Y, Z), r = h2(p, q, s + 4), o = [X, Y, Z, B < 0.05 && !(B > -0.5 && r < 0.07) ? 1 : 0, r];
  single.set(key, o);
  return o;
}
/** The points round a cell of the room: x, y, z, whether what it owns is there, its number. */
function seedsAt(i: number, j: number, k: number): Float64Array {
  const key = ((k + 16) * 512 + j) * 512 + i, was = seeds.get(key);
  if (was) return was;
  const o = new Float64Array(27 * 5);
  let n = 0;
  for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { o.set(seedOf(i + a, j + b, k + c), n); n += 5; }
  seeds.set(key, o);
  return o;
}
/** (the last block asked after: its number, and how far its neighbour's side is) */
const LUMP = { r: 0, seam: 9 };
function rawNear(x: number, y: number, z: number): number {
  const c = cell(x, y);
  if (c < 0) return 9;
  const D = at(rawIn, x, y);
  if (D < -1.1) return mx(0.5, -D - 0.6);
  if (z > rawTop[c]) return mn(1.4, z - rawTop[c] + 0.1);
  const O = seedsAt(Math.floor(x / GR[0]), Math.floor(y / GR[1]), Math.floor(z / GR[2]));
  let b = 0, bd = 1e9;
  for (let n = 0; n < O.length; n += 5) { const d = (x - O[n]) ** 2 + (y - O[n + 1]) ** 2 + (z - O[n + 2]) ** 2; if (d < bd) (bd = d), (b = n); }
  const on = O[b + 3]; let e = 0.6, seam = 9;
  for (let n = 0; n < O.length; n += 5) if (n !== b) {
    const d = ((x - O[n]) ** 2 + (y - O[n + 1]) ** 2 + (z - O[n + 2]) ** 2 - bd) / (2 * Math.hypot(O[n] - O[b], O[n + 1] - O[b + 1], O[n + 2] - O[b + 2]));
    if (O[n + 3] !== on) { if (d < e) e = d; } else if (d < seam) seam = d;
  }
  LUMP.r = O[b + 4]; LUMP.seam = seam;
  // (its sides are broken, not cut: a rough skin, its edges chipped)
  if (e < 0.25) { const u = noise(x * 2.6 + z * 1.7, y * 2.6 - z * 2.1, 383), w = noise(x * 6.5 - z * 5, y * 6.5 + z * 4.2, 384); return ((on ? -e : e) + (u - 0.5) * 0.15 + (w - 0.5) * 0.06) * 0.8; }
  return on ? -e : e;
}
/** Boxes taken out of the rock: where a block was half got out. */
let cuts: number[][] = [];
export const heightAt = (x: number, y: number): number => { const c = cell(x, y); return c < 0 || top[c] < 0 ? -99 : bands[top[c]].hi; };
/** How far a spot surely is from any edge, from raw rock and from his hole (0: near one, or not known). */
let calm = new Float32Array(0);
function calmed(): void {
  const N = gw * gh, m = new Uint8Array(N);
  for (let c = gw + 1; c < N - gw - 1; c++) if (top[c] < 0 || top[c] !== top[c + 1] || top[c] !== top[c - 1] || top[c] !== top[c + gw] || top[c] !== top[c - gw] || raw[c]) m[c] = 1;
  for (const b of cuts) for (let j = Math.floor(b[1] * E) - 1; j <= b[4] * E + 1; j++) for (let i = Math.floor(b[0] * E) - 1; i <= b[3] * E + 1; i++) m[j * gw + i] = 1;
  for (let j = Math.floor((perch[1] - 5) * E); j < (perch[1] + 5) * E; j++) for (let i = Math.floor((perch[0] - 5) * E); i < (perch[0] + 5) * E; i++) if (j > 0 && i > 0) m[j * gw + i] = 1;
  // (raw rock swells out past its piece: a tile and more is kept from it)
  const d = far(m, 1), r = far(raw.map((k) => (k ? 1 : 0)), 1);
  calm = d.map((v, c) => mx(0, mn((v - 1.5) / E, (r[c] - 1) / E - 1.3, 4)));
}
/** How far inside its own step's edge a spot lies. */
const rimAt = (x: number, y: number): number => { const c = cell(x, y); return c < 0 || top[c] < 0 ? 9 : -edgeOf(bands[top[c]], x, y); };
/** How far off what stands higher than here is. */
const backAt = (x: number, y: number): number => { const c = cell(x, y); return c < 0 || top[c] < 0 || top[c] + 1 >= bands.length ? 9 : at(bands[top[c] + 1].d, x, y); };
const near: F3 = (x, y, z) => {
  const c0 = cell(x, y);
  if (c0 < 0) return 0.9;
  // (out on the level, far from every edge: nothing but what lies under it)
  const q = calm[c0];
  if (q > 0.5) { const h = z - bands[top[c0]].hi; return h < q ? h : q; }
  let d = 9;
  for (let n = bands.length - 1; n >= 0; n--) { const h = z - bands[n].hi; if (h >= d) break; const t = mx(edgeOf(bands[n], x, y), h); if (t < d) d = t; }
  { const e = rawNear(x, y, z); if (e < d) d = e; }
  for (const b of cuts) d = mx(d, -mx(b[0] - x, x - b[3], b[1] - y, y - b[4], b[2] - z, z - b[5]));
  // (the hole he leaves in his wall)
  if (holed && ab(x - perch[0]) < 5 && ab(y - perch[1]) < 5 && z > 0.02 && z < 8.4) d = mx(d, -Q.hole(x, y, z));
  return mx(d, A.FOOT - z);
};
let holed = true;
const landAt = (i: number, j: number): boolean => { const c = cell(i + 0.5, j + 0.5); return c >= 0 && (top[c] >= 0 || raw[c] > 0); };

// --- how it is worked ---
/** The ways a sledge has gone, by tile: pieces of a smooth line. */
let tracks: number[][][] = [];
function trackAt(x: number, y: number): number {
  let d = 9;
  for (const l of tracks[Math.floor(y) * A.W + Math.floor(x)] ?? []) { const ux = l[2] - l[0], uy = l[3] - l[1], t = mn(1, mx(0, ((x - l[0]) * ux + (y - l[1]) * uy) / (ux * ux + uy * uy || 1))); d = mn(d, Math.hypot(x - l[0] - ux * t, y - l[1] - uy * t)); }
  return d;
}
/** WHAT A PLACE SHOWS OF THE WORK on its floor (`Show`): rows of round holes with a crack from one to the next, beds where a block was taken, puddles, blocks with their chips. */
let rows: number[][] = [], beds: number[][] = [], puddles: number[][] = [], chips: number[][] = [];
/** On a row of holes: 2 in a hole, 1 on the crack that runs from one to the next. */
function rowAt(x: number, y: number, z: number): number {
  for (const [x0, y0, x1, y1, z0, n] of rows) {
    if (ab(z - z0) > 0.1) continue;
    const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l, u = (x - x0) * ux + (y - y0) * uy, w = -(x - x0) * uy + (y - y0) * ux;
    if (ab(w) > 0.3 || u < -0.7 || u > l + 1.1) continue;
    const g = l / (n - 1), k = Math.round(u / g);
    if (k >= 0 && k < n && Math.hypot(u - k * g, w) < 0.095) return 2;
    if (ab(w - (noise(u * 3.1, x0, 407) - 0.5) * 0.2 - (noise(u * 9, y0, 408) - 0.5) * 0.07) < 0.032) return 1;
  }
  return 0;
}
function floorSkin(x: number, y: number): void {
  const R = piece(x, y, 9, 7, 4.25, 2, 401), q = h2(Math.round(R.x0 * 4), Math.round(R.y0 * 4), 402);
  let fx = x - R.x0, fy = y - R.y0, gx = R.x1 - x, gy = R.y1 - y, r = R.r;
  // (some lie whole, three and four tiles long; others were cut up smaller)
  if (q > 0.6) { const P = piece(x, y, 4, 3, 2.5, 1, 411); fx = mn(fx, x - P.x0); fy = mn(fy, y - P.y0); gx = mn(gx, P.x1 - x); gy = mn(gy, P.y1 - y); r = P.r; }
  S.m = SAWN;
  // three calm tones, one a slab
  let v = r < 0.2 ? -1 : r < 0.9 ? 0 : 1;
  // (the cut between two slabs: a dark line)
  if (mn(fx, fy) < 0.064) v = -2;
  // A BED WHERE A BLOCK WAS TAKEN, a hand deep: the side toward the sun throws its shade in, the other is lit; the marks of the picks on its ground
  for (const [x0, y0, x1, y1] of beds) if (x > x0 && x < x1 && y > y0 && y < y1) {
    const a = x - x0, b = y - y0, c = y1 - y;
    v = a < 0.12 ? -5 : a < 0.24 + 0.05 * noise(y * 5, 1, 409) ? -4 : b < 0.13 ? -2 : -1;
    if (v === -1) { const k = Math.floor(b / 0.3); if (ab(b - (k + 0.5) * 0.3) < 0.035 && noise(a * 2.2, k * 5, 410) > 0.55) v = -2; else if (c < 0.09 || x1 - x < 0.07) v = 1; }
  }
  const t = trackAt(x, y), chalky = noise(x * 1.3, y * 1.3, 412);
  // WHITE DUST: trodden in wherever a block is worked, in one patch with a frayed edge
  for (const [X, Y, a, b] of chips) { const d = Math.hypot(mx(0, ab(x - X) - a), mx(0, ab(y - Y) - b)); if (d < 0.18 + 0.75 * chalky * noise(x * 0.8 + 3, y * 0.8, 413) * 1.7) { S.m = CHALK; v = v < -1.5 ? -1 : d < 0.12 ? -1 : 0; } }
  // THE SLEDGES' TRACK, pressed white; a groove on either side of it
  if (t < 0.62) { if (ab(t - 0.52) < 0.055) { S.m = SAWN; v = -2; } else if (t < 0.4 + 0.08 * chalky && noise(x * 0.9, y * 0.9, 415) > 0.24) { S.m = CHALK; v = -1; } }
  // and in the corners, swept there by the wind: banks of it against a wall's foot, one body with an edge
  const c = cell(x, y), D = c < 0 ? 9 : at(foot, x, y), bank = 0.15 + 1.2 * mx(0, noise(x * 0.42, y * 0.42, 405) - 0.3);
  if (D < bank) { S.m = CHALK; v = D < bank - 0.1 ? -1 : 0; if (noise(x * 6.3, y * 5.1, 406) > 0.84) v -= 1.4; }
  const w = rowAt(x, y, 0);
  if (w) { S.m = SAWN; v = w === 2 ? -6 : -4; }
  for (const [X, Y, a, b] of puddles) { const d = Math.hypot((x - X) / a, (y - Y) / b) + (noise(x * 1.7, y * 1.7, 414) - 0.5) * 0.7; if (d < 1) { S.water = d > 0.93 ? 0.95 : 0.5; return; } if (d < 1.12) v = mn(v, -2); }
  // (in the sun: exactly these tones, so that no two of them ever mix)
  S.v = v * 0.7;
  S.lit = 7 + v;
}
/** The raw rock's own skin: each block a tone of its own, dark in the cracks between two; moss on what lies flat and out of the way, a rust of it down some sides; the dust it
 *  makes at its foot. */
function rawSkin(x: number, y: number, z: number, nz: number, right: boolean): void {
  const r = LUMP.r, seam = LUMP.seam;
  S.m = LIME;
  let v = (right && nz < 0.5 ? 0.9 : -0.1) + (r - 0.5) * 1.5;
  if (seam < 0.035 && nz < 0.9) v -= 1.2;
  // (its beds, lying nearly level, seen here and there; a crack down some blocks; chips gone from its face, pale)
  const bed = z / 0.31 + (noise(x * 0.5, y * 0.5, 394) - 0.5) * 1.6 + r * 0.7, f = bed - Math.floor(bed), al = (x - y) * 1.1 + z * 0.3;
  if (nz < 0.75 && f < 0.12 && noise(al * 0.9, Math.floor(bed) * 5, 395) > 0.5) v -= 0.8;
  if (r > 0.55 && ab(noise(al * 1.7, z * 1.1 + r * 9, 396) - 0.5) < 0.025) v -= 1;
  { const p = noise(al * 2.6 + r * 5, z * 3.4, 397); if (p > 0.74) v += 0.7; else if (p < 0.2) v -= 0.6; }
  // (weather: broad stains that run down)
  const w = noise((x - y) * 1.4, z * 0.5, 391);
  if (w > 0.66 && nz < 0.6) v -= 0.8;
  if (z > 0.8 && nz > 0.5 && noise(x * 0.7, y * 0.7, 392) > 0.46 && noise(x * 2.3, y * 2.3 + z, 393) > 0.3) { S.m = GRASS; const g = noise(x * 3.3, y * 3.3 + z * 2, 398); v = g > 0.64 ? -1 : g < 0.36 ? -2.6 : -1.8; }
  if (z < 0) { v -= 0.3; if (z < SEA + 0.24 + 0.1 * w) { S.m = Q.OCHRE; v -= 1.5; } }
  S.v = v;
}
function stoneSkin(x: number, y: number, z: number, _u: number, nx: number, ny: number, nz: number, what: number): void {
  const land = what === 4, b = !land;
  if (land) S.m = LIME;
  // (inside the hole he leaves: fresh broken stone, in its own shade)
  if (land && z > 0.05 && ab(x - perch[0]) < 4.2 && y < perch[1] + 1 && y > perch[1] - 4.3 && Q.hole(x, y, z) < 0.12) { S.m = HARD; S.v = y < perch[1] - 2.85 ? 3.2 + (h2(Math.floor(x * 1.6), Math.floor(z * 1.7), 386) - 0.5) * 1.2 : nx > 0.5 ? 2.4 : 1.2; return; }
  if (land && ab(z) > 0.04) { const e = rawNear(x, y, z); if (ab(e) < 0.03) return rawSkin(x, y, z, nz, nx > 0.5 || (nx > 0 && ny < 0.3)); }
  if (nz > 0.7) {
    if (land && ab(z) < 0.05) return floorSkin(x, y);
    if (b) { S.v = 0.5; return; }
    if (z > 0) S.m = WARM;
    const e = rimAt(x, y), D = mn(backAt(x, y), -at(rawIn, x, y) + 0.2), R = piece(x, y, 7, 7, 3.75, 1.75, 421), g = mn(x - R.x0, y - R.y0), f = mn(R.x1 - x, R.y1 - y);
    let v = z < 0 ? -1.1 : (R.r < 0.3 ? -0.7 : R.r > 0.8 ? 0.55 : 0);
    // (the top of the cut: thin grass, back from the edge)
    if (z > 6 && e > 0.8 + noise(x * 0.7, y * 0.7, 52) * 1.2 && noise(x * 0.24, y * 0.24, 53) < 0.7) { const n = noise(x * 0.55, y * 0.55, 54); S.m = GRASS; S.v = n > 0.62 ? 0.4 : n < 0.34 ? -1 : -0.3; return; }
    if (g < 0.064) v -= 1.5; else if (f < 0.05) v += 0.4;
    { const w = rowAt(x, y, z); if (w) { S.m = LIME; S.v = w === 2 ? -6 : -4; return; } }
    const bank = 0.12 + 0.9 * mx(0, noise(x * 0.5, y * 0.5, 423) - 0.33);
    if (D < bank && z > -0.5) { S.m = CHALK; v = -0.6; }
    // (a little grass has taken root in the corners up there, where nobody works any more)
    if (z > 1 && D < 0.75 * noise(x * 0.7, y * 0.7, 424) - 0.12 && noise(x * 0.3, y * 0.3, 425) > 0.42) { S.m = GRASS; v = noise(x * 3, y * 3, 426) > 0.55 ? -1 : -1.9; }
    if (z < SEA) v = R.r < 0.4 ? -0.6 : 0;
    // (the water's own light on the step over it)
    if (z < -0.3 && z > SEA && glints(x + y * 0.4, y - x * 0.4) && e < 0.95) v += 1.5;
    S.v = v;
    return;
  }
  const right = nx > 0.5, along = right ? y : x;
  void ny;
  let v = right ? 1.4 : 0.2;
  // one great face, sawn: broad panels between upright cuts, each a little lighter or darker as a whole
  const F = 7, sh = h2(right ? 1 : 2, Math.floor(z / 9), 431) * 5, k = Math.floor((along + sh) / F), a0 = (along + sh) - k * F, c1 = 1.75 + Math.floor(h2(k, 1, 432) * 6) / 4, c2 = c1 + 1.5 + Math.floor(h2(k, 2, 432) * 6) / 4, i = a0 < c1 ? 0 : a0 < c2 ? 1 : 2, f0 = a0 - (i === 0 ? 0 : i === 1 ? c1 : c2), l = i === 0 ? c1 : i === 1 ? c2 - c1 : F - c2, r = h2(k * 3 + i, right ? 1 : 2, 433);
  v += r < 0.14 ? -0.6 : r > 0.72 ? 0.5 : 0;
  // how high this step's own top is, so that its marks begin there
  const lift = b ? NaN : [...FALLS, 0, ...RISE].sort((p, q) => p - q).find((h) => h > z - 0.01) ?? 9, down = b ? 9 : lift - z;
  if (f0 < 0.032) v -= 1.3; else if (f0 < 0.065) v += 0.5;
  // THE DRILL'S LONG LINES down some of the panels, side by side, from the top edge as deep as it went
  if (!b && r > 0.34 && r < 0.72 && z > 0) {
    const n = Math.floor(f0 / 0.27), g = f0 - n * 0.27, deep = (r < 0.5 ? 1.35 : 0.8) + 0.5 * h2(n, k * 3 + i, 434);
    if (down < deep && f0 > 0.12 && f0 < l - 0.12) { if (g < 0.045) v -= 1.0; else if (g < 0.08) v += 0.45; }
  }
  // (the beds: one long level line a step, two on the high ones)
  if (!b && z > 0) for (const h of [0.95, 1.8]) if (ab(down - h) < 0.016 && noise(along * 0.35, h * 7, 435) > 0.3) v -= 0.9;
  if (b) { const g = (((along + z * 0) / 0.27) % 1 + 1) % 1; if (what === 3 && g < 0.16 && noise(along * 0.8, 3, 436) > 0.55) v -= 0.8; }
  if (land && z < 0) {
    v += right ? 0.3 : -0.1;
    // (wet where the water has stood; and the bright lines it throws up)
    if (z < SEA + 0.2 + 0.08 * noise(along * 1.1, 3, 437)) { S.m = Q.OCHRE; v -= right ? 1.0 : 1.9; }
    else if (glints(along * 1.05, z * 2.2)) v += right ? 2.1 : 1.6;
  }
  // (thrown back up from the bright floor into the foot of a shaded face)
  if (land && right && z > 0 && z < 0.7) v += 0.6 * (1 - z / 0.7);
  S.v = v;
}
/** A few calm bright lines, as still water throws them. */
const glints = (u: number, w: number): boolean => { const n = noise(u * 0.9 + noise(u * 1.7, w * 1.7, 442) * 0.7, w * 1.9, 441); return ab(n - 0.5) < 0.017 && noise(u * 0.4, w * 0.4, 443) > 0.52; };

// --- the water ---
function seaDot(x: number, y: number, under: { m: number; tone: number; deep: number } | null, mirror: number, shade: boolean): number {
  const c = cell(x, y);
  if (c < 0 || !wet[c]) return 0;
  const edge = near(x, y, SEA), put = (m: number, v: number): number => A.rowOf(m) + mx(0, mn(8, Math.round(v)));
  if (edge < 0.03) return put(WATER, shade ? 4 : 7);
  const deep = under ? under.deep : 9, line = !shade && glints(x * 0.8 + y * 0.1, (x + y) * 0.9);
  // what stands over it is seen in it upside down, the sky where nothing does; the deeper the water the more
  const sky = noise((x - y) * 0.13, (x + y) * 0.36, 451), seen = mirror >= 0 ? mirror : sky > 0.5 ? 6.6 : 5.6;
  if (deep < 0.75) return put(SHOAL, under!.tone * 0.8 + seen * 0.2 + (line ? 1 : 0) - (shade ? 0.4 : 0));
  if (deep < 1.7) return put(SUNK, under!.tone * 0.72 + seen * 0.24 + (line ? 1 : 0));
  // farther down the steps are only guessed, then nothing
  const lost = mn(1, (deep - 1.7) / 2.2), v = (2.5 + ((under?.tone ?? 3) - 4) * 0.42) * (1 - lost) + 1.0 * lost + (seen - 3) * 0.42 - (shade ? 0.8 : 0);
  return put(WATER, v);
}
/** Where drops fall from what hangs over it: their rings are godot's own to draw (quarry_anew.gd `_draw_rings`). */
let drips: number[][] = [];
/** (and what they do to the pictures in it) */
const swell = (x: number, y: number): number => { let q = 0; for (const [X, Y] of drips) { const r = Math.hypot(x - X, y - Y); if (r < 2.6) q += Math.sin(r * 9.5) * (1 - r / 2.6) * 1.6; } return q; };
const SKIN: Skin = {
  water: Q.MILK, mist: Q.MIST, floor: floorSkin, stone: stoneSkin, worked: [LIME, LIME, HARD], other: Q.otherSkin, ripple: swell, sky: (x, y) => (noise((x - y) * 0.5, (x + y) * 1.6, 454) > 0.6 ? 3.8 : 3), land: near, landAt, whole: true, crisp: true, fine: true, swift: true,
  sea: { z: SEA, dot: seaDot },
};

// --- what stands on it ---
type Put = Parameters<typeof A.add>[0];
const put = (f: F3, m: Obj['m'], b: number[], stand: boolean, d: number, id: number): Obj => A.add({ f, m, box: b, stand, d, id });
const box3 = (a: number[], b: number[], g: number): number[] => [mn(a[0], b[0]) - g, mn(a[1], b[1]) - g, mn(a[2], b[2]) - g, mx(a[0], b[0]) + g, mx(a[1], b[1]) + g, mx(a[2], b[2]) + g];
/** THE HOIST: a mast on crossed sleepers, four raking legs, a boom of two spars tied together, a winch with its two wheels at its foot, a block in a sling. (dx, dy): which way its
 *  boom goes; `reach` how far; `h` how high; `hang` how high the block's middle hangs. */
export function hoist(X: number, Y: number, z0: number, h: number, dx: number, dy: number, reach: number, hang: number, stand: boolean): void {
  const id = A.objsNow().length + 1 + A.W * A.H, d = X + Y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, px = -uy, py = ux, T = [X + ux * reach, Y + uy * reach, z0 + h * 1.08], M = [X, Y, z0 + h], root = [X + ux * 0.18, Y + uy * 0.18, z0 + h * 0.24];
  const add = (f: F3, m: Obj['m'], b: number[], e = 0): void => { put(f, m, b, stand, d + e, id); };
  // the mast, thinner toward its head, with iron round it; its sleepers and legs
  add((x, y, z) => { const t = (z - z0) / h, r = 0.17 - 0.055 * t; return mx(ab(x - X) - r, ab(y - Y) - r, (ab(x - X) + ab(y - Y)) * 0.7071 - r * 1.16, z0 - z, z - z0 - h); }, (_x, _y, z) => { const t = z - z0; return ab(t - h * 0.24) < 0.07 || ab(t - h * 0.6) < 0.05 || t > h - 0.16 ? IRON : WOOD; }, [X - 0.2, Y - 0.2, z0, X + 0.2, Y + 0.2, z0 + h]);
  add((x, y, z) => { let q = mx(z0 - z, mn(mx(ab(x - X) - 1.35, ab(y - Y) - 0.13, z - z0 - 0.2), mx(ab(y - Y) - 1.35, ab(x - X) - 0.13, z - z0 - 0.23))); for (const [a, b] of [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) q = mn(q, Q.beam(x, y, z, [X + a, Y + b, z0 + 0.12], [X, Y, z0 + h * 0.46], 0.075)); return q; }, WOOD, [X - 1.4, Y - 1.4, z0, X + 1.4, Y + 1.4, z0 + h * 0.48]);
  // the boom: two spars from its foot to its head, held apart by ties
  add((x, y, z) => {
    let q = 9;
    for (const s of [-1, 1]) q = mn(q, Q.beam(x, y, z, [root[0] + px * 0.2 * s, root[1] + py * 0.2 * s, root[2]], [T[0] + px * 0.06 * s, T[1] + py * 0.06 * s, T[2]], 0.062));
    for (let i = 1; i < 7; i++) { const t = i / 7, c = [0, 1, 2].map((k) => root[k] + (T[k] - root[k]) * t), w = 0.2 - 0.13 * t; q = mn(q, Q.beam(x, y, z, [c[0] - px * w, c[1] - py * w, c[2]], [c[0] + px * w, c[1] + py * w, c[2]], 0.04)); }
    return q;
  }, WOOD, box3(root, T, 0.34), 0.005);
  // its head: a wheel in a fork
  add((x, y, z) => { const a = (x - T[0]) * ux + (y - T[1]) * uy, b = (x - T[0]) * px + (y - T[1]) * py; return mx(Math.hypot(a, z - T[2]) - 0.17, ab(b) - 0.05); }, IRON, [T[0] - 0.2, T[1] - 0.2, T[2] - 0.2, T[0] + 0.2, T[1] + 0.2, T[2] + 0.2], 0.01);
  // the ropes: from the mast's head to the boom's, down to the winch, down to the block, and two stays behind
  const W0 = [X - ux * 0.62, Y - uy * 0.62, z0 + 0.62], sling = [T[0], T[1], hang + 0.95], r = 0.026;
  const ropes: [number[], number[]][] = [[M, T], [[M[0] + px * 0.07, M[1] + py * 0.07, M[2] - 0.1], [T[0], T[1], T[2] - 0.1]], [M, W0], [T, sling], [M, [X - ux * 2.6 + px * 1.5, Y - uy * 2.6 + py * 1.5, z0]], [M, [X - ux * 2.6 - px * 1.5, Y - uy * 2.6 - py * 1.5, z0]]];
  for (const [a, b] of ropes) add((x, y, z) => capsule(x, y, z, a, b, r, r), ROPE, box3(a, b, 0.05), 0.012);
  // THE WINCH: a drum between two wheels with spokes
  add((x, y, z) => {
    const a = (x - W0[0]) * ux + (y - W0[1]) * uy, b = (x - W0[0]) * px + (y - W0[1]) * py, c = z - W0[2], q = Math.hypot(a, c), w = ab(b) - 0.42;
    let s = 9; for (let i = 0; i < 4; i++) { const t = i * 0.7854, u = ab(a * Math.sin(t) - c * Math.cos(t)); s = mn(s, u - 0.028); }
    const wheel = mx(ab(w) - 0.04, mn(mx(ab(q - 0.42) - 0.05), mx(s, q - 0.42)));
    return mn(mx(q - 0.13, ab(b) - 0.46), wheel, mx(ab(ab(b) - 0.3) - 0.05, ab(a) - 0.07 - mx(0, -c) * 0.3, c, -0.62 - c));
  }, (x, y, z) => { const a = (x - W0[0]) * ux + (y - W0[1]) * uy, b = (x - W0[0]) * px + (y - W0[1]) * py; return Math.hypot(a, z - W0[2]) < 0.14 && ab(b) < 0.25 ? ROPE : WOOD; }, [W0[0] - 0.62, W0[1] - 0.62, z0, W0[0] + 0.62, W0[1] + 0.62, z0 + 1.12], 0.004);
  // the block: sawn, two ropes round it, gathered over it
  const bx = T[0], by = T[1], A0 = 0.62, B0 = 0.44, C0 = 0.38;
  add((x, y, z) => mx(ab(x - bx) - A0, ab(y - by) - B0, ab(z - hang) - C0), LIME, [bx - A0, by - B0, hang - C0, bx + A0, by + B0, hang + C0], 0.02);
  add((x, y, z) => { let q = 9; for (const s of [-0.34, 0.34]) q = mn(q, mx(ab(x - bx - s) - 0.035, ab(y - by) - B0 - 0.03, ab(z - hang) - C0 - 0.03), capsule(x, y, z, [bx + s, by + B0, hang + C0], sling, r, r), capsule(x, y, z, [bx + s, by - B0, hang + C0], sling, r, r)); return q; }, ROPE, [bx - A0, by - B0 - 0.05, hang - C0 - 0.05, bx + A0, by + B0 + 0.05, sling[2] + 0.05], 0.025);
}
/** A sawn block as it leaves the wall, on its rollers or bare: along x or y, half as long, wide, high. */
export function sawn(X: number, Y: number, z0: number, along: 'x' | 'y', a: number, b: number, c: number, rollers: boolean, stand = true): void {
  const id = A.objsNow().length + 1 + A.W * A.H, V = turn(X, Y, along), h = rollers ? 0.2 : 0, d = X + Y;
  put(V((u, w, z) => mx(ab(u) - a, ab(w) - b, z0 + h - z, z - z0 - h - 2 * c, (ab(u) / a + ab(w) / b + ab(z - z0 - h - c) / c - 2.86) * mn(a, b, c) * 0.5)), LIME, area(X, Y, along, a, b, z0 + h, z0 + h + 2 * c), stand, d, id);
  if (rollers) put(V((u, w, z) => mx(Math.hypot((((u + 20) / 0.42) % 1 - 0.5) * 0.42, z - z0 - 0.1) - 0.1, ab(w) - b - 0.22, ab(u) - a - 0.3)), WOOD, area(X, Y, along, a + 0.32, b + 0.24, z0, z0 + 0.21), stand, d - 0.01, id);
}
/** THE SLEDGE: two runners turned up in front, cross boards, a block lashed on it. */
export function sledge(X: number, Y: number, z0: number, along: 'x' | 'y', stand = true): void {
  const id = A.objsNow().length + 1 + A.W * A.H, V = turn(X, Y, along), d = X + Y;
  put(V((u, w, z1) => { const z = z1 - z0, up = mx(0, u - 0.85) * 0.75; return mn(mx(ab(ab(w) - 0.42) - 0.07, ab(u) - 1.25, ab(z - 0.13 - up) - 0.13), mx(ab(w) - 0.56, ab((((u + 20) / 0.5) % 1) - 0.5) * 0.5 - 0.09, ab(z - 0.3) - 0.045, ab(u) - 0.95)) * 0.9; }), WOOD, area(X, Y, along, 1.3, 0.6, z0, z0 + 0.75), stand, d - 0.01, id);
  put(V((u, w, z1) => { const z = z1 - z0; return mx(ab(u + 0.08) - 0.72, ab(w) - 0.42, ab(z - 0.68) - 0.33, (ab(u + 0.08) / 0.72 + ab(w) / 0.42 + ab(z - 0.68) / 0.33 - 2.84) * 0.17); }), LIME, area(X, Y, along, 0.85, 0.45, z0 + 0.34, z0 + 1.02), stand, d, id);
  put(V((u, w, z1) => { const z = z1 - z0; return mx(ab(ab(u + 0.08) - 0.4) - 0.03, ab(w) - 0.46, ab(z - 0.66) - 0.385); }), ROPE, area(X, Y, along, 0.6, 0.48, z0 + 0.27, z0 + 1.06), stand, d + 0.01, id);
}
/** THE PLANK WAY along a wall: trestles, two boards wide, a rail of rope. */
export function planks(X: number, Y: number, z0: number, along: 'x' | 'y', half: number, h: number): void {
  const id = A.objsNow().length + 1 + A.W * A.H, V = turn(X, Y, along), d = X + Y;
  put(V((u, w, z1) => {
    const z = z1 - z0, p = (((u + 20) / 1.5) % 1 - 0.5) * 1.5;
    let q = mx(ab(ab(w) - 0.3) - 0.05, ab(p) - 0.05, z - h - (w > 0 ? 0.75 : 0), ab(u) - half);
    q = mn(q, mx(ab(p) - 0.045, ab(w) - 0.38, ab(z - h + 0.12) - 0.05, ab(u) - half), mx(ab(ab(w) - 0.17) - 0.155, ab(z - h) - 0.045, ab(u) - half - 0.2));
    return mn(q, mx(ab((p + (z / h - 0.5) * 1.3) * 0.75) - 0.035, ab(w - 0.3) - 0.035, z - h, -z + 0.05, ab(u) - half));
  }), WOOD, area(X, Y, along, half + 0.22, 0.42, z0, z0 + h + 0.76), true, d, id);
  put(V((u, w, z1) => mx(ab(w - 0.3) - 0.024, ab(z1 - z0 - h - 0.62 + 0.07 * (1 - (((((u + 20) / 1.5) % 1) - 0.5) * 2) ** 2)) - 0.024, ab(u) - half)), ROPE, area(X, Y, along, half, 0.34, z0 + h + 0.4, z0 + h + 0.7), true, d + 0.01, id);
}
/** What stands where in the place that is shown (by laying: hoists, blocks, sledges, plank ways, ladders). */
export type Show = { /** (x0, y0, x1, y1, on the lattice: water cut into the floor) */ pools: number[][]; /** (x0, y0, x1, y1: where the rock is sawn for certain, where the cut goes down broken into the water, where for certain not) */ sawnAt: number[][]; brokenAt: number[][]; clean: number[][];
  rows: number[][]; beds: number[][]; puddles: number[][]; drips: number[][]; firs: number[][]; sunk: number[][]; hoists: Parameters<typeof hoist>[]; sawn: Parameters<typeof sawn>[]; sledges: Parameters<typeof sledge>[]; planks: Parameters<typeof planks>[]; ladders: [number, number, number, 'x' | 'y'][]; cuts: number[][]; loose: number[][];
  /** (what of the map's own things is not set there any more; the tiles nobody can stand on for what stands there now) */ gone: number[][]; held: number[][] };
/** (the plan of a laying, tools/quarry_plan.ts makes it: tools/quarry_cut.json) */
export type Plan = Show;

// --- a laying ---
export let BEAM: RGB[] = [];
export function paint(): void { Q.paint(MORE); BEAM = Q.BEAM; A.setLight(SUN[0], SUN[1], 9, -7); }
/** A line of single steps made one smooth line: its corners cut three times. */
function smooth(P: number[][]): number[][] {
  let L = P.filter((_, i) => i % 9 === 0 || i === P.length - 1);
  for (let n = 0; n < 3; n++) { const o = [L[0]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(L[L.length - 1]); L = o; }
  return L;
}
type Asked = Parameters<typeof Q.layQuarry>[0];
/** The map with the floor gone on to the lattice, its pools cut, the stronghold's own room left out (it is a painting of its own); the world begun with it. */
export function survey(q: Pick<Asked, 'layout' | 'holds' | 'boss'>, pools: number[][]): Layout {
  const L = { ...q.layout, tiles: q.layout.tiles.slice(), cut: q.layout.cut.slice() } as Layout;
  for (let i = 0; i < L.tiles.length; i++) if (L.tiles[i] !== 1) L.tiles[i] = 0;
  const { inside, way } = q.holds.holds[0];
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) if (i >= inside.x - 3 && i <= inside.x + inside.w + 3 && j >= inside.y - 6 && j <= way.y + way.h + 3) { L.tiles[j * L.w + i] = 0; L.cut[j * L.w + i] = 0; }
  perch = [q.boss.perch.x, q.boss.perch.y]; boss = [(q.layout as any).boss.x, (q.layout as any).boss.y + 0.8]; Q.setPerch(perch);
  laid(L, pools);
  A.begin(L, SKIN, 2, undefined, () => [0, false]);
  G.measure();
  return L;
}
export function layCut(q: Asked & { plan: Show }): Laid {
  paint(); Q.setPlainCloth(true);
  const O = q.plan, h = q.holds.holds[0];
  const L = survey(q, O.pools);
  rows = O.rows; beds = O.beds; puddles = O.puddles; drips = O.drips; cuts = O.cuts; tracks = [];
  chips = [...O.sawn.filter((a) => a[2] === 0).map((a) => (a[3] === 'x' ? [a[0], a[1], a[4], a[5]] : [a[0], a[1], a[5], a[4]])), ...q.things.filter((t) => /^(block|stacked)/.test(t.what)).map((t) => [t.x, t.y, 0.4, 0.4])];
  hew(O.sawnAt, O.brokenAt, O.clean, O.pools);
  calmed();
  const line = smooth(q.way);
  for (let i = 1; i < line.length; i++) { const p = [...line[i - 1], ...line[i]]; for (let j = Math.floor(mn(p[1], p[3]) - 1); j <= mx(p[1], p[3]) + 1; j++) for (let k = Math.floor(mn(p[0], p[2]) - 1); k <= mx(p[0], p[2]) + 1; k++) (tracks[j * A.W + k] ??= []).push(p); }
  const W0 = O, gone = (t: { x: number; y: number }): boolean => W0.gone.some((g) => Math.hypot(g[0] - t.x, g[1] - t.y) < 0.3);
  for (const t of q.things) if (!gone(t) && !['crane', 'sledge'].includes(t.what)) Q.whole(() => Q.thing(t as Thing));
  for (const a of W0.hoists ?? []) hoist(...a);
  for (const a of W0.sawn ?? []) sawn(...a);
  for (const a of W0.sledges ?? []) sledge(...a);
  for (const a of W0.planks ?? []) planks(...a);
  for (const a of W0.ladders ?? []) Q.ladder(...a);
  for (const [X, Y, z0, a, b, c, t] of W0.loose ?? []) {
    const co = Math.cos(t), si = Math.sin(t);
    A.add({ f: (x, y, z) => { const u = (x - X) * co + (y - Y) * si, w = -(x - X) * si + (y - Y) * co; return mx(ab(u) - a, ab(w) - b, ab(z - z0 - c) - c); }, m: LIME, box: [X - a - 0.1, Y - b - 0.1, z0, X + a + 0.1, Y + b + 0.1, z0 + 2 * c], stand: false });
    // (iron wedges in the crack over it)
    for (let i = 0; i < 4; i++) A.add({ f: (x, y, z) => mx(ab(x - X + 0.55 - i * 0.36) - 0.05, ab(y - Y + b + 0.02) - 0.07, ab(z - z0 - 2 * c - 0.04) - 0.13), m: IRON, box: [X - 0.65 + i * 0.36, Y - b - 0.1, z0 + 2 * c - 0.1, X - 0.45 + i * 0.36, Y - b + 0.06, z0 + 2 * c + 0.18], stand: false });
  }
  // (the wedges, one in each hole of a row, struck in as deep as they went)
  for (const [x0, y0, x1, y1, z0, n] of rows) for (let i = 0; i < n; i++) { const X = x0 + ((x1 - x0) * i) / (n - 1), Y = y0 + ((y1 - y0) * i) / (n - 1), hi = 0.1 + 0.12 * h2(i, n, 474); A.add({ f: (x, y, z) => mx(ab(x - X) - 0.045 - (z - z0) * 0.12, ab(y - Y) - 0.04, z - z0 - hi, z0 - z - 0.02), m: IRON, box: [X - 0.09, Y - 0.07, z0 - 0.02, X + 0.09, Y + 0.07, z0 + hi], stand: false }); }
  // (blocks that went into the water: turned, and tilted)
  for (const [X, Y, Z, a, b, c, t, l] of W0.sunk ?? []) { const ct = Math.cos(t), st = Math.sin(t), cl = Math.cos(l), sl = Math.sin(l), g = a + c; A.add({ f: (x, y, z) => { const p = (x - X) * ct + (y - Y) * st, w = -(x - X) * st + (y - Y) * ct, h = z - Z, u = p * cl + h * sl, v = -p * sl + h * cl; return mx(ab(u) - a, ab(w) - b, ab(v) - c, (ab(u) / a + ab(w) / b + ab(v) / c - 2.8) * 0.2); }, m: LIME, box: [X - g, Y - g, Z - g, X + g, Y + g, Z + g], stand: false, v: (_x, _y, z) => (z > SEA && z < SEA + 0.16 ? -2 : 0) }); }
  // (chips round every block that is worked)
  chips.forEach(([X, Y, a, b], i) => { for (let k = 0; k < 7; k++) { const t = h2(i, k, 475) * 6.283, d = 0.12 + 0.45 * h2(i, k, 476), x = X + Math.cos(t) * (a + d), y = Y + Math.sin(t) * (b + d); if (A.isFloor(Math.floor(x), Math.floor(y))) Q.chip(x, y, 0, 0.045 + 0.075 * h2(i, k, 477), i * 9 + k, LIME); } });
  // FIRS on the raw rock, where there is room for a root: small ones, in stands
  for (let j = 2; j < A.H / 0.9 - 2; j++) for (let i = 2; i < A.W / 0.9 - 2; i++) {
    const x = (i + h2(i, j, 478)) * 0.9, y = (j + h2(i, j, 479)) * 0.9, c = cell(x, y);
    if (c < 0 || !raw[c] || raw[c] === 3 || at(rawIn, x, y) < 0.7 || noise(x * 0.3, y * 0.3, 480) + h2(i, j, 481) * 0.3 < 0.58 || G.sight(x, y, -1, 15) < 14) continue;
    let z = 8; for (let e = 1; z > 0.8 && e > 0.02; ) { e = rawNear(x, y, z); z -= mx(0.02, e); }
    if (z < 1 || z > 7.4) continue;
    Q.pine(x, y, z - 0.08, Math.floor(h2(i, j, 482) * 3), mn(rawCap[c] - z, 0.95 + 0.95 * h2(i, j, 483)), i * 31 + j);
  }
  for (const [x, y, h] of W0.firs ?? []) { let z = 8; for (let e = 1; z > 0.8 && e > 0.02; ) { e = rawNear(x, y, z); z -= mx(0.02, e); } if (z > 1) Q.pine(x, y, z - 0.08, 0, h, Math.round(x * 31 + y)); }
  // (chips at the foot of the walls, in small heaps; none by itself out on the floor)
  for (let j = 1; j < A.H / 1.3 - 1; j++) for (let i = 1; i < A.W / 1.3 - 1; i++) {
    const x = (i + h2(i, j, 471)) * 1.3, y = (j + h2(i, j, 472)) * 1.3, c = cell(x, y);
    if (c < 0 || ab(heightAt(x, y)) > 0.01 || h2(i, j, 473) > 0.42) continue;
    const D = at(foot, x, y);
    if (D < 0.08 || D > 0.75) continue;
    for (let k = 0; k < 5; k++) Q.chip(x + (h2(i, j, 480 + k) - 0.5) * 0.9, y + (h2(i, j, 490 + k) - 0.5) * 0.9, 0, 0.05 + 0.11 * h2(i, j, 500 + k) * (k ? 1 : 1.5), i * 7 + j * 3 + k, LIME);
  }
  A.setTags(() => 0);
  const movers: Mover[] = [], kindOf = (p: any): string => (q.things.find((t) => Math.hypot(t.x - p.x, t.y - p.y) < 0.1 && /barrel|basket|crate|sacks|bags/.test(t.what))?.what ?? (p.kind === 'barrel' ? 'barrel' : 'basket'));
  for (const p of L.props) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [Q.chest(p.x, p.y, false), Q.chest(p.x, p.y, true)] : [Q.breakable(kindOf(p), p.x, p.y, false), Q.breakable(kindOf(p), p.x, p.y, true)] });
  movers.push({ kind: 'hold', i: 0, x: h.gx, y: h.gy, steps: [[...Q.gateLeaf(h.gx, h.gy, false), ...Q.altar(h.altar.x, h.altar.y)], Q.gateLeaf(h.gx, h.gy, true)] });
  const on = q.things.find((t) => /^way on/.test(t.what));
  if (on) movers.push({ kind: 'onward', i: 0, x: on.x, y: on.y, steps: [9, 7, 5, 3, 1].map((n) => Q.heap(on.x, on.y, on.what === 'way on' ? 'x' : 'y', n) as Put[]) });
  // (his wall whole: what fills the hole till he is out of it)
  // (of the same rock to the eye as what stands round it)
  const own = (x: number, y: number, z: number): [number, number] => { const was = { ...S }; rawNear(x, y, z); rawSkin(x, y, z, 0.3, false); const o: [number, number] = [S.m, S.v]; Object.assign(S, was); return o; };
  const solid: F3 = (x, y, z) => { holed = false; const d = near(x, y, z); holed = true; return d; };
  movers.push({ kind: 'wall', i: 0, x: perch[0], y: perch[1], steps: [[{ f: (x, y, z) => mx(solid(x, y, z) + 0.01, Q.hole(x, y, z) - 0.06, 0.02 - z), m: (x, y, z) => own(x, y, z)[0], v: (x, y, z) => own(x, y, z)[1], stand: false, box: [perch[0] - 4.2, perch[1] - 4.2, 0, perch[0] + 4.2, perch[1] + 2, 8.3] }], []] });
  A.seal();
  return { movers, more: { marks: (q.layout as any).waypoint ? [[(q.layout as any).waypoint.x, (q.layout as any).waypoint.y]] : [], scree: [], perch, start: [(q.layout as any).start.x, (q.layout as any).start.y], drips: drips.map(([X, Y]) => [X, Y, ...Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * 6.2832; let r = 0; while (r < 2.5 && near(X + Math.cos(a) * (r + 0.1), Y + Math.sin(a) * (r + 0.1), SEA) > 0.06) r += 0.1; return Math.round(r * 10) / 10; })]) } };
}
/** (for whoever measures: whether a spot of the land is raw rock) */
export const isRaw = (x: number, y: number, z: number): boolean => ab(rawNear(x, y, z)) < 0.03;
