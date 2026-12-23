// THE OASIS TOWN AS A FLOOR: in from the desert by a gate, the first street under its cloths, the pool, the bazaar, the square with the
// lamp. Laid out of the same pieces as its pictures (art/oasis.ts) for the same painter; tools/godot_oasis_town.ts bakes it by blocks.
// Measures: tiles, +x right and down on the screen, +y left and down.
//   - THE EYE'S RULE: a house is as tall as it can be without hiding ground anyone walks on; where it cannot, it is the roof of the
//     terrace below, knee high.
//   - WHAT IS PAINTED IN (blocks): the ground, the houses, palms, strings of lamps, what lies along the walls. WHAT IS NOT, but set by
//     the game: the stalls (they are smashed, and burn), the cloth roofs (they sway, burn and fall). The ground keeps their lamps'
//     light and the cloths' shade.

import { World, hex, rnd } from './oasis_trace';
import type { RGB } from './oasis_trace';
import { balcony, brass, cage, cloth, heap, house, hungCarpet, jar, lantern, lived, melon, palm, planks, pole, rolled, spice, stall, string, ware, well } from './oasis_pieces';
import type { Cloth, Hole, Laid } from './oasis_pieces';
import { groundOf } from './oasis';

export const TOWN = { w: 152, h: 112 } as const;
type Rect = readonly [number, number, number, number];
/** Where he can walk: x0, y0, x1, y1, and what it is on the small map (1 sand, 2 street, 3 lane, 4 the pool's side, 5 the bazaar, 6 the square). */
export const OPEN: readonly (readonly [number, number, number, number, number])[] = [
  [8, 88, 34, 106, 1], [17, 84, 23, 88, 2], [16, 52, 24, 85, 2], [14, 46, 28, 57, 2], [28, 47, 60, 56, 2],
  [5, 69, 16, 75, 3], [24, 73, 50, 78, 3], [45, 56, 50, 78, 3], [38, 38, 43, 47, 3],
  [60, 36, 92, 68, 4], [92, 46, 104, 52, 3], [98, 52, 104, 76, 3], [72, 68, 79, 76, 3],
  [64, 76, 112, 102, 5], [112, 84, 120, 92, 3], [120, 72, 148, 102, 6],
];
export const POOL = { x: 76, y: 51, a: 8.6, b: 5.6 } as const;
export const SPOTS = { start: [20.5, 96.5], gate: [20, 86], street: [20, 68], pool: [76, 60], bazaar: [89, 87], square: [134, 87], lamp: [134, 87] } as const;
/** The way through, for the checks and the film. */
export const WAY: readonly (readonly [number, number])[] = [[20.5, 96.5], [20, 86], [20, 55], [24, 51.5], [58, 51.5], [64, 59], [76, 62], [88, 58], [92, 49], [101, 49], [101, 74], [99.5, 81], [99.5, 88], [94.6, 88.4], [89, 87.4], [84, 89.6], [87.6, 96.6], [104, 91], [110, 89.6], [113, 88.4], [121, 88], [130, 89.5]];

const open = new Uint8Array(TOWN.w * TOWN.h);
for (const [x0, y0, x1, y1, k] of OPEN) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) open[y * TOWN.w + x] ||= k;
export const areaAt = (x: number, y: number): number => (x < 0 || y < 0 || x >= TOWN.w || y >= TOWN.h ? 0 : open[Math.floor(y) * TOWN.w + Math.floor(x)]);
/** Tiles something stands on. */
export const shut = new Set<number>();
const stand = (x: number, y: number): void => { shut.add(Math.floor(y) * TOWN.w + Math.floor(x)); };
for (let y = 0; y < TOWN.h; y++) for (let x = 0; x < TOWN.w; x++) {
  const p = Math.pow(Math.abs((x + 0.5 - POOL.x) / POOL.a), 3.2) + Math.pow(Math.abs((y + 0.5 - POOL.y) / POOL.b), 3.2);
  if (p < 1) stand(x, y);
}

