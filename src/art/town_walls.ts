// THE WALLS OF THE OLD PRISON'S HALL (town_anew.ts), stone by stone. One laying of stones for a wall's face AND for its head: whatever is gone from the top is one of the face's own stones.
//   THE FACE (`stoneAt`): courses of uneven height that run round the whole house; every joint a T; now and then a stone two courses high, or a thin pair; long and short ones by turns
//     at each corner (quoins); patches mended with small dark stones; one ball of iron where the house was shot at, and the crack that goes from it.
//   THE HEAD (`headAt`): a facing of dressed stones on each side that is open to the air, rubble between; each stone stands or has fallen by itself, course upon course (`ruin`: how far
//     down it is broken where; a few great bites told by hand, small ones everywhere).
//   THE SNOW ON IT is a body too: it fills the rubble between the facings, stands on single stones as a cap, thin where the wind takes it, rolled over the edge here and there.
import * as A from './solid/world';
import { h2, noise } from './solid/shapes';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;

/** From 0 to 1, slow at both ends. */
export const ease = (k: number): number => { const q = mn(1, mx(0, k)); return q * q * (3 - 2 * q); };

// --- the courses, from far under the yard to over the highest head ---
const CZ: number[] = [-10.2];
for (let n = 0; CZ[n] < 5.2; n++) CZ.push(CZ[n] + [0.27, 0.23, 0.3, 0.25, 0.28, 0.21, 0.31, 0.26][Math.floor(h2(n, 3, 401) * 8)]);
const courseOf = new Int16Array(1600);
for (let i = 0, n = 0; i < 1600; i++) { while (CZ[n + 1] <= i / 100 - 10) n++; courseOf[i] = n; }
const courseAt = (z: number): number => { let n = courseOf[mn(1599, mx(0, Math.floor((z + 10) * 100)))]; if (CZ[n + 1] <= z) n++; return n; };

/** A stone of a wall's face: from where to where along it and up it; its own number. */
export type Stone = { u0: number; u1: number; z0: number; z1: number; id: number };
const LONG = 0.72;
const joint = (b: number, n: number, line: number): number => (b + 0.5 * (n & 1) + (h2(b, n, line + 410) - 0.5) * 0.56) * LONG;
/** Where a face ends in the open (a corner one can walk round): the two nearest such places along it. */
type Ends = { lo: number; hi: number };
const FREE: Ends = { lo: -99, hi: 99 };
/** The stone of course `n` at `u`, before anything two courses high is asked after. */
function plain(u: number, n: number, line: number, e: Ends): Stone {
  let b = Math.floor(u / LONG - 0.5 * (n & 1));
  if (joint(b, n, line) > u) b--; else if (joint(b + 1, n, line) <= u) b++;
  let u0 = joint(b, n, line), u1 = joint(b + 1, n, line), id = b * 977 + n * 13;
  const q0 = e.lo + (n & 1 ? 0.36 : 0.6), q1 = e.hi - (n & 1 ? 0.36 : 0.6);
  if (u < q0) return { u0: e.lo, u1: q0, z0: CZ[n], z1: CZ[n + 1], id: n * 13 + 5 };
  if (u > q1) return { u0: q1, u1: e.hi, z0: CZ[n], z1: CZ[n + 1], id: n * 13 + 6 };
  if (u0 < q0 + 0.14) u0 = u0 < q0 || u - q0 < u1 - q0 ? q0 : u0;
  if (u1 > q1 - 0.14) u1 = q1;
  return { u0, u1, z0: CZ[n], z1: CZ[n + 1], id };
}
/** (a stone two courses high: only in every other course, never at a corner) */
const high = (s: Stone, n: number, line: number): boolean => !(n & 1) && s.u1 - s.u0 > 0.34 && s.u1 - s.u0 < 0.78 && h2(s.id, line, 411) > 0.86;
export function stoneAt(u: number, z: number, line: number, e: Ends = FREE): Stone {
  const n = courseAt(z), s = plain(u, n, line, e);
  if (high(s, n, line)) { s.z1 = CZ[n + 2]; return s; }
  if (n & 1) {
    const under = plain(u, n - 1, line, e);
    if (high(under, n - 1, line)) { under.z1 = CZ[n + 1]; return under; }
    // (its neighbours two courses high come up into this one)
    for (const q of [s.u0 + 0.01, s.u1 - 0.01, (s.u0 + u) / 2, (s.u1 + u) / 2]) { const o = plain(q, n - 1, line, e); if (high(o, n - 1, line)) { if (o.u1 <= u) s.u0 = mx(s.u0, o.u1); else if (o.u0 > u) s.u1 = mn(s.u1, o.u0); } }
  }
  // (a pair of thin ones in place of one)
  if (h2(s.id, line, 412) > 0.91 && s.z1 - s.z0 > 0.24) { const m = (s.z0 + s.z1) / 2 + 0.02; if (z < m) s.z1 = m; else (s.z0 = m), (s.id += 5003); }
  return s;
}

