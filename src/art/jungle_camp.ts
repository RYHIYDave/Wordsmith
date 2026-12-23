// THE LOGGING CAMP, the first floor of the jungle: its ground, its leaves, its light, its water and smoke, and the great things that stand
// there (trunks, stumps, stacks, the mill and its wheel, the log slide, the cart). Pictures only (tools/jungle_look.ts).
// The light: a yellow sun over the forest, from the upper left. What lies in the shade is blue; the camp is raw orange wood.
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Cone, Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, dot3, hash, len3, lerp, lerp3, mod, shadeOf, vnoise } from './jungle_kit';
import type { Canvas } from './jungle_kit';

export type RGB = readonly [number, number, number];
export const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const R = (...s: string[]): readonly RGB[] => s.map(hex);
/** How far a shadow runs over the ground for every one of height. */
export const CAST = [1.05, 0.34] as const;
const MUD = R('#2e1b2a', '#4a2a2e', '#6b3d30', '#8e5636', '#b47844', '#d8a262', '#f3cd92');
const MUDS = R('#141330', '#211d42', '#332b55', '#483a60', '#62506a');
const DUST = R('#7a4028', '#ad632c', '#d98c3a', '#f3b95e', '#ffe09a');
const DUSTS = R('#352a52', '#50405f', '#6e5468', '#8b6c6e');
const MOSS = R('#0a1426', '#0f2230', '#16352c', '#24502c', '#42732c', '#7c9e34', '#c2cc50');
const MOSSS = R('#070b1c', '#0b1428', '#0f2033', '#17303a');
const WATER = R('#12163a', '#1e2655', '#313c74', '#505a96', '#8184b8', '#bdb4d4', '#f6dfc4');
/** LEAVES: black depth, blue shade, green, yellow where the light comes through; and the sky lying on the wet ones. */
export const LEAF = R('#060a18', '#0a1530', '#0f2a3a', '#17452f', '#2b672c', '#5b8f2e', '#a4bd3a', '#ecdf66');
const STEAM = R('#5a6c8c', '#a4a88c', '#e0d08c', '#fff0b0');
const SHEEN = R('#5c6cae', '#a3aee4', '#e4e6fa');

const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const smooth = (t: number): number => t * t * (3 - 2 * t);
export const step = (a: number, b: number, v: number): number => smooth(clamp((v - a) / (b - a)));
const rnd = (x: number, y: number, s: number): number => hash(x * 0.731 + 11.3, y * 0.917 + 3.7, s);
export function vn(x: number, y: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  const a = rnd(i, j, s), b = rnd(i + 1, j, s), c = rnd(i, j + 1, s), d = rnd(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dither = (x: number, y: number): number => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;

export class Scene {
  readonly rgb: Uint8ClampedArray;
  readonly z: Float32Array;
  readonly dark: Uint8Array;
  /** The shade of something great that falls: it lies on whoever stands in it too. */
  deep: Uint8Array | null = null;
  constructor(readonly w: number, readonly h: number) {
    this.rgb = new Uint8ClampedArray(w * h * 4);
    this.z = new Float32Array(w * h).fill(-Infinity);
    this.dark = new Uint8Array(w * h);
  }
  put(x: number, y: number, c: RGB, a = 1): void {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const o = (y * this.w + x) * 4;
    for (let k = 0; k < 3; k++) this.rgb[o + k] = this.rgb[o + k] * (1 - a) + c[k] * a;
    this.rgb[o + 3] = 255;
  }
  shade(x: number, y: number): void {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.dark[y * this.w + x] = 1;
  }
  at(x: number, y: number, near: number, c: RGB, a = 1): void {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const k = y * this.w + x;
    if (near < this.z[k]) return;
    if (a > 0.6) this.z[k] = near;
    this.put(x, y, c, a);
  }
}

// ------------------------------------------------------------------------------------------------ WHAT IS SCULPTED, LAID IN
export interface Placed { d: Drawn; ax: number; ay: number; x: number; y: number; lift?: number; sink?: number; fog?: number; cast?: boolean; sunlit?: boolean }
const nearOf = (p: Drawn, k: number, sy: number): number => {
  const z = p.z, w = p.px.w;
  if (Number.isFinite(z[k])) return z[k];
  const n = Math.max(z[k + 1] ?? -Infinity, z[k - 1] ?? -Infinity, z[k + w] ?? -Infinity, z[k - w] ?? -Infinity) - 0.5;
  return Number.isFinite(n) ? n : 1.5 * sy;
};
export function castOf(S: Scene, p: Placed): void {
  const { px } = p.d, up = p.lift ?? 0;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const k = y * px.w + x;
    if (!px.d[k * 4 + 3]) continue;
    const sy = y - p.ay, h0 = Math.max(0, (nearOf(p.d, k, sy) - 1.5 * sy) / 2), g = sy + h0, h = h0 + up;
    const X = p.x + x - p.ax + h * CAST[0], Y = p.y + g + h * CAST[1];
    for (let j = 0; j < 2; j++) for (let i = -1; i < 2; i++) S.shade(X + i, Y + j);
  }
}
/** `fog`: how far it goes into the blue of the forest's depth. */
export function lay(S: Scene, p: Placed, haze: RGB = [12, 24, 46]): void {
  const { px } = p.d, base = 1.5 * p.y, fog = p.fog ?? 0, lift = p.lift ?? 0;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const k = y * px.w + x;
    if (!px.d[k * 4 + 3]) continue;
    const sy = y - p.ay, n = nearOf(p.d, k, sy), X = p.x + x - p.ax, Y = p.y + sy;
    if (p.sink !== undefined && (n - 1.5 * sy) / 2 < p.sink * (0.5 + vn(X / 9, Y / 9, 61))) continue;
    const c: [number, number, number] = [px.d[k * 4], px.d[k * 4 + 1], px.d[k * 4 + 2]];
    if (fog) for (let i = 0; i < 3; i++) c[i] += (haze[i] - c[i]) * fog;
    if (S.deep && !p.sunlit) {
      // (from this dot along the sun's way down to the ground: is that in the great shade?)
      const h = Math.max(0, (n - 1.5 * sy) / 2) + lift, gx = Math.round(X + h * CAST[0]), gy = Math.round(Y + Math.max(0, (n - 1.5 * sy) / 2) + h * CAST[1]);
      if (gx >= 0 && gy >= 0 && gx < S.w && gy < S.h && S.deep[gy * S.w + gx]) { c[0] = c[0] * 0.6 + 14; c[1] = c[1] * 0.6 + 11; c[2] = c[2] * 0.68 + 30; }
    }
    S.at(X, Y - lift, n + base + lift * 0.5, c);
  }
}
export function over(S: Scene, d: Uint8Array | Uint8ClampedArray, w: number, h: number, x0: number, y0: number, footY: number | null): void {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4, a = d[o + 3] / 255;
    if (a < 0.01) continue;
    const c: RGB = [d[o], d[o + 1], d[o + 2]];
    if (footY === null) S.put(x + x0, y + y0, c, a);
    else S.at(x + x0, y + y0, 1.5 * footY + 0.5 * Math.max(0, footY - y - y0) + 2, c, a);
  }
}
export function oval(S: Scene, x: number, y: number, r: number): void {
  for (let j = -r / 2; j <= r / 2; j++) for (let i = -r; i <= r; i++) {
    const q = Math.hypot(i / r, j / (r / 2));
    if (q < 1 && 1 - q > (dither(Math.round(x + i), Math.round(y + j)) + 0.5) * 0.7) S.put(x + i, y + j, MUDS[0], 0.6);
  }
}

