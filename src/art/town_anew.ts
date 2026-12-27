// THE TOWN ANEW: the walled court in the old prison where the caravan took shelter, made solid (solid/world.ts knows how; this file knows only the town):
// its stuffs, its lights, the bays and cells opened BEHIND its two far walls (the map's own floor is not touched), and the caravan that lives there.
// What stands on the floor by name, each on the square it has today: town_things.ts. THE PRISON'S STONE (king_tomb.ts), but lived in.
//   FOUR LIGHTS, one to each of its people, dark blue between: the forge and the hot iron on the anvil (his shadow stands on the wall behind him); a lamp in
//   the mystic's tent, that shines through its cloth (`S.through`); the wordsmith's ring, cyan, in the joints of the floor (`vein`); the moon by one high
//   window (`moon` below: it falls outside too, on the snow), the stranger's boots in its edge.
import * as A from './solid/world';
import type { Layout, Opening, RGB, Skin, Stuff } from './solid/world';
import { box, h2, noise, oct } from './solid/shapes';
import { leanDark, leanFloor } from './lean';
import { WARM, yardAt } from './town_grounds';
import { closeWalls } from './solid/corners';
import type { Tiles } from './solid/corners';
import type { F3 } from './solid/shapes';
import { gate } from './solid/openings';
import { CANVAS, EMBER, FIRES, FLAG, HIDDEN, IRON, KERB as UP, LEAF, PURPLE, SLEEPERS, SNOW, STONE, TEAL, WOOD, bedroll, cage, caravan, fallen, flame, gateBar, gateLeaves, hatch, horse, hotIron, portalOn, setSmith, take, thing, washing } from './town_things';
import type { Rest, Step } from './town_things';
import { GAP, icicles, tales, wound } from './town_made';
import { faceSkin, headAt, headSkin, layWalls, lineOf, onHead, sideOf, stoneAt, tell } from './town_walls';
import type { Stone, Tale } from './town_walls';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
export const MIST = SNOW;
export const STUFFS: Stuff[] = [];
STUFFS[FLAG] = { warm: true, glow: true, tones: [[18, 18, 44], [26, 29, 64], [36, 43, 88], [50, 62, 112], [70, 88, 140], [102, 124, 170], [146, 168, 200], [194, 212, 226], [236, 244, 242]] };
STUFFS[STONE] = { warm: true, glow: true, tones: [[22, 18, 46], [34, 29, 68], [49, 44, 94], [68, 65, 120], [94, 96, 150], [130, 136, 182], [174, 180, 208], [216, 218, 226], [248, 245, 236]] };
STUFFS[WOOD] = { warm: true, tones: [[22, 14, 36], [38, 23, 48], [58, 35, 56], [82, 52, 62], [112, 75, 70], [146, 104, 84], [182, 142, 108], [214, 184, 146], [240, 224, 194]] };
STUFFS[IRON] = { warm: true, tones: [[14, 14, 34], [22, 24, 50], [33, 37, 68], [48, 55, 90], [70, 80, 116], [104, 116, 150], [148, 162, 188], [198, 210, 222], [242, 248, 248]] };
STUFFS[CANVAS] = { warm: true, tones: [[36, 30, 64], [54, 48, 88], [78, 72, 114], [106, 102, 140], [138, 134, 164], [172, 168, 184], [204, 200, 202], [230, 226, 216], [250, 246, 234]] };
STUFFS[TEAL] = { warm: true, tones: [[12, 22, 48], [16, 36, 64], [22, 54, 82], [30, 76, 100], [42, 102, 120], [62, 136, 148], [70, 196, 208], [140, 238, 238], [226, 255, 250]] };
STUFFS[PURPLE] = { warm: true, tones: [[24, 12, 44], [38, 19, 66], [55, 28, 88], [76, 40, 112], [102, 58, 138], [136, 84, 166], [176, 126, 196], [214, 178, 222], [244, 226, 246]] };
STUFFS[SNOW] = { tones: [[20, 21, 52], [26, 29, 66], [34, 40, 84], [46, 56, 106], [64, 80, 134], [94, 116, 168], [136, 162, 202], [188, 210, 230], [238, 248, 252]] };
STUFFS[EMBER] = { tones: [[52, 16, 36], [92, 28, 38], [142, 44, 38], [194, 70, 38], [232, 108, 44], [250, 154, 60], [255, 198, 96], [255, 230, 150], [255, 250, 222]] };
STUFFS[LEAF] = { tones: [[14, 24, 44], [18, 38, 54], [26, 56, 60], [38, 76, 62], [58, 100, 66], [90, 130, 76], [130, 160, 100], [178, 196, 140], [222, 230, 192]] };
export const TORCH: RGB[] = [[40, 18, 40], [68, 28, 44], [102, 42, 44], [140, 62, 46], [178, 90, 52], [212, 124, 64], [236, 164, 88], [250, 204, 128], [255, 238, 184]];
export const CYAN: RGB[] = [[10, 24, 56], [12, 42, 80], [14, 64, 104], [18, 92, 130], [24, 126, 158], [40, 168, 190], [90, 212, 222], [168, 242, 240], [234, 255, 252]];