// --- the house as it was laid: which sides of each wall's tile are open, where its corners are ---
type Tile = { h: number; /** (which of the eight round it are open, a bit each) */ q: number; n: boolean; e: boolean; s: boolean; w: boolean; N: Ends; E: Ends; S: Ends; W: Ends };
let tiles: (Tile | null | undefined)[] = [], lines = new Map<number, Line>(), plainAt: (i: number, j: number) => boolean = () => false;
/** (`flat`: tiles that are no wall but raised ground: the bays' floors) */
export function layWalls(flat: (i: number, j: number) => boolean): void { tiles = []; lines = new Map(); plainAt = flat; }
const isWall = (i: number, j: number): boolean => A.kindAt(i, j) === 2 && !plainAt(i, j) && A.wallHeight(i, j) > 0.2;
function tileOf(c: number): Tile | null {
  let t = tiles[c];
  if (t !== undefined) return t;
  const i = c % A.W, j = Math.floor(c / A.W), h = A.wallHeight(i, j);
  if (!isWall(i, j)) return (tiles[c] = null);
  // (a side is open where the next one is no wall, or one much lower)
  const open = (a: number, b: number): boolean => !isWall(a, b) || A.wallHeight(a, b) < h - 1;
  const n = open(i, j - 1), s = open(i, j + 1), w = open(i - 1, j), e = open(i + 1, j);
  // (along a side: the corner is where the wall ends in the air; not where another wall comes out to meet it)
  const ends = (di: number, dj: number, lo: number): Ends => { const o = { ...FREE }; if (open(i - di, j - dj)) o.lo = lo; if (open(i + di, j + dj)) o.hi = lo + 1; return o; };
  const X = ends(1, 0, i), Y = ends(0, 1, j);
  // (all eight round it: how near the open is must be the same number seen from two tiles that meet)
  let q = 0; for (let k = 0; k < 9; k++) if (k !== 4 && open(i + (k % 3) - 1, j + Math.floor(k / 3) - 1)) q |= 1 << k;
  return (tiles[c] = { h, q, n, e, s, w, N: X, S: X, E: Y, W: Y });
}
/** Every side has a number of its own: which way it looks, and on which line. */
export const lineOf = (side: 0 | 1 | 2 | 3, p: number): number => p * 4 + side; // (0 looks to -y, 1 to +x, 2 to +y, 3 to -x)