// ------------------------------------------------------------------------------------------------ THE GROUND
export interface Land {
  /** How far a place is out of the forest (picture dots; less than 0 in it). */
  out: (x: number, y: number) => number;
  /** How far a place is out of the river (less than 0 in it). */
  bank: (x: number, y: number) => number;
  /** The ways the sledges went: lines over the ground. */
  ruts: readonly (readonly (readonly [number, number])[])[];
  /** Heaps of sawdust: x, y, how wide. */
  dust: readonly (readonly [number, number, number])[];
  pools: readonly (readonly [number, number, number])[];
  /** Where the chips lie, if not strewn evenly: in drifts (x, y, how wide) and along the ruts. Without it, as ever. */
  drifts?: readonly (readonly [number, number, number])[];
}
const toLine = (x: number, y: number, L: readonly (readonly [number, number])[]): number => {
  let m = 1e9;
  for (let i = 0; i + 1 < L.length; i++) {
    const ax = L[i][0], ay = L[i][1] * 2, bx = L[i + 1][0] - ax, by = L[i + 1][1] * 2 - ay, px = x - ax, py = y * 2 - ay;
    const t = clamp((px * bx + py * by) / (bx * bx + by * by)), d = Math.hypot(px - bx * t, py - by * t);
    if (d < Math.abs(m)) m = d * (px * by - py * bx < 0 ? -1 : 1);
  }
  return m;
};
/** (a way with no corner in it) */
function bent(P: readonly (readonly [number, number])[]): [number, number][] {
  const o: [number, number][] = [];
  for (let i = 0; i + 1 < P.length; i++) for (let q = 0; q < 7; q++) {
    const t = q / 7, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    const f = (k: 0 | 1): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
    o.push([f(0), f(1)]);
  }
  o.push([...P[P.length - 1]] as [number, number]);
  return o;
}
export function paintGround(S: Scene, L: Land): void {
  const ways = L.ruts.map(bent);
  const W = S.w + 4, H = S.h + 4;
  const hgt = new Float32Array(W * H), wet = new Float32Array(W * H), rut = new Float32Array(L.drifts ? W * H : 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let h = 7 * vn(x / 74, y / 37, 1) + 3.4 * vn(x / 24, y / 12, 2) + 1.7 * vn(x / 8, y / 4, 3) + 0.7 * vn(x / 3, y / 1.7, 4), w = 0;
    ways.forEach((r, i) => {
      const d = toLine(x, y, r) + 13 * (vn(x / 40, y / 20, 20 + i) - 0.5);
      if (Math.abs(d) > 46) return;
      // (two runners' tracks, their mud pressed up beside them, trodden between)
      const t = Math.abs(Math.abs(d) - 17), deep = 0.55 + 0.7 * vn(x / 60 + i * 9, y / 30, 24);
      const cut = 1 - step(3.4, 7.5, t);
      h += -cut * 6 * deep + 2.6 * (1 - step(0, 5, Math.abs(t - 9.5))) - 1.4 * step(12, 4, Math.abs(d));
      // (water stands in them only here and there)
      if (L.drifts) rut[y * W + x] = Math.max(rut[y * W + x], step(9, 2, t) * step(0.5, 0.72, vn(x / 38 + i * 7, y / 19, 33)));
      w = Math.max(w, cut * (vn(x / 52 + i * 5, y / 26, 28) > 0.55 ? deep : 0.42));
    });
    for (const [px, py, r] of L.pools) { const q = 1 - Math.hypot((x - px) / r, ((y - py) * 2) / r) + (vn(x / 17, y / 8, 26) - 0.5) * 0.7; if (q > 0) { h -= Math.min(4, q * 14); w = Math.max(w, 0.62 + q); } }
    hgt[y * W + x] = h; wet[y * W + x] = w;
  }
  for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
    const i = y * W + x, dt = dither(x, y);
    const hx = hgt[i + 2] - hgt[Math.max(0, i - 1)], hy = hgt[Math.min(W * H - 1, i + W)] - hgt[Math.max(0, i - W)];
    const sun = -hx * 0.24 - hy * 0.3 * -1 * 0.9;
    const bk = L.bank(x, y);
    const o = L.out(x, y) + (vn(x / 21, y / 10, 5) - 0.5) * 46 + (vn(x / 6, y / 3, 6) - 0.5) * 16;
    // (the giants' shade lies out over the camp in bars and spots, less of it the further out)
    const spot = vn((x - y * 1.7) / 46, (y * 2 + x * 0.35) / 60, 7) * 0.65 + vn(x / 15, y / 8, 8) * 0.35;
    const shut = S.dark[y * S.w + x] === 1 || (o < 190 && spot > 0.5 + step(-60, 190, o) * 0.26);
    let c: RGB;
    if (bk < 0) { c = waterAt(x, y, bk, shut); S.put(x, y, c); continue; }
    if (o < 0) {
      const n = vn(x / 9, y / 4, 9) * 0.6 + vn(x / 3, y / 2, 10) * 0.4;
      const k = (shut ? 1.0 : 4.1) + (n - 0.5) * 3 + sun * 0.8 - step(0, 260, -o) * 1.6 + dt * 0.6;
      c = shut ? MOSSS[clamp(Math.round(k), 0, 3)] : MOSS[clamp(Math.round(k), 0, 6)];
    } else {
      // THE MUD: churned, wet; the sky in its water; dust and chips of the saws over it
      let dust = 0;
      for (const [px, py, r] of L.dust) dust = Math.max(dust, 1.1 - Math.hypot(x - px, (y - py) * 2) / r);
      const fl = vn(x / 13, y / 6, 11) * 0.6 + vn(x / 4, y / 2.4, 12) * 0.4;
      const w = wet[i], hh = hgt[i];
      const pool = w > 0.5 && hh < 6.4 + w * 1.5 - (vn(x / 30, y / 15, 13) - 0.5) * 7;
      if (pool) {
        const g = vn(x / 34, y / 2.6, 14) + 0.25 * vn(x / 9, y / 1.6, 15);
        const k = shut ? 0.9 + g * 1.7 : 1.5 + g * 3.3 + (g > 0.78 ? 0.8 : 0);
        c = WATER[clamp(Math.round(k + dt * 0.6), 0, 6)];
        const lip = hgt[Math.max(0, i - W)] - hh;
        if (lip > 0.7) c = WATER[lip > 1.6 ? 0 : 1];
      } else if (dust > 0 && fl < 0.18 + dust * 0.95) {
        const k = 2.2 + sun * 1.1 + (fl - 0.4) * 2.4 + dt * 0.7;
        c = shut ? DUSTS[clamp(Math.round(k - 0.6), 0, 3)] : DUST[clamp(Math.round(k), 0, 4)];
      } else {
        const k = 3.0 + sun * 1.25 + (vn(x / 90, y / 45, 16) - 0.5) * 2 - w * 0.9 + dt * 0.62;
        c = shut ? MUDS[clamp(Math.round(k * 0.62 + 0.1), 0, 4)] : MUD[clamp(Math.round(k), 0, 6)];
        // (chips of raw wood trodden in; tufts still green at the forest's edge)
        const chip = rnd(Math.floor(x / 3 + y * 0.5), Math.floor(y / 2), 17);
        let many = 0.986 - 0.02 * Math.max(0, dust + 0.6);
        if (L.drifts) {
          let a = rut[i] * 0.8;
          for (const [px, py, r] of L.drifts) a = Math.max(a, 1.15 - Math.hypot(x - px, (y - py) * 2) / r - (vn(x / 16, y / 7, 34) - 0.5) * 1.3);
          many = a > 0 ? 1 - 0.2 * Math.min(1, a) * Math.min(1, a) - 0.004 : 0.9992;
        }
        if (chip > many) c = shut ? DUSTS[2] : DUST[3 + (x & 1)];
        else if (o < 70 && vn(x / 5, y / 3, 18) > 0.62 + o / 170) c = shut ? MOSSS[2] : MOSS[clamp(Math.round(3.6 + sun + dt), 2, 5)];
        else if (!L.drifts && !shut && k > 3.4 && rnd(x, y, 19) > 0.985) c = MUD[6];
      }
      if (bk < 16) { const e = bk / 16 + (vn(x / 7, y / 4, 27) - 0.5) * 0.8; if (e < 0.35) c = shut ? MUDS[1] : e < 0.1 ? MUD[0] : MUD[1]; }
    }
    S.put(x, y, c);
  }
}
/** The river: one brown-violet sheet running down and right, the sky lying on it in long broken pieces; foam only as torn dots at its banks. */
function waterAt(x: number, y: number, bank: number, shut: boolean): RGB {
  const u = x * 0.8 + y * 0.8, v = y - x * 0.5, dt = dither(x, y);
  const w = vn(u / 46, v / 4.5, 31) * 0.55 + vn(u / 15, v / 2.2, 32) * 0.45;
  let k = 1.3 + w * 3.7 + (w > 0.62 ? 1.1 : 0) + dt * 0.55;
  if (shut) k = k * 0.5;
  const e = -bank;
  if (e < 5 + 5 * vn(x / 9, y / 5, 33)) k -= 1.3;
  else if (e < 12 && vn(u / 5, v / 1.7, 34) > 0.68) return shut ? WATER[3] : WATER[6];
  return WATER[clamp(Math.round(k), 0, shut ? 3 : 6)];
}

