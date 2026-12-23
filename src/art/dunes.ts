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

export const LAND = { w: 112, h: 72 } as const;
export const SPOTS = {
  /** where he comes in; the open middle, among the letters; the boss's ground */
  start: [21, 44] as const,
  middle: [55, 38] as const,
  boss: [92, 32] as const,
};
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
  const a = rnd(xi, yi, seed);
  const b = rnd(xi + 1, yi, seed);
  const c = rnd(xi, yi + 1, seed);
  const d = rnd(xi + 1, yi + 1, seed);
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
/** How high ridge `i` is at y: it swells and dies away along its length. */
export const ridgeHigh = (i: number, y: number): number => 1.35 + 1.75 * vn(y / 9 + i * 7.3, i * 3.1, 13);
/** The dunes with no bowl and no letters: tiles high. */
function field(x: number, y: number): number {
  const [i, u] = ridgeAt(x, y);
  const big = ridgeHigh(i, y) * side(u, CREST, 1 - CREST);
  // (the lesser dunes that ride up the great ones' backs, dying out toward the crest)
  const q = (x * 0.94 + y * 0.34 + 3 * (vn(y / 6, x / 15, 15) - 0.5)) / 6.1;
  const qi = Math.floor(q);
  const small = 0.42 * vn(y / 4 + qi * 5.1, qi * 1.7, 16) * side(q - qi, 0.7, 0.3) * step(0, 0.12, u) * (1 - step(0.4, 0.62, u));
  return big + small + 0.25 * vn(x / 8, y / 8, 17);
}
/** The bowl at (x, y): [how much of the land is the bowl's here (0..1), its height, whether past its crest]. */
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
  const far = clamp(0.5 - 0.5 * Math.cos(a - Math.PI)) ; // 1 on the near side (a = 0), 0 on the light's (a = 180)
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
/** The land's height at (x, y), tiles; the sand banked up against the letters with it. */
export function heightAt(x: number, y: number): number {
  const [k, b] = bowl(x, y);
  let h = k >= 1 ? b : field(x, y);
  // (THE WAY IN: a hollow between two ridges, trodden a little flatter)
  const ds = Math.hypot(x - SPOTS.start[0], (y - SPOTS.start[1]) * 0.8);
  if (ds < 7) h += (0.35 - h) * 0.45 * (1 - step(1, 7, ds));
  if (k > 0 && k < 1) h = h + (b - h) * k;
  for (const L of LETTERS) h += bank(L, x, y);
  return h;
}
/** How near the ground at (x, y) comes to hiding ground behind it: 1 and it does. */
export function foldAt(x: number, y: number): number {
  const e = 0.1;
  return ((heightAt(x + e, y + e) - heightAt(x - e, y - e)) / (2 * e)) * ZPX / 32;
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE LETTERS

type Seg = readonly [number, number, number, number];
/** The game's own capitals as strokes on the font's grid (five across, seven up; a stroke a dot wide). */
const STROKES: Record<string, readonly Seg[]> = {
  A: [[0.5, 0, 0.5, 4.5], [0.5, 4.5, 1.8, 6.5], [1.8, 6.5, 3.2, 6.5], [3.2, 6.5, 4.5, 4.5], [4.5, 4.5, 4.5, 0], [0.5, 2.9, 4.5, 2.9]],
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
  /** how high the wind has banked the sand against it */
  drift: number;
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
/** What still lies on this floor of the sentence. */
export const LETTERS: readonly Letter[] = [
  // (by the way in: an E, fallen back against the ridge, one corner under)
  { id: 'e', ch: 'E', at: [28.4, 38.8, 2.0], size: 1.3, half: 1.0, ...axes(-20, 42, -13), seed: 3, drift: 0.7 },
  // (the open middle: the A thrown on its back; the R standing in the sand, its leg broken off and lying by: he goes under its bowl)
  { id: 'a', ch: 'A', at: [50.4, 39.6, 1.45], size: 1.4, half: 1.05, ...axes(-24, 52, 15), seed: 5, drift: 0.6 },
  { id: 'r', ch: 'R', at: [62.6, 35.4, 4.3], size: 1.3, half: 0.95, ...axes(3, 12, 8), cut: [[1, -0.9, 1.9]], seed: 8, drift: 0.35 },
  { id: 'rleg', ch: 'R', at: [62.8, 42.6, 0.4], size: 1.3, half: 0.9, ...axes(-24, 64, 62), cut: [[-1, 0.62, -0.75], [0.1, 1, 3.0]], seed: 9, drift: 0.3 },
  // (over the bowl's shoulder: an N gone all but its corner)
  { id: 'n', ch: 'N', at: [78.6, 20.4, 1.2], size: 1.3, half: 1.0, ...axes(-12, 40, -24), seed: 12, drift: 0.6 },
];
/** The land's own level under each letter's middle, before the sand is banked on it. */
const LEVEL = new Map<string, number>();
const levelOf = (L: Letter): number => {
  let v = LEVEL.get(L.id);
  if (v === undefined) LEVEL.set(L.id, (v = field(L.at[0], L.at[1]) * 0.75));
  return v;
};
/** (x, y, z) in a letter's own measure: across, up (the font's dots from its lower left), out (tiles). */
function local(L: Letter, x: number, y: number, z: number): V3 {
  const dx = x - L.at[0], dy = y - L.at[1], dz = z - L.at[2] - levelOf(L);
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
  const dx = x - L.at[0], dy = y - L.at[1], dz = z - L.at[2] - levelOf(L);
  const far = Math.hypot(dx, dy, dz) - REACH * (L.size / 1.35);
  if (far > 1.5) return far;
  const [a, b, c] = local(L, x, y, z);
  let d = strokes(L.ch, a, b) * L.size;
  if (L.cut) for (const [ka, kb, kc] of L.cut) {
    const n = Math.hypot(ka, kb);
    d = Math.max(d, ((ka * a + kb * b - kc) / n) * L.size + 0.55 * (vn(a * 1.4 + b, c * 1.1 + 5, L.seed + 40) - 0.5));
  }
  const e = Math.abs(c) - L.half;
  const R = 0.12;
  const p = d + R, q = e + R;
  const solid = Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - R;
  // (worn: dents along it, a corner gone here and there)
  return solid + 0.12 * vn(a * 1.1 + 9, b * 1.1 + c, L.seed + 41) ** 2 + 0.025 * vn(a * 4, b * 4 + c * 3, L.seed + 42);
}
/** The sand banked against letter L at (x, y): on the side the wind comes from, and a long tail in its lee. */
function bank(L: Letter, x: number, y: number): number {
  const dx = x - L.at[0], dy = y - L.at[1];
  const r = Math.hypot(dx * (dx > 0 ? 0.7 : 1), dy);
  return r > 7 ? 0 : L.drift * (1 - smooth(r / 7)) * (0.75 + 0.5 * vn(x / 2.2, y / 2.2, L.seed + 43));
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE LIGHT: a low sun, from the upper left

const E = (25 * Math.PI) / 180;
const SUN: V3 = [-0.965 * Math.cos(E), 0.262 * Math.cos(E), Math.sin(E)];

/** The heights read once onto a fine grid, for the long walks toward the sun. */
const GR = 12;
let GRID: Float32Array | null = null;
function grid(): Float32Array {
  if (GRID) return GRID;
  const W = LAND.w * GR, H = LAND.h * GR;
  GRID = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) GRID[j * W + i] = heightAt(i / GR, j / GR);
  return GRID;
}
export function quickHeight(x: number, y: number): number {
  const g = grid();
  const W = LAND.w * GR, H = LAND.h * GR;
  const fx = clamp(x * GR, 0, W - 1.001), fy = clamp(y * GR, 0, H - 1.001);
  const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, o = j * W + i;
  return (g[o] * (1 - u) + g[o + 1] * u) * (1 - v) + (g[o + W] * (1 - u) + g[o + W + 1] * u) * v;
}
/** What stands between (x, y, z) and the sun: 0 nothing, 1 a dune, 2 a letter. */
export function shadeAt(x: number, y: number, z: number, self?: Letter): number {
  let t = 0.06;
  let near: Letter[] | null = null;
  for (let n = 0; n < 130 && t < 21; n++) {
    const px = x + SUN[0] * t, py = y + SUN[1] * t, pz = z + SUN[2] * t;
    if (pz > 9) break;
    const up = pz - quickHeight(px, py);
    if (up < -0.015 && t > 0.15) return 1;
    let d = Math.max(0.07, up * 0.55);
    if (!near) near = LETTERS.filter((L) => Math.hypot(L.at[0] - x, L.at[1] - y) < 28);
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
  let lo = -0.5, hi = 8;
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

/** The sand's colour at picture pixel (px, py); and whether it is in shade. */
export function sandAt(px: number, py: number): { c: RGB; shade: boolean } {
  const [x, y, z] = meetsSand(px + 0.5, py + 0.5);
  const e = 0.07;
  const gx = (heightAt(x + e, y) - heightAt(x - e, y)) / (2 * e);
  const gy = (heightAt(x, y + e) - heightAt(x, y - e)) / (2 * e);
  const n = 1 / Math.hypot(gx, gy, 1);
  const lit = (-gx * SUN[0] - gy * SUN[1] + SUN[2]) * n;
  const by = lit <= 0.02 ? 1 : shadeAt(x, y, z + 0.02);
  const smoothSand = 1 - step(BOWL.r - 0.5, BOWL.r + 2.5, Math.hypot(x - SPOTS.boss[0], y - SPOTS.boss[1]));
  // THE WIND'S RIPPLES: fine lines across it, broken, in drifts; none on the boss's ground
  const rp = x * 3.1 + y * 0.55 + 2.6 * vn(x / 2.4, y / 2.4, 21) + 1.1 * vn(x * 1.1, y * 1.1, 22);
  const ru = rp - Math.floor(rp);
  const rk = step(0.38, 0.62, vn(x / 4.2, y / 3.1, 23)) * (1 - smoothSand);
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
  const lies = N[2] > 0.62 && vn(x * 0.9, y * 0.9, L.seed + 50) > 0.8 - 0.5 * (N[2] - 0.62);
  if (lies || up < 0.1 + 0.16 * vn(x * 2, y * 2, L.seed + 51)) return by ? band(SAND, 2.6, px, py) : band(SAND, 6.6 + (lit - 0.4) * 2, px, py);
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
/** Whether a body may stand at (x, y): nothing of a letter's stone between its feet and its head. */
export function clearAt(x: number, y: number): boolean {
  const h = heightAt(x, y);
  for (const L of LETTERS) {
    if (Math.hypot(L.at[0] - x, L.at[1] - y) > 8) continue;
    for (let z = 0.2; z < 1.7; z += 0.3) if (letterAt(L, x, y, h + z) < 0.12) return false;
  }
  return true;
}
/** THE CRESTS: where the wind takes sand off them: [x, y, height, how strongly (0..1)]. */
export function crests(gap = 0.9): V4[] {
  const out: V4[] = [];
  for (let i = 0; i < 9; i++)
    for (let y = 1; y < LAND.h - 1; y += gap) {
      let x = (i + CREST) * WAVE;
      for (let n = 0; n < 12; n++) x += ((i + CREST) * WAVE - wander(x, y) - x) * 0.8;
      if (x < 1 || x > LAND.w - 1 || bowl(x, y)[0] > 0.3 || !clearAt(x, y)) continue;
      const k = clamp((ridgeHigh(i, y) - 1.5) / 1.3);
      if (k > 0.05) out.push([x, y, heightAt(x, y), k]);
    }
  for (let a = 95; a < 268; a += 3) {
    const D = Math.PI / 180;
    let best: V4 | null = null;
    for (let r = BOWL.rim - 2; r < BOWL.rim + 2; r += 0.08) {
      const x = SPOTS.boss[0] + Math.cos(a * D) * r, y = SPOTS.boss[1] + Math.sin(a * D) * r;
      const h = heightAt(x, y);
      if (!best || h > best[2]) best = [x, y, h, 0.9];
    }
    if (best && best[0] > 1 && best[1] > 1 && best[0] < LAND.w - 1 && best[1] < LAND.h - 1) out.push(best);
  }
  return out;
}
type V4 = [number, number, number, number];
