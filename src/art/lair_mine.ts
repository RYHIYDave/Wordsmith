// FLOOR 5 ANEW, THE MINE THAT BECOMES HIS TEMPLE, made solid (solid/world.ts knows how; the model of a place is king_tomb.ts).
//   THE MINE: raw rock in big broken facets, heavy timber sets, rails that run out over the pit on trestles; its light the miners' lanterns.
//   THE THRESHOLD: a carved front, black and too smooth, and two robed giants of stone that stand in the pit on either side of the way and
//     bow over it; the rails run in under them.
//   THE TEMPLE: black stone polished like water, so that it mirrors; its light comes out of the rift's cracks in the floor, low and pink, and
//     from braziers.
// Which of the two a tile is, and what stands where: the game's own dresser (tools/floor5_things.ts). Baked by tools/godot_solid.ts, drawn by
// godot/scripts/lair_anew.gd.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, chain, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;

// --- the stuffs ---
export const ROCK = 0, EARTH = 1, TIMBER = 2, IRON = 3, ORE = 4, STONE = 5, CLOTH = 6, BONE = 7, RIFT = 8, WATER = 9, MIST = 10, MIST2 = 11;
/** (bone set into the black stone, polished: paler than what lies about) */
const PALE = 7.5;
/** (the cloth's dark, in the holes of the mark; and the stone's, far in the holes cut in it) */
const DARK = 6.5, PIT = 5.5;
/** (the giants' stone, paler than the temple's: dust of the mine on it; and the rift far off, a coal) */
const DUST = 5.3, JOINT = 5.1, EDGE = 5.2, STONE2 = 5.6, FACE = 5.4, COAL = 8.5;
export const STUFFS: Stuff[] = [
  /* rock   */ { warm: true, glow: true, tones: [[17, 18, 34], [24, 27, 47], [31, 34, 56], [46, 53, 76], [61, 79, 91], [88, 102, 106], [124, 132, 126], [172, 172, 154], [226, 220, 196]] },
  /* earth  */ { warm: true, glow: true, tones: [[20, 17, 34], [28, 24, 46], [37, 32, 58], [52, 46, 74], [68, 60, 92], [90, 78, 108], [122, 108, 126], [174, 156, 130], [222, 206, 176]] },
  /* timber */ { warm: true, tones: [[24, 18, 36], [38, 27, 46], [56, 38, 54], [80, 53, 60], [108, 74, 68], [142, 102, 82], [178, 138, 108], [212, 180, 144], [240, 222, 188]] },
  /* iron   */ { tones: [[17, 18, 34], [24, 27, 47], [34, 39, 62], [47, 54, 79], [66, 75, 99], [94, 104, 127], [136, 146, 164], [188, 196, 208], [236, 242, 248]] },
  /* ore    */ { tones: [[30, 26, 42], [50, 40, 50], [78, 62, 56], [112, 90, 60], [152, 126, 70], [194, 166, 92], [226, 204, 134], [246, 234, 186], [255, 252, 232]] },
  /* stone  */ { warm: true, glow: true, tones: [[17, 14, 28], [24, 20, 40], [33, 28, 54], [45, 39, 70], [61, 54, 90], [84, 76, 116], [120, 112, 152], [170, 164, 192], [228, 222, 238]] },
  /* cloth  */ { glow: true, one: true, tones: [[28, 11, 28], [46, 15, 34], [70, 20, 38], [98, 27, 42], [128, 38, 46], [160, 56, 56], [192, 88, 78], [220, 136, 116], [240, 194, 172]] },
  /* bone   */ { warm: true, one: true, tones: [[32, 26, 48], [49, 41, 68], [73, 62, 88], [101, 90, 110], [134, 122, 132], [168, 156, 154], [202, 192, 178], [230, 222, 202], [250, 246, 228]] },
  /* rift   */ { tones: [[40, 10, 42], [74, 14, 64], [116, 22, 86], [160, 34, 106], [206, 56, 128], [240, 92, 152], [255, 140, 182], [255, 196, 214], [255, 240, 244]] },
  /* water  */ { tones: [[15, 21, 36], [19, 31, 50], [26, 43, 64], [37, 59, 80], [54, 82, 100], [86, 114, 126], [134, 156, 158], [192, 204, 196], [242, 246, 236]] },
  /* mist   */ { tones: [[20, 25, 40], [26, 33, 49], [37, 48, 65], [54, 68, 85], [82, 84, 88], [118, 100, 80], [164, 128, 82], [214, 170, 104], [252, 226, 168]] },
  /* mist 2 */ { tones: [[24, 18, 40], [31, 23, 51], [43, 33, 68], [59, 45, 88], [82, 50, 104], [116, 54, 118], [164, 62, 132], [220, 96, 156], [255, 176, 206]] },
];
const LANTERN: RGB[] = [[44, 24, 38], [72, 38, 40], [108, 58, 42], [148, 86, 46], [190, 120, 54], [224, 158, 70], [246, 194, 100], [254, 226, 150], [255, 248, 212]];
const PINK: RGB[] = [[36, 12, 42], [58, 16, 58], [90, 24, 78], [128, 36, 98], [170, 54, 120], [210, 84, 144], [240, 126, 172], [254, 180, 204], [255, 230, 238]];
/** The morning does not come down here: a little of it, grey, from the shaft. */
function day(c: RGB, _i: number, m: number): RGB {
  if (m === RIFT) return c;
  return [mn(255, c[0] * 0.98 + 10), mn(255, c[1] + 11), mn(255, c[2] + 9)];
}

// --- which part a place is of ---
let part: Uint8Array, PW = 0, PH = 0;
/** A tile's part, 1 the mine, 2 the temple; a wall's by the nearest floor. */
const partAt = (i: number, j: number): number => (i < 0 || j < 0 || i >= PW || j >= PH ? 1 : part[j * PW + i]);
const temple = (x: number, y: number): boolean => partAt(Math.floor(x), Math.floor(y)) === 2;

// --- rock ---
/** Flat pieces with edges: heights at the corners of a net of triangles. */
function facet(u: number, v: number, s: number): number {
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = h2(i, j, s), q = h2(i + 1, j, s), r = h2(i, j + 1, s), t = h2(i + 1, j + 1, s);
  if (h2(i, j, s + 1) < 0.5) return a + b < 1 ? p + (q - p) * a + (r - p) * b : t + (r - t) * (1 - a) + (q - t) * (1 - b);
  return a > b ? p + (q - p) * a + (t - q) * b : p + (r - p) * b + (t - r) * a;
}
/** Which of the net's pieces a place is on: a number of its own, 0 to 1. */
function piece(u: number, v: number, s: number): number {
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  return h2(i * 2 + (h2(i, j, s + 1) < 0.5 ? (a + b < 1 ? 0 : 1) : a > b ? 0 : 1), j, s + 9);
}
/** (how much finer the rock breaks than it was first drawn: today's pieces are 20 to 30 dots across) */
const RK = 1.9;
const rough: NonNullable<Skin['rough']> = (i, j, x, y, z, top) => {
  if (partAt(i, j) === 2) return -1;
  const thin = A.cutAt(i, j) ? 0.2 : A.isTall(i, j) ? 1 : 0.42;
  if (top) return thin * (0.2 * facet(x * 0.7 + 3, y * 0.7, 61) + 0.24 * facet(x * 0.75 * RK, y * 0.75 * RK, 60) + 0.1 * facet(x * 1.6 * RK, y * 1.6 * RK, 62));
  const u = x - y, w = (x + y) * 0.12;
  return thin * (0.06 + 0.3 * facet(u * 0.52 * RK + 7 + w, z * 0.62 * RK, 63) + 0.14 * facet(u * 1.15 * RK, z * 1.2 * RK + w, 64));
};

// --- the floors ---
type Rail = { name: string; x: number; y: number };
/** THE TEMPLE'S FLAGS, as today's floor there is laid: tile by tile, each tile one flag, or two halves, or four quarters. -> [fx, fy, w, h, own number] */
function flag(x: number, y: number): number[] {
  const i = Math.floor(x), j = Math.floor(y), q = h2(i, j, 5), w = q < 0.2 || (q > 0.42 && q < 0.6) ? 1 : 0.5, h = q < 0.42 ? 1 : 0.5;
  const a = Math.floor((x - i) / w), b = Math.floor((y - j) / h);
  return [x - i - a * w, y - j - b * h, w, h, h2(i * 2 + a, j * 2 + b, 8)];
}
type Pool = { x: number; y: number; rx: number; ry: number; s: number };
let pools: Pool[] = [];
function floorSkin(x: number, y: number, i: number, j: number): void {
  if (partAt(i, j) === 2) {
    const [fx, fy, w, h, s] = flag(x, y), ed = mn(fx, fy, w - fx, h - fy);
    S.m = STONE;
    // (nearly alike, one in eight a tone off)
    S.v = 0.15 + (s - 0.5) * 0.26 + (s < 0.06 ? -0.4 : s > 0.94 ? 0.45 : 0) + (facet(x * 0.3, y * 0.3, 59) - 0.5) * 0.7 + (x > hall.x && x < hall.x + hall.w && y > hall.y && y < hall.y + hall.h ? 1 : 1.33 + trod(x, y, s)); // (where one fights him the stone itself is lighter)
    S.jx = x - fx + w / 2; S.jy = y - fy + h / 2;
    S.mirror = 0.72 + 0.14 * s;
    if (ed < 0.016) (S.v -= 1.1), (S.mirror = 0);
    else if (fx < 0.048 || h - fy < 0.048) S.v += 0.5;
    dead(x, y);
    crack(x, y, 1);
    return;
  }
  // TRODDEN EARTH: large flat sheets, a stone's face here and there, wet where it lies low
  const f = facet(x * 0.3 + 0.17 * y, y * 0.27 - 0.1 * x, 72);
  S.m = EARTH;
  S.v = Math.floor(f * 4) * 0.42 - 0.75 + (piece(x * 1.6, y * 1.6, 88) - 0.5) * 0.7;
  const g = Math.floor(x / 1.05), k = Math.floor(y / 1.05), a = h2(g, k, 73);
  if (a < 0.16) {
    // (rock that comes through it)
    const u = x - (g + 0.5) * 1.05, v = y - (k + 0.5) * 1.05, an = h2(g, k, 74) * 3, p = u * Math.cos(an) - v * Math.sin(an), q = u * Math.sin(an) + v * Math.cos(an), r = 0.15 + 0.17 * h2(g, k, 75);
    const o = mx(ab(p) - r, ab(q) - r * 0.6, (ab(p) + ab(q)) * 0.75 - r * 0.86);
    if (o < 0) { S.m = ROCK; S.v = 0.2 + (o > -0.05 ? (p > 0 ? -0.7 : 0.9) : 0); S.gloss = 0.3; } else if (o < 0.04) S.v -= 0.8;
  }
  let w = 9;
  for (const p of pools) if (ab(x - p.x) < 6 && ab(y - p.y) < 6) w = mn(w, Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry) + (facet(x * 0.9, y * 0.9, p.s) - 0.5) * 0.7);
  S.water = w;
  if (w < 1.16) S.v -= 0.9;
  else { S.v += 0.75 + trod(x, y, piece(x * 0.8, y * 0.8, 89)); dead(x, y); S.jx = Math.floor(x * 2.2) / 2.2 + 0.3 * piece(x * 1.6, y * 1.6, 88); S.jy = Math.floor(y * 2.2) / 2.2 + 0.3 * piece(x * 1.6, y * 1.6, 87); crack(x, y, 0.8); }
}
/** WHERE ONE WALKS the stones are worn lighter, here and there one has sunk and is darker (`own`: the stone's own number). */
let WALKED = new Float32Array(0);
function trod(x: number, y: number, own: number): number {
  const u = x - 0.5, v = y - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (p: number, q: number): number => WALKED[mx(0, mn(PH - 1, q)) * PW + mx(0, mn(PW - 1, p))] ?? 9;
  const d = (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  return (d < 1.5 ? (own > 0.3 ? 0.55 : 0.1) : d < 2.9 ? (own > 0.62 ? 0.5 : 0) : 0) - (own < 0.07 ? 1.1 : 0);
}
/** AN OLD VEIN, dead: black and dry, no light in it: [ax, ay, bx, by, wide], by the tile. */
let DEAD = new Map<number, number[][]>();
function dead(x: number, y: number): void {
  for (const [ax, ay, bx, by, w] of DEAD.get(Math.floor(y) * PW + Math.floor(x)) ?? []) {
    const ux = bx - ax, uy = by - ay, t = mn(1, mx(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy + 1e-9))), d = Math.hypot(x - ax - ux * t, y - ay - uy * t) + (facet(x * 3.3, y * 3.3, 70) - 0.5) * 0.06, wide = w * (0.5 + 1 * facet(x * 1.3, y * 1.3, 71));
    if (d < wide) { S.v = -2.4; S.mirror = 0; } else if (d < wide + 0.045) { S.v += (x - ax - ux * t) + (y - ay - uy * t) > 0 ? 0.9 : -0.8; S.mirror = 0; }
  }
}
/** THE VEINS THAT GIVE THE LIGHT: the ground has torn open along them, its lip tilted, its inside lit from below, brightest deepest. `burst`: how far the stone beside it broke. */
function crack(x: number, y: number, burst: number): void {
  const V = A.veinNear(x, y), d = V[0] + (facet(x * 3.3, y * 3.3, 70) - 0.5) * mn(0.16, V[1] * 1.1), wide = V[1] * (0.35 + 1.3 * facet(x * 1.1, y * 1.1, 71));
  if (d < wide) {
    // (broken stone goes down on both sides; on the far side one sees it, lit; what burns lies deep, in pieces)
    const deep = d / wide, q = facet(x * 5, y * 5, 69), far = (x - V[2]) + (y - V[3]) < 0;
    S.m = RIFT; S.mirror = 0;
    S.glow = V[1] < 0.075 ? 2.6 + q * 2.2 : deep > 0.6 ? (far ? 3.4 : 1) + q : deep > 0.3 ? 4.4 + q * 1.6 : 5.6 + q * 2.4;
  } else if (V[1] > 0.075 && d < wide + 0.9) {
    // (the stone round it burst into pieces, each tilted its own way)
    const u = x * 2.6 + 0.5 * facet(y * 2, x, 67), v = y * 2.6 + 0.5 * facet(x * 2, y, 68), a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b, half = h2(a, b, 65) < 0.5 ? (fu + fv < 1 ? 0 : 1) : fu > fv ? 2 : 3;
    const joint = mn(fu, fv, half < 2 ? ab(fu + fv - 1) * 0.7 : ab(fu - fv) * 0.7), k = (1 - (d - wide) / 0.9) * burst;
    S.v += (h2(a * 4 + half, b, 66) - 0.5) * 2.2 * k;
    S.mirror *= 1 - k * 0.6;
    if (joint < 0.035 * k + 0.01) (S.v -= 1.6 * k), (S.mirror = 0);
    if (d < wide + 0.045) { S.mirror = 0; S.v = (x - V[2]) + (y - V[3]) > 0 ? 2.2 : -0.6; }
  }
}
function stoneSkin(x: number, y: number, z: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what === 3) { S.v = 0.15; S.gloss = 0.3; return; }
  const i = Math.floor(x - nx * 0.06), j = Math.floor(y - ny * 0.06);
  if (partAt(i, j) === 2) {
    // BLACK DRESSED STONE, too smooth: low courses, joints like a hair, a light that runs along each edge
    S.m = STONE;
    if (Number.isNaN(u) || nz > 0.7) { S.v = 0.35; return; }
    const ch = z < 0 ? 0.36 : 0.29, c = Math.floor(z / ch), len = (z < 0 ? 0.8 : 0.62) + 0.3 * h2(c, 3, 11), q = u / len + h2(c, 5, 12), b = Math.floor(q), fu = (q - b) * len, fv = z - c * ch;
    const s = h2(b, c, 13);
    S.v = (s - 0.5) * 0.26 - 0.1 + (s < 0.06 ? -0.4 : s > 0.94 ? 0.4 : 0);
    if (mn(fu, len - fu) < 0.016 || fv < 0.026) S.v -= 1.0; else if (ch - fv < 0.03) S.v += 0.5;
    return;
  }
  S.m = ROCK;
  // (each facet its own tone; beds that run through the rock aslant; ORE in some of them; wet that runs down)
  const s = x - y, bed = z * 1.8 + s * 0.2 + 0.5 * facet(s * 0.7, 1.3, 76), n = Math.floor(bed), f = bed - n;
  const w = (x + y) * 0.12, inward = A.isFloor(Math.floor(x + nx * 0.7), Math.floor(y + ny * 0.7));
  S.v = (piece(s * 0.52 * RK + 7 + w, z * 0.62 * RK, 63) - 0.5) * 1.4 + (piece(s * 1.15 * RK, z * 1.2 * RK + w, 64) - 0.5) * 0.7 + (inward ? (f < 0.05 ? -0.7 : f < 0.12 ? 0.4 : 0) : 0);
  if (inward && z > 0.25 && h2(n, Math.floor(s / 5), 78) < 0.2 && f > 0.3 && f < 0.72) {
    const c = facet(s * 4.2 + z * 2.2, z * 5.2 - s, 79);
    if (c > 0.56 && z < A.wallHeight(i, j) - 0.5) { S.m = ORE; S.v = c > 0.74 ? 1.6 : -1; S.gloss = 1; return; }
  }
  if (S.m === ROCK && facet(s * 1.3, z * 0.22, 80) > 0.72) { S.v -= 0.35; S.gloss = 0.8; }
  S.v += (nx + ny) * 0.35 * (nz > 0.75 ? 0 : 1) + (nz > 0.25 && nz < 0.75 ? 0.7 : 0) - (nz < -0.15 ? 0.9 : 0);
  if (nz > 0.75) S.v += (facet(x * 1.5, y * 1.5, 85) - 0.5) * 0.9;
}
const SKIN: Skin = {
  water: WATER, mist: MIST, worked: [ROCK, EARTH, STONE], floor: floorSkin, stone: stoneSkin, rough, footLies: true, fineRim: true, rings: [[2.3, 2.85], [1.4, 1.95], [0.8, 1.25], [0.34, 0.62], [0.14, 0.24]], onePool: true, veinRings: [[0.3, 1.7], [0.62, 0.86], [1, 0.37]], roundFoot: true, poolIn: (x, y, lx, ly) => sameRoom(x, y, lx, ly), well: (v) => v,
  other: (m, x, y, z) => {
    if (m === TIMBER) S.v = (facet((x - y) * 7 + (x + y) * 1.5, z * 1.1 + (x + y) * 0.8, 81) - 0.5) * 1.7;
    else if (m === CLOTH) S.v = (facet((x - y) * 2.2, z * 0.8, 82) - 0.5) * 0.9;
    else if (m === IRON) (S.gloss = 0.3), (S.v = -0.5);
    else if (m === PALE) (S.m = BONE), (S.v = 2.4 + (facet(x * 5 - y * 5, z * 5, 86) - 0.5) * 1.3);
    else if (m === DARK) (S.m = CLOTH), (S.v = -2.6);
    else if (m === JOINT) (S.m = STONE), (S.v = -1.05), (S.gloss = 0.2);
    else if (m === EDGE) (S.m = STONE), (S.v = 0.5), (S.gloss = 0.4);
    else if (m === STONE2) (S.m = STONE), (S.v = -0.35), (S.gloss = 0.4);
    else if (m === DUST) (S.m = STONE), (S.v = 1.5 + (facet((x - y) * 1.3, z * 1.1, 87) - 0.5) * 0.7);
    else if (m === FACE) (S.m = STONE), (S.v = 2.1);
    else if (m === COAL) (S.m = RIFT), (S.glow = 3.4);
    else if (m === PIT) (S.m = STONE), (S.v = -3.4);
    else if (m === RIFT) S.glow = 4.6 + 2.6 * facet((x - y) * 3, z * 3.4, 83);
    else S.gloss = 0.4;
  },
  ripple: (x, y) => { let r = 0; for (const p of pools) { const q = Math.hypot(x - p.x, y - p.y); if (q < 1.4) r += Math.sin(q * 16) * (1 - q / 1.4); } return r * 0.7; },
};

