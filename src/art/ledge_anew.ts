// THE LEDGE ROAD ANEW: floor 7 over a lit sea of cloud (behind PLACES_ANEW 7), made with the prison's tool (art/solid/world.ts) and its mountain of
// slate (art/solid/slate.ts). The map is the game's own; this file says how the mountain stands round it and how it is lit; what is set down on it:
// ledge_kit.ts; what lies beyond: ledge_deep.ts. Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and ledge_anew.gd.
//   THE LIGHT COMES FROM BELOW, and it is white: the sun is behind the mountain, but the clouds under the road are lit and shine up. What looks down or out
//     over the edge is bright, the lower the brighter; what looks up is cool slate violet. The road itself looks up: a middle violet grey.
//   THE MOUNTAIN stands behind the road (up the screen) in great tilted plates, and goes on down from its edge in steps, darker and bluer, past the lower edge
//     of any picture: NO BACKGROUND IS EVER SEEN UNDER IT (tools/under_cliff.py), only beside it and over it. The further he comes the lower
//     it stands behind him, till at the eyrie there is none and the sky is all round. NOTHING OF IT HIDES ANYBODY (slate.ts, `cap`).
import * as A from './solid/world';
import { isFloor } from './solid/world';
import * as G from './solid/land';
import * as SL from './solid/slate';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { h2, noise } from './solid/shapes';
import type { Laid, Thing } from './king_tomb';
import * as K from './ledge_kit';
import { BONE, BRONZE, CLAY, CLOTH, CYAN, FEATHER, FIRE, GOLD, HIDE, HOLE, IRON, MIST, PINE, ROAD, ROPE, SKULL, SLATE, SNOW, STONE, WOOD } from './ledge_kit';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** Nine tones a stuff, violet in the dark, white as cloud in the light. */
export const RAMPS: RGB[][] = [];
RAMPS[ROAD] = [[23, 21, 42], [34, 31, 56], [47, 44, 72], [70, 67, 94], [90, 87, 116], [107, 104, 132], [130, 128, 150], [166, 166, 180], [212, 216, 224]];
RAMPS[SLATE] = [[19, 20, 42], [28, 31, 58], [40, 45, 76], [55, 62, 95], [78, 87, 119], [112, 125, 153], [156, 170, 192], [204, 214, 226], [242, 246, 249]];
RAMPS[SNOW] = [[44, 55, 94], [60, 75, 116], [80, 98, 140], [102, 122, 162], [130, 150, 186], [164, 182, 210], [198, 212, 231], [228, 236, 245], [250, 252, 254]];
RAMPS[STONE] = [[25, 24, 46], [36, 36, 62], [52, 53, 82], [72, 74, 103], [97, 100, 127], [128, 132, 154], [165, 170, 187], [205, 210, 219], [240, 244, 246]];
RAMPS[WOOD] = [[28, 25, 50], [43, 38, 67], [63, 54, 80], [87, 73, 90], [113, 96, 102], [143, 124, 119], [176, 157, 144], [211, 196, 180], [240, 232, 220]];
RAMPS[IRON] = [[20, 20, 46], [31, 33, 64], [46, 50, 86], [64, 71, 108], [90, 98, 132], [122, 132, 160], [160, 171, 190], [204, 212, 222], [244, 248, 250]];
RAMPS[ROPE] = [[42, 36, 62], [62, 52, 78], [86, 72, 90], [112, 95, 102], [140, 121, 116], [168, 149, 134], [196, 180, 160], [222, 211, 194], [244, 239, 228]];
RAMPS[CLOTH] = [[26, 16, 52], [40, 24, 74], [58, 34, 94], [78, 46, 112], [102, 62, 130], [130, 86, 150], [162, 120, 174], [196, 164, 200], [228, 210, 230]];
RAMPS[BONE] = [[54, 50, 86], [78, 74, 112], [104, 100, 134], [132, 127, 152], [160, 154, 168], [188, 182, 186], [212, 208, 204], [234, 232, 224], [252, 251, 244]];
RAMPS[BRONZE] = [[30, 24, 50], [46, 34, 62], [68, 48, 70], [96, 66, 74], [126, 88, 78], [158, 116, 86], [192, 152, 104], [226, 198, 150], [250, 238, 210]];
RAMPS[FIRE] = [[84, 16, 62], [132, 22, 76], [186, 34, 90], [226, 62, 104], [246, 106, 112], [254, 156, 120], [255, 200, 140], [255, 232, 184], [255, 250, 228]];
// (MIST: the slate far down under the road, dark and blue)
RAMPS[MIST] = [[14, 17, 42], [20, 26, 57], [28, 37, 73], [38, 51, 92], [54, 70, 114], [78, 99, 143], [112, 135, 173], [154, 176, 203], [198, 212, 228]];
RAMPS[GOLD] = [[50, 28, 62], [80, 44, 70], [116, 68, 72], [154, 98, 68], [190, 132, 68], [218, 166, 80], [238, 198, 108], [250, 224, 154], [255, 246, 208]];
RAMPS[SKULL] = [[96, 12, 66], [128, 18, 76], [164, 24, 86], [198, 34, 96], [222, 50, 108], [238, 78, 122], [246, 112, 138], [252, 156, 164], [255, 206, 200]];
RAMPS[FEATHER] = [[16, 14, 38], [24, 21, 50], [34, 30, 64], [46, 42, 80], [62, 58, 98], [84, 82, 122], [116, 118, 152], [160, 166, 190], [212, 218, 228]];
RAMPS[HIDE] = [[34, 26, 54], [50, 38, 68], [70, 53, 80], [92, 70, 90], [116, 91, 102], [142, 116, 120], [170, 147, 146], [202, 185, 180], [232, 222, 216]];
RAMPS[PINE] = [[14, 26, 50], [19, 37, 62], [26, 51, 74], [36, 67, 84], [51, 86, 94], [74, 110, 108], [106, 138, 128], [150, 176, 160], [204, 220, 206]];
RAMPS[CLAY] = [[44, 28, 58], [66, 40, 72], [92, 56, 82], [120, 74, 88], [146, 96, 96], [172, 124, 112], [198, 158, 140], [224, 196, 180], [246, 232, 220]];
RAMPS[HOLE] = [[13, 13, 34], [18, 19, 44], [25, 27, 56], [34, 37, 70], [46, 51, 88], [62, 69, 108], [84, 93, 132], [112, 123, 158], [150, 162, 190]];
RAMPS[CYAN] = [[10, 70, 96], [12, 98, 124], [16, 128, 152], [24, 160, 180], [44, 192, 206], [84, 220, 228], [134, 240, 242], [190, 252, 250], [240, 255, 255]];