/** The morning, after the ride up from floor 5: the dark lifts and warms, what was moonlight is a low sun on the snow. */
export function day(c: RGB, i: number, m: number): RGB {
  if (m === EMBER || m === TEAL && i > 5) return c;
  const g = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2, sun = mn(1, mx(0, (i - 4) / 2)), k = m === STONE || m === FLAG || m === SNOW ? 1 : 0.55;
  // (snow: blue in the shade, hardly gold in the sun)
  if (m === SNOW) return ([[74, 86, 128], [88, 102, 146], [106, 122, 166], [128, 146, 188], [152, 172, 208], [182, 198, 222], [216, 218, 224], [244, 234, 220], [255, 250, 238]] as RGB[])[i];
  const shade: RGB = [c[0] * 0.92 + 48, c[1] * 0.94 + 44, c[2] * 0.74 + 46];
  const gold: RGB = [g * 1.06 * k + c[0] * 1.02 * (1 - k) + 24, g * 0.97 * k + c[1] * 0.96 * (1 - k) + 14, g * 0.78 * k + c[2] * 0.8 * (1 - k)];
  return [0, 1, 2].map((q) => mn(255, shade[q] * (1 - sun) + gold[q] * sun)) as RGB;
}

// --- the hall ---
/** Its floor, x0 y0 to x1 y1 (the map's own). */
export const HALL = { x0: 6, y0: 6, x1: 22, y1: 20 }, TALL = 3.2, LOW = 0.3, KERB = 0.14;
/** What is open behind the far walls, tiles i0 to i1, j0 to j1 (past them): two bays for wagons, a stall, three cells. */
const BAYS = [
  { i0: 3, i1: 6, j0: 9, j1: 12, cell: false }, // THE ALCOVE OF THE TRIAL STONE (the long wagon stood in it till 27 Dec 2026)
  { i0: 4, i1: 6, j0: 13, j1: 15, cell: true }, // a cell where they sleep, the washing before it
  { i0: 3, i1: 6, j0: 16, j1: 20, cell: false }, // the horse, the pot over its fire
  { i0: 10, i1: 12, j0: 4, j1: 6, cell: true }, // a cell, who sleeps there
  { i0: 16, i1: 18, j0: 3, j1: 6, cell: false }, // the smith's own wagon, its tail to him
];
const bay = (i: number, j: number): boolean => BAYS.some((b) => i >= b.i0 && i < b.i1 && j >= b.j0 && j < b.j1);
/** The gate's way out: no wall may close it. */
const outWay = (i: number, j: number): boolean => i >= 13 && i < 15 && j < 5;
/** The walls round the bays, whole (solid/corners.ts). */
export function hallWalls(L: Tiles): void {
  const as = L.tiles.slice();
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) if (bay(i, j)) L.tiles[j * L.w + i] = 1;
  closeWalls(L, 3, outWay);
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) if (bay(i, j) && as[j * L.w + i] !== 1) L.tiles[j * L.w + i] = 2;
}
/** How high a wall stands: what is behind the hall's far sides whole, with a pier where it comes down to the near ones. */
const highAt = (i: number, j: number): number => (i <= 2 || j <= 2 || (i < HALL.x1 && j < HALL.y1) || (i === HALL.x1 && j < 6) || (j === HALL.y1 && i < 3) ? TALL : LOW);
/** The ring: its middle, its two circles cut in the floor. */
const RING = { x: 9.5, y: 14.5, r0: 1.92, r1: 2.62 };
/** THE TRIAL STONE'S ALCOVE: where the stone stands in it (a picture of its own: godot/scripts/daily/day_stone.gd, town.gd IN_THE_ALCOVE), on two worn steps. */
export const ALCOVE = { j0: 9, x: 4.75, y: 9.55 };
/** Its rift lights the alcove, both walls, the floor, and one pool out of its mouth: flat steps, strongest beside it; what stands in the way throws its shade.
 *  It lies in the second light's rows, as the ring's does; godot puts it out by itself once the day's try is over (town_anew.gd `stone`). */