/** The blocks a built thing is of, of the walls' own size: which stuff a dot of its face is (u along it, z up). */
function blocks(u: number, z: number, len = 0.72): number {
  const c = Math.floor(z / 0.29), q = u / len + (c & 1) * 0.5 + 40, b = Math.floor(q), fu = (q - b) * len, fv = z - c * 0.29;
  return mn(fu, len - fu) < 0.016 || fv < 0.026 ? JOINT : 0.29 - fv < 0.03 ? EDGE : h2(b, c, 14) < 0.12 ? STONE2 : STONE;
}

// --- figures ---
/** ONE OF HIS, OF STONE, BOWED: robed from crown to foot, the cowl hanging far forward over folded hands. 1 high; it leans toward +w. */
export function bowed(u: number, w0: number, z: number): number {
  const a = ab(u), lean = z > 0.42 ? (z - 0.42) * (z - 0.42) * 0.78 : 0, w = w0 - lean, fold = 0.012 * (ab(((u * 13 + 20.5) % 1) - 0.5) * 4 - 1);
  // (the robe in heavy folds, wide at the foot; shoulders that slope; no neck)
  let d = taper(u, w, z, 0, 0.62, 0.235, 0.18, 0.72) + (z < 0.6 ? fold : 0);
  d = mn(d, taper(u, w, z, 0.52, 0.82, 0.185, 0.14, 0.78));
  d = mn(d, mx(ab(z - 0.72) - 0.1, a - 0.235 + mx(0, z - 0.66) * 0.95, ab(w) - 0.12));
  // (sleeves as wide as sacks, meeting before him)
  d = mn(d, capsule(a, w, z, [0.215, 0.02, 0.7], [0.18, 0.13, 0.5], 0.062, 0.075), capsule(a, w, z, [0.18, 0.13, 0.5], [0.03, 0.225, 0.47], 0.075, 0.05), mx(ab(a - 0.12) - 0.06, ab(w - 0.17) - 0.035, ab(z - 0.4) - 0.1));
  // (the cowl: heavy cloth, its crown flat and round, its edge hanging low before the face, and in it the dark)
  const hw = w - 0.075, hz = z - 0.875 + hw * 0.5;
  d = mn(d, mx(a - 0.115, ab(hw) - 0.13, ab(hz) - 0.105, (a + ab(hz)) * 0.7071 - 0.135, (ab(hw) + ab(hz)) * 0.7071 - 0.15) * 0.9);
  return mx(d, -mx(a - 0.075, 0.03 - hw, ab(hz + 0.03) - 0.075)) * 0.85;
}
/** THE SHRIEKING SKULL, the cult's mark, as it is painted and woven: gaunt, its brow drawn down, its jaw torn open too far and aslant, its teeth
 *  broken, the paint worn. 1 across; from 0.64 (crown) to -0.8 (chin). 1 bone, 2 its dark, 0 not. */
function shriek(u: number, v: number): number {
  const a = ab(u), n = Math.floor(u * 11 + 20);
  // (a crack down the crown)
  if (v > 0.24 && ab(u - 0.1 - 0.05 * Math.sin(v * 31)) < 0.016 + (v - 0.24) * 0.03) return 2;
  if (Math.hypot((a - 0.2) / 0.135, (v - 0.08 - (a - 0.2) * 0.55) / 0.085) < 1) return 2;
  if (v > -0.12 && v < 0.04 && a < 0.065 - (v + 0.12) * 0.32 && a > 0.012) return 2;
  if (Math.hypot(a / 0.43, (v - 0.27) / 0.37) < 1 && v > 0.12 || a < 0.38 - ab(v - 0.02) * 0.7 && v > -0.14 && v <= 0.14 || a < 0.22 && v <= 0.1 && v > -0.2) return a > 0.29 && v < 0.0 && v > -0.05 ? 2 : 1;
  // (the teeth: each its own length, some gone)
  if (v <= -0.2 && v > -0.3 + 0.09 * h2(n, 5, 171) && a < 0.21 && ab(((u * 11 + 20) % 1) - 0.5) < 0.38 && h2(n, 6, 171) > 0.2) return 1;
  const q = u - 0.045 - (v + 0.2) * -0.1, o = Math.hypot(q / 0.29, (v + 0.36) / 0.42), i = Math.hypot(q / 0.185, (v + 0.32) / 0.32);
  if (v < -0.06 && o < 1 && i > 1) return ab(v + 0.5 + q * 0.4) < 0.012 && q > 0 ? 2 : 1;
  if (v < -0.42 && i <= 1 && v < -0.62 + 0.13 * h2(n, 7, 171) + ab(q) * 0.5 && ab(((u * 11 + 20) % 1) - 0.5) < 0.36) return 1;
  return v < -0.17 && i <= 1 ? 2 : 0;
}

/** THE SHRIEKING SKULL CUT IN STONE, in deep relief: 1 across, `w` out of the stone (its brow stands 0.4 out). Bone let into the black: a brow like a
 *  ledge, cheekbones, the holes under them cut far in, the jaw torn from its hinges and hanging aslant. */
const TC = Math.cos(0.42), TS = Math.sin(0.42), YC = Math.cos(0.42), YS = Math.sin(0.42);
function skull3(u0: number, w0: number, z1: number, s = 1): number {
  const u = u0 * YC - s * w0 * YS, w1 = w0 * YC + s * u0 * YS;
  // (its face lifted, screaming upward: so it is met by whoever looks down on it)
  const w = w1 * TC + z1 * TS - 0.02, z = z1 * TC - w1 * TS + 0.1, a = ab(u);
  // (the crown: a dome, its temples pressed in, its forehead three planes)
  let d = mx((Math.hypot(a / 0.47, (w + 0.02) / 0.36, (z - 0.24) / 0.38) - 1) * 0.34, a * 0.55 + w * 0.84 - 0.385, a * 0.9 + (0.16 - z) * 0.35 - 0.4, (z - 0.26) * 0.75 + w * 0.66 - 0.31);
  // (the brow: two ledges drawn down to the middle; the bridge of the nose; the cheekbones, sharp, going back)
  d = mn(d, capsule(a, w, z, [0.03, 0.37, 0.14], [0.3, 0.29, 0.26], 0.042, 0.05), capsule(a, w, z, [0.3, 0.29, 0.26], [0.43, 0.1, 0.18], 0.05, 0.04));
  d = mn(d, capsule(a, w, z, [0, 0.36, 0.15], [0, 0.35, 0.0], 0.05, 0.03));
  d = mn(d, capsule(a, w, z, [0.13, 0.33, -0.07], [0.33, 0.25, -0.035], 0.05, 0.062), capsule(a, w, z, [0.33, 0.25, -0.035], [0.46, 0.02, 0.08], 0.055, 0.04));
  // (the upper jaw, and its teeth: each its own length, some broken off, some gone)
  d = mn(d, mx(a - 0.215 + mx(0, -0.05 - z) * 0.3, w - 0.33 + a * a * 1.6, -0.215 - z, z - 0.02));
  d = mx(d, -mx(Math.hypot((a - 0.205) / 0.155, (z - 0.045 - (a - 0.2) * 0.55) / 0.14) * 0.14 - 0.14, -0.6 - w));
  d = mx(d, -mx(a - 0.07 + (z + 0.13) * 0.36, -0.125 - z, z - 0.05, 0.2 - w, 0.012 - a));
  const k = ((u / 0.088 + 40.5) % 1 - 0.5) * 0.088, n = Math.floor(u / 0.088 + 40.5), l = 0.05 + 0.13 * h2(n, 3, 172);
  if (h2(n, 4, 172) > 0.16) d = mn(d, mx(ab(k) - 0.036 + mx(0, -0.22 - z) * 0.12, w - 0.325 + a * a * 1.6, 0.24 - w + a * a * 1.6, a - 0.2, -0.2 - l - z + k * 1.4 * (h2(n, 5, 172) - 0.5), z + 0.17));
  // (the jaw, torn: one hinge lower than the other)
  const J = (s: number): number => { const hz = s > 0 ? -0.13 : -0.05; return mn(capsule(u, w, z, [0.4 * s, 0.1, hz], [0.31 * s + 0.05, 0.16, -0.48], 0.06, 0.066), capsule(u, w, z, [0.31 * s + 0.05, 0.16, -0.48], [0.13 * s + 0.09, 0.32, -0.72 - 0.05 * s], 0.066, 0.075)); };
  let j = mn(J(1), J(-1), capsule(u, w, z, [-0.04, 0.32, -0.67], [0.22, 0.32, -0.77], 0.078, 0.078));
  const m = Math.floor(u / 0.085 + 40.2), km = ((u / 0.085 + 40.2) % 1 - 0.5) * 0.085, lm = 0.05 + 0.12 * h2(m, 8, 172), zm = -0.62 - (u - 0.09) * 0.38;
  if (h2(m, 9, 172) > 0.2 && ab(u - 0.09) < 0.2) j = mn(j, mx(ab(km) - 0.032 + mx(0, z - zm) * 0.15, ab(w - 0.31) - 0.035, z - zm - lm, zm - 0.08 - z));
  d = mn(d, j);
  // (split: from the crown down into the left eye, and across the jaw)
  d = mx(d, 0.02 - ab(u + 0.17 + 0.035 * Math.sin(z * 34) + (z - 0.3) * 0.25) - mx(0, 0.17 - z) * 0.5 - mx(0, 0.02 - w) * 2);
  return d * 0.8;
}
/** What is dark inside it, and far in each hole the rift's light. */
function core(u0: number, w0: number, z1: number, s = 1): number { const u = u0 * YC - s * w0 * YS, w1 = w0 * YC + s * u0 * YS; const w = w1 * TC + z1 * TS - 0.02, z = z1 * TC - w1 * TS + 0.1; return (Math.hypot(u / 0.37, (w - 0.0) / 0.17, (z - 0.12) / 0.27) - 1) * 0.16; }
const lit = (u0: number, w0: number, z1: number, s = 1): boolean => { const u = u0 * YC - s * w0 * YS, w1 = w0 * YC + s * u0 * YS; return Math.hypot(ab(u) - 0.185, z1 * TC - w1 * TS + 0.1 - 0.045) * (ab(u) > 0.185 ? 1.25 : 0.95) < 0.023; };
/** Where it is cut into the stone behind it: the holes of its eyes, and the throat. */
const throat = (u: number, z: number): number => { const a = ab(u); return mn(Math.hypot((a - 0.2) / 0.125, (z - 0.055 - (a - 0.2) * 0.5) / 0.095) * 0.1 - 0.1, mx(Math.hypot((u - 0.06) / 0.27, (z + 0.42) / 0.33) * 0.27 - 0.27, z + 0.12)); };
/** Far in the holes, and only there, the rift. */
const ember = (u: number, z: number): boolean => { const a = ab(u); return Math.hypot(a - 0.17, (z - 0.05) * 1.3) < 0.0 || Math.hypot((u - 0.06) * 0.8, z + 0.42) < 0.06 + 0.025 * Math.sin(u * 40); };
/** What runs out of it into the stone: cracks, each from its edge outward, jagged; how far the nearest is (minus its half width). */
function burst(u: number, z: number): number {
  let d = 9;
  const r = Math.hypot(u, z + 0.05), an = Math.atan2(z + 0.05, u);
  for (let i = 0; i < 9; i++) {
    const a0 = i * 0.698 + 0.5 * (h2(i, 1, 173) - 0.5), long = 0.85 + 0.75 * h2(i, 2, 173);
    if (r > long || r < 0.3) continue;
    let q = an - a0 - 0.13 * (ab(((r * 4.1 + h2(i, 3, 173)) % 1) - 0.5) * 4 - 1) * r; q -= Math.round(q / 6.2832) * 6.2832;
    d = mn(d, ab(q) * r - 0.022 * (1 - r / long) - 0.004);
  }
  return d;
}

// --- the walls dressed ---
type Put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number, safe?: boolean) => void;
const putOn = (face: 'x' | 'y', p: number): Put => {
  const T = A.onFace(face, p);
  return (f, m, u0, w0, z0, u1, w1, z1, safe) => { A.add({ f: T(f), m: typeof m === 'number' ? m : T(m), box: A.faceBox(face, p, u0, w0, z0, u1, w1, z1), lampSafe: safe }); };
};
let hall = { x: 0, y: 0, w: 0, h: 0 };
/** (what godot draws where a light is: FIRE a flame, LAMP a lantern that swings, FILL nothing: light only) */
const LAMP = 1, FIRE = 0, FILL = 2;
/** WHICH LAMPS BURN is settled by where each hung before the posts drew together (`ox`, `oy`), so that the floor's light stays what it was; the lamp itself
 *  hangs where its post stands now. */
let WAS: { x: number; y: number; r: number; sort?: number }[] = [];
/** (the temple's rooms; a pool of light ends with its room: through a door only a torn sliver of it would come) */
/** (the candles on the walls' heads: they light the wall; past its edge only a thin splinter of light would reach the floor) */
const CANDLES = new Set<string>();
let ROOMS: { x: number; y: number; w: number; h: number }[] = [];
const roomAt = (x: number, y: number, by: number): number => ROOMS.findIndex((r) => x >= r.x - by && y >= r.y - by && x < r.x + r.w + by && y < r.y + r.h + by);
const sameRoom = (x: number, y: number, lx: number, ly: number): boolean => { if (CANDLES.has(`${lx},${ly}`)) return false; const a = roomAt(x, y, 0); return a === roomAt(lx, ly, 0) || (a >= 0 && a === roomAt(lx, ly, 0.9)); };
/** THE FEW LAMPS THAT ARE LEFT stand at a door, a stair or a chest, two at most to each: [x, y, how many it has]. */
let KEEP: [number, number, number][] = [];
const burns = (x: number, y: number, take = true): boolean => {
  if (WAS.length && LIT.some((l) => Math.hypot(l[0] - x, l[1] - y) < 2.4)) return false;
  const k = KEEP.find((q) => q[2] < 2 && Math.hypot(q[0] - x, q[1] - y) < 3.4);
  if (k && take) k[2]++, LIT.push([x, y]);
  return !!k;
};
let LIT: [number, number][] = [];
const lampAt = (x: number, y: number, z: number, rr: number, k: number, o: NonNullable<Parameters<typeof A.lamp>[5]>, ox = x, oy = y): void => {
  WAS.push({ x: ox, y: oy, r: rr, sort: o.sort });
  if (o.sort === FILL) { A.lamp(x, y, z, rr, k, o); return; }
  if (burns(x, y)) A.lamp(x, y, z, POOL, 3.4, { fall: -1, sort: o.sort });
};
/** A lantern: hangs from its hook; what lights is drawn by godot, which swings it. */
/** A LANTERN, each with a pool of light of its own, its rim hard; between two pools the dark. So most that hang here are out: whichever hangs within
 *  another's pool or close to it is black iron and nothing more, and every third of those is gone. */
const POOL = 1.75;
const hang = (x: number, y: number, z: number, ox = x, oy = y): void => {
  if (burns(x, y, false)) { lampAt(x, y, z, POOL, 3.4, { fall: -1, sort: LAMP }, ox, oy); return; }
  WAS.push({ x: ox, y: oy, r: POOL, sort: LAMP });
  if (h2(Math.round(ox * 5), Math.round(oy * 5), 181) < 0.33) return;
  A.add({ f: (a, b, c) => { const Q = 0.68, u = (a - x) / Q, v = (b - y) / Q, h = (c - z - 0.1) / Q; return Q * mn(mx(oct(u, v, 0.12), ab(h + 0.2) - 0.03), mx(oct(u, v, 0.13), ab(h - 0.1) - 0.04), mx(ab(ab(u) - 0.09) - 0.016, ab(ab(v) - 0.09) - 0.016, ab(h + 0.05) - 0.16), mx(ab(u) - 0.014, ab(v) - 0.014, ab(h - 0.24) - 0.12)); }, m: IRON, stand: true, lampSafe: true, d: x + y, box: [x - 0.15, y - 0.15, z - 0.25, x + 0.15, y + 0.15, z + 0.38] });
};