// --- how far down it is broken ---
/** The great bites, by hand: where, how wide, how deep (below 0: it stands higher there). */
const BITES: [number, number, number, number][] = [
  [19.2, 5.5, 0.7, 0.5], [22.2, 5.4, 0.6, -0.46], [20.6, 5.5, 0.5, -0.14], [18.6, 3.3, 0.8, 0.42], [16.4, 2.6, 0.8, -0.2], [18.3, 5.4, 0.3, -0.2],
  [5.6, 5.6, 0.7, -0.34], [7.4, 5.5, 0.9, 0.24], [9.7, 5.5, 0.4, 0.2], [11.6, 3.4, 0.8, 0.4], [12.6, 3.6, 0.5, -0.2], [5.5, 7.8, 0.8, 0.32], [3.4, 8.5, 0.9, 0.22],
  [5.5, 15.5, 0.4, 0.2], [2.5, 18.4, 1.3, 0.26], [2.5, 20.4, 0.6, -0.3], [4.8, 20.5, 0.7, 0.36],
];
/** How high the walls' heads stand at a place, before the single stones: `h` as they were laid. (Reckoned once for each sixteenth of a tile, even between.) */
const KN = 16, KW = 44 * KN;
let knots: Float32Array | null = null;
const knot = (i: number, j: number): number => { const k = j * KW + i; let v = knots![k]; if (v !== v) knots![k] = v = broken(i / KN, j / KN); return v; };
function ruin(x: number, y: number, h: number): number {
  if (h < 1) return h + (noise(x * 0.5, y * 0.5, 420) - 0.5) * 0.24;
  if (!knots) knots = new Float32Array(KW * KW).fill(NaN);
  const u = mn(KW - 2, mx(0, x * KN)), v = mn(KW - 2, mx(0, y * KN)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  return h + (knot(i, j) * (1 - a) + knot(i + 1, j) * a) * (1 - b) + (knot(i, j + 1) * (1 - a) + knot(i + 1, j + 1) * a) * b;
}
function broken(x: number, y: number): number {
  let d = (noise(x * 0.5, y * 0.5, 421) - 0.5) * 0.26;
  for (const [a, b, r, k] of BITES) { const q = Math.hypot(x - a, y - b) / r; if (q < 1.5) d -= k * 1.1 * (1 - ease(q / 1.5)); }
  return d;
}
/** The facing's depth. */
const DEEP = 0.37, FINE = 64;
/** A side's head, laid out in sixty-fourths of a tile: how high it stands, how far to where that changes and how high it stands beyond, the topmost stone's own ends and number. */
type Line = { from: number; h: Float32Array; l: Float32Array; lh: Float32Array; r: Float32Array; rh: Float32Array; u0: Float32Array; u1: Float32Array; id: Int32Array };
function lay(side: 0 | 1 | 2 | 3, p: number): Line {
  const key = lineOf(side, p), was = lines.get(key);
  if (was) return was;
  const n = 40 * FINE, f = (): Float32Array => new Float32Array(n), L: Line = { from: 0, h: f(), l: f(), lh: f(), r: f(), rh: f(), u0: f(), u1: f(), id: new Int32Array(n) };
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / FINE, q = Math.floor(u), [i, j] = side === 0 ? [q, p] : side === 2 ? [q, p - 1] : side === 1 ? [p - 1, q] : [p, q], t = i < A.W && j < A.H ? tileOf(j * A.W + i) : null;
    if (!t || !(side === 0 ? t.n : side === 1 ? t.e : side === 2 ? t.s : t.w)) { L.h[k] = -99; continue; }
    const e = side === 0 || side === 2 ? t.N : t.E, w = side === 0 || side === 3 ? 0.2 : -0.2, at = (v: number): number => (side === 0 || side === 2 ? ruin(v, p + w, t.h) : ruin(p + w, v, t.h));
    // (from the lowest that may be gone, up, as long as what is under it stands)
    let z = CZ[courseAt(t.h - 1.25)] + 0.01, top = z - 0.01, u0 = q, u1 = q + 1, id = 0;
    for (let g = 0; g < 9; g++) {
      const s = stoneAt(u, z, key, e), m = (s.u0 + s.u1) / 2;
      if (s.z1 - 0.13 > at(m) + (h2(s.id, key, 422) - 0.5) * (t.h < 1 ? 0.12 : 0.26)) break;
      top = s.z1; u0 = s.u0; u1 = s.u1; id = s.id; z = s.z1 + 0.01;
    }
    L.h[k] = top; L.u0[k] = u0; L.u1[k] = u1; L.id[k] = id;
  }
  for (let k = 0, d = 0; k < n; k++) { d = k && L.h[k - 1] === L.h[k] ? d + 1 : 0; L.l[k] = d / FINE; L.lh[k] = d ? (k ? L.lh[k - 1] : -99) : k ? L.h[k - 1] : -99; }
  for (let k = n - 1, d = 0; k >= 0; k--) { d = k < n - 1 && L.h[k + 1] === L.h[k] ? d + 1 : 0; L.r[k] = d / FINE; L.rh[k] = d ? L.rh[k + 1] : k < n - 1 ? L.h[k + 1] : -99; }
  lines.set(key, L);
  return L;
}

/** How high a side's head stands at `u` (`side` 1 looks to +x, 2 to +y; below 0: there is none). */
export const heightOf = (side: 1 | 2, p: number, u: number): number => lay(side, p).h[mn(40 * FINE - 1, mx(0, Math.floor(u * FINE)))];