// ------------------------------------------------------------------------------------------------ LEAVES
/** ONE LEAF, from its stalk's end along `a` (radians on the picture), its tip bowed by `droop`; `tone` 0 the black depth to 7 the sun through it. */
export function leaf(S: Scene, x: number, y: number, a: number, len: number, wide: number, tone: number, near: number, droop = 0.5, seed = 1, notch = 0): void {
  let X = x, Y = y;
  const wet = hash(seed, 3, 5);
  const n = Math.ceil(len * 1.4);
  for (let i = 0; i <= n; i++) {
    const t = i / n, b = a + (Math.cos(a) >= 0 ? 1 : -1) * droop * t * t;
    const c = Math.cos(b), s = Math.sin(b);
    X += (c * len) / n; Y += (s * len) / n;
    let w = wide * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.05) ** 0.72);
    if (notch && mod(t * notch, 1) < 0.27 && t > 0.15) w *= 0.38;
    // (which half looks up at the light)
    const up = -s * 0.2 + (c >= 0 ? -1 : 1);
    for (let v = -w; v <= w; v += 0.7) {
      const e = Math.abs(v) / (w + 0.01), lit = v * up > 0;
      let k = tone + (lit ? 0.7 : -0.8) - (e > 0.82 && !lit ? 1 : 0) - t * 0.5;
      if (len > 14 && Math.abs(v) < 0.6) k += 1.2;
      else if (len > 26 && mod(i * 0.7 - Math.abs(v) * 0.9, 6) < 0.9) k -= 0.8;
      let col = LEAF[clamp(Math.round(k), 0, 7)];
      if (lit && tone > 2.2 && wet > 0.45 && len > 9 && e > 0.25 && e < 0.72 && t > 0.22 && t < 0.22 + wet * 0.45) col = SHEEN[tone > 4 && e < 0.55 ? 2 : tone > 3.1 ? 1 : 0];
      S.at(X - s * v, Y + c * v, near + (lit ? 0.1 : 0), col);
    }
  }
}
/** A palm's or a fern's frond: a rib with leaflets down both its sides. */
export function frond(S: Scene, x: number, y: number, a: number, len: number, tone: number, near: number, droop: number, seed: number, wide = 0.34): void {
  let X = x, Y = y;
  const n = Math.max(6, Math.round(len / 4.2));
  const at: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, b = a + (Math.cos(a) >= 0 ? 1 : -1) * droop * t; X += (Math.cos(b) * len) / n; Y += (Math.sin(b) * len) / n; at.push([X, Y, b]); }
  at.forEach(([px, py, b], i) => {
    const t = i / n, l = len * wide * Math.sin(Math.PI * (0.12 + t * 0.85)) + 2;
    for (const s of [-1, 1]) leaf(S, px, py, b + s * (1.05 - t * 0.5), l, Math.max(0.9, l * 0.12), tone + (s * Math.cos(b) < 0 ? 0.6 : -0.7) + (hash(i, s, seed) - 0.5) * 0.8, near + (s < 0 ? 0 : 0.3), 0.5, seed + i, 0);
  });
  for (let i = 0; i + 1 < at.length; i++) for (let q = 0; q < 6; q++) S.at(lerp(at[i][0], at[i + 1][0], q / 6), lerp(at[i][1], at[i + 1][1], q / 6), near + 0.5, LEAF[clamp(Math.round(tone + 1), 0, 7)]);
}
/** A bush on the ground at (x, y): broad leaves or ferns out of one root. */
export function bush(S: Scene, x: number, y: number, size: number, tone: number, seed: number, lift = 0): void {
  const kind = hash(seed, 1, 41), n = kind < 0.35 ? 8 : 13;
  for (let i = 0; i < n; i++) {
    const h = hash(seed, i, 42), a = -Math.PI * (0.02 + 0.96 * ((i * 0.618 + h * 0.2) % 1)), l = size * (0.6 + 0.55 * hash(seed, i, 43));
    const nr = 1.5 * y + 0.5 * lift + 2 + i * 0.5, tn = tone - 1.4 + (i / n) * 2.0 + (h - 0.5) * 0.8 - Math.cos(a) * 0.35;
    if (kind < 0.35) frond(S, x + (h - 0.5) * 6, y - lift, a, l * 1.25, tn, nr, 1.3, seed + i, 0.3);
    else leaf(S, x + Math.cos(a) * l * 0.25, y - lift + Math.sin(a) * l * 0.25, a, l, l * (kind < 0.7 ? 0.24 : 0.36), tn, nr, 0.9, seed * 7 + i, kind > 0.86 ? 6 : 0);
  }
}
/** A creeper through points, thicker at its root, with small leaves. */
export function liana(S: Scene, P: readonly (readonly [number, number])[], r: number, tone: number, near: number, seed: number, leaves = 0.1): void {
  let run = 0;
  for (let i = 0; i + 1 < P.length; i++) {
    const [ax, ay] = P[i], [bx, by] = P[i + 1], l = Math.hypot(bx - ax, by - ay), m = Math.ceil(l * 1.3), dx = (bx - ax) / l, dy = (by - ay) / l;
    for (let q = 0; q < m; q++) {
      run += l / m;
      const x = ax + (bx - ax) * (q / m), y = ay + (by - ay) * (q / m), tw = Math.sin(run / (r * 1.9));
      for (let v = -r; v <= r; v += 0.7) { const k = tone + (v * (dx >= 0 ? -1 : 1) > 0 ? 0.8 : -0.8) + (Math.abs(v / r - tw * 0.8) < 0.3 ? -1.2 : 0) - (Math.abs(v) > r - 0.8 ? 1.4 : 0); S.at(x - dy * v, y + dx * v, near, LEAF[clamp(Math.round(k), 0, 7)]); }
      if (q % 5 === 0 && hash(Math.round(run), seed, 7) < leaves) { const h = hash(Math.round(run), seed, 8); leaf(S, x, y, h * 6.28, 6 + h * 9, 2 + h * 2.4, tone + 1 + h, near + 0.6, 0.7, seed + q); }
    }
  }
}
export const sag = (a: readonly [number, number], b: readonly [number, number], drop: number, n = 14): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + drop * 4 * t * (1 - t)]; });