/** THE LAMPS STAY WHERE THEY WERE when the bays grew narrower: for each post at `now` that carries one, which of those before (`was`) it carries it for. */
const lampPosts = (now: number[], fit: (k: number) => boolean, was: number[], lit: (i: number) => boolean): Map<number, number> => {
  const m = new Map<number, number>();
  was.forEach((c, i) => { if (!lit(i)) return; let b = -1; now.forEach((q, k) => { if (fit(k) && !m.has(k) && (b < 0 || ab(q - c) < ab(now[b] - c))) b = k; }); if (b >= 0) m.set(b, i); });
  return m;
};
const row = (n: number, at: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => at(i));
/** The small round of a lamp stays whole: nothing that stands by it throws a shadow into it. */
function slimPosts(): void {
  for (const l of A.lampList()) if (l.sort === LAMP || l.sort === FIRE) for (const o of A.objsNow()) if (mx(o.x0 - l.x, l.x - o.x1, o.y0 - l.y, l.y - o.y1) < 2) o.lampSafe = true;
}
function bays(face: 'x' | 'y', p: number, a: number, b: number): void {
  const mid = (a + b) / 2, inside: [number, number] = face === 'y' ? [mid, p + 0.5] : [p + 0.5, mid];
  if (b - a < 1.5) return;
  if (temple(inside[0], inside[1])) templeBays(face, p, a, b); else mineBays(face, p, a, b);
}
function mineBays(face: 'x' | 'y', p: number, a: number, b: number): void {
  const put = putOn(face, p), n = mx(1, Math.round((b - a) / 2.5)), wide = (b - a) / n;
  const high = (u: number): number => { const q = mx(a, mn(b - 1, Math.floor(u))); return face === 'y' ? A.wallHeight(q, p - 1) : A.wallHeight(p - 1, q); };
  const n0 = mx(1, Math.round((b - a) / 3.7)), post = (k: number) => (i: number): number => a + 0.28 + (i * (b - a - 0.56)) / k, burns = lampPosts(row(n + 1, post(n)), (k) => high(post(n)(k)) >= 2.2, row(n0 + 1, post(n0)), (i) => high(post(n0)(i)) >= 2.6 && h2(i, p, 92) < 0.42);
  for (let i = 0; i <= n; i++) {
    const c = post(n)(i), tilt = (h2(i, p, 91) - 0.5) * 0.09;
    if (high(c) < 2.2) continue;
    // (a squared post, its foot on a stone, wedges at its head)
    put((u, w, z) => mn(mx(ab(u - c - z * tilt) - 0.12, ab(w - 0.12) - 0.12, z - 1.85, (ab(u - c - z * tilt) + ab(w - 0.12)) * 0.7071 - 0.145), mx(ab(u - c) - 0.19, ab(w - 0.13) - 0.18, z - 0.1)), (_u, _w, z) => (z < 0.1 ? ROCK : TIMBER), c - 0.35, -0.1, 0, c + 0.35, 0.35, 1.86);
    if (burns.has(i)) {
      const i0 = burns.get(i)!, s = h2(i0, p, 93) < 0.5 ? -1 : 1, x0 = post(n0)(i0) + s * 0.12, x = c + s * 0.08;
      put((u, w, z) => mn(capsule(u, w, z, [x, 0.2, 1.66], [x, 0.78, 1.75], 0.027, 0.023), capsule(u, w, z, [x, 0.2, 1.42], [x, 0.55, 1.7], 0.02, 0.02)), IRON, x - 0.1, 0.12, 1.35, x + 0.1, 0.83, 1.8, true);
      const [lx, ly] = face === 'y' ? [x, p + 0.76] : [p + 0.76, x];
      hang(lx, ly, 1.45, face === 'y' ? x0 : lx, face === 'y' ? ly : x0);
    }
  }
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * wide, r = h2(Math.round(c * 2), p, 94), half = wide / 2;
    if (high(c) < 2.2) continue;
    // (the cap over the posts, sagging, and short boards over it that hold the rock back)
    const sag = 0.03 + 0.07 * h2(i, p, 95);
    put((u, w, z) => mx(ab(u - c) - half - 0.1, ab(w - 0.14) - 0.13, ab(z - 1.95 + sag * mx(0, 1 - ab(u - c) / half)) - 0.11), TIMBER, c - half - 0.12, 0, 1.7, c + half + 0.12, 0.3, 2.1);
    put((u, w, z) => { const g = ab((((u - c) / 0.33 + 40.5) % 1) - 0.5) * 0.33, k = Math.floor((u - c) / 0.33 + 40.5); return h2(k + i * 9, p, 96) < 0.25 ? 0.12 : mx(g - 0.13, ab(w - 0.05 - (z - 2.0) * 0.1) - 0.04, 2.03 - z, z - 2.28 - 0.24 * h2(k + i * 9, p, 97), ab(u - c) - half); }, TIMBER, c - half, -0.05, 2.0, c + half, 0.2, 2.55);
    if (r < 0.22) adit(put, c, p);
    else if (r < 0.42) {
      // LAGGING: boards spiked across between the posts, some gone
      put((u, w, z) => { const k = Math.floor(z / 0.24), g = z - (k + 0.5) * 0.24, t = (h2(k, i, 98) - 0.5) * 0.07; return h2(k, i, 99) < 0.2 ? 0.08 : mx(ab(u - c) - half - 0.02, ab(w - 0.08) - 0.035, ab(g - (u - c) * t) - 0.1) * 0.9; }, TIMBER, c - half, 0, 0.05, c + half, 0.16, 1.72);
    } else if (r < 0.62) caveIn(face, p, c);
    else if (r < 0.74) {
      // PICKS AND SHOVELS that lean where they were left
      for (const [q, k] of [[-0.5, 0], [-0.1, 1], [0.42, 0]]) {
        const u0 = c + q, t = (q > 0 ? -1 : 1) * 0.13, K = 0.76;
        put((u1, w1, z1) => { const u = u0 + (u1 - u0) / K, w = w1 / K, z = z1 / K; return K * mn(capsule(u, w, z, [u0, 0.42, 0.02], [u0 + t, 0.1, 1.42], 0.03, 0.03), k ? mx(ab(u - u0) - 0.13, ab(w - 0.42 + z * 0.3) - 0.025, z - 0.34) : mx(ab(z - 1.4 + (u - u0 - t) * (u - u0 - t) * 0.7) - 0.045, ab(u - u0 - t) - 0.38, ab(w - 0.1) - 0.045)); }, (_u, _w, z) => (k ? z < 0.27 : z > 0.85) ? IRON : TIMBER, u0 - 0.4, 0, 0, u0 + 0.42, 0.4, 1.15);
      }
    } else if (r < 0.86) {
      // THE CULT HAS BEEN HERE: a hanging nailed over the rock
      hanging(put, c, p, 0.44, 1.8, 0.42);
    }
  }
}
/** The same things, `K` as large, about the foot of the wall at `c`. */
const smaller = (put: Put, c: number, K: number): Put => (f, m, u0, w0, z0, u1, w1, z1, safe) => put((u, w, z) => f(c + (u - c) / K, w / K, z / K) * K, typeof m === 'number' ? m : (u, w, z) => (m as F3)(c + (u - c) / K, w / K, z / K), c + (u0 - c) * K, w0 * K, z0 * K, c + (u1 - c) * K, w1 * K, z1 * K, safe);
/** A drift boarded shut: the black mouth of it, three boards nailed over. */
function adit(put0: Put, c: number, p: number): void {
  const put = smaller(put0, c, 0.8);
  const mouth = (u: number, z: number): number => mx(ab(u) - 0.86 + z * 0.12, z - 1.86 + ab(u) * 0.25);
  put((u, w, z) => mx(ab(mouth(u - c, z) - 0.1) - 0.1, ab(w - 0.08) - 0.12, -z), TIMBER, c - 1.1, -0.1, 0, c + 1.1, 0.22, 2.1);
  put((u, w, z) => mx(mouth(u - c, z), w - 0.012, -w - 0.4), (_u, _w, _z) => MIST, c - 0.9, -0.4, 0, c + 0.9, 0.02, 1.9);
  for (const [z0, t, l] of [[0.62, 0.16, 1.08], [1.08, -0.22, 1.12], [1.48, 0.07, 0.98]]) put((u, w, z) => mx(ab(u - c) - l, ab(w - 0.24) - 0.035, ab(z - z0 - (u - c) * t) - 0.1), TIMBER, c - 1.15, 0.18, z0 - 0.4, c + 1.15, 0.3, z0 + 0.4);
  void p;
}
/** Rock come down between two posts: big broken pieces, the largest at its foot. */
function caveIn(face: 'x' | 'y', p: number, c: number): void {
  const put = putOn(face, p);
  for (let i = 0; i < 17; i++) {
    const s = Math.round(c * 7 + p * 3) + i * 5, r = 0.27 - i * 0.008, u0 = c + (h2(s, 1) - 0.5) * (1.8 - i * 0.075), w0 = 0.08 + h2(s, 2) * 0.32, z0 = i < 7 ? r * 0.5 : 0.24 + (i - 7) * 0.12;
    rock(put, u0, w0, z0, r, s);
  }
}
/** One broken block. */
function rock(put: Put, u0: number, w0: number, z0: number, r: number, s: number, m = ROCK): void {
  const an = h2(s, 3) * 3, ca = Math.cos(an), sa = Math.sin(an), t = (h2(s, 4) - 0.5) * 0.9, q = (h2(s, 5) - 0.5) * 0.9;
  put((u, w, z) => { const a = (u - u0) * ca + (w - w0) * sa, b = (w - w0) * ca - (u - u0) * sa, h = z - z0; return mx(ab(a) - r, ab(b) - r * 0.76, ab(h + a * t) - r * 0.62, ab(a + b * 0.7 + h * q) - r * 1.06, ab(b - a * 0.4 - h * 0.6) - r * 0.92) * 0.8; }, m, u0 - r * 1.3, w0 - r * 1.3, mx(0, z0 - r * 1.2), u0 + r * 1.3, w0 + r * 1.3, z0 + r * 1.2);
}
/** OXBLOOD, the shrieking skull on it in bone-pale paint worn thin; it hangs from its rod in heavy folds, sags between its rings, its foot torn. */
function hanging(put: Put, c: number, p: number, half: number, top: number, foot: number): void {
  const s = Math.round(c * 5 + p), plain = half > 0.8 && h2(s, 9) < 0.25, zc = foot + (top - foot) * 0.58, k = mn(half * 1.75, (top - foot) / 1.62), n = 2 + Math.floor(half * 2.2);
  // (the folds: from the rings down, each its own depth, running together as they fall)
  const fold = (u: number, z: number): number => { const q = (u - c) / half, y = (top - z) / (top - foot), g = q * n * (1 - 0.22 * y) + 0.35 * Math.sin(y * 2.6 + s) + s * 0.37; return (ab((((g % 1) + 1) % 1) - 0.5) * 2) * (0.55 + 0.45 * Math.sin(Math.floor(g) * 7 + s)); };
  const wave = (u: number, z: number): number => 0.09 + (0.05 + 0.13 * mn(1, (top - z) * 0.9)) * fold(u, z) * mn(1, half * 1.1);
  const sag = (u: number): number => 0.13 * (1 - ab(2 * ((((u - c) / half + 1) * n * 0.5) % 1) - 1));
  put((u, w, z) => { const g = Math.floor((u - c) * 6 + 40); return mx(ab(u - c) - half + 0.05 * h2(Math.floor(z * 5), s, 1) + 0.05 * mn(1, top - z), ab(w - wave(u, z)) - 0.024, z - top + sag(u), foot + 0.34 * h2(g, s, 2) * h2(g, s, 3) + (h2(g, s, 4) < 0.22 ? 0.5 : 0) - z, 0.09 - Math.hypot((u - c - half * 0.55 * (h2(s, 12) - 0.5)) * 1.5, z - foot - 0.55 - 0.3 * h2(s, 13)) - (h2(s, 14) < 0.5 ? 1 : 0)) * 0.6; },
    (u, w, z) => {
      if (ab(z - top + 0.2) < 0.03) return BONE;
      if (plain) return ab(ab(u - c) - half * 0.72) < 0.035 || ab(z - foot - 0.75) < 0.04 ? BONE : CLOTH;
      // (the cloth's folds carry the paint with them; in the depth of a fold and where hands have been it is gone)
      const m = shriek((u - c + (w - 0.15) * 0.35) / k, (z - zc) / k);
      return m === 0 || (m === 1 && facet(u * 5, z * 5, 174 + s) > (half < 0.6 ? 0.9 : 0.72)) ? CLOTH : m === 2 ? DARK : fold(u, z) > 0.5 ? PALE : BONE;
    }, c - half - 0.05, 0, foot - 0.02, c + half + 0.05, 0.36, top + 0.02);
  put((u, w, z) => mn(mx(ab(u - c) - half - 0.14, oct(w - 0.13, z - top, 0.045)), Math.hypot(ab(u - c) - half - 0.14, w - 0.13, z - top) - 0.075), IRON, c - half - 0.25, 0, top - 0.1, c + half + 0.25, 0.25, top + 0.1);
}
function templeBays(face: 'x' | 'y', p: number, a: number, b: number): void {
  const put = putOn(face, p), n = mx(1, Math.round((b - a) / 2.5)), wide = (b - a) / n, mid = (a + b) / 2, half = (b - a) / 2, T = A.onFace(face, p);
  const high = (u: number): number => { const q = mx(a, mn(b - 1, Math.floor(u))); return face === 'y' ? A.wallHeight(q, p - 1) : A.wallHeight(p - 1, q); };
  put((u, w, z) => mx(ab(u - mid) - half, w - 0.1 + mx(0, z - 0.14) * 0.7, -w - 0.3, z - 0.26), (u, _w, z) => blocks(u, z), a, 0, 0, b, 0.12, 0.26);
  // (as many braziers as there were, and there: their light is the hall's)
  const n0 = mx(1, Math.round((b - a) / 3.9)), low = (c: number): boolean => mn(high(c - 0.5), high(c + 0.5)) + 0.18 < 2.6, old = (i: number): number => a + ((i + 1) * (b - a)) / n0;
  const burns = lampPosts(row(n - 1, (i) => a + (i + 1) * wide), (k) => !low(a + (k + 1) * wide), row(n0 - 1, old), (i) => !low(old(i)) && h2(i + 1, p, 104) < 0.72);
  for (let i = 0; i <= n; i++) {
    const c = a + i * wide, top = mn(high(c - 0.5), high(c + 0.5)) + 0.18;
    if (top < 2.6 || i === 0 || i === n) continue;
    // (a pilaster, broad below, its head a collar of teeth)
    put((u, w, z) => { const g = ab(u - c); return mn(mx(g - 0.19 + z * 0.008, w - 0.17 + z * 0.008, -w - 0.2, z - top), mx(g - 0.26, w - 0.23, -w - 0.2, z - 0.3), mx(g - 0.24, w - 0.22, -w - 0.2, ab(z - top + 0.17) - 0.09), mx(ab((((u - c) / 0.12 + 40.5) % 1) - 0.5) * 0.12 - 0.013 - (z - top + 0.42) * 0.3, g - 0.22, w - 0.2, -w, ab(z - top + 0.35) - 0.09)); }, (u, _w, z) => blocks(u - c + 0.31, z, 0.62), c - 0.28, 0, 0, c + 0.28, 0.26, top);
    if (burns.has(i - 1)) {
      put((u, w, z) => mn(mx(ab(u - c) - 0.032, ab(w - 0.34) - 0.2, ab(z - 1.53 - (w - 0.3) * 0.3) - 0.032), mx(oct(u - c, w - 0.56, 0.14 - mx(0, 1.71 - z) * 0.6), ab(z - 1.66) - 0.07)), IRON, c - 0.2, 0.1, 1.4, c + 0.2, 0.75, 1.74, true);
      const [lx, ly] = face === 'y' ? [c, p + 0.56] : [p + 0.56, c];
      const c0 = old(burns.get(i - 1)!), [ox, oy] = face === 'y' ? [c0, p + 0.68] : [p + 0.68, c0];
      lampAt(lx, ly, 1.84, 7, 1.05, { fall: 4.6, sort: FIRE }, ox, oy);
    }
  }
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * wide, r = h2(Math.round(c * 2), p, 101), top = high(c);
    if (top < 2.65) continue;
    // (never the same in two bays side by side)
    const turn = (i + Math.floor(h2(Math.round(a), p, 105) * 2)) % 2 === 0;
    if (turn) {
      // (HANGINGS, two side by side or one: each as wide as a man)
      const two = wide > 2.2 && r < 0.6, h0 = 0.4 * (0.92 + 0.2 * h2(i, p, 106)), z1 = 2.35 - 0.15 * h2(i, p, 107), z0 = 0.62 + 0.25 * h2(i, p, 108);
      if (two) { hanging(put, c - 0.5, p, h0, z1, z0); hanging(put, c + 0.5, p, h0, z1, z0 + 0.12); } else if (r < 0.9) hanging(put, c, p, h0 * 1.1, z1, z0);
    } else if (r < 0.8) {
      // A NICHE, and in it one of his, bowed, a man's height on a low block; a frame of black stone round it
      const nw = 0.5, H = 2.12, flip = face === 'x' ? -1 : 1, K = 1.42;
      const arch = (u: number, z: number): number => mx(ab(u - c) - nw + mx(0, z - H + 0.36) * 0.6, z - H);
      A.carve(T((u, w, z) => mx(arch(u, z), -w - 0.52, 0.2 - z)), A.faceBox(face, p, c - nw - 0.1, -0.6, 0.1, c + nw + 0.1, 0.2, H));
      put((u, w, z) => mx(ab(arch(u, z) - 0.05) - 0.05, ab(w - 0.02) - 0.05, 0.2 - z), (u, _w, z) => blocks(u + z * 0.3, z, 0.9), c - nw - 0.12, -0.04, 0.2, c + nw + 0.12, 0.08, H + 0.12);
      put((u, w, z) => mn(mx(ab(u - c) - 0.44, ab(w + 0.2) - 0.28, z - 0.34), bowed(((u - c) * flip) / K, (w + 0.24) / K, (z - 0.33) / K) * K * 0.93), STONE, c - 0.5, -0.52, 0, c + 0.5, 0.35, 1.85);
    }
  }
  // (a ledge runs along at the height the temple's walls had: above it plain courses)
  // (none by the threshold, where the wall is cut away)
  const cut = (u: number): boolean => { const [x, y] = face === 'y' ? [u, p] : [p, u]; return ways0.some((q) => ab((q.alongX ? x : y) - q.a - 1.5) < 7.2 && ab((q.alongX ? y : x) - q.line - 0.5) < 3.4); };
  for (let i = 0; i < n; i++) if (![0, 0.5, 1].some((k) => cut(a + (i + k) * wide) || high(a + (i + k) * wide - (k === 1 ? 0.1 : 0)) < 2.7)) put((u, w, z) => mx(ab(u - a - (i + 0.5) * wide) - wide / 2, w - 0.1 + mx(0, 2.5 - z) * 0.8, -w - 0.2, ab(z - 2.5) - 0.07), (u, _w, z) => (z > 2.54 ? EDGE : blocks(u, z)), a + i * wide, 0, 2.42, a + (i + 1) * wide, 0.12, 2.58);
}