// --- the way ---
/** How far along the way each tile is (0 where he comes in, 1 at her nest), and its nearest neighbours off it. */
let far: Float32Array = new Float32Array(0), open3: Uint8Array = new Uint8Array(0);
let start = [0, 0], nest = [0, 0], hall = [0, 0], looks: number[][] = [];
let bare: number[][] = [];
/** Where the road's edge falls sheer: the bridge that has fallen away hangs there, before the bare rock. */
let sheer: number[] | null = null;
const near2 = (x: number, y: number, p: number[]): number => Math.hypot(x - p[0], y - p[1]);
export const along = (x: number, y: number): number => { const i = Math.floor(x), j = Math.floor(y); return i < 0 || j < 0 || i >= A.W || j >= A.H ? 0 : mx(0, far[j * A.W + i]); };
function measureWay(L: Layout & { start: any; boss: any }): void {
  const n = A.W * A.H, d = new Int32Array(n).fill(-1), q: number[] = [Math.floor(L.start.y) * A.W + Math.floor(L.start.x)];
  d[q[0]] = 0;
  for (let h = 0; h < q.length; h++) for (const e of [1, -1, A.W, -A.W, A.W + 1, A.W - 1, 1 - A.W, -1 - A.W]) { const c = q[h] + e; if (d[c] < 0 && isFloor(c % A.W, Math.floor(c / A.W))) { d[c] = d[q[h]] + 1; q.push(c); } }
  const most = d[Math.floor(L.boss.y) * A.W + Math.floor(L.boss.x)];
  far = new Float32Array(n).fill(-1);
  for (const c of q) far[c] = mn(1, d[c] / most);
  // (and what lies round it, fourteen tiles out, as the nearest of it)
  let edge = q.slice();
  for (let k = 0; k < 15; k++) { const next: number[] = []; for (const c of edge) for (const e of [1, -1, A.W, -A.W]) { const p = c + e; if (p >= 0 && p < n && far[p] < 0) { far[p] = far[c]; next.push(p); } } edge = next; }
}
/** How high the mountain stands behind the road, by how far he has come. */
const HIGHS = [[0, 8.6], [0.16, 8.0], [0.34, 6.6], [0.52, 5.2], [0.68, 3.9], [0.8, 2.6], [0.9, 1.3], [0.955, 0]];
function high(f: number): number { for (let i = 1; i < HIGHS.length; i++) if (f < HIGHS[i][0]) { const [a, p] = HIGHS[i - 1], [b, q] = HIGHS[i]; return p + ((q - p) * (f - a)) / (b - a); } return 0; }
const isOpen = (x: number, y: number): boolean => { const i = Math.floor(x), j = Math.floor(y); return i >= 0 && j >= 0 && i < A.W && j < A.H && open3[j * A.W + i] === 1; };
/** Whether a spot off the road is on the side of the drop. */
export const overDrop = (x: number, y: number): boolean => isOpen(x, y) || along(x, y) > 0.945 || G.sight(x, y, 1, 14) >= 13.5;
const H0 = (x: number, y: number): number => high(along(x, y));
/** NO BACKGROUND UNDER A CLIFF: the rock that carries the road goes down past the lower edge of any picture (tools/under_cliff.py counts it). How deep it is made. */
const DEEP = 20;
/** How much further out than its edge the rock stands, the deeper: it falls sheer, steps out in a ledge, falls again. */
const stepped = (x: number, y: number, z: number): number => { const t = -z - 2.6 + 2.4 * noise((x - y) * 0.13 + 3, 4, 23); return t <= 0 ? 0 : 0.8 * Math.floor(t / 3) + t * 0.03; };
/** Nests far down on the mountain's side, each on a shelf of its own: [x, y, z, how large, its number]. */
let deeps: number[][] = [];
/** A shelf of the mountain's own slate under a nest: a plate that juts out of it, thicker at its back, its rim broken in straight pieces. */
export const shelf = (n: number[], x: number, y: number, z: number): number => {
  const [X, Y, Z, R, s] = n, a = x - X, b = y - Y, u = (a - b) * 0.7071, w = (a + b) * 0.7071, t = z - Z;
  if (t > 0.6 || t < -1.9 || ab(u) > R * 1.9 || w > R * 1.6 || w < -R * 2.4) return 0.5;
  const cut = (h2(Math.floor(u / 0.55 + 40), s, 621) - 0.5) * 0.34, front = w - R * (1.02 - 0.22 * (u / R) * (u / R)) - cut + mx(0, -t) * 0.95;
  return mx(front, ab(u) - R * 1.45 + (h2(Math.floor(w / 0.6 + 40), s, 622) - 0.5) * 0.3 + mx(0, -t) * 0.5, t - u * 0.05, -t - 1.7) * 0.75;
};
export const shelfSkin = (x: number, y: number, z: number, nz: number): void => { if (nz > 0.7) { S.m = SNOW; S.v = 0; return; } S.m = SLATE; const f = ((z * 5.2 + 90) % 1 + 1) % 1; S.v = (f < 0.14 ? -0.9 : 0) + (h2(Math.floor(z * 5.2 + 90), Math.floor((x - y) * 1.3), 641) - 0.5) * 0.8; };
/** The mountain, with those shelves. */
export const rock = (x: number, y: number, z: number): number => { let d = SL.near(x, y, z); if (z < -2) for (const n of deeps) if (ab(x - n[0]) < n[3] * 3.05 && ab(y - n[1]) < n[3] * 3.05) { const e = shelf(n, x, y, z); if (e < d) d = e; } return d; };
/** Whether the middle of a plate lies in the mountain. */
function inside(x: number, y: number, z: number, r: number): boolean {
  const D = G.fromFloor(x, y);
  if (D > 12.5) return false;
  if (D === 0) return z < -0.4;
  if (overDrop(x, y)) return !(sheer && near2(x, y, sheer) < 3.4 && z > -4.6) && z < 0.1 && D < 0.25 + 1.0 * noise(x * 0.42 + 5, y * 0.42 + z * 0.5, 21) + mn(-z, 4) * 0.2 + (z < -4 ? stepped(x, y, z) : 0) + (r - 0.5) * 0.9;
  // (the lower it is the narrower: none of it hangs in the sky behind by itself)
  if (D > mn(6.3, 1.4 + H0(x, y) * 0.8)) return false;
  if (z < 0) return D < 7 - (H0(x, y) < 3 ? 2 : 0);
  for (const b of bare) if (near2(x, y, b) < b[2]) return false;
  const H = high(along(x, y)), rise = mn(1, (D + 0.9) / 2.3), back = D > 6 ? (D - 6) * 0.9 : 0;
  return z < H * rise * (0.62 + 0.72 * noise(x * 0.17, y * 0.17, 22)) + (r - 0.5) * 1.3 - back - (H < 0.4 ? 1 : 0);
}