/** THE STALLS: the middle one of its three tiles, which way it is long, what it sells, its cloth's dye. */
export interface Stall { x: number; y: number; along: 'x' | 'y'; k: number; dye: number }
const S = (x: number, y: number, along: 'x' | 'y', k: number, dye: number): Stall => ({ x, y, along, k, dye });
export const STALLS: readonly Stall[] = [
  S(17, 79, 'y', 1, 5), S(17, 64, 'y', 0, 0), S(23, 58, 'y', 2, 1), S(33, 48, 'x', 0, 1), S(52, 48, 'x', 4, 2), S(40, 55, 'x', 1, 0),
  S(66, 37, 'x', 1, 1), S(87, 37, 'x', 2, 0), S(90, 60, 'y', 0, 5),
  S(67, 80, 'x', 0, 0), S(84, 79, 'x', 3, 4), S(94, 79, 'x', 1, 1), S(109, 80, 'x', 2, 2), S(68, 86, 'x', 4, 1), S(73, 86, 'x', 2, 0), S(104, 86, 'x', 0, 5), S(109, 87, 'x', 1, 0),
  S(67, 94, 'x', 3, 2), S(72, 94, 'x', 0, 1), S(78, 95, 'x', 1, 4), S(98, 95, 'x', 2, 0), S(103, 95, 'x', 4, 5), S(109, 96, 'x', 0, 2), S(84, 100, 'x', 2, 1), S(93, 100, 'x', 0, 0), S(65, 99, 'y', 1, 2),
  S(127, 73, 'x', 0, 0), S(140, 73, 'x', 2, 1), S(121, 78, 'y', 4, 2), S(121, 97, 'y', 1, 5),
];
export const underStall = (s: Stall): [number, number][] => [-1, 0, 1].map((i) => (s.along === 'x' ? [s.x + i, s.y] : [s.x, s.y + i]));
/** The kinds a stall is painted in: what it sells, which way, its dye. */
export const LOOKS: readonly Stall[] = STALLS.filter((s, i) => STALLS.findIndex((q) => q.k === s.k && q.along === s.along && q.dye === s.dye) === i);
export const lookOf = (s: Stall): number => LOOKS.findIndex((q) => q.k === s.k && q.along === s.along && q.dye === s.dye);

/** THE CLOTH ROOFS, from the far house (a) to the near poles (b). */
const across = (x: number, y: number, d: number, w: number, dye: number, to: number, seed: number): Cloth => ({ a: [x, y, 3.75], b: [x + d, y + 8.9, 2.65], w, sag: 0.55, dye, to, seed });
const down = (x: number, y: number, d: number, w: number, dye: number, to: number, seed: number, l = 8.9): Cloth => ({ a: [x, y, 3.75], b: [x + l, y + d, 2.65], w, sag: 0.55, dye, to, seed });
export const CLOTHS: readonly Cloth[] = [
  down(15.8, 80.7, -0.4, 2.8, 0, 6, 1), down(15.8, 71.2, 0.6, 2.4, 1, 3, 2), down(15.8, 65.6, -0.4, 2.9, 2, 4, 6), down(15.8, 60, 0.7, 2.6, 0, 3, 4),
  across(31, 46.8, 0.6, 2.7, 1, 6, 5), across(37, 46.8, -0.5, 2.9, 2, 3, 7), across(47.6, 46.8, 0.5, 2.7, 0, 3, 8), across(54.5, 46.8, -0.6, 2.8, 5, 1, 9),
  // over the bazaar's sides: long ones from the terrace houses to poles
  { a: [66, 75.8, 3.7], b: [65.4, 85, 2.9], w: 2.6, sag: 0.5, dye: 0, to: 1, seed: 10 }, { a: [83, 75.8, 3.8], b: [83.6, 84.6, 2.9], w: 2.8, sag: 0.5, dye: 1, to: 3, seed: 11 },
  { a: [91, 75.8, 3.8], b: [90.4, 84.6, 2.9], w: 2.6, sag: 0.5, dye: 2, to: 4, seed: 12 }, { a: [108, 75.8, 3.7], b: [108.6, 85, 2.9], w: 2.8, sag: 0.5, dye: 0, to: 3, seed: 13 },
  { a: [70.5, 88.5, 3.1], b: [70, 97.5, 2.9], w: 2.7, sag: 0.45, dye: 2, to: 1, seed: 14 }, { a: [106, 89, 3.1], b: [106.4, 97.8, 2.9], w: 2.8, sag: 0.45, dye: 1, to: 0, seed: 15 },
  { a: [97.6, 60, 3.6], b: [104.6, 60.5, 2.7], w: 2.6, sag: 0.4, dye: 0, to: 6, seed: 16 }, { a: [97.6, 67, 3.6], b: [104.6, 66.4, 2.7], w: 2.5, sag: 0.4, dye: 2, to: 3, seed: 17 },
];