// --- ways through ---
/** THE THRESHOLD. (T: `line` the wall's row, `a` the way's first tile.) The carved front stands over the way; the giants stand in the pit. */
type Way = { alongX: boolean; a: number; line: number; temple: 1 | -1 };
const SKULL = 2.35;
function threshold(t: Way): void {
  const c = t.a + 1.5, p = t.line + 0.5;
  // (v along the wall, w toward the temple)
  const L = (g: F3): F3 => (t.alongX ? (x, y, z) => g(x - c, y - p, z) : (x, y, z) => g(-(y - c), x - p, z));
  const B = (v0: number, w0: number, z0: number, v1: number, w1: number, z1: number): number[] => (t.alongX ? [c + v0, p + w0, z0, c + v1, p + w1, z1] : [p + w0, c - v1, z0, p + w1, c - v0, z1]);
  const put = (f: F3, m: A.Obj['m'], b: number[], dv: number, dd = 0, safe = false): void => { A.add({ f: L(f), m: typeof m === 'number' ? m : L(m), box: B(b[0], b[1], b[2], b[3], b[4], b[5]), stand: true, lampSafe: safe, d: c + p + (t.alongX ? dv : -dv) + dd }); };
  const hole = (v: number, z: number): number => mx(ab(v) - 1.5 + mx(0, z - 1.9) * 0.55, z - 2.75), zs = 4.25;
  // ONE GIANT, ALONE, on the far side, where he is seen whole; on the near side nothing that would hide him: the wall goes down to a stump
  const near = t.alongX ? 1 : -1, far = -near, cut = (v0: number, v1: number, w0: number, w1: number, z0: number): void => A.carve(L((v, w, z) => mx(v0 - v * far, v * far - v1, w0 - w, w - w1, z0 - z)), B(mn(v0 * far, v1 * far), w0, 0, mx(v0 * far, v1 * far), w1, 7.4));
  cut(1.55, 5.45, -0.62, 0.62, 0.02);
  cut(2.2, 5.6, 0.45, 2.75, 0.9);
  cut(-7, -1.95, -0.62, 0.62, 2);
  cut(-5.6, -2.2, 0.45, 2.75, 0.5);
  put((v, w, z) => { const a = ab(v), g = burst(v / SKULL, (z - zs) / SKULL) * SKULL; return mn(mx(a - 1.95 + z * 0.02, ab(w + 0.12) - 0.42, z - 4.72, -hole(v, z), mn(0.03 - g, w - 0.15)), mx(v * far - 5.1, 1.6 - v * far, ab(w + 0.44) - 0.14, z - 4.72)); }, (v, w, z) => blocks(ab(v) > 1.9 && ab(w + 0.44) > 0.16 ? w : v, z), [far > 0 ? -2 : -5.12, -0.62, 0, far > 0 ? 5.12 : 2, 0.62, 4.72], 0, -0.6);
  // (THE LINTEL: one stone, broken off short on the near side; all its weight is on his neck; cracked where the skull was let into it)
  put((v, w, z) => { const q = v * far - 1.5, g = burst(v / SKULL, (z - zs) / SKULL) * SKULL; return mx(ab(q) - 3.95 + 0.3 * facet(z * 1.7, w * 2 + v, 175), ab(w - 0.12) - 0.68 + mx(0, z - 5.5) * 0.5, ab(z - 5.25) - 0.52, mn(0.035 - g, w - 0.66), -mx(ab(z - 5.5) - 0.045, 0.72 - w)); }, STONE, [far > 0 ? -2.5 : -5.5, -0.6, 4.72, far > 0 ? 5.5 : 2.5, 0.82, 5.78], 0, 0.2);
  put((v, w, z) => skull3(v / SKULL, (w - 0.62) / SKULL, (z - zs) / SKULL, t.alongX ? 1 : -1) * SKULL, PALE, [-1.25, 0.2, zs - 2.1, 1.25, 1.75, zs + 1.6], 0, 0.7);
  put((v, w, z) => core(v / SKULL, (w - 0.62) / SKULL, (z - zs) / SKULL, t.alongX ? 1 : -1) * SKULL, (v, w, z) => (lit(v / SKULL, (w - 0.62) / SKULL, (z - zs) / SKULL, t.alongX ? 1 : -1) ? COAL : PIT), [-0.9, 0.1, zs - 0.8, 0.9, 1.2, zs + 1.0], 0, 0.65);
  put((v, w, z) => mx(throat(v / SKULL, (z - zs) / SKULL) * SKULL - 0.06, ab(w - 0.42) - 0.2), (v, _w, z) => (ember(v / SKULL, (z - zs) / SKULL) ? COAL : PIT), [-1.05, 0.2, zs - 1.75, 1.05, 0.64, zs + 0.45], 0, 0.6);
  const v0 = far * GIANT;
  put((v, w, z) => bearer((v - v0) * far, w, z), (_v, w, z) => (z > 3.3 && w > 0.6 && z < 4.7 ? FACE : DUST), [v0 - 2.0, -0.6, 0, v0 + 2.0, 1.9, 5.7], far * GIANT, 0.4, true);
  // (what lights him from below: the bowl of fire at his foot (`a low bowl`, on the way's far side), and before him what it throws up)
  const [lx, ly] = t.alongX ? [c + v0 - far * 0.9, p + 1.7] : [p + 1.7, c - v0 + far * 0.9];
  lampAt(lx, ly, 0.7, 7.5, 0.95, { fall: 7, sort: FILL });
  // (and what the room before it throws back on the two faces, the bone's and his)
  for (const [q, out, up, k] of [[near * 0.7, 2.0, 1.7, 0.7], [far * 2.2, 3.1, 2.3, 0.85]]) { const [kx, ky] = t.alongX ? [c + q, p + out] : [p + out, c - q]; lampAt(kx, ky, up, 4.6, k, { fall: 4, sort: FILL }); }
  const [dx, dy] = t.alongX ? [c + v0 - far * 1.1, p + 0.8] : [p + 0.8, c - v0 + far * 1.1];
  dust = [dx, dy, 4.4];
}
let dust: number[] = [];
/** THE GIANT WHO BEARS IT: a man of stone on one knee, the lintel across his neck, both hands up against it, his face turned to whoever looks at him
 *  and his eyes shut; a crack goes through his shoulder. (u outward from the way, w toward the temple; his neck at 4.72.) */
const GIANT = 3.5;
function bearer(u: number, w: number, z: number): number {
  const a = ab(u);
  // (the inner leg set up before him, its foot flat; on the other he kneels, its shin behind him)
  let d = mn(mx(ab(u + 0.72) - 0.27, ab(w - 0.55) - 0.46, z - 0.3 + mx(0, w - 0.5) * 0.28), capsule(u, w, z, [-0.7, 0.34, 0.25], [-0.74, 0.74, 1.85], 0.23, 0.34), capsule(u, w, z, [-0.74, 0.74, 1.88], [-0.15, 0.0, 1.75], 0.35, 0.5));
  d = mn(d, capsule(u, w, z, [0.25, 0.05, 1.75], [0.85, 0.66, 0.4], 0.52, 0.38), capsule(u, w, z, [0.85, 0.6, 0.34], [1.0, -0.5, 0.24], 0.33, 0.24));
  // (a cloth about his hips, one end of it hanging between his knees)
  d = mn(d, mx(a - 0.72, ab(w - 0.06) - 0.5, ab(z - 1.78) - 0.3), mx(ab(u - 0.02) - 0.26, ab(w - 0.5 - (1.6 - z) * 0.08) - 0.06 - 0.02 * Math.sin(u * 30), ab(z - 1.2) - 0.55 - 0.1 * h2(Math.floor(u * 9 + 40), 2, 176)));
  // (the trunk, a wedge that leans out from the hips; breastbone, breast, the arch of the ribs cut in it)
  const lean = 0.02 + mx(0, z - 1.8) * 0.17, q = w - lean;
  d = mn(d, mx(a - 0.6 - mx(0, z - 2.0) * 0.36, ab(q) - 0.44 - mx(0, z - 2.2) * 0.06, a * 0.6 + q * 0.8 - 0.68 - mx(0, z - 2.3) * 0.19, 1.8 - z, z - 4.5 + a * 0.2, mn(0.03 - a, q - 0.4), mn(0.026 - ab(z - 3.18 + a * 0.22), q - 0.3), mn(0.022 - ab(z - 2.5 - a * 0.55), q - 0.3)) * 0.85);
  // (the shoulders, the arms, the hands flat against the stone)
  d = mn(d, Math.hypot(a - 1.2, w - 0.45, z - 4.02) - 0.47, capsule(a, w, z, [1.25, 0.48, 3.95], [1.62, 0.92, 3.4], 0.33, 0.27), capsule(a, w, z, [1.62, 0.92, 3.4], [1.22, 1.0, 4.72], 0.28, 0.17));
  d = mn(d, mx(ab(a - 1.16) - 0.25, ab(w - 0.93) - 0.14, ab(z - 5.02) - 0.32, mn(0.016 - ab(((a - 0.9) / 0.125 % 1) * 0.125 - 0.0625), w - 0.98)));
  // (THE CRACK through his shoulder, down into the breast)
  d = mx(d, -mx(ab(u + 0.95 + (z - 3.7) * -0.42 + 0.07 * (ab(((z * 3.1) % 1) - 0.5) * 4 - 1)) - 0.035 - 0.03 * mx(0, z - 3.4), 3.0 - z, 0.1 - w));
  // THE HEAD, pressed forward from under the stone and turned to us: bald, a heavy brow, the eyes shut, a beard in locks
  d = mn(d, capsule(u, w, z, [0, 0.42, 4.3], [-0.08, 0.95, 4.02], 0.44, 0.36));
  const cu = u + 0.12, cw = w - 1.12, hx = cu * 0.79 + cw * 0.61, hy = cw * 0.79 - cu * 0.61, f = hy * 0.97 + (z - 3.95) * 0.24, h = (z - 3.95) * 0.97 - hy * 0.24, b = ab(hx);
  let k = mx((Math.hypot(b / 0.42, f / 0.46, (h - 0.02) / 0.5) - 1) * 0.4, b - 0.37);
  k = mx(k, -mx(Math.hypot((b - 0.17) / 0.13, (h + 0.03) / 0.1) * 0.1 - 0.1, 0.27 - f));
  k = mn(k, Math.hypot((b - 0.17) / 1.35, (f - 0.3) / 0.8, h + 0.015) - 0.068, capsule(b, f, h, [0.03, 0.44, 0.1], [0.32, 0.32, 0.11], 0.055, 0.055), capsule(b, f, h, [0, 0.45, 0.06], [0, 0.52, -0.16], 0.045, 0.075), mx(ab(b - 0.41) - 0.045, ab(f + 0.02) - 0.08, ab(h + 0.02) - 0.13));
  k = mn(k, mx(b - 0.33 - mn(0, h + 0.36) * 0.3, f - 0.44 + 0.03 * Math.sin(hx * 30) - mn(0, h + 0.3) * 0.1, -0.05 - f, h + 0.235, -0.92 - h + b * 0.8) * 0.85);
  return mn(d, k) * 0.82;
}

const HOLE = 0.5;
/** A doorway in a wall a tile thick: heavy timber in the mine, black stone in the temple. */
function doorway(alongX: boolean, tx: number, ty: number, black: boolean): void {
  const X = tx + 0.5, Y = ty + 0.5, m0 = black ? STONE : TIMBER, top = black ? 2.4 : 2.15, KZ = 0.89;
  const L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z / KZ) * KZ : (x, y, z) => g(y - Y, x - X, z / KZ) * KZ), m: F3 | number = black ? (x: number, y: number, z: number) => blocks(alongX ? x - X : y - Y, z, 0.6) : m0;
  const B = (v0: number, v1: number, z0: number, z1: number): number[] => (alongX ? [X + v0, Y - 0.6, z0, X + v1, Y + 0.6, z1] : [X - 0.6, Y + v0, z0, X + 0.6, Y + v1, z1]);
  for (const s of [-1, 1]) A.add({ f: L((v, w, z) => (black ? mx(ab(v * s - 0.68) - 0.19, ab(w) - 0.42 + z * 0.02, z - top / KZ) : mn(mx(ab(v * s - 0.62) - 0.125, ab(w) - 0.24, z - top / KZ), mx(ab(v * s - 0.66) - 0.19, ab(w) - 0.32, z - 0.11)))), m, stand: true, d: X + Y + s * 0.6, box: s < 0 ? B(-1, -HOLE + 0.02, 0, top) : B(HOLE - 0.02, 1, 0, top) });
  A.add({ f: L((v, w, z) => mn(mx(ab(v) - 1.04, ab(w) - (black ? 0.48 : 0.28), ab(z - 2.13) - 0.15), black ? mx(shriek(v / 0.62, (z - 2.18) / 0.62) === 1 ? -0.1 : 0.1, ab(w) - 0.54, ab(v) - 0.32) : 9)), m: (x, y, z) => (black && ab(alongX ? y - Y : x - X) > 0.51 ? BONE : typeof m === 'number' ? m : m(x, y, z)), stand: true, d: X + Y + 0.3, box: B(-1.05, 1.05, 1.5, 2.45) });
}
type Things = Parameters<typeof A.add>[0][];
function leaf(alongX: boolean, tx: number, ty: number, open: number, black: boolean): Things {
  const X = tx + 0.5, Y = ty + 0.5, an = open * 1.42, ca = Math.cos(an), sa = Math.sin(an);
  const to = (x: number, y: number): [number, number] => { const v = (alongX ? x - X : y - Y) + HOLE, w = -(alongX ? y - Y : x - X); return [v * ca + w * sa - HOLE, -v * sa + w * ca]; };
  const f: F3 = (x, y, z0) => { const z = z0 / 0.89, [v, w] = to(x, y), o = mx(ab(v) - HOLE + 0.01, z - 1.97, 0.02 - z); return mn(mx(o, ab(w) - 0.05), mx(o, ab(w) - 0.08, mn(ab(z - 0.42), ab(z - 1.55)) - 0.05), mx(ab(Math.hypot(v - 0.3, z - 1.0) - 0.06) - 0.018, ab(w) - 0.09)) * 0.85; };
  const m: F3 = (x, y, z0) => { const z = z0 / 0.89, [v, w] = to(x, y); return ab(w) > 0.056 || mn(ab(z - 0.42), ab(z - 1.55)) < 0.05 ? IRON : black ? STONE : ab(((v / 0.18 + 20) % 1) - 0.5) > 0.44 ? IRON : TIMBER; };
  return [{ f, m, stand: true, d: X + Y - 0.7 * open - 0.05, box: [X - 1.1, Y - 1.1, 0, X + 0.6, Y + 0.6, 1.78] }];
}
/** (how high a gate of three tiles is, of what it was first drawn: today's bars are 70 dots, his whole gate about 170) */
const GZ = 0.87, HZ = 0.72;
/** A gate three tiles wide: its frame (timber set in the mine; black stone in the temple; HIS OWN: higher, the shriek over it, its mouth his pink). */
const gateHole = (v: number, z: number, his: boolean): number => mx(ab(v) - 1.5 + (his ? mx(0, z - 2.1) * 0.6 : 0), z - (his ? 3.3 : 2.35));
function gate(alongX: boolean, X: number, Y: number, black: boolean, his: boolean): void {
  const Z = his ? HZ : GZ, L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z / Z) : (x, y, z) => g(-(y - Y), x - X, z / Z));
  const B = (v0: number, w0: number, z0: number, v1: number, w1: number, z1: number): number[] => (alongX ? [X + v0, Y + w0, z0 * Z, X + v1, Y + w1, z1 * Z] : [X + w0, Y - v1, z0 * Z, X + w1, Y - v0, z1 * Z]);
  const put = (f: F3, m: A.Obj['m'], v0: number, w0: number, z0: number, v1: number, w1: number, z1: number, d: number): void => { A.add({ f: L((v, w, z) => f(v, w, z) * Z), m: typeof m === 'number' ? m : L(m), box: B(v0, w0, z0, v1, w1, z1), stand: true, d: X + Y + d }); };
  const m: A.Obj['m'] = black ? (v, _w, z) => blocks(v, z * Z) : TIMBER, top = his ? 4.0 : 2.4;
  for (const s of [-1, 1]) {
    const v0 = s * (his ? 1.9 : 1.7), d = alongX ? v0 : -v0;
    if (his) {
      put((v, w, z) => { const g = ab(v - v0); return mn(mx(g - 0.37 + z * 0.012, ab(w) - 0.42 + z * 0.012, z - top), mx(g - 0.45, ab(w) - 0.52, z - 0.34), mx(g - 0.4, ab(w) - 0.46, ab(z - 3.2) - 0.07)); }, (v, w, z) => blocks(ab(v - v0) > 0.33 ? w : v - v0, z * Z, 0.5), v0 - 0.46, -0.54, 0, v0 + 0.46, 0.54, top, d);
      // (before each jamb one of his, bowed)
      put((v, w, z) => mn(mx(ab(v - v0) - 0.36, ab(w - 0.62) - 0.32, z * Z - 0.2), bowed((v - v0) / 1.4, (w - 0.52) / 1.4, (z * Z - 0.19) / 1.4) * 1.3), STONE, v0 - 0.45, 0.2, 0, v0 + 0.45, 1.2, 1.62 / Z, d + 0.6);
    } else put((v, w, z) => mn(mx(ab(v - v0) - 0.18, ab(w) - (black ? 0.4 : 0.22), z - top), mx(ab(v - v0) - 0.25, ab(w) - 0.44, z - 0.15)), m, v0 - 0.4, -0.5, 0, v0 + 0.4, 0.5, top, d);
  }
  if (his) {
    // (a head of black stone, stepped, and the skull on it, hanging into the way)
    const k = 1.5, zs = 4.62; // (the skull keeps its shape: it is k tall and k wide, whatever the gate's own height)
    put((v, w, z) => { const g = burst(v / k, ((z - zs) * Z) / k) * k; return mx(mn(mx(ab(v) - 2.28, z - 4.25), mx(ab(v) - 1.72, z - 4.65), mx(ab(v) - 1.3, z - 5.05), mx(ab(v) - 0.88, z - 5.45)), ab(w) - 0.5, 2.0 - z, -gateHole(v, z, true), mn(0.022 - g, w - 0.36)); }, (v, _w, z) => blocks(v, z * Z), -2.3, -0.52, 1.9, 2.3, 0.52, 5.5, 0.3);
    put((v, w, z) => mx(throat(v / k, ((z - zs) * Z) / k) * k - 0.06, ab(w - 0.46) - 0.12), (v, _w, z) => (ember(v / k, ((z - zs) * Z) / k) ? COAL : PIT), -1, 0.3, zs - 1.7, 1, 0.6, zs + 0.4, 0.5);
    put((v, w, z) => skull3(v / k, (w - 0.54) / k, ((z - zs) * Z) / k, alongX ? 1 : -1) * k, PALE, -0.9, 0.2, zs - 2.0, 0.9, 1.4, zs + 1.45, 0.6);
    put((v, w, z) => core(v / k, (w - 0.54) / k, ((z - zs) * Z) / k, alongX ? 1 : -1) * k, (v, w, z) => (lit(v / k, (w - 0.54) / k, ((z - zs) * Z) / k, alongX ? 1 : -1) ? COAL : PIT), -0.8, 0.1, zs - 0.7, 0.8, 1.2, zs + 0.9, 0.55);
    // (its candles, on the sill of either jamb, light it from below)
    for (const s of [-1, 1]) { const [x, y] = alongX ? [X + s * 1.9, Y + 1.0] : [X + 1.0, Y - s * 1.9]; void x; void y; }
  } else put((v, w, z) => mx(ab(v) - 2.05, ab(w) - (black ? 0.44 : 0.26), ab(z - 2.52) - 0.16), m, -2.25, -0.5, 2.3, 2.25, 0.5, 2.8, 0.25);
}
function bars(alongX: boolean, X: number, Y: number, open: number, his: boolean): Things {
  const Z = his ? HZ : GZ, H = (his ? 3.3 : 2.4) * Z, g = open * (H - 0.2);
  const f = (v: number, w: number, z0: number): number => {
    if (gateHole(v, z0 / Z, his) > 0.02) return 0.3;
    const z = z0 - g, u = ab(((v / 0.27 + 40.5) % 1) - 0.5) * 0.27, h = ab((((z - 0.16) / 0.42 + 40.5) % 1) - 0.5) * 0.42;
    return mx(mn(mx(u - 0.036, ab(w) - 0.05, 0.02 - z), mx(h - 0.033, ab(w) - 0.04, 0.24 - z), mx(u - 0.062 + mx(0, 0.18 - z) * 0.38, ab(w) - 0.07, z - 0.2, -z)), 0.02 - z0);
  };
  return [{ f: alongX ? (x, y, z) => f(x - X, y - Y, z) : (x, y, z) => f(-(y - Y), x - X, z), m: IRON, stand: true, d: X + Y, box: alongX ? [X - 1.5, Y - 0.1, 0, X + 1.5, Y + 0.1, H] : [X - 0.1, Y - 1.5, 0, X + 0.1, Y + 1.5, H] }];
}
/** THE TEMPLE'S OWN DOOR in the threshold: two leaves of black stone, the shriek across both; they slide apart into the front. */
function templeDoor(t: Way, open: number): Things {
  const c = t.a + 1.5, p = t.line + 0.5;
  return [-1, 1].map((s) => {
    const f = (v: number, w: number, z: number): number => { const q = v * s - open * 1.42; return mx(-q + 0.012, q - 1.5, ab(w) - 0.13, z - 2.72, ab(v) - 1.5 + mx(0, z - 1.9) * 0.55, -mx(shriek((s * q) / 1.75, (z - 1.45) / 1.75) === 1 ? -0.1 : 0.1, 0.09 - w)); };
    const m = (v: number, w: number, z: number): number => (w > 0.05 && w < 0.12 && shriek((v - s * open * 1.42) / 1.75, (z - 1.45) / 1.75) === 1 ? PALE : blocks(v * s - open * 1.42 + 1, z));
    return { f: t.alongX ? (x: number, y: number, z: number) => f(x - c, y - p, z) : (x: number, y: number, z: number) => f(-(y - c), x - p, z), m: t.alongX ? (x: number, y: number, z: number) => m(x - c, y - p, z) : (x: number, y: number, z: number) => m(-(y - c), x - p, z), stand: true, d: c + p - 0.1, box: t.alongX ? [c - 1.5, p - 0.15, 0, c + 1.5, p + 0.15, 2.75] : [p - 0.15, c - 1.5, 0, p + 0.15, c + 1.5, 2.75] };
  });
}
/** THE WAY HE CAME: the hole broken through from the chapel over the mine, candlelight in it, steps of broken rock. (a: its first tile; p the wall's face) */
function mouth(alongX: boolean, a: number, p: number): void {
  const face = alongX ? 'y' : 'x', put = putOn(face, p), T = A.onFace(face, p), c = a + 1.5;
  const hole = (u: number, z: number): number => mx(ab(u - c + 0.12) - 1.5 + 0.35 * facet(z * 1.3, 2, 111), z - 2.3 + ab(u - c) * 0.4 + 0.25 * facet(u * 2.4, 5, 112));
  A.carve(T((u, w, z) => mx(hole(u, z), -w - 1.6, 0.02 - z)), A.faceBox(face, p, c - 1.8, -1.7, 0, c + 1.8, 0.3, 2.9));
  put((u, w, z) => mx(ab(u - c) - 1.5, -w - 3, mn(...[1, 2, 3, 4, 5, 6, 7].map((k) => mx(z - 0.135 * k + 0.04 * facet(u * 1.8, k * 3.3, 117), w + 0.2 + (k - 1) * 0.36)))), ROCK, c - 1.5, -3, 0, c + 1.5, 0, 1.2);
  put((u, w, z) => mx(mx(ab(u - c) - 2.1, w - 0.12 + 0.35 * facet(u * 0.9, z * 0.9, 115), -w - 3.4, 2.0 - z, z - 3.9 + 0.7 * facet(u * 0.8, w * 0.8, 116)), -hole(u, z)) * 0.7, ROCK, c - 2.1, -3.4, 1.9, c + 2.1, 0.12, 3.9);
  put((u, w, z) => mx(ab(u - c) - 2.1, ab(w + 2.6) - 0.8, z - 3.9, -mx(hole(u, z) + 0.2, -w - 3.0)) * 0.8, ROCK, c - 2.1, -3.4, 0, c + 2.1, -1.75, 3.9);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) rock(put, c + s * (1.45 + h2(i, s, 113) * 0.45), 0.1 + 0.12 * h2(i, s, 114), 0.16 + i * 0.22, 0.28 - i * 0.012, Math.round(c) * 9 + i + s * 40);
  const [lx, ly] = face === 'y' ? [c + 0.5, p - 1.5] : [p - 1.5, c + 0.5];
  lampAt(lx, ly, 1.9, 5, 1.5, { fall: 4, sort: 2 });
}

