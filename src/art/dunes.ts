// THE OPEN DUNES, the first floor of the desert: its sand, its letters, its light. Numbers in, colours out: nothing here touches a
// page or a file (tools/godot_dunes.ts bakes it).
//
// Painted as the Frozen Mere's ground is (art/frozen_mere.ts): every picture dot a line of sight, what it meets first found by its
// numbers. Here the ground has TRUE HEIGHT everywhere (`heightAt`), and the same numbers lift the feet of all that walks on it
// (godot/scripts/desert.gd). Measures: a tile 64 x 32 picture pixels; +x right and down, +y left and down; heights in tiles, a tile's
// height ZPX picture pixels on the screen (the camera of a 2:1 tile looks down at 30 degrees).
//   - THE WIND blows along +x, and so does the light: a dune's long back rises toward the light, its crest is a knife, its steep lee
//     side falls away to the lower right in shade.
//   - NO GROUND HIDES GROUND: a slope that falls away from the eye is never steeper than the line of sight (`foldAt` < 1), so that
//     nobody on the sand is ever lost behind a dune; tests/dunes.test.ts holds it to that.
//   - THE LETTERS are solids: the game's own capitals (engine/font.ts, five dots by seven) cut in stone, each turned and sunk its own
//     way, broken where they are broken, met by the same lines of sight and throwing true shadows.

import { rnd } from './endless_splash';

export const ZPX = 39.2;
/** Going up a tile's height along a line of sight, how far x and y each go. */
const SIGHT = ZPX / 32;
export type RGB = readonly [number, number, number];
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

/** Sand, from the deepest shade to a crest in the full sun: [2] shade, [4] middle, [6] lit are the desert's own three. */
export const SAND: readonly RGB[] = ['#4c3a58', '#5a4460', '#74526a', '#8c5f68', '#b07c5c', '#c48f5a', '#d3a163', '#e0b26c', '#edc682', '#f6d999'].map(hex);
/** The letters' stone: bleached bone, grey; its seams ink. */
export const BONE: readonly RGB[] = ['#2a2138', '#4b4058', '#6d6072', '#938791', '#b5aaa4', '#d0c6b6', '#e6decb'].map(hex);

// ---------------------------------------------------------------------------------------------------------------------------
// THE LAND

/** Which laying of the floor this is (0 the first; tools/godot_dunes.ts, WS_DUNES): its own dice for all that is not set. */
export const LAYING = Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.WS_DUNES ?? 0);
/** (the dice of each laying: those whose ground hides nothing, of the numbers tried) */
const DICE = [0, 3, 12, 10][LAYING] ?? LAYING;
const S0 = DICE * 1000;
const lay = (k: number, a: number, b: number): number => (LAYING === 0 ? (a + b) / 2 : a + (b - a) * rnd(k, DICE, 77));

export const LAND = { w: 206, h: 148 } as const;
/** THE BOSS'S GROUND: smooth sand `r` tiles round, the high dunes from there to `rim`. */
export const BOWL = { r: 8.6, rim: 14.4, high: 3.6 } as const;