// ------------------------------------------------------------------------------------------------ LIGHT, SMOKE, WHAT FLIES
/** SHAFTS OF LIGHT through the roof of leaves: blades in the picture's own dots, dark between them, wide where they land. Each: where it lands, how wide there, how long, how strong. */
export function shafts(S: Scene, list: readonly (readonly [x: number, y: number, wide: number, long: number, k: number])[]): void {
  for (const [lx, ly, wide, long, k] of list) for (let j = 0; j < long; j++) {
    const t = j / long, y = Math.round(ly - j), cx = lx - j * 0.62, w = wide * (1 - t * 0.55);
    for (let x = Math.floor(cx - w); x <= cx + w; x++) {
      const u = (x - cx) / w, bar = vn(u * 6 + lx, 3.3, 51);
      // (it lands as a torn patch, not on a line)
      const end = t * 9 - 0.55 - Math.abs(u) ** 2 * 0.5 + (vn(x / 13, y / 7, 53) - 0.5) * 0.9;
      if (bar < 0.44 || end < 0 || Math.abs(u) > 0.95 - 0.3 * vn(j / 9, lx, 52)) continue;
      // (it does not end on the ground: it frays out, and only leaves and steam still hold it there)
      if (x < 0 || x >= S.w || y < 0 || y >= S.h) continue;
      const g0 = (y * S.w + x) * 4, leafy = S.rgb[g0 + 1] > S.rgb[g0] * 1.12, fray = step(0, 0.34, t + (vn(x / 16, y / 6, 54) - 0.62) * 0.3);
      const p = k * (0.3 + (bar - 0.44) * 1.6) * (1 - t * 0.45) * (1 - Math.abs(u) ** 3) * Math.min(1, 0.4 + end) * (leafy ? 0.35 + 0.9 * fray : fray * 0.85);
      const q = Math.round(p * 4 + dither(x, y) * 1.0) / 4;
      if (q <= 0 || x < 0 || x >= S.w || y < 0 || y >= S.h) continue;
      const o = (y * S.w + x) * 4;
      S.rgb[o] += (255 - S.rgb[o]) * q * 0.52; S.rgb[o + 1] += (232 - S.rgb[o + 1]) * q * 0.46; S.rgb[o + 2] += (128 - S.rgb[o + 2]) * q * 0.22;
    }
  }
  // (steam where it warms the wet green: low, torn, gold on the side of the light)
  for (const [lx, ly, wide, , k] of list) for (const [dx, dy, s] of [[-0.5, -8, 1], [0.35, 4, 0.7]] as const) smoke(S, lx + dx * wide, ly + dy, 54 * s, wide * 0.75 * s, 11 + Math.round(lx + dx * 10) % 7, 1e9, 0.3 * k, -0.35, STEAM, 1);
}
/** SMOKE from a fire: torn, blue, leaning to the right as it climbs; the sun on its left. */
export function smoke(S: Scene, x: number, y: number, high: number, wide: number, seed: number, near: number, thick = 0.75, lean = 0.5, c: readonly RGB[] = R('#3e4478', '#5f669c', '#8f93c0', '#c4c0d8'), gone = 0.45): void {
  for (let j = 0; j < high; j++) {
    const t = j / high, w = wide * (0.16 + t * 0.95), cx = x + lean * j * (0.5 + t * 0.7) + Math.sin(j / 23 + seed) * 7 * t;
    for (let i = -w * 1.3; i <= w * 1.3; i++) {
      const X = Math.round(cx + i), Y = Math.round(y - j), u = i / w;
      const n = vn((X + j * 0.3) / 24, Y / 17, 61 + seed) * 0.55 + vn(X / 9, Y / 7, 62 + seed) * 0.3 + vn(X / 3.4, Y / 3, 63) * 0.15;
      const d = n + 0.42 - Math.abs(u) ** 2 * 0.55 - t * (gone > 0.5 ? 0.62 : 0.3);
      if (d < 0.42) continue;
      const a = Math.min(thick, (d - 0.42) * 5) * (1 - t * gone), q = Math.round(a * 5 + dither(X, Y) * 0.8) / 5;
      if (q <= 0) continue;
      const lit = vn((X + 5) / 13, (Y + 5) / 10, 64 + seed) - vn((X - 5) / 13, (Y - 5) / 10, 64 + seed);
      if (X < 0 || Y < 0 || X >= S.w || Y >= S.h || S.z[Y * S.w + X] > near) continue;
      S.put(X, Y, c[clamp(Math.round(1.4 - u * 1.1 + lit * 3 + dither(X, Y) * 0.5), 0, 3)], q);
    }
  }
}
/** Fire low in a heap: torn tongues, each its own way. */
export function fire(S: Scene, x: number, y: number, w: number, h: number, seed: number): void {
  for (let n = 0; n < 11; n++) {
    const x0 = x + (hash(n, 1, seed) - 0.5) * w, hh = h * (0.35 + 0.65 * hash(n, 2, seed)), b = 2 + hash(n, 3, seed) * 4, ph = hash(n, 4, seed) * 6;
    for (let j = 0; j < hh; j++) { const t = j / hh, r = b * (1 - t) ** 0.8 * (0.7 + 0.5 * vn(j / 3, n, seed)), cx = x0 + Math.sin(j / 4 + ph) * 2 * t + j * 0.22; for (let i = -r; i <= r; i++) if (vn((cx + i) / 3, (y - j) / 3, 66) > t * 0.55) S.at(cx + i, y - j - 2, 1.5 * y + j * 0.5 + 4, hex(Math.abs(i) < r * 0.35 && t < 0.45 ? '#ffe9a0' : Math.abs(i) < r * 0.75 && t < 0.75 ? '#ffb040' : '#e0562a')); }
  }
}
/** Chips, sawdust and torn leaves flung from a place along `a`. */
export function fling(S: Scene, x: number, y: number, a: number, wide: number, far: number, n: number, near: number, seed: number, leafy = 0.2, big = 1): void {
  for (let i = 0; i < n; i++) {
    const t = a + (hash(i, 1, seed) - 0.5) * wide, q = far * hash(i, 2, seed) ** 0.8, X = x + Math.cos(t) * q, Y = y + Math.sin(t) * q * 0.8 + q * q * 0.0022, h = hash(i, 3, seed);
    if (hash(i, 4, seed) < leafy) { leaf(S, X, Y, h * 6.28, 5 + h * 6, 1.6 + h * 1.6, 4 + h * 3, near, 0.4, i); continue; }
    const r = (h < 0.7 ? 0.6 : h < 0.93 ? 1.3 : 2.4) * big, b = h * 21;
    for (let v = -r * 1.8; v <= r * 1.8; v += 0.8) for (let u = -r; u <= r; u += 0.8) S.at(X + Math.cos(b) * v - Math.sin(b) * u, Y + Math.sin(b) * v + Math.cos(b) * u, near, DUST[clamp(Math.round(3 + h * 1.5 - (u > 0 ? 1.4 : 0)), 1, 4)]);
  }
}
/** WATER THROWN UP where a log goes in: a torn crown leaning the way it went, in the river's own colours, broken to drops at its top. */
export function splash(S: Scene, x: number, y: number, w: number, h: number, seed: number): void {
  for (let i = -w; i <= w; i++) {
    const u = i / w, top = h * (0.35 + 0.8 * vn(i / 7, 1, seed)) * (1 - Math.abs(u) ** 2.4);
    for (let j = 0; j < top * 1.35; j++) {
      const t = j / top, X = x + i * (1 + t * 0.45), Y = y + Math.abs(u) * -5 - j;
      if (vn(X / 4, Y / 9, seed + 1) < 0.16 + t * 0.52) continue;
      S.at(X, Y, 1.5 * y + j * 0.5, WATER[clamp(Math.round(5.4 - t * 0.7 - (vn(X / 6, Y / 14, seed + 2) - 0.35) * 5 + dither(Math.round(X), Math.round(Y)) * 0.8), 2, 6)]);
    }
  }
}
export function vignette(S: Scene, deep = 0.3): void {
  for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
    const k = 1 - deep * step(0.55, 1.25, Math.hypot((x - 633) / 733, (y - 292) / 390)), o = (y * S.w + x) * 4;
    S.rgb[o] *= k; S.rgb[o + 1] *= k; S.rgb[o + 2] *= k * 0.8 + 0.2;
  }
}

// ------------------------------------------------------------------------------------------------ WOOD
export const BARK: Ramp = ['#0e0f22', '#1f1d33', '#3a3038', '#5e4a3c', '#92744c'];
export const BARKG: Ramp = ['#0a1226', '#142434', '#26402f', '#4a6a34', '#94a84a'];
export const RAW: Ramp = ['#5a2c26', '#94502a', '#cf8038', '#f2b25c', '#ffe2a0'];
export const OLD: Ramp = ['#17142a', '#33273a', '#5a4244', '#866450', '#ba946a'];
export const PLANK: Ramp = ['#2a1626', '#5a3028', '#94562e', '#cc8640', '#f4bc6c'];
export const ROPE: Ramp = ['#2a1c24', '#4e3632', '#7c5a46', '#ac8662', '#d8b88c'];
export const IRON: Ramp = ['#14142a', '#2a2a48', '#4c4e70', '#8486a6', '#d4d0de'];
/** Bark along whatever limb it is on, moss where it looks up and on its shaded side; a sawn end raw, its rings round its heart. */
export function barky(k: number, moss = 0.4, seed = 1, ring = 1): (h: Hit) => string | null {
  return (h) => {
    const c = h.prim as Cone;
    let w: V3 = [0, 0, 1];
    if (c.k === 'cone') {
      w = norm(sub(c.b, c.a));
      if (h.prim.tag === 'log' && Math.abs(dot3(h.n, w)) > 0.86) {
        const v = sub(h.p, c.a), r = len3(sub(v, mul(w, dot3(v, w)))) / Math.max(c.ra, c.rb);
        const wob = vnoise(h.p, 5 * k, seed) * 0.16, q = r + wob;
        if (r > 0.88) return shadeOf(BARK, h.tone);
        const s = norm(cross(w, [0.3, 0.2, 1])), ang = Math.atan2(dot3(v, s), dot3(v, norm(cross(w, s))));
        // (splits from the heart, never round it)
        if (r > 0.1 && r < 0.75 && Math.abs(mod(ang + seed + 9, TAU / 3) - 0.6) < 0.035 / (r + 0.05)) return RAW[1];
        return shadeOf(RAW, h.tone + (mod(q * 6.5 * ring, 1) < 0.24 ? -0.9 : 0) + (r < 0.2 ? -0.4 : 0.35));
      }
    }
    const l = dot3(h.p, w), q = sub(h.p, mul(w, l * 0.86));
    const n = vnoise(q, 4.6 * k, seed) * 0.65 + vnoise(q, 1.9 * k, seed + 1) * 0.35;
    const m = vnoise(h.p, 15 * k, seed + 2) * 0.7 + vnoise(h.p, 4 * k, seed + 3) * 0.3;
    const r = m + h.n[2] * 0.3 < moss ? BARKG : m > 1 - moss * 0.55 ? BARKG : BARK;
    return shadeOf(r, h.tone + (n < 0.36 ? -1.25 : n > 0.64 ? 0.75 : 0));
  };
}
/** Boards along `w`, `size` wide across `s`: each its own tone, dark between, knots. */
export function boards(ramp: Ramp, w: V3, s: V3, size: number, seed: number, g: Fig): (h: Hit) => string | null {
  return (h) => {
    const p = g.own(h), a = dot3(p, s) / size, i = Math.floor(a), f = a - i, l = dot3(p, w);
    if (f < 0.1) return shadeOf(ramp, h.tone - 1.6);
    if (mod(l + hash(i, 2, seed) * 60, 56) < 0.9) return shadeOf(ramp, h.tone - 1.5);
    return shadeOf(ramp, h.tone + (hash(i, 1, seed) - 0.5) * 1.5 + (vnoise([l / 7, a * 5, i], 1, seed) > 0.66 ? -0.8 : 0));
  };
}
export interface Thing { d: Drawn; C: Canvas; g: Fig }
const thing = (g: Fig, C: Canvas): Thing => ({ d: draw(g.sc, 'front', C.ax, C.ay, C), C, g });