function candles(X: number, Y: number, z0: number): void {
  const s = Math.round(X * 31 + Y * 17), n = 4 + Math.floor(h2(s, 1) * 3), K = 0.62;
  A.add({ f: (x0, y0, z1) => { const x = X + (x0 - X) / K, y = Y + (y0 - Y) / K, z = z0 + (z1 - z0) / K; let q = 9; for (let i = 0; i < n; i++) { const a = x - X - (h2(i, s, 2) - 0.5) * 0.7, b = y - Y - (h2(i, s, 3) - 0.5) * 0.7, h = 0.12 + 0.3 * h2(i, s, 4); q = mn(q, mx(oct(a, b, 0.055), z - z0 - h), mx(oct(a, b, 0.13 - (z - z0) * 0.5), z - z0 - 0.12)); } return q * K; }, m: BONE, stand: true, d: X + Y + 0.4, lampSafe: true, box: [X - 0.45, Y - 0.45, z0 - 0.02, X + 0.45, Y + 0.45, z0 + 0.45] });
  lampAt(X, Y, z0 + 0.36, 6.6, 0.8, { fall: 5, sort: FIRE });
  if (!A.isFloor(Math.floor(X), Math.floor(Y))) CANDLES.add(`${X},${Y}`);
}

// --- what stands on its floors ---
export type Named = [string, number, number, number];
/** How large each thing is of what it was first drawn (today's: a cart 45 dots across, a brazier's bowl 25 high, one of the bowed a man's height). */
const SIZE: Record<string, number> = { cart: 0.7, 'the cart on its side': 0.7, 'a brazier': 0.64, brazier: 0.64, 'the pile of props': 0.75, 'the sump pump': 0.88, 'the winding drum': 0.88, 'a low bowl': 0.72, 'a stump': 0.6, 'the effigy': 0.74, 'the skull standard': 0.72, 'a dropped lantern': 0.75, 'the spilled kibble': 0.75, "a miner's bones": 0.78, body: 0.78 };
let ways0: Way[] = [], gates: [number, number][] = [];
function thing(t: Named): void {
  const [what, X, Y] = t, s = Math.round(X * 31 + Y * 17), d = X + Y, G = A.groundAt(X, Y), black = temple(X, Y);
  // (K: how large, of what it was first drawn: today's size of each)
  const K = what === 'pillar' ? (black ? 0.52 : 0.76) : what === 'brazier' && !black || what === 'a lantern post' ? 0.95 : SIZE[what] ?? (what.startsWith('a cart on') ? SIZE.cart : what.startsWith("the rails' stop") ? 0.8 : 1);
  const put = (f: F3, m: A.Obj['m'], r: number, z1: number, dd = 0, flat = false, safe = false): void => { A.add({ f: (x, y, z) => f((x - X) / K, (y - Y) / K, (z - G) / K) * K, m: typeof m === 'number' ? m : (x, y, z) => (m as F3)((x - X) / K, (y - Y) / K, (z - G) / K), stand: !flat, d: d + dd, lampSafe: safe, box: [X - r * K, Y - r * K, G - 0.02, X + r * K, Y + r * K, G + z1 * K] }); };
  if ((what === 'pillar' || what.endsWith('brazier')) && ways0.some((w) => ab((w.alongX ? X : Y) - w.a - 1.5) < 1.3 && ab((w.alongX ? Y : X) - w.line - 0.5 - w.temple) < 0.7)) return thing([ways0.some((w) => (w.alongX ? X - w.a - 1.5 < 0 : Y - w.a - 1.5 < 0)) ? 'a low bowl' : 'a stump', X, Y, 1]);
  if (what === 'pillar' && ways0.some((w) => ab((w.alongX ? X : Y) - w.a - 1.5) < 4.5 && ab(((w.alongX ? Y : X) - w.line - 0.5) * w.temple - 3.5) < 3)) return thing(['a stump', X, Y, 1]);
  const local: Put = (f, m, u0, w0, z0, u1, w1, z1) => { A.add({ f: (x, y, z) => f((x - X) / K, (y - Y) / K, (z - G) / K) * K, m: typeof m === 'number' ? m : (x, y, z) => (m as F3)((x - X) / K, (y - Y) / K, (z - G) / K), stand: true, d: d, box: [X + u0 * K, Y + w0 * K, G + z0 * K, X + u1 * K, Y + w1 * K, G + z1 * K] }); };
  if (what === 'pillar') {
    if (black) {
      // (black, four-sided, narrowing upward; a collar of teeth; it goes on up into the dark)
      const top = 4.3;
      put((a, b, z) => mn(mx(oct(a, b, 0.47 - z * 0.02), z - top, -mx(mn(ab(a), ab(b)) - 0.09, 0.36 - z * 0.02 - mx(ab(a), ab(b)), ab(z - 2.0) - 1.3)), mx(ab(a) - 0.56, ab(b) - 0.56, z - 0.26), mx(oct(a, b, 0.54), ab(z - 0.4) - 0.1), mx(oct(a, b, 0.42 + mx(0, z - 3.5) * 0.3), 3.45 - z, z - top)), STONE, 0.7, top);
    } else if (h2(s, 1) < 0.34) {
      // (a pillar of the rock left standing when the rest was cut away)
      const top = 2.9;
      put((a, b, z) => mx(oct(a, b, 0.42 + 0.16 * ab(z / top - 0.45)) + 0.2 * facet((a - b) * 1.1 + s, z * 1.0, 121) - 0.05, z - top + 0.5 * facet(a * 2 + s, b * 2, 122)) * 0.75, ROCK, 0.62, top);
    } else {
      const s2 = h2(s, 2) < 0.5 ? 1 : 0, top = 2.7, lit = h2(s, 3) < 0.4;
      put((a0, b0, z) => { const a = s2 ? b0 : a0, b = s2 ? a0 : b0, g = ab(a); return mn(mx(g - 0.17, ab(b) - 0.17, z - top + 0.2, (g + ab(b)) * 0.7071 - 0.215), mx(g - 0.78, ab(b) - 0.16, ab(z - top + 0.12) - 0.14), mx(ab((g - 0.2) - (z - 1.75) * 0.78) - 0.08, ab(b) - 0.09, 1.75 - z, z - top + 0.1) * 0.8, mx(g - 0.28, ab(b) - 0.28, z - 0.13)); }, (_a, _b, z) => (z < 0.13 ? ROCK : TIMBER), 0.8, top + 0.05);
      if (lit) { hang(s2 ? X : X + 0.62 * K, s2 ? Y + 0.62 * K : Y, G + 1.62 * K, s2 ? X : X + 0.62, s2 ? Y + 0.62 : Y); put((a, b, z) => mx(ab((s2 ? b : a) - 0.62) - 0.018, ab(s2 ? a : b) - 0.018, 1.95 - z, z - 2.5), IRON, 0.7, 2.5, 0.05, false, true); }
    }
  } else if (what === 'brazier' && !black || what === 'a lantern post') {
    const s2 = h2(s, 2) < 0.5, q = s2 ? 1 : -1; // (a post with an arm: its lantern hangs over the way)
    put((a, b, z) => mn(mx(ab(a) - 0.09, ab(b) - 0.09, z - 2.15), capsule(a, b, z, [0, 0, 2.02], [0.4 * q, -0.4 * q, 2.1], 0.05, 0.04), capsule(a, b, z, [0, 0, 1.6], [0.25 * q, -0.25 * q, 2.03], 0.035, 0.035), mx(ab(a) - 0.24, ab(b) - 0.24, z - 0.12), mx(ab(ab(a - b) - 0.2) - 0.06, ab(a + b) - 0.1, z - 0.3)), (_a, _b, z) => (z < 0.12 ? ROCK : TIMBER), 0.55, 2.25, 0, false, true);
    hang(X + 0.38 * q * K, Y - 0.38 * q * K, G + 1.72 * K, X + 0.38 * q, Y - 0.38 * q);
  } else if (what === 'a brazier' || what === 'brazier') {
    // (HIS BRAZIERS: a black bowl on the backs of three that kneel)
    put((a, b, z) => mn(mx(oct(a, b, 0.3 - mx(0, 1.06 - z) * 0.7), 0.78 - z, z - 1.1), mx(oct(a, b, 0.36), ab(z - 1.08) - 0.045), mx(oct(a, b, 0.13), z - 0.85), mx(oct(a, b, 0.34 - z * 0.5), z - 0.3)), STONE, 0.42, 1.14, 0, false, true);
    lampAt(X, Y, G + 0.92, 7.2, 1.1, { fall: 5, sort: FIRE });
  } else if (what === 'the great bone heap' || what === 'the long bone heap') {
    const long = what.includes('long');
    for (let i = 0; i < (long ? 38 : 42); i++) {
      const a0 = (h2(s, i) - 0.5) * (long ? 1.7 : 1.15), b0 = (h2(s, i, 1) - 0.5) * (long ? 0.8 : 1.05), z0 = 0.05 + 0.62 * h2(s, i, 2) * mx(0, 1 - Math.hypot(a0 / (long ? 1 : 0.7), b0 / 0.7)), an = h2(s, i, 3) * 6.28, l = 0.2;
      if (i % 3) local((a, b, z) => mn(capsule(a, b, z, [a0 - Math.cos(an) * l, b0 - Math.sin(an) * l, z0], [a0 + Math.cos(an) * l, b0 + Math.sin(an) * l, z0 + 0.08 * h2(s, i, 4)], 0.034, 0.03), Math.hypot(a - a0 + Math.cos(an) * l, b - b0 + Math.sin(an) * l, z - z0) - 0.052), BONE, a0 - 0.5, b0 - 0.5, 0, a0 + 0.5, b0 + 0.5, z0 + 0.3);
      else local((a1, b1, z1) => { const Q = 0.7, a = a0 + (a1 - a0) / Q, b = b0 + (b1 - b0) / Q, z = z0 + (z1 - z0) / Q; return Q * mx(mn(mx(oct(a - a0, b - b0, 0.15), ab(z - z0 - 0.17) - 0.13), box(a, b, z, a0, b0, z0 + 0.03, 0.09, 0.1, 0.06)), -mx(ab(ab(a - a0 - b + b0) - 0.1) - 0.05, 0.05 - (a - a0 + b - b0), ab(z - z0 - 0.17) - 0.05)); }, BONE, a0 - 0.25, b0 - 0.25, 0, a0 + 0.25, b0 + 0.25, z0 + 0.35);
    }
  } else if (what === 'the pile of props') {
    for (let i = 0; i < 6; i++) { const r = Math.floor((i + 0.01) / 3), k = i % 3; local((a, b, z) => mx(ab(a) - 0.85 + 0.12 * h2(s, i), oct(b - (k - 1) * 0.3 - r * 0.12, z - 0.15 - r * 0.27, 0.14)), TIMBER, -0.9, (k - 1) * 0.3 - 0.1 + r * 0.12 - 0.1, 0, 0.9, (k - 1) * 0.3 + 0.32 + r * 0.12, 0.62); }
  } else if (what.startsWith('a cart on') || what === 'the cart on its side') {
    const fell = what.includes('side'), alongY = what.includes('along y') || (fell && h2(s, 5) < 0.5);
    const f = (u: number, w0: number, z0: number): number => { const w = fell ? z0 - 0.42 : w0, z = fell ? 0.62 - w0 : z0; return mn(mx(ab(u) - 0.6 - z * 0.1, ab(w) - 0.36 - z * 0.08, 0.28 - z, z - 0.92, -mx(ab(u) - 0.53 - z * 0.1, ab(w) - 0.29 - z * 0.08, 0.42 - z)), mx(ab(ab(w) - 0.28) - 0.045, Math.hypot(ab(u) - 0.33, z - 0.21) - 0.17), mx(ab(ab(u) - 0.33) - 0.04, ab(w) - 0.34, ab(z - 0.21) - 0.04), mx(ab(ab(u) - 0.3) - 0.04, ab(w) - 0.44, 0.3 - z, z - 0.94, -(ab(w) - 0.34 - z * 0.06))) * 0.9; };
    const m = (u: number, w0: number, z0: number): number => { const w = fell ? z0 - 0.42 : w0, z = fell ? 0.62 - w0 : z0; return z < 0.4 || ab(ab(u) - 0.3) < 0.045 || z > 0.86 || ab(w) > 0.5 ? IRON : TIMBER; };
    put(alongY ? (a, b, z) => f(b, a, z) : (a, b, z) => f(a, b, z), alongY ? (a, b, z) => m(b, a, z) : (a, b, z) => m(a, b, z), 0.95, 1.1);
    if (!fell) for (let i = 0; i < 6; i++) { const u = (h2(s, i, 7) - 0.5) * 0.7, w = (h2(s, i, 8) - 0.5) * 0.36; rock(local, alongY ? w : u, alongY ? u : w, 0.9 + 0.08 * h2(s, i, 9), 0.17, s + i, h2(s, i, 6) < 0.4 ? ORE : ROCK); }
    else for (let i = 0; i < 4; i++) rock(local, 0.5 + h2(s, i, 7) * 0.4, (h2(s, i, 8) - 0.5) * 0.9, 0.1, 0.16, s + i, i % 2 ? ORE : ROCK);
  } else if (what === 'the sump pump' || what === 'the winding drum') {
    put((a, b, z) => mn(mx(ab(a) - 0.55, ab(b) - 0.36, z - 0.24), mx(oct(a + 0.22, b, 0.17), z - 1.15), mx(ab(ab(b) - 0.3) - 0.05, ab(a - 0.2 + (z - 0.24) * 0.1) - 0.09, z - 1.3), capsule(a, b, z, [-0.24, 0, 1.45], [0.75, 0, 1.12], 0.05, 0.04), capsule(a, b, z, [-0.22, 0, 1.1], [-0.22, 0, 1.45], 0.03, 0.03), mx(ab(b) - 0.24, Math.hypot(a - 0.24, z - 0.62) - 0.24), mx(ab(ab(b) - 0.25) - 0.035, Math.hypot(a - 0.24, z - 0.62) - 0.35)), (a, b, z) => (a < 0 && z > 0.24 ? IRON : ab(b) > 0.21 && a > 0 && z > 0.24 && z < 1 ? IRON : TIMBER), 0.85, 1.55);
  } else if (what === 'a low bowl') {
    // (before the threshold, on either hand: a wide bowl of black stone, coals in it)
    put((a, b, z) => mn(mx(oct(a, b, 0.46 - mx(0, 0.5 - z) * 0.5), z - 0.52, -mx(oct(a, b, 0.38), 0.42 - z)), mx(oct(a, b, 0.3), z - 0.14)), (a, b, z) => (z > 0.4 && Math.hypot(a, b) < 0.36 ? ORE : STONE), 0.5, 0.54, 0, false, true);
    lampAt(X, Y, G + 0.56, 3.6, 0.3, { fall: 4, sort: FIRE });
  } else if (what === 'a stump') {
    // (one of the temple's pillars, broken off no higher than his knee: nothing stands before the threshold)
    put((a, b, z) => mn(mx(oct(a, b, 0.42), z - 0.44 - a * 0.2 + b * 0.12 - 0.1 * facet(a * 3 + s, b * 3, 177)), mx(ab(a) - 0.52, ab(b) - 0.52, z - 0.16)), STONE, 0.6, 0.7);
  } else if (what === 'the effigy') {
    put((a, b, z) => mn(mx(oct(a, b, 0.42), z - 0.3), bowed((a - b) * 0.7071 / 2.1, (a + b) * 0.7071 / 2.1, (z - 0.3) / 2.1) * 2.0), STONE, 0.75, 2.4);
  } else if (what === 'the skull standard') {
    put((a, b, z) => { const u = (a - b) * 0.7071, w = (a + b) * 0.7071; return mn(mx(oct(u, w, 0.05), z - 2.3), mx(oct(u, w, 0.2), z - 0.12), mx(ab(u) - 0.42, ab(w) - 0.045, ab(z - 1.9) - 0.045), mx(ab(ab(u) - 0.02) - 0.34 + 0.05 * mx(0, 1.8 - z), ab(w - 0.07 - 0.03 * Math.sin(u * 9 + z * 2)) - 0.02, z - 1.88, 0.95 + 0.22 * h2(Math.floor(u * 9 + 20), s) - z), mx(oct(u, w, 0.15), ab(z - 2.4) - 0.15, -mx(ab(ab(u) - 0.065) - 0.035, 0.05 - w, ab(z - 2.42) - 0.045)), mx(ab(u) - 0.09, ab(w - 0.03) - 0.1, ab(z - 2.24) - 0.05)); }, (a, b, z) => { const u = (a - b) * 0.7071; return z > 2.17 ? BONE : z < 1.87 && z > 0.9 && ab((a + b) * 0.7071 - 0.07) < 0.06 && ab(u) < 0.4 && ab(u) > 0.03 || (z > 0.95 && z < 1.87 && (a + b) > 0.06) ? ([CLOTH, BONE, DARK][shriek(u / 0.55, (z - 1.42) / 0.55)]) : IRON; }, 0.55, 2.58);
  } else if (what === 'the rift') {
    put((a, b, z) => mx(ab(a) - 0.4, ab(b) - 0.4, z - 0.01), RIFT, 0.42, 0.02, 0, true);
  } else if (what === 'rubble') {
    for (let i = 0; i < 3; i++) { const a = (h2(s, i) - 0.5) * 0.9, b = (h2(s, i, 1) - 0.5) * 0.9, r = 0.06 + 0.12 * h2(s, i, 2) * h2(s, i, 5); A.add({ f: (x, y, z) => { const u = x - X - a, v = y - Y - b, an = h2(s, i, 4) * 3, p = u * Math.cos(an) - v * Math.sin(an), q = u * Math.sin(an) + v * Math.cos(an); return mx(ab(p) - r, ab(q) - r * 0.75, z - G - r * 0.9 - p * 0.5, (ab(p) + ab(q)) * 0.75 - r) * 0.9; }, m: black ? STONE : ROCK, box: [X + a - 0.25, Y + b - 0.25, G, X + a + 0.25, Y + b + 0.25, G + 0.3] }); }
  } else if (what === 'bones' || what === "a miner's bones" || what === 'skulls given to him' || what === 'body') {
    const n = what === 'bones' ? 3 : 6;
    for (let i = 0; i < n; i++) { const a = (h2(s, i) - 0.5) * 0.9, b = (h2(s, i, 1) - 0.5) * 0.7, an = h2(s, i, 3) * 6.28, l = 0.13 + 0.09 * h2(s, i, 4), sk = what === 'skulls given to him' || i === 0 && n > 3; A.add({ f: sk ? (x, y, z) => mx(oct(x - X - a, y - Y - b, 0.1), ab(z - G - 0.09) - 0.09) : (x, y, z) => mn(capsule(x - X - a, y - Y - b, z - G, [-Math.cos(an) * l, -Math.sin(an) * l, 0.03], [Math.cos(an) * l, Math.sin(an) * l, 0.03], 0.032, 0.03), Math.hypot(x - X - a + Math.cos(an) * l, y - Y - b + Math.sin(an) * l, z - G - 0.04) - 0.05), m: BONE, box: [X + a - 0.3, Y + b - 0.3, G, X + a + 0.3, Y + b + 0.3, G + 0.25] }); }
    if (what === "a miner's bones" || what === 'body') put((a, b, z) => mn(mx(Math.hypot(a - 0.3, b + 0.2, z - 0.04) - 0.16, -z), mx(Math.hypot(a - 0.3, b + 0.2) - 0.22, z - 0.045)), IRON, 0.6, 0.25, -0.3, true);
  } else if (what === 'a dropped lantern' || what === 'the spilled kibble') {
    const k = what.includes('kibble') ? 2.1 : 1;
    put((a, b, z) => mx(ab(a) - 0.16 * k, oct(b, z - 0.1 * k, 0.1 * k), k > 1 ? -mx(-a, oct(b, z - 0.1 * k, 0.075 * k)) : -9), k > 1 ? TIMBER : IRON, 0.4, 0.45, -0.2, true);
  } else if (what.startsWith("the rails' stop")) {
    const y = what.includes('along y');
    put((a, b, z) => { const u = y ? b : a, w = y ? a : b; return mn(mx(ab(w) - 0.5, ab(u) - 0.11, ab(z - 0.48) - 0.12), mx(ab(ab(w) - 0.32) - 0.08, ab(u + 0.12 - z * 0.2) - 0.09, z - 0.55)); }, TIMBER, 0.55, 0.62, 0, true);
  }
}
// --- the rails ---
/** One tile of rails on their sleepers, by the art's name for it. */
function rails(name: string, tx: number, ty: number): void {
  const X = tx + 0.5, Y = ty + 0.5, G = A.groundAt(X, Y), end = /end, from (low|high) (x|y)/.exec(name), bend = /bending, (low|high) x to (low|high) y/.exec(name);
  let f: (a: number, b: number) => [number, number]; // (off the middle of the way, along it)
  if (bend) { const cx = bend[1] === 'low' ? -0.5 : 0.5, cy = bend[2] === 'low' ? -0.5 : 0.5; f = (a, b) => { const p = a - cx, q = b - cy; return [Math.hypot(p, q) - 0.5, Math.atan2(ab(q), ab(p)) * 0.64]; }; }
  else if (name.includes('along x') || (end && end[2] === 'x')) f = (a, b) => [b, a + 0.5];
  else f = (a, b) => [a, b + 0.5];
  A.add({ f: (x, y, z) => { const [o, l] = f(x - X, y - Y), g = ab(ab(o) - 0.2); return mn(mx(g - 0.022, z - G - 0.085), mx(g - 0.04, z - G - 0.05), mx(ab(o) - 0.32, ab(((l * 3 + 20) % 1) - 0.5) / 3 - 0.06, z - G - 0.035)) * 0.9; }, m: (_x, _y, z) => (z - G > 0.04 ? IRON : TIMBER), box: [X - 0.5, Y - 0.5, G, X + 0.5, Y + 0.5, G + 0.13] });
}
/** RAILS OUT OVER THE PIT on a trestle, `n` tiles, broken off at the end, a cart hanging there. (dx, dy) outward. */
function trestle(X: number, Y: number, dx: number, dy: number, n: number): void {
  const at = (x: number, y: number): [number, number] => [(x - X) * dx + (y - Y) * dy, (x - X) * dy + (y - Y) * dx]; // (along, across)
  const add = (f: (l: number, c: number, z: number) => number, m: A.Obj['m'], l0: number, l1: number, z0: number, z1: number, half = 1.5): void => { const x0 = X + dx * l0, y0 = Y + dy * l0, x1 = X + dx * l1, y1 = Y + dy * l1; A.add({ f: (x, y, z) => { const [l, c] = at(x, y); return f(l, c, z); }, m, box: [mn(x0, x1) - dy * half, mn(y0, y1) - dx * half, z0, mx(x0, x1) + dy * half, mx(y0, y1) + dx * half, z1] }); };
  for (let i = 0; i < n; i++) {
    const last = i === n - 1, dip = (l: number): number => (last ? (l - i) * 0.32 : 0);
    add((l, c, z0) => { const z = z0 + dip(l), g = ab(ab(c) - 0.2); return mn(mx(g - 0.022, z - 0.085, 0.035 - z), mx(ab(c) - 0.46, ab(((l * 3 + 20) % 1) - 0.5) / 3 - 0.065, ab(z) - 0.035), mx(ab(ab(c) - 0.31) - 0.06, ab(z + 0.12) - 0.085)) * 0.85; }, (x, y, z) => (z + dip(at(x, y)[0]) > 0.04 ? IRON : TIMBER), i, i + (last ? 0.8 : 1), -0.75, 0.14, 0.7);
    if (i % 2 === 1) add((l, c, z) => { const w = 0.33 + -z * 0.12; return mn(mx(ab(ab(c) - w) - 0.065, ab(l - i - 0.5) - 0.065), mx(ab(z + 0.27) - 0.065, ab(c) - 0.55, ab(l - i - 0.5) - 0.1), mx(ab(z + 1.5 + c * 0.9) - 0.06, ab(c) - w, ab(l - i - 0.62) - 0.05), mx(ab(z + 2.7 - c * 0.8) - 0.06, ab(c) - w, ab(l - i - 0.62) - 0.05), mx(ab(z + 3.9 + c * 0.7) - 0.06, ab(c) - w, ab(l - i - 0.62) - 0.05)) * 0.9; }, TIMBER, i, i + 1, -5, -0.25, 1.25);
  }
}
/** THE WINDING WHEEL over the shaft, behind the wall by which he comes in: spokes, its two legs, the rope that goes down. */
function wheel(X: number, Y: number, alongX: boolean): void {
  const K = 0.68, f = (u0: number, w0: number, z0: number): number => K * f1(u0 / K, w0 / K, (z0 - 2.9) / K + 3.5), f1 = (u: number, w: number, z: number): number => { const h = z - 3.5, r = Math.hypot(u, h), an = Math.atan2(h, u) / 6.2832 * 8 + 0.2; return mn(mx(ab(r - 1.55) - 0.1, ab(w) - 0.13), mx(ab(r - 1.4) - 0.05, ab(w) - 0.07), mx(ab(an - Math.round(an)) * r * 0.785 - 0.05, r - 1.45, ab(w) - 0.05), mx(r - 0.24, ab(w) - 0.2), mx(ab(ab(w) - 0.42) - 0.12, ab(ab(u) - (3.7 - z) * 0.36) - 0.13, z - 3.75), mx(ab(ab(w) - 0.42) - 0.1, ab(z - 1.6) - 0.1, ab(u) - 1.1), mx(ab(r) - 0.1, ab(w) - 0.55), mx(Math.hypot(u - 1.58, w) - 0.035, z - 3.5)) * 0.9; };
  A.add({ f: alongX ? (x, y, z) => f(x - X, y - Y, z) : (x, y, z) => f(-(y - Y), x - X, z), m: alongX ? (x, y, z) => (Math.hypot(x - X, z - 2.9) < 1.16 && ab(y - Y) < 0.17 ? IRON : TIMBER) : (x, y, z) => (Math.hypot(y - Y, z - 2.9) < 1.16 && ab(x - X) < 0.17 ? IRON : TIMBER), box: alongX ? [X - 2.6, Y - 0.6, -4, X + 2.6, Y + 0.6, 5.2] : [X - 0.6, Y - 2.6, -4, X + 0.6, Y + 2.6, 5.2] });
}

