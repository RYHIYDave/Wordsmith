// THE BATTLE THAT STOPPED, the first floor of the snow: its ground, its mountain, its evening, and the army stood on it. Pictures only.
// Every figure is laid in by how near the eye each of its dots is (one depth for the whole picture), and throws its true shadow: each of
// its dots carried down the light to the snow. The light: a low red sun, far to the left and a little behind.
import { INK } from './kit';
import type { Px } from '../engine/px';
import type { Drawn } from '../dev/sculpt';
import { hash } from './snow_kit';

export type RGB = readonly [number, number, number];
export const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
/** SNOW: from the deepest shade to a crest in the last sun. 0 to 4 are what lies in shadow, 5 to 10 what is lit. */
export const SNOW: readonly RGB[] = ['#262858', '#363c80', '#4a529e', '#626ab4', '#8480c0', '#ae8cbc', '#cf9fb6', '#e6b3b2', '#f4c8b8', '#fddcc8', '#fff2e2'].map(hex);
export const GLASS: readonly RGB[] = ['#2e3470', '#434a8c', '#6068ac', '#9284be', '#dc8e98', '#ffd0b4'].map(hex);
/** How far a shadow runs over the snow for every one of height (picture pixels across, down). */
export const CAST = [1.42, 0.36] as const;

const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const smooth = (t: number): number => t * t * (3 - 2 * t);
const step = (a: number, b: number, v: number): number => smooth(clamp((v - a) / (b - a)));
const rnd = (x: number, y: number, s: number): number => hash(x * 0.731 + 11.3, y * 0.917 + 3.7, s);
export function vn(x: number, y: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  const a = rnd(i, j, s), b = rnd(i + 1, j, s), c = rnd(i, j + 1, s), d = rnd(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x: number, y: number): number => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;

export class Scene {
  readonly rgb: Uint8ClampedArray;
  readonly z: Float32Array;
  /** 1 where something shades the snow. */
  readonly dark: Uint8Array;
  constructor(readonly w: number, readonly h: number, readonly ox = 0, readonly oy = 0) {
    this.rgb = new Uint8ClampedArray(w * h * 4);
    this.z = new Float32Array(w * h).fill(-Infinity);
    this.dark = new Uint8Array(w * h);
  }
  put(x: number, y: number, c: RGB, a = 1): void {
    x = Math.round(x) - this.ox; y = Math.round(y) - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const o = (y * this.w + x) * 4;
    for (let k = 0; k < 3; k++) this.rgb[o + k] = this.rgb[o + k] * (1 - a) + c[k] * a;
    this.rgb[o + 3] = 255;
  }
  shade(x: number, y: number): void {
    x = Math.round(x) - this.ox; y = Math.round(y) - this.oy;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.dark[y * this.w + x] = 1;
  }
  /** Is something nearer the eye than this there already? */
  hides(x: number, y: number, near: number): boolean {
    const X = Math.round(x) - this.ox, Y = Math.round(y) - this.oy;
    return X < 0 || Y < 0 || X >= this.w || Y >= this.h || this.z[Y * this.w + X] > near;
  }
  /** A dot nearer the eye than what is there. */
  at(x: number, y: number, near: number, c: RGB, a = 1): void {
    const X = Math.round(x) - this.ox, Y = Math.round(y) - this.oy;
    if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) return;
    const k = Y * this.w + X;
    if (near < this.z[k]) return;
    if (a > 0.6) this.z[k] = near;
    this.put(x, y, c, a);
  }
}

