// THE OPEN DUNES, the first floor of the desert: its sand, its fallen giant, its light. Numbers in, colours out: nothing here touches a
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
//   - THE FALLEN GIANT (art/dunes_giant.ts) lies about in pieces: true solids of hewn stone, met by the same lines of sight and throwing
//     true shadows, the sand blown up against them.

import { PIECES, Mat, blockAt, found, pieceAt } from './dunes_giant';
import type { Found, PieceName } from './dunes_giant';
import { rnd } from './endless_splash';

export const ZPX = 39.2;
/** Going up a tile's height along a line of sight, how far x and y each go. */
const SIGHT = ZPX / 32;
export type RGB = readonly [number, number, number];
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

/** Sand, from the deepest shade to a crest in the full sun: [2] shade, [4] middle, [6] lit are the desert's own three. */
export const SAND: readonly RGB[] = ['#4c3a58', '#5a4460', '#74526a', '#8c5f68', '#b07c5c', '#c48f5a', '#d3a163', '#e0b26c', '#edc682', '#f6d999'].map(hex);
/** The giant's stone: pale and warm in the sun, violet and indigo out of it; and where he is broken, redder. */
export const STONE: readonly RGB[] = ['#2a2138', '#43375a', '#5f4f72', '#80697f', '#a48c8c', '#c4b09f', '#dccdb5', '#efe5cd', '#fffaea'].map(hex);
export const RAW: readonly RGB[] = ['#5a3f5c', '#8e6670', '#bd927c', '#e2bd96'].map(hex);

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
type V3 = readonly [number, number, number];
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
 * giant's pieces lie at them (GIANT); something else could, and the ground and the way through would be the same. */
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
// THE FALLEN GIANT (art/dunes_giant.ts: his pieces): one lies at each of the STONES

export interface Lying {
  id: string;
  piece: PieceName;
  /** where its own middle is: tiles, and how high over the land's own level there */
  at: V3;
  /** how large (1: as it is measured there) */
  size: number;
  /** its own right, front and up, square to each other */
  u: V3;
  v: V3;
  w: V3;
  seed: number;
}
/** Turned: `roll` about its own front, then `pitch` about its own right (its front goes up), then `yaw` on the ground (0: its front to +y, down the screen's left). */
function axes(yaw: number, pitch: number, roll: number): { u: V3; v: V3; w: V3 } {
  const D = Math.PI / 180;
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw * D), Math.sin(yaw * D), Math.cos(pitch * D), Math.sin(pitch * D), Math.cos(roll * D), Math.sin(roll * D)];
  const turn = ([x, y, z]: V3): V3 => {
    const a = x * cr + z * sr, c = -x * sr + z * cr;
    const b = y * cp - c * sp, d = y * sp + c * cp;
    return [a * cy - b * sy, a * sy + b * cy, d];
  };
  return { u: turn([1, 0, 0]), v: turn([0, 1, 0]), w: turn([0, 0, 1]) };
}
/** [piece, how high its middle over the land there, size, yaw, pitch, roll]: at each of the STONES in turn, by laying: no piece in two
 * layings from the same side, none beside its like. */