// --- the veins ---
/** ALL VEINS LEAD TO HIM: from every room one goes the way one walks to his gate, they run together as streams do, thin in the mine, wide before his gate; in his hall they part and
 *  run round the walls. They keep to the side, a tile or two from the wall, and out of the middle, where most is fought. Told back: how far each tile is from his gate, for the beat
 *  that runs along them (below 0 outside, above 0 in his hall, where it goes on round): tiles, as 16 bits. */
function pulse(L: Layout): { w: number; h: number; far: string } {
  const N = PW * PH, inHall = (i: number): boolean => { const x = i % PW, y = Math.floor(i / PW); return x >= hall.x && y >= hall.y && x < hall.x + hall.w && y < hall.y + hall.h; };
  const floor = new Uint8Array(N), clear = new Uint8Array(N).fill(9);
  for (let i = 0; i < N; i++) floor[i] = A.isFloor(i % PW, Math.floor(i / PW)) ? 1 : 0;
  let edge: number[] = [];
  for (let i = 0; i < N; i++) if (!floor[i]) (clear[i] = 0), edge.push(i);
  for (let d = 1; d < 9; d++) { const next: number[] = []; for (const i of edge) for (const e of [1, -1, PW, -PW]) { const n = i + e; if (n >= 0 && n < N && clear[n] === 9) (clear[n] = d), next.push(n); } edge = next; }
  const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const cost = (i: number): number => { const x = i % PW, y = Math.floor(i / PW), c = clear[i]; return 1 + (c <= 1 ? 2.2 : c === 2 ? 0.2 : c > 4 ? 0.7 : 0) + (A.raisedAt(x, y) ? 3 : 0) + (L.walk[i] ? 0 : 2) + (pools.some((p) => Math.hypot((x + 0.5 - p.x) / p.rx, (y + 0.5 - p.y) / p.ry) < 1.5) ? 5 : 0); };
  // (from his gate outward: how far, and which way back)
  const spread = (from: number[], may: (i: number) => boolean, price: (i: number) => number): { far: Float64Array; back: Int32Array } => {
    const far = new Float64Array(N).fill(1e9), back = new Int32Array(N).fill(-1), heap: [number, number][] = [];
    const push = (d: number, i: number): void => { let k = heap.length; heap.push([d, i]); while (k && heap[(k - 1) >> 1][0] > d) { heap[k] = heap[(k - 1) >> 1]; k = (k - 1) >> 1; } heap[k] = [d, i]; };
    const pop = (): [number, number] => { const top = heap[0], last = heap.pop()!; let k = 0; if (heap.length) { for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= last[0]) break; heap[k] = heap[c]; k = c; } heap[k] = last; } return top; };
    for (const i of from) (far[i] = 0), push(0, i);
    while (heap.length) {
      const [d, i] = pop();
      if (d > far[i]) continue;
      for (const [a, b] of D8) {
        const n = i + a + b * PW;
        if (!floor[n] || !may(n) || (a && b && (!floor[i + a] || !floor[i + b * PW]))) continue;
        const e = d + Math.hypot(a, b) * price(n);
        if (e < far[n] - 1e-9) (far[n] = e), (back[n] = i), push(e, n);
      }
    }
    return { far, back };
  };
  const gate = L.doors.find((d) => d.kind === 'bossgate')!, sill = (gate.way as number[]).slice(), first = spread(sill, (i) => !inHall(i), cost);
  // (the farthest room's vein first; each after it runs into the nearest that is there already, as streams do)
  const flow = new Uint16Array(N), kids = new Uint8Array(N), out = { back: new Int32Array(N).fill(-1) }, heads: number[] = [];
  for (const r of L.rooms) {
    if (r === hall || mn(r.w, r.h) < 5) continue;
    let from = -1;
    for (const [a, b] of [[0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]]) { const i = Math.floor(r.y + r.h * b) * PW + Math.floor(r.x + r.w * a); if (floor[i] && L.walk[i] && first.far[i] < 1e8 && (from < 0 || first.far[i] > first.far[from])) from = i; }
    if (from >= 0) heads.push(from);
  }
  heads.sort((a, b) => first.far[b] - first.far[a]);
  const all = heads.length;
  for (const from of heads) {
    const here = spread(sill, (i) => !inHall(i), (i) => (flow[i] ? 0.25 : cost(i)));
    let i = from;
    while (i >= 0 && !flow[i]) { flow[i]++; const b = here.back[i]; out.back[i] = b; if (b >= 0) kids[b]++; i = b; }
    for (; i >= 0; i = out.back[i]) flow[i]++;
  }
  const ok = (x: number, y: number): boolean => A.isFloor(Math.floor(x), Math.floor(y)) && !A.raisedAt(Math.floor(x), Math.floor(y));
  const lay = (ax: number, ay: number, bx: number, by: number, wa: number, wb: number, r: number): boolean => {
    // (never straight: it breaks once on its way)
    const l = Math.hypot(bx - ax, by - ay), s = (h2(Math.round(ax * 9), Math.round(ay * 9), 161) < 0.5 ? -1 : 1) * (0.12 + 0.22 * h2(Math.round(ay * 9), Math.round(ax * 9), 160)) * mn(2, l), u = 0.35 + 0.3 * h2(Math.round(bx * 9), Math.round(by * 9), 162), mx0 = ax + (bx - ax) * u - ((by - ay) / (l + 1e-6)) * s, my0 = ay + (by - ay) * u + ((bx - ax) / (l + 1e-6)) * s;
    const pts: [number, number, number][] = ok(mx0, my0) ? [[ax, ay, wa], [mx0, my0, (wa + wb) / 2 * (0.7 + 0.7 * h2(Math.round(ax * 7), Math.round(by * 7), 163))], [bx, by, wb]] : [[ax, ay, wa], [bx, by, wb]];
    let whole = true;
    for (let q = 1; q < pts.length; q++) { const [x0, y0, w0] = pts[q - 1], [x1, y1, w1] = pts[q]; if (!ok(x0, y0) || !ok(x1, y1)) whole = false; else A.vein({ ax: x0, ay: y0, bx: x1, by: y1, wa: w0, wb: w1, r, k: 1, z: A.groundAt((x0 + x1) / 2, (y0 + y1) / 2) }); }
    return whole;
  };
  const twig = (x: number, y: number, an: number, long: number, wide: number, r: number, sd: number): void => { let w = wide; for (let i = 0, l = 0; l < long; i++) { const n = 0.6 + 0.7 * h2(i, sd, 1), a = an + (i % 2 ? 1 : -1) * (0.3 + 0.5 * h2(i, sd, 2)), nx = x + Math.cos(a) * n, ny = y + Math.sin(a) * n, w2 = wide * mx(0.15, 1 - (l + n) / long); if (!ok(nx, ny)) break; A.vein({ ax: x, ay: y, bx: nx, by: ny, wa: w, wb: w2, r: r * mx(0.45, 1 - l / long), k: 1, z: A.groundAt(x, y) }); x = nx; y = ny; w = w2; l += n; } };
  const at = (i: number): [number, number] => { const x = (i % PW) + 0.5, y = Math.floor(i / PW) + 0.5, narrow = clear[i] < 2 ? 0.25 : 0.8, a = x + (h2(i, 3, 164) - 0.5) * narrow, b = y + (h2(i, 4, 165) - 0.5) * narrow; return ok(a, b) ? [a, b] : [x, y]; };
  const wide = (i: number): number => { const t = temple((i % PW) + 0.5, Math.floor(i / PW) + 0.5), k = Math.sqrt(flow[i] / mx(1, all)); return t ? 0.09 + 0.12 * k : 0.055 + 0.05 * k; };
  const reach = (i: number): number => (temple((i % PW) + 0.5, Math.floor(i / PW) + 0.5) ? 2.1 : 1.35);
  const done = new Uint8Array(N), knot = (i: number): boolean => kids[i] !== 1 || out.back[i] < 0;
  for (let i0 = 0; i0 < N; i0++) if (flow[i0] && !kids[i0]) {
    let a = i0, i = i0, n = 0;
    while (out.back[i] >= 0) {
      i = out.back[i]; n++;
      if (n < 2 && !knot(i)) continue;
      const [ax, ay] = at(a), [bx, by] = at(i);
      if (!done[a]) {
        const whole = lay(ax, ay, bx, by, wide(a), wide(i), reach(a));
        if (whole && h2(a, 5, 166) < 0.3) twig(ax, ay, Math.atan2(by - ay, bx - ax) + (h2(a, 6, 167) < 0.5 ? -1 : 1) * (1.9 + 0.6 * h2(a, 7, 168)), 1.8 + 2.2 * h2(a, 8, 169), wide(a) * 0.6, reach(a) * 0.8, a);
      }
      const was = done[a]; done[a] = 1;
      if (was) break;
      a = i; n = 0;
    }
  }
  // IN HIS HALL they part at the gate and go round by the walls, widest far from it, under his tables
  const [gx, gy] = [sill.reduce((s, i) => s + (i % PW) + 0.5, 0) / sill.length, sill.reduce((s, i) => s + Math.floor(i / PW) + 0.5, 0) / sill.length];
  const o = 1.7, x0 = hall.x + o, y0 = hall.y + o, x1 = hall.x + hall.w - o, y1 = hall.y + hall.h - o, W2 = x1 - x0, H2 = y1 - y0, round = 2 * (W2 + H2);
  const ring = (t: number): [number, number] => { t = ((t % round) + round) % round; return t < W2 ? [x0 + t, y0] : t < W2 + H2 ? [x1, y0 + t - W2] : t < 2 * W2 + H2 ? [x1 - (t - W2 - H2), y1] : [x0, y1 - (t - 2 * W2 - H2)]; };
  let t0 = 0, near = 1e9;
  for (let t = 0; t < round; t += 0.25) { const [x, y] = ring(t), d = Math.hypot(x - gx, y - gy); if (d < near) (near = d), (t0 = t); }
  const [ex, ey] = ring(t0), w0 = 0.2;
  lay(...at(sill[Math.floor(sill.length / 2)]), ex, ey, w0, w0, 2.1);
  for (const way of [1, -1]) {
    let [ax, ay] = [ex, ey], w = 0.13;
    for (let t = 0; t < round / 2; ) {
      const n = 1.5 + 0.9 * h2(Math.round(t * 5), way + 3, 171), q = mn(t + n, round / 2), [cx, cy] = ring(t0 + way * q), last = q >= round / 2, j = last ? 0 : 0.7, bx = cx + (h2(Math.round(t * 5), way + 4, 172) - 0.5) * j, by = cy + (h2(Math.round(t * 5), way + 5, 173) - 0.5) * j, w2 = 0.1 + 0.1 * (q / (round / 2)) * (0.7 + 0.6 * h2(Math.round(t * 5), way + 6, 174));
      lay(ax, ay, bx, by, w, w2, 2.2);
      // (a side crack to the wall, never inward)
      if (h2(Math.round(t * 5), way + 7, 175) < 0.4) twig(bx, by, Math.atan2(by - hall.y - hall.h / 2, bx - hall.x - hall.w / 2), 1.5, w2 * 0.6, 1.2, Math.round(t * 5) + 900);
      ax = bx; ay = by; w = w2; t = q;
    }
  }
  // (the ways one walks, from the middle of each room to his gate: how far each tile is from one)
  const walk = spread(sill, (i) => !inHall(i), (i) => 1 + (clear[i] < 3 ? (3 - clear[i]) * 1.2 : 0) + (L.walk[i] ? 0 : 4));
  WALKED = new Float32Array(N).fill(9);
  edge = [];
  for (const r of L.rooms) { let i = Math.floor(r.y + r.h / 2) * PW + Math.floor(r.x + r.w / 2); if (r !== hall && floor[i] && walk.far[i] < 1e8) for (; i >= 0 && WALKED[i] !== 0; i = walk.back[i]) (WALKED[i] = 0), edge.push(i); }
  for (let d = 0; d < 4; d++) { const next: number[] = []; for (const i of edge) for (const [a, b] of D8) { const n = i + a + b * PW, e = WALKED[i] + Math.hypot(a, b); if (n >= 0 && n < N && e < WALKED[n] - 1e-6) (WALKED[n] = e), next.push(n); } edge = next; }
  // (old veins that have died: one or two to a room, where no living one is)
  DEAD = new Map();
  for (const r of L.rooms) if (r !== hall && mn(r.w, r.h) >= 9) for (let k = 0; k < (r.w * r.h > 330 ? 3 : 2); k++) {
    let x = r.x + r.w * (0.15 + 0.7 * h2(r.id, k, 181)), y = r.y + r.h * (0.15 + 0.7 * h2(r.id, k, 182)), w = 0.1;
    const an = h2(r.id, k, 183) * 6.28;
    for (let q = 0; q < 7; q++) {
      const a = an + (q % 2 ? 1 : -1) * (0.3 + 0.6 * h2(q, r.id + k, 184)), n = 0.7 + 0.8 * h2(q, r.id + k, 185), nx = x + Math.cos(a) * n, ny = y + Math.sin(a) * n;
      if (!ok(x, y) || !ok(nx, ny) || flow[Math.floor(ny) * PW + Math.floor(nx)] || A.veinList().some((v) => Math.hypot((v.ax + v.bx) / 2 - nx, (v.ay + v.by) / 2 - ny) < 2.2)) break;
      for (let j = Math.floor(mn(y, ny) - 0.2); j <= Math.floor(mx(y, ny) + 0.2); j++) for (let i = Math.floor(mn(x, nx) - 0.2); i <= Math.floor(mx(x, nx) + 0.2); i++) { const c = j * PW + i; if (!DEAD.has(c)) DEAD.set(c, []); DEAD.get(c)!.push([x, y, nx, ny, w]); }
      x = nx; y = ny; w *= 0.86;
    }
  }
  // (a piece that hangs on nothing, on a stair's landing say, is no vein)
  const V = A.veinList(), key = (x: number, y: number): string => `${Math.round(x * 50)},${Math.round(y * 50)}`, up = V.map((_, i) => i), top = (i: number): number => { while (up[i] !== i) i = up[i]; return i; }, ends = new Map<string, number>();
  V.forEach((v, i) => { for (const k of [key(v.ax, v.ay), key(v.bx, v.by)]) { const e = ends.get(k); if (e === undefined) ends.set(k, i); else up[top(i)] = top(e); } });
  const long = new Map<number, number>();
  V.forEach((v, i) => long.set(top(i), (long.get(top(i)) ?? 0) + Math.hypot(v.bx - v.ax, v.by - v.ay)));
  const keep = V.filter((_, i) => long.get(top(i))! > 4);
  V.length = 0; V.push(...keep);
  // (how far, by feet, not by price; what is not floor as far as the floor beside it)
  const outer = spread(sill, (i) => !inHall(i), () => 1).far, inner = spread(sill, inHall, () => 1).far, far = new Float64Array(N).fill(1e9);
  for (let i = 0; i < N; i++) if (floor[i]) far[i] = inHall(i) ? inner[i] : outer[i] < 1e8 ? -outer[i] : 1e9;
  edge = []; for (let i = 0; i < N; i++) if (far[i] < 1e8) edge.push(i);
  while (edge.length) { const next: number[] = []; for (const i of edge) for (const e of [1, -1, PW, -PW]) { const n = i + e; if (n >= 0 && n < N && far[n] > 1e8) (far[n] = far[i]), next.push(n); } edge = next; }
  let b = '';
  for (let i = 0; i < N; i++) { const v = Math.round((mn(511, mx(-511, far[i])) + 512) * 64); b += String.fromCharCode(v & 255, v >> 8); }
  return { w: PW, h: PH, far: btoa(b) };
}

