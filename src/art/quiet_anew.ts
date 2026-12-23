// THE QUIET TOWER ANEW: floor 20, stone that comes out of white fog and goes back into it, made solid (solid/world.ts knows how; this file knows
// only the tower). Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and tower_anew.gd.
//   THE LIGHT: none that one could point at: no opening, no lamp, no sun. What is near is darker, what is far nearly white: the walls' heads and the
//     tower's foot go into the white in torn steps. The ground stays a middle grey; the white is only the distance.
//   A CLIMB: each room has less wall (`FAR`, `NEAR` by the room's place on the way), the ways between become bridges, the last has no roof and no wall.
//   HER NURSERY: the copyists' desks are looms grown over with grey silk, their presses cocoons; one cocoon as large as a cottage, split; a wall of
//     hands pressed in silk from inside; a stair that goes on up into nothing.
//   THE SCALE is today's, held against the hero (docs/audit/2026-12-23/scale/THE_SCALE.md): courses 0.27 high, paving half a tile, windows, doors, looms
//     as large as what stood there. Large are only the fog, the distance, what goes by behind the windows, one cocoon and the hands.
//   NO COLOUR but the friend's cyan. The second list of colours (`day`) is the same place as its colour comes back at her fall (tower_anew.gd).
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import type { Mover } from './king_tomb';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const frac = (v: number): number => v - Math.floor(v);

// --- the stuffs: the last tone of each is the fog's own white ---
export const STONE = 0, WALL = 1, SILK = 2, WOOD = 3, IRON = 4, DUST = 5, CLOTH = 6, HOLLOW = 7, CYAN = 8, MIST = 9, ROOF = 10, HOUSE = 11, PANE = 12;
const g = (...v: number[][]): RGB[] => v as RGB[];
export const STUFFS: Stuff[] = [
  /* stone  */ { tones: g([40, 39, 56], [57, 56, 75], [77, 77, 95], [99, 99, 114], [122, 122, 132], [143, 142, 147], [169, 167, 166], [200, 198, 194], [230, 229, 225]) },
  /* wall   */ { tones: g([38, 38, 58], [54, 56, 78], [74, 77, 98], [98, 101, 119], [125, 128, 140], [154, 155, 161], [183, 183, 185], [210, 210, 209], [232, 232, 229]) },
  /* silk   */ { tones: g([56, 54, 74], [80, 79, 99], [107, 107, 124], [136, 136, 148], [163, 163, 170], [188, 187, 189], [210, 209, 207], [228, 227, 223], [244, 243, 238]) },
  /* wood   */ { tones: g([25, 24, 38], [36, 35, 51], [50, 48, 65], [66, 64, 80], [84, 81, 95], [106, 103, 113], [135, 132, 138], [172, 170, 172], [218, 217, 214]) },
  /* iron   */ { tones: g([20, 21, 34], [30, 32, 48], [43, 46, 64], [60, 63, 82], [81, 85, 103], [108, 112, 128], [144, 147, 159], [186, 188, 195], [228, 229, 230]) },
  /* dust   */ { tones: g([62, 60, 78], [84, 83, 100], [107, 106, 120], [130, 129, 139], [150, 149, 154], [169, 168, 169], [190, 188, 186], [211, 209, 205], [232, 231, 227]) },
  /* cloth  */ { tones: g([32, 31, 46], [45, 44, 61], [61, 60, 77], [80, 78, 94], [101, 99, 111], [126, 123, 131], [156, 153, 156], [190, 188, 187], [224, 223, 219]) },
  /* hollow */ { tones: g([22, 21, 35], [29, 28, 44], [38, 37, 54], [49, 48, 66], [62, 61, 80], [79, 78, 96], [102, 101, 117], [140, 139, 149], [200, 199, 200]) },
  /* cyan   */ { tones: g([12, 44, 66], [14, 62, 86], [16, 88, 112], [20, 120, 144], [28, 160, 180], [48, 204, 214], [110, 234, 238], [180, 248, 246], [236, 255, 253]) },
  /* mist   */ { tones: g([128, 130, 144], [143, 145, 157], [158, 160, 170], [172, 174, 182], [186, 188, 194], [200, 201, 205], [213, 214, 216], [225, 225, 225], [235, 235, 233]) },
  /* roof   */ { tones: g([84, 87, 108], [103, 106, 125], [122, 125, 141], [142, 144, 157], [161, 163, 173], [180, 181, 188], [198, 199, 203], [216, 216, 218], [232, 232, 231]) },
  /* house  */ { tones: g([100, 103, 122], [118, 121, 138], [136, 139, 153], [154, 156, 167], [171, 173, 181], [188, 189, 194], [204, 205, 208], [219, 219, 220], [233, 233, 232]) },
  /* pane   */ { tones: g([66, 68, 90], [80, 83, 104], [98, 101, 120], [120, 123, 138], [142, 145, 157], [165, 167, 176], [189, 190, 195], [212, 212, 214], [232, 232, 231]) },
];
const NONE: RGB[] = STUFFS[0].tones;
/** WHAT IT IS WHEN COLOUR COMES BACK: the evening over the city, warm on the roofs, blue in the shade; the tower's own stone honey and slate. */
const BACK: Record<number, RGB[]> = {
  [STONE]: g([38, 38, 74], [55, 56, 98], [78, 78, 119], [107, 101, 132], [142, 126, 138], [176, 152, 143], [208, 182, 154], [234, 211, 176], [250, 236, 206]),
  [WALL]: g([36, 38, 78], [50, 56, 104], [72, 80, 128], [104, 108, 146], [146, 138, 154], [188, 166, 158], [220, 194, 168], [240, 218, 188], [252, 238, 212]),
  [SILK]: g([58, 54, 92], [84, 80, 122], [116, 110, 146], [152, 142, 166], [184, 170, 178], [212, 196, 188], [232, 216, 200], [246, 234, 216], [255, 249, 236]),
  [MIST]: g([96, 116, 168], [116, 136, 184], [138, 156, 198], [164, 174, 206], [194, 190, 206], [222, 204, 200], [242, 216, 194], [252, 228, 198], [255, 240, 214]),
  [ROOF]: g([92, 46, 66], [122, 58, 66], [156, 74, 64], [188, 94, 68], [212, 122, 84], [230, 154, 112], [242, 188, 148], [250, 216, 184], [255, 238, 212]),
  [HOUSE]: g([88, 84, 126], [122, 108, 134], [160, 134, 136], [194, 160, 138], [218, 184, 148], [234, 204, 166], [244, 218, 184], [251, 229, 200], [255, 240, 214]),
  [PANE]: g([190, 112, 52], [220, 142, 60], [240, 172, 76], [250, 196, 98], [255, 212, 124], [255, 222, 150], [255, 230, 176], [255, 236, 198], [255, 241, 214]),
};
const back = (c: RGB, i: number, m: number): RGB => BACK[m]?.[i] ?? [c[0] * 1.04, c[1] * 0.99, c[2] * 0.97];

// --- the rooms, by their place on the way up ---
/** How far up each room is (its id: its step), and how high its far and its near walls are at each step. The top is a thing of its own. */
const STEP: Record<number, number> = { 0: 0, 1: 1, 12: 1, 2: 2, 3: 3, 4: 4, 11: 5, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9 };
const FAR = [5.2, 5.2, 5.0, 4.8, 5.2, 3.2, 3.0, 2.3, 1.3, 0], NEAR = [1.15, 1.1, 1.0, 0.9, 0.9, 0.7, 0.55, 0.35, 0.2, 0];
type Room = { id: number; x: number; y: number; w: number; h: number; kind: string };
let rooms: Room[] = [], roomAt = new Int16Array(0), stepAt = new Uint8Array(0), LW = 0, LH = 0;
const room = (i: number, j: number): Room | null => (i < 0 || j < 0 || i >= LW || j >= LH || roomAt[j * LW + i] < 0 ? null : rooms[roomAt[j * LW + i]]);
const stepOf = (x: number, y: number): number => { const i = mn(LW - 1, mx(0, Math.floor(x))), j = mn(LH - 1, mx(0, Math.floor(y))); return stepAt[j * LW + i]; };
let TOP = { x: 87.5, y: 51.5 }, hole = { x: 34.5, y: 51.5 };
const wholeAt = Math.fround(2.4); // (the wall the hands are in: as high as this, and whole)
const R0 = 8.82, R1 = 9.5; // (the parapet of the top, within and without)