function riftLight(x: number, y: number, z: number, nx: number, ny: number, nz: number, free: (X: number, Y: number, Z: number) => boolean): number {
  if (x > 9.6 || y < 8.95 || y > 14 || z > 3.3) return 0;
  const X = ALCOVE.x, Y = ALCOVE.y + 0.34, flat = nz > 0.6 && z < 1, Z = flat ? 1.7 : mn(2.0, mx(0.9, z)), ax = X - x, ay = Y - y, az = Z - z, q = Math.hypot(ax, ay, az) + 1e-6;
  if (q > 6) return 0;
  const n = 1 + (noise(x * 1.1, y * 1.1 + z, 63) - 0.5) * 0.12;
  // (on the floor it is told by how far off alone: rings round the stone's foot, and past the sill the pool)
  const e = flat ? (3.4 / (1 + (ax * ax + ay * ay) / 1.9)) * n : ((2.9 * (0.34 + 0.66 * mx(0, (ax * nx + ay * ny + az * nz) / q))) / (1 + (q * q) / 2.6)) * n;
  const k = flat ? (e > 2.2 ? 2.1 : e > 0.98 ? 1.35 : e > 0.56 ? 0.85 : e > 0.36 ? 0.45 : 0) : e > 1.75 ? 2.1 : e > 1.1 ? 1.3 : e > 0.62 ? 0.74 : e > 0.36 ? 0.4 : 0;
  return k && free(X, Y, Z) ? k : 0;
}
const WINDOW = { p: 6, c: 8.6, r: 0.9, z0: 1.06, z1: 2.55 };

