// WHAT HIS WORDS HEAP UP: SNOW, STEAM AND STORM, each a body with a lit side, a shaded side and folds, never a flat cloth (tools/wsboss_look_bake.ts bakes them; godot/scripts/act3/ws_anew_paint.gd moves them).
// A heap is so many round lobes; what is seen is their common surface, stirred, lit from the upper left as he is, in seven flat tones.
import { Px } from '../engine/px';
import { hash } from './kit';
import { ramp7 } from './anew_solid';
import type { RGB } from './anew_solid';
import { put } from './wsboss_runes';
const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e), h = (p: number, q: number): number => hash(p, q, s); return (h(i, j) * (1 - A) + h(i + 1, j) * A) * (1 - E) + (h(i, j + 1) * (1 - A) + h(i + 1, j + 1) * A) * E; };
const fbm = (x: number, y: number, s: number): number => 0.55 * noise(x, y, s) + 0.3 * noise(x * 2.1, y * 2.1, s + 1) + 0.15 * noise(x * 4.3, y * 4.3, s + 2);
const TAU = Math.PI * 2;
export const STEAM7 = ramp7('#5e6884', '#7c88a4', '#9ca8c0', '#bcc6d6', '#d8dfe8', '#eef2f5', '#ffffff');
export const SNOW7 = ramp7('#3a5c94', '#5580b6', '#7fa6d0', '#a9c9e4', '#cfe3f1', '#ecf6fb', '#ffffff');
export const STORM7 = ramp7('#141829', '#1f263c', '#2d3751', '#414e6b', '#5d6c8a', '#8d9cb4', '#ccd8e2');
export interface Lobe { x: number; y: number; z: number; r: number }
interface Look { ramp: readonly RGB[]; seed: number; stir: number; rag: number; low?: (x: number, y: number) => number; rim?: number; gain?: number; base?: number; thin?: number }
/** `L` in a picture `W` by `H`, its middle at the bottom's `ax`, `ay`. */
export function heap(W: number, H: number, ax: number, ay: number, L: readonly Lobe[], k: Look): Px {
  const px = new Px(W, H), Z = new Float32Array(W * H).fill(-1), of = new Int16Array(W * H).fill(-1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x - ax + k.stir * (fbm(x * 0.07 + k.seed * 3.1, y * 0.07 + 5, 101) - 0.5) * 2 + k.rag * (noise(x * 0.33, y * 0.33 + k.seed, 104) - 0.5) * 2, Y = y - ay + k.stir * (fbm(x * 0.07 + 40, y * 0.07 + k.seed * 2.3, 102) - 0.5) * 2 + k.rag * (noise(x * 0.33 + 9, y * 0.33 + k.seed, 105) - 0.5) * 2;
    for (let i = 0; i < L.length; i++) { const l = L[i], dx = X - l.x, dy = Y - l.y, q = l.r * l.r - dx * dx - dy * dy; if (q <= 0) continue; const z = l.z + Math.sqrt(q) * 0.85 + 60; if (z > Z[y * W + x]) { Z[y * W + x] = z; of[y * W + x] = i; } }
  }
  const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? -1 : Z[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const z = at(x, y); if (z < 0) continue;
    if (k.thin && fbm(x * 0.16 + k.seed, y * 0.2, 107) < k.thin) continue;
    let gx = 0, gy = 0, crease = 0;
    for (const e of [2, 4]) { const s = (a: number): number => (a < 0 ? z - e * 1.6 : a); gx += (s(at(x + e, y)) - s(at(x - e, y))) / (4 * e); gy += (s(at(x, y + e)) - s(at(x, y - e))) / (4 * e); for (const [i, j] of [[e, 0], [-e, 0], [0, -e], [0, e]]) crease += Math.max(0, Math.min(9, at(x + i, y + j) - z - 2)) / 18; }
    const n = Math.hypot(gx, gy, 1), lit = (gx * 0.55 + gy * 0.72 + 0.42) / n;
    let t = (k.base ?? 2.6) + lit * (k.gain ?? 3.4) - crease * 0.9 + 1.0 * (fbm(x * 0.11 + 7, y * 0.13 + k.seed, 103) - 0.5) - (k.low ? k.low(x - ax, y - ay) : 0);
    // (the side the light comes from: a thin edge of it, brighter)
    if (k.rim && at(x - 2, y - 2) < 0) t += k.rim;
    put(px, x, y, k.ramp[Math.max(0, Math.min(6, Math.floor(t)))]);
  }
  return px;
}
/** A PUFF rolling over itself: `v` which, `u` 0 to 1 through its roll (it closes on itself). */
export function puff(v: number, u: number, ramp: readonly RGB[] = STEAM7): Px {
  const R = [30, 25, 34, 28, 50, 42][v], n = v > 3 ? 13 : 9, L: Lobe[] = [{ x: 0, y: -R * 0.75, z: -6, r: R * 0.74 }];
  for (let i = 0; i < n; i++) { const a = (i / n + (u / n) * (v % 2 ? 1 : -1)) * TAU, e = 0.75 + 0.35 * hash(i, v, 111); L.push({ x: Math.cos(a) * R * 0.82 * e, y: -R * 0.78 + Math.sin(a) * R * 0.5 * e, z: 6 * Math.sin(a) + 5 * hash(i, v, 112), r: R * (0.34 + 0.2 * hash(i, v, 113) + 0.04 * Math.sin(u * TAU + i)) }); }
  return heap(Math.ceil(R * 3.1), Math.ceil(R * 2.3), R * 1.55, R * 2.05, L, { ramp, seed: v + 1, stir: 4, rag: 1.6, base: 2.5, gain: 4.2, low: (_x, y) => 2.2 * Math.max(0, 1 + y / (R * 0.75)) });
}
/** THE HEAD OF AN AVALANCHE: a wall of snow as high as a man and a half, its crest thrown forward and rolling down its own face, blue shade under it, its foot blown to dust. */
export function crest(v: number, u: number): Px {
  const W = 164, H = 118, L: Lobe[] = [];
  for (let i = 0; i < 10; i++) { const x = -40 + i * 8.9, e = 1 - 0.45 * (x / 46) ** 4; L.push({ x, y: -26 * e - 9 * hash(i, v, 121), z: -22, r: (22 + 5 * hash(i, v, 122)) * e }); }
  // (the lobes of its crest go over the top and down before it, one after another)
  for (let i = 0; i < 15; i++) { const w = (i / 15 + u / 3 + hash(i, v, 123) * 0.12) % 1, x = -46 + ((i * 37 + v * 13) % 93), up = 64 - 9 * hash(i, v, 124) - Math.abs(x) * 0.3; L.push({ x, y: -up + 54 * w * w, z: 2 + 26 * Math.sin(Math.min(1, w * 1.5) * Math.PI * 0.5) - 8 * w, r: (15 + 7 * hash(i, v, 125)) * (0.85 + 0.35 * Math.sin(w * Math.PI)) }); }
  const px = heap(W, H, W / 2, H - 20, L, { ramp: SNOW7, seed: v * 5 + 3, stir: 5, rag: 2.2, base: 2.9, gain: 3.6, rim: 0.8, low: (_x, y) => 2.6 * Math.max(0, Math.min(1, (y + 40) / 30)) - 0.8 * Math.max(0, (y + 9) / 9) });
  // (clods and dust thrown before it)
  for (let i = 0; i < 40; i++) { const w = (hash(i, v, 126) + u * (1 + (i % 2))) % 1, x = Math.round(W / 2 + (hash(i, v, 127) - 0.5) * 118), y = Math.round(H - 20 - 66 + 72 * w * w - 16 * Math.sin(w * Math.PI) * hash(i, 1, 128)), s = 1 + Math.floor(3 * hash(i, v, 129)); for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) put(px, x + a, y + b, SNOW7[a + b === 0 ? 6 : 4]); }
  return px;
}
/** A DRIFT, knee high: smooth, its lee side blue, its edge run out thin over the stones. */
export function bank(v: number): Px {
  const W = [104, 84, 66][v], H = 34, L: Lobe[] = []; for (let i = 0; i < 9; i++) { const u = (i / 8) * 2 - 1, r = 15 - 9 * u * u + 3 * hash(i, v, 131); L.push({ x: u * (W * 0.42), y: r * 0.55 - 5, z: 0, r: r + 4 }); }
  const px = heap(W, H, W / 2, H - 9, L, { ramp: SNOW7, seed: v + 20, stir: 2.2, rag: 0.8, base: 3.7, gain: 2.6, rim: 0.7 });
  // (its foot: rows of it run out, torn)
  for (let y = H - 9; y < H; y++) for (let x = 0; x < W; x++) { const e = (y - H + 9) / 9, w = Math.abs(x - W / 2) / (W * 0.5); if (w > 1 - 0.5 * e * e || noise(x * 0.14 + v * 9, y * 0.6, 132) < 0.12 + 0.6 * e) px.d[(y * W + x) * 4 + 3] = 0; else put(px, x, y, SNOW7[e > 0.5 ? 3 : 4]); }
  return px;
}
/** A STORM CLOUD standing up: a slate belly flat below, heads heaped to a tower, a pale rim where the light still is. */
export function tower(v: number): Px {
  const W = [248, 200, 186][v], H = [176, 132, 150][v], L: Lobe[] = [], tall = H - 34;
  for (let i = 0; i < 12; i++) L.push({ x: (i / 11 - 0.5) * W * 0.72, y: -12 - 9 * hash(i, v, 148), z: -14, r: 19 + 6 * hash(i, v, 149) });
  for (let i = 0; i < 5; i++) L.push({ x: (i - 2) * W * 0.12, y: -tall * (0.36 - 0.05 * Math.abs(i - 2)), z: -20, r: tall * 0.24 });
  for (let i = 0; i < 46; i++) { const w = hash(i, v, 141) ** 1.5, side = (hash(i, v, 142) - 0.5) * 2, lean = [0.08, -0.12, 0.1][v] * W * w, x = side * W * 0.4 * (1 - 0.72 * w) + lean; L.push({ x, y: -16 - w * tall * (0.84 - 0.18 * Math.abs(side)), z: 14 * (hash(i, v, 143) - 0.5) - 16 * w, r: (15 + 15 * hash(i, v, 144)) * (1 - 0.25 * w) }); }
  const px = heap(W, H, W / 2, H - 14, L, { ramp: STORM7, seed: v * 7 + 2, stir: 6, rag: 2, base: 2.0, gain: 3.4, rim: 1.6, low: (_x, y) => 1.7 * Math.max(0, Math.min(1, 1 + y / (tall * 0.5))) });
  // (its belly: rags of it hang and trail)
  for (let x = 0; x < W; x++) { if (!px.d[((H - 19) * W + x) * 4 + 3]) continue; const u = Math.abs(x / W - 0.5) * 2, long = (1 - u * u) * (4 + 15 * noise(x * 0.09, v * 3, 145) + 5 * noise(x * 0.4, v, 146)); for (let y = 0; y < long; y++) { const Y = H - 16 + y; if (Y < H && noise(x * 0.25, Y * 0.1, 147) > 0.25 * (y / long)) put(px, x, Y, STORM7[y / long > 0.7 ? 1 : y / long > 0.3 ? 0 : 1]); } }
  return px;
}
/** ONE SPIKE OF FROST: a clean crystal of three faces, deep blue in its foot, clear above, a bright edge toward the light, sharp; `h` tall, leaning `lean` dots a dot; two small ones at its foot. */
export const SPIKE7 = ramp7('#14306e', '#21509a', '#3a78c4', '#64a6e2', '#9ad0f4', '#d2effd', '#ffffff');
export function spike(h: number, lean: number, v: number): Px {
  const W = Math.ceil(h * (0.5 + Math.abs(lean)) * 2 + 26), H = h + 12, px = new Px(W, H), X0 = W / 2, Y0 = H - 6;
  const one = (x0: number, y0: number, hh: number, ln: number, s: number): void => {
    const wide = hh * (0.115 + 0.03 * hash(s, v, 161)) + 2.2, ridge = -0.25 + 0.3 * hash(s, v, 162);
    for (let y = 0; y <= hh; y++) {
      // (broadest a little above the floor, its tip cut slantwise to a point)
      const u = y / hh, w = u < 0.14 ? wide * (0.78 + 1.57 * u) : wide * (1 - (u - 0.14) / 0.86) ** 0.82, mid = x0 + ln * y;
      for (let x = Math.ceil(mid - w); x <= mid + w; x++) {
        const q = (x - mid) / Math.max(0.6, w), left = q < ridge, right = q > ridge + 0.62;
        let t = 0.4 + 4.3 * u ** 0.75 + (left ? 1.5 : right ? -1.5 : 0) - 1.5 * Math.max(0, 0.2 - u) * 5 * 0.4;
        // (its two ridges, a clear vein inside, a flaw across)
        if (Math.abs(q - ridge) * w < 0.55) t += 1.3; if (x - (mid - w) < 1.1) t = Math.max(t + 1, 5 + (u > 0.25 ? 1 : 0)); if (!left && !right && noise(x * 0.4 + s, (y + x * 0.6) * 0.13, 163) > 0.72) t += 1; if (noise(3 + s, y * 0.21 + q * 0.5, 164) > 0.84) t -= 1;
        if (u > 0.93) t = 6;
        put(px, Math.round(x + X0), Math.round(Y0 - y - y0), SPIKE7[Math.max(0, Math.min(6, Math.floor(t)))]);
      }
    }
  };
  const d = lean >= 0 ? 1 : -1;
  one(-d * h * 0.13 - d * 2, 2, h * (0.36 + 0.14 * hash(1, v, 165)), lean - d * 0.3, 1); one(0, 0, h, lean, 2); one(d * h * 0.12 + d * 2, -2, h * (0.26 + 0.16 * hash(2, v, 166)), lean + d * 0.35, 3);
  return px;
}
/** A BOULDER HALF IN THE SNOW: rough rock, broad faces broken off it, snow lying on its top, more of it heaped against its foot. */
const CRAG7 = ramp7('#1c2030', '#2b3044', '#40465c', '#5b6276', '#7c8494', '#a3aab4', '#cdd4da');
export function snowrock(v: number): Px {
  const R = [30, 24, 36][v], W = Math.ceil(R * 3.2), H = Math.ceil(R * 1.9), px = new Px(W, H), cx = W / 2, foot = H - 7, n = 8;
  // (cut by planes: each keeps what lies within it)
  const P = Array.from({ length: n }, (_, i) => { const a = Math.PI * (0.02 + (0.96 * i) / (n - 1)) + 0.16 * (hash(i, v, 171) - 0.5); return { c: -Math.cos(a), s: -Math.sin(a), d: R * (0.92 + 0.3 * (hash(i, v, 172) - 0.5)) }; });
  const inside = (x: number, y: number): number => Math.min(...P.map((p) => p.d - (x * p.c + y * p.s * 1.05)));
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    const x = X - cx, y = Y - foot, line = 3.5 * (noise(X * 0.16, v * 7, 173) - 0.4) - 2;
    const k = inside(x + 2.4 * (noise(X * 0.3, Y * 0.3, 174) - 0.5), y + 2.4 * (noise(X * 0.3 + 9, Y * 0.3, 175) - 0.5));
    if (k < 0 || y > line) continue;
    // (which of its broad faces: a few lines through it)
    const f1 = x * 0.8 + y * 0.6 + R * 0.12 * (hash(1, v, 176) - 0.5) + 2.5 * (noise(Y * 0.2, 3, 177) - 0.5), f2 = x * 0.25 - y + -R * 0.42 + 2 * (noise(X * 0.2, 4, 178) - 0.5);
    let t = f2 > 0 ? (f1 < 0 ? 4.6 : 3.2) : f1 < 0 ? 3.3 : 1.4; if (Math.abs(f1) < 0.8 || (Math.abs(f2) < 0.8 && x < R * 0.5)) t += 1; t += 2.0 * (fbm(X * 0.22, Y * 0.22 + v * 5, 179) - 0.5); if (noise(X * 0.12 + Y * 0.22, Y * 0.05, 180) > 0.8) t -= 1.4;
    const cap = 6.5 + 5 * noise(X * 0.17, v * 3 + 1, 181); let up = 0; while (up < cap && inside(x, y - up) >= 0) up++;
    if (up < cap) put(px, X, Y, SNOW7[up < 2 ? 6 : up < cap - 2.2 ? 5 : 3]); else put(px, X, Y, CRAG7[Math.max(0, Math.min(6, Math.floor(t)))]);
  }
  // (the snow it is pushed up out of: heaped, torn at its ends)
  for (let X = 2; X < W - 2; X++) { const u = Math.abs(X - cx) / (W / 2 - 2), up = (1 - u * u) * (5 + 6 * noise(X * 0.13, v + 20, 182)), dn = (1 - u) * 6 * noise(X * 0.2, v + 30, 183); for (let y = -Math.round(up); y <= dn; y++) { const Y = foot + y; if (Y < H) put(px, X, Y, SNOW7[y < -up + 1.5 ? 6 : y < -up * 0.3 ? 5 : y < 1 ? 4 : 3]); } }
  return px;
}