// --- how its floor is worked ---
function flag(e: number, x: number, y: number, s: number, up: boolean): void {
  // (one flag: how far its edge is, its own number; an edge toward the upper left is lighter)
  const chip = 0.022 + 0.03 * mx(0, noise(x * 2.7, y * 2.7, 7) - 0.66) * 4;
  S.v += s < 0.05 ? -1.1 : s > 0.95 ? 1.1 : Math.round((s - 0.5) * 3) * 0.16;
  if (e < chip) S.v -= 1.15;
  else if (e < chip + 0.03) S.v += up ? 0.55 : -0.3;
  else if (s > 0.8 && s < 0.86) { const c = ab(frac(x * 0.9 + y * 1.3 + noise(x * 2.4, y * 2.4, 5) * 0.5) - 0.5); if (c < 0.025) S.v -= 0.9; }
}
function rings(x: number, y: number, cx: number, cy: number, wide: number): void {
  const a = x - cx, b = y - cy, r = hy(a, b), k = Math.floor(r / wide);
  if (!k) { flag(wide - r, x, y, 0.5, a + b < 0); if (ab(r - wide * 0.55) < 0.03) S.v -= 0.9; return; }
  const n = mx(5, Math.round((6.283 * (k + 0.5) * wide) / 0.56)), t = ((Math.atan2(b, a) / 6.283 + 0.5 + h2(k, 3, 11)) * n) % n, q = Math.floor(t), mid = (k + 0.5) * wide, across = mn(t - q, 1 - t + q) * ((6.283 * r) / n), along = mn(r - k * wide, (k + 1) * wide - r);
  void mid;
  // (which of its sides is toward the upper left of the picture)
  const inner = r - k * wide < (k + 1) * wide - r, up = along < across ? (inner ? a + b > 0 : a + b < 0) : (t - q < 0.5) === (b - a > 0);
  flag(mn(along, across), x, y, h2(q, k * 7 + Math.round(cx), 12), up);
}
function floorSkin(x: number, y: number, i: number, j: number): void {
  const R = room(i, j);
  S.m = STONE; S.v = 2.4;
  if (hy(x - TOP.x, y - TOP.y) < 12) { rings(x, y, TOP.x, TOP.y, 0.51); S.v += 0.1; }
  else if (R && R.id === 4) {
    // (THE BELFRY: heavy boards of weathered oak, a few of them gone pale)
    const q = Math.floor(x / 0.27), s = h2(q, 5, 21), o = y + s * 7, L = 1.9, n = Math.floor(o / L), e = mn(x - q * 0.27, (q + 1) * 0.27 - x), f = mn(o - n * L, (n + 1) * L - o), t = h2(q, n, 22);
    S.m = WOOD; S.v = 3.9 + Math.round((t - 0.5) * 4) * 0.35 + (noise(x * 9, y * 0.8, q) > 0.68 ? -0.6 : 0);
    if (e < 0.02 || f < 0.02) S.v -= 1.7; else if (e < 0.05) S.v += x - q * 0.27 < 0.13 ? 0.45 : -0.2;
    else if (f < 0.1 && f > 0.05 && ab(ab(x - (q + 0.5) * 0.27) - 0.06) < 0.02) S.v -= 1.2;
  } else if (R) rings(x, y, R.x + R.w / 2, R.y + R.h / 2, 0.5);
  else {
    const alongX = (A.isFloor(i - 1, j) ? 1 : 0) + (A.isFloor(i + 1, j) ? 1 : 0) + (A.isFloor(i - 2, j) && A.isFloor(i + 2, j) ? 2 : 0) > (A.isFloor(i, j - 1) ? 1 : 0) + (A.isFloor(i, j + 1) ? 1 : 0) + (A.isFloor(i, j - 2) && A.isFloor(i, j + 2) ? 2 : 0);
    const u = alongX ? x : y, w = alongX ? y : x, n = Math.floor(u / 0.5), o = w + h2(n, 1, 23) * 3, q = Math.floor(o / 0.55);
    flag(mn(u - n * 0.5, (n + 1) * 0.5 - u, o - q * 0.55, (q + 1) * 0.55 - o), x, y, h2(n, q, 24), u - n * 0.5 < 0.25);
  }
  // HER DUST, in drifts along the feet of the walls and where nobody goes: broad flat shapes, one lighter edge
  const fx = x - i, fy = y - j, wl = mn(A.isFloor(i - 1, j) ? 9 : fx, A.isFloor(i, j - 1) ? 9 : fy, A.isFloor(i + 1, j) ? 9 : 1.4 - fx, A.isFloor(i, j + 1) ? 9 : 1.4 - fy);
  const dr = noise(x * 0.42 + 7, y * 0.42, 12) * 1.7 - 0.72 + (noise(x * 2.1, y * 2.1, 13) - 0.5) * 0.2 - wl * 0.8;
  if (dr > 0) { S.m = DUST; S.v = 2.7 + (dr < 0.06 ? 0.6 : 0) + (noise(x * 1.1, y * 3.2, 14) > 0.64 ? 0.35 : 0); }
}
/** A torn edge of the white: long tongues that run aslant, ragged at their ends; no waves. */
function torn(u: number, z: number, s: number): number {
  const a = u * 0.62 + z * 0.5, n = 0.5 * noise(a, z * 0.35, s) + 0.3 * ab(noise(u * 1.7 - z * 0.9, z * 0.7, s + 1) * 2 - 1) + 0.2 * noise(u * 5.5, z * 2.2, s + 2);
  return n - 0.42;
}
/** How far a place is up in the white, where a high wall goes into it: below 0 not at all; at `GONE` nothing of it is left. */
const GONE = 1.25;
function lost(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y);
  return A.kindAt(i, j) === 2 && A.wallHeight(i, j) < 3.6 ? -9 : z - 2.75 + shreds(x - y, z) * 3;
}
const cut = (f: F3): F3 => (x, y, z) => mx(f(x, y, z), z > 1.4 ? (z - 2.75 + shreds(x - y, z) * 3 - GONE) * 0.3 : -9);
const pale: F3 = (x, y, z) => { const k = z > 1.4 ? z - 2.75 + shreds(x - y, z) * 3 : -9; return k > 0.85 ? 8 : k > 0.45 ? 3.1 : k > 0 ? 1.4 : 0; };
/** The same where a high wall goes into it above: broader, no needles. */
const shreds = (u: number, z: number): number => 0.58 * noise(u * 0.55 + z * 0.12, z * 0.1, 35) + 0.42 * noise(u * 1.9 - z * 0.3, z * 0.25, 36) - 0.46;
/** Dressed stone in high courses; far up it goes into the white, in torn steps. */
function stoneSkin(x: number, y: number, z: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  S.v = nz > 0.7 ? 1.5 : 0.7;
  const deep = z < -0.12, c = deep ? 0.34 : 0.27, row = Math.floor((z + 20) / c), v = Number.isNaN(u) ? (x - y) * 0.7071 : u, o = v + (row & 1) * 0.36 + h2(row, 2, 31) * 0.2, w = deep ? 1.0 : 0.74, q = Math.floor(o / w), s = h2(q, row, 32);
  if (nz < 0.5) {
    const e = mn(o - q * w, (q + 1) * w - o, (z + 20) - row * c, (row + 1) * c - (z + 20));
    S.v += s < 0.05 ? -1.0 : s > 0.96 ? 1.0 : Math.round((s - 0.5) * 3) * 0.16;
    if (e < 0.022) S.v -= 1.0; else if ((row + 1) * c - (z + 20) < 0.06) S.v += 0.5;
    else if (s > 0.9 && noise(x * 5 + y * 5, z * 5, 33) > 0.55) S.v -= 0.7;
  } else S.v += Math.round((h2(Math.floor(x * 1.9), Math.floor(y * 1.9), 34) - 0.5) * 3) * 0.22;
  if (z > 1.2 && what === 2) {
    const k = z < 3.4 && lost(x - nx * 0.2, y - ny * 0.2, z) < -8 ? -9 : z - 2.75 + shreds(x - y, z) * 3;
    if (k > 0.85) S.glow = 8; else if (k > 0.45) S.glow = nx > 0.5 ? 4 : 5; else if (k > 0) S.v += 1.4;
  }
}
const SKIN: Skin = {
  water: STONE, mist: MIST, worked: [WALL, STONE], floor: floorSkin, stone: stoneSkin, kerb: true, crisp: true, ripple: () => 0,
  other: (m, x, y, z, nz) => {
    if (m === SILK) { S.v = 1.9 + (noise((x - y) * 5 + z * 1.2, z * 5 + (x + y) * 1.5, 41) > 0.63 ? 0.7 : 0); S.gloss = 1; }
    else if (m === WOOD) S.v = 0.7 + (noise((x + y) * 7, z * 1.1, 42) - 0.5) * 1.6 + (nz > 0.7 ? 1 : 0);
    else if (m === CLOTH) S.v = 1.1 + Math.sin((x - y) * 9 + noise(x, z, 43) * 4) * 0.7;
    else if (m === IRON) S.v = 1;
    else if (m === DUST) S.v = 1.9;
    else if (m === HOLLOW) { S.v = 0; if (x < 30 && z > 0.05) S.glow = y > 69.9 ? 0 : 1; }
    else if (m === CYAN) S.glow = 5;
  },
  // (how a far wall ends above: the higher the room, the more has come down; blocks, a course at a time)
  head: (c, x, y, z, p, h) => {
    const i = c % A.W, j = Math.floor(c / A.W), k = stepOf(i, j);
    if (!A.isTall(i, j)) return mn(mx(p, z - h), mx(p - 0.05, ab(z - h + 0.07) - 0.07));
    if (h === wholeAt) return mx(p, z - h);
    if (k <= 4) return z > 1.4 && h >= 3.6 && p < 0.4 ? mx(p, z - h, (z - 2.75 + shreds(x - y, z) * 3 - GONE) * 0.3) : mx(p, z - h);
    let d = 9;
    const a = Math.floor(x * 2.8), b = Math.floor(y * 2.8), r = 0.1786;
    for (const [m, n] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const t = h - Math.floor(noise((a + m) * 0.19, (b + n) * 0.19, 51) * (k - 1.4) * 1.9 + h2(a + m, b + n, 52) * 1.3) * 0.27;
      d = mn(d, mx(ab(x - (a + m + 0.5) / 2.8) - r, ab(y - (b + n + 0.5) / 2.8) - r, z - mx(0.05, t)));
    }
    return mx(d, p);
  },
  // (the tower's foot goes down into the white)
  foot: (k, x, y, z, nx) => {
    const t = k + torn(x - y, z, 53) * 0.42;
    if (t < 0.3) return 9;
    return t > 0.6 ? -1 : t > 0.5 ? 6 : t > 0.41 ? (nx > 0.5 ? 4 : 5) : nx > 0.5 ? 0 : 2;
  },
};