const smooth = (t: number): number => t * t * (3 - 2 * t);
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const step = (a: number, b: number, v: number): number => smooth(clamp((v - a) / (b - a)));
function vn(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = smooth(x - xi);
  const v = smooth(y - yi);
  const a = rnd(xi, yi, seed + S0);
  const b = rnd(xi + 1, yi, seed + S0);
  const c = rnd(xi, yi + 1, seed + S0);
  const d = rnd(xi + 1, yi + 1, seed + S0);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** The great ridges: how far apart, and where along each the crest stands (0..1 of the way from trough to trough). */
const WAVE = 17;
const CREST = 0.72;
/** How far the ridges wander as they go. */
const wander = (x: number, y: number): number => 5.2 * (vn(y / 13, 0.5, 11) - 0.5) + 2.2 * (vn(y / 5.5, x / 40, 12) - 0.5) + 0.1 * y;
/** A dune's side cut through: a long back, a knife, a short steep lee side with a soft foot. */
function side(u: number, crest: number, lee: number): number {
  if (u < crest) {
    const t = u / crest;
    return 0.42 * t * t + 0.58 * smooth(t) * (0.55 + 0.45 * t);
  }
  const t = (u - crest) / lee;
  return t >= 1 ? 0 : t < 0.8 ? 1 - t * 1.12 : 0.104 * ((1 - t) / 0.2) ** 2;
}
/** Which ridge (its number) and how far across it (0..1) tile (x, y) is. */
export function ridgeAt(x: number, y: number): [number, number] {
  const p = (x + wander(x, y)) / WAVE;
  const i = Math.floor(p);
  return [i, p - i];
}
/** Where ridge `i`'s crest is at y. */
export function crestX(i: number, y: number): number {
  let x = (i + CREST) * WAVE;
  for (let n = 0; n < 12; n++) x += ((i + CREST) * WAVE - wander(x, y) - x) * 0.8;
  return x;
}

type V2 = readonly [number, number];
/** THE VALLEY'S far wall and THE CREST he walks: which ridges. */
const WALL = 2;
const WALK = 5;
const inValley = (y: number): V2 => [crestX(WALL, y) + 10.5, y];
const onCrest = (y: number): V2 => [crestX(WALK, y) - 0.6, y];
/** THE WAY THROUGH, from his first step to the bowl: its middle, and how far to either side the open sand goes. */
const Y1 = lay(1, 50, 60);
const Y2 = lay(2, 88, 100);
export const WAY: readonly (readonly [number, number, number])[] = [
  [...inValley(116), 11], [...inValley(104), 13], [...inValley(91), 13.5], [...inValley(78), 13], [...inValley(Y1 + 9), 13.5],
  [crestX(WALL, Y1 - 4) + 24, Y1 - 6, 13], [crestX(WALK, Y1 - 3) - 8, Y1 - 4, 12.5],
  [...onCrest(Y1 + 5), 13], [...onCrest((Y1 + Y2) / 2), 13.5], [...onCrest(Y2), 13],
  [100, 110 + lay(3, -3, 3), 13.5], [114, 112 + lay(4, -3, 3), 15.5], [130, 104, 14], [144, 88, 12.5], [157, 68, BOWL.r + 2.2],
];
export const SPOTS = {
  start: [WAY[0][0], WAY[0][1] + 1] as V2,
  middle: [115.5, 111.5] as V2,
  boss: [WAY[WAY.length - 1][0], WAY[WAY.length - 1][1]] as V2,
};
const LENS = WAY.slice(1).map((p, i) => Math.hypot(p[0] - WAY[i][0], p[1] - WAY[i][1]));
export const WAY_LONG = LENS.reduce((a, b) => a + b, 0);
/** The place `s` tiles along the way, `off` to its right: [x, y]. */
export function along(s: number, off = 0): V2 {
  let i = 0;
  while (i < LENS.length - 1 && s > LENS[i]) s -= LENS[i++];
  const t = clamp(s / LENS[i]);
  const dx = (WAY[i + 1][0] - WAY[i][0]) / LENS[i], dy = (WAY[i + 1][1] - WAY[i][1]) / LENS[i];
  return [WAY[i][0] + dx * t * LENS[i] - dy * off, WAY[i][1] + dy * t * LENS[i] + dx * off];
}
/** HOW FAR PAST THE OPEN SAND (x, y) is, tiles: less than 0 on it; from 0 the great banks rise, too steep to climb. */
function beyondAt(x: number, y: number): number {
  let d = 99;
  for (let i = 0; i < LENS.length; i++) {
    const [ax, ay, ar] = WAY[i];
    const [bx, by, br] = WAY[i + 1];
    const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (LENS[i] * LENS[i]));
    const q = Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) - ar - (br - ar) * t;
    const h = clamp(0.5 + (d - q) / 10);
    d = d + (q - d) * h - 5 * h * (1 - h);
  }
  const near = Math.hypot(x - SPOTS.boss[0], y - SPOTS.boss[1]);
  return d + 2.4 * (vn(x / 9, y / 9, 31) - 0.5) * step(BOWL.r + 3, BOWL.rim + 4, near);
}
const EG = 4;
let EDGE: Float32Array | null = null;
/** The same, read from a grid made once (it changes slowly, and is asked for at every dot). */
export function beyond(x: number, y: number): number {
  const W = LAND.w * EG + 1, H = LAND.h * EG + 1;
  if (!EDGE) {
    EDGE = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) EDGE[j * W + i] = beyondAt(i / EG, j / EG);
  }
  const fx = clamp(x * EG, 0, W - 1.001), fy = clamp(y * EG, 0, H - 1.001);
  const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, o = j * W + i;
  return (EDGE[o] * (1 - u) + EDGE[o + 1] * u) * (1 - v) + (EDGE[o + W] * (1 - u) + EDGE[o + W + 1] * u) * v;
}
/** Past this the ground is nobody's: he has long since been carried back. */
export const BANK_END = 7.5;

/** THE HOLLOWS: level pans of hard sand, where the floor's encounters have room to stand: [x, y, tiles round]. */
export const PANS: readonly (readonly [number, number, number])[] = [
  [...along(46, 3), 4.4], [...along(83, -2), 4.4], [...along(WAY_LONG - 88, 2), 4.4], [...along(WAY_LONG - 47, -3), 4.4],
];
/** THE GATES' PLACES: a short straight cliff of packed sand at the edge of the open, its foot level: [x, y] the middle of its line, the open to +y. */
export const GATES: readonly V2[] = [
  [Math.round(along(70)[0] + 1), Math.round(Y1 - 13)], [122, 97],
];
/** THE SOFT SAND: he sinks to the knee in it: [x, y, tiles round]. */
export const SOFT: readonly (readonly [number, number, number])[] = [
  [29, 5], [57, -6], [76, 5], [126, 6], [139, -6], [WAY_LONG - 71, -11], [WAY_LONG - 57, 6], [WAY_LONG - 36, -4],
].map(([s, o], i) => [...along(s + lay(20 + i, -4, 4), o), 1.9 + 0.5 * rnd(i, 3, 78)] as const);