const DESERT = (x: number, y: number): boolean => y >= 88 && x < 40;
/** The houses: what is not open, cut into rectangles; each as tall as the eye's rule lets it be. */
export function rects(): { r: Rect; h: number }[] {
  const { w, h } = TOWN, used = new Uint8Array(w * h), out: { r: Rect; h: number }[] = [];
  const near = (x: number, y: number, r: number): boolean => { for (let j = Math.max(0, y - r); j <= Math.min(h - 1, y + r); j += 1) for (let i = Math.max(0, x - r); i <= Math.min(w - 1, x + r); i += 1) if (open[j * w + i]) return true; return false; };
  const free = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && !open[y * w + x] && !used[y * w + x] && !DESERT(x, y);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!free(x, y) || !near(x, y, 13)) continue;
    const mw = 5 + Math.floor(rnd(x, y, 91) * 4), mh = 5 + Math.floor(rnd(x, y, 92) * 4);
    let a = 1;
    while (a < mw + 2 && free(x + a, y)) a++;
    // (no sliver left beside it)
    if (a > mw && a < mw + 2) a = mw - 1; else a = Math.min(a, mw);
    let b = 1;
    const row = (q: number): boolean => { for (let i = 0; i < a; i++) if (!free(x + i, y + q)) return false; return true; };
    while (b < mh && row(b)) b++;
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) used[(y + j) * w + x + i] = 1;
    let tall = 0;
    for (const t of [5.2, 4.5, 3.8]) {
      let hides = false;
      for (let q = 0.5; q <= t * 1.2249 && !hides; q += 0.5) for (let j = 0; j < b && !hides; j++) for (let i = 0; i < a; i++) if (areaAt(x + i + 0.5 - q, y + j + 0.5 - q)) { hides = true; break; }
      if (!hides) { tall = t; break; }
    }
    out.push({ r: [x, y, x + a, y + b], h: tall ? tall - 0.5 * rnd(x, y, 93) : 0.5 + 0.35 * rnd(x, y, 94) });
  }
  return out;
}

const holesOf = (r: Rect, h: number, seed: number): Hole[] => {
  const out: Hole[] = [], n = h > 4.1 ? 2 : 1;
  for (const f of ['y', 'x'] as const) {
    const [a0, a1] = f === 'y' ? [r[0], r[2]] : [r[1], r[3]];
    if (a1 - a0 < 2) continue;
    const c = Math.max(1, Math.floor((a1 - a0) / 1.9)), step = (a1 - a0) / c, door = Math.floor(rnd(seed, 1) * c);
    for (let i = 0; i < c; i++) {
      const at = a0 + (i + 0.5) * step, lies = f === 'y' ? areaAt(at, r[3] + 0.5) : areaAt(r[2] + 0.5, at);
      if (lies && i === door) out.push({ f, at, z: 0, w: 1.15, h: 2.05, k: 'door' });
      else if (rnd(seed, i, 5) < 0.75) out.push({ f, at, z: 1.0, w: 0.72, h: 1.15, k: rnd(seed, i, 6) < 0.72 ? 'win' : 'dark' });
      if (n > 1 && rnd(seed, i, 7) < 0.7) out.push({ f, at, z: 2.6, w: 0.72, h: 1.1, k: rnd(seed, i, 8) < 0.7 ? 'win' : 'dark' });
    }
  }
  return out;
};

