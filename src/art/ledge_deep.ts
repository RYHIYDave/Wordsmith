// WHAT LIES BEYOND THE LEDGE ROAD (ledge_anew.ts): one wide picture under everything, closing on itself from left to right and sliding a little as he goes:
// the sky, violet over his head and pale at its foot; far mountains in three depths, the further the paler and the simpler; and from their feet to the
// foot of the picture THE SEA OF CLOUD, lit from the other side of the mountain: long banks one before another, their heads white, their valleys blue.
// `bank`: a torn bank of it by itself, that drifts before the far picture. `bird`: her shadow's own shape, six beats of it. Numbers of its own (COLOURS).
import { h2, noise } from './solid/shapes';

export const PW = 1792, PH = 900, FOOT = 330; // (FOOT: where the sea begins under the sky)
export const BW = 1024, BH = 190;
type RGB = [number, number, number];
export const COLOURS: RGB[] = [[0, 0, 0]];
const ramp = (n: number, ...c: RGB[]): number => { const at = COLOURS.length; for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (c.length - 1), k = Math.min(c.length - 2, Math.floor(t)); COLOURS.push([0, 1, 2].map((q) => Math.round(c[k][q] + (c[k + 1][q] - c[k][q]) * (t - k))) as RGB); } return at; };
const AIR = ramp(18, [70, 84, 138], [92, 110, 164], [128, 148, 194], [174, 190, 220], [216, 225, 238]);
/** Each range: its shade, its body, its side to the light, its snow in the shade, its snow lit. */
const RANGE = [ramp(5, [168, 184, 216], [178, 193, 221], [190, 204, 227], [202, 214, 232], [222, 230, 240]), ramp(5, [122, 139, 184], [137, 154, 195], [156, 172, 207], [180, 195, 221], [214, 224, 238]), ramp(5, [80, 94, 144], [96, 111, 159], [118, 134, 178], [154, 171, 206], [206, 218, 234])];
/** The cloud, from its deepest valley to its heads. */
export const CLOUD = ramp(9, [98, 118, 172], [116, 137, 187], [136, 156, 200], [157, 175, 212], [179, 194, 222], [200, 212, 231], [220, 228, 240], [236, 241, 247], [250, 252, 253]);
const mx = Math.max, mn = Math.min;
/** Noise that closes on itself every `n` over the picture's breadth. */
const ring = (x: number, w: number, n: number, y: number, s: number): number => {
  const u = (x / w) * n, i = Math.floor(u), f = u - i, k = f * f * (3 - 2 * f), j = Math.floor(y), g = y - j, q = g * g * (3 - 2 * g), at = (a: number, b: number): number => h2(((a % n) + n) % n, b, s);
  return (at(i, j) * (1 - k) + at(i + 1, j) * k) * (1 - q) + (at(i, j + 1) * (1 - k) + at(i + 1, j + 1) * k) * q;
};
const pointed = (x: number, n: number, s: number): number => { const u = (x / PW) * n, i = Math.floor(u), f = u - i, at = (a: number): number => h2(((a % n) + n) % n, 1, s); return at(i) * (1 - f) + at(i + 1) * f; };
/** How high a range stands at x (dots over the sea's edge): crags with straight sides. */
const PEAKS = [[7, 92, 46], [5, 150, 30], [4, 196, -6]];
const crag = (x: number, r: number): number => { const [n, h, low] = PEAKS[r], a = pointed(x, n * 2, 11 + r); return low + Math.pow(a, 1.7) * h + (pointed(x, n * 9, 21 + r) - 0.5) * h * 0.2 + (pointed(x, n * 31, 31 + r) - 0.5) * h * 0.07; };
/** THE SEA AS A LAND OF HEAPS seen from above, going away: how high it stands (0 to 1.4) at x, at the line of the picture `y` its foot is on. Heaps are round on their heads and
 *  sharp where two meet; the further off the smaller, four sizes going over into one another. */