/** A sign of light in a box of 1 by 1, no letter of any script: a lozenge, an eye, a stair, two peaks, a bow. */
export function sign(n: number, u: number, v: number, w = 0.09): boolean {
  if (ab(u) > 0.8 || ab(v) > 1.1) return false;
  const k = ((n % 5) + 5) % 5;
  if (k === 0) return ab(ab(u) * 1.5 + ab(v) - 0.95) < w * 1.7 || mx(ab(u), ab(v)) < w;
  if (k === 1) return ab(Math.hypot(u, v) - 0.62) < w || Math.hypot(u, v) < w * 1.3;
  if (k === 2) return ab(v - (Math.floor(u / 0.4) * 0.6 + 0.3)) < w || (ab(ab(u) - 0.4) < w * 0.8 && v * u > 0 && ab(v) < 0.95) || (ab(u) < w * 0.8 && ab(v) < 0.35);
  if (k === 3) return [0.55, -0.35].some((c) => ab(v - c + ab(u) * 1.1) < w * 1.4 && ab(u) < 0.6);
  return ab(Math.hypot(u, v * 0.8 + 0.5) - 0.72) < w && v > -0.6 || (ab(v + 0.62) < w && ab(u) < 0.6);
}
const tone = (s: number): number => (s < 0.0625 ? -0.6 : s > 0.9375 ? 0.6 : (s - 0.5) * 0.3);
/** THE PAVING: rows a tile deep, one in three of them two rows of half; stones of a tile and of half a tile, every joint a T. */
export function paving(x: number, y: number): [number, number] {
  const j = Math.floor(y), two = h2(j, 7, 3) < 0.36, half = two && y - j >= 0.5 ? 1 : 0, y0 = j + half * 0.5, h = two ? 0.5 : 1, o = h2(j, half, 5) < 0.5 ? 0.25 : 0.75;
  const c = Math.floor(x + o), cut = h2(c, j * 2 + half, 6) < 0.42 ? 0.5 : 0, fx0 = x + o - c, part = cut && fx0 >= 0.5 ? 1 : 0, w = cut ? 0.5 : 1, fx = fx0 - part * 0.5, fy = y - y0;
  const s = h2(c * 2 + part, j * 2 + half, 8), ed = mn(fx, fy, w - fx, h - fy), chip = 0.022 + 0.05 * mx(0, noise(x * 5, y * 5, 7) - 0.66);
  if (ed < chip) return [tone(s) - 1.0, 1];
  return [tone(s) + (noise(x * 0.4, y * 0.4, 2) - 0.5) * 0.5 + (fy > h - chip - 0.03 || fx < chip + 0.03 ? 0.3 : 0) + (fy < chip + 0.03 || w - fx < chip + 0.03 ? 0.35 : 0), 0];
}
/** Straw: short stalks, some along, some across. */
export const straw = (x: number, y: number): number => (h2(Math.floor(x * 2), Math.floor(y * 2), 32) < 0.5 ? h2(Math.floor(x * 5.5), Math.floor(y * 22), 31) : h2(Math.floor(x * 22), Math.floor(y * 5.5), 33));
/** The joints of the row at y: where it ends above, and the upright one nearest to a place. */
export function jointsAt(y: number): { top: number; at: (near: number) => number } {
  const j = Math.floor(y), two = h2(j, 7, 3) < 0.36, half = two && y - j >= 0.5 ? 1 : 0, o = h2(j, half, 5) < 0.5 ? 0.25 : 0.75;
  return { top: j + half * 0.5, at: (near) => { let q = 9, x = near; for (let c = Math.floor(near) - 1; c < near + 3; c++) for (const p of h2(c, j * 2 + half, 6) < 0.42 ? [0, 0.5] : [0]) if (ab(c - o + p - near) < q) (q = ab(c - o + p - near)), (x = c - o + p); return x; } };
}
function floorSkin(px: number, py: number): void {
  const [v, joint] = paving(px, py), dx = px - RING.x, dy = py - RING.y, q = Math.hypot(dx, dy);
  S.m = FLAG; S.v = v;
  if (q < 2.8) {
    // (the light lies in the two circles and in the joints between them)
    const e = mn(ab(q - RING.r0), ab(q - RING.r1));
    if (e < 0.045) { S.m = STONE; S.row = 4; S.glow = e < 0.022 ? 8 : 7; return; }
    if (e < 0.085) S.v -= 0.9;
    if (joint && q < RING.r1) { S.m = STONE; S.row = 4; S.glow = q > 1.35 ? 6 : q > 0.75 ? 5 : 4; return; }
    // (a sign to each twelfth of the band between the circles)
    if (q > RING.r0 && q < RING.r1) {
      const a = (Math.atan2(dy, dx) / 6.2832) * 14 + 14, n = Math.floor(a), u = ((a - n - 0.5) * 6.2832 * 2.27) / 14;
      if (sign(n * 3, u / 0.16, (q - 2.27) / 0.17, 0.2)) { S.m = STONE; S.row = 4; S.glow = 7; }
    }
  }
  // (trodden straw before the stall and the wagon, thin)
  const st = Math.hypot((px - 6.1) / 0.9, (py - 17.2) / 1.6);
  if (st < 1 && straw(px, py) > 0.8 + st * 0.18) (S.m = WOOD), (S.v = 1.2);
  // (snow blown in under the gate and through the window, melting)
  const sn = Math.hypot((px - 14.5) / 1.7, (py - 6) / 0.42) + (noise(px * 3, py * 5, 41) - 0.5) * 0.7;
  if (sn < 0.8) (S.m = SNOW), (S.v = 1.7);
  S.v += leanFloor(px - 6, py - 7.5); // (the stranger's feet, at the wall's: lean.ts)
}
/** DRESSED STONE: courses eleven dots high, blocks of half a tile to a tile. */
export function course(u: number, z: number, left: boolean): number {
  const deep = z < 0, ch = deep ? 0.34 : 0.27, c = Math.floor(z / ch), len = (deep ? 0.75 : 0.56) + 0.32 * h2(c, 3, 11), q = u / len + h2(c, 5, 12), b = Math.floor(q);
  const fu = (q - b) * len, fv = z - c * ch, j = 0.02 + 0.04 * mx(0, noise(u * 3, z * 3, 14) - 0.66) * 3, v = tone(h2(b, c, 13));
  return v + (mn(fu, len - fu, fv, ch - fv) < j ? -1.0 : ch - fv < j + 0.03 ? 0.55 : fv < j + 0.02 ? -0.3 : (left ? fu : len - fu) < j + 0.03 ? 0.35 : 0);
}
export function stoneSkin(px: number, py: number, pz: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  const wall = what === 2;
  if (wall && headSkin(px, py, pz, nx, ny, nz, (nx * 0.62 - ny * 1.15 + nz) / 1.645, STONE, SNOW)) return;
  if (nz > 0.6) {
    // (the bays' own floor: worn boards of stone, straw)
    S.v = wall ? paving(px, py)[0] : 0.2;
    if (wall && pz < 1 && !(px < 6 && py > 9 && py < 12) && straw(px, py) > 0.86) (S.m = WOOD), (S.v = 0.9);
    return;
  }
  if (Number.isNaN(u)) { S.v = (noise(px * 3 + pz * 2, py * 3 - pz * 2, 19) - 0.5) * 0.5; return; }
  const side = wall ? sideOf(px, py, nx, ny) : null;
  if (!side) { S.v = course(what === 3 ? px + py : u, pz, ny > 0.5); return; }
  if (nx > 0.8) S.gloss = -1.6; // (the moon's own side of a wall: no brighter than the snow)
  S.v = faceSkin(side[1], pz, side[0], side[2], ny > 0.5, FLAG, SNOW, LEAF);
  if (px < 6.1 && py < 9) S.v += leanDark(py - 7.5, pz);
  // (outside, snow that has caught on a course here and there)
  if (pz < 0) { const k = noise(px * 1.3 + py * 1.3, pz * 2, 23); if (k > 0.8) (S.m = SNOW), (S.v = 0.5); }
}
/** The dressed stones round the window's two lancets, long and short by turns. */
function frame(u: number, z: number): number {
  const q = ab(u - WINDOW.c) - 0.47, over = mx(0, z - WINDOW.z1 + 0.5), a = ab(q) - 0.36 + over * 0.7, n = over > 0 ? 20 + Math.floor(over / 0.17) : Math.floor(z / 0.24), w = over > 0 ? 0.13 : n & 1 ? 0.09 : 0.17, f = over > 0 ? (over / 0.17) % 1 : (z / 0.24) % 1;
  if (z < WINDOW.z0 - 0.02 || z > WINDOW.z1 + 0.16 || a < -0.02 || a > w) return 9;
  return f < 0.09 || a > w - 0.018 ? -1.1 : 0.35 + (h2(n, q > 0 ? 1 : u > WINDOW.c ? 2 : 3, 463) - 0.5) * 0.7 + (a < 0.03 ? 0.5 : 0);
}
/** WHAT HAS COME OVER THE WALLS: soot, moss where the warm air goes up, frost from the window and from outside; two places mended. */
const at0 = lineOf(2, 6), ax0 = lineOf(1, 6);
let out: Stone | null = null;
const TALE: Tale = {
  mends: [{ line: at0, u: 7.0, z: 0.75, ru: 0.75, rz: 0.55 }, { line: at0, u: 19.1, z: 2.1, ru: 0.7, rz: 0.42 }, { line: lineOf(1, 23), u: 6.6, z: 1.4, ru: 0.9, rz: 0.6 }],
  soot: (l, u, z) => (l === at0 && u > 18 ? 1.7 * mx(0, 1 - ab(u - 20.5) / (0.55 + 0.34 * z)) * mn(1, z / 1.4) : 0),
  moss: (l, u, z) => (l === at0 && u > 18 ? 0.62 * mx(0, 1 - ab(z - 2.55) / 0.5) * mx(0, 1 - ab(u - 19.3) / 0.6) : 0),
  rime: (l, u, z) => (l === at0 && u < 10 ? 0.95 - Math.hypot(mx(0, ab(u - 8.6) - 0.9), mx(0, 1.05 - z, z - 2.55)) * 1.5 : l === ax0 && u < 7 ? 0.7 - (u - 6) * 0.6 - ab(z - 2.6) * 0.5 : 0),
  wound: (l, u, z) => (l !== at0 ? 9 : u > 20.6 && u < 22 ? wound(u, z, (out ??= stoneAt(GAP[0], GAP[1], at0, { lo: -99, hi: 23 }))) : u > 7.5 && u < 9.7 ? frame(u, z) : 9),
};
export const SKIN: Skin = {
  water: SNOW, mist: MIST, head: headAt, worked: [STONE, FLAG], crisp: true, fineRim: true, oneGlow: true, rings: [[2.7, 3.4], [1.9, 2.5], [1.1, 1.6], [0.45, 0.62], [0.2, 0.28]], floor: (x, y) => floorSkin(x, y), stone: stoneSkin, shine: riftLight, kerb: true, footLies: true,
  other: (m, x, y, z, nz) => {
    if (m === WOOD) S.v = (noise((x - y) * 13 + noise(z * 2, x, 27) * 2, z * 2.4 + (x + y) * 2, 23) - 0.5) * 1.1;
    else if (m === IRON) (S.gloss = 0.4), (S.v = -0.3);
    else if (m === LEAF) S.v = nz > 0.5 ? 0.8 : (h2(Math.floor(x * 22), Math.floor(y * 22 + z * 22), 5) - 0.4) * 1.6;
    else if (m === SNOW) S.v = 0.5;
  },
  // (its walls stand in the yard's snow: town_grounds.ts knows how high it lies)
  foot: (_k, x, y, z) => (z < yardAt(x, y) ? -1 : 9),
  air: (_x, y) => y > 6,
  ripple: () => 0,
};
/** How a window of two lancets lets the light through, bars and all. */
const lancets: (u: number, z: number) => boolean = (u, z) => {
  const q = ab(u - WINDOW.c), a = q - 0.47, top = z > WINDOW.z1 - 0.5 ? (z - WINDOW.z1 + 0.5) * 0.7 : 0;
  return ab(a) < 0.34 - top && ab(a) > 0.022 && ab(((z - WINDOW.z0) % 0.42) - 0.21) > 0.02;
};
/** THE MOON: outside everywhere; within by the one window. */
function moon(): Opening {
  const g = gate('y', WINDOW.p, WINDOW.c - WINDOW.r, WINDOW.c + WINDOW.r, WINDOW.z0, WINDOW.z1, lancets);
  const out = (x: number, y: number, z: number): boolean => (y < 4.98 && !(z < 2.95 && bay(Math.floor(x), Math.floor(y)))) || x > HALL.x1 + 0.02 || y > HALL.y1 + 0.02 || z > 2.95 || onHead(x, y, z) || ((x > HALL.x1 - 0.02 || y > HALL.y1 - 0.02) && z < 0);
  return { x0: 0, y0: 0, x1: A.W, y1: A.H, f: () => true, hull: () => false, to: (x, y, z) => (out(x, y, z) ? 30 : g.f(x + A.AX * z, y + A.AY * z) ? g.to!(x, y, z) : -1) };
}