/** A TRUNK AS THICK AS A HOUSE, `r` its radius, `high` as far as the picture goes, on walls of roots. `cut`: a felling cut let into it, its raw mouth toward `cut` degrees (0 at us, 90 right). */
export function giant(r: number, high: number, seed: number, cut?: number, moss = 0.42): Thing {
  const C = { w: Math.round(r * 5.6), h: high + Math.round(r * 1.3) + 20, ax: Math.round(r * 2.8), ay: high + 6 };
  const g = new Fig(0);
  const m = g.sc.mat({ ramp: BARK, paint: barky(1.35, moss, seed) });
  const raw = g.sc.mat({ ramp: RAW, crease: 0.2, paint: (h) => (vnoise([h.p[0] * 0.3, h.p[1] * 0.3, h.p[2] * 2.2], 3, seed) < 0.36 ? shadeOf(RAW, h.tone - 1) : null) });
  g.cone(m, 'trunk', [0, 0, -10], [0, 0, 70], r * 1.12, r * 0.94, 20);
  g.cone(m, 'trunk', [0, 0, 60], [hash(seed, 1, 1) * 10 - 5, 0, high + r], r * 0.94, r * 0.82, 20);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash(seed, i, 2) * 0.5, c = Math.cos(a), s = Math.sin(a), far = r * (1.7 + 0.75 * hash(seed, i, 3)), up = r * (0.9 + 0.9 * hash(seed, i, 4));
    if (cut !== undefined && Math.cos(a - cut * D) > 0.55) continue;
    // (a wall of root, high at the trunk, running out along the ground)
    g.tri(m, 'trunk', [c * r * 0.8, s * r * 0.8, up], [c * far * 0.72, s * far * 0.72, 3], [c * r * 0.6, s * r * 0.6, 0], r * 0.085, r * 0.2);
    const b = a + (hash(seed, i, 5) - 0.5) * 0.9;
    g.rod(m, 'root' + i, [[c * far * 0.55, s * far * 0.55, r * 0.12], [c * far * 0.82, s * far * 0.82, 3], [c * far * 0.82 + Math.cos(b) * r * 0.5, s * far * 0.82 + Math.sin(b) * r * 0.5, 1], [c * far * 0.82 + Math.cos(b * 1.1) * r * 0.9, s * far * 0.82 + Math.sin(b * 1.1) * r * 0.9, -3]], [r * 0.13, r * 0.1, r * 0.07, r * 0.03], r * 0.08);
  }
  if (cut !== undefined) {
    // THE FELLING CUT: a mouth as high as a man, flat below, sloped above, raw wood
    const c = Math.cos(cut * D), s = Math.sin(cut * D), S: V3 = [-s, c, 0], F: V3 = [c, s, 0];
    const lo = 30, hi = 30 + r * 0.8;
    g.log(raw, 'heart', [0, 0, lo - 12], [0, 0, hi + 12], r * 0.9, r * 0.88);
    for (let i = 0; i < 16; i++) { const t = i / 15, u = lerp(r * 0.98, -r * 0.12, t), far = r * 1.6, h = lerp(hi - lo, 3, t) / 2; for (const [q, x] of [[m, 1.4], [raw, 0]] as const) g.sc.box(q, q === m ? 'trunk' : 'heart', add(mul(F, (u + far) / 2 - x), [0, 0, lo + h]), [mul(F, (far - u) / 2), mul(S, r * 1.7), [0, 0, h + x]], 0.4, 0.2, { carve: true }); }
  }
  // (creepers up it)
  const v = g.sc.mat({ ramp: BARKG, paint: (h) => (mod(h.p[2] * 0.5 + h.p[0], 7) < 1.2 ? shadeOf(BARKG, h.tone - 1) : null) });
  for (let i = 0; i < 3; i++) { const a0 = hash(seed, i, 6) * 2.8 - 1.4, tw = (hash(seed, i, 7) - 0.5) * 1.6; g.rod(v, 'vine' + i, Array.from({ length: 13 }, (_, j) => { const t = j / 12, a = a0 + tw * t + Math.sin(j * 1.3 + i) * 0.05, q = lerp(r * 1.12, r * 0.86, Math.min(1, t * 2)) + 2; return [Math.cos(a) * q, Math.sin(a) * q, t * high] as V3; }), Array.from({ length: 13 }, (_, j) => r * (0.04 - j * 0.0012) + 0.8), 1); }
  return thing(g, C);
}
/** A STUMP, `r` wide, `high`; what is left of a giant. */
export function stump(r: number, high: number, seed: number, moss = 0.3): Thing {
  const C = { w: Math.round(r * 6) + 20, h: high + Math.round(r * 3.4) + 20, ax: Math.round(r * 3) + 10, ay: high + Math.round(r * 1.6) + 10 };
  const g = new Fig(hash(seed, 1, 1) * 360);
  const m = g.sc.mat({ ramp: BARK, paint: barky(0.9, moss, seed, 0.9 + r / 60) });
  const tilt: V3 = [(hash(seed, 2, 1) - 0.5) * 3, (hash(seed, 3, 1) - 0.5) * 3, high];
  g.log(m, 'stump', [0, 0, 0], tilt, r * 1.12, r, 5);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + hash(seed, i, 2) * 0.6, c = Math.cos(a), s = Math.sin(a), f = r * (1.5 + hash(seed, i, 3) * 0.7); g.rod(m, 'stump', [[c * r * 0.82, s * r * 0.82, high * 0.42], [c * r * 1.2, s * r * 1.2, high * 0.16], [c * f, s * f, 1], [Math.cos(a + 0.3) * f * 1.3, Math.sin(a + 0.3) * f * 1.3, -3]], [r * 0.26, r * 0.2, r * 0.12, r * 0.05], r * 0.16); }
  // (the splinter where it tore as it went)
  const sp = g.sc.mat({ ramp: RAW });
  for (let i = 0; i < 5; i++) g.cone(sp, 'tear' + i, [(-0.26 + i * 0.13) * r, r * (0.6 + 0.12 * hash(seed, i, 7)), high - 3], [(-0.3 + i * 0.15 + 0.1 * hash(seed, i, 8)) * r, r * 0.68, high + r * (0.05 + 0.5 * hash(seed, i, 6) ** 2)], r * 0.12, 0.4, 3);
  return thing(g, C);
}
/** LOGS STACKED as high as a church: their sawn ends to the lower left, stakes and chain before them. */
export function stack(rows: number, base: number, r: number, long: number, seed: number): Thing {
  const g = new Fig(45);
  const m = [0, 1, 2].map((i) => g.sc.mat({ ramp: BARK, paint: barky(0.8, 0.16 + i * 0.1, seed + i) }));
  const post = g.sc.mat({ ramp: OLD, paint: barky(0.6, 0.1, seed + 5) });
  for (let j = 0; j < rows; j++) for (let i = 0; i < base - j; i++) {
    const q = r * (0.86 + 0.16 * hash(i, j, seed)), x = (i - (base - j - 1) / 2) * r * 2.02, z = r + j * r * 1.76, o = (hash(i, j, seed + 1) - 0.5) * 13;
    g.log(m[(i * 2 + j) % 3], 'l' + i + '_' + j, [x, -long / 2 + o, z], [x, long / 2 + o, z], q, q * 0.95, 0.1);
  }
  for (const s of [1, -1]) for (const y of [-0.28, 0.3]) g.log(post, 'st' + s + y, [s * (base * r + 3), y * long, 0], [s * (base * r - 6), y * long, r * 5.4], 4.6, 4, 0.1);
  const W = Math.round((base * r * 2 + long) * 0.86) + 60, H = Math.round(rows * r * 1.8 + (base * r * 2 + long) * 0.45) + 60;
  return thing(g, { w: W, h: H, ax: W >> 1, ay: H - Math.round((base * r + long / 2) * 0.42) - 24 });
}
/** THE GREAT WHEEL: as high as two houses, black with wet; it stands along the river. `turn` how far round it is (degrees). */
function wheelOn(g: Fig, c: V3, rad: number, wide: number, turn: number): void {
  const wood = g.sc.mat({ ramp: OLD, paint: (h) => { const n = vnoise(h.p, 7, 4); return n > 0.7 ? shadeOf(BARKG, h.tone) : vnoise([h.p[0] * 0.4, h.p[1] * 0.4, h.p[2]], 2.4, 5) < 0.34 ? shadeOf(OLD, h.tone - 1) : null; } });
  const pad = g.sc.mat({ ramp: PLANK, paint: (h) => (vnoise(h.p, 4, 6) < 0.4 ? shadeOf(PLANK, h.tone - 1) : null) });
  const iron = g.sc.mat({ ramp: IRON });
  const N = 24, at = (a: number, r: number, y: number): V3 => [c[0] + Math.cos(a) * r, c[1] + y, c[2] + Math.sin(a) * r];
  for (const y of [-wide / 2, wide / 2]) {
    for (let i = 0; i < N; i++) { const a = (i / N) * TAU + turn * D, b = ((i + 1) / N) * TAU + turn * D; g.beam(wood, 'rim' + y, at(a, rad, y), at(b, rad, y), 2.4, 4.8, [0, 1, 0]); if (i % 3 === 0) g.ell(iron, 'bolt', at(a, rad, y - 3), [1.6, 1.4, 1.6], 0.1); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + turn * D; g.beam(wood, 'sp' + y + (i % 4), at(a, 4, y), at(a, rad, y), 2.2, 3.3, [0, 1, 0]); }
    for (let i = 0; i < 8; i++) g.beam(wood, 'in' + y, at((i / 8) * TAU + turn * D, rad * 0.52, y), at(((i + 1) / 8) * TAU + turn * D, rad * 0.52, y), 1.8, 2.4, [0, 1, 0]);
  }
  for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * TAU + turn * D, o = [Math.cos(a), 0, Math.sin(a)] as V3; g.boxOn(pad, 'pad' + i, at(a, rad + 3, 0), mul(o, 9), [0, wide / 2 + 3, 0], mul([-o[2], 0, o[0]], 1.4), 0.4, 0.1); }
  g.log(wood, 'axle', [c[0], c[1] - wide / 2 - 12, c[2]], [c[0], c[1] + wide / 2 + 40, c[2]], 9, 9);
  for (const y of [-wide / 2 - 5, wide / 2 + 5]) g.log(iron, 'hub' + y, [c[0], c[1] + y - 3, c[2]], [c[0], c[1] + y + 3, c[2]], 13, 13);
}
/** THE MILL: a long open shed of black posts and orange boards, its roof of mossy shingles; under it the frame saw, going up and down through a
 *  log on its bed; the great wheel before it in the river. At (0, 0) the middle of its open side. */