/** The whole town, for the painter. */
export function town(): World {
  const W = new World();
  const seeds = (x: number, y: number): number => x * 7 + y * 131;
  const BANDS = ['#4a5a9c', '#8c3c44', '#3c6c64', '#4a5a9c'];
  let hung = 0;
  for (const { r, h } of rects()) {
    const [x0, y0, x1, y1] = r, sd = seeds(x0, y0) % 9973, big = x1 - x0 > 4 && y1 - y0 > 4;
    const dome: [number, number, number, string] | undefined = big && rnd(sd, 21) < 0.2 ? [(x0 + x1) / 2, (y0 + y1) / 2, 1.55 + 0.3 * rnd(sd, 22), rnd(sd, 23) < 0.6 ? '#3a6c94' : '#a8483c'] : undefined;
    const D = (rnd(sd, 24) - 0.5) * 0.35;
    house(W, { x0, y0, x1: x1 - (h > 3 && areaAt(x1 + 0.5, (y0 + y1) / 2) ? Math.max(0, D) : 0), y1: y1 - (h > 3 && areaAt((x0 + x1) / 2, y1 + 0.5) ? Math.max(0, -D) : 0), h, tint: Math.floor(rnd(sd, 25) * 5), seed: sd, band: BANDS[Math.floor(rnd(sd, 26) * 4)], holes: h > 3 ? holesOf(r, h, sd) : [], dome: h > 3 || rnd(sd, 27) < 0.35 ? dome : undefined });
    if (!dome && big) lived(W, x0 + 0.3, y0 + 0.3, x1 - 0.3, y1 - 0.3, h, sd % 97, h < 1, sd);
    if (h > 3) {
      if (areaAt((x0 + x1) / 2, y1 + 0.5) && x1 - x0 > 3) {
        const m = (x0 + x1) / 2;
        if (h > 4.4 && rnd(sd, 31) < 0.55) balcony(W, m, y1 - 0.02, 2.4, 1.9, 1.3);
        else if (rnd(sd, 32) < 0.45) hungCarpet(W, 'y', x1 - 0.8, y1, 0.6, 2.8, 1.15, hung++);
        wallLamp(W, x0 + 0.7, y1 + 0.45, sd);
      }
      if (areaAt(x1 + 0.5, (y0 + y1) / 2) && y1 - y0 > 3) {
        if (rnd(sd, 33) < 0.55) hungCarpet(W, 'x', y0 + 0.9, x1, 0.6, 2.8, 1.15, hung++);
        wallLamp(W, x1 + 0.45, y1 - 0.8, sd + 3);
      }
    }
  }
  gate(W);
  // THE CARAVAN YARD before the gate: its broken wall
  for (const [x0, y0, x1, y1] of [[7, 88, 8, 95], [7, 98, 8, 107], [8, 106, 17, 107], [21, 106, 35, 107], [34, 88, 35, 97], [34, 100, 35, 106]] as const) house(W, { x0, y0, x1, y1, h: 0.55 + 0.2 * rnd(x0, y0), tint: 1, seed: x0 + y0 });
  palm(W, 11.5, 91.5, 4.2, 0.6, 0.5, 11); palm(W, 31.5, 102.5, 4.0, 0.9, -0.4, 12); palm(W, 5, 97, 4.3, -0.5, 0.6, 13); palm(W, 37.5, 93, 4.1, 0.7, 0.5, 14);
  for (const [x, y] of [[11, 91], [31, 102]]) stand(x, y);
  // (what a caravan left standing)
  rolled(W, 28, 92.4, 0, 0.3, 1.9, 0.24, 3); rolled(W, 28.1, 92.9, 0, 0.25, 1.8, 0.23, 6); rolled(W, 28.05, 92.65, 0.42, 0.28, 1.8, 0.22, 9); jar(W, 30.2, 92.4, 0.6, 0); jar(W, 30.9, 93.0, 0.45, 2); cage(W, 29.6, 93.8, 0, 0.45);
  jar(W, 13.4, 97.5, 0.6, 3); jar(W, 12.6, 98.1, 0.5, 1); spice(W, 14.6, 98.4, 0, 0.5, 5); lantern(W, 13.9, 98.9, 0.32, 1.2, 1.1, 3); lantern(W, 29.0, 94.0, 0.32, 1.2, 1.1, 5);
  for (const [x, y] of [[27, 92], [28, 92], [30, 92], [30, 93], [29, 93], [13, 97], [12, 97], [12, 98], [14, 98], [13, 98]]) stand(x, y);
  // THE POOL
  for (const [x, y, h, a, b, s] of [[86.5, 47.5, 4.6, 0.9, 0.5, 1], [86.5, 55.5, 3.9, 1.0, -0.5, 2], [65.5, 53.5, 4.3, -0.5, 0.9, 3], [70.5, 42.5, 4.4, -0.6, -0.3, 4], [81.5, 42.5, 4.8, 0.7, -0.4, 5], [66.5, 64.5, 4.1, 0.6, 0.6, 6], [89.5, 65.5, 4.2, -0.5, 0.6, 7]]) { palm(W, x, y, h, a, b, s); stand(x, y); }
  W.moon = [2.4, 9.2]; W.pond = [21.2, -136];
  well(W, 84.5, 63.5); for (const [x, y] of [[84, 63], [83, 63], [85, 63], [84, 64], [84, 62]]) stand(x, y);
  for (const [x, y, s] of [[70.5, 58.5, 1], [79.5, 58.5, 2], [86.5, 51.5, 3], [66.5, 47.5, 4], [88.5, 45.5, 5], [62.5, 66.5, 6], [61.5, 40.5, 7]]) standard(W, x, y, s);
  // THE BAZAAR'S POLES, the square's
  for (const [x, y, s] of [[80.5, 84.5, 8], [97.5, 84.5, 9], [81.5, 92.5, 10], [96.5, 92.5, 11], [88.5, 78.5, 12]]) standard(W, x, y, s);
  const strings: [RGB, RGB, number, number][] = [
    [[80.5, 84.5, 3], [97.5, 84.5, 3], 0.6, 9], [[81.5, 92.5, 3], [96.5, 92.5, 3], 0.6, 8], [[80.5, 84.5, 3], [81.5, 92.5, 3], 0.5, 5], [[97.5, 84.5, 3], [96.5, 92.5, 3], 0.5, 5],
    [[16, 82, 3.4], [24.4, 82.4, 2.7], 0.45, 5], [[16, 68.6, 3.4], [24.4, 68.2, 2.7], 0.45, 5], [[14, 50, 3.3], [28.5, 57.2, 2.7], 0.6, 8], [[34.3, 46.9, 3.4], [34, 56.4, 2.7], 0.45, 5], [[43.6, 46.9, 3.4], [44, 56.4, 2.7], 0.45, 5], [[51, 46.9, 3.4], [51, 56.4, 2.7], 0.45, 5],
    [[92, 46.2, 3.2], [104.4, 52.4, 2.6], 0.6, 7], [[97.7, 72.6, 3.3], [104.4, 72.8, 2.6], 0.4, 4], [[60.2, 38, 3.2], [71, 36, 3.2], 0.5, 6],
  ];
  strings.forEach(([a, b, g, n], i) => string(W, a, b, g, n, 200 + i, i < 4 ? 0.42 : 0.62));
  W.next();
  for (const [x, y, h] of [[24.4, 82.4, 2.75], [24.4, 68.2, 2.75], [28.5, 57.2, 2.75], [34, 56.4, 2.75], [44, 56.4, 2.75], [51, 56.4, 2.75], [104.4, 52.4, 2.65], [104.4, 72.8, 2.65]]) pole(W, x, y, h);
  // THE SQUARE: the heap of brass, on it the lamp (his); every string of lights starts over it
  const [cx, cy] = SPOTS.lamp;
  heap(W, cx, cy, 2.05, 0.95, 7, 30); dullLamp(W, cx, cy);
  for (let j = -2; j < 2; j++) for (let i = -2; i < 2; i++) if (Math.hypot(i + 0.5, j + 0.5) < 2) stand(cx + i, cy + j);
  const mast: RGB = [cx, cy, 5.1];
  ([[127, 72, 4.1], [141, 72, 4.1], [120, 82, 4], [120, 93, 3.7], [148.4, 79, 2.8], [126, 102.4, 2.7]] as RGB[]).forEach((e, i) => string(W, mast, e, 0.9, 8, 90 + i, 0.6));
  W.next(); pole(W, 148.4, 79, 2.9); pole(W, 126, 102.4, 2.8);
  heap(W, 124.5, 74.2, 0.8, 0.5, 3, 8); heap(W, 143.6, 73.9, 0.8, 0.55, 5, 8); stand(124, 74); stand(143, 73);
  // the cloths' poles (their shade is painted in; they themselves are the game's)
  for (const c of CLOTHS) {
    const [a, b] = [c.a, c.b], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    W.next();
    for (const s of [-1, 1]) {
      const px = b[0] - uy * s * (c.w / 2 - 0.1), py = b[1] + ux * s * (c.w / 2 - 0.1);
      pole(W, px, py, b[2]); if (areaAt(px, py)) stand(px, py);
      if (a[2] < 3.3) { const qx = a[0] - uy * s * (c.w / 2 - 0.1), qy = a[1] + ux * s * (c.w / 2 - 0.1); pole(W, qx, qy, a[2]); stand(qx, qy); }
    }
    cloth(W, c);
  }
  // the stalls' lamps light the ground, though the stalls are not here
  for (const s of STALLS) { for (const [x, y] of underStall(s)) stand(x, y); W.lamp(s.x + 0.5 + (s.along === 'x' ? 0.84 : 0.55), s.y + 0.5 + (s.along === 'x' ? 0.5 : 0.84), 1.5, 4.0, 0.7); }
  along(W);
  const laid: Laid[] = [], spilt: number[][] = [];
  ([[19, 74, 1.45], [21.5, 61, 1.2], [30.5, 52.5, 0.1], [46, 50.5, 0.3], [58, 53, -0.2], [64, 45, 1.3], [72, 63, 0.2], [82, 66, -0.3], [94.5, 49, 0.1], [101, 64, 1.4], [77, 89, 0.5], [92, 90, -0.3], [100, 98, 0.2], [86, 82, 0.1], [115, 87.5, 0.1], [126, 88, 1.5], [136, 76, 0.05], [142, 95, -0.4], [19, 95, 1.4], [10, 72, 0.1], [35, 75.5, 0.05]] as const).forEach(([x, y, a], i) => laid.push({ x, y, a, w: 3 + rnd(i, 1), h: 1.6 + 0.4 * rnd(i, 2), seed: i * 3 + 2 }));
  ([[19, 65.5, 0], [35, 50, 1], [70, 81.5, 0], [105, 88, 3], [74, 96, 1], [128, 75, 0]] as const).forEach(([x, y, c], i) => spilt.push([x, y, 0.8, c, Math.cos(i), Math.sin(i)]));
  W.ground = floorOf(laid, spilt);
  return W;
}