// --- a place on a wall's head ---
/** What is there: how high its stone stands, that of its neighbours and how far off they are; the snow. */
const C = { z: 0, d: [0, 0, 0, 0], h: [0, 0, 0, 0], k: 0, line: null as Line | null, i: 0, out: 9, edge: 9, id: 0, core: false };
const put = (d: number, h: number): void => { C.d[C.k] = d; C.h[C.k++] = h; };
/** Which facing a place on tile c is of: [side, line, along it, how far in from its open side]; none: the rubble. */
const F = { side: -1, p: 0, u: 0, w: 0 };
function facing(t: Tile, i: number, j: number, x: number, y: number): boolean {
  const fx = x - i, fy = y - j;
  F.side = -1;
  if (t.s && 1 - fy < DEEP) (F.side = 2), (F.p = j + 1), (F.u = x), (F.w = 1 - fy);
  else if (t.n && fy < DEEP) (F.side = 0), (F.p = j), (F.u = x), (F.w = fy);
  else if (t.e && 1 - fx < DEEP) (F.side = 1), (F.p = i + 1), (F.u = y), (F.w = 1 - fx);
  else if (t.w && fx < DEEP) (F.side = 3), (F.p = i), (F.u = y), (F.w = fx);
  return F.side >= 0;
}
const rubble = (x: number, y: number, h: number): number => ruin(x, y, h) - 0.24 + 0.16 * noise(x * 4.6, y * 4.6, 423);
function heightAt(t: Tile, i: number, j: number, x: number, y: number): number {
  if (!facing(t, i, j, x, y)) return rubble(x, y, t.h);
  const v = lay(F.side as 0, F.p).h[mn(40 * FINE - 1, mx(0, Math.floor(F.u * FINE)))];
  return v;
}
function read(t: Tile, i: number, j: number, x: number, y: number): void {
  C.k = 0; C.line = null; C.core = false; C.edge = 9;
  const fx = x - i, fy = y - j;
  C.out = 9; for (let k = 0; k < 9; k++) if (t.q >> k & 1) { const a = k % 3, b = Math.floor(k / 3); C.out = mn(C.out, Math.hypot(mx(0, a ? (a > 1 ? 1 - fx : 0) : fx), mx(0, b ? (b > 1 ? 1 - fy : 0) : fy))); }
  if (!facing(t, i, j, x, y)) {
    C.core = true; C.z = rubble(x, y, t.h);
    if (t.s) put(1 - fy - DEEP, heightAt(t, i, j, x, j + 1 - DEEP * 0.5));
    if (t.n) put(fy - DEEP, heightAt(t, i, j, x, j + DEEP * 0.5));
    if (t.e) put(1 - fx - DEEP, heightAt(t, i, j, i + 1 - DEEP * 0.5, y));
    if (t.w) put(fx - DEEP, heightAt(t, i, j, i + DEEP * 0.5, y));
    return;
  }
  const side = F.side, w = F.w, u = F.u, L = lay(side as 0, F.p), k = mn(40 * FINE - 1, mx(0, Math.floor(u * FINE)));
  C.z = L.h[k]; C.line = L; C.i = k; C.id = L.id[k];
  const lo = side === 0 || side === 2 ? i : t.n ? j + DEEP : j, hi = side === 0 || side === 2 ? i + 1 : t.s ? j + 1 - DEEP : j + 1;
  // (along it to either side; where a corner's own stones begin before that, those)
  if (side & 1 && t.n && u - lo < L.l[k]) put(u - lo, heightAt(t, i, j, x, j + DEEP * 0.5)); else put(L.l[k] + 0.004, L.lh[k]);
  if (side & 1 && t.s && hi - u < L.r[k]) put(hi - u, heightAt(t, i, j, x, j + 1 - DEEP * 0.5)); else put(L.r[k] + 0.004, L.rh[k]);
  const [ix, iy] = side === 0 ? [x, j + DEEP + 0.02] : side === 2 ? [x, j + 1 - DEEP - 0.02] : side === 1 ? [i + 1 - DEEP - 0.02, y] : [i + DEEP + 0.02, y];
  put(DEEP - w, heightAt(t, i, j, ix, iy));
  C.edge = mn(u - L.u0[k], L.u1[k] - u, w, DEEP - w);
}
/** Across the wind, and along it: it blows down the screen, to the left, as the snow falls. */
const wind = (x: number, y: number): [number, number] => [x * 0.88 + y * 0.47, y * 0.88 - x * 0.47];
/** A drift's own shape: long up on the side the wind comes from, short down on the other. */
export const drift = (s: number): number => { const f = s - Math.floor(s); return f < 0.68 ? ease(f / 0.68) : 1 - ease((f - 0.68) / 0.32); };
/** How high the snow lies there: the bed of it between the facings, and over them where it is deep; on a stone that stands out of it, its own cap. */
function snowOn(t: Tile, x: number, y: number): number {
  // (`much`: for stretches it lies deep over everything, and for stretches the wind has taken it)
  const [a, b] = wind(x, y), low = t.h < 1, much = noise(x * 0.42 + 3, y * 0.42, 430), deep = ease((much - 0.36) * 3.4);
  let z = ruin(x, y, t.h) + (low ? 0.6 : 1) * (0.13 * drift(b * 0.5 + 1.3 * noise(a * 0.5, b * 0.2, 432)) * (0.4 + 0.9 * much) - 0.03) + (low ? 0.17 : 0.13) * deep - (low ? 0.05 : 0);
  // (it does not hold on a slope: there the stones' own steps come out of it)
  if (!low) { const g = ruin(x, y, t.h), q = Math.hypot(ruin(x + 0.12, y, t.h) - g, ruin(x, y + 0.12, t.h) - g) / 0.12; z -= 0.17 * ease((q - 0.34) * 2.2); }
  // (at an open edge it thins to nothing; where it lies deep it comes out to it, round)
  if (C.out < 0.3) { const q = 1 - C.out / 0.3; z -= 0.2 * q * q * (1 - 0.72 * deep); }
  if (C.line && C.z > z - 0.03) {
    const k = C.edge - 0.03 - 0.09 * noise(x * 4, y * 4, 433), on = ease((noise(x * 1.3, y * 1.3, 435) - 0.34) * 5) * (h2(C.id, 7, 434) > (low ? 0.75 : 0.25) ? 1 : 0);
    if (k > 0 && on > 0) z = mx(z, C.z + 0.085 * ease(k / 0.12) * on);
  }
  return z;
}
/** The head of a wall (Skin.head): how far a place is from it. */
export function headAt(c: number, x: number, y: number, z: number, p: number, h: number): number {
  const t = tileOf(c);
  if (!t) return mx(p, z - h);
  // (where the wall goes on there is no side: one tile reaches a little into the next, so that no line is seen between them)
  const fx = x - (c % A.W), fy = y - Math.floor(c / A.W), g = 0.05;
  p = mx((t.w ? 0 : -g) - fx, fx - 1 - (t.e ? 0 : g), (t.n ? 0 : -g) - fy, fy - 1 - (t.s ? 0 : g));
  if (z < h - (h < 1 ? 0.62 : 1.3)) return p;
  const far = mx(p - 0.07, z - h - 0.78);
  if (far > 0.1) return far;
  // (at an open side as at its very edge; where the wall goes on, what is really there)
  const i = c % A.W, j = Math.floor(c / A.W), qx = mn(i + (t.e ? 0.9999 : 1.06), mx(i + (t.w ? 0.0001 : -0.06), x)), qy = mn(j + (t.s ? 0.9999 : 1.06), mx(j + (t.n ? 0.0001 : -0.06), y));
  read(t, i, j, qx, qy);
  // (the stone: a stair of flat heads; how far to the next step)
  const up = z - C.z, chamfer = C.line && C.edge < 0.035 ? (0.035 - C.edge) * 0.8 : 0;
  let d = up + chamfer;
  if (up > 0) { for (let k = 0; k < C.k; k++) if (z < C.h[k]) d = mn(d, C.d[k] + 0.003); } else for (let k = 0; k < C.k; k++) if (z > C.h[k] + 0.002) d = mx(d, -C.d[k] - 0.002);
  d = mx(p, d);
  return mn(d, mx(p, (z - snowOn(t, qx, qy)) * 0.62, C.z - 0.2 - z));
}
/** Whether a place on a wall's head is of the snow, else of which stone (-1: rubble). */
function whose(x: number, y: number, z: number, nx: number, ny: number, nz: number): { snow: boolean; id: number; edge: number } | null {
  const px = x - nx * 0.012, py = y - ny * 0.012;
  for (const [a, b] of [[0, 0], [-nx * 0.06, -ny * 0.06]]) {
    const i = Math.floor(px + a), j = Math.floor(py + b), t = i < 0 || j < 0 || i >= A.W || j >= A.H ? null : tileOf(j * A.W + i);
    if (!t) continue;
    if (z < t.h - (t.h < 1 ? 0.6 : 1.28)) return null;
    read(t, i, j, px + a, py + b);
    const s = snowOn(t, px + a, py + b);
    return { snow: s > C.z + 0.006 && z > C.z + 0.004 - 0.02 * nz && z > s - 0.05, id: C.core ? -1 : C.id, edge: C.edge };
  }
  return null;
}
/** Whether a place is on such a head, so high that the night's own light reaches it. */
export function onHead(x: number, y: number, z: number): boolean {
  const i = Math.floor(x), j = Math.floor(y), t = i < 0 || j < 0 || i >= A.W || j >= A.H ? null : tileOf(j * A.W + i);
  return !!t && t.h > 1 && z > 2.2 && x - i > 0.012 && y - j > 0.012 && i + 1 - x > 0.012 && j + 1 - y > 0.012;
}