// --- what stands in it ---
type T = Parameters<typeof A.add>[0];
export type Named = [string, number, number, number, number];
const at3 = (X: number, Y: number, f: F3, m: number | F3, r: number, h: number, more: Partial<T> = {}, z0 = 0): T => ({
  f: (x, y, z) => f(x - X, y - Y, z), m: typeof m === 'number' ? m : (x, y, z) => m(x - X, y - Y, z), stand: true, d: X + Y, ...more,
  v: more.v && ((x, y, z) => more.v!(x - X, y - Y, z)), box: [X - r, Y - r, z0, X + r, Y + r, h],
});
/** A cocoon: threads wound round and round it; `split`: open down its side, dark within. */
const pod = (a: number, b: number, z: number, r: number, hh: number, c: number): number => (hy(a / r, b / r, (z - c) / hh) - 1) * mn(r, hh) * 0.8;
const wound = (a: number, b: number, z: number, s: number): number => { const t = Math.atan2(b, a), q = frac(z * 4.2 + t * 0.5 + noise(t * 2, z * 2, s) * 1.6); return q < 0.16 ? -1.1 : q < 0.34 ? 0.6 : 0; };
function pods(X: number, Y: number, s: number): void {
  // (THE COPYISTS' PRESS, grown over: three cocoons grown together, none the size of another)
  const P = [[-0.2, -0.12, 0.3, 0.86 + 0.2 * h2(s, 1), 0.8], [0.2, 0.02, 0.25, 0.62 + 0.18 * h2(s, 2), 0.58], [-0.02, 0.25, 0.21, 0.4, 0.38]];
  const f: F3 = (a, b, z) => mn(...P.map((p) => pod(a - p[0], b - p[1], z, p[2], p[3], p[4])), mx(oct(a, b, 0.46), z - 0.07 - 0.05 * noise(a * 6, b * 6, s)));
  const near = (a: number, b: number, z: number): number[] => P.reduce((q, p) => (pod(a - p[0], b - p[1], z, p[2], p[3], p[4]) < pod(a - q[0], b - q[1], z, q[2], q[3], q[4]) ? p : q));
  const slit: F3 = (a, b, z) => { const p = near(a, b, z), u = (a - p[0] - b + p[1]) * 0.7071; return s % 3 === 0 && p === P[0] && ab(u - 0.03) < 0.075 * (1 - ((z - p[4]) / (p[3] * 0.62)) ** 2) && a + b > p[0] + p[1] ? 1 : 0; };
  A.add(at3(X, Y, f, (a, b, z) => (slit(a, b, z) ? HOLLOW : SILK), 0.55, 1.95, { v: (a, b, z) => { const p = near(a, b, z); return wound(a - p[0], b - p[1], z, s) - (z < 0.35 ? 0.8 : 0); } }));
}
function loom(X: number, Y: number, s: number): void {
  // (THE COPYISTS' DESK, now a loom: two dark posts, a beam, and grey silk hung torn between them, spilling to the floor; no two alike)
  const hh = 1.12 + 0.36 * h2(s, 1), lean = (h2(s, 2) - 0.5) * 0.3, down = h2(s, 3) < 0.2, w = 0.44;
  if (down) {
    A.add(at3(X, Y, (a, b, z) => mn(mx(ab(b - 0.1 - a * 0.25) - 0.06, ab(a) - 0.5, ab(z - 0.42 - a * 0.5) - 0.06), mx(ab(a + 0.4) - 0.06, ab(b) - 0.06, z - 0.75), mx(ab(a - 0.25) - 0.05, ab(b + 0.2) - 0.35, z - 0.12)), WOOD, 0.55, 0.95));
    A.add(at3(X, Y, (a, b, z) => mx(z - 0.34 * mx(0, 1 - hy(a * 1.5, b * 1.7)) - 0.1 * noise(a * 5, b * 5, s) - 0.03, hy(a, b) - 0.52) * 0.7, SILK, 0.55, 0.5));
    return;
  }
  A.add(at3(X, Y, (a0, b, z) => { const a = a0 - lean * z * 0.3; return mn(mx(ab(ab(a) - w) - 0.04, ab(b) - 0.05, z - hh), mx(ab(a) - w - 0.08, ab(b) - 0.055, ab(z - hh + 0.07) - 0.05), mx(ab(a) - w, ab(b + 0.02) - 0.045, ab(z - 0.3) - 0.035), mx(ab(ab(a) - w) - 0.05, ab(b) - 0.26, z - 0.085)); }, WOOD, 0.66, hh + 0.1));
  // (the web: tight above, torn into tongues below, one corner run out over the floor)
  const low = (a: number): number => 0.28 + 0.45 * noise(a * 6 + 3, s, 44) * (h2(s, 4) < 0.5 ? 1.3 : 0.5) - (a > 0.12 ? 0.35 : 0);
  A.add(at3(X, Y, (a0, b, z) => { const a = a0 - lean * z * 0.3, sag = 0.1 * Math.sin(mx(0, z / hh) * 3.1); return mn(mx(ab(b - 0.03 - sag) - 0.028, ab(a) - w + 0.03, z - hh + 0.12, low(a) - z, z > hh * 0.62 - 0.2 * noise(a * 4, s, 60) ? ab(frac(a * 10) - 0.5) * 0.1 - 0.022 : -9, 0.045 * mx(0, 1 - ab(z - hh * 0.5) / (hh * 0.33)) + 0.02 - ab(a - 0.17 - 0.05 * Math.sin(z * 9))), mx(hy((a - 0.2) * 1.4, (b - 0.2)) - 0.25, z - 0.09 + 0.08 * hy(a - 0.2, b - 0.24) * 3)) * 0.8; }, SILK, 0.62, hh, { v: (a, _b, z) => (frac(a * 7) < 0.22 ? -0.9 : 0) + (z > hh - 0.35 ? -0.4 : 0.5) }));
}
/** A thing she has spun over: what is under it stands up in two or three points, the silk hangs from them in long hollow falls to the floor. */
function strung(X: number, Y: number, s: number): void {
  const P = [[-0.08, -0.12, 1.25 + 0.2 * h2(s, 1)], [0.2, 0.07, 0.8], [-0.24, 0.17, 0.62]];
  const hh = (a: number, b: number): number => { let h = 0.02; for (const p of P) { const q = hy(a - p[0], b - p[1]), t = Math.atan2(b - p[1], a - p[0]); h = mx(h, p[2] * Math.exp(-q * (3.3 + 0.7 * Math.sin(t * 7 + s)))); } return h - 0.1; };
  A.add(at3(X, Y, (a, b, z) => mx(z - hh(a, b), hy(a, b) - 0.82) * 0.25, SILK, 0.85, 1.6, { v: (a, b, z) => { const t = Math.atan2(b + 0.18, a + 0.12), k = frac(t * 3.2 + noise(t * 3, z * 1.5, s) * 0.5); return (k < 0.2 ? -1.1 : k > 0.72 ? 0.6 : 0) + (z > 1.3 ? 0.7 : 0); } }));
}
/** Threads that hold something: thin, sagging. */
function thread(a: number[], b: number[], r = 0.022, sag = 0.25): void {
  const m = [0, 1, 2].map((q) => (a[q] + b[q]) / 2 - (q === 2 ? sag : 0)), n = mn(a[2], b[2], m[2]);
  A.add({ f: (x, y, z) => mn(capsule(x, y, z, a, m, r * 1.6, r), capsule(x, y, z, m, b, r, r * 1.6)), m: SILK, box: [mn(a[0], b[0]) - 0.1, mn(a[1], b[1]) - 0.1, n - 0.1, mx(a[0], b[0]) + 0.1, mx(a[1], b[1]) + 0.1, mx(a[2], b[2]) + 0.1] });
}
/** THE COCOON AS LARGE AS A COTTAGE, split: it has broken the wall it hangs in. */
function cottage(X: number, Y: number): void {
  // (a spindle, drawn in to a neck above; torn open from the crown to the floor, the two lips curled back, threads still across the tear)
  const R = (z: number): number => 1.72 * Math.sin(mn(3.1416, mx(0, 0.62 + (z / 5.1) * 2.42))) ** 0.8 * (z > 3.4 ? 1 - (z - 3.4) * 0.2 : 1);
  const body = (a: number, b: number, z: number): number => mx((hy(a, b * 0.8) - R(z) - 0.09 * Math.sin(Math.atan2(b, a) * 7 + z * 0.9)) * 0.8, z - 5.0);
  const mid = (z: number): number => 0.2 + 0.32 * Math.sin(z * 1.7 + 0.4) + 0.12 * Math.sin(z * 5.1);
  const rip = (b: number, z: number): number => ab(b - mid(z)) - (0.14 * mn(1, mx(0, 4.3 - z) * 1.5) + 0.36 * mx(0, 4.3 - z) ** 0.7) * (0.7 + 0.6 * noise(z * 2.6, b > mid(z) ? 1 : 2, 46)) + (z > 4.3 ? 1 : 0);
  const f: F3 = (a, b, z) => { const q = body(a, b, z), e = rip(b, z); return mn(mx(a > 0 && e < 0 ? q + 0.55 : q, -z), a > 0 && ab(e) < 0.15 ? mx(ab(q - 0.03) - 0.06, ab(e) - 0.06, z - 4.2, -z) : 0.12) * 0.6; };
  A.add({ f: (x, y, z) => f(x - X, y - Y, z), m: (x, y, z) => { const a = x - X, b = y - Y; return a > 0 && rip(b, z) < 0.06 && body(a, b, z) < -0.1 ? HOLLOW : SILK; },
    v: (x, y, z) => { const a = x - X, b = y - Y, t = Math.atan2(b, a), q = frac(z * 1.5 + t * 0.9 + noise(t * 2, z, 47) * 0.9), e = rip(b, z); return (q < 0.13 ? -1.4 : q < 0.34 ? 0.6 : 0) + (ab(e) < 0.08 && a > 0 ? 1.6 : 0) + (z > 3.7 ? (z - 3.7) * 3 : 0) - (z < 0.5 ? 0.6 : 0); }, box: [X - 1.95, Y - 2.4, 0, X + 1.95, Y + 2.4, 5] });
  // (what ran out of it over the floor)
  A.add({ f: (x, y, z) => mx(z - 0.1 - 0.12 * noise(x * 3, y * 3, 48), hy((x - X - 1.7) / 1.25, (y - Y - 0.4) / 1.3) - 0.7 - 0.5 * noise(x * 1.7, y * 1.7, 49), -z) * 0.6, m: SILK, v: (x, y) => -0.3 + (frac(y * 2.3 + noise(x, y, 3)) < 0.2 ? -0.7 : 0), box: [X + 0.4, Y - 1.4, 0, X + 3.2, Y + 2.2, 0.25] });
  for (const [z, d] of [[3.5, 0.2], [2.75, -0.25], [2.0, 0.3], [1.3, -0.1], [0.75, 0.2]]) { const m = mid(z), w = 0.6, a = R(z) * 0.93; thread([X + a, Y + m - w, z + d], [X + a, Y + m + w, z - d], 0.03, 0.12); }
  for (const [b, z, b2, z2] of [[-1.7, 3.6, -4.6, 3.4], [-1.9, 2.6, -4.4, 1.5], [1.7, 3.6, 4.6, 3.3], [1.9, 2.4, 4.8, 1.4], [1.5, 1.2, 3.6, 0.3]]) thread([X + 0.3, Y + b, z], [27.02, Y + b2, z2], 0.045, 0.35);
}
/** THE WALL OF HANDS, pressed in silk from inside: at step `k` so far out. */
type Hand = { u: number; z: number; t: number; r: number; at: number };
const HANDS: Hand[] = [{ u: 0.8, z: 1.05, t: 0.3, r: 1, at: 0 }, { u: 1.6, z: 1.5, t: -0.35, r: 0.85, at: 0 }, { u: 2.3, z: 0.85, t: 0.05, r: 1.05, at: 1 }, { u: 2.95, z: 1.42, t: 0.25, r: 1.1, at: 0 }, { u: 3.75, z: 0.95, t: -0.25, r: 1, at: 0 }, { u: 4.5, z: 1.5, t: 0.1, r: 0.8, at: 2 }, { u: 5.15, z: 1.1, t: -0.4, r: 1, at: 0 }];
function hand(h: Hand, u: number, w: number, z: number, out: number): number {
  const c = Math.cos(h.t), s = Math.sin(h.t), p = ((u - h.u) * c + (z - h.z) * s) / h.r, q = ((z - h.z) * c - (u - h.u) * s) / h.r, o = w - out;
  if (ab(p) > 0.75 || q < -1.1 || q > 0.85) return 0.3;
  let d = mx(hy(p * 1.05, q * 0.95) - 0.21, ab(o) - 0.09); // (the palm; then the four fingers spread, the thumb, the forearm going back into the wall)
  for (const [a, l] of [[-0.42, 0.44], [-0.14, 0.52], [0.13, 0.5], [0.42, 0.4]]) d = mn(d, capsule(p, o, q, [a * 0.42, 0, 0.12], [a * 0.42 + Math.sin(a) * l, 0.03, 0.12 + Math.cos(a) * l * 0.9], 0.062, 0.05));
  d = mn(d, capsule(p, o, q, [-0.12, 0, -0.1], [-0.42, 0.02, 0.08], 0.07, 0.052), capsule(p, o, q, [0, 0, -0.15], [0.05, -out - 0.1, -0.95], 0.13, 0.18));
  return d * h.r;
}
function hands(x0: number, y0: number, k: number): T[] {
  const f = (x: number, y: number, z: number): number => {
    const u = x - x0, w = y - y0, up = 2.28 - 0.42 * ab(Math.sin(u * 1.57)) - 0.1 * noise(u * 4, 2, 48), dn = 0.12 + 0.35 * ab(Math.sin(u * 2.1 + 1)) + 0.25 * noise(u * 5, 1, 48), e = mn(up - z, z - dn, u - 0.25 * ab(Math.sin(z * 2.2)), 6 - u - 0.3 * ab(Math.sin(z * 1.9 + 1)));
    let d = w - 0.07 - 0.035 * noise(u * 3 + z, z * 2, 49);
    for (const h of HANDS) { const out = mn(0.2, 0.06 + 0.07 * (k + 1 - h.at)); if (h.at <= k) { const q = hand(h, u, w, z, out); const m = mx(0, 0.14 - ab(q - d)) / 0.14; d = mn(q, d) - m * m * 0.035; } }
    return mx(d, -e * 0.7, -w - 0.05) * 0.7;
  };
  return [{ f, m: SILK, stand: false, v: (x, y, z) => { const u = x - x0, w = y - y0; let q = 1; for (const h of HANDS) if (h.at <= k) q = mn(q, hand(h, u, w, z, mn(0.2, 0.06 + 0.07 * (k + 1 - h.at)))); return q < 0.02 ? 1.3 : q < 0.1 ? -1.5 : frac((u + z * 0.25) * 2.2 + noise(u, z, 50)) < 0.12 ? -0.6 : -0.5; }, box: [x0 - 0.1, y0 - 0.02, 0.1, x0 + 6.1, y0 + 0.55, 2.8] }];
}
/** THE EMPTY BELL FRAME: timbers as thick as a man, nothing hanging in them; its rope still does. */
function bellFrame(X: number, Y: number): void {
  const K0 = 0.76, f: F3 = (a0, b0, z0) => {
    const a = a0 / K0, b = b0 / K0, z = z0 / K0;
    let d = 9;
    for (const s of [-1, 1]) for (const t of [-1, 1]) d = mn(d, capsule(a, b, z, [s * 0.95, t * 0.42, 0], [s * 0.72, t * 0.16, 3.1], 0.13, 0.11));
    for (const s of [-1, 1]) d = mn(d, mx(ab(a - s * 0.86) - 0.09, ab(b) - 0.34, ab(z - 1.3) - 0.1));
    return K0 * mn(d, mx(ab(a) - 1.15, ab(b) - 0.15, ab(z - 3.15) - 0.15), mx(ab(a) - 0.3, ab(b) - 0.11, ab(z - 2.88) - 0.14), mx(ab(ab(a) - 0.95) - 0.16, ab(b) - 0.62, z - 0.16));
  };
  A.add(at3(X, Y, f, (a, _b, z) => (ab(a) < 0.23 && z < 2.27 && z > 1.98 ? IRON : WOOD), 0.95, 2.6));
}
/** THE STAIR THAT GOES ON UP INTO NOTHING: it winds up out of the room's far corner, and its last steps hang in the white. */
function stairUp(X: number, Y: number): void {
  const N = 34;
  const f: F3 = (x, y, z) => {
    let d = 9;
    const a = x - X, b = y - Y, r = hy(a, b);
    for (let i = 0; i < N; i++) {
      const t = 1.25 - i * 0.19, c = Math.cos(t), s = Math.sin(t), p = a * c + b * s, q = -a * s + b * c, top = 0.135 * (i + 1), gone = i > 27 ? 0.08 * (i - 27) : 0;
      if (ab(q) > 0.7 || p < 0) continue;
      d = mn(d, mx(p - 1.02 + gone, 0.08 - p, ab(q) - 0.05 - p * 0.1, z - top, top - 0.17 - z - (i < 5 ? 2 : 0)));
    }
    return mn(d, mx(r - 0.14, z - 0.135 * 27 - 0.5 * noise(a * 5, b * 5, 54), -z)) * 0.8;
  };
  A.add({ f, m: WALL, stand: true, d: X + Y + 0.2, box: [X - 1.1, Y - 1.1, 0, X + 1.1, Y + 1.1, 4.8], v: (_x, _y, z) => 0.5 + (z > 1.9 ? Math.floor((z - 1.9) / 0.5 + 1) * 0.95 : 0) });
}
/** Grey cloth on a wall: a banner of the Order, or a moth-eaten hanging; face, its line, its middle. */
function hung(face: 'x' | 'y', p: number, c: number, wide: number, long: number, s: number): void {
  const P = A.onFace(face, p), top = mn(2.35, FAR[stepOf(face === 'y' ? c : p, face === 'y' ? p : c)] - 0.35);
  A.add({ f: P((u, w, z) => { const a = u - c, low = top - long + 0.6 * noise(a * 5, s, 55) + (ab(a) > wide * 0.3 ? 0.25 : 0); return mn(mx(ab(a) - wide, ab(w - 0.1 - 0.05 * Math.sin(a * 9 + s)) - 0.03, z - top, low - z, ...[0, 1, 2].map((i) => 0.05 + 0.05 * h2(i, s, 56) - hy(a - (h2(i, s, 57) - 0.5) * wide * 1.4, z - top + long * (0.35 + 0.4 * h2(i, s, 58))))), mx(ab(a) - wide - 0.07, hy(w - 0.1, z - top) - 0.03)) * 0.8; }), m: CLOTH, v: pale, box: A.faceBox(face, p, c - wide - 0.2, 0, top - long - 0.2, c + wide + 0.2, 0.35, top + 0.1) });
}
/** THE DOOR HE CAME BY, or one that leads nowhere now: grey oak in a deep arch. */
function door(face: 'x' | 'y', p: number, c: number): void {
  const P = A.onFace(face, p), arch = (u: number, z: number, r: number): number => mx(ab(u) - r, z < 1.1 ? -9 : hy(ab(u) + r * 0.6, z - 1.1) - r * 1.6);
  A.carve(P((u, w, z) => mx(arch(u - c, z, 0.37), -w - 0.3, -z)), A.faceBox(face, p, c - 0.9, -0.6, 0, c + 0.9, 0.1, 3));
  A.add({ f: P((u, w, z) => mx(arch(u - c, z, 0.5), -arch(u - c, z, 0.37), ab(w) - 0.09, -z)), m: WALL, v: () => 1, box: A.faceBox(face, p, c - 1.05, -0.2, 0, c + 1.05, 0.2, 3.2) });
  A.add({ f: P((u, w, z) => mx(arch(u - c, z, 0.38), ab(w + 0.24) - 0.05, -z)), m: (x, y, z) => { const u = (face === 'y' ? x : y) - c; return ab(z - 0.35) < 0.035 || ab(z - 1.05) < 0.035 || hy(u - 0.22, z - 0.72) < 0.05 ? IRON : WOOD; }, v: (x, y) => (frac(((face === 'y' ? x : y) - c) * 6) < 0.16 ? -1.4 : 0.6), box: A.faceBox(face, p, c - 0.8, -0.5, 0, c + 0.8, -0.2, 3) });
}
/** What is open in a wall: a tall lancet (or the belfry's wide arch) one sees the white through; it goes through aslant, the way the eye looks. */
type Window = { face: 'x' | 'y'; p: number; c: number; r: number; z0: number; z1: number };
let windows: Window[] = [];
function pointed(u: number, z: number, r: number, z0: number, z1: number): number { const s = z1 - r * 1.75; return mx(ab(u) - r, z0 - z, z < s ? -9 : hy(ab(u) + r * 0.65, (z - s) * 0.92) - r * 1.65); }
function lancet(face: 'x' | 'y', p: number, c: number, r: number, z0: number, z1: number, s: number): void {
  const P = A.onFace(face, p);
  windows.push({ face, p, c, r, z0, z1 });
  A.carve(P((u, w, z) => { const t = mn(0, w); return pointed(u - c - t * 0.93, z - t * 0.76, r, z0, z1); }), A.faceBox(face, p, c - r - 1, -1.2, z0 - 0.8, c + r + 0.2, 0.1, z1));
  A.add({ f: cut(P((u, w, z) => mn(mx(pointed(u - c, z, r + 0.09, z0 - 0.05, z1 + 0.11), -pointed(u - c, z, r, z0, z1), ab(w) - 0.06), mx(ab(u - c) - r - 0.13, ab(z - z0 + 0.06) - 0.05, w - 0.13, -w)))), m: WALL, v: (x, y, z) => 0.7 + pale(x, y, z), box: A.faceBox(face, p, c - r - 0.3, -0.1, z0 - 0.3, c + r + 0.3, 0.25, z1 + 0.3) });
  // (one bar down its middle, broken off short in some)
  if (r > 0.27) { const from = h2(s, 1) < 0.5 ? z0 + (z1 - z0) * (0.45 + 0.2 * h2(s, 2)) : z0; A.add({ f: cut(P((u, w, z) => mx(ab(u - c) - 0.022, ab(w + 0.12) - 0.03, from - z, z - z1 + 0.05))), m: WALL, v: pale, box: A.faceBox(face, p, c - 0.1, -0.25, z0, c + 0.1, 0, z1) }); }
  if (h2(s, 3) < 0.2) A.add({ f: P((u, w, z) => { const a = u - c, q = pointed(a, z, r, z0, z1), t = noise(a * 3, z * 2, s); return mx(ab(w + 0.05 - 0.05 * t) - 0.02, q, t - 0.62 + (z - z0) * 0.05, z0 + 0.3 + noise(a * 6, 2, s) * 0.6 - z); }), m: SILK, box: A.faceBox(face, p, c - r, -0.15, z0, c + r, 0.1, z1) });
}