export function mill(turn = 7, saw = 0.5): Thing {
  const g = new Fig(45);
  const post = g.sc.mat({ ramp: OLD, paint: barky(0.7, 0.1, 3) });
  const wall = g.sc.mat({ ramp: PLANK, shade: 0.12, paint: boards(PLANK, [0.7, 0.7, 0], [0, 0, 1], 9, 2, g) });
  const shin = g.sc.mat({ ramp: OLD, paint: (h) => {
    const p = g.own(h), d = p[1] < 60 ? p[1] : 120 - p[1], row = Math.floor(d / 7), x = p[0] + hash(row, 1, 8) * 8, n = vnoise(p, 26, 9) * 0.7 + vnoise(p, 6, 10) * 0.3;
    const r = n + (hash(Math.floor(x / 8), row, 13) - 0.5) * 0.34 > 0.6 ? BARKG : hash(Math.floor(x / 8), row, 11) > 0.93 ? PLANK : OLD;
    return shadeOf(r, h.tone + (mod(d, 7) < 1.3 ? -1.5 : mod(x, 8) < 1 ? -1 : (hash(Math.floor(x / 8), row, 12) - 0.5) * 1.6));
  } });
  const black = g.sc.mat({ ramp: ['#0a0818', '#0d0b1f', '#141029', '#1c1634', '#261e40'], crease: 0 });
  const steel = g.sc.mat({ ramp: ['#4a4c70', '#7c80a4', '#b0b2cc', '#e0dcec', '#fffaf0'], crease: 0 });
  const log = g.sc.mat({ ramp: BARK, paint: barky(0.9, 0.15, 7) });
  const raw = g.sc.mat({ ramp: RAW });
  const X = 118, Y = 112, H = 88;
  g.box(wall, 'back', [0, Y, H / 2], [X, 3, H / 2], 0.6);
  g.box(wall, 'side', [X, Y / 2, H / 2], [3, Y / 2, H / 2], 0.6);
  g.box(wall, 'side2', [-X, Y * 0.72, H / 2], [3, Y * 0.28, H / 2], 0.6);
  g.box(black, 'floor', [0, Y / 2, 1.5], [X, Y / 2, 1.5], 0.4);
  for (const x of [-X, -X / 3, X / 3, X]) { g.log(post, 'p' + x, [x, 0, 0], [x, 0, H + 4], 6.4, 5.6); if (x < X) g.beam(post, 'br' + x, [x, 0, H - 24], [x + 22, 0, H], 2.4, 2.4); if (x > -X) g.beam(post, 'bl' + x, [x, 0, H - 24], [x - 22, 0, H], 2.4, 2.4); }
  g.log(post, 'plate', [-X - 18, 0, H + 5], [X + 18, 0, H + 5], 6, 6);
  // THE ROOF, two slopes, patched
  const up = 52;
  for (const s of [0, 1]) { const a: V3 = [0, s ? 120 + 14 : -16, H + 2], b: V3 = [0, 60, H + 2 + up], d = sub(b, a), n = norm(cross([1, 0, 0], d)); g.boxOn(shin, 'roof' + s, lerp3(a, b, 0.5), [X + 22, 0, 0], mul(d, 0.5), mul(n, 3), 0.6); }
  g.log(post, 'ridge', [-X - 26, 60, H + up + 5], [X + 26, 60, H + up + 5], 5, 5);
  // THE FRAME SAW in the middle bay: a frame as high as the roof, three blades in it, and the log it eats
  const z = 34 + saw * 16;
  for (const x of [-15, 15]) g.beam(post, 'gu' + x, [x, 20, 0], [x, 20, H], 3, 3);
  for (const q of [z - 22, z + 32]) g.beam(raw, 'sash' + q, [-14, 20, q], [14, 20, q], 3, 3.4);
  for (const x of [-7, 0, 7]) { g.box(steel, 'bl' + x, [x, 17, z + 5], [1.0, 3.6, 26], 0.2); for (let i = 0; i < 9; i++) g.tri(steel, 'tt' + x, [x, 14, z - 16 + i * 5], [x, 14, z - 12 + i * 5], [x, 9.6, z - 15 + i * 5], 0.7, 0.1); }
  g.log(log, 'eaten', [0, -46, 26], [0, 18, 26], 15, 15);
  for (const x of [-11, -3.6, 3.6, 11]) g.box(raw, 'bd' + x, [x, 62, 24], [1.7, 40, 13 - Math.abs(x) * 0.4], 0.3);
  for (const y of [-40, -8]) g.beam(post, 'bed' + y, [-22, y, 7], [22, y, 7], 4, 5);
  // (boards cut and stood against the near bay; a lamp of the house's own on its post)
  for (let i = 0; i < 7; i++) g.beam(raw, 'pl' + i, [54 + i * 6, -14 + (i % 3) * 2, 0], [52 + i * 6.6, -1, 62 + (i % 3) * 7], 3, 0.9, [0, 1, 0]);
  for (let i = 0; i < 6; i++) g.box(raw, 'pile' + i, [-74 + (i % 2) * 3, 30, 5 + i * 5.2], [26, 20, 2], 0.3);
  wheelOn(g, [-86, -52, 64], 76, 26, turn);
  g.beam(post, 'bear', [-86, -78, 0], [-86, -78, 62], 5, 5); g.beam(post, 'bear2', [-86, -78, 52], [-118, -78, 0], 3, 3); g.beam(post, 'bear3', [-86, -78, 52], [-54, -78, 0], 3, 3);
  return thing(g, { w: 560, h: 480, ax: 280, ay: 300 });
}
/** THE LOG SLIDE: a trough of trunks on trestles, coming down from the forest to the river; two trunks on their way in it. Runs up the picture to the right; (0, 0) its lower end. */
export function slide(long = 300, high = 150): Thing {
  const g = new Fig(45);
  const post = g.sc.mat({ ramp: OLD, paint: barky(0.6, 0.12, 4) }), tr = g.sc.mat({ ramp: PLANK, paint: barky(0.6, 0, 5) }), log = g.sc.mat({ ramp: BARK, paint: barky(0.8, 0.2, 6) });
  const at = (t: number, x = 0, u = 0): V3 => [x, -long * t, 14 + (high - 14) * t ** 1.15 + u];
  const n = 7;
  for (let i = 0; i < n; i++) for (const x of [-15, -6, 6, 15]) g.log(tr, 'tr' + x, at(i / n, x, Math.abs(x) > 10 ? 7 : -2), at((i + 1.02) / n, x, Math.abs(x) > 10 ? 7 : -2), 5, 5, 0.2);
  for (let i = 0; i <= n; i++) { const p = at(i / n); for (const s of [1, -1]) { g.log(post, 'leg' + s + i, [s * (15 + p[2] * 0.16), p[1], 0], [s * 15, p[1], p[2]], 3.6, 3.2); if (p[2] > 50) g.beam(post, 'x' + s + i, [s * (15 + p[2] * 0.12), p[1], p[2] * 0.25], [-s * 16, p[1], p[2] * 0.85], 1.8, 1.8); } g.log(post, 'cr' + i, [-22, p[1], p[2] - 6], [22, p[1], p[2] - 6], 3.4, 3.4); }
  for (const [a, b] of [[0.06, 0.32], [0.55, 0.84]] as const) g.log(log, 'run' + a, at(a, 0, 15), at(b, 0, 15), 13, 14);
  const W = Math.round(long * 0.82) + 130, H = Math.round(long * 0.42 + high) + 110;
  return thing(g, { w: W, h: H, ax: W - 65, ay: Math.round(Math.max(60, high - long * 0.42 + 60)) + 10 });
}
/** A LOG ALONE, any way it lies. */
export function lone(a: V3, b: V3, r: number, seed: number, yaw = 0): Thing {
  const g = new Fig(yaw), l = len3(sub(b, a)) * 1.2 + r * 4;
  g.log(g.sc.mat({ ramp: BARK, paint: barky(0.9, 0.25, seed) }), 'log', a, b, r, r * 0.92);
  return thing(g, { w: Math.round(l), h: Math.round(l), ax: Math.round(l / 2), ay: Math.round(l * 0.7) });
}
/** THE CART the green is taking back: tipped, one wheel off the ground, its shafts dragged up. */
export function cart(yaw: number, k = 1.25): Thing {
  const g = new Fig(yaw, undefined, k);
  const wd = g.sc.mat({ ramp: PLANK, paint: boards(PLANK, [1, 0, 0], [0, 0.8, 0.6], 4, 3, g) }), post = g.sc.mat({ ramp: OLD }), iron = g.sc.mat({ ramp: IRON }), log = g.sc.mat({ ramp: BARK, paint: barky(0.6, 0.1, 9) });
  // (tipped back and over to its left)
  const T = (q: V3): V3 => { const a = 15 * D, b = 13 * D, x = q[0] * Math.cos(a) - q[2] * Math.sin(a), z = q[0] * Math.sin(a) + q[2] * Math.cos(a), y = q[1] * Math.cos(b) - z * Math.sin(b), w = q[1] * Math.sin(b) + z * Math.cos(b); return [x, y, w + 11]; };
  const w = (a: V3, b: V3, s: number, t: number, m = post): void => g.beam(m, 'b' + a.join() + b.join(), T(a), T(b), s, t);
  w([-30, 0, 15], [30, 0, 15], 15, 1.3, wd);
  for (const s of [1, -1]) { w([-30, s * 15, 23], [30, s * 15, 23], 1.2, 7, wd); for (const x of [-28, 0, 28]) w([x, s * 16, 14], [x, s * 16, 32], 1.6, 1.6); w([28, s * 10, 15], [66, s * 8, 13], 1.6, 1.8); }
  for (const s of [1, -1]) { const c: V3 = [-4, s * 21, 12]; for (let i = 0; i < 18; i++) { const p = (a: number, r: number): V3 => T([c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r]); g.beam(iron, 'tyre' + s, p((i / 18) * TAU, 16), p(((i + 1) / 18) * TAU, 16), 1.9, 1.5, [0, 1, 0]); if (i % 3 === 0) g.beam(post, 'spk' + s + (i % 9), p((i / 18) * TAU, 2), p((i / 18) * TAU, 15), 1.1, 1.2, [0, 1, 0]); } g.ell(post, 'nave' + s, T(c), [3.4, 4, 3.4], 0.2); }
  for (const [y, z] of [[-7, 22], [7, 22], [0, 33]] as const) g.log(log, 'ld' + y, T([-38, y, z]), T([34, y, z]), 6.6, 6.2);
  return thing(g, { w: 300, h: 240, ax: 150, ay: 160 });
}
/** THE GREAT TREE AS IT GOES: `long` from where it tore to its tip, as thick as a house; its foot at (0, 0, low), its head `high` over the ground, a little nearer
 * the eye by `near`. Bark, moss, the creepers that held it torn off and flying, its first boughs. Seen from its side, falling right. The leaves are laid in by `crown`. */