export interface Placed { d: Drawn; ax: number; ay: number; x: number; y: number; lift?: number; sink?: number; fog?: number; flat?: boolean }
/** Its shadow on the snow: every dot of it carried down the light. */
export function castOf(S: Scene, p: Placed): void {
  const { px, z } = p.d;
  const up = p.lift ?? 0;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const k = y * px.w + x;
    if (!px.d[k * 4 + 3]) continue;
    // (the ink round it has no depth of its own: its neighbour's)
    let n = z[k];
    if (!Number.isFinite(n)) n = Math.max(z[k + 1] ?? -Infinity, z[k - 1] ?? -Infinity, z[k + px.w] ?? -Infinity, z[k - px.w] ?? -Infinity);
    if (!Number.isFinite(n)) continue;
    const sy = y - p.ay;
    // (sy = g - h, n = 1.5 g + 0.5 h, where g is how far down the screen its foot is and h its height)
    const h0 = Math.max(0, (n - 1.5 * sy) / 2);
    const g = sy + h0, h = h0 + up;
    const X = p.x + x - p.ax + h * CAST[0], Y = p.y + g + h * CAST[1];
    for (let j = 0; j < 2; j++) for (let i = -1; i < 2; i++) S.shade(X + i, Y + j);
  }
}
export function lay(S: Scene, p: Placed, haze: RGB = [226, 140, 128]): void {
  const { px, z } = p.d;
  const base = 1.5 * p.y;
  const fog = p.fog ?? 0;
  for (let y = 0; y < px.h; y++) {
    for (let x = 0; x < px.w; x++) {
      const k = y * px.w + x;
      if (!px.d[k * 4 + 3]) continue;
      let n = z[k];
      if (!Number.isFinite(n)) n = Math.max(z[k + 1] ?? -Infinity, z[k - 1] ?? -Infinity, z[k + px.w] ?? -Infinity, z[k - px.w] ?? -Infinity) - 0.5;
      if (!Number.isFinite(n)) n = 1.5 * (y - p.ay);
      const X = p.x + x - p.ax, Y = p.y + y - p.ay;
      if (p.sink !== undefined) {
        const h = (n - 1.5 * (y - p.ay)) / 2;
        if (h < p.sink * (0.5 + vn(X / 9, Y / 9, 61))) continue;
      }
      const c: [number, number, number] = [px.d[k * 4], px.d[k * 4 + 1], px.d[k * 4 + 2]];
      if (fog) for (let i = 0; i < 3; i++) c[i] += (haze[i] - c[i]) * fog;
      S.at(X, Y, n + base, c);
    }
  }
}