/** How high ridge `i` is at y: it swells and dies away along its length; the one he walks stands high all the way. */
export const ridgeHigh = (i: number, y: number): number => {
  const h = 1.35 + 1.75 * vn(y / 9 + i * 7.3, i * 3.1, 13);
  return i === WALK ? Math.max(h, 2.9 * step(Y1 - 6, Y1 + 4, y) * (1 - step(Y2 - 2, Y2 + 9, y))) : i === WALL ? Math.max(h * 0.85, 1.9) : h;
};
/** The dunes with no bowl and no banks: tiles high. */
function field(x: number, y: number): number {
  const [i, u] = ridgeAt(x, y);
  const big = ridgeHigh(i, y) * side(u, CREST, 1 - CREST);
  // (the lesser dunes that ride up the great ones' backs, dying out toward the crest)
  const q = (x * 0.94 + y * 0.34 + 3 * (vn(y / 6, x / 15, 15) - 0.5)) / 6.1;
  const qi = Math.floor(q);
  const small = 0.42 * vn(y / 4 + qi * 5.1, qi * 1.7, 16) * side(q - qi, 0.7, 0.3) * step(0, 0.12, u) * (1 - step(0.4, 0.62, u));
  return big + small + 0.25 * vn(x / 8, y / 8, 17);
}
/** The bowl at (x, y): [how much of the land is the bowl's here (0..1), its height]. */
function bowl(x: number, y: number): [number, number] {
  const dx = x - SPOTS.boss[0];
  const dy = y - SPOTS.boss[1];
  const r = Math.hypot(dx, dy);
  if (r > BOWL.rim + 13) return [0, 0];
  const a = Math.atan2(dy, dx);
  const wob = 0.9 * Math.sin(a * 2 + 0.6) + 0.5 * Math.sin(a * 3 + 2.2) + 0.25 * Math.sin(a * 7);
  const foot = BOWL.r + 0.35 * wob;
  const rim = BOWL.rim + wob;
  // (toward the light the bank is a lee side: steep, in shade, its crest a knife; toward the eye it climbs slowly, so that it hides nothing)
  const far = clamp(0.5 - 0.5 * Math.cos(a - Math.PI));
  const start = foot + (1 - far) * (rim - foot) * 0.22;
  const high = BOWL.high * (0.86 + 0.14 * Math.sin(a * 2 - 0.9)) * (1 - 0.3 * far * step(0.1, 1, Math.sin(a) * 0.5 + 0.5));
  if (r <= start) return [1, 0.05];
  if (r <= rim) {
    const t = (r - start) / (rim - start);
    return [1, 0.05 + high * (t < 0.16 ? 1.02 * t * t * 3.2 : 0.0836 + (t - 0.16) * 1.0909)];
  }
  const t = clamp((r - rim) / 12);
  return [1 - smooth(t), high * (1 - 0.6 * t) + 0.05];
}
/** THE GREAT BANKS at the open's edge, `e` past it, `eye`: how much its foot looks away from the eye (up to 1.41): steep to a knife, then away. */
function banks(e: number, eye: number): number {
  if (e <= 0) return 0;
  // (toward the eye never steeper than hides the ground behind)
  const s = 0.39 + 0.09 * step(0, 0.9, -eye);
  const top = 6.8;
  const up = (t: number): number => (t < 1.2 ? (t * t) / 2.4 : t - 0.6);
  return s * (e <= top ? up(e) : up(top) * Math.max(0.25, 1 - (e - top) / 17));
}
/** The land's height at (x, y), tiles: the ground alone, the same whatever stands on it. */
export function heightAt(x: number, y: number): number {
  const [k, b] = bowl(x, y);
  let h = k >= 1 ? b : field(x, y);
  if (k > 0 && k < 1) h += (b - h) * k;
  if (k < 1) {
    const e = beyond(x, y);
    if (e > -5) {
      const d = 4;
      const gx = beyond(x + d, y) - beyond(x - d, y), gy = beyond(x, y + d) - beyond(x, y - d);
      h += (0.75 - h) * 0.9 * step(-5, 2.5, e) * (1 - k) + banks(e, gx / (2 * d) + gy / (2 * d)) * (1 - k) * (1 - k);
    }
    for (const P of PANS) {
      const r = Math.hypot(x - P[0], y - P[1]);
      if (r < P[2] + 7) h += (levelOf(P[0], P[1]) - h) * (1 - step(P[2], P[2] + 7, r));
    }
    for (const G of GATES) {
      const dx = Math.abs(x - G[0]), dy = y - G[1];
      if (dx > 14 || dy > 9 || dy < -16) continue;
      const w = (1 - step(4, 14, dx)) * (1 - (dy > 0 ? step(4.5, 9, dy) : step(5, 16, -dy)));
      const cliff = dy < 0 ? 2.6 * clamp(-dy / 0.9) + 0.1 * -dy : 0;
      h += (levelOf(G[0], G[1] + 2) + cliff - h) * w;
    }
  }
  for (const P of STONES) h += mound(P, x, y);
  for (const Q of SOFT) {
    if (Math.abs(x - Q[0]) > 4 || Math.abs(y - Q[1]) > 4) continue;
    const r = Math.hypot(x - Q[0], y - Q[1]) / Q[2];
    if (r < 1.25) h -= 0.2 * (1 - smooth(r / 1.25));
  }
  return h;
}
const LEVELS = new Map<number, number>();
function levelOf(x: number, y: number): number {
  const key = x * 1000 + y;
  let v = LEVELS.get(key);
  if (v === undefined) LEVELS.set(key, (v = field(x, y) * 0.85 + 0.1));
  return v;
}
/** How near the ground at (x, y) comes to hiding ground behind it: 1 and it does. */
export function foldAt(x: number, y: number): number {
  const e = 0.1;
  return ((heightAt(x + e, y + e) - heightAt(x - e, y - e)) / (2 * e)) * ZPX / 32;
}
/** THE PLACES OF THE GREAT STONES: where the sand has drifted round something huge, whatever it is: [x, y, how high the drift]. The
 * letters stand at them (LETTERS); something else could, and the ground and the way through would be the same. */