// --- how it is worked ---
const tone = (s: number): number => (s < 0.09 ? -0.85 : s < 0.2 ? -0.45 : s > 0.94 ? 0.75 : s > 0.84 ? 0.4 : (s - 0.52) * 0.34);
/** Where small dark stones of another kind have been put in: which side, where along it, how high, how wide and high the hole was. */
export type Mend = { line: number; u: number; z: number; ru: number; rz: number };
/** What is told of the walls: mended places; how dark soot lies at a place; how much moss; how much frost. */
export type Tale = { mends: Mend[]; soot: (line: number, u: number, z: number) => number; moss: (line: number, u: number, z: number) => number; rime: (line: number, u: number, z: number) => number; /** (a blow it has had: how light that leaves a dot; 9 nothing) */ wound: (line: number, u: number, z: number) => number };
let tale: Tale = { mends: [], soot: () => 0, moss: () => 0, rime: () => 0, wound: () => 9 };
export const tell = (t: Tale): void => { tale = t; };
/** (a place whose walls have no such tale) */
export const UNTOLD: Tale = { mends: [], soot: () => 0, moss: () => 0, rime: () => 0, wound: () => 9 };
/** The face of a wall at (u, z) on side `line`: sets the stuff, gives how much lighter or darker. `left`: it looks to the lower left. */
export function faceSkin(u: number, z: number, line: number, e: Ends, left: boolean, other: number, snow: number, leaf: number): number {
  let s = stoneAt(u, z, line, e), v = tone(h2(s.id, line, 440)), k = 1;
  const cu = (s.u0 + s.u1) / 2, cz = (s.z0 + s.z1) / 2;
  for (const m of tale.mends) if (m.line === line && Math.hypot((cu - m.u) / m.ru, (cz - m.z) / m.rz) < 1) {
    // (in each old stone's place four small ones, not quite as deep)
    const h = s.z1 - s.z0, r = z > s.z0 + h * 0.52 ? 1 : 0, L = s.u1 - s.u0, n = L > 0.62 ? 3 : 2, off = (h2(s.id, r, 441) - 0.5) * 0.12, q = mn(n - 1, mx(0, Math.floor(((u - s.u0) / L + off) * n)));
    const a = q ? s.u0 + (q / n - off) * L : s.u0, b = q < n - 1 ? s.u0 + ((q + 1) / n - off) * L : s.u1;
    s = { u0: a, u1: b, z0: r ? s.z0 + h * 0.52 : s.z0, z1: r ? s.z1 : s.z0 + h * 0.52, id: s.id * 7 + r * 3 + q };
    S.m = other; v = tone(h2(s.id, line, 442)) * 0.8 - 0.1; k = 0.8;
  }
  const a = u - s.u0, b = s.u1 - u, c = z - s.z0, d = s.z1 - z;
  // (each stone's corners knocked off by its own measure; its edges chipped)
  const cut = 0.012 + 0.05 * h2(s.id, line, 443) ** 2, chip = 0.017 + 0.045 * mx(0, noise(u * 6, z * 6, 444) - 0.68) * 3, near = mn(a, b, c, d, (mn(a, b) + mn(c, d) - cut) * 0.7);
  if (near < chip) v = -1.05 * k - (d < chip && h2(s.id, line, 445) > 0.7 ? 0.4 : 0);
  else if (d < chip + 0.03) v += 0.5 * k; else if (c < chip + 0.022) v -= 0.4 * k; else if ((left ? a : b) < chip + 0.026) v += 0.32 * k;
  else {
    // (a hollow broken out of its face, a lit lower lip; the mason's own strokes on some)
    const g = h2(s.id, line, 446), hu = s.u0 + (0.25 + 0.5 * h2(s.id, line, 447)) * (s.u1 - s.u0), hz = s.z0 + (0.35 + 0.35 * h2(s.id, line, 448)) * (s.z1 - s.z0), q = Math.hypot((u - hu) * 0.8, (z - hz) * 1.25);
    if (g > 0.8 && q < 0.035 + 0.03 * noise(u * 14, z * 14, 449)) v -= 0.75; else if (g > 0.8 && q < 0.07 && z < hz) v += 0.4;
  }
  const hurt = tale.wound(line, u, z); if (hurt < 9) return hurt;
  const soot = tale.soot(line, u, z), moss = tale.moss(line, u, z), rime = tale.rime(line, u, z);
  if (soot > 0) v -= soot * (0.75 + 0.5 * noise(u * 5, z * 2.2, 450));
  if (moss > 0 && noise(u * 5, z * 5, 451) * 0.6 + (near < 0.045 ? 0.45 : 0) + 0.2 * noise(u * 14, z * 14, 452) > 1.12 - moss * 0.55) { S.m = leaf; return -1.0 + (noise(u * 11, z * 11, 453) > 0.55 ? 0.7 : -0.5); }
  if (rime > 0 && noise(u * 3.4 + z, z * 3.4 - u, 454) * 0.7 + (near < 0.04 ? 0.3 : 0) + 0.25 * noise(u * 16, z * 16, 455) > 1.15 - rime * 0.75) { S.m = snow; return -0.5 + (near < 0.04 ? 0.7 : 0); }
  return v;
}
/** Which side of which wall a dot of one is on, and where along it: [line, u, its ends]; null: its head, or a slope. */
export function sideOf(x: number, y: number, nx: number, ny: number): [number, number, Ends] | null {
  const side = nx > 0.8 ? 1 : nx < -0.8 ? 3 : ny > 0.8 ? 2 : ny < -0.8 ? 0 : -1;
  if (side < 0) return null;
  const u = side & 1 ? y : x, p = Math.round(side & 1 ? x : y), q = Math.floor(u), [i, j] = side === 0 ? [q, p] : side === 2 ? [q, p - 1] : side === 1 ? [p - 1, q] : [p, q], t = i >= 0 && j >= 0 && i < A.W && j < A.H ? tileOf(j * A.W + i) : null;
  return [lineOf(side as 0, p), u, t ? (side & 1 ? t.E : t.N) : FREE];
}
/** The head of a wall: true if it was one, its stuff and tone then set. `sun`: how squarely it lies to the night's light. */
export function headSkin(x: number, y: number, z: number, nx: number, ny: number, nz: number, sun: number, stone: number, snow: number): boolean {
  const w = whose(x, y, z, nx, ny, nz);
  if (!w) return false;
  if (w.snow) {
    // (blue where it turns from the light, white only where it faces it; under a crest the dark of its own fall)
    S.m = snow; S.v = 0.72 + mn(1.2, mx(-1.5, (sun - 0.6) * 3.2)); S.gloss = -1.45;
    return true;
  }
  if (nz < 0.55 && w.id !== -1) return false;
  S.m = stone;
  S.gloss = -1.4;
  S.v = w.id === -1 ? -0.4 + (h2(Math.floor(x * 9), Math.floor(y * 9), 460) - 0.5) * 1.2 : -0.3 + tone(h2(w.id, 3, 461)) * 0.9 + (w.edge < 0.05 ? 0.55 : 0) - (noise(x * 8, y * 8, 462) > 0.72 ? 0.8 : 0);
  return true;
}