const heapAt = (x: number, y: number, w = PW): number => {
  const t = mx(0.001, mn(1, (y - FOOT) / 640)), o = 5.6 - 3.9 * Math.pow(t, 0.42), k = Math.floor(o), f = o - k; // (2 to the o: how many over the picture's breadth)
  const one = (q: number): number => {
    const n = Math.max(3, Math.round(3 * Math.pow(2, q - 1))), c = w / n, v = y / (c * 0.36), warp = (ring(x, w, n * 2, v * 2, 301 + q) - 0.5) * c * 0.5, u = x + warp;
    const B = (m: number, s: number, g: number): number => Math.pow(Math.abs(ring(u, w, n * m, v * m * g, s + q) * 2 - 1), 0.72);
    return 0.62 * mn(1, B(1, 311, 1) * 1.25) + 0.36 * B(2.0, 321, 1) + 0.2 * B(4, 331, 1);
  };
  const g = f * f * (3 - 2 * f);
  return one(k) * (1 - g) + one(k + 1) * g;
};
let sea = new Uint8Array(0), snow: Float32Array[] = [];
const UP0 = 40;
export function ready(): void {
  if (sea.length) return;
  const H = PH - FOOT + UP0;
  sea = new Uint8Array(PW * H);
  for (let x = 0; x < PW; x++) {
    let low = H;
    for (let y = PH + 150; y > FOOT + 1; y -= y > FOOT + 160 ? 1 : 0.5) {
      const t = mn(1.2, (y - FOOT) / 640), hi = 5 + 128 * Math.pow(t, 0.9), h = heapAt(x, y), top = Math.round(y - h * hi) - FOOT + UP0;
      if (top >= low) continue;
      // (lit from the left and from behind the heap; its hollows blue; far off all of it paler)
      const e = 2 + 10 * t, side = (h - heapAt(x - e, y)) * hi / e, back = (h - heapAt(x, y - e * 0.6)) * hi / e;
      const v = 0.1 + h * 6.9 - mx(-1.3, mn(1.5, side * 1.5)) * 1.15 + mx(-0.9, mn(0.9, back)) * 0.7 + (1 - mn(1, t * 5)) * 1.5, c = CLOUD + mx(0, mn(8, Math.round(v)));
      for (let q = mx(0, top); q < low; q++) sea[q * PW + x] = c;
      low = mx(0, top);
    }
  }
  snow = [0, 1, 2].map((r) => Float32Array.from({ length: PW }, (_, x) => FOOT + 10 - crag(x, r)));
}
export function dot(x: number, y: number): number {
  ready();
  // (the nearest bank first)
  if (y >= FOOT - UP0) { const c = sea[(y - FOOT + UP0) * PW + x]; if (c) return c; }
  for (let r = 2; r >= 0; r--) {
    const d = y - snow[r][x];
    if (d < 0) continue;
    // (planes: which way the crag falls there says how bright it is; snow on its upper part, its edge going down in the gullies)
    const at = (q: number): number => snow[r][((q % PW) + PW) % PW], side = at(x + 6) - at(x - 6) + (pointed(x + d * (h2(Math.floor(x / 90), r, 41) > 0.5 ? 0.8 : -0.8), 40 + r * 9, 42 + r) - 0.5) * 9, up = d < 16 + r * 12 + (pointed(x, 90, 51 + r) - 0.5) * (22 + r * 14), foot = d > 62 + r * 26;
    if (up) return RANGE[r] + (side > 0 ? 3 : 4);
    if (foot && r > 0) return RANGE[r - 1] + 1;
    return RANGE[r] + (side > 2 ? 0 : side > -2.5 ? 1 : 2);
  }
  // the sky, in flat bands, their edges long and torn; a few thin feathers of high cloud
  const t = mn(1, mx(0, y / (FOOT + 4))), v = Math.pow(t, 1.25) * 16.6 + (ring(x, PW, 6, y / 21, 61) - 0.5) * 1.3, hi = ring(x + y * 2, PW, 7, y / 13, 62);
  return AIR + mx(0, mn(17, Math.round(v + (hi > 0.74 && y > 40 && y < 230 ? 2 : 0))));
}
/** A bank by itself, thin at both ends, its foot torn into rags: what drifts by before the far picture. */
export function bank(x: number, y: number): number {
  const u = x / BW, body = mx(0, Math.sin(mn(1, u * 1.9) * 3.1416)) * 0.9 + mx(0, Math.sin(mx(0, u * 2.3 - 1.25) * 3.1416)) * (u < 0.98 ? 0.62 : 0), h = (q: number): number => heapAt((q + PW) % PW, FOOT + 520), top = (q: number): number => 128 - body * (34 + 74 * h(q)), d = y - top(x), foot = 134 + body * 24 + (noise(x / 13, 1, 5) - 0.5) * 26;
  if (body < 0.05 || d < 0 || y > foot || (y > foot - 22 && noise(x / 15, y / 3, 6) > 0.55)) return 0;
  const g = heapAt((x + 300) % PW, FOOT + 330 + d * 2.2), s = (g - heapAt((x + 292) % PW, FOOT + 330 + d * 2.2)) * 5;
  return CLOUD + mx(2, mn(8, Math.round(7.4 - (d / 90) * 3.2 + (g - 0.6) * 3.4 - s)));
}
export const tones = (): { night: RGB[]; day: RGB[] } => ({ night: COLOURS, day: COLOURS });