/** The far walls of a room: what is open in them, bay by bay; never two bays alike side by side. */
function bays(face: 'x' | 'y', p: number, a: number, b: number): void {
  const k = stepOf(face === 'y' ? (a + b) / 2 : p - 1, face === 'y' ? p - 1 : (a + b) / 2), h = FAR[k], L = b - a;
  if (L < 3 || h < 2 || (face === 'x' && p > 60)) return;
  const taken = (c: number, r: number): boolean => keep.some((q) => q.face === face && q.p === p && ab(q.c - c) < q.r + r);
  const high = (c: number, r: number): number => mn(...[c - r, c, c + r].map((q) => { const i = face === 'y' ? Math.floor(q) : p - 1, j = face === 'y' ? p - 1 : Math.floor(q); return A.kindAt(i, j) === 2 ? A.wallHeight(i, j) : 0; }));
  // (today's own lancets, two and three close together, so that a wall still opens on the white; bare stone between, no two groups alike)
  let c = a + 0.55 + 0.5 * h2(a, p, 66), n = Math.floor(h2(a, p, 67) * 4);
  while (c < b - 0.6) {
    const s = Math.round(c * 13 + p * 7), many = k === 4 ? 4 : [3, 2, 3, 1][n % 4], r = k === 4 ? 0.29 : 0.3, step = r * 2 + 0.2;
    for (let q = 0; q < many; q++) { const m = c + r + q * step, mid = many === 3 && q === 1; if (m + r < b - 0.2 && !taken(m, r + 0.15) && high(m, r + 0.1) > 2.2) lancet(face, p, m, r, 0.82, mn(high(m, r) - 0.35, mid ? 2.55 : 2.25), s * 5 + q); }
    c += many * step + (n % 2 ? 1.1 : 0.75) * (k === 4 ? 0.8 : 1); n++;
  }
}
/** What of a wall is taken already: a door, a hanging, the hands. */
let keep: { face: 'x' | 'y'; p: number; c: number; r: number }[] = [];