export const STONES: readonly (readonly [number, number, number])[] = [
  [...along(17, 9.5), 1.0], [...along(40, -8.5), 0.9], [...along(62, 8), 0.8], [...along(103, -10), 0.9], [...along(121, 10), 0.9],
  [108.2, 105.6, 1.2], [119.4, 103.4, 1.1], [114, 120.4, 1.0], [103.4, 115.2, 0.9], [128, 116.5, 0.9],
  [...along(WAY_LONG - 42, 8.5), 0.55], [...along(WAY_LONG - 27, -8.5), 0.8],
];
/** The drift round a great stone: heaped high on the side the wind comes from, a long tail in its lee. */
function mound(P: readonly [number, number, number], x: number, y: number): number {
  const dx = x - P[0] + 1.6, dy = y - P[1];
  if (dx > 11.7 || dx < -7 || dy > 8.3 || dy < -8.3) return 0;
  const r = Math.hypot(dx * (dx > 0 ? 0.6 : 1), dy * 0.85);
  return r > 7 ? 0 : 0.8 * P[2] * (1 - smooth(r / 7)) * (0.75 + 0.5 * vn(x / 2.2, y / 2.2, 43));
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE LETTERS

type Seg = readonly [number, number, number, number];
/** The game's own capitals as strokes on the font's grid (five across, seven up; a stroke a dot wide). */
const STROKES: Record<string, readonly Seg[]> = {
  // (its shoulders drawn in toward its head, more than the font's: broad and half sunk it was taken for an O)
  A: [[0.5, 0, 0.5, 2.2], [0.5, 2.2, 2.1, 6.5], [2.1, 6.5, 2.9, 6.5], [2.9, 6.5, 4.5, 2.2], [4.5, 2.2, 4.5, 0], [0.6, 2.2, 4.4, 2.2]],
  K: [[0.5, 0, 0.5, 6.5], [0.5, 3.0, 4.4, 6.5], [1.7, 3.8, 4.5, 0]],
  X: [[0.5, 0, 4.5, 6.5], [0.5, 6.5, 4.5, 0]],
  Z: [[0.5, 6.5, 4.6, 6.5], [4.4, 6.4, 0.6, 0.6], [0.4, 0.5, 4.6, 0.5]],
  V: [[0.5, 6.7, 0.5, 4.0], [0.5, 4.0, 2.5, 0.5], [2.5, 0.5, 4.5, 4.0], [4.5, 4.0, 4.5, 6.7]],
  H: [[0.5, 0, 0.5, 6.7], [4.5, 0, 4.5, 6.7], [0.5, 3.4, 4.5, 3.4]],
  R: [[0.5, 0, 0.5, 6.5], [0.5, 6.5, 3.5, 6.5], [3.5, 6.5, 4.5, 5.7], [4.5, 5.7, 4.5, 4.3], [4.5, 4.3, 3.5, 3.4], [3.5, 3.4, 0.5, 3.4], [2.3, 3.4, 4.4, 0]],
  E: [[0.5, 0, 0.5, 6.5], [0.5, 6.5, 4.6, 6.5], [0.5, 3.4, 3.7, 3.4], [0.5, 0.5, 4.6, 0.5]],
  N: [[0.5, 0, 0.5, 6.7], [0.5, 6.3, 4.5, 0.7], [4.5, 0, 4.5, 6.7]],
  S: [[4.5, 5.6, 3.5, 6.5], [3.5, 6.5, 1.5, 6.5], [1.5, 6.5, 0.5, 5.6], [0.5, 5.6, 0.5, 4.4], [0.5, 4.4, 1.5, 3.5], [1.5, 3.5, 3.5, 3.5], [3.5, 3.5, 4.5, 2.6], [4.5, 2.6, 4.5, 1.4], [4.5, 1.4, 3.5, 0.5], [3.5, 0.5, 1.5, 0.5], [1.5, 0.5, 0.5, 1.4]],
};
type V3 = readonly [number, number, number];
export interface Letter {
  id: string;
  ch: string;
  /** where its middle is: tiles, and how high over the land's own level there */
  at: V3;
  /** tiles to a dot of the font; half its thickness, tiles */
  size: number;
  half: number;
  /** its own right, up and out (the way its face looks), square to each other */
  u: V3;
  v: V3;
  w: V3;
  /** broken: what is past this line of it is gone ([a, b, c]: a * across + b * up > c, the font's dots, from its lower left) */
  cut?: readonly V3[];
  seed: number;
}
/** A letter's own axes: turned `yaw` on the ground (0: reading along +x, its face to +y), leaned back `lean`, rolled `roll` in its own face. */
function axes(yaw: number, lean: number, roll: number): { u: V3; v: V3; w: V3 } {
  const D = Math.PI / 180;
  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cl = Math.cos(lean * D), sl = Math.sin(lean * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  const u0: V3 = [cy, sy, 0];
  const out: V3 = [-sy, cy, 0];
  const v0: V3 = [-out[0] * sl, -out[1] * sl, cl];
  const w: V3 = [out[0] * cl, out[1] * cl, sl];
  const mixv = (a: number, b: number): V3 => [u0[0] * a + v0[0] * b, u0[1] * a + v0[1] * b, u0[2] * a + v0[2] * b];
  return { u: mixv(cr, sr), v: mixv(-sr, cr), w };
}
/** What still lies on this floor of the sentence: a letter at each of the STONES, a third to a half of it under the sand. */
const LYING: readonly [string, number, number, number, number, number, V3[]?][] = [
  // [letter, how high its middle over the land there, dot size, yaw, lean, roll, broken]
  ['E', 0.95, 1.3, -20, 42, -15], ['N', 1.0, 1.3, -8, 30, 17], ['S', 1.1, 1.25, -24, 60, -12], ['E', 1.9, 1.3, -14, 40, 20], ['R', 0.9, 1.25, -18, 38, -20],
  ['A', 0.75, 1.42, -24, 50, 13], ['R', 2.15, 1.36, 4, 12, 9, [[1, -0.9, 1.9]]], ['N', 0.35, 1.25, -22, 58, -26], ['N', 1.3, 1.25, -6, 30, 14], ['A', 0.85, 1.25, 6, 24, -21],
  ['E', 0.8, 1.3, -26, 46, 16], ['A', 0.3, 1.2, -16, 62, -30],
];
/** What each may be taken for, sunk and seen in passing. */
const LOOKS: Record<string, string> = { A: 'AO', R: 'RPD', E: 'EFCL', N: 'N', S: 'S', K: 'K', X: 'X', Z: 'Z', V: 'VU', H: 'H' };
/** NO WORD ON THE SAND: small words two or three letters near each other must not make. */
const WORDS = new Set(('AM AN AS AT AX AH AD BE BY DO ED EH EL EN EX GO HA HE HI HO ID IF IN IS IT LA LO MA ME MY NO OF OH ON OR OW OX PA PI RE SO TO UH UM UN UP US WE YE YO '
  + 'ACE ACT ADD ADO AGE AGO AID AIM AIR ALE ALL AND ANT ANY APE ARC ARE ARK ARM ART ASH ASK ATE AXE BAD BAG BAN BAR BAT BED BEE BET BIG BIT BOX BOY BUT BUY CAN CAP CAR CAT COD COP COR COS CUE CUP CUR CUD CUL DEN DES DUE DUO DUN EAR EAT EEL EGG EGO ELF ELK END ERA EVE EYE FAN FAR FAX FED FEE FEN FEZ FOR FOE FOX FUN FUR HAD HAS HAZ HEN HER HOE HOP HUE LAD LAP LAX LED LEE LEO LOX NAP NOD NOR NOS NUN ODE OLE ONE ORE OUR OWE OWN PAD PAL PAN PAR PAX PEA PEN POD POP PRE PRO PUP PUN PUS RAD RAN RAP RED REF REP REV ROD ROE RUE RUN SAC SAD SAP SAX SEA SEC SEE SEN SHE SHY SOD SON SOP SUE SUN SUP THE THY TOE TON TWO USE VAN VEX VOX WAS WHO WHY YES YET YOU ZAP ZED ZEN NOT NOW OLD OUT OFF ADS ELS ENS ORS PAS PEE PER POX').split(' '));
/** The tiles within which two of them are read together. */
const TOGETHER = 20;
/** Every word the letters `at` the stones may be taken to make, of those already chosen: read from the left of the screen, and in the row he walks through. */
export function wordsOf(chosen: readonly (string | null)[]): string[] {
  const here = chosen.flatMap((ch, i) => (ch ? [{ ch, i, x: STONES[i][0], y: STONES[i][1], s: nearestOnWay(STONES[i][0], STONES[i][1]) }] : []));
  const out: string[] = [];
  for (const order of [(a: { x: number; y: number }) => a.x - a.y, (a: { s: number }) => a.s] as ((a: (typeof here)[number]) => number)[]) {
    const L = [...here].sort((a, b) => order(a) - order(b));
    const near = (a: (typeof here)[number], b: (typeof here)[number]): boolean => Math.hypot(a.x - b.x, a.y - b.y) < TOGETHER;
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) {
      if (!near(L[a], L[b])) continue;
      for (const p of LOOKS[L[a].ch]) for (const q of LOOKS[L[b].ch]) {
        if (WORDS.has(p + q)) out.push(p + q);
        for (let c = b + 1; c < L.length; c++) if (near(L[b], L[c]) && near(L[a], L[c])) for (const t of LOOKS[L[c].ch]) if (WORDS.has(p + q + t)) out.push(p + q + t);
      }
    }
  }
  return out;
}
/** How far along the way the place nearest to (x, y) is. */
function nearestOnWay(x: number, y: number): number {
  let best = 1e9, at = 0;
  for (let s = 0; s < WAY_LONG; s += 1) {
    const [a, b] = along(s);
    const d = Math.hypot(a - x, b - y);
    if (d < best) (best = d), (at = s);
  }
  return at;
}
/** Each stone's letter: its own where that makes no word, else another. The hollow's great standing R and its thrown A are chosen first. */
const CHOSEN: string[] = (() => {
  const out: (string | null)[] = LYING.map(() => null);
  const turn = [6, 5, ...LYING.map((_, i) => i).filter((i) => i !== 5 && i !== 6)];
  const used: Record<string, number> = {};
  const pick = (n: number): boolean => {
    if (n === turn.length) return true;
    const i = turn[n];
    // (its own first; before any, those that no stone near it has yet, and have been used least)
    const by = (c: string): number => 10 * out.filter((o, k) => o === c && Math.hypot(STONES[k][0] - STONES[i][0], STONES[k][1] - STONES[i][1]) < TOGETHER * 1.3).length + (c === LYING[i][0] ? 0 : 1 + (used[c] ?? 0));
    for (const ch of i === 6 ? ['R'] : ['A', 'E', 'N', 'S', 'R', 'K', 'Z', 'V', 'H', 'X'].sort((a, b) => by(a) - by(b))) {
      out[i] = ch;
      if (wordsOf(out).length === 0) {
        used[ch] = (used[ch] ?? 0) + 1;
        if (pick(n + 1)) return true;
        used[ch]--;
      }
    }
    out[i] = null;
    return false;
  };
  if (!pick(0)) throw new Error('no letters that make no word');
  return out as string[];
})();
export const LETTERS: readonly Letter[] = LYING.map(([, z, size, yaw, lean, roll, cut], i) => ((ch) => ({
  id: `${ch.toLowerCase()}${i}`, ch, at: [STONES[i][0], STONES[i][1], z] as const, size, half: size * 0.75, ...axes(yaw + lay(40 + i, -7, 7), lean, roll + lay(60 + i, -6, 6)), cut, seed: 3 + i * 4,
}))(CHOSEN[i]));
/** The land's own level under each letter's middle. */
const LEVEL = new Map<string, number>();
const groundOf = (L: Letter): number => {
  let v = LEVEL.get(L.id);
  if (v === undefined) LEVEL.set(L.id, (v = heightAt(L.at[0], L.at[1]) - 0.55));
  return v;
};
/** (x, y, z) in a letter's own measure: across, up (the font's dots from its lower left), out (tiles). */
function local(L: Letter, x: number, y: number, z: number): V3 {
  const dx = x - L.at[0], dy = y - L.at[1], dz = z - L.at[2] - groundOf(L);
  return [2.5 + (dx * L.u[0] + dy * L.u[1] + dz * L.u[2]) / L.size, 3.5 + (dx * L.v[0] + dy * L.v[1] + dz * L.v[2]) / L.size, dx * L.w[0] + dy * L.w[1] + dz * L.w[2]];
}
/** How far a place in the letter's face is from its strokes, dots (less than 0: in one). */
function strokes(ch: string, a: number, b: number): number {
  let best = 99;
  for (const [x0, y0, x1, y1] of STROKES[ch]) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const l = Math.hypot(x1 - x0, y1 - y0);
    const ex = (x1 - x0) / l, ey = (y1 - y0) / l;
    const p = Math.abs((a - mx) * ex + (b - my) * ey) - (l / 2 + 0.2);
    const q = Math.abs(-(a - mx) * ey + (b - my) * ex) - 0.6;
    const d = Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0);
    if (d < best) best = d;
  }
  return best;
}
const REACH = 6.6;
/** How far (x, y, z) is from letter L, tiles; its edges worn round by the wind, its breaks rough. */
export function letterAt(L: Letter, x: number, y: number, z: number): number {
  const dx = x - L.at[0], dy = y - L.at[1], dz = z - L.at[2] - groundOf(L);
  const far = Math.hypot(dx, dy, dz) - REACH * (L.size / 1.35);
  if (far > 1.5) return far;
  const [a, b, c] = local(L, x, y, z);
  let d = strokes(L.ch, a, b) * L.size;
  if (L.cut) for (const [ka, kb, kc] of L.cut) {
    const n = Math.hypot(ka, kb);
    d = Math.max(d, ((ka * a + kb * b - kc) / n) * L.size + 0.55 * (vn(a * 1.4 + b, c * 1.1 + 5, L.seed + 40) - 0.5));
  }
  const e = Math.abs(c) - L.half;
  const R = 0.3;
  const p = d + R, q = e + R;
  const solid = Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - R;
  // (worn: dents along it, a corner gone here and there)
    // (corners rubbed away in great bites; the faces pitted where the sand has blown)
  const bite = Math.max(0, vn(a * 0.7 + 9, b * 0.7 + c * 0.5, L.seed + 41) - 0.52);
  const pit = vn(a * 3.1, b * 3.1 + c * 2, L.seed + 42);
  return solid + 1.1 * bite * bite * (Math.min(-d, -e) < 0.55 ? 1 : 0.25) + (pit > 0.72 ? (pit - 0.72) * 0.45 : 0);
}
// ---------------------------------------------------------------------------------------------------------------------------
// THE LIGHT: a low sun, from the upper left