/** NO FLOOR LEFT WITHOUT A LAMP: where nothing that burns is near, one more is hung on what stands there, a post, a pillar or a near wall. */
function moreLamps(D: Dressed): void {
  type Spot = { x: number; y: number; put: () => void; black: boolean };
  const spots: Spot[] = [], bare: [number, number, boolean][] = [];
  const near = (x: number, y: number): number => { let d = 99; for (const l of WAS) d = mn(d, Math.hypot(l.x - x, l.y - y) * (l.sort === LAMP ? 0.72 : l.r < 6 ? 1.5 : 1)); return d; };
  for (const [what, X, Y] of D.things) if (what === 'pillar') {
    const black = temple(X, Y), G = A.groundAt(X, Y);
    spots.push({ x: X + 0.7, y: Y, black, put: () => {
      if (black) {
        A.add({ f: (x, y, z) => mn(mx(ab(y - Y) - 0.032, ab(x - X - 0.32) - 0.2, ab(z - G - 1.5) - 0.032), mx(oct(x - X - 0.5, y - Y, 0.14 - mx(0, 1.67 - z + G) * 0.6), ab(z - G - 1.62) - 0.07)), m: IRON, stand: true, lampSafe: true, d: X + Y + 0.5, box: [X + 0.1, Y - 0.2, G + 1.4, X + 0.7, Y + 0.2, G + 1.7] });
        lampAt(X + 0.5, Y, G + 1.8, 7.4, 1.05, { fall: 5, sort: FIRE }, X + 0.78, Y);
      } else {
        A.add({ f: (x, y, z) => mn(capsule(x, y, z, [X + 0.08, Y, G + 1.62], [X + 0.6, Y, G + 1.68], 0.027, 0.023), capsule(x, y, z, [X + 0.08, Y, G + 1.38], [X + 0.4, Y, G + 1.65], 0.02, 0.02)), m: IRON, stand: true, lampSafe: true, d: X + Y + 0.5, box: [X, Y - 0.1, G + 1.3, X + 0.65, Y + 0.1, G + 1.75] });
        hang(X + 0.56, Y, G + 1.36, X + 0.68, Y);
      }
    } });
  }
  for (let j = 1; j < PH - 1; j++) for (let i = 1; i < PW - 1; i++) {
    if (A.isFloor(i, j)) { bare.push([i + 0.5, j + 0.5, partAt(i, j) === 2]); continue; }
    if (A.kindAt(i, j) !== 2 || A.isTall(i, j) || A.cutAt(i, j) || A.wallHeight(i, j) < 1.9 || partAt(i, j) === 2) continue;
    const dx = A.isFloor(i - 1, j) ? -1 : 0, dy = !dx && A.isFloor(i, j - 1) ? -1 : 0;
    if (!dx && !dy) continue;
    const X = i + 0.5, Y = j + 0.5;
    // (a post set in the wall's head, its arm out over the room)
    spots.push({ x: X + dx, y: Y + dy, black: false, put: () => {
      A.add({ f: (x, y, z) => mn(mx(ab(x - X) - 0.06, ab(y - Y) - 0.06, z - 2.72), capsule(x, y, z, [X, Y, 2.64], [X + dx * 0.95, Y + dy * 0.95, 2.7], 0.034, 0.028), capsule(x, y, z, [X, Y, 2.3], [X + dx * 0.5, Y + dy * 0.5, 2.65], 0.023, 0.023)), m: TIMBER, stand: true, lampSafe: true, d: X + Y + 0.4, box: [X - 1.05, Y - 1.05, 1.5, X + 0.12, Y + 0.12, 3.05] });
      hang(X + dx * 0.9, Y + dy * 0.9, 2.37);
    } });
  }
  let left = bare.filter(([x, y]) => near(x, y) > 6);
  for (let n = 0; n < 60 && left.length; n++) {
    let best: Spot | null = null, most = 20;
    for (const s of spots) { let g = 0; for (const [x, y, b] of left) if (b === s.black && Math.hypot(x - s.x, y - s.y) < 6) g++; if (g > most) (most = g), (best = s); }
    if (!best) break;
    best.put();
    const b = best;
    left = left.filter(([x, y]) => Math.hypot(x - b.x, y - b.y) >= 6);
  }
}