function thing(t: Named): void {
  const [what, X, Y, , variant] = t, s = Math.round(X * 31 + Y * 17), face = variant === 1 ? 'x' : 'y', p = face === 'y' ? Math.round(Y) : Math.round(X), c = face === 'y' ? X : Y;
  if (what === "a copyist's desk") loom(X, Y, s);
  else if (what === 'a press of blank books') pods(X, Y, s);
  else if (what === 'moth silk, strung from a fallen beam') strung(X, Y, s);
  else if (what === 'the empty bell frame') bellFrame(X, Y);
  else if (what === 'a bell rope, hanging') A.add(at3(X, Y, (a, b, z) => mn(mx(hy(a - 0.03 * Math.sin(z * 3), b) - 0.045, 0.5 - z), mx(hy(a, b) - 0.09, ab(z - 0.62) - 0.14), mx(oct(a, b, 0.3), z - 0.1), mx(hy(ab(a) - 0.2, b) - 0.05, z - 0.14)), CLOTH, 0.4, 3.4, { v: (_a, _b, z) => (frac(z * 5) < 0.3 ? -1 : 0.8) + (z > 2 ? (z - 2) * 3 : 0) }));
  else if (what === "the bell's clapper, fallen") A.add(at3(X, Y, (a, b, z) => mn(capsule(a, b, z, [-0.5, -0.2, 0.05], [0.3, 0.13, 0.09], 0.045, 0.065), hy(a - 0.37, b - 0.16, z - 0.14) - 0.15), IRON, 0.95, 0.5));
  else if (what === 'guttering candles') A.add(at3(X, Y, (a, b, z) => { let q = mx(oct(a, b, 0.34), z - 0.12); for (let i = 0; i < 5; i++) q = mn(q, mx(hy(a - (h2(i, s) - 0.5) * 0.42, b - (h2(i, s, 1) - 0.5) * 0.42) - 0.065, z - 0.24 - 0.4 * h2(i, s, 2))); return q; }, (_a, _b, z) => (z < 0.13 ? IRON : SILK), 0.4, 0.7, { v: (_a, _b, z) => (z > 0.13 ? -1.1 : 0) }));
  else if (what === 'the cold beacon') A.add(at3(X, Y, (a, b, z) => { let q = mx(oct(a, b, 0.045), z - 1.35); for (const k of [0, 1, 2]) q = mn(q, capsule(a, b, z, [0, 0, 0.45], [Math.cos(k * 2.1 + 0.6) * 0.27, Math.sin(k * 2.1 + 0.6) * 0.27, 0.02], 0.028, 0.03)); return mn(q, mx(oct(a, b, 0.1 + (z - 1.25) * 0.5), 1.25 - z, z - 1.6, -mx(oct(a, b, 0.06 + (z - 1.25) * 0.5), 1.33 - z)), mx(ab(hy(a, b) - 0.27) - 0.025, ab(z - 1.6) - 0.025)); }, IRON, 0.35, 1.65, { v: () => 0.6 }));
  else if (what === 'a fallen merlon') A.add(at3(X, Y, (a, b, z) => mn(mx(ab(a * 0.92 + b * 0.39) - 0.3, ab(b * 0.92 - a * 0.39) - 0.22, z - 0.36 - a * 0.2), mx(ab(a - 0.3) - 0.11, ab(b - 0.28) - 0.1, z - 0.15)), WALL, 0.6, 0.72));
  else if (what === 'the body' || what === 'body') void 0;
  else if (what === "the Order's banner, gone grey") hung(face, p, c, 0.34, 1.4, s);
  else if (what === 'a moth-eaten tapestry') hung(face, p, c, 0.46, 1.35, s);
  else if (what === 'a door of the tower') door(face, p, c);
  else if (what === 'a cocoon on the wall') {
    const P = A.onFace(face, p);
    for (const [u0, z0, r] of [[c, 1.45, 0.27], [c + 0.46, 1.1, 0.18], [c - 0.4, 1.85, 0.15]]) A.add({ f: P((u, w, z) => pod(u - u0, w - 0.12, z, r, r * 1.75, z0)), m: SILK, v: P((u, w, z) => wound(u - u0, w, z, s) - 0.4), box: A.faceBox(face, p, u0 - r, 0, z0 - r * 1.8, u0 + r, r + 0.15, z0 + r * 1.8) });
  } else if (what === 'a shed wing') wing(X, Y, s);
  else if (what === 'a heap of torn pages' || what === 'grey dust, drifted') A.add({ ...at3(X, Y, (a, b, z) => (z - 0.16 * mx(0, 1 - hy(a * 1.15, b * 1.7)) + 0.03 * noise(a * 7, b * 7, s)) * 0.6, DUST, 0.9, 0.22), stand: false });
}
/** A SHED WING lying: broad, veined, its edge torn; she leaves them where she has been. */
function wing(X: number, Y: number, s: number): void {
  const t = h2(s, 5) * 3, C = Math.cos(t), I = Math.sin(t);
  const q = (a: number, b: number): [number, number] => { const u = a * C + b * I + 0.6, v = b * C - a * I; return [hy(u, v), Math.atan2(v, u)]; };
  const lim = (th: number): number => 1.3 * mx(0, Math.cos(th * 1.7)) ** 0.5 * (0.9 + 0.14 * noise(th * 14, s, 59));
  A.add({ ...at3(X, Y, (a, b, z) => { const [r, th] = q(a, b); return mx((r - lim(th)) * 0.7, ab(z - 0.04 - 0.03 * r * 0.5) - 0.028, ab(th) - 0.9) * 0.7; }, CLOTH, 1.5, 0.3, { v: (a, b) => { const [r, th] = q(a, b), k = frac(th * 7); return (k < 0.1 ? -1.2 : 1.0) + (r > lim(th) - 0.08 ? 1.2 : 0) + (ab(r - 0.8) < 0.06 ? -1 : 0); } }), stand: false });
}