// ------------------------------------------------------------------------------------------------ THE SKY AND THE MOUNTAIN
export const BROW = (x: number): number => 202 - 0.012 * (x - 633) + 7 * Math.sin(x / 118 + 0.6) + 4 * Math.sin(x / 47) + 3 * (vn(x / 21, 3, 5) - 0.5);
const SKY: readonly RGB[] = ['#3a1638', '#5c1c3e', '#86263e', '#b23a3c', '#d65a40', '#ee8448', '#fcb060'].map(hex);
/** The mountain: lit snow, lit rock, shaded snow, shaded rock. */
const HILL: Readonly<Record<string, readonly RGB[]>> = {
  lit: ['#c8706c', '#e88f70', '#fbb684', '#ffdcae'].map(hex),
  dark: ['#2e2556', '#443570', '#5f4886', '#7f5f98'].map(hex),
};
export const PEAK = { x: 884, y: 14, foot: 182 } as const;
const PD = 62;
/** How high the mountain is, `x` across the picture and `d` in from the plain. */
function hill(x: number, d: number): number {
  const dx = (x - PEAK.x) / (x < PEAK.x ? 1.25 : 1), dd = (d - PD) * 2.1;
  const r = Math.hypot(dx, dd);
  const a = Math.atan2(dd, dx);
  const w = vn(x / 26, d / 14, 41) - 0.5;
  // (one horn, leaning toward the evening, its arms running down to the plain)
  const arms = 0.5 + 0.5 * Math.cos(a * 5 + 0.9 + w * 1.6 + r / 90);
  let h = 138 * Math.max(0, 1 - r / 330) ** 1.75 * (0.8 + 0.2 * arms) + 24 * Math.max(0, 1 - r / 46) ** 1.3;
  const side = (px: number, pd: number, H: number, R: number): number => { const q = Math.hypot(x - px, (d - pd) * 2); return H * Math.max(0, 1 - q / R) ** 1.4 * (0.78 + 0.22 * Math.cos(Math.atan2((d - pd) * 2, x - px) * 5 + px)); };
  h = Math.max(h, side(1130, 74, 104, 210), side(664, 82, 88, 190), side(505, 92, 58, 190), side(330, 96, 44, 200), side(110, 90, 58, 220), side(1290, 70, 92, 190), side(-120, 84, 66, 210), side(-330, 92, 78, 200), side(1480, 86, 70, 200), side(1690, 78, 96, 210));
  h *= step(0, 34, d);
  return h + (w * 13 + (vn(x / 9, d / 6, 42) - 0.5) * 8 + (vn(x / 4, d / 3, 43) - 0.5) * 3) * clamp(h / 24);
}
export function paintFar(S: Scene): void {
  for (let y = S.oy; y < Math.min(S.oy + S.h, 230); y++) for (let x = S.ox; x < S.ox + S.w; x++) {
    // THE EVENING, stopped: torn bars of cloud, red under, the last gold low on the left
    const g = clamp(1 - Math.hypot((x - 250) / 900, (y - 168) / 170));
    const wisp = vn(x / 120 + y / 60, y / 7, 21) * 0.6 + vn(x / 34 + y / 20, y / 3.4, 22) * 0.4;
    const t = 0.6 + (y / 178) * 3.0 + g * 2.6 + (wisp > 0.56 ? -1.15 : wisp > 0.5 ? 0.7 : 0);
    S.put(x, y, SKY[clamp(Math.round(t + dither(x, y) * 0.55), 0, 6)]);
  }
  // THE MOUNTAIN, met by lines of sight as low as a man on the plain sees it
  const D = 130, tilt = 0.12;
  for (let x = S.ox; x < S.ox + S.w; x++) {
    let top = 999;
    for (let d = 0; d < D; d += 0.5) {
      const h = hill(x, d);
      const y = Math.floor(PEAK.foot - d * tilt - h);
      if (h < 0.8 && d < 30) continue;
      if (y >= top) continue;
      const nx = hill(x + 1.6, d) - hill(x - 1.6, d), nd = hill(x, d + 1.2) - hill(x, d - 1.2);
      // (the sun from the left, a little toward us)
      let sun = -(nx / 3.2) * 0.86 - 0.05 + (nd / 2.4) * 0.2;
      for (let q = 5; q < 90 && sun > 0; q += 6) if (hill(x - q, d - q * 0.1) > h + q * 0.5 + 1) sun = -0.1;
      const steep = Math.abs(nd / 2.4) + Math.abs(nx / 3.2);
      const rock = steep > 2.5 + vn(x / 5, d / 3, 44) * 1.5;
      for (let Y = Math.min(top - 1, 229); Y >= y; Y--) {
        const k = clamp(Math.round((sun > 0 ? 0.9 + sun * 1.7 : 1.8 + sun * 0.9) - (rock ? 1.2 : 0) + dither(x, Y) * 0.6), 0, 3);
        let c = sun > 0.02 ? HILL.lit[k] : HILL.dark[k];
        // (its foot in the red haze over the plain)
        const f = clamp((Y - 128) / 60) * 0.62;
        if (f > 0) { const q = Math.round(f * 5 + dither(x, Y) * 0.9) / 5; c = c.map((v, i) => v + ([214, 122, 112][i] - v) * clamp(q)) as unknown as RGB; }
        S.put(x, Y, c);
      }
      top = y;
    }
  }
  // (snow torn off its horn by a wind that stopped)
  for (let i = 0; i < 900; i++) {
    const t = hash(i, 1, 51) ** 1.4;
    const x = PEAK.x + 6 + t * 170, y = PEAK.y + 4 + t * 17 + Math.sin(t * 9) * 3 + (hash(i, 2, 51) - 0.5) * (4 + t * 24);
    if (hash(i, 3, 51) > t * 0.75) for (let q = 0; q < 2 + hash(i, 4, 51) * 6; q++) S.put(x + q, y + q * 0.12, hex(hash(i, 5, 51) < 0.5 ? '#ffc896' : '#e88a74'), 0.85);
  }
  // THE FAR PLAIN, up to its foot: rising, all of it shimmering with the army
  for (let x = S.ox; x < S.ox + S.w; x++) for (let y = 160; y < 232; y++) {
    const edge = 171 + 4 * Math.sin(x / 90) - 7 * step(560, 900, x) + 3 * (vn(x / 14, 7, 8) - 0.5);
    if (y < edge) continue;
    const l = vn(x / 40 + y / 5, y / 5, 31) * 0.7 + vn(x / 11, y / 2.4, 32) * 0.3;
    const k = clamp(Math.round(5.9 + (l - 0.42) * 6 + dither(x, y) * 0.5), 4, 9);
    S.put(x, y, SNOW[k]);
  }
}