/** A timber hewn with an axe: `w` across it, `u` along it. */
const hewn = (w: number, u: number, s: number): number => { const n = noise(w * 26 + s, u * 1.7, 464), k = Math.floor(u / 0.31 + h2(s, 1, 465)); return (h2(k, s, 466) - 0.5) * 0.7 + (n > 0.68 ? -0.8 : n < 0.26 ? 0.5 : 0) + (Math.hypot(w - 0.04 * (h2(s, 2, 465) - 0.5), ((u + s * 0.37) % 1.1) - 0.5) < 0.026 ? -1.6 : 0); };
/** Timber at the mouth of each bay: two posts and a beam, as the hall has today; a cell has its barred door, thrown open. */
function mouths(): void {
  for (const b of BAYS) {
    if (b.j0 === ALCOVE.j0) continue; // (no timber before the stone: nothing cuts its rift)
    const left = b.i1 === 6, face = left ? 'x' : 'y', a = left ? b.j0 : b.i0, e = left ? b.j1 : b.i1, T = A.onFace(face, 6), cell = b.cell;
    const put = (f: F3, m: number, u0: number, w0: number, z0: number, u1: number, w1: number, z1: number, v?: F3): void => { A.add({ f: T(f), m, box: A.faceBox(face, 6, u0, w0, z0, u1, w1, z1), v }); };
    const H = 2.42;
    put((u, w, z) => mx(mn(mx(ab(u - a) - 0.1, ab(w + 0.02) - 0.1), mx(ab(u - e) - 0.1, ab(w + 0.02) - 0.1)), z - H), WOOD, a - 0.12, -0.14, 0, e + 0.12, 0.1, H, (u, w, z) => { const p = ab(u - a) < ab(u - e) ? u - a : u - e, s = b.i0 * 3 + (p === u - a ? 1 : 2); return hewn(p, z, s) + (ab(p) > 0.078 ? 0.8 : 0) + (z < 0.16 ? -0.7 : 0) + (w > 0 ? 0 : -0.3); });
    put((u, w, z) => mn(mx(u - e - 0.3, a - 0.3 - u, ab(w + 0.02) - 0.13, ab(z - H - 0.12) - 0.12), mx(ab(ab(u - (a + e) / 2) - (e - a) / 2 + 0.28 + (z - H) * 0.8) - 0.05, ab(w + 0.02) - 0.05, ab(z - H + 0.2) - 0.24)), WOOD, a - 0.32, -0.16, H - 0.5, e + 0.32, 0.12, H + 0.25, (u, w, z) => { if (z < H) return -0.2; const q = mn(ab(u - a), ab(u - e)); return ab(q) < 0.055 && ab(z - H - 0.12) < 0.1 && w > 0.08 ? (Math.hypot(q, ab(z - H - 0.12) - 0.055) < 0.022 ? ((S.m = IRON), 2.2) : ((S.m = IRON), 0.2)) : hewn(z - H - 0.12, u, b.j0 * 5) + (z > H + 0.2 || z < H + 0.035 ? 0.7 : 0) + (ab(z - H - 0.13 - 0.03 * Math.sin(u * 2.3)) < 0.01 && u > a + 0.4 ? -1.8 : 0); });
    if (!cell) continue;
    // (its door: bars two dots thick, swung out against the wall)
    const s = left ? a : e, d = left ? -1 : 1, W = 0.9, g = (u: number, z: number): number => mn(ab((((u - s) / 0.16 + 40.5) % 1) - 0.5) * 0.16 - 0.022, ab(ab(z - 1.0) - 0.85) - 0.035, ab(ab(u - s - (d * W) / 2) - W / 2) - 0.03);
    put((u, w, z) => mx(g(u, z), ab(w - 0.13) - 0.025, ab(u - s - (d * W) / 2) - W / 2 - 0.02, ab(z - 1.0) - 0.88), IRON, mn(s, s + d * W) - 0.03, 0.08, 0.1, mx(s, s + d * W) + 0.03, 0.18, 1.9);
  }
}
/** (`from`: its steps are the place laid with this and one more, and so on) */
/** (`shadows`: what differs from step to step is the shadow of something that stands) */
export type Mover = { again?: number[]; shadows?: boolean; from?: number; kind: string; i: number; x: number; y: number; steps: (Step[] | null)[]; well?: Parameters<typeof A.withWell>[0] };
export type Laid = { movers: Mover[]; more: Record<string, unknown>; stair: NonNullable<Parameters<typeof A.withWell>[0]> };
/** The town whole: stood, lit and sealed. */
/** (`step`: the smith's shadow, `smithShade`: the wall behind him is laid anew for each) */
export function layTown(layout: Layout, step = 0): Laid {
  setSmith(step);
  A.setLight(-0.62, 1.15, portalOn() ? 6.1 : 5.3, -5.2, 4.7); // (the portal stands higher than anything else in it)
  A.colours(STUFFS, TORCH, day, { second: CYAN, secondMix: [0.6, 0.88] });
  FIRES.length = 0;
  const n = layout.w * layout.h, L = { ...layout, tiles: layout.tiles.slice(), cut: new Array(n).fill(0), height: new Array(n).fill(0), stair: new Array(n).fill(0) } as Layout;
  // (the gate's own three tiles are wall behind its leaves; behind the bays the wall stands back)
  for (let j = 1; j < L.h - 1; j++) for (let i = 1; i < L.w - 1; i++) {
    const c = j * L.w + i;
    if (j === 5 && i >= 13 && i < 16) L.tiles[c] = 2;
    if (bay(i, j)) L.tiles[c] = 2;
  }
  hallWalls(L);
  A.begin(L, SKIN, LOW, undefined, (_k, i, j) => (bay(i, j) ? [KERB, true] : [highAt(i, j), true]));
  layWalls(bay); tell(TALE);
  mouths();
  // THE WINDOW: two lancets, their frame of stone
  A.carve((x, y, z) => mx(ab(ab(x - WINDOW.c) - 0.47) - 0.36 + (z > WINDOW.z1 - 0.5 ? (z - WINDOW.z1 + 0.5) * 0.7 : 0), WINDOW.z0 - z, z - WINDOW.z1, ab(y - 5.5) - 0.8), [WINDOW.c - 0.95, 4.6, 0, WINDOW.c + 0.95, 6.3, 3]);
  A.add({ f: (x, y, z) => mx(mn(ab(ab(x - WINDOW.c) - 0.47) - 0.022, ab(((z - WINDOW.z0) % 0.42) - 0.21) - 0.02), ab(x - WINDOW.c) - 0.83, WINDOW.z0 - z, z - WINDOW.z1 + 0.02, ab(y - 5.8) - 0.02), m: IRON, clear: true, box: [WINDOW.c - 0.9, 5.7, WINDOW.z0, WINDOW.c + 0.9, 5.9, WINDOW.z1] });
  A.add({ f: (x, y, z) => mx(ab(x - WINDOW.c) - 1.0, ab(y - 6.02) - 0.1, ab(z - WINDOW.z0 + 0.06) - 0.05), m: STONE, clear: true, box: [WINDOW.c - 1.02, 5.9, WINDOW.z0 - 0.12, WINDOW.c + 1.02, 6.14, WINDOW.z0] });
  A.add({ f: box3(WINDOW.c, 6.02, WINDOW.z0 + 0.03, 0.8, 0.09, 0.05), m: SNOW, clear: true, box: [WINDOW.c - 0.85, 5.9, WINDOW.z0 - 0.03, WINDOW.c + 0.85, 6.14, WINDOW.z0 + 0.1] });
  A.open(moon());
  // (its shaft in the air, for the eye alone)
  const g = gate('y', WINDOW.p, WINDOW.c - WINDOW.r, WINDOW.c + WINDOW.r, WINDOW.z0, WINDOW.z1);
  A.open({ ...g, f: () => false, hull: g.f, to: undefined });
  for (const p of layout.props) thing(p.kind, p.x, p.y);
  caravan();
  tales();
  // (what hangs from the walls' heads where a fire is under them)
  icicles(2, 6, 19.5, 0.42, 1); icicles(2, 6, 20.95, 0.2, 2, 0.22); icicles(1, 6, 12.7, 0.3, 3, 0.26);
  // (the fire out in the lower ward, at its brazier: town_grounds.ts)
  FIRES.push({ x: WARM.x, y: WARM.y, z: WARM.z, r: 0.17, h: 0.5, d: 0, lies: false });
  // THE RING'S LIGHT, round it, and out of the slab
  const M = 28;
  for (let q = 0; q < M; q++) { const a = (q / M) * 6.2832, b = ((q + 1) / M) * 6.2832; A.vein({ ax: RING.x + Math.cos(a) * 2.3, ay: RING.y + Math.sin(a) * 2.3, bx: RING.x + Math.cos(b) * 2.3, by: RING.y + Math.sin(b) * 2.3, wa: 0.05, wb: 0.05, r: 1.5, k: 0.62, z: 0.05 }); }
  A.vein({ ax: 9.4, ay: 15.5, bx: 9.6, by: 15.5, wa: 0.05, wb: 0.05, r: 1.4, k: 0.8, z: 0.8 });
  // THE WAYPOINT burns in a row of its own too (thing `waypoint`, in caravan)
  // --- what moves (godot/scripts/town_anew.gd tells which step is seen)
  const movers: Mover[] = [], put = (kind: string, i: number, x: number, y: number, steps: (() => void)[]): void => { movers.push({ kind, i, x, y, steps: steps.map((f) => take(f)) }); };
  FIRES.forEach((f, i) => put('fire', i, f.x, f.y, Array.from({ length: 8 }, (_, n) => () => flame(f, n))));
  put('leaves', 0, 14.5, 5.6, Array.from({ length: 12 }, (_, n) => () => gateLeaves((n / 11) * 2.5)));
  put('bar', 0, 14.5, 6, Array.from({ length: 12 }, (_, n) => () => gateBar(n / 11)));
  const POSE: Rest[] = [{}, { ear: 0.6 }, { ear: 1 }, { lean: 0.35 }, { lean: 0.7 }, { lean: 1 }, { head: 0.35 }, { head: 0.7 }, { head: 1 }, { head: 1, ear: 1 }, { tail: 0.5 }, { tail: 1 }, { tail: -0.6 }, { lean: 1, tail: 0.6 }];
  put('horse', 0, 5.42, 17.3, POSE.map((q) => () => horse(5.42, 17.3, UP, q)));
  SLEEPERS.forEach(([x, y, along, m], i) => put('sleeper', i, x, y, [[0, 0], [0.5, 0], [1, 0], [0, 0.25], [0, 0.5], [0, 0.75], [0, 1], [0.5, 1], [1, 1]].map(([b, t]) => () => bedroll(x, y, UP, along, m, true, b, t))));
  put('washing', 0, 6.2, 14, Array.from({ length: 11 }, (_, n) => () => washing(6.2, 12.1, 15.9, 2.32, (n - 5) / 5)));
  put('hatch', 0, 20.5, 18.5, Array.from({ length: 6 }, (_, n) => () => hatch(n / 5)));
  const LIFT = [-1.95, -1.7, -1.45, -1.2, -0.95, -0.72, -0.5, -0.3, -0.14, 0, 0.06, 0.13];
  put('cage', 0, 20.5, 18.5, [...LIFT.map((z) => () => cage(z, 0)), ...[0.33, 0.66, 1].map((o) => () => cage(0, o))]);
  const s = (layout as any).stair, stair = { x0: s.x, y0: s.y, x1: s.x + s.long, y1: s.y + s.wide, down: 'x' as const, deep: 0.2 };
  movers.push({ kind: 'well', i: 0, x: 15.5, y: 18, steps: [null], well: stair });
  movers.push({ kind: 'fallen', i: 0, x: 15.5, y: 18, steps: [null, take(fallen)] });
  put('iron', 0, 19.5, 8.5, [hotIron]);
  movers.push({ kind: 'smithshade', i: 0, x: 19, y: 6, steps: [null, null, null, null], again: [17.9, 5.95, 0, 20.4, 9.2, 3.25], shadows: true });
  // (what moves throws its shadow from here, once: the horse; the cage does not)
  for (const q of take(() => horse(5.42, 17.3, UP))) A.add({ ...q, ghost: true });
  A.seal();
  return { movers, more: { rows: A.rowsNow(), lift: LIFT, hidden: HIDDEN, outWays: [[13, 0, 16, 6]], lowWall: KERB, cuts: [[WINDOW.c - 1, 5.9, 0, WINDOW.c + 1, 6.1, 3], [13, 5.9, 0, 16, 6.1, 3]] }, stair };
}
const box3 = (cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): F3 => (x, y, z) => box(x, y, z, cx, cy, cz, rx, ry, rz);
void oct;
