// LAND HEWN IN BLOCKS (land.ts `hew`: an option a place turns on after `shape`): the same benches, but every edge is what is left where blocks
// were taken out: right angles along the map's own two ways, a face in lifts each set back a little, blocks gone, proud or half pried out, some
// corners broken. Knows no place.
//   HOW: the levels of `shape` are told again rectangle by rectangle (`cutUp`: the bed as it was split, lines on quarters of a tile), so that a
//     slanting edge is a stair of unlike steps. From that a mask for each lift on a grid of eighths, each a little within the one under it, and the
//     distance to its edge (by the longer side, so that a corner stays a corner). Single blocks are boxes taken out of it or put to it, on
//     the very joints the skin draws (`course`).
//   THE FLOOR is under every spot one can walk on and goes past it by three tenths at most. What stands keeps under the height it had there.
import * as A from './world';
import { h2, noise } from './shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs, E = 8;
/** The beds of the stone: how high one is, above the floor and below it; how long the blocks of a bed are, and where its blocks begin. */
export const course = (z: number): number => (z < 0 ? 0.36 : 0.29);
export const blockLong = (q: number, right: boolean): number => 0.6 + h2(q, right ? 1 : 2, 61) * 0.35;
/** The heights the lifts have here, low to high (all on a bed's joint): three into the pit, two low ledges at the floor's edge, a kerb one block high, the cliffs. */
export const HEWN = [-4.68, -2.88, -1.44, -0.72, -0.36, 0.29, 1.45, 2.9, 4.35, 6.09, 8.12];
const FLOOR = 5; // (the first of them above the floor)

type Band = { hi: number; m: Uint8Array; d: Float32Array };
type Bit = { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; cut?: number[] };
export type Break = { x: number; y: number; z: number; foot: number; sx: number; sy: number; r: number };
export type Hewn = {
  near: (x: number, y: number, z: number) => number; rim: (x: number, y: number) => number; level: (x: number, y: number) => number; height: (x: number, y: number) => number;
  /** How far a spot of the floor is from the foot of what stands over it (tiles, to five). */
  foot: (x: number, y: number) => number;
  /** One more box taken out of it. */
  cut: (...b: number[]) => void;
  /** Corners that broke: where, how high, how high what lies before them is, which way they look. */
  breaks: Break[];
  /** Ledges out of the way with a wall behind them: a spot, its height, which way the wall looks (0 the lower right, 1 the lower left), how high it is. */
  ledges: { x: number; y: number; z: number; face: number; wall: number; r: number }[];
};
type Rect = { x0: number; y0: number; x1: number; y1: number; r: number };
/** The rectangle of the bed a spot is in: fields split and split again till none is longer than `most`, none shorter than `least`. */
function cutUp(x: number, y: number, fw: number, fh: number, most: number, least: number, seed: number): Rect {
  const row = Math.floor(y / fh), sh = Math.floor(h2(row, 5, seed) * fw * 4) / 4, i = Math.floor((x + sh) / fw);
  let q = { x0: i * fw - sh, y0: row * fh, x1: (i + 1) * fw - sh, y1: (row + 1) * fh };
  for (let n = 0; n < 6; n++) {
    const w = q.x1 - q.x0, h = q.y1 - q.y0, a = Math.round(q.x0 * 4), b = Math.round(q.y0 * 4), l = mx(w, h);
    if (l <= most && (l < least * 2 || h2(a, b, seed + 1 + n) < 0.6)) break;
    const c = mx(least, mn(l - least, Math.round((0.3 + 0.4 * h2(a, b, seed + 11 + n)) * l * 4) / 4));
    if (w >= h) (x < q.x0 + c ? (q = { ...q, x1: q.x0 + c }) : (q = { ...q, x0: q.x0 + c })); else (y < q.y0 + c ? (q = { ...q, y1: q.y0 + c }) : (q = { ...q, y0: q.y0 + c }));
  }
  return { ...q, r: h2(Math.round(q.x0 * 4), Math.round(q.y0 * 4), seed + 31) };
}