// ------------------------------------------------------------------------------------------------ THE PLAIN HE WALKS
export interface Mark { x: number; y: number; r: number; turn: number }
export interface Pool { x: number; y: number; rx: number; ry: number }
/** The drifts: how high the snow lies (picture pixels) at a place on the ground, `x` across and `y` down the picture, unlifted. */
function driftOf(x: number, y: number): number {
  const Y = y * 2;
  // (long drifts the wind laid along the army's way, steep where it dropped them)
  const u = (x * 0.36 + Y * 0.93 + 46 * (vn(x / 210, Y / 210, 71) - 0.5) + 14 * (vn(x / 60, Y / 60, 72) - 0.5)) / 128;
  const i = Math.floor(u), t = u - i;
  const big = (t < 0.7 ? smooth(t / 0.7) : 1 - smooth((t - 0.7) / 0.3)) * (4 + 12 * vn(x / 170 + i * 3.1, i * 1.7, 73));
  return big + 5 * vn(x / 90, Y / 90, 74) + 1.5 * vn(x / 23, Y / 30, 75);
}
export function paintPlain(S: Scene, marks: readonly Mark[], pools: readonly Pool[], lights: (x: number, y: number) => number = () => 0, rise: (x: number, y: number) => number = () => 0, own: (x: number, y: number, shut: boolean, sun: number) => RGB | null = () => null, edge: (x: number) => number = BROW): void {
  const drift = (x: number, y: number): number => driftOf(x, y) + rise(x, y);
  const M = new Map<number, Mark[]>();
  for (const m of marks) { const k = Math.floor(m.x / 16) * 4096 + Math.floor(m.y / 16); (M.get(k) ?? M.set(k, []).get(k)!).push(m); }
  for (let x = S.ox; x < S.ox + S.w; x++) {
    const brow = edge(x);
    for (let y = Math.max(S.oy, Math.floor(brow)); y < S.oy + S.h; y++) {
      const e = 2.2;
      const h = drift(x, y);
      const hx = (drift(x + e, y) - drift(x - e, y)) / (2 * e), hy = (drift(x, y + e / 2) - drift(x, y - e / 2)) / (2 * e);
      // (sastrugi: the crust the wind cut, short scales one over the other)
      const s1 = (x * 0.94 - y * 0.68 + 9 * vn(x / 30, y / 11, 81)) / 21, s2 = (x * 0.3 + y * 1.9 + 7 * vn(x / 26, y / 9, 82)) / 8.5;
      const cut = vn(Math.floor(s2) * 3.3 + s1, Math.floor(s2), 83);
      const crust = cut > 0.62 ? (s2 - Math.floor(s2) - 0.35) * 0.55 * clamp((cut - 0.62) * 6) : 0;
      let sun = 0.5 - hx * 1.9 + hy * 0.95 + crust * 0.8 + (vn(x / 130, y / 62, 84) - 0.5) * 0.5 + lights(x, y);
      // (what a drift itself keeps from the sun)
      let hid = false;
      for (let q = 6; q < 84; q += 6) if (drift(x - q * 0.97, y - q * 0.25) > h + q * 0.24 + 2.6) { hid = true; break; }
      const o = (y - S.oy) * S.w + x - S.ox;
      // (no drift's shade longer than two tiles: the snow has blown over it here and there, never at even distances)
      if (hid && vn(x / 36 + y / 80, y / 58, 77) * 0.86 + vn(x / 9, y / 4, 78) * 0.14 < 0.46) hid = false;
      let shut = hid || S.dark[o] === 1;
      let glass = 0;
      for (const p of pools) { const r = Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry) + (vn(x / 15, y / 7, 85) - 0.5) * 0.5; glass = Math.max(glass, 1 - r); }
      let foot = 0;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const m of M.get((Math.floor(x / 16) + a) * 4096 + Math.floor(y / 16) + b) ?? []) {
        const c = Math.cos(m.turn), n = Math.sin(m.turn), dx = x - m.x, dy = (y - m.y) * 2;
        const r = Math.hypot((dx * c + dy * n) / (m.r * 1.7), (-dx * n + dy * c) / m.r);
        // (a print: its near wall to the sun is dark, its far wall lit)
        if (r < 1) foot = Math.max(foot, 1); else if (r < 1.5 && dx > 0 && foot === 0) foot = -1;
      }
      let c: RGB;
      if (glass > 0.06) {
        // ICE under the blown snow: deep, the red sky lying in it, white cracks
        const red = vn(x / 60 + y / 9, y / 4, 86);
        const k = 0.9 + red * 4.2 + (red > 0.6 ? 0.8 : 0) - (shut ? 1.6 : 0) + dither(x, y) * 0.7;
        const cr = Math.abs(vn(x / 19, y / 9, 87) - 0.5);
        c = GLASS[clamp(Math.round(cr < 0.018 ? 5 : cr < 0.034 ? 0.6 : k), 0, 5)];
        if (glass < 0.13) c = SNOW[shut ? 4 : 9];
      } else {
        if (foot < 0) sun += 0.28;
        const d = dither(x, y) * 0.34;
        if (shut) c = SNOW[clamp(Math.round(2.35 + (sun - 0.5) * 1.5 - (foot > 0 ? 1 : 0) + d), 0, 4)];
        else if (foot > 0) c = SNOW[4 + (sun > 0.6 ? 1 : 0)];
        else c = SNOW[clamp(Math.round(6.9 + (sun - 0.5) * 4.2 + d), 5, 10)];
        // (a grain of it catching the light)
        if (!shut && rnd(x, y, 88) > 0.9965) c = SNOW[10];
        else if (shut && rnd(x, y, 88) > 0.9975) c = SNOW[4];
      }
      c = own(x, y, shut, sun) ?? c;
      if (y < brow + 2.2 && !shut) c = SNOW[10]; else if (y < brow + 4 && !shut) c = SNOW[9];
      S.put(x, y, c);
    }
  }
}
/** The soft dark oval under all that stands. */
export function oval(S: Scene, x: number, y: number, r: number): void {
  for (let j = -r / 2; j <= r / 2; j++) for (let i = -r; i <= r; i++) {
    const q = Math.hypot(i / r, j / (r / 2));
    if (q < 1 && 1 - q > (dither(Math.round(x + i), Math.round(y + j)) + 0.5) * 0.7) S.put(x + i, y + j, SNOW[1], 0.6);
  }
}