const E = (25 * Math.PI) / 180;
const SUN: V3 = [-0.965 * Math.cos(E), 0.262 * Math.cos(E), Math.sin(E)];

/** The heights read once onto a fine grid, for the long walks toward the sun. */
export const GR = 8;
let GRID: Float32Array | null = null;
/** The same grid, read before (the baker makes it once for all its hands). */
export const useGrid = (g: Float32Array): void => void (GRID = g);
/** Rows `from` to `to` of it. */
export function gridRows(from: number, to: number): Float32Array {
  const W = LAND.w * GR;
  const g = new Float32Array(W * (to - from));
  for (let j = from; j < to; j++) for (let i = 0; i < W; i++) g[(j - from) * W + i] = heightAt(i / GR, j / GR);
  return g;
}
const grid = (): Float32Array => (GRID ??= gridRows(0, LAND.h * GR));
export function quickHeight(x: number, y: number): number {
  const g = grid();
  const W = LAND.w * GR, H = LAND.h * GR;
  const fx = clamp(x * GR, 0, W - 1.001), fy = clamp(y * GR, 0, H - 1.001);
  const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, o = j * W + i;
  return (g[o] * (1 - u) + g[o + 1] * u) * (1 - v) + (g[o + W] * (1 - u) + g[o + W + 1] * u) * v;
}
/** What stands between (x, y, z) and the sun: 0 nothing, 1 a dune, 2 a letter (`stones` false: the letters not asked). */
export function shadeAt(x: number, y: number, z: number, self?: Letter, stones = true): number {
  let t = 0.06;
  let near: Letter[] | null = null;
  for (let n = 0; n < 130 && t < 21; n++) {
    const px = x + SUN[0] * t, py = y + SUN[1] * t, pz = z + SUN[2] * t;
    if (pz > 13) break;
    const up = pz - quickHeight(px, py);
    if (up < -0.015 && t > 0.15) return 1;
    let d = Math.max(0.07, up * 0.55);
    if (!near) near = !stones ? [] : LETTERS.filter((L) => Math.hypot(L.at[0] - x, L.at[1] - y) < 28);
    for (const L of near) {
      const q = letterAt(L, px, py, pz);
      if (q < 0.012 && (L !== self || t > 0.2)) return 2;
      d = Math.min(d, Math.max(0.05, q * 0.8));
    }
    t += Math.min(d, 0.5);
  }
  return 0;
}