// --- the top ---
/** THE TOWER'S TOP: a drum in the white, a parapet round it, more gaps than merlons; nothing over it. */
function top(): void {
  const { x: X, y: Y } = TOP;
  const N = 118, high = (q0: number, near: boolean): number => { const q = ((q0 % N) + N) % N, s = h2(q, 3, 61); return near ? (q % 2 ? 0.46 : 0.27) - (s < 0.2 ? 0.14 : 0) : q % 2 ? (s < 0.18 ? 0.5 : 0.86) : s < 0.12 ? 0.27 : 0.5; };
  const merlons = (a: number, b: number, z: number, near: boolean): number => { const t = (Math.atan2(b, a) / 6.2832 + 1) * N, q = Math.floor(t); let d = z - high(q, near); for (const o of [-1, 1]) d = mn(d, mx(z - high(q + o, near), (o > 0 ? q + 1 - t : t - q) * 0.48)); return d; };
  A.add({ f: (x, y, z) => mn(mx(hy(x - X, y - Y) - R1, z + 0.01, -5.2 - z), mx(hy(x - X, y - Y) - R1 - 0.16, ab(z + 0.5) - 0.17)), m: WALL, v: drum, box: [X - R1 - 0.2, Y - R1 - 0.2, -5.2, X + R1 + 0.2, Y + R1 + 0.2, 0] });
  for (const near of [false, true]) A.add({ f: (x, y, z) => { const a = x - X, b = y - Y, r = hy(a, b); if (r < R0 - 1.2) return 1; return mx(R0 - r, r - R1, near ? 0.6 - a - b : a + b - 0.6, merlons(a, b, z, near), -z) * 0.8; }, m: WALL, v: (x, y, z) => drum(x, y, z) + 0.3, stand: near, d: near ? X + Y + 14 : undefined, box: near ? [X - 7, Y - 7, 0, X + R1, Y + R1, 0.55] : [X - R1, Y - R1, 0, X + 7, Y + 7, 1.2] });
}
function drum(x: number, y: number, z: number): number {
  const th = Math.atan2(y - TOP.y, x - TOP.x), row = Math.floor((z + 20) / 0.32), o = th * 11.5 + (row & 1) * 0.5, q = o - Math.floor(o), e = mn(mn(q, 1 - q) * 0.8, frac((z + 20) / 0.32) * 0.32);
  if (ab(z + 0.5) < 0.2) return 0.9;
  return e < 0.024 ? -1.0 : Math.round((h2(Math.floor(o), row, 62) - 0.5) * 3) * 0.2;
}
/** THE STAND the last word waits on: three legs of iron grown together, a dish; the bell and its flame are drawn live (tower_anew.gd). */
function stand(X: number, Y: number): void {
  A.add(at3(X, Y, (a, b, z) => mn(mx(oct(a, b, 0.42), z - 0.14), mx(oct(a, b, 0.32), z - 0.26), mx(oct(a, b, 0.13 + 0.05 * ab(z - 0.6)), z - 1.02), mx(oct(a, b, 0.12 + (z - 0.86) * 0.95), 0.86 - z, z - 1.08)), (_a, _b, z) => (z > 0.86 ? IRON : WALL), 0.45, 1.1, { v: (_a, _b, z) => (z > 0.86 ? 0.8 : 0.9) }));
}
/** The trapdoor in the top: its hole and the leaf laid back; or shut. */
function trapdoor(X: number, Y: number, shut: boolean): T[] {
  const lid = (a: number, b: number): number => mx(ab(a) - 0.5, ab(b) - 0.5);
  const m: F3 = (a, b, z) => (ab(ab(a) - 0.32) < 0.07 || (ab(ab(a) - 0.2) < 0.06 && ab(b - 0.4) < 0.1) || z < 0 ? IRON : WOOD), v: F3 = (a, _b, z) => (frac(a * 5 + 0.05) < 0.12 && z > 0 ? -1.4 : 1);
  if (shut) return [at3(X, Y, (a, b, z) => mn(mx(lid(a, b), z - 0.1), mx(lid(a, b) - 0.12, z - 0.05)), m, 0.76, 0.12, { stand: false, v })];
  return [at3(X, Y, (a, b, z) => mn(mx(lid(a, b), z - 0.015), mx(lid(a, b) - 0.1, -lid(a, b), z - 0.08)), (a, b) => (lid(a, b) < 0 ? HOLLOW : WALL), 0.78, 0.1, { stand: false, v: (a, b) => (lid(a, b) < 0 ? (frac((b + 0.5) * 3.2) < 0.2 ? 2.4 : 0.6 - b * 1.6) : 1) }),
    at3(X, Y, (a, b, z) => mx(ab(a) - 0.5, ab(b + 0.62 + z * 0.25) - 0.05, z - 0.92, -z), (a, _b, z) => (ab(ab(a) - 0.32) < 0.07 || ab(z - 0.74) < 0.05 ? IRON : WOOD), 1.2, 1.2, { v: (a) => (frac(a * 5 + 0.05) < 0.12 ? -1.4 : 0.8), d: X + Y - 0.8 })];
}