/** The ground: sand before the gate, worn flags in the town, the square's rose. */
function floorOf(laid: Laid[], spilt: number[][]): World['ground'] {
  const inTown = groundOf({ laid, spilt, pool: POOL, rose: { x: SPOTS.lamp[0], y: SPOTS.lamp[1], r: 5.6 } }), out = groundOf({ laid, sand: 1 }), edge = groundOf({ laid, sand: 0.2 });
  // (past the last houses, the desert)
  const lies = (x: number, y: number): boolean => { for (let j = -16; j <= 16; j += 4) for (let i = -16; i <= 16; i += 4) if (areaAt(x + i, y + j) > 1) return true; return false; };
  return (o, x, y, z, a, b, c) => (y > 89 && x < 40 ? out : y > 84 && x < 40 ? edge : lies(x, y) && x > -1 && y > -1 && x < TOWN.w + 1 && y < TOWN.h + 1 ? inTown : out)(o, x, y, z, a, b, c);
}
function wallLamp(W: World, x: number, y: number, s: number): void { lantern(W, x, y, 1.95, 1.15, 1.05, s); }
function standard(W: World, x: number, y: number, s: number): void {
  W.next(); pole(W, x, y, 3.05);
  W.add([x - 0.06, y - 0.02, 1.9, x + 0.4, y + 0.04, 2.05], (X, Y, Z) => Math.max(Math.abs(Z - 1.97) - 0.03, Math.abs(Y - y) - 0.03, x - X, X - x - 0.36), brass);
  lantern(W, x + 0.34, y, 1.6, 1.15, 1.15, s); stand(x, y);
}
/** THE GATE: two towers, a great arch between them; the way in goes under it. */
function gate(W: World): void {
  house(W, { x0: 5, y0: 85, x1: 14, y1: 88, h: 3.6, tint: 0, seed: 901 }); house(W, { x0: 26, y0: 85, x1: 40, y1: 88, h: 3.6, tint: 0, seed: 902 });
  house(W, { x0: 16.6, y0: 85.4, x1: 23.4, y1: 87.6, h: 5.4, tint: 4, seed: 903, band: '#8c3c44', holes: [{ f: 'y', at: 20, z: 0, w: 5.0, h: 4.3, k: 'through' }] });
  for (const [x, s] of [[15.3, 904], [24.7, 905]] as const) house(W, { x0: x - 1.4, y0: 84.8, x1: x + 1.4, y1: 88.3, h: 6.0, tint: 0, seed: s, holes: [{ f: 'y', at: x, z: 3.4, w: 0.72, h: 1.2, k: 'win' }], dome: [x, 86.5, 1.15, '#3a6c94'] });
  lantern(W, 20, 87.9, 3.3, 1.7, 1.3, 5); wallLamp(W, 15.3, 88.8, 7); wallLamp(W, 24.7, 88.8, 9);
  for (const x of [17, 22]) for (let y = 85; y < 88; y++) stand(x, y);
  for (let y = 84; y < 88; y++) { stand(16, y); stand(23, y); }
}
export function dullLamp(W: World, cx: number, cy: number): void {
  W.next();
  const lx = cx + 0.05, ly = cy + 0.05, lz = 0.98, G = 1.6, dull = hex('#a8a490');
  W.add([lx - 1.05, ly - 1.05, lz - 0.1, lx + 1.05, ly + 1.05, lz + 0.9], (px, py, pz) => {
    const a = ((px - lx) * 0.707 - (py - ly) * 0.707) / G, b = ((px - lx) * 0.707 + (py - ly) * 0.707) / G, c = (pz - lz) / G, t = Math.max(0, Math.min(1, (-a - 0.15) / 0.42));
    return Math.min(Math.hypot(Math.hypot(a, b * 1.15) * 0.62, (c - 0.2) * 1.15) - 0.17, Math.hypot(a, b, (c - 0.02) * 3) * 0.6 - 0.09, Math.hypot(a + 0.15 + 0.42 * t, b, c - 0.2 - 0.2 * t * t) - 0.075 + 0.03 * t, Math.hypot(Math.hypot(a - 0.32, c - 0.24) - 0.13, b) - 0.03, Math.hypot(a, b, c - 0.42) - 0.05) * 1.1;
  }, (o, x, y, z) => { o.c = rnd(Math.floor(x * 14), Math.floor((y + z) * 14), 4) < 0.35 ? [dull[0] * 0.68, dull[1] * 0.68, dull[2] * 0.68] : dull; o.lift = 0.1; });
}
/** WHAT LIES ALONG THE WALLS, on the far side of the streets: jars, spice, melons, carpets rolled up, cages. */
function along(W: World): void {
  const taken = (x: number, y: number): boolean => shut.has(y * TOWN.w + x) || STALLS.some((s) => underStall(s).some(([a, b]) => Math.abs(a - x) < 2 && Math.abs(b - y) < 2));
  for (let y = 40; y < 104; y++) for (let x = 5; x < 148; x++) {
    if (!areaAt(x, y) || areaAt(x, y) === 1 || areaAt(x, y) === 3 || (y > 82 && x < 30)) continue;
    const far = !areaAt(x, y - 1), left = !areaAt(x - 1, y);
    if (far === left || taken(x, y) || taken(x + 1, y) || taken(x, y + 1)) continue;
    // (never in a way's mouth: the wall goes on both sides of it)
    if (far ? areaAt(x - 1, y - 1) || areaAt(x + 1, y - 1) : areaAt(x - 1, y - 1) || areaAt(x - 1, y + 1)) continue;
    const q = rnd(x, y, 61);
    if (q > 0.2) continue;
    const s = x + y * 3, cx = x + 0.5, cy = y + 0.45;
    if (q < 0.055) { jar(W, cx - 0.1, cy, 0.52, s); jar(W, cx + 0.42, cy + 0.2, 0.36, s + 1); }
    else if (q < 0.1) spice(W, cx, cy, 0, 0.45, s);
    else if (q < 0.13) { melon(W, cx - 0.2, cy, 0, 0.27, s); melon(W, cx + 0.3, cy + 0.1, 0, 0.25, s + 1); melon(W, cx, cy + 0.4, 0, 0.26, s + 2); }
    else if (q < 0.165) { rolled(W, cx, cy, 0, far ? 0.05 : 1.6, 1.0, 0.2, s); rolled(W, cx, cy, 0.34, far ? 0.05 : 1.6, 0.95, 0.18, s + 5); }
    else cage(W, cx, cy, 0, 0.4);
    stand(x, y);
  }
}