/** The road's edge over the drop: blocks of the rock, as high as the road at it, lower the further out. */
function edge(x: number, y: number, i: number, j: number): number {
  const l = G.floorLine(x, y), r = h2(i + 500, j + 500, 23);
  if (sheer && near2(x, y, sheer) < 2.3 && l > 0.05) return -99;
  if (l > 1.5 || l < -1.6 || (l > 0.1 && !overDrop(x, y))) return -99;
  if (l < 0.12) return 0;
  return l < 0.42 ? (r < 0.55 ? 0 : -0.35) : l < 0.85 ? (r < 0.3 ? -0.35 : r < 0.7 ? -0.9 : -1.6) : r < 0.35 ? -1.6 : r < 0.7 ? -2.5 : -99;
}
// --- how it is worked ---
/** The flags of the road: rows half a tile deep, each flag a half, one or (seldom) one and a half long; joints that end in a T. */
type Bed = { x0: number; x1: number; y0: number; y1: number; r: number };
const flags = new Map<number, Bed>();
function flagAt(x: number, y: number): Bed {
  const DP = 0.5, RUN = 8, j = Math.floor(y / DP), o = (j & 1) * 0.25 + Math.floor(h2(j, 3, 41) * RUN) / 2, u = (x + o) * 2, c = Math.floor(u / RUN), s = Math.floor(u - c * RUN), key = (j * 512 + c) * RUN + s, was = flags.get(key);
  if (was) return was;
  let a = 0, n = 0;
  for (;;) { const q = h2(c * RUN + a, j, 42), l = mn(RUN - a, q < 0.42 ? 1 : q < 0.94 ? 2 : 3); if (s < a + l) { n = l; break; } a += l; }
  const x0 = (c * RUN + a) / 2 - o, B = { x0, x1: x0 + n / 2, y0: j * DP, y1: (j + 1) * DP, r: h2(c * RUN + a, j, 43) };
  flags.set(key, B);
  return B;
}
export let paths: number[][][] = [];
const FL = 3.95; // (the road's own tone)
export function roadSkin(x: number, y: number): void {
  S.m = ROAD;
  const out = -G.floorLine(x, y), b = flagAt(x, y), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  let v = 0;
  // where everybody walks the slate is worn bare and paler, flag by flag; beside it trodden earth, on which only here and there a flag shows
  let d = 9;
  for (const l of paths[Math.floor(cy) * A.W + Math.floor(cx)] ?? []) { const ux = l[2] - l[0], uy = l[3] - l[1], t = mn(1, mx(0, ((cx - l[0]) * ux + (cy - l[1]) * uy) / (ux * ux + uy * uy || 1))); d = mn(d, near2(cx, cy, [l[0] + ux * t, l[1] + uy * t])); }
  const wide = noise(cx * 0.21, cy * 0.21, 46), worn = d + (b.r - 0.5) * 1.1 < 1.3 + wide * 1.2, flag = worn || wide + (b.r - 0.5) * 0.35 > 0.64;
  if (flag) {
    v = worn ? 0.55 : 0.1;
    v += b.r < 0.09 ? -0.8 : b.r > 0.965 ? 0.7 : 0;
    const fx = x - b.x0, fy = y - b.y0, gx = b.x1 - x, gy = b.y1 - y;
    if (mn(fx, fy, gx, gy) < 0.022) v -= 0.62; else if (mn(gx, gy) < 0.05) v += 0.35;
  } else {
    // (earth and fine scree, in two broad tones; a chip in it now and then)
    const c = h2(Math.floor(x * 10), Math.floor(y * 10), 48);
    v = b.r > 0.9 ? 0.2 : -0.15;
    if (c > 0.975) v += 1.0; else if (c < 0.02) v -= 0.8;
  }
  // old snow at the mountain's foot, in drifts with a clear edge, blue; a rag of it out on the road now and then
  const wall = ab(out) < 3 ? noise(x * 0.55, y * 0.55, 49) : 0, foot = out < 0.9 && !overDrop(x - 1.1, y - 1.1) && G.fromFloor(x - 0.8, y - 0.8) > 0;
  if ((foot && out < (wall - 0.5) * 1.5 + (noise(x * 3.2, y * 3.2, 51) - 0.5) * 0.14) || false) { S.m = SNOW; v = noise(x * 1.7, y * 1.7, 51) > 0.6 ? 0.1 : -0.35; }
  S.v = v;
}
/** (far down the slate is blue: leaf by leaf, first a few of them, so that no line runs across the rock) */
export function deepen(x: number, y: number, z: number): void { if (S.m !== SLATE) return; const [, , c, k] = SL.inBeds(x, y, z); if (-z + (h2(Math.floor(c / 0.2), k, 64) - 0.5) * 4 > 3.8) S.m = MIST; }
export function stoneSkin(x: number, y: number, z: number, _u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what !== 4 && what !== 1) { S.v = (noise(x * 2.4 + z, y * 2.4, 52) - 0.5) * 0.7; return; }
  if (z < -2) for (const n of deeps) if (ab(x - n[0]) < n[3] * 3.05 && ab(y - n[1]) < n[3] * 3.05 && shelf(n, x, y, z) < 0.02) return shelfSkin(x, y, z, nz);
  if (z < -2) { slate(x, y, z, nx, ny, nz); return deepen(x, y, z); }
  slate(x, y, z, nx, ny, nz);
}
function slate(x: number, y: number, z: number, nx: number, ny: number, nz: number): void {
  S.m = SLATE;
  if (nz > 0.7 && ab(z) < 0.06 && G.floorLine(x, y) < 0.5) return roadSkin(x, y);
  const [a, b, c, k] = SL.inBeds(x, y, z), up = nx * SL.UP[0] + ny * SL.UP[1] + nz * SL.UP[2];
  if (up > 0.8) {
    // THE BACK OF A BED: smooth; snow lies on it where it is broad, thick at its upper side, with a clear edge
    // (as the wind left it: from the plate's upper side down, its lower edge torn along the plate)
    const deep = SL.HIT.r * 1.5 - 0.42 + (z > 0 ? 0 : -0.35), t = SL.HIT.back + (noise(a * 1.3, k * 7.7, 53) - 0.5) * 0.36 + (noise(a * 5, k * 7.7, 59) - 0.5) * 0.1;
    if (SL.HIT.plate === 1 && t < deep) { S.m = SNOW; S.v = t > deep - 0.13 ? 0.35 : -0.2; return; }
    S.v = (noise(a * 0.5, k * 5.3, 54) - 0.5) * 0.9 + (h2(Math.floor(a / 0.9 + 400), Math.floor(b / 0.55 + 400), k) > 0.86 ? 0.45 : 0);
    return;
  }
  // ITS BROKEN FRONT: leaves lying on one another, six to nine dots each, a few of them darker; upright cracks where it will split next
  const leaf = 0.2, q = Math.floor(c / leaf), f = c / leaf - q, r = h2(q, k, 56), face = ab(nx * SL.ALONG[0] + ny * SL.ALONG[1] + nz * SL.ALONG[2]) > 0.6 ? b : a, wide = 0.7 + r * 0.7, i = Math.floor(face / wide + r * 7 + 300), g = (face / wide + r * 7 + 300 - i) * wide, one = h2(i, q + k * 9, 57);
  let v = one < 0.12 ? -0.75 : one > 0.9 ? 0.5 : (r - 0.5) * 0.5;
  const calm = noise(face * 0.4, c * 0.5 + k, 58) > 0.56;
  if (!calm) { if (f < 0.14) v -= 0.75; else if (f > 0.84) v += 0.35; if (g < 0.03 && one > 0.35) v -= 0.8; }
  S.v = v;
}
export function otherSkin(m: number, x: number, y: number, z: number, nz: number): void {
  S.v = nz > 0.5 ? 0 : 0.2;
  if (m === FIRE || m === SKULL || m === CYAN) { S.glow = 5; return; }
  if (m === HOLE) { S.glow = K.holeTone(x, y, z); return; }
  if (m === WOOD || m === HIDE) { S.v += (noise((x + y) * 2.4, z * 2.4, 72) - 0.5) * 0.9; return; }
  if (m === ROPE) { S.v += (ab((((x + y + z) * 8 + 90) % 1) - 0.5) - 0.25) * 1.6; return; }
  if (m === IRON || m === GOLD || m === BRONZE) { S.gloss = 0.8; return; }
  if (m === CLOTH) { S.v += (noise((x + y) * 5, 2, 73) - 0.5) * 1.3; return; }
  if (m === PINE || m === FEATHER) S.v += (noise(x * 6, y * 6 + z * 4, 74) - 0.5) * 1.2;
}
// --- the light ---
const norm = (a: number[]): number[] => { const l = Math.hypot(...a); return a.map((q) => q / l); };
/** Whence the clouds shine: how a side is turned to them (well below); and along what line they are seen, over the road's edge (nearly level: the sea goes out to the sky's foot). */
const GLOW = norm([0.64, 0.4, -0.62]), LINE = norm([0.62, 0.46, -0.17]), SKYWARD = norm([0.5, 0.3, 0.95]);
function light(_x: number, _y: number, z: number, nx: number, ny: number, nz: number, flat: boolean, what: number, free: (dx: number, dy: number, dz: number, far: number, things?: boolean) => boolean): [number, number] {
  if (flat) return [FL + 0.25, free(SKYWARD[0], SKYWARD[1], SKYWARD[2], 1.5, true) ? 0 : -0.95];
  const f = nx * GLOW[0] + ny * GLOW[1] + nz * GLOW[2], thing = what === 3;
  if (nz > 0.72) return [(thing ? 3.6 : 2.45) + 0.5 * mx(0, f + 0.35), 0];
  const amb = 1.75 + 0.55 * mx(0, ny) + 0.5 * mx(0, nz);
  if (f < 0.05) return [amb + (thing ? 0.7 : 0), 0];
  const fall = z < 0 ? 1.06 : mx(0.5, 1 - z * 0.055);
  if (free(LINE[0], LINE[1], LINE[2], 11)) return [amb, (1.2 + 3.3 * f) * fall];
  return [amb + (thing ? 0.7 + 1.5 * f : 0.95 * f), 0];
}
export const SKIN: Skin = {
  water: SNOW, mist: MIST, floor: roadSkin, stone: stoneSkin, worked: [SLATE, SLATE, STONE], other: otherSkin, ripple: () => 0, sky: () => 4, land: rock, landAt: (i, j) => G.fromFloor(i + 0.5, j + 0.5) < 9, light, within: () => false, crisp: true,
  // (it goes down out of the picture, darker and bluer the deeper: no cloud takes it, nothing is seen under it)
  foot: () => 9, sink: (z) => 0.86 * (1 - Math.exp(z / 3.9)),
};