// ------------------------------------------------------------------------------------------------ THE THAW
/** Wet ground, from black to where the red sky lies in it. */
const EARTH: readonly RGB[] = ['#1a1226', '#2c1c2c', '#422a34', '#5e3e3e', '#7e5646', '#c8705a', '#f0a070'].map(hex);
/** The same ground caught again under new ice. */
const CAUGHT: readonly RGB[] = ['#2a2850', '#3a3a6c', '#54548c', '#7a78b0', '#a8a0cc', '#d8c4dc', '#fff0ea'].map(hex);
/**
 * THE GROUND ROUND HIM: `q` how far out of the warmth a place is (0 where he stands, 1 the ring's edge), `t` how long since he passed
 * (0 now, 1 it is all snow again). Null where the snow is whole.
 */
export function thawed(x: number, y: number, q: number, t: number, shut: boolean): RGB | null {
  const n = vn(x / 17, y / 8, 91) * 0.6 + vn(x / 6, y / 3, 92) * 0.4;
  const d = dither(x, y);
  const edge = q + (n - 0.5) * 0.5;
  if (edge > 1.05) return null;
  // (at the edge the snow stands as a rotten lip over the wet, holed and dripping, dark where the water is in it)
  if (edge > 0.97) return SNOW[shut ? 3 : 10];
  if (edge > 0.9) return SNOW[2 + Math.round(n * 1.4)];
  const isle = vn(x / 13 + 7, y / 6, 93) * 0.65 + vn(x / 5, y / 2.6, 94) * 0.35;
  if (edge > 0.52 && isle > 0.82 - edge * 0.3) { const k = isle - (0.82 - edge * 0.3); return k < 0.03 ? SNOW[3] : SNOW[shut ? 4 : k > 0.1 ? 9 : 7]; }
  // (water lying in the low places, the red evening in it)
  const pool = vn(x / 38 + 3, y / 13, 95) * 0.75 + vn(x / 9, y / 4, 96) * 0.25;
  let k = 1.5 + n * 2.2 + d * 0.5 - (shut ? 0.9 : 0);
  if (pool > 0.57) k = pool < 0.585 ? 0.4 : shut ? 1.4 : 3.6 + vn(x / 30, y / 2.2, 97) * 3 + d * 0.6;
  // (last year's grass, laid flat)
  else if (vn(x / 7 + y / 3, y / 1.6, 98) > 0.74) k += 1.2;
  const c = EARTH[clamp(Math.round(k), 0, 6)];
  if (t <= 0) return c;
  t += ((vn(x / 13, y / 6, 102) - 0.5) * 0.4 - 0.06) * Math.min(1, t * 9);
  if (t <= 0.012) return c;
  // BEHIND HIM it is caught again: a skin of ice first, then ferns of frost over it, then snow
  const frost = vn(x / 11, y / 5, 99) * 0.5 + vn(x / 3.5, y / 2, 100) * 0.5;
  if (frost < t * 1.05 - 0.12) return SNOW[shut ? 4 : frost < t * 0.8 - 0.2 ? 8 : 9];
  const line = Math.abs(vn(x / 21, y / 9, 101) - 0.5);
  return line < 0.012 ? CAUGHT[6] : CAUGHT[clamp(Math.round(k * 0.8 + t * 1.6), 0, 5)];
}
/** Steam off what was ice a breath ago: torn, rising, leaning with the last of the wind. */
export function steam(S: Scene, x: number, y: number, w: number, h: number, thick: number, seed: number, near = Infinity): void {
  // (strands, each winding its own way up, wider and more torn as it goes)
  const N = 2 + Math.round(thick * 3);
  for (let n = 0; n < N; n++) {
    const x0 = x + (hash(n, 1, seed) - 0.5) * w * 1.4, high = h * (0.55 + hash(n, 2, seed) * 0.5), ph = hash(n, 3, seed) * 6.3;
    for (let j = 0; j < high; j++) {
      const k = j / high, mid = x0 + Math.sin(j / 8 + ph) * (1.5 + k * 4) + k * k * 14, wide = 1 + Math.sin(k * 2.9) * 3.4;
      for (let i = -wide; i <= wide; i++) if (vn((mid + i) / 3 + n * 7, j / 5 + seed, 113) > 0.36 + k * 0.32) S.hides(mid + i, y - j, near) || S.put(mid + i, y - j, hex(k < 0.3 ? '#fff2e6' : k < 0.65 ? '#fbdcd2' : '#e6c0ca'), 0.8 - k * 0.25);
    }
  }
}
/** PLATES OF ICE BURSTING OFF: broken corners, a light side and a dark, thrown the way `a` (radians) and falling. */
export function plates(S: Scene, x: number, y: number, near: number, n: number, far: number, a: number, wide: number, seed: number, size = 1): void {
  for (let i = 0; i < n; i++) {
    const t = a + (hash(i, 1, seed) - 0.5) * wide, q = far * (0.15 + hash(i, 2, seed) * 0.85);
    const X = x + Math.cos(t) * q, Y = y + Math.sin(t) * q * 0.85 + q * q * 0.004;
    const r = (1.2 + hash(i, 3, seed) ** 3 * 5) * size, turn = hash(i, 4, seed) * 6.3, m = 4 + Math.floor(hash(i, 5, seed) * 3);
    const rim = (b: number): number => { let e = 9; for (let c = 0; c < m; c++) { const g = turn + (c / m) * 6.283; e = Math.min(e, (0.55 + 0.45 * hash(i, c, seed + 1)) / Math.max(0.05, Math.cos(b - g))); } return e; };
    const R = Math.ceil(r * 2);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) {
      const d = Math.hypot(u, v) / r, e = Math.min(1.7, rim(Math.atan2(v, u)));
      if (d > e) continue;
      const lit = u * -0.5 + v * -0.85 > r * 0.15;
      S.at(X + u, Y + v, near + 6, d > e - 1.1 / r && r > 3 ? (lit ? [255, 246, 238] : [54, 48, 112]) : lit ? [206, 194, 250] : [116, 106, 200]);
    }
  }
}
// ------------------------------------------------------------------------------------------------ THE ARROWS
const FROST = hex('#e8c4c0'), SHAFT = hex('#2a1a28'), SHAFT2 = hex('#7a4a3a'), HEAD = hex('#fff0dc'), HEAD2 = hex('#6c6a9c'), FLETCH = [hex('#a82a34'), hex('#e8c08a')];
/** One arrow hung in the air: `x`,`y` the place on the snow under its middle, `h` how high it hangs, `turn` how it lies on the picture (radians, up is less than 0). */
export interface Arrow { x: number; y: number; h: number; turn: number; long: number; seed: number }
export function arrowShade(S: Scene, a: Arrow): void {
  // (its shadow lies along the way it flies, on the flat of the snow)
  const X = a.x + a.h * CAST[0], Y = a.y + a.h * CAST[1];
  const rise = Math.sin(-a.turn - 0.2) * a.long;
  const dx = Math.cos(a.turn) * a.long + rise * CAST[0], dy = -0.21 * a.long + rise * CAST[1];
  for (let i = 0; i <= 60; i++) { const t = i / 60 - 0.5; S.shade(X + dx * t, Y + dy * t); if (t < -0.32 || t > 0.42) S.shade(X + dx * t, Y + dy * t + 1); }
}
export function arrow(S: Scene, a: Arrow): void {
  const c = Math.cos(a.turn), s = Math.sin(a.turn), L = a.long;
  const X = a.x, Y = a.y - a.h, n = 1.5 * a.y + 0.5 * a.h;
  const dot = (u: number, v: number, col: RGB): void => S.at(X + c * u - s * v, Y + s * u + c * v, n, col);
  for (let u = -L / 2; u < L / 2; u += 0.5) { dot(u, 0, u > 0 && hash(Math.floor(u / 3), a.seed, 4) < 0.5 ? SHAFT2 : SHAFT); dot(u, -1, hash(Math.floor(u / 5), a.seed, 5) < 0.3 ? FROST : SHAFT2); }
  for (let u = 0; u < 6; u += 0.5) for (let v = -2; v <= 2; v++) if (Math.abs(v) <= (6 - u) * 0.45) dot(L / 2 + u, v, v > 0 ? HEAD2 : HEAD);
  for (let u = 0; u < 7; u += 0.5) for (const v of [-2, -1, 1, 2]) if (Math.abs(v) < 2 || u < 5) dot(-L / 2 + u - Math.abs(v) * 0.8, v, FLETCH[0]);
  // (ice grown down from it)
  for (let i = 0; i < 2; i++) { const u = (hash(a.seed, i, 6) - 0.45) * L * 0.8, l = 2 + hash(a.seed, i, 7) * 5; for (let k = 1; k < l; k++) S.at(X + c * u, Y + s * u + k, n, hex(k < l * 0.5 ? '#c8b8e8' : '#fff0e8')); }
}
/** Snow and ice in the air, stopped. */
export function motes(S: Scene, n: number, seed: number, keep: (x: number, y: number) => boolean = () => true): void {
  for (let i = 0; i < n; i++) {
    const x = hash(i, 1, seed) * 1266, y = 60 + hash(i, 2, seed) * 520;
    if (!keep(x, y)) continue;
    const big = hash(i, 3, seed) > 0.86;
    const c = hex(['#ffe6cc', '#f0c4b4', '#d8c0e4'][i % 3]);
    S.put(x, y, c, 0.9); if (big) { S.put(x + 1, y, c, 0.9); S.put(x, y + 1, c, 0.9); S.put(x + 1, y + 1, hex('#a088bc'), 0.8); }
  }
}
/** The screen's dark edges, as the game lays them (`deep` 0.26, a day's). */
export function vignette(S: Scene, deep = 0.26): void {
  for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
    const r = Math.hypot((x + S.ox - 633) / 733, (y + S.oy - 292) / 390);
    const k = 1 - deep * step(0.55, 1.25, r);
    const o = (y * S.w + x) * 4;
    S.rgb[o] *= k; S.rgb[o + 1] *= k * 0.985 + 0.0; S.rgb[o + 2] = S.rgb[o + 2] * (k * 0.8 + 0.2);
  }
}
/** A picture with its own clear parts (the hero, the buttons) laid over, or in among the rest by its place. */
export function over(S: Scene, d: Uint8Array | Uint8ClampedArray, w: number, h: number, x0: number, y0: number, footY: number | null): void {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4;
    const a = d[o + 3] / 255;
    if (a < 0.01) continue;
    const c: RGB = [d[o], d[o + 1], d[o + 2]];
    if (footY === null) S.put(x + x0, y + y0, c, a);
    else S.at(x + x0, y + y0, 1.5 * footY + 0.5 * Math.max(0, footY - y - y0) + 2, c, a);
  }
}
export const INKED = hex(INK);
export type { Px };