// ---------------------------------------------------------------------------------------------------------------------------
// A STALL BY ITSELF, laid round (0, 0), as the game sets it down: 0 whole, 1 smashed, 2 burnt out

export function stallAlone(s: Stall, state: 0 | 1 | 2): World {
  const W = new World(), X = s.along === 'x', seed = 60 + s.k * 5 + s.dye;
  const at = (a: number, b: number): [number, number] => (X ? [a, b] : [b, a]);
  if (state === 0) stall(W, 0, 0, s.along, 2.8, s.k, seed, s.dye);
  else {
    W.next();
    const P = (a: number, b: number, h: number, a1: number, b1: number): void => { const [x, y] = at(a, b), [x1, y1] = at(a1, b1); pole(W, x, y, h, x1, y1); };
    P(-1.2, -0.4, 1.5, -1.9, -0.9); P(1.2, 0.3, 0.7, 2.0, 0.9); P(1.1, -0.5, 0.15, 2.1, -0.9);
    if (state === 1) {
      const [ax, ay] = at(-1.5, -0.7), [bx, by] = at(1.1, 0.5);
      cloth(W, { a: [ax, ay, 1.25], b: [bx, by, 0.12], w: 1.5, sag: -0.1, seed: seed * 2 + 1, dye: s.dye, to: 3, roof: false });
      planks(W, 0, 0.2, 9, 2.6, seed);
      for (let i = 0; i < 5; i++) { const [x, y] = at(-1.2 + i * 0.62, 0.7 + 0.35 * rnd(i, seed)); if (s.k === 1) melon(W, x, y, 0, 0.21, i * 3 + seed, i % 2 === 1); else if (s.k === 2) ware(W, i, x, y, 0.1, 0.33, i, 1.2); else if (s.k === 3) cage(W, x, y, 0, 0.26); else if (s.k === 4) rolled(W, x, y, 0, i, 0.9, 0.17, i + seed); else if (i < 2) spice(W, x, y, 0, 0.3, i + seed, false); }
      W.lamp(0.4, 0.6, 1.4, 4, 0.8);
    } else { planks(W, 0, 0, 10, 2.4, seed); for (const q of W.solids) { const m = q.m; q.m = (o, ...a) => { m(o, ...a); o.e = null; o.metal = false; o.fire = 0; o.c = rnd(Math.floor(a[0] * 9), Math.floor(a[2] * 9 + a[1] * 9)) < 0.2 ? [0.42, 0.2, 0.16] : [0.2, 0.15, 0.2]; }; } W.lamps = []; }
  }
  const k = [[0, 1, 5], [1, 4, 6], [5, 1, 6], [4, 6, 1], [3, 0, 2]][s.k];
  // (what of it lies on the ground: spice in a splash, or a burnt patch; magenta: nothing, the town's own ground shows)
  W.ground = (o, x, y) => {
    o.c = [1, 0, 1];
    const r = Math.hypot(x, y - 0.4) + 0.9 * (rnd(Math.floor(x * 5), Math.floor(y * 5), 3) - 0.5) * 0.4;
    if (state === 2) { if (r < 1.7) o.c = r < 1.2 ? [0.16, 0.12, 0.18] : [0.27, 0.21, 0.28]; }
    else if (state === 1) for (let i = 0; i < 3; i++) { const [cx, cy] = at(-0.9 + i * 0.9, 0.5 + 0.3 * i); const q = Math.hypot(x - cx, y - cy) / (0.75 - 0.1 * i) + 0.7 * (rnd(Math.floor(x * 6), Math.floor(y * 6), i) - 0.5); if (q < 0.8 || (q < 1.4 && rnd(Math.floor(x * 14), Math.floor(y * 14), 9) > q * 0.75)) o.c = SPICES[k[i]]; }
  };
  return W;
}
const SPICES = ['#e0442a', '#ffc020', '#5048d0', '#a01c44', '#7c9c30', '#ff8418', '#f4ece0'].map(hex);