// --- a laying ---
export const stuffs = (T = RAMPS): Stuff[] => T.map((tones, m) => ({ tones, steady: m === FIRE || m === SKULL || m === CYAN }));
const EMBER: RGB[] = Array.from({ length: 9 }, () => [255, 200, 160]);
export function paint(T = RAMPS): void {
  A.setLight(1.62, -0.62, 10.5, -DEEP); A.patient(700);
  A.colours(stuffs(T), EMBER, (c) => c);
  // HER SHADOW (the colours' second row): what lies in it goes two tones down and to a deep violet; what burns, burns
  for (const T of [A.CLOUD, A.CLOUD_DAY]) for (let i = 1; i < T.length; i++) {
    const m = Math.floor((i - 1) / 9), t = (i - 1) % 9;
    if (m === FIRE || m === SKULL || m === CYAN) { T[i] = A.NIGHT[i]; continue; }
    const c = A.NIGHT[1 + m * 9 + mx(0, Math.round(t * 0.5 - 0.3))];
    T[i] = [c[0] * 0.86, c[1] * 0.82, c[2] * 0.98].map(Math.round) as RGB;
  }
}
/** What a dot of it is. NOTHING IS SEEN UNDER ROCK: where a crag leans out over nothing, what is under it is the mountain's own dark side. (The hands go down each stretch
 *  row by row: whether there is rock over a column is asked upward once and then known.) */