const box = (right: boolean, P: number, c0: number, c1: number, z0: number, z1: number, w0: number, w1: number): Bit => (right ? { x0: P + w0, x1: P + w1, y0: c0, y1: c1, z0, z1 } : { y0: P + w0, y1: P + w1, x0: c0, x1: c1, z0, z1 });
/** The rim over a pit: fields of six tiles, two in five of them long slabs laid side by side (with one block gone out of each), the rest cut up small and
 *  large, so that no two steps along it are alike. */
type Slab = Rect & { long: boolean; gap: number };
function rimPiece(x: number, y: number): Slab {
  const i = Math.floor(x / 6), j = Math.floor((y + i * 2.25) / 6), r = h2(i, j, 401), x0 = i * 6, y0 = j * 6 - i * 2.25;
  if (r < 0.4) {
    const turned = r < 0.2, u = turned ? y - y0 : x - x0, v = turned ? x - x0 : y - y0, B = [0, 1.5, 2.5, 4.5, 6], n = v < 1.5 ? 0 : v < 2.5 ? 1 : v < 4.5 ? 2 : 3, q = h2(i * 4 + n, j, 402);
    void u;
    return { ...(turned ? { x0: x0 + B[n], x1: x0 + B[n + 1], y0, y1: y0 + 6 } : { x0, x1: x0 + 6, y0: y0 + B[n], y1: y0 + B[n + 1] }), r: q, long: true, gap: 1 + Math.floor(h2(i * 4 + n, j, 403) * 14) / 4 };
  }
  return { ...cutUp(x, y, 6, 6, 3.25, 0.75, 411), long: false, gap: 0 };
}
/** `lev`: the levels of shape by halves of a tile (its own numbers: 0 to 2 below the floor, 3 the shelf, 4 on the cliffs); `most`: how high it may be there; `keep`: where no single block is touched; `bright`: where the light falls (there the rim's big pieces go); `loose`: how many single blocks are gone or proud (1 a quarry's; natural rock a third of that). */
export function hew(lev: Int8Array, w2: number, most: (x: number, y: number) => number, onFloor: (x: number, y: number) => boolean, keep: (x: number, y: number) => boolean, bright: (x: number, y: number) => boolean, loose = 1): Hewn {
  const W = A.W * E, H = A.H * E, N = W * H;
  /** How many cells to the nearest that is set (by the longer side), to 40. */
  const far = (m: Uint8Array, on: number): Uint8Array => {
    const o = new Uint8Array(N);
    for (let c = 0; c < N; c++) o[c] = m[c] === on ? 0 : 40;
    for (let j = 1; j < H; j++) for (let c = j * W + 1; c < j * W + W - 1; c++) { const v = o[c]; if (v) o[c] = mn(v, 1 + mn(o[c - 1], o[c - W], o[c - W - 1], o[c - W + 1])); }
    for (let j = H - 2; j >= 0; j--) for (let c = j * W + W - 2; c > j * W; c--) { const v = o[c]; if (v) o[c] = mn(v, 1 + mn(o[c + 1], o[c + W], o[c + W - 1], o[c + W + 1])); }
    return o;
  };
  // --- the floor: every spot of the walk; where a tile is cut across, its three quarters
  const walk = new Uint8Array(N), F = new Uint8Array(N);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const c = j * W + i;
    if (onFloor((i + 0.5) / E, (j + 0.5) / E)) { walk[c] = 1; F[c] = 1; }
  }
  for (let j = 0; j < H; j += 4) for (let i = 0; i < W; i += 4) {
    let n = 0;
    for (let q = 0; q < 16; q++) n += walk[(j + (q >> 2)) * W + i + (q & 3)];
    if (n) for (let q = 0; q < 16; q++) F[(j + (q >> 2)) * W + i + (q & 3)] = 1;
  }
  // --- the levels, told again rectangle by rectangle
  const T = new Int8Array(N).fill(-1), seen = new Map<string, number>(), caps = new Map<string, number>(), rims = new Map<string, number>();
  const heightOk = (k: number, cap: number): number => { while (k > FLOOR && HEWN[k] > cap) k--; return k; };
  for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) {
    const x = (i + 1) / E, y = (j + 1) / E, R = cutUp(x, y, 6, 5, 3.5, 1.25, 201), key = `${R.x0},${R.y0}`;
    let k = seen.get(key);
    if (k === undefined) {
      const L: number[] = [];
      let floor = 0, all = 0, slant = false;
      for (let b = R.y0 + 0.25; b < R.y1; b += 0.5) for (let a = R.x0 + 0.25; a < R.x1; a += 0.5) {
        const p = Math.floor(a * 2), q = Math.floor(b * 2);
        if (p < 0 || q < 0 || p >= w2 || q * w2 + p >= lev.length) continue;
        all++;
        if (F[Math.floor(b * E) * W + Math.floor(a * E)]) { floor++; continue; }
        L.push(lev[q * w2 + p]);
      }
      for (let b = Math.floor(R.y0 - 0.5); b < R.y1 + 0.5; b++) for (let a = Math.floor(R.x0 - 0.5); a < R.x1 + 0.5; a++) if (A.cutAt(a, b) && !A.isFloor(a, b)) slant = true;
      const cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2, take = slant || noise(cx * 0.21, cy * 0.21, 202) > 0.58, part = floor / mx(1, all);
      L.sort((a, b) => a - b);
      k = L.length ? L[L.length >> 1] : -1;
      if (k >= 0) k = k < 3 ? k : k + 2;
      // (a block that lay half over the floor's edge is out: a kerb is left of it)
      if (take && part > 0.3 && k > FLOOR) k = FLOOR;
      seen.set(key, k);
    }
    // (where it goes down: what lay half over the edge is a kerb, or gone two blocks deep, or gone whole)
    if (k >= 0 && k < FLOOR) {
      const P = rimPiece(x, y), kp = `${P.x0},${P.y0}`;
      let v = rims.get(kp);
      if (v === undefined) {
        let n = 0, all = 0;
        for (let b = P.y0 + 0.25; b < P.y1; b += 0.5) for (let a = P.x0 + 0.25; a < P.x1; a += 0.5) { all++; n += F[Math.floor(b * E) * W + Math.floor(a * E)] ?? 0; }
        const part = n / mx(1, all), sun = bright((P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2), big = mx(P.x1 - P.x0, P.y1 - P.y0) > 1.6;
        v = part < 0.14 ? -1 : P.r < (sun ? (big ? 0.76 : 0.34) : big ? 0.68 : 0.4) ? FLOOR : P.r < 0.9 ? 3 : -1;
        rims.set(kp, v);
      }
      if (v >= 0) { const u = P.x1 - P.x0 > P.y1 - P.y0 ? x - P.x0 : y - P.y0; k = P.long && v === FLOOR && u > P.gap && u < P.gap + 0.75 ? 3 : mx(k, v); }
    }
    // (how high it may be is asked of a smaller piece of it: the lowest that any spot of that may have)
    if (k > FLOOR) {
      const P = cutUp(x, y, 4, 4, 2, 0.75, 171), kp = `${P.x0},${P.y0}`;
      let cap = caps.get(kp);
      if (cap === undefined) { cap = 99; for (let b = P.y0 + 0.25; b < P.y1; b += 0.5) for (let a = P.x0 + 0.25; a < P.x1; a += 0.5) if (!F[Math.floor(b * E) * W + Math.floor(a * E)]) cap = mn(cap, most(a, b)); caps.set(kp, cap); }
      k = heightOk(k, cap);
    }
    for (let q = 0; q < 4; q++) { const c = (j + (q >> 1)) * W + i + (q & 1); if (!F[c]) T[c] = k; }
  }
  // --- the lifts, each a mask
  const G = (seed: number, a: number, b: number): Uint8Array => { // (how many eighths a stretch of this lift is set back: a to b)
    const o = new Uint8Array(N), was = new Map<number, number>();
    for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) {
      const key = (j >> 1) * W + (i >> 1);
      let v = was.get(key);
      if (v === undefined) { const R = cutUp((i + 1) / E, (j + 1) / E, 8, 8, 5, 2, seed); was.set(key, (v = a + Math.floor(R.r * (b - a + 0.999)))); }
      for (let q = 0; q < 4; q++) o[(j + (q >> 1)) * W + i + (q & 1)] = v;
    }
    return o;
  };
  const back = [G(211, 0, 1), G(211, 1, 2), G(251, 0, 2)], bands: Band[] = [];
  const signed = (m: Uint8Array): Float32Array => { const p = far(m, 1), q = far(m, 0), d = new Float32Array(N); for (let c = 0; c < N; c++) d[c] = (m[c] ? 0.5 - q[c] : p[c] - 0.5) / E; return d; };
  const put = (hi: number, m: Uint8Array): Uint8Array => { bands.push({ hi, m, d: signed(m) }); return m; };
  // (up from the floor)
  let under: Uint8Array | null = null, low = 0;
  for (let k = FLOOR; k < HEWN.length; k++) {
    let M: Uint8Array = new Uint8Array(N);
    for (let c = 0; c < N; c++) M[c] = T[c] >= k ? 1 : 0;
    if (k > FLOOR) { const a = far(M, 0), s = new Uint8Array(N); for (let c = 0; c < N; c++) s[c] = a[c] > 2 ? 1 : 0; const b = far(s, 1); const o = new Uint8Array(N); for (let c = 0; c < N; c++) o[c] = M[c] && b[c] <= 2 ? 1 : 0; M = o; }
    const n = k === FLOOR ? 1 : Math.round((HEWN[k] - low) / 0.72);
    for (let i = 1; i <= n; i++) {
      const hi = i === n ? HEWN[k] : low + Math.round(((HEWN[k] - low) * i) / n / 0.29) * 0.29, m = new Uint8Array(N);
      if (under) { const a = far(under, 0), g = back[i === 1 ? 2 : i & 1]; for (let c = 0; c < N; c++) m[c] = M[c] && a[c] > g[c] ? 1 : 0; } else m.set(M);
      under = put(hi, m);
    }
    low = HEWN[k];
  }
  // (the floor itself, its lip out a hand's breadth here and there where nothing stands before it; and down from it)
  {
    const d = far(walk, 1), g = back[2], m = new Uint8Array(N);
    for (let c = 0; c < N; c++) m[c] = F[c] || T[c] >= FLOOR || (d[c] <= g[c] && d[c] <= 2) ? 1 : 0;
    under = put(0, m);
    const steps = [-0.36, -0.72, -1.44, -2.16, -2.88, -3.6, -4.68];
    steps.forEach((hi, n) => {
      const a = far(under!, 1), s = new Uint8Array(N), v = back[(n + 1) % 3];
      for (let c = 0; c < N; c++) s[c] = a[c] <= v[c] || (T[c] >= 0 && HEWN[T[c]] >= hi - 0.01) ? 1 : 0;
      under = put(hi, s);
    });
  }
  bands.sort((a, b) => a.hi - b.hi);
  const top = new Int8Array(N).fill(-1);
  bands.forEach((b, n) => { for (let c = 0; c < N; c++) if (b.m[c]) top[c] = n; });
  const cell = (x: number, y: number): number => { const i = Math.floor(x * E), j = Math.floor(y * E); return i < 1 || j < 1 || i >= W - 1 || j >= H - 1 ? -1 : j * W + i; };
  const height = (x: number, y: number): number => { const c = cell(x, y); return c < 0 || top[c] < 0 ? -99 : bands[top[c]].hi; };

  // --- single blocks, on the joints the skin draws
  const bits: Bit[][] = [], breaks: Break[] = [], ledges: Hewn['ledges'] = [];
  const lay = (b: Bit): void => { for (let j = Math.floor(b.y0 - 0.3); j <= Math.floor(b.y1 + 0.3); j++) for (let i = Math.floor(b.x0 - 0.3); i <= Math.floor(b.x1 + 0.3); i++) (bits[j * A.W + i] ??= []).push(b); };
  bands.forEach((b, n) => {
    const lo = n ? bands[n - 1].hi : A.FOOT;
    if (b.hi < -3 || b.hi === 0) return;
    for (const right of [true, false]) {
      // (right: a face that looks to the lower right, its line x = p, along y)
      const step = right ? 1 : W, go = right ? W : 1;
      for (let p = 1; p < (right ? W : H) - 1; p++) for (let u = 1; u < (right ? H : W) - 1; u++) {
        const c0 = u * go + p * step;
        if (!b.m[c0] || b.m[c0 + step] || (b.m[c0 - go] && !b.m[c0 - go + step])) continue;
        let e = u;
        for (let c = c0; b.m[c] && !b.m[c + step]; c += go) e++;
        const P = (p + 1) / E, a0 = u / E, a1 = e / E, co = course(b.hi - 0.01);
        for (let q = Math.floor((lo + 0.01) / co + 40); q < Math.round(b.hi / co + 40); q++) {
          const wide = blockLong(q, right), z0 = (q - 40) * co, z1 = z0 + co, atTop = z1 > b.hi - 0.02;
          for (let i = Math.floor(a0 / wide + (q & 1) * 0.5); ; i++) {
            const s0 = (i - (q & 1) * 0.5) * wide, s1 = s0 + wide;
            if (s0 > a1) break;
            const f0 = mx(s0, a0), f1 = mn(s1, a1), mid = (f0 + f1) / 2, r = h2(i + 700, q + p * 3, right ? 221 : 222);
            const X = right ? P : mid, Y = right ? mid : P;
            if (f1 - f0 < 0.3 || keep(X, Y)) continue;
            const group = noise(X * 0.32, Y * 0.32, 223);
            if (ab(b.hi - 0.29) < 0.01) continue; // (the kerb stays whole: what lies as high as the floor is floor)
            if (atTop && b.hi > -1 && r < (group > 0.6 ? 0.4 : 0.02) * loose) lay({ ...box(right, P, f0 - 0.01, f1 + 0.01, z0 - 0.005, z1, -0.36 - r * 0.6, 0.02), z1: z1 + 0.02, cut: [0, 0, 0, 9] });
            else if (!atTop && f1 - f0 > 0.5 && z0 > 0.2 && r > 1 - 0.025 * loose) lay({ ...box(right, P, f0 - 0.01, f1 + 0.01, z0 - 0.005, z1 + 0.005, -0.5, 0.02), cut: [0, 0, 0, 9] });
            else if (f1 - f0 > 0.5 && z0 > 0.2 && r > 1 - 0.045 * loose) lay(box(right, P, f0, f1, z0, z1, -0.2, r > 1 - 0.035 * loose ? 0.09 : 0.2));
          }
        }
      }
    }
    // (corners that broke where they should have split)
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const c = j * W + i;
      if (!b.m[c]) continue;
      for (const sx of [1, -1]) for (const sy of [1, -1]) {
        if ((sx < 0 && sy < 0) || b.m[c + sx] || b.m[c + sy * W] || b.m[c + sx + sy * W]) continue;
        const x = (i + (sx > 0 ? 1 : 0)) / E, y = (j + (sy > 0 ? 1 : 0)) / E, r = h2(i, j, 231 + n);
        if (r > 0.3 * mn(1, loose * 2) || keep(x, y) || ab(height(x - sx * 0.3, y - sy * 0.3) - b.hi) > 0.01) continue; // (only where nothing stands on it: one over another they are a row of teeth)
        const s = 0.2 + 1.1 * r, dz = mn(b.hi - lo, 0.4 + r * 1.6), k = 0.55 * s;
        lay({ x0: sx > 0 ? x - s : x - 0.01, x1: sx > 0 ? x + 0.01 : x + s, y0: sy > 0 ? y - s : y - 0.01, y1: sy > 0 ? y + 0.01 : y + s, z0: b.hi - dz, z1: b.hi + 0.02, cut: [sx, sy, k / dz, s - k * 0.4 - (sx * x + sy * y) - (k / dz) * b.hi] });
        if (sx > 0 && sy > 0) breaks.push({ x, y, z: b.hi, foot: height(x + 0.12, y + 0.12), sx, sy, r: r / 0.3 });
      }
    }
  });
  // --- ledges with a wall behind them, out of the way
  for (let j = 4; j < H - 8; j += 2) for (let i = 4; i < W - 8; i += 2) {
    const c = j * W + i, z = top[c] < 0 ? -99 : bands[top[c]].hi;
    if ((ab(z - 0.29) > 0.01 && ab(z + 0.72) > 0.01) || T[c] < 0) continue;
    let ok = true;
    for (let q = 0; q < 4 && ok; q++) for (let p = 0; p < 5; p++) if (top[c + q * W + p] !== top[c]) ok = false;
    if (!ok) continue;
    const px = height((i - 1.5) / E, (j + 2) / E), py = height((i + 2.5) / E, (j - 1.5) / E), wall = mx(px, py) - z;
    ledges.push({ x: (i + 2.5) / E, y: (j + 2) / E, z, face: px > py ? 0 : 1, wall, r: h2(i, j, 241) });
  }

  const at = (d: Float32Array, x: number, y: number): number => {
    const u = x * E - 0.5, v = y * E - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, c = j * W + i;
    return (d[c] * (1 - a) + d[c + 1] * a) * (1 - b) + (d[c + W] * (1 - a) + d[c + W + 1] * a) * b;
  };
  return {
    breaks, ledges, height,
    foot: (x, y) => { const c = cell(x, y); return c < 0 ? 9 : at(bands.find((b) => b.hi > 0.5)!.d, x, y); },
    cut: (x0, y0, z0, x1, y1, z1) => lay({ x0, y0, z0, x1, y1, z1, cut: [0, 0, 0, 9] }),
    level: (x, y) => { const c = cell(x, y); if (c < 0 || top[c] < 0) return -1; const h = bands[top[c]].hi; let k = 0; while (k < HEWN.length - 1 && HEWN[k + 1] <= h + 0.01) k++; return k <= 4 ? mn(2, k) : k - 2; },
    rim: (x, y) => { const c = cell(x, y); return c < 0 || top[c] < 0 ? 9 : at(bands[top[c]].d, x, y); },
    near: (x, y, z) => {
      if (cell(x, y) < 0) return 0.9;
      let d = 9;
      for (let n = bands.length - 1; n >= 0; n--) { const h = z - bands[n].hi; if (h >= d) break; const t = mx(at(bands[n].d, x, y), h); if (t < d) d = t; }
      const L = bits[Math.floor(y) * A.W + Math.floor(x)];
      if (L) for (const b of L) {
        let e = mx(b.x0 - x, x - b.x1, b.y0 - y, y - b.y1, b.z0 - z, z - b.z1);
        if (!b.cut) { if (e < d) d = e; continue; }
        if (b.cut[0]) e = mx(e, -(b.cut[0] * x + b.cut[1] * y + b.cut[2] * z + b.cut[3]) * 0.66);
        if (-e > d) d = -e;
      }
      return mx(d, A.FOOT - z);
    },
  };
}