export interface Falling { t: Thing; at: (t: number) => V3; r: (t: number) => number; boughs: readonly (readonly V3[])[] }
export function falling(long: number, low: number, high: number, near: number, r0: number, seed: number): Falling {
  const g = new Fig(90), at = (t: number): V3 => [long * t, -near * t, lerp(low, high, t)], r = (t: number): number => r0 * (1 - 0.34 * t);
  const m = g.sc.mat({ ramp: BARK, paint: barky(1.35, 0.4, seed) }), raw = g.sc.mat({ ramp: RAW, crease: 0.2, paint: (h) => (vnoise([h.p[0] * 0.25, h.p[1] * 0.25, h.p[2] * 1.6], 3, seed) < 0.36 ? shadeOf(RAW, h.tone - 1) : null) }), v = g.sc.mat({ ramp: BARKG, paint: (h) => (mod(h.p[2] * 0.5 + h.p[0], 7) < 1.2 ? shadeOf(BARKG, h.tone - 1) : null) });
  g.floor = false;
  { const A = g.W(at(0)), B = g.W(at(0.2)), w = norm(sub(B, A)); g.sc.cone(m, 'trunk', sub(A, mul(w, r0)), B, r(0), r(0.2), 14, { cuts: [{ n: mul(w, -1), o: -dot3(w, A) }] }); }
  for (let i = 1; i < 5.5; i++) g.cone(m, 'trunk', at(i / 5.7), at((i + 1) / 5.7), r(i / 5.7), r((i + 1) / 5.7), 14);
  const ax = norm(sub(at(1), at(0))), S0 = norm(cross(ax, [0, 0, 1])), U = norm(cross(S0, ax));
  // (torn, not sawn through: raw wood ripped far up its side toward us, long splinters at the foot)
  g.ell(raw, 'heart', at(0.0), [r0 * 0.3, r0 * 0.95, r0 * 0.95], 2);
  // (slabs and splinters, none like its neighbour: some broad as a door, bent the way they were pulled)
  for (let i = 0; i < 26; i++) {
    const h = (n: number): number => hash(seed, i, n), a = i * 2.4, k = 0.25 + 0.65 * h(1), q = add(mul(S0, Math.cos(a)), mul(U, Math.sin(a))), t = cross(ax, q), b = add(at(0.01), mul(q, r0 * k)), l = r0 * (0.35 + 1.5 * h(2) ** 2), w = r0 * (0.1 + 0.24 * h(3)), bow = mul([0, 0, -1] as V3, l * 0.3 * h(4));
    const e = add(add(b, mul(ax, -l * 0.6)), mul(bow, 0.4)), tip = add(add(b, mul(ax, -l)), add(bow, mul(t, w * (h(5) - 0.5))));
    g.tri(raw, 'spl' + i, add(b, mul(t, w)), add(b, mul(t, -w)), add(e, mul(t, w * 0.55)), r0 * 0.04, 0.5); g.tri(raw, 'spl' + i, add(b, mul(t, -w)), add(e, mul(t, w * 0.55)), add(e, mul(t, -w * 0.5)), r0 * 0.04, 0.5); g.tri(raw, 'spl' + i, add(e, mul(t, w * 0.55)), add(e, mul(t, -w * 0.5)), tip, r0 * 0.03, 0.5);
  }
  // (and one long wound where the bark went with it)
  for (let i = 0; i < 4; i++) { const a = -0.62 + i * 0.3, l = [0.1, 0.24, 0.17, 0.07][i], P = (x: number, o: number): V3 => { const q = add(mul(S0, Math.cos(a + o)), mul(U, Math.sin(a + o))); return add(at(x), mul(q, r(x) * 1.0)); }; g.tri(raw, 'rip' + i, P(-0.02, -0.2), P(-0.02, 0.2), P(l, (hash(seed, i, 8) - 0.5) * 0.3), r0 * 0.06, 1); }
  for (let i = 0; i < 4; i++) { const a0 = 0.5 + i * 1.1; g.rod(v, 'cr' + i, Array.from({ length: 13 }, (_, j) => { const t = 0.05 + (j / 12) * 0.8, a = a0 + Math.sin(j * 0.9 + i) * 0.5; return add(at(t), mul(add(mul(S0, Math.cos(a)), mul(U, Math.sin(a))), r(t) + 1.5)); }), Array.from({ length: 13 }, () => 3.6), 1); }
  // (boughs: up and back, bent by the way it falls)
  const boughs: V3[][] = [];
  ([[0.6, 1, 0.4, 120], [0.7, 0.4, -0.9, 130], [0.78, 0.9, 0.7, 150], [0.86, -0.5, 0.9, 120], [0.9, 0.9, -0.5, 150], [0.98, 0.2, 0.7, 130], [1, 0.8, -0.1, 150], [0.97, -0.6, -0.4, 110]] as const).forEach(([t, u, s, l], i) => {
    const d = norm(add(add(mul(U, u), mul(S0, s)), mul(ax, 0.5))), a = add(at(t), mul(d, r(t) * 0.6)), P = [a, add(a, mul(d, l * 0.45)), add(add(a, mul(d, l * 0.8)), add(mul(ax, -l * 0.12), mul(U, l * 0.1))), add(add(a, mul(d, l)), add(mul(ax, -l * 0.34), mul(U, l * 0.24)))];
    boughs.push(P); g.rod(m, 'bough' + i, P, [r0 * 0.3, r0 * 0.2, r0 * 0.12, 2], 5);
  });
  const C = { w: Math.round(long + r0 * 6), h: Math.round(high + near * 0.5 + r0 * 3 + 220), ax: Math.round(r0 * 2.4), ay: Math.round(high + r0 * 1.4 + 180) };
  return { t: thing(g, C), at, r, boughs };
}
/** ITS LEAVES, laid in where its boughs end: torn back by the air it falls through, the sun on their upper side, blue under. (x, y): where the tree's foot stands. */
export function crown(S: Scene, F: Falling, x: number, y: number, seed: number): void {
  let n = 0;
  const end = F.at(1);
  const all: { p: V3; big: number }[] = F.boughs.flatMap((P) => [[1, 2, 0.5], [2, 3, 0.2], [2, 3, 1.0]].map(([a, b, t]) => ({ p: add(P[a], mul(sub(P[b], P[a]), t)), big: 0.8 + t * 0.3 })));
  // (and its very top, closed with green: no end of a log is seen)
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 12 + 76 * hash(seed, i, 20); all.push({ p: add(end, [-40 + 120 * hash(seed, i, 21), -30 - Math.cos(a) * r * 0.6, Math.sin(a) * r]), big: 1.15 }); }
  all.sort((a, b) => a.p[2] - b.p[2]);
  const low = Math.min(...all.map((c) => c.p[2])), hi = Math.max(...all.map((c) => c.p[2]));
  for (const { p, big } of all) {
    const X = x + p[0], Y = y - p[1] * 0.5 - p[2], near = 1.5 * (y - p[1] * 0.5) + p[2] * 0.5 + 30, k = (p[2] - low) / (hi - low), W = 46 * big, H = 32 * big;
    for (let q = 0; q < 46; q++) {
      n++;
      const h = hash(seed, n, 1), b = hash(seed, n, 2) * 6.28, d = Math.sqrt(1 - q / 46) * 0.95, u = Math.cos(b) * d, v = Math.sin(b) * d;
      // (every leaf out from its cluster, then dragged up and back by the air)
      const a = Math.atan2(v * H - 12, u * W - 16) + (h - 0.5) * 0.9, l = (15 + 17 * hash(seed, n, 3)) * big;
      leaf(S, X + u * W, Y + v * H, a, l, l * 0.3, 3.1 + k * 1.4 - v * 2.1 - u * 0.8 + (h - 0.5) * 1.3, near + q * 0.9, 0.45, seed + n, h > 0.86 ? 6 : 0);
    }
  }
}
/** Its shade on the ground, whole: a band as broad as it is, ragged at its edges, with the torn shade of its leaves at the end. */
export function fallShade(S: Scene, F: Falling, x: number, y: number): void {
  const to = (p: V3): [number, number] => [x + p[0] + p[2] * CAST[0], y - p[1] * 0.5 + p[2] * CAST[1]];
  const fill = (X: number, Y: number, rx: number, ry: number, rag: number, s: number): void => { for (let v = -ry; v <= ry; v++) for (let u = -rx; u <= rx; u++) if (Math.hypot(u / rx, v / ry) + (vn((X + u) / 9, (Y + v) / 5, s) - 0.5) * rag < 0.94) S.shade(X + u, Y + v); };
  for (let i = 0; i <= 160; i++) { const p = F.at(i / 160), r = F.r(i / 160), [X, Y] = to(p); fill(X, Y, r * 0.8, r * 0.88, 0.16, 77); }
  F.boughs.forEach((P, i) => P.slice(1).forEach((p, j) => { const [X, Y] = to(p); for (let n = 0; n < 7; n++) fill(X + (hash(i, n, 78 + j) - 0.5) * 90, Y + (hash(i, n, 88 + j) - 0.5) * 46, 14 + 14 * hash(i, n, 98 + j), 8 + 7 * hash(i, n, 99 + j), 0.8, 79 + j); }));
}
/** One shaving, torn off by a saw: a strip that curls, thick in its middle, any size. */
export function shaving(S: Scene, x: number, y: number, size: number, turn: number, curl: number, near: number, seed: number): void {
  const n = Math.ceil(size * 3); let X = x, Y = y, a = turn;
  for (let i = 0; i < n; i++) {
    const t = i / n, w = Math.max(0.5, size * 0.17 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)) * (0.6 + 0.7 * hash(seed, Math.floor(t * 5), 3)));
    a += (curl * (0.4 + t)) / n; X += (Math.cos(a) * size) / n; Y += (Math.sin(a) * size) / n;
    if (hash(seed, Math.floor(t * 7), 4) < 0.1 && t > 0.6) break;
    for (let v = -w; v <= w; v += 0.6) S.at(X - Math.sin(a) * v, Y + Math.cos(a) * v, near, DUST[clamp(Math.round(3.4 - (v > 0 ? 1.5 : 0) + Math.sin(a) * -0.9), 0, 4)]);
  }
}