const band = (r: readonly RGB[], v: number, px: number, py: number, dither = 0.16): RGB => {
  const q = clamp(v, 0, r.length - 1);
  const i = Math.floor(q);
  const th = 0.5 + (((px & 1) ^ (py & 1)) - 0.5) * dither;
  return r[Math.min(r.length - 1, i + (q - i > th ? 1 : 0))];
};

/** Where the line of sight through picture pixel (px, py) (from world (0, 0)) meets the sand: [x, y, height]. */
export function meetsSand(px: number, py: number): V3 {
  const a = px / 32, b = py / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  let lo = -0.5, hi = 11;
  for (let i = 0; i < 9; i++) {
    const z = (lo + hi) / 2;
    if (quickHeight(X + z * SIGHT, Y + z * SIGHT) >= z) lo = z;
    else hi = z;
  }
  lo -= 0.06;
  hi += 0.06;
  for (let i = 0; i < 6; i++) {
    const z = (lo + hi) / 2;
    if (heightAt(X + z * SIGHT, Y + z * SIGHT) >= z) lo = z;
    else hi = z;
  }
  return [X + lo * SIGHT, Y + lo * SIGHT, lo];
}

/** The sand's colour at picture pixel (px, py); and whether it is in shade. `under`: as it is in a letter's shadow, or null where none falls. */
export function sandAt(px: number, py: number, under = false): { c: RGB; shade: boolean } | null {
  const [x, y, z] = meetsSand(px + 0.5, py + 0.5);
  const e = 0.07;
  const gx = (heightAt(x + e, y) - heightAt(x - e, y)) / (2 * e);
  const gy = (heightAt(x, y + e) - heightAt(x, y - e)) / (2 * e);
  const n = 1 / Math.hypot(gx, gy, 1);
  const lit = (-gx * SUN[0] - gy * SUN[1] + SUN[2]) * n;
  let by = lit <= 0.02 ? 1 : shadeAt(x, y, z + 0.02, undefined, false);
  if (under) {
    if (by || shadeAt(x, y, z + 0.02) !== 2) return null;
    by = 2;
  }
  const smoothSand = 1 - step(BOWL.r - 0.5, BOWL.r + 2.5, Math.hypot(x - SPOTS.boss[0], y - SPOTS.boss[1]));
  // THE WIND'S RIPPLES: fine lines across it, broken, in drifts; none on the boss's ground
  const rp = x * 3.1 + y * 0.55 + 2.6 * vn(x / 2.4, y / 2.4, 21) + 1.1 * vn(x * 1.1, y * 1.1, 22);
  const ru = rp - Math.floor(rp);
  const rk = step(0.38, 0.62, vn(x / 4.2, y / 3.1, 23)) * (1 - smoothSand);
  // THE SOFT SAND: rings sinking to its middle, darker than the firm
  let soft = 0;
  for (const Q of SOFT) {
    const q = Math.hypot(x - Q[0], y - Q[1]) / Q[2];
    if (q < 1) soft = (1 - q * q) * 0.55 + ((q * 5.5 + 0.35 * vn(x * 1.3, y * 1.3, 32)) % 1 < 0.3 ? 0.75 : 0) + 0.25;
  }
  // PACKED SAND, a cliff of it: its layers
  if (gy < -1.25 && z > 0.2) {
    const bed = vn(z * 7 + 0.4 * vn(x, 0, 33), 1, 34);
    return { c: band(SAND, by ? 1.4 + bed * 1.6 : 4.1 + bed * 2.3, px, py), shade: !!by };
  }
  if (by) {
    // (in shade: the sky's own light, violet; deepest at a lee side's foot and under a letter)
    const [, u] = ridgeAt(x, y);
    const steep = clamp(gx * 1.35);
    let v = 2.25 + 0.75 * (1 - clamp(-gx * 1.4)) - 0.55 * steep + 0.3 * (vn(x / 3, y / 3, 24) - 0.5);
    if (gx < -0.35) v = 1.2 + 1.0 * clamp((u - CREST) / (1 - CREST));
    if (by === 2) v = Math.min(v, 2.35);
    // (sand that has run down the lee side in tongues)
    if (gx < -0.3 && smoothSand < 0.5) v += vn(y * 2.3 + x * 0.25, x * 0.35, 25) > 0.66 ? 0.6 : 0;
    if (rk > 0.5 && ru < 0.2 && gx > -0.3) v -= 0.45;
    v -= soft * 0.8;
    return { c: band(SAND, clamp(v, 0, 3), px, py), shade: true };
  }
  // (in the light: the level a middle gold, what is turned to the sun brighter, what is turned from it down to the middle tone)
  let v = 6.05 + (lit - 0.42) * 5.6 + (1 - 0.75 * smoothSand) * (0.7 * (vn(x / 6, y / 6, 26) - 0.5) + 0.3 * (vn(x / 1.7, y / 1.7, 27) - 0.5));
  v += smoothSand * 1.5 * (vn(x / 11 + 3, y / 2.3 + x / 9, 29) - 0.5);
  if (rk > 0.4) v += ru < 0.17 ? -0.85 * rk : ru < 0.34 ? 0.45 * rk : 0;
  // (THE KNIFE: a line of full light where the crest breaks)
  const over = quickHeight(x + 0.3, y) - z - 0.3 * gx;
  if (gx > 0.02 && over < -0.07) v = 8.6;
  if (rnd(px, py, 28) > 0.9965) v -= 1.2;
  v -= soft * 1.5;
  return { c: band(SAND, clamp(v, 4, 9), px, py), shade: false };
}