// --- what moves ---
/** One of the two chains across the temple's door: heavy, from jamb to jamb aslant; or fallen, in a heap before it. */
function doorChain(t: Way, s: number, down: boolean): Things {
  const c = t.a + 1.5, p = t.line + 0.5, q = s ? 1 : -1;
  const f = (v: number, w: number, z: number): number => (down ? mn(chain(v, w, z, [q * 1.4, 0.75, 0.06], [q * 0.6, 1.0, 0.06], 0.075), chain(v, w, z, [q * 0.6, 1.0, 0.06], [q * 1.1, 1.3, 0.06], 0.075)) : mn(chain(v, w, z, [-q * 1.75, 0.68, 0.75], [0, 0.3, 1.5], 0.08), chain(v, w, z, [0, 0.3, 1.5], [q * 1.75, 0.68, 2.35], 0.08), s ? 9 : mx(ab(v) - 0.16, ab(w - 0.34) - 0.1, ab(z - 1.45) - 0.19)));
  return [{ f: t.alongX ? (x, y, z) => f(x - c, y - p, z) : (x, y, z) => f(-(y - c), x - p, z), m: IRON, stand: true, d: c + p + 0.8 + s * 0.05, box: t.alongX ? [c - 1.9, p + 0.1, 0, c + 1.9, p + 1.5, 2.6] : [p + 0.1, c - 1.9, 0, p + 1.5, c + 1.9, 2.6] }];
}
// --- its traps, and the way up ---
type Hazard = { kind: string; x: number; y: number; w: number; h: number; slot?: { x: number; y: number; dx: number; dy: number } };
/** SPIKES under an iron grid let into the floor: the grid lies there always; the spikes come up through it, step by step. */
function spikes(h: Hazard, k: number): Things {
  const L: Things = [], top = [0.1, 0.24, 0.5, 0.78, 0.95, 1.0][k - 1] ?? 0;
  for (let j = h.y; j < h.y + h.h; j++) for (let i = h.x; i < h.x + h.w; i++) {
    const G = A.groundAt(i + 0.5, j + 0.5);
    L.push({ f: (x, y, z) => { const a = ab((((x - i) * 3) % 1) - 0.5) / 3, b = ab((((y - j) * 3) % 1) - 0.5) / 3; return mx(mx(a, b) - 0.062 * mx(0, 1 - (z - G) / top * 0.96), z - G - top, x - i - 1, i - x, y - j - 1, j - y) * 0.7; }, m: (_x, _y, z) => (z - G > top * 0.55 ? ORE : IRON), stand: true, d: i + j + 1, box: [i, j, G, i + 1, j + 1, G + top + 0.02] });
  }
  return L;
}
function grid(h: Hazard): void {
  const G = A.groundAt(h.x + 0.5, h.y + 0.5), X = h.x + h.w / 2, Y = h.y + h.h / 2;
  A.add({ f: (x, y, z) => { const a = ab((((x - h.x) * 3 + 30) % 1) - 0.5) / 3, b = ab((((y - h.y) * 3 + 30) % 1) - 0.5) / 3; return mx(ab(x - X) - h.w / 2 + 0.03, ab(y - Y) - h.h / 2 + 0.03, z - G - 0.045, -mx(mx(a, b) - 0.085, G + 0.012 - z)); }, m: (_x, _y, z) => (z - G < 0.03 ? MIST2 : IRON), box: [h.x, h.y, G, h.x + h.w, h.y + h.h, G + 0.05] });
}
/** The plate that lets the darts fly: a stone a tile wide, up, or trodden down. */
const plate = (h: Hazard, down: boolean): Things => { const G = A.groundAt(h.x + 0.5, h.y + 0.5), X = h.x + 0.5, Y = h.y + 0.5, t = down ? 0.02 : 0.1; return [{ f: (x, y, z) => mn(mx(ab(x - X) - 0.38, ab(y - Y) - 0.38, z - G - t + mx(0, mx(ab(x - X), ab(y - Y)) - 0.3) * 0.5), mx(ab(mx(ab(x - X), ab(y - Y)) - 0.45) - 0.035, z - G - 0.05)), m: (x, y) => (mx(ab(x - X), ab(y - Y)) > 0.4 ? IRON : ab(ab(x - X) + ab(y - Y) - 0.2) < 0.035 ? ORE : temple(X, Y) ? STONE : ROCK), stand: false, d: X + Y, box: [X - 0.5, Y - 0.5, G, X + 0.5, Y + 0.5, G + 0.12] }]; };
/** What the darts come out of: the shriek in stone on the wall, its throat open. */
function slot(q: NonNullable<Hazard['slot']>): void {
  const y = q.dy !== 0, p = y ? q.y + (q.dy > 0 ? 1 : 0) : q.x + (q.dx > 0 ? 1 : 0), c = (y ? q.x : q.y) + 0.5, T = A.onFace(y ? 'y' : 'x', p);
  A.add({ f: T((u, w, z) => mn(mx(ab(u - c) - 0.4, ab(w) - 0.1, ab(z - 0.95) - 0.45, -mx(throat(u - c, z - 0.95), 0.03 - w)), mx(shriek(u - c, z - 0.95) === 1 ? -0.05 : 0.05, ab(w - 0.1) - 0.05, -throat(u - c, z - 0.95))) * 0.8), m: T((u, w, z) => (shriek(u - c, z - 0.95) === 1 && w > 0.05 ? BONE : throat(u - c, z - 0.95) < 0 ? MIST2 : STONE)), box: A.faceBox(y ? 'y' : 'x', p, c - 0.45, -0.1, 0.45, c + 0.45, 0.16, 1.45) });
}
/** THE MINERS' SHAFT in the corner of his hall: its head of timber over the hole, a wheel, the rope; the cage comes down it when he falls. */
function shaftHead(X: number, Y: number): void {
  const G = 0;
  A.add({ f: (x, y, z) => { const a = ab(x - X), b = ab(y - Y); return mn(mx(ab(a - 0.66) - 0.065, ab(b - 0.66) - 0.065, z - 3.5), mx(mx(a, b) - 0.74, 0.58 - mx(a, b), ab(z - 3.42) - 0.08), mx(mx(a, b) - 0.74, 0.58 - mx(a, b), z - 0.11), mx(mn(ab(a - 0.66) - 0.032, ab(b - 0.66) - 0.032), mx(a, b) - 0.7, mn(ab(z - 2.7 - (a < b ? x - X : y - Y) * 0.6), ab(z - 1.35)) - 0.045), mx(ab(Math.hypot(x - X, z - 3.78) - 0.28) - 0.045, b - 0.05), mx(Math.hypot(x - X, z - 3.78) - 0.05, b - 0.4), mx(ab(b - 0.34) - 0.05, a - 0.07, ab(z - 3.64) - 0.24)) * 0.9; }, m: (x, y, z) => (ab(y - Y) < 0.1 && z > 3.5 ? IRON : TIMBER), stand: true, d: X + Y + 0.1, box: [X - 0.76, Y - 0.76, G, X + 0.76, Y + 0.76, 4.15] });
  A.add({ f: (x, y, z) => mx(mx(ab(x - X), ab(y - Y)) - 0.52, ab(z) - 0.012), m: MIST2, box: [X - 0.53, Y - 0.53, -0.02, X + 0.53, Y + 0.53, 0.02] });
}
/** The cage, its floor so high; its near side open once it stands. */
function cage(X: number, Y: number, z0: number): Things {
  return [{ f: (x, y, z1) => { const z = z1 - z0, a = ab(x - X), b = ab(y - Y), m = mx(a, b), bar = mn(ab((((x - X) / 0.2 + 40.5) % 1) - 0.5), ab((((y - Y) / 0.2 + 40.5) % 1) - 0.5)) * 0.2; const front = (y - Y > 0.4 || x - X > 0.4) && z > 0.12 && z < 1.75; return mn(mx(m - 0.5, ab(z - 0.05) - 0.06), mx(m - 0.5, ab(z - 1.85) - 0.06), front && z0 < 0.05 ? 0.12 : mx(ab(m - 0.45) - 0.035, bar - 0.022, ab(z - 0.95) - 0.95), mx(ab(a - 0.45) - 0.04, ab(b - 0.45) - 0.04, ab(z - 0.95) - 0.95), mx(ab(m - 0.45) - 0.04, ab(z - 0.95) - 0.04, front && z0 < 0.05 ? 1 : -1), mx(mx(a, b) - 0.03, z - (3.75 - z0), 1.85 - z)) * 0.9; }, m: IRON, stand: true, d: X + Y + 0.05, box: [X - 0.56, Y - 0.56, mx(0, z0 - 0.02), X + 0.56, Y + 0.56, 5.0] }];
}
/** A thing made about its own foot at (X, Y, G), `K` as large. */
const sized = (K: number, X: number, Y: number, G: number, T: Things): Things => T.map((q) => { const m = q.m, to = (x: number, y: number, z: number): [number, number, number] => [X + (x - X) / K, Y + (y - Y) / K, G + (z - G) / K]; return { ...q, f: (x, y, z) => q.f(...to(x, y, z)) * K, m: typeof m === 'number' ? m : (x, y, z) => m(...to(x, y, z)), box: q.box.map((b, i) => { const o = [X, Y, G][i % 3]; return o + (b - o) * K; }) }; });
export type Mover = { kind: 'door' | 'prop' | 'stair' | 'chain' | 'trap' | 'shaft'; i: number; steps: (Things | null)[]; well?: Parameters<typeof A.withWell>[0]; x: number; y: number };
function chestOf(X: number, Y: number, G: number, open: boolean, black: boolean): Things {
  const f = (a: number, b: number, z: number): number => {
    const body = mx(box(a, b, z, 0, 0, 0.25, 0.45, 0.3, 0.25), open ? -mx(ab(a) - 0.37, ab(b) - 0.22, 0.12 - z) : -9);
    const lid = open ? mx(ab(a) - 0.47, ab((b + 0.38) * 0.94 + (z - 0.64) * 0.34) - 0.07, ab((z - 0.64) * 0.94 - (b + 0.38) * 0.34) - 0.27) : mx(ab(a) - 0.47, ab(b) - 0.32, 0.5 - z, z - 0.76 + ab(b) * 0.55);
    return mn(body, lid);
  };
  const m = (a: number, b: number, z: number): number => (open && ab(a) < 0.38 && ab(b) < 0.24 && z < 0.42 ? IRON : ab(ab(a) - 0.3) < 0.055 || ab(z - 0.48) < 0.04 || (ab(a) < 0.1 && ab(z - 0.42) < 0.11) || ab(a) > 0.44 ? ORE : black ? CLOTH : TIMBER);
  return [{ f: (x, y, z) => f(x - X, y - Y, z - G), m: (x, y, z) => m(x - X, y - Y, z - G), stand: true, d: X + Y, box: [X - 0.55, Y - 0.8, G, X + 0.55, Y + 0.45, G + 1.02] }];
}
/** What breaks: a keg of the miners', an urn of the cult's. */
function vessel(X: number, Y: number, G: number, broken: boolean, black: boolean): Things {
  const s = Math.round(X * 31 + Y * 17), box0 = [X - 0.45, Y - 0.45, G, X + 0.45, Y + 0.45, G + 0.95], m = black ? BONE : TIMBER;
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 7; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.7, b = y - Y - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - (black ? 0.06 : 0.2 * h2(i, s, 3) + 0.05), ab(b * Math.cos(t) - a * Math.sin(t)) - 0.05, z - G - 0.05 - 0.05 * h2(i, s, 4) - a * 0.3)); } return q * 0.9; }, m, stand: false, d: X + Y, box: box0 }];
  if (black) return [{ f: (x, y, z0) => { const z = z0 - G, r = z < 0.5 ? 0.13 + 0.34 * z : z < 0.68 ? 0.3 - (z - 0.5) * 0.9 : 0.14 + (z > 0.76 ? 0.05 : 0); return mx(oct(x - X, y - Y, r), z - 0.86, -z) * 0.75; }, m: (_x, _y, z) => (ab(z - G - 0.5) < 0.04 || z - G > 0.76 ? IRON : BONE), stand: true, d: X + Y, box: box0 }];
  return [{ f: (x, y, z0) => { const z = z0 - G; return mx(oct(x - X, y - Y, 0.24 + 0.07 * (1 - ((z - 0.38) / 0.38) ** 2)), z - 0.76, -z, -mx(oct(x - X, y - Y, 0.2), 0.7 - z)) * 0.85; }, m: (_x, _y, z) => (ab(ab(z - G - 0.38) - 0.22) < 0.045 ? IRON : TIMBER), stand: true, d: X + Y, box: box0 }];
}
/** The lever that lifts the mine's gate: an iron frame, the bar thrown over when pulled. */
function leverOf(X: number, Y: number, G: number, pulled: boolean): Things {
  const q = pulled ? 1 : -1;
  return [{ f: (x, y, z0) => { const a = (x - X - y + Y) * 0.7071, b = (x - X + y - Y) * 0.7071, z = z0 - G; return mn(mx(ab(a) - 0.34, ab(b) - 0.24, z - 0.3), mx(ab(ab(b) - 0.1) - 0.04, ab(a) - 0.1, z - 0.55), capsule(a, b, z, [0, 0, 0.42], [0.5 * q, 0, 1.12], 0.05, 0.045), Math.hypot(a - 0.5 * q, b, z - 1.12) - 0.1); }, m: (_x, _y, z) => (z - G < 0.3 ? TIMBER : z - G > 1.0 ? ORE : IRON), stand: true, d: X + Y, box: [X - 0.7, Y - 0.7, G, X + 0.7, Y + 0.7, G + 1.25] }];
}

// --- the layings ---
export type Dressed = { part: string; ways: Way[]; things: Named[]; rails: [string, number][] };
export type Laid = { movers: Mover[]; more: Record<string, unknown> };
export function layLair(L: Layout, D: Dressed): Laid {
  A.roof(7.5, undefined, 4.7);
  A.colours(STUFFS, LANTERN, day, { second: PINK });
  pools = []; WAS = [];
  // (each tile's part; what is not floor takes the part of the nearest floor, his hall's first)
  PW = L.w; PH = L.h; part = new Uint8Array(PW * PH);
  for (let i = 0; i < part.length; i++) part[i] = Number(D.part[i]);
  let edge: number[] = [];
  for (let i = 0; i < part.length; i++) if (part[i]) edge.push(i);
  edge.sort((a, b) => part[b] - part[a]);
  while (edge.length) { const next: number[] = []; for (const i of edge) for (const d of [1, -1, PW, -PW]) { const n = i + d; if (n >= 0 && n < part.length && !part[n]) (part[n] = part[i]), next.push(n); } edge = next; }
  const ways = L.ways, start = (L as any).start as { x: number; y: number }, boss = L.rooms.find((r) => r.kind === 'boss')!;
  CANDLES.clear(); ROOMS = L.rooms; hall = boss; ways0 = D.ways; gates = L.doors.filter((d) => d.kind === 'bossgate').map((d) => [(d as any).middle.x, (d as any).middle.y]);
  // WHERE A NEAR WALL HAS GONE DOWN INTO THE PIT: in the mine a stretch of some rooms' walls, and there the rails go out on their trestle
  const out: { x: number; y: number; dx: number; dy: number }[] = [];
  A.begin(L, SKIN, 2, (i, j, along, line) => {
    if (partAt(i, j) === 2) return 2;
    const r = L.rooms.find((g) => i >= g.x - 1 && i <= g.x + g.w && j >= g.y - 1 && j <= g.y + g.h);
    if (!r || mn(r.w, r.h) < 14) return 2;
    const down = line < 1000;
    if ((h2(r.id, 5, 81) < 0.5) !== down) return 2;
    const len = down ? r.h : r.w, o0 = down ? r.y : r.x, mid = Math.round(o0 + len * (0.5 + 0.2 * (h2(r.id, 6, 82) - 0.5))) + 0.5, far = ab(along + 0.5 - mid) / mn(4.4, len * 0.28);
    if (far < 0.1) out.push(down ? { x: r.x + r.w, y: mid, dx: 1, dy: 0 } : { x: mid, y: r.y + r.h, dx: 0, dy: 1 });
    return far < 0.8 ? 0.02 : far < 1.1 ? 0.95 : 2;
  });
  for (const r of L.rooms) if (!temple(r.x + r.w / 2, r.y + r.h / 2) && mn(r.w, r.h) >= 14) pools.push({ x: r.x + r.w * (h2(r.id, 3, 84) < 0.5 ? 0.24 : 0.74), y: r.y + r.h * (h2(r.id, 4, 84) < 0.5 ? 0.3 : 0.7), rx: 2.3, ry: 1.6, s: r.id + 90 });
  const beat = pulse(L);
  KEEP = [...L.doors.map((d) => [(d.way as number[]).reduce((s, t) => s + (t % PW) + 0.5, 0) / d.way.length, (d.way as number[]).reduce((s, t) => s + Math.floor(t / PW) + 0.5, 0) / d.way.length, 0] as [number, number, number]),
    ...L.props.filter((p) => p.kind === 'chest' || p.kind === 'lever').map((p) => [p.x, p.y, 0] as [number, number, number]), ...(ways.shaft ? [[ways.shaft.x + 0.5, ways.shaft.y + 0.5, 0] as [number, number, number]] : []), [start.x, start.y, 0]];
  LIT = [];
  A.faces(bays);
  // CANDLES the cult has set on the temple's near walls, run down and grown together
  for (let j = 1; j < PH - 1; j++) for (let i = 1; i < PW - 1; i++) if (A.kindAt(i, j) === 2 && partAt(i, j) === 2 && !A.isTall(i, j) && !A.cutAt(i, j) && (A.isFloor(i - 1, j) || A.isFloor(i, j - 1)) && (i + j * 3) % 5 === 0 && h2(i, j, 151) < 0.62) candles(i + 0.5, j + 0.5, 2);
  const way0 = ways.way ?? (L as any).waypoint;
  if (way0) {
    // (THE WAYPOINT'S DAIS: worn stone, eight-sided, a ring cut in it; what glows in it is drawn by godot, cyan: a friend's)
    const wx = way0.x, wy = way0.y;
    A.add({ f: (x, y, z) => { const a = x - wx, b = y - wy, r = Math.hypot(a, b); return mn(mx(oct(a, b, 1.02), z - 0.1), mx(oct(a, b, 0.88), z - 0.2, -mx(ab(r - 0.62) - 0.05, 0.16 - z))); }, m: ROCK, box: [wx - 1.05, wy - 1.05, 0, wx + 1.05, wy + 1.05, 0.21] });
  }
  const m0 = ways.mouth;
  if (m0) mouth(m0.alongX, m0.a, m0.plane);
  // (the wheel, over the wall by which he comes in, to the left of the hole)
  if (m0) { const b = m0.plane - 2.6, a = m0.a - 5.2; wheel(m0.alongX ? a : b, m0.alongX ? b : a, m0.alongX); }
  for (const o of out) {
    let n = 0;
    while (n < 7 && !A.kindAt(Math.floor(o.x + o.dx * (n + 1.5)), Math.floor(o.y + o.dy * (n + 1.5)))) n++;
    if (n < 3) continue;
    trestle(o.x, o.y, o.dx, o.dy, n);
    for (let q = 1; q <= 4; q++) rails(o.dx ? 'rails along x' : 'rails along y', Math.floor(o.x - o.dx * q), Math.floor(o.y - o.dy * q));
  }
  for (const [name, i] of D.rails) rails(name, i % L.w, Math.floor(i / L.w));
  for (const w of D.ways) {
    threshold(w);
  }
  const movers: Mover[] = [];
  L.doors.forEach((d, i) => {
    const way = (d.way as number[]).map((t) => [t % L.w, Math.floor(t / L.w)]), X = way.reduce((s, w) => s + w[0] + 0.5, 0) / way.length, Y = way.reduce((s, w) => s + w[1] + 0.5, 0) / way.length, black = temple(X, Y);
    if (d.kind === 'door') {
      doorway(d.alongX, way[0][0], way[0][1], black);
      movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 7 }, (_, k) => leaf(d.alongX, way[0][0], way[0][1], k / 6, black)) });
    } else if (d.kind === 'templedoor') {
      movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 9 }, (_, k) => templeDoor(D.ways[0], k / 8)) });
      for (const s of [0, 1]) movers.push({ kind: 'chain', i: s, x: X, y: Y, steps: [doorChain(D.ways[0], s, false), doorChain(D.ways[0], s, true)] });
    } else {
      const his = d.kind === 'bossgate';
      gate(d.alongX, X, Y, black, his);
      movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 9 }, (_, k) => bars(d.alongX, X, Y, k / 8, his)) });
    }
  });
  for (const t of D.things) if (t[0] !== 'rubble' || h2(Math.round(t[1] * 8), Math.round(t[2] * 8), 131) < 0.4) thing(t);
  // WHATEVER A TILE IS SHUT FOR IS SEEN THERE: where nothing is named (beside the shaft; where today's floor keeps its small scenes), kegs and
  // broken rock in the mine, one of the bowed in the temple, the winch and its rope beside the shaft
  const named = new Set<number>([...D.things.filter((t) => t[3]).map((t) => Math.floor(t[2]) * L.w + Math.floor(t[1])), ...L.props.map((p) => p.ty * L.w + p.tx), ...L.doors.flatMap((d) => [...d.tiles, ...(d.piers ?? [])])]);
  for (let i = 0; i < L.tiles.length; i++) {
    const x = i % L.w, y = Math.floor(i / L.w);
    if (L.tiles[i] !== 1 || L.walk[i] || L.cut[i] || named.has(i)) continue;
    if (m0 && (m0.alongX ? ab(y + 0.5 - m0.plane) < 1.2 && x >= m0.a && x < m0.a + 3 : ab(x + 0.5 - m0.plane) < 1.2 && y >= m0.a && y < m0.a + 3)) continue;
    const q = ways.shaft;
    if (q && x === q.x && y === q.y) continue;
    if (q && ab(x - q.x) + ab(y - q.y) === 1) thing(['the winding drum', x + 0.5, y + 0.5, 1]);
    else if (temple(x + 0.5, y + 0.5)) thing(['the effigy', x + 0.5, y + 0.5, 1]);
    else { const G = A.groundAt(x + 0.5, y + 0.5), put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): void => { A.add({ f: (a, b, z) => f(a - x - 0.5, b - y - 0.5, z - G), m: m as number, stand: true, d: x + y + 1, box: [x + 0.5 + u0, y + 0.5 + w0, G + z0, x + 0.5 + u1, y + 0.5 + w1, G + z1] }); }; for (let k = 0; k < 9; k++) rock(put, (h2(i, k, 161) - 0.5) * 0.6, (h2(i, k, 162) - 0.5) * 0.6, 0.13 + (k > 5 ? 0.24 : 0), 0.23 - k * 0.01, i + k * 7); }
  }
  moreLamps(D);
  for (const p of L.props) {
    const G = A.groundAt(p.x, p.y), b = temple(p.x, p.y);
    movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [false, true].map((o) => sized(0.68, p.x, p.y, G, chestOf(p.x, p.y, G, o, b))) : p.kind === 'lever' ? [false, true].map((o) => sized(0.85, p.x, p.y, G, leverOf(p.x, p.y, G, o))) : [false, true].map((o) => sized(b ? 0.92 : 0.78, p.x, p.y, G, vessel(p.x, p.y, G, o, b))) });
  }
  (((L as any).hazards ?? []) as Hazard[]).forEach((h, i) => {
    const at = { x: h.x + h.w / 2, y: h.y + h.h / 2 };
    if (h.kind === 'spikes') { grid(h); movers.push({ kind: 'trap', i, ...at, steps: [null, ...Array.from({ length: 6 }, (_, k) => spikes(h, k + 1))] }); }
    else { movers.push({ kind: 'trap', i, ...at, steps: [plate(h, false), plate(h, true)] }); if (h.slot) slot(h.slot); }
  });
  const sh = ways.shaft;
  if (sh) {
    shaftHead(sh.x + 0.5, sh.y + 0.5);
    movers.push({ kind: 'shaft', i: 0, x: sh.x + 0.5, y: sh.y + 0.5, steps: [null, ...Array.from({ length: 13 }, (_, k) => cage(sh.x + 0.5, sh.y + 0.5, 1.4 * (1 - k / 12)))] });
  }
  slimPosts();
  A.seal();
  void start; void chain; void hall;
  return { movers, more: { ways: D.ways, dust, out, part: { w: PW, h: PH, runs: runs(part) }, breathes: { rift: A.rowOf(RIFT), glow: [STONE, CLOTH, ROCK, EARTH].flatMap((m) => [...new Set([3, 4].map((w) => A.rowOf(m, w)))].map((q) => [q, q - A.rowOf(m)])) }, beat } };
}
/** The parts told short: [part, how many tiles], one after another. */
function runs(a: Uint8Array): number[] {
  const o: number[] = [];
  for (let i = 0; i < a.length; ) { let e = i; while (e < a.length && a[e] === a[i]) e++; o.push(a[i], e - i); i = e; }
  return o;
}