// --- her shadow ---
/** HER SHAPE FROM ABOVE, a real vulture's: wings broad as doors with seven long fingers each, held a little forward; a small bare head on a long crooked neck; a short
 *  fan of a tail. x across her wings (-1 to 1), y from her beak (-0.5) to her tail (0.5); `k` 0 to 5: a slow beat, her wings drawn in and spread again. */
export const BIRD = 256;
export function bird(x: number, y: number, k: number): boolean {
  const beat = [0, 0.05, 0.12, 0.16, 0.11, 0.04][k], u = Math.abs(x) / (1 - beat * 1.3);
  if (Math.hypot(x / 0.12, (y - 0.02) / 0.22) < 1) return true;
  // (the neck: out of a ruff, to one side and back; the head, its hooked beak)
  if (Math.hypot(x / 0.075, (y + 0.17) / 0.06) < 1) return true;
  if (y < -0.15 && y > -0.36) { const c = 0.05 * Math.sin((y + 0.36) * 15); if (Math.abs(x - c) < 0.024) return true; }
  if (Math.hypot((x - 0.012) / 0.034, (y + 0.375) / 0.04) < 1 || (y < -0.39 && y > -0.46 && Math.abs(x - 0.012 + (y + 0.39) * 0.35) < (y + 0.47) * 0.24)) return true;
  if (y > 0.14 && y < 0.36 && Math.abs(x) < 0.07 + (y - 0.14) * 0.5 && y < 0.36 - Math.abs(x) * 0.35 - ((Math.abs(x) * 24) % 1) * 0.03) return true;
  if (u > 1) return false;
  const front = -0.08 - 0.13 * Math.sin(mn(1, u / 0.5) * 1.5708) + mx(0, u - 0.62) * (0.2 + beat * 1.5), wide = 0.44 - 0.1 * mx(0, 0.35 - u);
  if (u < 0.62) return y > front && y < front + wide - ((u * 13) % 1) * 0.04 - mx(0, 0.16 - u) * 0.4;
  const n = 7, f = (y - front) / (wide * 1.1), i = Math.floor(f * n), g = f * n - i;
  if (f < 0 || i >= n) return false;
  const tip = [0.9, 0.98, 1.0, 0.99, 0.95, 0.88, 0.78][i], open = mn(0.56, mx(0, (u - 0.66) * 2.4));
  return u < tip && g > open * 0.5 && g < 1 - open * 0.5 * (u > tip - 0.05 ? 1.5 : 1);
}
/** WHERE THE CLOUD HAS TORN: its hole, laid over the painted land (ledge_anew.gd): 0 the land is seen, 255 nothing of this is, else the cloud's own rim: over it the bank's lit
 *  thickness hanging down, under it the heads of the bank before it. */
export const TW = 800, TH = 300;
export function tear(x: number, y: number): number {
  const u = (x - TW / 2) / (TW / 2 - 14), e = Math.sqrt(mx(0, 1 - Math.pow(Math.abs(u), 2.4))), h = heapAt((x + 640) % PW, FOOT + 300), g = heapAt((x + 1100) % PW, FOOT + 430), r = (noise(x / 9, 3, 7) - 0.5) * 7;
  if (e < 0.06) return 255;
  const top = 118 - e * (84 + 0) + (h - 0.6) * 46 + r, thick = (16 + 26 * h) * e, low = 170 + e * 104 - g * 52 + r;
  if (y < top || y > low + 40 || top > low) return y > low ? 255 : 255;
  if (y < top + thick) return CLOUD + mx(1, mn(7, Math.round(6.8 - ((y - top) / thick) * 4.4 + (noise(x / 13, y / 9, 8) - 0.5) * 2)));
  if (y > low) { const d = y - low; return d > 26 * e + (noise(x / 11, y / 3, 9) - 0.5) * 22 ? 255 : CLOUD + mn(8, Math.round(8 - d / 12)); }
  return 0;
}