export interface Hit {
  L: Letter;
  /** x + y where it was met: what is drawn before what (the nearer the eye, the more) */
  d: number;
  z: number;
  c: RGB;
}
/** What picture pixel (px, py) meets of the letters before it meets the sand, or null. */
export function letterHit(px: number, py: number, near: readonly Letter[]): Hit | null {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  const LEN = Math.hypot(SIGHT, SIGHT, 1);
  let z = 9.5;
  for (let n = 0; n < 160; n++) {
    const x = X + z * SIGHT, y = Y + z * SIGHT;
    const up = z - quickHeight(x, y);
    if (up < 0) return null;
    let d = 99;
    let who: Letter | null = null;
    for (const L of near) {
      const q = letterAt(L, x, y, z);
      if (q < d) (d = q), (who = L);
    }
    if (d < 0.012 && who) return { L: who, d: x + y, z, c: stone(who, x, y, z, px, py) };
    z -= Math.max(0.006, Math.min((d * 0.8) / LEN, Math.max(0.03, up * 0.6)));
    if (z < -0.6) return null;
  }
  return null;
}
function stone(L: Letter, x: number, y: number, z: number, px: number, py: number): RGB {
  const e = 0.045;
  const nx = letterAt(L, x + e, y, z) - letterAt(L, x - e, y, z);
  const ny = letterAt(L, x, y + e, z) - letterAt(L, x, y - e, z);
  const nz = letterAt(L, x, y, z + e) - letterAt(L, x, y, z - e);
  const l = Math.hypot(nx, ny, nz) || 1;
  const N: V3 = [nx / l, ny / l, nz / l];
  const lit = N[0] * SUN[0] + N[1] * SUN[1] + N[2] * SUN[2];
  const by = lit <= 0.03 ? 1 : shadeAt(x + N[0] * 0.05, y + N[1] * 0.05, z + N[2] * 0.05, L);
  const [a, b, c] = local(L, x, y, z);
  const up = z - quickHeight(x, y);
  // SAND LYING ON IT, where it is level enough to lie, and at its foot
  const lies = N[2] > 0.8 && vn(x * 0.9, y * 0.9, L.seed + 50) > 0.72 - 1.5 * (N[2] - 0.8);
  if (lies || up < 0.12 + 0.3 * vn(x * 1.6, y * 1.6, L.seed + 51)) return by ? band(SAND, 2.6, px, py) : band(SAND, 6.6 + (lit - 0.4) * 2, px, py);
  // THE BLOCKS it was built of: great courses, a dark joint between
  const row = Math.floor(b / 1.02);
  const across = a / 1.7 + (row & 1) * 0.5 + 0.13;
  const jb = Math.abs(b / 1.02 - Math.round(b / 1.02)) * 1.02 * L.size * 32;
  const ja = Math.abs(across - Math.round(across)) * 1.7 * L.size * 32;
  const onFace = Math.abs(c) > L.half - 0.14;
  const joint = (jb < 0.95 || (ja < 0.95 && onFace)) && vn(a * 2, b * 2 + c, L.seed + 52) > 0.3;
  const crack = Math.abs(vn(a * 0.8, b * 0.8 + c * 0.4, L.seed + 53) + 0.22 * vn(a * 4.5, b * 4.5 + c, L.seed + 57) - 0.6) < 0.012 && vn(a * 0.7, b * 0.7, L.seed + 54) > 0.56;
  const block = rnd(row, Math.floor(across), L.seed + 55) - 0.5;
  let v: number;
  if (by) v = 1.75 + 0.75 * Math.max(0, N[2]) + 0.45 * Math.max(0, N[1]) - 0.35 * Math.max(0, N[0]) + 0.35 * block + 0.35 * clamp(1 - up / 1.2);
  else v = 3.6 + 2.5 * lit + 0.5 * block;
  v += 0.7 * (vn(a * 1.6 + c, b * 1.1, L.seed + 56) - 0.5);
  if (joint || crack) v = by ? 0 : 1;
  else if (jb < 2 && b / 1.02 - Math.round(b / 1.02) < 0 && !by) v += 0.6;
  return band(BONE, clamp(v, 0, 6), px, py);
}
/** Whether a letter leaves a body its room at (x, y): nothing of a letter's stone between its feet and its head. */
export function clearAt(x: number, y: number): boolean {
  const h = heightAt(x, y);
  for (const L of LETTERS) {
    if (Math.hypot(L.at[0] - x, L.at[1] - y) > 8) continue;
    for (let z = 0.2; z < 1.7; z += 0.3) if (letterAt(L, x, y, h + z) < 0.12) return false;
  }
  return true;
}
/** Whether the open sand, or the banks he may slide on, is at (x, y); less than `within` past the edge. */
export function openAt(x: number, y: number, within = BANK_END): boolean {
  for (const G of GATES) if (Math.abs(x - G[0]) < 5.5 && y < G[1] && y > G[1] - 9) return false;
  return beyond(x, y) < within;
}
/** THE CRESTS: where the wind takes sand off them: [x, y, height, how strongly (0..1)]. */
export function crests(gap = 1.1): V4[] {
  const out: V4[] = [];
  for (let i = 0; i < 14; i++)
    for (let y = 1; y < LAND.h - 1; y += gap) {
      const x = crestX(i, y);
      if (x < 1 || x > LAND.w - 1 || bowl(x, y)[0] > 0.3 || !clearAt(x, y) || beyond(x, y) > 5) continue;
      const k = clamp((ridgeHigh(i, y) - 1.5) / 1.3);
      if (k > 0.05) out.push([x, y, heightAt(x, y), k]);
    }
  const D = Math.PI / 180;
  for (let a = 95; a < 268; a += 4) {
    let best: V4 | null = null;
    for (let r = BOWL.rim - 2; r < BOWL.rim + 2; r += 0.08) {
      const x = SPOTS.boss[0] + Math.cos(a * D) * r, y = SPOTS.boss[1] + Math.sin(a * D) * r;
      const h = heightAt(x, y);
      if (!best || h > best[2]) best = [x, y, h, 0.9];
    }
    if (best) out.push(best);
  }
  return out;
}
type V4 = [number, number, number, number];