// --- what moves ---
function chestOf(X: number, Y: number, open: boolean): T[] {
  // (pale stone bound in iron, grey silk run over one corner of it)
  const k = 1, f = (a: number, b: number, z: number): number => mn(mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9), open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.7 + ab(b) * 0.5));
  const m = (a: number, b: number, z: number): number => (open && ab(a) < 0.36 && ab(b) < 0.22 && z < 0.4 ? HOLLOW : ab(ab(a) - 0.3) < 0.055 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? IRON : a + b * 0.4 + z * 0.5 > 0.42 && !open ? SILK : WOOD);
  return [{ f: (x, y, z) => f((x - X) / k, (y - Y) / k, z / k) * k, m: (x, y, z) => m((x - X) / k, (y - Y) / k, z / k), v: () => 0.8, stand: true, d: X + Y, box: [X - 0.65, Y - 0.9, 0, X + 0.65, Y + 0.55, 1.2] }];
}
function urnOf(X: number, Y: number, keg: boolean, broken: boolean): T[] {
  const s = Math.round(X * 31 + Y * 17), bx = [X - 0.45, Y - 0.45, 0, X + 0.45, Y + 0.45, 0.95];
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 7; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.7, b = y - Y - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.05 - 0.09 * h2(i, s, 3), ab(b * Math.cos(t) - a * Math.sin(t)) - 0.05, z - 0.05 - 0.07 * h2(i, s, 4) - a * 0.4)); } return q * 0.9; }, m: keg ? WOOD : WALL, stand: false, d: X + Y, box: bx }];
  if (keg) return [{ f: (x, y, z) => mx(oct(x - X, y - Y, 0.25 + 0.07 * (1 - ((z - 0.38) / 0.38) ** 2)), z - 0.76, -z, -mx(oct(x - X, y - Y, 0.2), 0.7 - z)) * 0.85, m: (_x, _y, z) => (ab(ab(z - 0.38) - 0.22) < 0.045 ? IRON : WOOD), v: () => 0.6, stand: true, d: X + Y, box: bx }];
  return [{ f: (x, y, z0) => { const z = z0 / 0.92, r = z < 0.42 ? 0.14 + 0.32 * z : z < 0.62 ? 0.275 - (z - 0.42) * 0.65 : 0.13 + (z > 0.7 ? 0.05 : 0); return mx(oct(x - X, y - Y, r * 0.86), z - 0.78, -z) * 0.75; }, m: (_x, _y, z) => (ab(z / 0.92 - 0.45) < 0.035 || z / 0.92 > 0.7 ? IRON : WALL), v: () => 1.2, stand: true, d: X + Y, box: bx }];
}
/** SPIKES of iron out of a dark plate with nine holes: step 0 down, 1 and 2 about to come, up to the last. */
function spikes(h: { x: number; y: number; w: number; h: number }, k: number): T[] {
  const L: T[] = [], n3 = (a: number): number => a - mx(-1, mn(1, Math.round(a * 3))) / 3, up = k === 0 ? 0 : k < 3 ? 0.05 + 0.06 * k : (0.78 * (k - 2)) / 4;
  for (let j = h.y; j < h.y + h.h; j++) for (let i = h.x; i < h.x + h.w; i++) {
    const X = i + 0.5, Y = j + 0.5, hole0 = (a: number, b: number): boolean => hy(n3(a), n3(b)) < 0.1;
    L.push(at3(X, Y, (a, b, z) => mx(ab(a) - 0.49, ab(b) - 0.49, z - 0.03, -z), IRON, 0.5, 0.04, { stand: k > 2, v: (a, b) => (hole0(a, b) ? -3 : ab(ab(a) - 0.45) < 0.025 || ab(ab(b) - 0.45) < 0.025 ? 1.3 : -0.4) }));
    if (up) L.push(at3(X, Y, (a, b, z) => mx(hy(n3(a), n3(b)) - 0.07 * mn(1, ((up - z) / 0.78) * 2.6 + 0.1), z - up, -z), IRON, 0.5, up, { stand: k > 2, v: (a, b) => (n3(a) - n3(b) < 0 ? 3.4 : 0.4) }));
  }
  return L;
}
/** A WAYPOINT'S DAIS: a round of dark stone; the friend's own light in it is drawn live. */
function dais(X: number, Y: number): T {
  return at3(X, Y, (a, b, z) => mn(mx(hy(a, b) - 0.72, z - 0.08), mx(hy(a, b) - 0.8, z - 0.035)), IRON, 0.82, 0.1, { stand: false, v: (a, b) => (ab(hy(a, b) - 0.66) < 0.03 ? 1.4 : 0.3) });
}