const overs = new Map<number, [number, number]>();
export function dot(X: number, Y: number, ground: boolean): A.Dot {
  const o = A.look(X, Y, ground), rocky = (q: A.Dot): number => (!q.c ? 0 : q.z > -1.5 ? 1 : 2);
  const was = overs.get(X), dark = (over: number): A.Dot => {
    const leaf = Math.floor((Y + X * 0.27) / 7), t = (((Y + X * 0.27) / 7) % 1 + 1) % 1 < 0.15 && h2(leaf, Math.floor(X / 40), 65) > 0.4 ? 0 : 1;
    o.c = A.rowOf(over === 1 ? SLATE : MIST) + t; o.stand = false; o.z = -1; o.tag = 0;
    return o;
  };
  // (behind a thing that stands there, for when it is gone: rock, or under rock, too)
  if (ground) { const r = rocky(o); if (r) overs.set(X, [Y, r]); return !r && was && was[0] === Y && was[1] > 0 ? dark(was[1]) : o; }
  if (o.c) { overs.set(X, [Y, o.stand ? overs.get(X)?.[0] === Y - 1 ? overs.get(X)![1] : -1 : rocky(o)]); return o; }
  let over = was && was[0] === Y - 1 ? was[1] : -1;
  if (over < 0) { over = 0; for (let y = Y - 1; y > Y - 660 && !over; y--) over = rocky(A.look(X, y, true)); A.look(X, Y, false); }
  overs.set(X, [Y, over]);
  return over ? dark(over) : o;
}
export type Q = { name: string; layout: Layout; things: Thing[]; holds: any; boss: any; way: number[][] };
/** Another look of the same road (in snow, as the game has it: eyrie_snow.ts): its skin, its colours, and what more is stood there once the mountain is. */
export type Look = { skin: Skin; paint: () => void; stand: (q: Q) => void };
export function layLedge(q: Q, look?: Look): Laid {
  deeps = [];
  (look?.paint ?? paint)();
  const L0 = q.layout as any, L = { ...L0, tiles: L0.tiles.slice(), cut: L0.cut.slice(), height: L0.height ?? new Array(L0.w * L0.h).fill(0), stair: L0.stair ?? new Array(L0.w * L0.h).fill(0) };
  const W0 = L.w;
  // (a stronghold's own hall has its own look and is not of this place)
  for (const h of q.holds.holds) for (let j = h.inside.y - 6; j <= h.way.y + h.way.h + 3; j++) for (let i = h.inside.x - 4; i <= h.inside.x + h.inside.w + 3; i++) if (i >= 0 && i < W0 && j >= 0 && j < L.h) (L.tiles[j * W0 + i] = 0), (L.cut[j * W0 + i] = 0);
  // (a tile nobody can step on, where nothing stands: it is not road but rock: a kerb, a ledge, the mountain's foot)
  for (let j = 0; j < L.h; j++) for (let i = 0; i < W0; i++) { const c = j * W0 + i; if (L.tiles[c] === 1 && !L0.walk[c] && !q.things.some((t) => ab(t.x - i - 0.5) < 1.6 && ab(t.y - j - 0.5) < 1.6) && !(L0.props as any[]).some((p) => p.tx === i && p.ty === j)) { L.tiles[c] = 0; L.cut[c] = 0; } }
  const drop = L0.tiles as number[];
  for (let c = 0; c < L.tiles.length; c++) if (L.tiles[c] !== 1) L.tiles[c] = 0;
  A.begin(L as Layout, look?.skin ?? SKIN, 2, undefined, () => [0, false]);
  open3 = new Uint8Array(A.W * A.H);
  for (let j = 0; j < L.h; j++) for (let i = 0; i < W0; i++) if (drop[j * W0 + i] === 3) open3[j * A.W + i] = 1;
  start = [L0.start.x, L0.start.y]; hall = [L0.boss.x, L0.boss.y]; nest = [q.boss.perch.x, q.boss.perch.y]; looks = L0.lookouts.map((l: any) => [l.x, l.y]);
  void start; void hall; void nest; void looks;
  measureWay(L0);
  G.measure();
  flags.clear(); SL.forget();
  paths = [];
  const main = q.way.filter((_, i) => i % 6 === 0 || i === q.way.length - 1);
  for (let i = 1; i < main.length; i++) { const p = [...main[i - 1], ...main[i]]; for (let j = Math.floor(mn(p[1], p[3]) - 3); j <= mx(p[1], p[3]) + 3; j++) for (let k = Math.floor(mn(p[0], p[2]) - 3); k <= mx(p[0], p[2]) + 3; k++) (paths[j * A.W + k] ??= []).push(p); }
  bare = [];
  // THE BRIDGE hangs at an open edge about the middle of the way, away from the lookouts and the strongholds; HER HOARD lies at the mountain's foot in the last third
  const clear = (x: number, y: number, r: number): boolean => q.things.every((t) => near2(x, y, [t.x, t.y]) > r) && (L0.props as any[]).every((p) => near2(x, y, [p.x, p.y]) > r) && q.holds.holds.every((h: any) => near2(x, y, [h.gx, h.gy]) > 9);
  sheer = null;
  let bridge: number[] | null = null, hoard: number[] | null = null;
  for (let k = 0; k < q.way.length && !bridge; k++) { const i = Math.round(q.way.length * 0.47) + (k & 1 ? -1 : 1) * (k >> 1), [x, y] = q.way[Math.max(0, Math.min(q.way.length - 1, i))]; if (looks.some((l) => near2(x, y, l) < 16)) continue; const e = K.edgeNear(x, y, 6, (a, b) => isOpen(a, b)); if (e && clear(e[0], e[1], 1.6)) bridge = e; }
  // (`q.way` goes from the eyrie to where he comes in)
  for (let k = 0; k < q.way.length && !hoard; k++) { const i = Math.round(q.way.length * 0.27) + (k & 1 ? -1 : 1) * (k >> 1), [x, y] = q.way[Math.max(0, Math.min(q.way.length - 1, i))]; for (let r = 0; r < 9; r += 0.25) { const a = x - r * 0.7071, b = y - r * 0.7071; if (G.fromFloor(a, b) > 1.3) { if (!overDrop(a, b) && clear(a, b, 2.6) && !looks.some((l) => near2(a, b, l) < 9)) hoard = [a, b]; break; } } }
  sheer = bridge;
  if (hoard) bare.push([hoard[0], hoard[1], 2.5]);
  SL.slate({ lean: 0.34, roll: 0.24, yaw: -0.26, thick: 1.4, long: 3.5, deep: 1.3, inside });
  SL.edged(edge);
  // OUT OF WHAT THE SMALL ONES CAN COME (`nests`: place, sort): heaps of broken slate at the mountain's foot, holes in the ledge, heaps of bones
  const nests: [number, number, string][] = [], r2 = (v: number): number => Math.round(v * 100) / 100;
  let last = -99;
  for (let i = 8; i < q.way.length - 8; i++) {
    if (i - last < 16) continue;
    const [x, y] = q.way[i];
    if (high(along(x, y)) < 1.2) continue;
    for (let r = 0; r < 8; r += 0.2) {
      const a = x - r * 0.7071, b = y - r * 0.7071, D = G.fromFloor(a, b);
      if (D < 0.05) continue;
      if (!overDrop(a, b) && clear(a, b, 1.7) && !(hoard && near2(a, b, hoard) < 5)) { const R = 0.8 + 0.5 * h2(i, 3, 61); K.scree(a - 0.3, b - 0.3, R, i); nests.push([r2(a + 0.4), r2(b + 0.4), 'scree']); last = i; }
      break;
    }
  }
  for (let j = 2, n = 0; j < L.h - 2; j++) for (let i = 2; i < W0 - 2; i++) {
    const c = j * W0 + i;
    if (L0.tiles[c] === 1 && L.tiles[c] === 0 && overDrop(i + 0.5, j + 0.5) && [1, -1, W0, -W0].filter((e) => L.tiles[c + e] === 1).length >= 2 && !nests.some((p) => Math.hypot(i - p[0], j - p[1]) < 11) && n++ < 24) nests.push([i + 0.5, j + 0.5, 'hole']);
  }
  if (hoard) nests.push([r2(hoard[0]), r2(hoard[1]), 'bones']);
  for (const t of q.things) if (t.what === 'bones and feathers' || t.what === 'a pack mule, picked clean') nests.push([t.x, t.y, 'bones']);
  // NESTS FAR DOWN, one here and there: where the rock steps out toward the eye and nothing nearer hides it
  deeps = [];
  for (let i = 14, was = -99; i < q.way.length - 10; i++) {
    if (i - was < 34) continue;
    const s = i + q.name.length * 7, Z = -3.7 - 1.7 * h2(i, 5, 63), R = 0.55 + 0.35 * h2(i, 6, 63);
    let [x, y] = q.way[i], n = 0;
    while (n++ < 60 && G.floorLine(x, y) < 0.3) (x += 0.15), (y += 0.15);
    if (n > 60 || !overDrop(x, y) || (sheer && near2(x, y, sheer) < 7) || looks.some((l) => near2(x, y, l) < 5)) continue;
    while (n++ < 90 && SL.near(x, y, Z) < 0.02) (x += 0.12), (y += 0.12);
    x -= 0.35 * R; y -= 0.35 * R;
    if (n > 90 || [0.5, 1, 1.6, 2.4, 3.4].some((t) => [-1, 0, 1].some((e) => SL.near(x + t * 1.225 + e * R * 0.7, y + t * 1.225 - e * R * 0.7, Z + 0.3 + t) < 0.02))) continue;
    deeps.push([x, y, Z, R, s]); was = i;
  }
  for (const [x, y, z, R, s] of deeps) K.nestAt(x, y, z, R, s);
  look?.stand(q);
  const more = K.stand(q, { bridge, hoard });
  A.seal();
  return { movers: more.movers, more: { ...more.more, bridge, hoard, nests, looks, perch: nest, way: q.way.filter((_, i) => i % 4 === 0).reverse() } } as unknown as Laid;
}