const LIE: readonly (readonly (readonly [PieceName, number, number, number, number, number])[])[] = [
  [
    ['foot', 0.3, 1.1, 0, 2, -3], ['tine', 1.0, 1.15, 0, 10, 10], ['fist', 3.1, 1, -10, 12, 10], ['breast', 1.45, 1.05, 0, 50, -10], ['knee', 0.35, 1, 20, 0, 0],
    ['head', 1.15, 1.2, 5, 47, -66], ['arc', 0.95, 1.1, -45, 4, -5], ['palm', 0.7, 1.15, 150, 0, 0], ['sole', 1.55, 1.05, 60, 42, 0], ['tine', 1.0, 1.05, 150, 4, -8],
    ['fist', 2.7, 0.92, 150, 14, -8], ['knee', 0.1, 0.92, -40, 0, 0],
  ],
  [
    ['palm', 0.7, 1.15, 200, 0, 0], ['knee', 0.35, 1, -45, 0, 0], ['arc', 0.95, 1.05, 10, 6, 6], ['foot', 0.3, 1.1, 35, 2, 3], ['tine', 1.0, 1.15, -40, 8, -10],
    ['breast', 1.45, 1.1, 40, 55, 0], ['head', 1.15, 1.2, -45, 60, 20], ['fist', 3.1, 1, 60, -12, 0], ['arc', 0.8, 0.95, -80, 8, 8], ['sole', 1.55, 1.05, 25, 40, -6],
    ['tine', 0.9, 1.1, 120, 6, 8], ['knee', 0.2, 0.95, 70, 0, 0],
  ],
  [
    ['arc', 0.95, 1.1, -10, 5, 6], ['fist', 3.1, 1, 25, 10, -10], ['knee', 0.35, 1, 55, 0, 0], ['tine', 1.0, 1.15, 60, 10, 6], ['palm', 0.7, 1.15, 110, 0, 0],
    ['foot', 0.3, 1.12, -30, 2, 4], ['breast', 1.45, 1.05, -25, 52, 8], ['sole', 1.55, 1.05, 90, 40, 4], ['tine', 1.0, 1.05, 190, 6, -6], ['head', 1.15, 1.2, -66, 48, 54],
    ['fist', 2.7, 0.92, 175, 12, 8], ['arc', 0.6, 0.95, 30, 8, -8],
  ],
];
export const lie = (piece: PieceName, at: V3, size: number, yaw: number, pitch: number, roll: number, i: number): Lying => ({ id: `${piece}${i}`, piece, at, size, ...axes(yaw, pitch, roll), seed: 3 + i * 4 });
export const GIANT: Lying[] = LIE[LAYING % LIE.length].map(([piece, z, size, yaw, pitch, roll], i) => lie(piece, [STONES[i][0], STONES[i][1], z], size, yaw, pitch, roll, i));
/** The land's own level under each piece's middle. */
const LEVEL = new Map<string, number>();
const groundOf = (L: Lying): number => {
  let v = LEVEL.get(L.id);
  if (v === undefined) LEVEL.set(L.id, (v = quickHeight(L.at[0], L.at[1]) - 0.55));
  return v;
};
/** (x, y, z) in a piece's own measure. */
function local(L: Lying, x: number, y: number, z: number): V3 {
  const dx = (x - L.at[0]) / L.size, dy = (y - L.at[1]) / L.size, dz = (z - L.at[2] - groundOf(L)) / L.size;
  return [dx * L.u[0] + dy * L.u[1] + dz * L.u[2], dx * L.v[0] + dy * L.v[1] + dz * L.v[2], dx * L.w[0] + dy * L.w[1] + dz * L.w[2]];
}
/** How far (x, y, z) is from the stone of piece L, tiles. */
export function stoneAt(L: Lying, x: number, y: number, z: number, f?: Found): number {
  const far = Math.hypot(x - L.at[0], y - L.at[1], z - L.at[2] - groundOf(L)) - PIECES[L.piece].reach * L.size;
  if (far > 1 && !f) return far;
  const [a, b, c] = local(L, x, y, z);
  return pieceAt(PIECES[L.piece], a, b, c, L.seed, f) * L.size;
}
/** THE SAND BLOWN AGAINST HIM: how high it lies over the land's own at (x, y): banked up on the side the wind comes from, a low collar all round. */
const HEAPS = new Map<string, Float32Array>();
const HR = 9, HG = 6;
export function heapAt(L: Lying, x: number, y: number): number {
  const u = (x - L.at[0] + HR) * HG, v = (y - L.at[1] + HR) * HG, W = HR * 2 * HG + 1;
  if (u < 0 || v < 0 || u >= W - 1 || v >= W - 1) return 0;
  let g = HEAPS.get(L.id);
  if (!g) {
    g = new Float32Array(W * W);
    const near = new Float32Array(W * W);
    const pt = (i: number, j: number): V2 => [L.at[0] - HR + i / HG, L.at[1] - HR + j / HG];
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const [a, b] = pt(i, j); near[j * W + i] = stoneAt(L, a, b, quickHeight(a, b) + 0.3); }
    let raw = new Float32Array(W * W);
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      let h = 0;
      // (the stone down the wind of here, `k` steps off)
      for (let k = 0; k <= 16; k++) if (i + k < W && near[j * W + i + k] < 0.05) { h = 0.6 * (1 - k / 17); break; }
      raw[j * W + i] = Math.max(h, 0.24 * clamp(1 - near[j * W + i] / 0.9));
    }
    // (sand has no corners: smoothed, more across the wind than along it)
    for (let n = 0; n < 5; n++) {
      const to = new Float32Array(W * W);
      for (let j = 1; j < W - 1; j++) for (let i = 1; i < W - 1; i++) { const o = j * W + i; to[o] = (raw[o] * 3 + raw[o - 1] + raw[o + 1] + 1.5 * (raw[o - W] + raw[o + W])) / 8; }
      raw = to;
    }
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const [a, b] = pt(i, j); g[j * W + i] = Math.max(0, (PIECES[L.piece].sand ?? 1) * raw[j * W + i] * (0.7 + 0.6 * vn(a / 2.6, b / 2.6, L.seed + 90)) - 0.02); }
    HEAPS.set(L.id, g);
  }
  const i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, o = j * W + i;
  return (g[o] * (1 - s) + g[o + 1] * s) * (1 - t) + (g[o + W] * (1 - s) + g[o + W + 1] * s) * t;
}
/** How far (x, y, z) is from him or the sand heaped on him. */
function lyingAt(L: Lying, x: number, y: number, z: number): number {
  const d = stoneAt(L, x, y, z);
  if (d > 2.5) return d;
  const h = heapAt(L, x, y);
  return h > 0.03 ? Math.min(d, (z - quickHeight(x, y) - h) * 0.75) : d;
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
/** What stands between (x, y, z) and the sun: 0 nothing, 1 a dune, 2 the giant (`stones` false: he is not asked). */
export function shadeAt(x: number, y: number, z: number, self?: Lying, stones = true): number {
  let t = 0.06;
  let near: Lying[] | null = null;
  for (let n = 0; n < 130 && t < 21; n++) {
    const px = x + SUN[0] * t, py = y + SUN[1] * t, pz = z + SUN[2] * t;
    if (pz > 13) break;
    const up = pz - quickHeight(px, py);
    if (up < -0.015 && t > 0.15) return 1;
    let d = Math.max(0.07, up * 0.55);
    if (!near) near = !stones ? [] : GIANT.filter((L) => Math.hypot(L.at[0] - x, L.at[1] - y) < 28);
    for (const L of near) {
      const q = lyingAt(L, px, py, pz);
      if (q < 0.012 && (L !== self || t > 0.16)) return 2;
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

/** The sand's colour at picture pixel (px, py); and whether it is in shade. `under`: as it is in the giant's shadow, or null where none falls. */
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
    // (in shade: the sky's own light, violet; deepest at a lee side's foot and under him)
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
  L: Lying;
  /** x + y where it was met: what is drawn before what (the nearer the eye, the more) */
  d: number;
  z: number;
  c: RGB;
}
/** What picture pixel (px, py) meets of the giant before it meets the sand, or null. */
export function giantHit(px: number, py: number, near: readonly Lying[]): Hit | null {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  const LEN = Math.hypot(SIGHT, SIGHT, 1);
  let z = 9.5;
  for (let n = 0; n < 220; n++) {
    const x = X + z * SIGHT, y = Y + z * SIGHT;
    const up = z - quickHeight(x, y);
    if (up < 0) return null;
    let d = 99;
    let who: Lying | null = null;
    for (const L of near) {
      const q = lyingAt(L, x, y, z);
      if (q < d) (d = q), (who = L);
    }
    if (d < 0.01 && who) return { L: who, d: x + y, z, c: stone(who, x, y, z, px, py) };
    z -= Math.max(0.005, Math.min((d * 0.8) / LEN, Math.max(0.03, up * 0.6)));
    if (z < -0.6) return null;
  }
  return null;
}
const F = found();
function stone(L: Lying, x: number, y: number, z: number, px: number, py: number): RGB {
  const up = z - quickHeight(x, y), heap = heapAt(L, x, y);
  const d = stoneAt(L, x, y, z, F);
  if (heap > 0.03 && (up - heap) * 0.75 < d) {
    // (the sand blown against him: lit as the dunes are)
    const e = 0.12;
    const top = (a: number, b: number): number => quickHeight(a, b) + heapAt(L, a, b);
    const gx = (top(x + e, y) - top(x - e, y)) / (2 * e), gy = (top(x, y + e) - top(x, y - e)) / (2 * e);
    const lit = (-gx * SUN[0] - gy * SUN[1] + SUN[2]) / Math.hypot(gx, gy, 1);
    if (lit <= 0.02 || shadeAt(x, y, z + 0.05)) return band(SAND, clamp(2.3 - 0.5 * clamp(gx), 1, 3), px, py);
    const ru = x * 3.1 + y * 0.55 + 2.6 * vn(x / 2.4, y / 2.4, 21) + 1.1 * vn(x * 1.1, y * 1.1, 22);
    const r = ru - Math.floor(ru);
    return band(SAND, clamp(6.2 + (lit - 0.42) * 5 + (r < 0.17 ? -0.6 : r < 0.34 ? 0.35 : 0), 4, 9), px, py);
  }
  const [a, b, c] = local(L, x, y, z);
  const out = (n: V3): V3 => [n[0] * L.u[0] + n[1] * L.v[0] + n[2] * L.w[0], n[0] * L.u[1] + n[1] * L.v[1] + n[2] * L.w[1], n[0] * L.u[2] + n[1] * L.v[2] + n[2] * L.w[2]];
  const raw = F.m === Mat.Raw;
  let N: V3;
  if (raw) {
    const e = 0.03;
    const nx = stoneAt(L, x + e, y, z) - stoneAt(L, x - e, y, z), ny = stoneAt(L, x, y + e, z) - stoneAt(L, x, y - e, z), nz = stoneAt(L, x, y, z + e) - stoneAt(L, x, y, z - e);
    const l = Math.hypot(nx, ny, nz) || 1;
    N = [nx / l, ny / l, nz / l];
  } else N = out(F.n);
  const { m, plane, edge } = F;
  const n0 = F.n, n2 = out(F.n2);
  const lit = N[0] * SUN[0] + N[1] * SUN[1] + N[2] * SUN[2];
  const by = lit <= 0.03 ? 1 : shadeAt(x + N[0] * 0.06, y + N[1] * 0.06, z + N[2] * 0.06, L);
  // SAND LYING ON HIM, where he is level enough for it
  const lies = m === Mat.Sand || (N[2] > 0.92 && vn(x * 1.1, y * 1.1, L.seed + 50) > 0.72 - 2.5 * (N[2] - 0.92));
  if (lies) return by ? band(SAND, 2.4, px, py) : band(SAND, 6.4 + (lit - 0.4) * 2.5, px, py);
  // (out of the sun: the sky from above, violet; what the lit sand throws back up, on what looks down at it; the side away from both nearly black)
  const low = clamp(1 - up / 2.2);
  const away = 0.55 * N[0] - 0.35 * N[1];
  let v = by ? 1.75 + 1.25 * clamp(N[2]) - 1.15 * clamp(away) + 0.55 * clamp(N[1]) + 0.9 * low * clamp(0.3 - N[2]) : 4.0 + 4.3 * lit;
  v += 0.45 * (rnd(plane, 1, L.seed + 55) - 0.5) + 0.7 * (vn(a * 0.9 + c * 0.6, b * 0.9 - c * 0.4, L.seed + 56) - 0.5);
  if (raw) {
    // (broken: no joint, no chisel; grain)
    v += 0.9 * (vn(a * 3.4 + b, c * 3.4 - b, L.seed + 58) - 0.5);
    return by ? (v > 2.2 ? RAW[0] : band(STONE, clamp(v - 0.2, 0, 2), px, py)) : band(RAW, clamp((v - 3.4) * 0.85, 0.4, 3), px, py);
  }
  const [jb, ja, block] = blockAt(a, b, c, n0, L.seed, L.size);
  const k = rnd(block, 3, L.seed);
  if (k < 0.125) v += k < 0.06 ? -0.8 : 0.7;
  // (a joint goes out altogether here and there, oftener in the shade)
  const seen = vn(a * 1.3 + 5, b * 1.3 + c * 1.3, L.seed + 52) > (by ? 0.52 : 0.3);
  if (m !== Mat.Band && seen) {
    if (Math.abs(jb) < 0.62 || ja < 0.62) v -= by ? 0.8 : 1.15;
    else if (jb > 0 && jb < 1.7 && !by) v += 0.5;
    else if (jb < 0 && jb > -1.6) v -= 0.25;
  }
  if (m === Mat.Band) v -= by ? 0.35 : 0.6;
  // (the chisel: short strokes in patches)
  if (!by && vn(a * 0.8 + 3, c * 0.8 + b, L.seed + 53) > 0.62) {
    const q = (a + c * 0.7 + b * 0.4) * L.size * 7.5;
    if (q - Math.floor(q) < 0.2 && vn(a * 5, c * 5 + b * 5, L.seed + 54) > 0.45) v -= 0.55;
  }
  // (cracks, few and long)
  const crack = Math.abs(vn(a * 0.55, c * 0.55 + b * 0.4, L.seed + 57) + 0.16 * vn(a * 3.1, c * 3.1 + b, L.seed + 59) - 0.62) < 0.006;
  if (crack && m !== Mat.Band) v -= by ? 1.2 : 2.2;
  // (the worn edge between two flats: a line of light where the other looks to the sun, a dark one in a corner of shade)
  if (edge >= 0 && edge * L.size < 0.05) {
    const l2 = n2[0] * SUN[0] + n2[1] * SUN[1] + n2[2] * SUN[2];
    if (!by) v += 0.9;
    else if (l2 > 0.2 || n2[2] > 0.6) v += 1.1;
  }
  return band(STONE, clamp(v, 0, 8), px, py);
}
/** Whether the giant leaves a body its room at (x, y): nothing of his stone between its feet and its head. */
export function clearAt(x: number, y: number): boolean {
  const h = heightAt(x, y);
  for (const L of GIANT) {
    if (Math.hypot(L.at[0] - x, L.at[1] - y) > 9) continue;
    if (heapAt(L, x, y) > 0.42) return false;
    for (let z = 0.2; z < 1.7; z += 0.3) if (stoneAt(L, x, y, h + z) < 0.12) return false;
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