// --- a wall that is whole: its coping ---
/** One stone of it: how far a place is from its nearest edge, its number, how far across the wall (0 to 1), whether it is one of a corner's. */
const K = { edge: 9, id: 0, w: 0, u: 0, wide: false };
function cope(t: Tile, i: number, j: number, x: number, y: number): void {
  const X = (t.n || t.s) && !(t.e && !t.w) && !(t.w && !t.e), one = (t.n && t.s) || (t.e && t.w), u = X ? x : y, v = X ? y - j : x - i, line = (X ? j : i) * 2 + (X ? 1 : 0);
  // (long flat stones laid right across; where the wall is wider than one of them, two rows)
  const at = (b: number): number => (b + (h2(b, line, 470) - 0.5) * 0.5) * 0.66;
  let b = Math.floor(u / 0.66); if (at(b) > u) b--; else if (at(b + 1) <= u) b++;
  const lo = X ? (t.w ? i : -99) : t.n ? j : -99, hi = X ? (t.e ? i + 1 : 99) : t.s ? j + 1 : 99, u0 = mx(at(b), lo), u1 = mn(at(b + 1), hi), row = one ? 0 : v < 0.5 ? 1 : 2;
  K.u = u - (u0 + u1) / 2; K.w = v; K.wide = !one; K.id = b * 31 + line * 7 + row;
  K.edge = mn(u - u0, u1 - u, row === 1 ? 0.5 - v : row === 2 ? v - 0.5 : 9);
}
/** The head of a wall that is whole (Skin.head): a coping, each of its stones laid by itself, a little out over the wall; one or two have lost a corner. */
export function copedAt(c: number, x: number, y: number, z: number, p: number, h: number): number {
  const t = tileOf(c);
  if (!t) return mx(p, z - h);
  const i = c % A.W, j = Math.floor(c / A.W), fx = x - i, fy = y - j, g = 0.05;
  p = mx((t.w ? 0 : -g) - fx, fx - 1 - (t.e ? 0 : g), (t.n ? 0 : -g) - fy, fy - 1 - (t.s ? 0 : g));
  if (z < h - 0.22) return p;
  const far = mx(p - 0.09, z - h - 0.1);
  if (far > 0.1) return far;
  cope(t, i, j, mn(i + 0.9999, mx(i, x)), mn(j + 0.9999, mx(j, y)));
  const top = h + 0.045 * (h2(K.id, 1, 471) - 0.5) + K.u * 0.05 * (h2(K.id, 2, 471) - 0.5), out = mn(t.n ? fy : 9, t.s ? 1 - fy : 9, t.w ? fx : 9, t.e ? 1 - fx : 9) + 0.055, near = mn(K.edge, out);
  const off = h2(K.id, 3, 471) > 0.8 ? mx(0, 0.17 - K.edge - out + 0.05 * noise(x * 11, y * 11, 472)) * 0.9 : 0;
  return mn(mx(p, z - h + 0.1), mx(p - 0.055, (z - top + mx(0, 0.045 - near) * 0.75 + off) * 0.85, h - 0.13 - z));
}
/** How such a stone looks from above: worn hollow in its middle, moss in the joint, a crack in one of eight. */
export function copeSkin(x: number, y: number, leaf: number): number {
  const i = Math.floor(x), j = Math.floor(y), t = tileOf(j * A.W + i);
  if (!t) return 0;
  cope(t, i, j, x, y);
  const s = h2(K.id, 4, 471), crack = K.u - (h2(K.id, 5, 471) - 0.5) * 0.3 - 0.1 * (noise(K.w * 7, K.id, 473) - 0.5) - (K.w - 0.5) * (h2(K.id, 6, 471) - 0.5) * 0.7;
  if (K.edge < 0.02) { if (noise(x * 3, y * 3, 474) > 0.62) { S.m = leaf; return -2.6; } return -1.7; }
  if (s > 0.87 && ab(crack) < 0.013) return -1.8;
  return (s - 0.5) * 1.0 + (K.edge < 0.055 ? 0.45 : 0) + (noise(x * 2.4, y * 2.4, 475) > 0.6 ? -0.45 : 0) + (noise(x * 9, y * 9, 476) > 0.76 ? -0.6 : 0) + (K.w > 0.3 && K.w < 0.7 && !K.wide ? 0.25 : 0);
}