export type Laid = { movers: Mover[]; more: Record<string, unknown> };
/** The floor, whole: stood and sealed (solid/world.ts); what moves in it, and what Godot must know besides. */
export function layQuiet(L0: Layout, things: Named[]): Laid {
  const L = { ...L0, height: L0.height ?? [], stair: L0.stair ?? [], tiles: L0.tiles.slice() } as Layout;
  LW = L.w; LH = L.h; rooms = L.rooms as Room[]; windows = []; keep = [];
  A.roof(6.2, -5.2, 5.4);
  A.colours(STUFFS, NONE, back);
  const boss = rooms.find((r) => r.kind === 'boss')!;
  TOP = { x: boss.x + boss.w / 2, y: boss.y + boss.h / 2 };
  roomAt = new Int16Array(LW * LH).fill(-1);
  rooms.forEach((r, n) => { for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) if (L0.tiles[j * LW + i] === 1) roomAt[j * LW + i] = n; });
  // (how far up a tile is: its nearest room's step)
  stepAt = new Uint8Array(LW * LH);
  for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) { let b = 1e9; for (const r of rooms) { const d = hy(mx(0, r.x - i - 0.5, i + 0.5 - r.x - r.w), mx(0, r.y - j - 0.5, j + 0.5 - r.y - r.h)); if (d < b) (b = d), (stepAt[j * LW + i] = STEP[r.id] ?? 9); } }
  // ONLY ONE TILE OF WALL IS KEPT ROUND THE FLOOR (today's map is solid between the rooms): past it is the white. Higher up whole stretches are gone.
  const f0 = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < LW && j < LH && L0.tiles[j * LW + i] === 1;
  const cot = things.filter((t) => t[0] === 'a cocoon on the wall' && t[1] === 27), cy = cot.length ? cot.reduce((s, t) => s + t[2], 0) / cot.length : 0;
  for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) {
    if (L.tiles[j * LW + i] === 1) continue;
    let near = false;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) near ||= f0(i + a, j + b);
    const k = stepAt[j * LW + i], nearSide = f0(i - 1, j) || f0(i, j - 1) || f0(i - 1, j - 1);
    // (a stretch gone: along it, five tiles at a time)
    const gone = k >= 9 || (k >= 5 && h2(Math.floor((i + j * 2) / 5), Math.floor((i - j) / 5), 71) < (k - 4) * (nearSide ? 0.2 : 0.1));
    L.tiles[j * LW + i] = near && !(hy(i + 0.5 - TOP.x, j + 0.5 - TOP.y) < 13) && !gone && !(cot.length && i < 27 && i > 22 && ab(j + 0.5 - cy) < 2.3) ? 2 : 0;
  }
  const HW = { x0: 14, y0: 32 }, handsAt = (i: number, j: number): boolean => j === HW.y0 - 1 && i >= HW.x0 - 1 && i <= HW.x0 + 6;
  for (let i = HW.x0 - 1; i <= HW.x0 + 6; i++) L.tiles[(HW.y0 - 1) * LW + i] = 2;
  A.begin(L, SKIN, 2, (i, j) => NEAR[stepOf(i, j)], (k, i, j) => {
    const s = stepOf(i, j), front = f0(i + 1, j) || f0(i, j + 1) || f0(i + 1, j + 1), behind = f0(i - 1, j) || f0(i, j - 1) || f0(i - 1, j - 1);
    if (handsAt(i, j)) return [2.4, true];
    if (behind || !front) return [NEAR[s], !behind];
    const h = mn(FAR[s], mx(NEAR[s], (k - 1) * 0.95));
    return [h, h > 1.4];
  });
  // (what of the walls is taken: doors, hangings, cocoons; what of today's lay in a wall that is gone is left out)
  const stands = (face: 'x' | 'y', p: number, c: number): boolean => { const i = face === 'y' ? Math.floor(c) : p - 1, j = face === 'y' ? p - 1 : Math.floor(c); return A.kindAt(i, j) === 2 && A.wallHeight(i, j) > 2.1; };
  const isHung = /banner|tapestry|door of|cocoon on/;
  keep.push({ face: 'y', p: HW.y0, c: HW.x0 + 3, r: 3.2 });
  const put = things.filter((t) => { if (!isHung.test(t[0])) return true; const face = t[4] === 1 ? 'x' : 'y', p = Math.round(face === 'y' ? t[2] : t[1]), c = face === 'y' ? t[1] : t[2]; if (!stands(face, p, c) || keep.some((q) => q.face === face && q.p === p && ab(q.c - c) < q.r + 0.5)) return false; keep.push({ face, p, c, r: /door/.test(t[0]) ? 0.52 : /tapestry/.test(t[0]) ? 0.5 : /cocoon/.test(t[0]) ? 0.75 : 0.38 }); return true; });
  A.faces(bays);
  for (const t of put) if (t[0] !== "the tower's stair" && !/lectern|trapdoor/.test(t[0])) thing(t);
  // (threads from loom to loom, as she has gone from one to the other)
  const LM = things.filter((t) => t[0] === "a copyist's desk");
  LM.forEach((t, i) => LM.slice(i + 1).forEach((q, n) => { const d = hy(t[1] - q[1], t[2] - q[2]); if (d < 4.4 && h2(i, n, 73) < 0.75) for (const o of [-0.4, 0.35]) thread([t[1] + o, t[2], 1.1], [q[1] + o * 0.6, q[2], 1.05], 0.013, 0.2 + 0.3 * h2(i, n + (o > 0 ? 9 : 0), 74)); }));
  if (cot.length) cottage(25.35, cy);
  top();
  stairUp(34, 10);
  stand(TOP.x, TOP.y);
  // THE BOARDS BROKEN THROUGH: a hole, its edge in splinters, the white under it
  const H = things.find((t) => t[0] === 'the boards broken through');
  if (H) { hole = { x: H[1], y: H[2] }; A.add({ ...at3(hole.x, hole.y, (a, b, z) => mx(ab(a) - 0.6 + 0.25 * h2(Math.floor((b + 9) * 6), 1, 72), ab(b) - 0.5, z - 0.02), HOLLOW, 0.66, 0.03, { v: (a, b) => (a < -0.3 || b < -0.36 ? 2.6 : 0) }), stand: false }); A.add(at3(hole.x, hole.y, (a, b, z) => mn(...[0, 1, 2, 3].map((i) => capsule(a, b, z, [-0.5 + i * 0.34, 0.55 - (i & 1) * 0.12, 0], [-0.42 + i * 0.3, 0.3, 0.3 + 0.25 * h2(i, 3)], 0.06, 0.02))), WOOD, 0.7, 0.65)); }
  const movers: Mover[] = [];
  const W0 = L as any;
  A.add(dais(W0.waypoint.x, W0.waypoint.y));
  for (const p of L.props) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [chestOf(p.x, p.y, false), chestOf(p.x, p.y, true)] : [urnOf(p.x, p.y, p.kind === 'barrel', false), urnOf(p.x, p.y, p.kind === 'barrel', true)] });
  (W0.hazards as any[]).forEach((h, i) => movers.push({ kind: 'trap', i, x: h.x + h.w / 2, y: h.y + h.h / 2, steps: Array.from({ length: 7 }, (_, k) => spikes(h, k)) }));
  movers.push({ kind: 'hands', i: 0, x: HW.x0 + 3, y: HW.y0 + 0.5, steps: [0, 1, 2].map((k) => hands(HW.x0, HW.y0, k)) });
  movers.push({ kind: 'lid', i: 0, x: 90.5, y: 56.5, steps: [trapdoor(90.5, 56.5, false), trapdoor(90.5, 56.5, true)] });
  const on = L.ways.onward;
  if (on) movers.push({ kind: 'onward', i: 0, x: on.x, y: on.y, steps: [null, [dais(on.x, on.y)]] });
  A.seal();
  // (FOR THE CROWDS: silk, cocoons and torn looms out of which small ones can come: [x, y, which])
  const nests = things.filter((t) => /desk|press|silk|cocoon/.test(t[0])).map((t) => [t[1], t[2], /desk/.test(t[0]) ? 'loom' : /silk/.test(t[0]) ? 'silk' : 'cocoon']);
  const r3 = (v: number): number => Math.round(v * 100) / 100;
  return { movers, more: { windows: windows.map((w) => [w.face, w.p, r3(w.c), r3(w.r), w.z0, r3(w.z1)]), nests, top: [TOP.x, TOP.y, R1], rooms: rooms.map((r) => [r.id, r.x, r.y, r.w, r.h]), hands: [HW.x0 + 3, HW.y0 + 1], rows: { mist: A.rowOf(MIST), roof: A.rowOf(ROOF), cyan: A.rowOf(CYAN) } } };
}
