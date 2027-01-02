// THE QUARRY ANEW: floor 6 out of doors at noon (behind PLACES_ANEW 6), made with the prison's tool (art/solid/world.ts) and its land in
// benches (art/solid/land.ts). The map is the game's own; this file says how the stone stands round it and what is on it. Baked by
// tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and quarry_anew.gd. What lies beyond, and HE in it: quarry_deep.ts.
//   THE LIGHT: late morning, the sun just over the pit's rim, from the left. What stands throws a long hard blue shadow; and the rim itself, its
//     towers of uncut stone, its hoists and pines, lie as one skyline over every floor (`skyline`), its edge along the way: in and out of the sun.
//     HIS HALL has no sun at all, till he has torn himself out of his cliff.
//   THE LAND: behind a floor (up the screen) the benches the stone was cut in go up; before it, and where the way lies open, they go down into
//     the pit, and over the pit is the far wall with him in it. NOTHING OF IT HIDES ANYBODY: its height is held under what lies behind it.
//   HIS WALL: where he sleeps the pale stone goes over into his own blue grey stone, block by block, so that he and it are one.
import * as A from './solid/world';
import { isFloor } from './solid/world';
import * as G from './solid/land';
import { blockLong, course } from './solid/hewn';
import type { Layout, Obj, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover, Thing } from './king_tomb';
import { area, turn } from './yard_anew';

const { S } = A;
type Put = Parameters<typeof A.add>[0];
export const DUST = 0, LIME = 1, HARD = 2, GRASS = 3, PINE = 4, WOOD = 5, IRON = 6, ROPE = 7, CLOTH = 8, BONE = 9, MILK = 10, FIRE = 11, MIST = 12, GOLD = 13, SKULL = 14, OCHRE = 15, WARM = 16;
/** Nine tones a stuff, blue in the shade, turning over rose to the sun's cream. */
/** (taken by the quarry's golem too: golem_right_stone.ts) */
export const RAMPS: RGB[][] = [
  /* dust  */ [[28, 34, 66], [38, 47, 80], [44, 58, 94], [58, 76, 109], [76, 92, 122], [158, 142, 134], [200, 178, 145], [218, 197, 158], [229, 210, 172]],
  /* lime  */ [[32, 38, 70], [42, 54, 88], [59, 75, 109], [80, 96, 128], [122, 118, 138], [174, 152, 138], [208, 183, 150], [236, 214, 176], [252, 240, 212]],
  /* hard  */ [[28, 30, 56], [42, 46, 76], [60, 66, 100], [78, 83, 116], [100, 98, 128], [128, 121, 141], [156, 147, 160], [186, 177, 181], [218, 208, 202]],
  /* grass */ [[20, 40, 56], [28, 54, 66], [42, 74, 76], [58, 94, 80], [82, 114, 78], [116, 140, 78], [150, 164, 82], [184, 186, 96], [212, 206, 126]],
  /* pine  */ [[14, 28, 52], [18, 40, 64], [24, 54, 74], [32, 70, 78], [44, 88, 78], [64, 108, 76], [92, 130, 76], [126, 152, 82], [164, 176, 98]],
  /* wood  */ [[32, 26, 56], [50, 38, 72], [74, 52, 80], [102, 70, 80], [132, 92, 84], [164, 118, 90], [194, 148, 106], [220, 180, 134], [240, 212, 170]],
  /* iron  */ [[22, 22, 46], [32, 34, 64], [46, 50, 84], [64, 70, 104], [88, 94, 124], [118, 122, 144], [154, 154, 166], [196, 194, 192], [238, 234, 222]],
  /* rope  */ [[44, 38, 66], [66, 54, 80], [92, 74, 88], [120, 98, 94], [150, 124, 102], [178, 152, 114], [204, 180, 134], [226, 206, 162], [244, 230, 196]],
  /* cloth */ [[24, 18, 52], [36, 26, 74], [50, 36, 96], [66, 48, 116], [86, 64, 136], [110, 84, 152], [138, 110, 168], [172, 146, 188], [208, 188, 212]],
  /* bone  */ [[52, 50, 88], [76, 74, 114], [104, 102, 136], [134, 130, 152], [166, 158, 162], [196, 186, 172], [220, 210, 186], [240, 232, 206], [254, 248, 228]],
  /* milk  */ [[20, 36, 58], [28, 52, 76], [40, 72, 96], [58, 96, 116], [84, 122, 134], [122, 152, 152], [164, 184, 170], [206, 212, 190], [244, 240, 216]],
  /* fire  */ [[84, 16, 62], [132, 22, 76], [186, 34, 90], [226, 62, 104], [246, 106, 112], [254, 156, 120], [255, 200, 140], [255, 232, 184], [255, 250, 228]],
  /* mist  */ [[70, 84, 120], [84, 98, 134], [98, 114, 146], [116, 130, 156], [134, 146, 164], [152, 160, 170], [172, 174, 174], [194, 190, 180], [214, 206, 188]],
  /* gold  */ [[56, 30, 62], [86, 46, 70], [122, 68, 70], [160, 96, 66], [196, 130, 66], [222, 164, 76], [240, 196, 100], [250, 222, 144], [255, 244, 200]],
  /* skull */ [[96, 12, 66], [128, 18, 76], [164, 24, 86], [198, 34, 96], [222, 50, 108], [238, 78, 122], [246, 112, 138], [252, 156, 164], [255, 206, 200]],
  /* iron rust */ [[34, 34, 60], [48, 46, 76], [58, 56, 88], [72, 72, 100], [116, 94, 100], [142, 108, 94], [164, 126, 102], [184, 148, 118], [212, 182, 150]],
  /* warm  */ [[28, 34, 66], [38, 47, 80], [44, 58, 94], [58, 76, 109], [78, 92, 120], [174, 146, 124], [212, 180, 131], [229, 200, 150], [238, 212, 164]],
];
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** How high each lift stands: into the pit, the shelf at an edge, the cliff's lifts, his wall's. */
const LIFTS = [-4.7, -3.0, -1.4, 0.42, 1.55, 2.95, 4.35, 6.3, 8.3];
let standing: number[][] = [], perch: number[] = [0, 0], hold: number[] = [0, 0], start: number[] = [0, 0], bossR = 0, seed = 0;
/** (while a thing is stood: the number all its parts bear, so that they are one piece) */
let one = 0;
/** (whether the walls are cut in blocks: solid/hewn.ts) */
let hewn = false;
/** (the holes cut for feet: dark within) */
let feet: number[][] = [];
/** (where the masons' things are, for whoever looks through a laying: x, y, which) */
export let masonsAt: number[][] = [];
const near2 = (x: number, y: number, p: number[]): number => Math.hypot(x - p[0], y - p[1]);
const put = (f: F3, m: Obj['m'], b: number[], stand = true, d = b[0] + b[1]): Obj => A.add({ f, m, box: b, stand, d, id: stand && one ? one : undefined });

/** The numbers that are leaves: they lean in the wind. */
export const PINES = [1 + PINE * 9, 1 + PINE * 9 + 9];
// --- the land ---
/** Whether the benches behind the floor are left out here, so that one sees over the pit. */
function opened(x: number, y: number, kb: number): boolean {
  if (kb < 11 || near2(x, y, perch) < 21 || near2(x, y, hold) < 9) return false;
  return near2(x, y, start) < 15 ? near2(x, y, start) > 5 || x - y > start[0] - start[1] : noise(x * 0.055 + seed, y * 0.055, 7) > 0.46;
}
function lift(x: number, y: number): number {
  const D = G.fromFloor(x, y);
  if (D === 0 || D > 13) return -1;
  const kf = G.sight(x, y, 1, 14), kb = G.sight(x, y, -1, 16), n = noise(x * 0.31, y * 0.31, 11), m = noise(x * 0.13 + 9, y * 0.13, 12), cap = G.highest(kb);
  const bite = h2(Math.floor(x / 2.5), Math.floor(y / 2.5), 13);
  const down = (): number => (D < 0.7 + n * 0.9 ? 2 : D < 1.7 + n * 1.2 ? 1 : D < 2.7 + n * 1.5 ? 0 : -1);
  if (kf < 13 && opened(x, y, kb)) return D < 0.5 && bite < 0.4 ? 3 : down();
  const thick = 5 + m * 4.2;
  if (kf > thick || (D > 6 && kf > 5)) return down();
  let k = D < 0.55 + n * 0.7 && m < 0.66 ? 4 : D < 1.5 + n * 1.3 ? 5 : 6;
  const p = near2(x, y, perch);
  if (p < 9.5 && y < perch[1] + 1.5) k = p < 4 + n * 1.6 + bite ? 8 : p < 6.4 + n * 2 ? 7 : 6;
  while (k > 3 && LIFTS[k] > cap) k--;
  return k;
}
/** Whether a block of the land is of his own hard stone (0 to 1: how surely). */
function hardAt(x: number, y: number, z: number): boolean {
  const p = near2(x, y, perch) + ab(z) * 0.15;
  return p < 14 && p < 8 + 5 * h2(Math.floor((x + z) / 1.4), Math.floor((y + z) / 1.4), Math.floor(z / 1.4) + 31);
}

// --- how it is worked ---
/** THE PAVING: one laying. Rows a tile deep; slabs of three lengths in them, one, one and a half and two (as today's floor here has them); the joints of one row lie on the
 *  halves, those of the next between them, so that every joint ends in a T and none runs on through a slab. */
type Bed = { x0: number; x1: number; y0: number; y1: number; r: number };
const beds = new Map<number, Bed>(), DEEP = 1, RUN = 12;
export function bedAt(x: number, y: number): Bed {
  const j = Math.floor(y / DEEP), o = (j & 1) * 0.25 + Math.floor(h2(j, 3, 41) * RUN) / 2, u = (x + o) * 2, c = Math.floor(u / RUN), s = Math.floor(u - c * RUN), key = (j * 512 + c) * RUN + s, was = beds.get(key);
  if (was) return was;
  let a = 0, n = 0;
  for (;;) {
    const q = h2(c * RUN + a, j, 42); let l = mn(RUN - a, q < 0.38 ? 2 : q < 0.75 ? 3 : 4);
    if (RUN - a - l === 1) l = RUN - a - 2 > 1 && RUN - a <= 4 ? RUN - a : l - 1; // (none shorter than a tile)
    if (s < a + l) { n = l; break; }
    a += l;
  }
  const x0 = (c * RUN + a) / 2 - o, B = { x0, x1: x0 + n / 2, y0: j * DEEP, y1: (j + 1) * DEEP, r: h2(c * RUN + a, j, 43) };
  beds.set(key, B);
  return B;
}
/** (tiles where men are at work: chips lie there) */
let work: number[][][] = [];
/** (the ways from place to place, by tile) */
let paths: number[][][] = [];
function floorSkin(x: number, y: number): void {
  const b = bedAt(x, y), fx = x - b.x0, fy = y - b.y0, gx = b.x1 - x, gy = b.y1 - y, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  // WHERE THE LIGHT LIES WARMER: broad slanting pieces of the floor along the light's way, slab by slab
  S.m = near2(cx, cy, perch) < 6 + b.r * 4 ? HARD : noise(along(cx, cy) * 0.07, across(cx, cy) * 0.2, 44) + (b.r - 0.5) * 0.1 > 0.52 ? WARM : DUST;
  let v = b.r < 0.08 ? -1 : b.r > 0.975 ? 0.9 : 0;
  // (where everybody walks, from place to place, the stone is worn a tone paler: broad, slab by slab, its edge frayed, gone here and there)
  if (v === 0) { let d = 9; for (const l of paths[Math.floor(cy) * A.W + Math.floor(cx)] ?? []) { const ux = l[2] - l[0], uy = l[3] - l[1], t = mn(1, mx(0, ((cx - l[0]) * ux + (cy - l[1]) * uy) / (ux * ux + uy * uy || 1))); d = mn(d, near2(cx, cy, [l[0] + ux * t, l[1] + uy * t])); } if (d + (b.r - 0.5) * 1.5 < 1.25 && noise(cx * 0.16, cy * 0.16, 46) > 0.34) v = 0.9; }
  if (mn(fx, fy, gx, gy) < 0.022) v = -1.0;
  else if (mn(gx, fy) < 0.05) v += 0.4;
  // chips and dust: at the walls' feet, and where men are at work
  let near = G.footAway(x, y) * 0.7, at = false;
  for (const w of work[Math.floor(y) * A.W + Math.floor(x)] ?? []) { const d = near2(x, y, w) - 0.8; if (d < near) (near = d), (at = true); }
  if (near < 0.75 && v > -1) { const c = h2(Math.floor(x * 11), Math.floor(y * 11), 45), k = (at ? 0.12 : 0.07) * (1 - mx(0, near) / 0.75); if (c > 1 - k) v += 1.1; else if (c < k * 0.8) v -= 1.2; }
  S.v = v + 0.9;
}
function stoneSkin(x: number, y: number, z: number, _u: number, nx: number, ny: number, nz: number, what: number): void {
  const land = what === 4 || what === 1;
  if (land) S.m = hardAt(x, y, z) ? HARD : LIME;
  if (nz > 0.7) {
    if (land && ab(z) < 0.06) return floorSkin(x, y);
    if (!land) { S.v = (noise(x * 2.2, y * 2.2, 51) - 0.5) * 0.9; return; }
    const k = G.levelAt(x, y), D = G.fromFloor(x, y), e = k < 0 ? 0 : -G.rim(x, y, k);
    // (grass on the mountain's own top, back from the cut edges, with bare stone showing in broad patches)
    if (z > 2.5 && S.m === LIME && e > 0.35 + noise(x * 0.8, y * 0.8, 52) * 1.0 && D > 1.1 && noise(x * 0.28, y * 0.28, 53) < 0.72) {
      S.m = GRASS;
      const g = noise(x * 0.55, y * 0.55, 54);
      S.v = g > 0.62 ? 0.5 : g < 0.32 ? -1.1 : -0.35;
      if (noise(x * 3.1, y * 3.1, 55) > 0.8) S.v -= 0.9;
      return;
    }
    const d = noise(x * 0.4, y * 0.4, 56);
    S.v = z < -0.5 ? -0.3 + z * 0.12 : d > 0.6 ? 0.45 : 0;
    if (hewn && z < 0.5) {
      // (a kerb or a ledge is no floor: a tone darker, unswept, the pick's strokes still on it, a little grass in its joints)
      const g = noise(x * 1.1, y * 1.1, 58), c = h2(Math.floor(x * 9), Math.floor(y * 9), 59);
      S.v = -1 + (d > 0.6 ? 0.3 : 0);
      if (ab((y / 0.21) % 1 - 0.5) > 0.4 && noise(x * 1.7, y * 5, 60) > 0.6) S.v -= 0.9;
      else if (c > 0.93) S.v += 1.1;
      if (g > 0.74 && c > 0.35 && S.m === LIME) { S.m = GRASS; S.v = c > 0.75 ? 0.2 : -0.7; }
    }
    const i = Math.floor(x / 1.3 + Math.floor(y / 0.9) * 0.4), fx = (x / 1.3 + Math.floor(y / 0.9) * 0.4 - i) * 1.3, fy = y - Math.floor(y / 0.9) * 0.9;
    if (d < 0.6 && mn(fx, fy) < 0.03) S.v -= 1;
    // (the drill's holes along an edge where the next lift is to be split off)
    if (e > 0.1 && e < 0.16 && ab((((x + y) / 0.2 + 90) % 1) - 0.5) < 0.17 && noise(x * 0.2, y * 0.2, 57) > (hewn ? 0.7 : 0.5)) S.v -= 1.7;
    return;
  }
  const right = nx > 0.5, along = right ? y : x;
  // (inside his hole: fresh broken stone, and at its end the day)
  if (land && z > 0.05 && ab(x - perch[0]) < 4.2 && y < perch[1] + 1 && y > perch[1] - 4.3 && hole(x, y, z) < 0.12) { S.v = y < perch[1] - 2.85 ? 9 : right ? 2.4 : 1.2; return; }
  // (what the blazing floor throws back into the shade)
  let v = right ? 1.5 : 0.1;
  if (land && hewn) {
    for (const h of feet) if (z > h[2] - 0.01 && z < h[2] + 0.15 && ab(x - h[0]) < 0.6 && ab(y - h[1]) < 0.6 && G.near(x + (ab(nx) > 0.5 ? 0.1 : 0), y + (ab(ny) > 0.5 ? 0.1 : 0), z + 0.16) < 0) { S.v = -2; S.lit = 1; return; }
    v = right ? (z < 0 ? 0.95 : 0.35) : 0.85; // (a corner is seen: its side to the lower right is the dark one, in the shade as in the sun)
    // HEWN IN BLOCKS: what the shape does the skin leaves alone: joints on the shape's own, one block in fourteen another tone, the drill's half holes on few
    const co = course(z), q = Math.floor(z / co + 40), f0 = (z / co + 40 - q) * co, wide = blockLong(q, right), k = along / wide + (q & 1) * 0.5, i = Math.floor(k), f = (k - i) * wide, r = h2(i, q, right ? 62 : 63), big = noise(along * 0.33, z * 0.33, 67);
    v += r < 0.05 ? -0.6 : r > 0.95 ? 0.5 : 0;
    if (big < 0.55 || r > 0.8) { if (f < 0.028 || f0 < 0.026) v -= 0.8; else if (f0 > co - 0.03) v += 0.35; }
    if (big > 0.72 && z - Math.floor(z / 1.45) * 1.45 > 0.85 && ab((((along / 0.15) % 1) + 1) % 1 - 0.5) < 0.2) v -= 0.6;
    if (right && z > 0 && z < 0.7) v += 0.5 * (1 - z / 0.7);
  } else if (land) {
    // courses as high as today's, their blocks no longer; the joints quiet, gone in half the shade; the half holes of the drill down some of them
    const co = z < 0 ? 0.36 : 0.29, q = Math.floor(z / co + 40), f0 = z / co + 40 - q, wide = 0.6 + h2(q, right ? 1 : 2, 61) * 0.35, i = Math.floor(along / wide + (q & 1) * 0.5), f = (along / wide + (q & 1) * 0.5 - i) * wide, r = h2(i, q, right ? 62 : 63), quiet = right && noise(along * 0.5, z * 0.5, 67) > 0.45;
    v += r < 0.07 ? -0.7 : r > 0.94 ? 0.5 : 0;
    if (!quiet) { if (f < 0.028 || f0 < 0.09) v -= 0.8; else if (f < 0.056 || f0 > 0.9) v += 0.4; }
    if (noise(along * 0.55, Math.floor(z / 1.45), 68) > 0.6 && z - Math.floor(z / 1.45) * 1.45 > 0.85 && ab((((along / 0.15) % 1) + 1) % 1 - 0.5) < 0.2) v -= 0.6;
    // (one bed of darker stone runs through all of it at the same height, one of ochre)
    const b = z + noise(along * 0.3, 3, 64) * 0.3;
    if (ab(b - 0.75) < 0.12 || ab(b - 3.4) < 0.17 || ab(b + 2.2) < 0.2) v -= 0.6;
    // (and where it comes out at an edge it has run down the face, in thin streaks of unlike length)
    const top0 = z - Math.ceil(z / 1.45) * 1.45, fall = h2(Math.floor(along * 14), 3, 65);
    if (S.m === LIME && fall > 0.7 && -top0 < (fall - 0.5) * 2 && noise(along * 0.16, 5, 66) > 0.78) S.m = OCHRE;
    if (right && z > 0 && z < 0.7) v += 0.5 * (1 - z / 0.7);
  }
  void ny;
  S.v = v;
}
export function otherSkin(m: number, x: number, y: number, z: number, nz: number): void {
  S.v = nz > 0.5 ? 0 : 0.9;
  if (m === FIRE || m === SKULL) { S.lit = 5; S.v = 3.4; return; }
  if (m === PINE) { S.v = (noise(x * 5, y * 5 + z * 4, 71) - 0.5) * 1.6 - 0.2; return; }
  if (m === WOOD) { S.v += (noise((x + y) * 2.2, z * 2.2, 72) - 0.5) * 0.9; return; }
  if (m === ROPE) { S.v += (ab((((x + y + z) * 8 + 90) % 1) - 0.5) - 0.25) * 1.8; return; }
  if (m === IRON || m === GOLD) { S.gloss = 0.8; return; }
  if (m === CLOTH) { S.v += (noise((x + y) * 5, 2, 73) - 0.5) * 1.6; return; }
}
/** THE HOLE HE LEAVES, as deep as a cottage: his legs, his trunk, his shoulders, his head with its crown. */
export const hole: F3 = (x, y, z) => {
  const a = ab(x - perch[0]), b = y - perch[1];
  if (a > 4.2 || z > 8.2 || b > 2.5 || b < -4.2) return 0.6;
  const q = (h2(Math.floor(x * 2.3), Math.floor(z * 2.3), 97) - 0.5) * 0.22; // (broken, not cut)
  const f = mn(mx(ab(a - 0.85) - 0.62, z - 2.6), mx(a - 1.55 - mx(0, z - 3) * 0.2, 2.2 - z, z - 6.2), mx(ab(a - 2.3) - 0.75, ab(z - 5) - 1.15 + mx(0, a - 2) * 0.5), mx(a - 0.95, z - 7.5 + (((x * 2.4 + 90) % 1) - 0.3) * 0.5, 5.5 - z));
  return mx(f + q, -3.1 - b) * 0.7;
};
const land: F3 = (x, y, z) => { const d = G.near(x, y, z) * 0.95; return ab(x - perch[0]) < 5 && ab(y - perch[1]) < 5 && z > 0.02 && z < 8.4 ? mx(d, -hole(x, y, z)) : d; };
// --- the sun ---
/** THE SKYLINE'S SHADOW: the pit's rim stands left of everything, out of sight, with towers of uncut stone on it, hoists and pines; the sun is just
 *  over it. Followed over the floor the way the light goes (s along it, c across it), each strip of the floor begins in its shadow and comes out of it
 *  about where the way goes, so that he walks in and out of the sun. Its edge is cut in blocks, straight across. */
const FX = 1.62, FY = -0.62, FL = Math.hypot(FX, FY), WIDE = 1.7;
let strips = new Map<number, number[][]>(), wayC = new Map<number, number[]>(), hallAt: number[] = [0, 0];
const along = (x: number, y: number): number => (x * FX + y * FY) / FL, across = (x: number, y: number): number => (x * -FY + y * FX) / FL;
/** (three strips are one tower's breadth: its head is one straight cut) */
function stripOf(i: number): number[][] {
  let L = strips.get(i);
  if (L) return L;
  L = [];
  const g = Math.floor(i / 3), floors = (n: number): number[][] => {
    const O: number[][] = [], c = (n + 0.5) * WIDE;
    let from = NaN;
    for (let s = -160; s < 260; s += 0.25) {
      const x = (s * FX - c * FY) / FL, y = (s * FY + c * FX) / FL, on = x > 1 && y > 1 && x < A.W - 2 && y < A.H - 2 && G.fromFloor(x, y) < 0.2;
      if (on && Number.isNaN(from)) from = s;
      if (!on && !Number.isNaN(from)) { if (s - from > 1.2) O.push([from, s]); from = NaN; }
    }
    return O;
  };
  const mid = floors(g * 3 + 1);
  for (const [a, b] of floors(i)) {
    const M = mid.find((m) => m[0] < b && m[1] > a) ?? [a, b], ways = [0, 1, 2].flatMap((k) => wayC.get(g * 3 + k) ?? []).filter((w) => w > M[0] - 2 && w < M[1] + 2), q = Math.round(M[0] / 9), tower = h2(g, q, 141);
    // (to where the way crosses it, a good piece this side of it or beyond; where no way goes, some third of it)
    const at = ways.length ? ways.reduce((p, w) => p + w, 0) / ways.length + (tower - 0.8) * 13 : M[0] + (M[1] - M[0]) * (0.15 + 0.4 * tower);
    L.push([a, b, mx(0.8, mn((b - a) * 0.78, at - a)), i - g * 3 === 1 ? h2(g, q, 143) : 0.5]);
  }
  strips.set(i, L);
  return L;
}
/** His hall and the way's last bend before it: all in the shade of his cliff, to a cut edge. */
const inHall = (x: number, y: number): boolean => Math.hypot((x - hallAt[0]) * 0.94, y - hallAt[1]) < 16.2 + h2(Math.floor(across(x, y) / 2.2), 7, 144) * 2.4 || near2(x, y, perch) < 11;
export function sunny(x0: number, y0: number, z: number): boolean {
  const x = x0 + A.AX * z, y = y0 + A.AY * z, h = Math.hypot((x - hallAt[0]) * 0.94, y - hallAt[1]);
  // (his hall and the way's last bend before it: all in the shade of his cliff, to a cut edge)
  if (h < 16.2 + h2(Math.floor((across(x, y)) / 2.2), 7, 144) * 2.4 || near2(x0, y0, perch) < 11) return false;
  const c = across(x, y), s = along(x, y), i = Math.floor(c / WIDE), f = c / WIDE - i - 0.5;
  for (const [a, b, to, r] of stripOf(i)) if (s > a - 1.5 && s < b + 0.5) {
    const u = s - a - to;
    if (u < 0) return false;
    // (what stands on the rim there: a pine, a hoist's arm, a tower's broken head)
    if (r < 0.34) return !(u < 3.4 && ab(f) < 0.46 * (1 - u / 3.4) * (0.72 + 0.28 * ((u * 1.6) % 1)));
    if (r > 0.72) return !((u < 4.6 && ab(f) < 0.07) || (u < 4.6 && u > 1 && ab(f - (u - 1) * 0.13) < 0.05) || (u > 3.2 && u < 4 && ab(f - 0.4) < 0.1));
    return true;
  }
  return true;
}
const SKIN: Skin = {
  water: MILK, mist: MIST, floor: floorSkin, stone: stoneSkin, worked: [LIME, LIME, HARD], other: otherSkin, ripple: () => 0, sky: (x, y, r) => (noise((x - y) * 0.5, (x + y) * 2.2, 93) > 0.72 ? 4.4 : 3.1) + r * 0.6, land, within: sunny, low: { land: 0.267, things: 0.667, from: 0.45, within: (x, y) => !inHall(x, y) }, landAt: G.landAt,
  // (the pit's haze: the lower the paler, in flat steps torn sideways)
  foot: (_k, x, y, z, nx) => {
    const n = (noise((x - y) * 0.35 + 7, z * 1.4, 91) - 0.5) * 1.5, k = -z + n;
    return k > 6.6 ? -1 : k > 5.5 ? 5 : k > 4.5 ? (nx > 0.5 ? 3 : 5) : k > 3.6 ? (nx > 0.5 ? 1 : 4) : 9;
  },
};

// --- what stands on it ---
/** Three pines: a tall one, a broad low one, a thin old one. Skirts of branches, cut in points, each hanging over the next. */
export function pine(X: number, Y: number, z0: number, kind: number, h: number, s: number): void {
  const n = [6, 4, 5][kind], R = [0.62, 0.78, 0.44][kind] * (h / 2.6), a0 = h2(s, 1) * 6, lean = (h2(s, 2) - 0.5) * 0.16, bare = 1;
  const f: F3 = (x, y, z) => {
    const t = z - z0, a = x - X - lean * t, b = y - Y, q = Math.hypot(a, b), an = Math.atan2(b, a) + a0;
    let d = mx(q - 0.07, t - h * (bare < 1 ? 0.98 : 0.6), -t);
    for (let i = 0; i < n; i++) {
      const lo = h * (0.13 + (0.72 * i) / n) , hi = lo + (h * bare - h * 0.13) * (1.5 / n), u = (t - lo) / (hi - lo);
      if (u < -0.3 || u > 1.1) continue;
      const r = R * (1 - (0.82 * i) / n) * (1 - u), w = 0.8 + 0.2 * ab(((an / 6.2832) * (7 - (i >> 1)) + i * 0.4 + 20) % 1 - 0.5) * 4 - 0.2;
      d = mn(d, mx((q - r * w) * 0.7, lo - 0.05 * r * 10 * (q / (R + 0.1)) - t, t - hi));
    }
    return d * 0.8;
  };
  put(f, (x, y, z) => (Math.hypot(x - X - lean * (z - z0), y - Y) < 0.09 ? WOOD : PINE), [X - R - 0.2, Y - R - 0.2, z0, X + R + 0.2, Y + R + 0.2, z0 + h], false);
}
/** A block of cut stone, broken at one corner; `z0` what it lies on. */
export function block(X: number, Y: number, r: number, h: number, s: number, z0 = 0, stand = true, m = LIME, d = X + Y): void {
  const t = (h2(s, 3) - 0.5) * 0.7, c = Math.cos(t), q = Math.sin(t), k = r * (0.75 + 0.35 * h2(s, 4)), g = h2(s, 5) * 0.5 + 1.1, w = r * 1.5;
  put((x, y, z) => { const a = (x - X) * c + (y - Y) * q, b = -(x - X) * q + (y - Y) * c; return mx(ab(a) - r, ab(b) - k, z - z0 - h, z0 - z, (a / r + b / k + ((z - z0) / h) * 0.9 - g - 0.95) * r * 0.5, -(mx(ab(z - z0 - h * 0.62) - 0.02, 0)) - 9); }, m, [X - w, Y - w, z0, X + w, Y + w, z0 + h], stand, d);
}
/** A chip of a broken corner. */
export function chip(X: number, Y: number, z0: number, r: number, s: number, m: number): void {
  const t = h2(s, 3) * 3, c = Math.cos(t), q = Math.sin(t), k = r * (0.6 + 0.4 * h2(s, 4)), h = r * (0.8 + 0.5 * h2(s, 5));
  put((x, y, z) => { const a = (x - X) * c + (y - Y) * q, b = -(x - X) * q + (y - Y) * c, u = z - z0; return mx(ab(a) - r, ab(b) - k, u - h, -u, (a + b * 0.5 + u * 1.2 - r * 0.9) * 0.61, (-a + b + u * 0.8 - r * 1.1) * 0.61); }, m, [X - r * 1.5, Y - r * 1.5, z0, X + r * 1.5, Y + r * 1.5, z0 + h], false);
}
/** A cone of scree at a wall's foot, lying against it: out of such the small ones break. */
function scree(X: number, Y: number, z0: number, R: number, h: number, s: number): void {
  // (broken stones on a cone of dust, the big ones rolled furthest)
  const m = hardAt(X, Y, 0) ? HARD : LIME;
  put((x, y, z) => { const a = x - X, b = y - Y, q = mx(oct(a, b, 0), Math.hypot(a, b) * 0.97); return mx((z - z0 - h * (hewn ? 0.3 : 0.7) * (1 - q / R)) * 0.6, z0 - z); }, m, [X - R, Y - R, z0, X + R, Y + R, z0 + h], false);
  for (let i = 0; i < 22; i++) {
    const a = h2(i, s, 1) * 6.28, q = R * (0.02 + 1.05 * h2(i, s, 2)), r = 0.09 + 0.13 * h2(i, s, 3) + (q / R) * 0.08, x = X + Math.cos(a) * q, y = Y + Math.sin(a) * q;
    block(x, y, r, r * 1.5, i * 13 + s, mx(z0, z0 + h * (hewn ? 0.3 : 0.7) * (1 - q / R) - r * 0.5), false, m);
  }
}
export const beam = (x: number, y: number, z: number, a: number[], b: number[], r: number): number => { // (square: between two points, upright or lying)
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], l = Math.hypot(ux, uy, uz), px = x - a[0], py = y - a[1], pz = z - a[2], t = (px * ux + py * uy + pz * uz) / l;
  const fx = px - (ux * t) / l, fy = py - (uy * t) / l, fz = pz - (uz * t) / l;
  return mx(mx(ab(fx), ab(fy), ab(fz)) * 0.9 + Math.hypot(fx, fy, fz) * 0.1 - r, -t, t - l) * 0.85;
};
/** The great crane: a mast on a cross of beams, three stays, a jib that leans out, and what hangs from it. */
function crane(X: number, Y: number, z0: number, h: number, wayX: number, wayY: number, load: 'block' | 'obelisk', stand: boolean, d = X + Y): void {
  const r = 0.09 + h * 0.012, tx = X + wayX, ty = Y + wayY, top = z0 + h;
  put((x, y, z) => {
    let q = beam(x, y, z, [X, Y, z0], [X, Y, top], r);
    q = mn(q, mx(ab(x - X) - 0.95, ab(y - Y) - 0.13, z - z0 - 0.2), mx(ab(y - Y) - 0.95, ab(x - X) - 0.13, z - z0 - 0.2));
    for (const [a, b] of [[0.85, 0], [-0.85, 0], [0, 0.85], [0, -0.85]]) q = mn(q, beam(x, y, z, [X + a, Y + b, z0 + 0.1], [X, Y, z0 + h * 0.42], r * 0.6));
    return mn(q, beam(x, y, z, [X, Y, z0 + h * 0.3], [tx, ty, top + h * 0.12], r * 0.85));
  }, WOOD, [mn(X - 1, tx - 0.2), mn(Y - 1, ty - 0.2), z0, mx(X + 1, tx + 0.2), mx(Y + 1, ty + 0.2), top + h * 0.12 + 0.2], stand, d);
  const e = top + h * 0.12, hang = load === 'block' ? z0 + h * 0.42 : z0 + h * 0.72;
  put((x, y, z) => mn(capsule(x, y, z, [X, Y, top], [tx, ty, e], 0.035, 0.035), capsule(x, y, z, [tx, ty, e], [tx, ty, hang + 0.7], 0.035, 0.035), capsule(x, y, z, [X, Y, top], [X - wayX * 0.7, Y - wayY * 0.7, z0], 0.03, 0.03)), ROPE,
    [mn(X - ab(wayX), tx) - 0.1, mn(Y - ab(wayY), ty) - 0.1, z0, mx(X + ab(wayX), tx) + 0.1, mx(Y + ab(wayY), ty) + 0.1, e + 0.1], stand, d + 0.01);
  if (load === 'block') {
    put((x, y, z) => mx(ab(x - tx) - 0.42, ab(y - ty) - 0.36, ab(z - hang) - 0.34), LIME, [tx - 0.42, ty - 0.36, hang - 0.34, tx + 0.42, ty + 0.36, hang + 0.34], stand, d + 0.02);
    put((x, y, z) => mn(mx(ab(x - tx) - 0.45, ab(y - ty) - 0.05, ab(z - hang) - 0.37), mx(ab(y - ty) - 0.39, ab(x - tx) - 0.05, ab(z - hang) - 0.37)), IRON, [tx - 0.46, ty - 0.4, hang - 0.38, tx + 0.46, ty + 0.4, hang + 0.38], stand, d + 0.03);
  }
}
/** A cart on four wheels, its box flared; `full` of broken stone. */
function cart(X: number, Y: number, full: boolean, along: 'x' | 'y', z0 = 0, stand = true, d = X + Y): void {
  const V = turn(X, Y, along);
  put(V((u, w, z1) => {
    const z = z1 - z0, k = 0.3 + (z - 0.3) * 0.22, body = mx(ab(u) - k - 0.16, ab(w) - k, ab(z - 0.52) - 0.24);
    let q = mx(body, -mx(ab(u) - k - 0.09, ab(w) - k + 0.07, 0.36 - z));
    for (const a of [-0.28, 0.28]) q = mn(q, mx(Math.hypot(u - a, z - 0.17) - 0.17, ab(ab(w) - 0.32) - 0.045));
    return q * 0.9;
  }), V((_u, w, z) => (z - z0 < 0.33 && ab(w) > 0.26 ? 1 : 0)) as unknown as F3, area(X, Y, along, 0.62, 0.48, z0, z0 + 0.78), stand, d);
  const o = A.objsNow()[A.objsNow().length - 1], f = V((_u, w, z) => (z - z0 < 0.34 && ab(w) > 0.265 ? 1 : ab(z - z0 - 0.66) < 0.04 ? 1 : 0));
  o.m = (x, y, z) => (f(x, y, z) ? IRON : WOOD);
  if (full) put((x, y, z) => { const a = x - X, b = y - Y, i = Math.floor(x * 5), j = Math.floor(y * 5); return mx(Math.hypot(a, b) - 0.42, z - z0 - 0.92 + Math.hypot(a, b) * 0.62 - h2(i, j, 5) * 0.1, z0 + 0.5 - z) * 0.6; }, LIME, [X - 0.42, Y - 0.42, z0 + 0.5, X + 0.42, Y + 0.42, z0 + 1.02], stand, d + 0.02);
}
/** An obelisk lying on rollers, its point down the slope; half of it still in the rough. */
function obelisk(X: number, Y: number, along: 'x' | 'y', marked: boolean): void {
  const V = turn(X, Y, along), l = 1.75;
  put(V((u, w, z) => { const k = 0.44 - (u + l) * 0.075; return mx(ab(w) - k, ab(z - 0.2 - k) - k, -l - u, (u - l + 0.35) * 0.75 + mx(ab(w), ab(z - 0.2 - k)) * 1.0 - 0.22, u - l); }), V((u, w, z) => (marked && ab(w) < 0.16 && z > 0.5 && ab(((u + 5) % 0.9) - 0.45) < 0.2 ? 1 : 0)) as unknown as F3, area(X, Y, along, l + 0.05, 0.5, 0.18, 1.1), true, X + Y);
  const o = A.objsNow()[A.objsNow().length - 1], g = V((u, w, z) => (marked && ab(w) < 0.17 && z > 0.6 && ab(((u + 5) % 0.9) - 0.45) < 0.2 ? SKULL : LIME));
  o.m = g;
  put(V((u, w, z) => mn(mx(Math.hypot(((u + 5.4) % 0.9) - 0.45, z - 0.1) - 0.1, ab(w) - 0.7, ab(u) - 1.5))), WOOD, area(X, Y, along, 1.6, 0.7, 0, 0.2), true, X + Y - 0.05);
}
/** Poles, boards, a ladder: men worked here. */
function scaffold(X: number, Y: number, along: 'x' | 'y', h: number, z0 = 0, stand = true, long = 0.8, d = X + Y): void {
  const V = turn(X, Y, along);
  put(V((u, w, z1) => {
    const z = z1 - z0;
    let q = mx(ab(ab(u) - long + 0.06) - 0.05, ab(ab(w) - 0.3) - 0.05, z - h);
    q = mn(q, mx(ab(u) - long - 0.12, ab(w) - 0.4, ab((((z - 0.95) / 1.15 + 20.5) % 1) - 0.5) * 1.15 - 0.045, 0.5 - z, z - h + 0.1));
    q = mn(q, mx(ab((u + (z % 1.15) * 1.1 - 0.62) * 0.7) - 0.035, ab(w - 0.33) - 0.035, z - h + 0.2, ab(u) - long));
    return q;
  }), WOOD, area(X, Y, along, long + 0.15, 0.42, z0, z0 + h), stand, d);
}
export function ladder(X: number, Y: number, h: number, face: 'x' | 'y', z0 = 0): void {
  const V = turn(X, Y, face === 'y' ? 'x' : 'y'), k = 0.16;
  put(V((u, w0, z1) => { const z = z1 - z0, w = (face === 'y' ? w0 : -w0) - 0.42 + z * k; return mn(mx(ab(ab(u) - 0.19) - 0.035, ab(w) - 0.04, z - h), mx(ab(u) - 0.19, ab(w) - 0.03, ab((((z + 0.1) / 0.27) % 1) - 0.5) * 0.27 - 0.03, z - h + 0.1)); }), WOOD, [X - 0.6, Y - 0.6, z0, X + 0.6, Y + 0.6, z0 + h], false);
}
/** The cult's shrieking skull, flat, half a unit high: its slanting eyes and its long mouth are what is not there. */
/** (in the working quarry the cult's cloth is plain: src/art/quarry_cut.ts) */
let plainCloth = false;
export const setPlainCloth = (v: boolean): void => { plainCloth = v; };
const skullOn = (a0: number, z0: number): boolean => {
  if (plainCloth) return false;
  const a = ab(a0), z = z0;
  if (z > 0.02 ? Math.hypot(a / 0.21, (z - 0.02) / 0.25) > 1 : a > 0.19 + z * 0.24 || z < -0.32) return false;
  if (Math.hypot((a - 0.092) / 0.062, (z - 0.035 + a * 0.35) / 0.072) < 1) return false;
  return !(z < -0.085 && z > -0.275 && a < 0.07 + z * 0.08);
};
function banner(X: number, Y: number): void {
  put((x, y, z) => mn(oct(x - X, y - Y, 0.045), mx(ab(x - X - 0.32) - 0.42, oct(y - Y, z - 2.6, 0.035))), WOOD, [X - 0.15, Y - 0.06, 0, X + 0.76, Y + 0.06, 2.75], true, X + Y);
  put((x, y, z) => mx(ab(x - X - 0.36) - 0.3, ab(y - Y - 0.03 * Math.sin(x * 14 + z * 2)) - 0.02, z - 2.56, 0.8 + 0.4 * noise(x * 8, 3, 5) - z) * 0.8, (x, _y, z) => (skullOn((x - X - 0.36) * 0.8, (z - 1.95) * 0.7) ? BONE : CLOTH), [X + 0.04, Y - 0.07, 0.75, X + 0.68, Y + 0.07, 2.58], true, X + Y + 0.02);
}
function brazier(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y; let q = mx(oct(a, b, 0.15 + (z - 0.72) * 0.55), 0.72 - z, z - 0.98); for (let k = 0; k < 3; k++) q = mn(q, capsule(a, b, z, [Math.cos(k * 2.1) * 0.1, Math.sin(k * 2.1) * 0.1, 0.78], [Math.cos(k * 2.1) * 0.3, Math.sin(k * 2.1) * 0.3, 0], 0.03, 0.03)); return q; }, (x, y, z) => (z > 0.93 && Math.hypot(x - X, y - Y) < 0.24 ? FIRE : IRON), [X - 0.36, Y - 0.36, 0, X + 0.36, Y + 0.36, 1], true, X + Y);
  A.lamp(X, Y, 1.1, 1.2, 1, { dark: true });
}
function tent(X: number, Y: number, along: 'x' | 'y'): void {
  const K = 0.84, V0 = turn(X, Y, along), V = (f: F3): F3 => V0((u, w, z) => f(u / K, w / K, z / K) * K), M = (f: F3): F3 => V0((u, w, z) => f(u / K, w / K, z / K));
  put(V((u, w, z) => mx(ab(u) - 0.95, (ab(w) * 1.35 + z - 1.5 + 0.06 * Math.sin(u * 5)) * 0.58, -mx(ab(w) * 1.7 + z - 1.05, 0.7 - u))), V((u, w, z) => (ab(w) * 1.7 + z < 1.06 && u > 0.68 ? 1 : 0)) as unknown as F3, area(X, Y, along, 0.95, 1.15, 0, 1.55), true, X + Y);
  const o = A.objsNow()[A.objsNow().length - 1], g = M((u, w, z) => (skullOn(u * 0.62 + 0.05, (z - 0.82) * 0.62) && w !== 0 ? BONE : CLOTH));
  o.m = g;
  put(V((u, w, z) => mx(mn(ab(u - 0.95), ab(u + 0.95)) - 0.04, ab(ab(w) * 1.35 + z - 1.52) * 0.58 - 0.035, z - 1.85)), WOOD, area(X, Y, along, 1.02, 1.2, 0, 1.85), true, X + Y + 0.02);
}
/** The redoubt's gatehouse, out of the quarry's own stone: two towers before a keep, a skull burning on its door till the seal breaks. */
function gatehouse(X: number, Y: number): void {
  const d = X + Y - 0.2, c = X;
  // (a block with teeth all round its head)
  const keepOf = (a: number, b: number, z: number, ra: number, rb: number, h: number): number => {
    const t = (v: number, r: number): number => { const n = mx(1, Math.round(r / 0.45)), w = (2 * r) / (2 * n + 1), q = (v + r) / (2 * w); return (ab(q - Math.floor(q) - 0.25) - 0.25) * 2 * w; };
    const box = mx(ab(a) - ra, ab(b) - rb), teeth = mx(box, -(box + 0.2), mn(mx(t(a, ra), rb - 0.2 - ab(b)), mx(t(b, rb), ra - 0.2 - ab(a))), z - h, h - 0.6 - z);
    return mn(mx(box, z - h + 0.4), teeth);
  };
  const arch: F3 = (x, _y, z) => mx(ab(x - c) - 0.66, z > 1.35 ? Math.hypot(x - c, z - 1.35) - 0.66 : -1);
  put((x, y, z) => {
    const a = x - c, b = y - Y;
    const tower = keepOf(ab(a) - 1.55, b + 0.45, z, 0.72, 0.72, 4.5), wall = mx(keepOf(a, b + 0.55, z, 1, 0.4, 3.1), -arch(x, y, z)), keep = keepOf(a, b + 2.6, z, 1.5, 1.4, 6.0);
    const lip = mx(ab(ab(a) - 1.55) - 0.78, ab(b + 0.45) - 0.78, ab(z - 3.95) - 0.07), foot = mx(ab(ab(a) - 1.55) - 0.8, ab(b + 0.45) - 0.8, z - 0.35);
    return mn(tower, wall, keep, lip, foot, mx(ab(Math.hypot(a, mx(0, z - 1.35)) - 0.76) - 0.12, ab(b + 0.16) - 0.12, z - 2.2));
  }, LIME, [X - 2.4, Y - 4.05, 0, X + 2.4, Y + 0.4, 6.1], true, d);
  for (const s of [-1, 1]) {
    put((x, y, z) => mx(ab(x - c - s * 1.55) - 0.33, ab(y - Y - 0.32 - 0.03 * Math.sin(x * 12)) - 0.03, z - 3.7, 1.6 + 0.4 * noise(x * 7, 2, 6) - z) * 0.8, (x, _y, z) => (skullOn((x - c - s * 1.55) * 0.75, (z - 2.95) * 0.62) ? BONE : CLOTH), [c + s * 1.55 - 0.36, Y + 0.24, 1.55, c + s * 1.55 + 0.36, Y + 0.4, 3.72], true, d + 0.02);
    put((x, y, z) => mx(ab(y - Y + 0.45) - 0.07, ab(x - c - 2.27) - 0.05, ab(z - (s > 0 ? 2.8 : 1.3)) - 0.34), IRON, [c + 2.2, Y - 0.55, 0.9, c + 2.34, Y - 0.35, 3.2], true, d + 0.02);
  }
}
export const gateLeaf = (X: number, Y: number, open: boolean): Put[] => [{
  f: (x, y, z) => mx(ab(x - X) - 0.66, open ? ab(y - Y + 0.88) - 0.03 : ab(y - Y + 0.42) - 0.06, z > 1.35 ? Math.hypot(x - X, z - 1.35) - 0.66 : -z),
  m: open ? CLOTH : (x, _y, z) => (skullOn((x - X) * 0.62, (z - 1.05) * 0.62) ? SKULL : ab(((x - X) / 0.33 + 20.5) % 1 - 0.5) < 0.06 ? IRON : WOOD),
  stand: true, d: X + Y - 0.17, box: [X - 0.7, Y - 1, 0, X + 0.7, Y - 0.3, 2.05],
}];
export function altar(X: number, Y: number): Put[] {
  return [{ f: (x, y, z) => mn(mx(ab(x - X) - 0.86, ab(y - Y) - 0.36, z - 0.62, -mx(ab(ab(((x - X + 0.255) / 0.51 + 9) % 1 - 0.5) * 0.51) - 0.13, ab(y - Y) - 0.16, 0.5 - z)), mx(ab(x - X) - 0.95, ab(y - Y) - 0.45, z - 0.14)), m: HARD, stand: true, d: X + Y, box: [X - 0.96, Y - 0.46, 0, X + 0.96, Y + 0.46, 0.64] }];
}
/** A hoist's frame over a hole or a way, two posts and a beam, a plumb block hung in it. */
function frame(X: number, Y: number, along: 'x' | 'y', half: number, h: number, z0: number, d: number, stand = true): void {
  const V = turn(X, Y, along);
  put(V((u, w, z1) => { const z = z1 - z0, a = ab(u); return mn(mx(ab(a - half) - 0.12, ab(w) - 0.12, z - h), mx(a - half - 0.35, ab(w) - 0.13, ab(z - h) - 0.12), mx(ab((a - half + 0.6 - (z - h + 0.7)) * 0.7) - 0.06, ab(w) - 0.06, h - 0.72 - z, z - h, a - half), mx(ab((ab(w) - 0.55 + z * 0.55) * 0.85) - 0.05, ab(a - half) - 0.06, z - 1.05)); }), WOOD, area(X, Y, along, half + 0.4, 0.6, z0, z0 + h + 0.14), stand, d);
}
/** THE WAY ON: an adit cut in the cliff (or in a block of it that was left standing), its mouth heaped shut until he has fallen. */
function wayOn(X: number, Y: number, along: 'x' | 'y'): void {
  const d = along === 'x' ? X + Y - 0.9 : X + Y + 0.6, V = along === 'x' ? turn(X, Y - 1.1, 'x') : turn(X + 1.4, Y, 'y'), s = along === 'x' ? 1 : -1;
  // (u along the front; w toward him where it looks down the screen, away from the eye where it looks up it)
  put(V((u, w0, z) => { const w = w0 * s; return mn(mx(ab(u) - 1.75, ab(w) - 1.05, z - (along === 'x' ? 2.3 : 1.95), -mx(ab(u) - 0.8, z > 0.95 ? Math.hypot(u, z - 0.95) - 0.8 : -1, -0.4 - w)), mx(ab(u) - 1.35, ab(w + 0.2) - 0.7, z - (along === 'x' ? 2.95 : 2.3))); }), (x, y, z) => (hardAt(x, y, z) ? HARD : LIME), along === 'x' ? [X - 1.8, Y - 2.2, 0, X + 1.8, Y, 3] : [X + 0.3, Y - 1.8, 0, X + 2.5, Y + 1.8, 3], true, d);
  if (along === 'x') frame(X, Y + 0.35, 'x', 1.15, 2.5, 0, d + 0.4); else frame(X + 0.1, Y, 'y', 1.15, 2.5, 0, d - 0.9);
}
export function heap(X: number, Y: number, along: 'x' | 'y', left: number): Put[] {
  const out: Put[] = [];
  for (let i = 0; i < 9; i++) {
    if (i >= left) continue;
    const u = (h2(i, 3, 95) - 0.5) * 1.5, w = 0.1 + h2(i, 4, 95) * 0.6, z0 = i < 4 ? 0.42 : i < 7 ? 0.06 : 0.75, r = 0.26 + 0.12 * h2(i, 5, 95), t = h2(i, 6, 95) * 3, x0 = along === 'x' ? X + u : X + 0.55 - w * 0.7, y0 = along === 'x' ? Y - 0.35 + w * 0.7 : Y + u, c = Math.cos(t), q = Math.sin(t);
    out.push({ f: (x, y, z) => { const a = (x - x0) * c + (y - y0) * q, b = -(x - x0) * q + (y - y0) * c; return mx(ab(a) - r, ab(b) - r * 0.8, ab(z - z0 - r * 0.6 - a * 0.2) - r * 0.7); }, m: LIME, stand: true, d: along === 'x' ? X + Y + 0.1 : X + Y + 0.4, box: [x0 - 0.55, y0 - 0.55, 0, x0 + 0.55, y0 + 0.55, z0 + 0.7] });
  }
  return out;
}
function great(X: number, Y: number, what: string): void {
  // (tries at a giant, given up: half a face, a hand; leaned at the cliff's foot or standing on its block)
  if (what === 'hand') {
    put((x, y, z) => {
      const a = x - X, b = y - Y;
      let q = mn(mx(ab(a) - 0.5, ab(b) - 0.4, z - 0.5), mx(oct(a, b, 0.2), 0.4 - z, z - 1.3), mx(ab(a) - 0.36 + mx(0, 1.5 - z) * 0.3, ab(b) - 0.17, ab(z - 1.5) - 0.32));
      for (let i = 0; i < 4; i++) q = mn(q, beam(a, b, z, [-0.27 + i * 0.18, 0, 1.75], [-0.42 + i * 0.27, 0.06, 2.2 + (i === 1 || i === 2 ? 0.2 : 0)], 0.075));
      return mn(q, beam(a, b, z, [-0.3, 0, 1.4], [-0.68, 0.05, 1.8], 0.085));
    }, LIME, [X - 0.8, Y - 0.5, 0, X + 0.8, Y + 0.5, 2.5], true, X + Y);
    return;
  }
  put((x, y, z) => {
    const a = x - X, w = y - Y + z * 0.16, r = mx(ab(a) - 0.72 + mx(0, 0.55 - z) * 0.5, z - 1.9);
    // (left of its nose finished, right of it still in the rough)
    if (a > 0.08) return mx(r, ab(w + 0.12) - 0.26 - (h2(Math.floor(a * 6), Math.floor(z * 6), 3) - 0.5) * 0.12) * 0.7;
    const eye = Math.hypot(a + 0.36, (z - 1.22) * 1.7) - 0.17, brow = mx(ab(a + 0.36) - 0.3, ab(z - 1.42) - 0.09, w - 0.3), nose = mx(ab(a) - 0.12, ab(z - 1.02) - 0.28, w - 0.4 + (z - 0.8) * 0.4), mouth = mx(ab(a) - 0.3, ab(z - 0.5) - 0.045);
    return mn(mx(r, ab(w + 0.1) - 0.26, -mx(eye, 0.06 - w), -mx(mouth, 0.05 - w)), brow, nose);
  }, LIME, [X - 0.8, Y - 0.75, 0, X + 0.8, Y + 0.45, 1.95], true, X + Y);
}
/** (all that is stood while `f` runs is one piece) */
export function whole(f: () => void): void { one = A.objsNow().length + 1 + A.W * A.H; f(); one = 0; }
/** (where he is in his wall, for a look that lays this land its own way) */
export const setPerch = (p: number[]): void => { perch = p; };
export function thing(t: Thing): void {
  const { x: X, y: Y, what } = t, s = Math.round(X * 31 + Y * 17), d = X + Y, along: 'x' | 'y' = h2(s, 90) < 0.5 ? 'x' : 'y';
  switch (what) {
    case 'brazier': return brazier(X, Y);
    case 'campfire': put((x, y, z) => { const q = Math.hypot(x - X, y - Y), a = Math.atan2(y - Y, x - X); return mn(mx(ab(q - 0.34) - 0.09, z - 0.15, ab((((a / 6.2832) * 9 + 9) % 1) - 0.5) * 0.24 - 0.09), mx(q - 0.2, z - 0.1)); }, (x, y) => (Math.hypot(x - X, y - Y) < 0.22 ? FIRE : LIME), [X - 0.45, Y - 0.45, 0, X + 0.45, Y + 0.45, 0.2], false); A.lamp(X, Y, 0.18, 1.2, 1, { dark: true }); return;
    case 'banner': return banner(X, Y);
    case 'skulls':
      put((x, y, z) => mn(oct(x - X, y - Y, 0.045), mx(ab(x - X) - 0.38, oct(y - Y, z - 1.75, 0.035))), WOOD, [X - 0.4, Y - 0.06, 0, X + 0.4, Y + 0.06, 2.3], true, d);
      for (const [a, z0] of [[0, 2.35], [-0.34, 1.45], [0.34, 1.5]]) put((x, y, z) => { const p = x - X - a, q = y - Y, r = z - z0; return mn(mx(Math.hypot(p, q, r) - 0.15, -(Math.hypot(ab(p) - 0.055, q - 0.13, r) - 0.045)), box(p, q, r, 0, 0.03, -0.14, 0.08, 0.08, 0.06)); }, BONE, [X + a - 0.17, Y - 0.17, z0 - 0.22, X + a + 0.17, Y + 0.17, z0 + 0.17], true, d + 0.01);
      return;
    case 'tent': return tent(X, Y, along);
    case 'rack': for (let i = 0; i < 4; i++) put((x, y, z) => capsule(x, y, z, [X - 0.45 + i * 0.28, Y + 0.25, 0], [X - 0.4 + i * 0.28, Y - 0.05, 1.7], 0.028, 0.028), (_x, _y, z) => (z > 1.42 ? IRON : WOOD), [X - 0.6, Y - 0.2, 0, X + 0.6, Y + 0.35, 1.72], true, d + 0.01); put((x, y, z) => mn(mx(ab(ab(x - X) - 0.6) - 0.05, ab(y - Y) - 0.05, z - 1.1), mx(ab(x - X) - 0.65, ab(y - Y) - 0.05, mn(ab(z - 0.95), ab(z - 0.4)) - 0.04)), WOOD, [X - 0.66, Y - 0.06, 0, X + 0.66, Y + 0.06, 1.1], true, d); return;
    case 'drum': put((x, y, z) => mx(Math.hypot(x - X, z - 0.62) - 0.36, ab(y - Y) - 0.3), (x, y, z) => (y - Y > 0.27 ? (skullOn((x - X) * 0.95, (z - 0.62) * 0.95) ? CLOTH : BONE) : ab(ab(y - Y) - 0.2) < 0.04 ? ROPE : WOOD), [X - 0.37, Y - 0.31, 0.25, X + 0.37, Y + 0.31, 1], true, d); put((x, y, z) => mx(ab(ab(x - X) - 0.36) - 0.04, ab(ab(y - Y) - 0.2) - 0.04, z - 0.6), WOOD, [X - 0.41, Y - 0.25, 0, X + 0.41, Y + 0.25, 0.6], true, d - 0.01); return;
    case 'cage': put((x, y, z) => { const a = ab(x - X), b = ab(y - Y), g = (v: number): number => ab(((v / 0.22 + 20.5) % 1) - 0.5) * 0.22 - 0.028, w = mx(a, b); return mn(mx(ab(w - 0.6) - 0.028, g(a < b ? x - X : y - Y), z - 1.6), mx(w - 0.66, 0.54 - w, mn(ab(z - 0.06), ab(z - 0.85), ab(z - 1.6)) - 0.06), mx(ab(a - 0.6) - 0.06, ab(b - 0.6) - 0.06, z - 1.66)); }, WOOD, [X - 0.67, Y - 0.67, 0, X + 0.67, Y + 0.67, 1.67], true, d); return;
    case 'block': return block(X, Y, 0.42, 0.62, s);
    case 'stacked': block(X, Y, 0.46, 0.66, s, 0); block(X + 0.04, Y - 0.02, 0.36, 0.56, s + 9, 0.66, true, LIME, d + 0.01); return;
    case 'sledge':
      put((x, y, z) => mn(mx(Math.hypot(((x - X + 2.18) % 0.45) - 0.225, z - 0.08) - 0.08, ab(y - Y) - 0.5, ab(x - X) - 0.66), mx(ab(x - X) - 0.7, ab(ab(y - Y) - 0.3) - 0.06, ab(z - 0.2) - 0.05)), WOOD, [X - 0.72, Y - 0.52, 0, X + 0.72, Y + 0.52, 0.27], true, d - 0.02);
      block(X, Y, 0.48, 0.6, s, 0.25); return;
    case 'obelisk': return obelisk(X, Y, along, false);
    case 'cult obelisk': return obelisk(X, Y, along, true);
    case 'scaffolding': return scaffold(X, Y, along, 2.2);
    case 'cart': return cart(X, Y, false, along);
    case 'cart full': return cart(X, Y, true, along);
    case 'crane': return crane(X, Y, 0, 3.5, 1.1, -0.3, 'block', true);
    case 'rope': put((x, y, z) => mn(oct(x - X, y - Y, 0.028), mx(oct(x - X, y - Y, 0.13), ab(z - 0.4) - 0.14)), (_x, _y, z) => (z > 0.55 ? ROPE : WOOD), [X - 0.15, Y - 0.15, 0.25, X + 0.15, Y + 0.15, 1.6], true, d); return;
    case 'ladder': return ladder(X, Y, 1.9, 'y');
    case 'great face': case 'hand': return great(X, Y, what);
    case 'gatehouse': if (isFloor(Math.floor(X), Math.floor(Y))) gatehouse(X, Y); return;
    case 'way on': return wayOn(X, Y, 'x');
    case 'way on x': return wayOn(X, Y, 'y');
    case 'way in': case 'way in x': {
      const g: 'x' | 'y' = what === 'way in' ? 'x' : 'y', w = g === 'x' ? 1 : -1;
      frame(X, Y, g, 1.0, 2.2, 0, d + (g === 'x' ? 0.3 : -0.3));
      const V = turn(X, Y, g);
      put(V((u, v, z) => mx(ab(ab(u) - 0.33) - 0.024, z - 0.05, -v * w - 0.3, v * w - 2.6)), IRON, area(X, Y, g, 0.45, 2.7, 0, 0.08), false);
      put(V((u, v, z) => mx(ab(u) - 0.5, ab((((v + 20) / 0.34) % 1) - 0.5) * 0.34 - 0.05, z - 0.03, -v * w - 0.3, v * w - 2.6)), WOOD, area(X, Y, g, 0.62, 2.7, 0, 0.04), false);
      return;
    }
    default: return; // (what can be opened or broken is among what moves)
  }
}

/** WHAT TELLS HOW BIG A WALL IS: a mason's things, at the size they have beside him, on a ledge or a kerb where nobody walks. `face`: where the wall is (0 behind it to the upper left, 1 to the upper right). */
function masons(kind: number, X: number, Y: number, z0: number, face: number, wall: number, cut: (...b: number[]) => void): void {
  const b = (r: number, h: number): number[] => [X - r, Y - r, z0, X + r, Y + r, z0 + h];
  const wedges = (): void => { // (a row of iron wedges in the stone, the mallet laid down beside them)
    const V = turn(X, Y, face ? 'x' : 'y');
    put(V((u, w, z) => mx(ab(((u + 8 * 0.15) / 0.15 % 1) - 0.5) * 0.15 - 0.032, ab(w + 0.08) - 0.045, z - z0 - 0.1, ab(u) - 0.37)), IRON, b(0.42, 0.12), false);
    put(V((u, w, z) => mn(mx(ab(u + 0.1) - 0.075, ab(w - 0.14) - 0.1, ab(z - z0 - 0.08) - 0.08), capsule(u, w, z, [-0.05, 0.14, z0 + 0.08], [0.34, 0.18, z0 + 0.04], 0.024, 0.024))), WOOD, b(0.42, 0.18), false);
  };
  const wx = face ? X : X - 0.25, wy = face ? Y - 0.25 : Y; // (the wall's own foot)
  const bucket = (x0: number, y0: number, h: number): Obj => put((x, y, z) => { const r = Math.hypot(x - x0, y - y0), t = z - h; return mn(mx(r - 0.1 - t * 0.14, t - 0.27, -mx(r - 0.08 - t * 0.14, 0.06 - t)), mx(ab(Math.hypot(x - x0, t - 0.27) - 0.13) - 0.014, ab(y - y0) - 0.014)); }, (_x, _y, z) => (ab(z - h - 0.2) < 0.022 || z - h > 0.275 ? IRON : WOOD), [x0 - 0.17, y0 - 0.17, h, x0 + 0.17, y0 + 0.17, h + 0.42], false);
  switch (kind) {
    case 0: { // (a ladder leaned at the wall)
      const h = mn(wall + 0.3, 2.1);
      put(turn(wx, wy, face ? 'x' : 'y')((u, w0, z) => { const t = z - z0, w = w0 - 0.42 + (t * 0.34) / h; return mn(mx(ab(ab(u) - 0.19) - 0.035, ab(w) - 0.04, t - h), mx(ab(u) - 0.19, ab(w) - 0.03, ab((((t + 0.1) / 0.27) % 1) - 0.5) * 0.27 - 0.03, t - h + 0.1)); }), WOOD, area(wx, wy, face ? 'x' : 'y', 0.24, 0.5, z0, z0 + h), false);
      return;
    }
    case 1: { // (a plank on two poles against the wall, a bucket on it)
      const V = turn(wx, wy, face ? 'x' : 'y'), h = mn(1.15, wall * 0.7);
      put(V((u, w, z) => { const t = z - z0; return mn(mx(ab(ab(u) - 0.62) - 0.035, ab(w - 0.4) - 0.035, t - h - 0.3), mx(ab(ab(u) - 0.62) - 0.03, ab(w - 0.2) - 0.24, ab(t - h + 0.06) - 0.035), mx(ab(u) - 0.86, ab(w - 0.2) - 0.18, ab(t - h) - 0.03)); }), WOOD, area(wx, wy, face ? 'x' : 'y', 0.9, 0.46, z0, z0 + h + 0.32), false);
      bucket(face ? wx + 0.3 : wx + 0.2, face ? wy + 0.2 : wy + 0.3, z0 + h + 0.03);
      return;
    }
    case 2: return wedges();
    case 3: { // (holes for a man's feet, cut one over another up the wall, to the left and to the right)
      const top = mn(wall - 0.25, 2.6);
      for (let k = 0; 0.35 + k * 0.32 < top; k++) { const u = (k & 1 ? 0.14 : -0.14), z = z0 + 0.3 + k * 0.32; if (face) cut(wx + u - 0.09, wy - 0.5, z, wx + u + 0.09, wy + 0.02, z + 0.14); else cut(wx - 0.5, wy + u - 0.09, z, wx + 0.02, wy + u + 0.09, z + 0.14); feet.push([wx, wy + 0, z]); }
      return;
    }
    default: { // (a rope in a coil, its iron hook beside it)
      put((x, y, z) => { const q = Math.hypot(x - X + 0.08, y - Y); let d = 9; for (let k = 0; k < 3; k++) d = mn(d, Math.hypot(q - 0.17 + k * 0.012, z - z0 - 0.04 - k * 0.07) - 0.04); return mn(d, capsule(x, y, z, [X + 0.06, Y + 0.12, z0 + 0.04], [X + 0.3, Y + 0.02, z0 + 0.04], 0.032, 0.032)); }, ROPE, b(0.42, 0.24), false);
      put((x, y, z) => { const p = x - X - 0.4, q = y - Y + 0.03, r = Math.hypot(p, q); return mx(r - 0.11, 0.055 - r, ab(z - z0 - 0.045) - 0.035, mn(p + 0.02, q + 0.02) - 0.03 > 0 ? 0.04 : -1); }, IRON, [X + 0.27, Y - 0.16, z0, X + 0.53, Y + 0.1, z0 + 0.1], false);
    }
  }
}

// --- what can be opened or broken ---
export function chest(X: number, Y: number, open: boolean): Put[] {
  const f = (a: number, b: number, z: number): number => {
    const body = mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
    return mn(body, open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.72 + b * b * 2.4));
  };
  return [{ f: (x, y, z) => f(x - X, y - Y, z), m: (x, y, z) => { const a = x - X; return ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? GOLD : WOOD; }, stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.45, 1.0] }];
}
export function breakable(what: string, X: number, Y: number, broken: boolean): Put[] {
  const s = Math.round(X * 31 + Y * 17), b0 = [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.5, 0.85];
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 8; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.65, b = y - Y - (h2(i, s, 1) - 0.5) * 0.65, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.16, ab(b * Math.cos(t) - a * Math.sin(t)) - 0.045, z - 0.05 - 0.03 * (i & 1))); } return q; }, m: WOOD, stand: false, box: b0 }];
  if (what === 'barrel') return [{ f: (x, y, z) => mx(oct(x - X, y - Y, 0.25 + 0.055 * (1 - ((z - 0.36) / 0.36) ** 2)), z - 0.72, -mx(oct(x - X, y - Y, 0.22), 0.62 - z)) * 0.9, m: (x, y, z) => (z < 0.66 && z > 0.55 && Math.hypot(x - X, y - Y) < 0.225 ? MILK : ab(ab(z - 0.36) - 0.2) < 0.035 ? IRON : WOOD), stand: true, d: X + Y, box: b0 }];
  if (what === 'basket') return [{ f: (x, y, z) => { const r = Math.hypot(x - X, y - Y); return mn(mx(oct(x - X, y - Y, 0.19 + z * 0.16), z - 0.4), mx(r - 0.23, z - 0.56 + r * 0.6 - h2(Math.floor(x * 9), Math.floor(y * 9), 3) * 0.06) * 0.7); }, m: (_x, _y, z) => (z > 0.395 ? LIME : ROPE), stand: true, d: X + Y, box: b0 }];
  if (what === 'crate') return [{ f: (x, y, z) => { const a = ab(x - X), b = ab(y - Y); return mn(mx(a - 0.27, b - 0.27, z - 0.52), mx(mx(a, b) - 0.31, 0.21 - mn(a, b), z - 0.56), mx(mx(a, b) - 0.31, mn(ab(z - 0.05), ab(z - 0.51)) - 0.05)); }, m: WOOD, stand: true, d: X + Y, box: b0 }];
  // (sacks, tied at the neck)
  return [{ f: (x, y, z) => { let q = 9; for (const [a, b, r] of [[-0.17, 0.05, 0.2], [0.17, 0.08, 0.19], [0, -0.13, 0.22]]) { const p = Math.hypot(x - X - a, y - Y - b); q = mn(q, mx(p - r * (z < 0.32 ? 1 : 1 - (z - 0.32) * 4.2), z - 0.42), mx(p - 0.07 - (z - 0.42) * 0.4, ab(z - 0.47) - 0.07)); } return q * 0.7; }, m: ROPE, stand: true, d: X + Y, box: b0 }];
}

// --- a laying ---
/** Colours by day are the same (this floor has no night: it is noon); in the dust's shade the sun is a copper disc. `BEAM`: the same dots where the sun falls through his hole. */
export let BEAM: RGB[] = [];
export const stuffs = (more: RGB[][] = []): Stuff[] => [...RAMPS, ...more].map((tones, m) => ({ tones, steady: m === FIRE || m === SKULL }));
const EMBER: RGB[] = Array.from({ length: 9 }, () => [255, 200, 160]);
/** (`more`: the stuffs a look of its own adds behind these: quarry_cut.ts) */
export function paint(more: RGB[][] = []): void {
  A.setLight(FX, FY, 9, -7);
  A.colours(stuffs(more), EMBER, (c) => c);
  // (a dot in the hall's shade as it would be in the sun: its joints and its steps stay)
  BEAM = A.NIGHT.map((c, i) => { if (!i) return c; const m = Math.floor((i - 1) / 9), t = (i - 1) % 9; return m === FIRE || m === SKULL ? c : A.NIGHT[1 + m * 9 + (t > 4 ? mn(8, t + 1) : mn(8, Math.round(4.6 + t * 1.25)))]; });
  for (const T of [A.CLOUD, A.CLOUD_DAY]) for (let i = 1; i < T.length; i++) {
    const m = Math.floor((i - 1) / 9);
    if (m === FIRE || m === SKULL) continue;
    // (the dust takes a third of the sun: what it lit goes to copper, one tone down or two, and the shade warms)
    const n = 1 + (i - 1) - ((i - 1) % 9), t = (i - 1) % 9, u = t < 4 ? t : 4 + (t - 4) * 0.62, p = Math.floor(u), S0 = A.NIGHT[n + p], S1 = A.NIGHT[n + mn(8, p + 1)], c = [0, 1, 2].map((q) => S0[q] + (S1[q] - S0[q]) * (u - p)), k = m === MIST ? 0.6 : 1;
    T[i] = [c[0] * (1 - 0.02 * k) + 8 * k, c[1] * (1 - 0.17 * k) + 6 * k, c[2] * (1 - 0.34 * k) + 10 * k].map((q) => Math.round(mn(255, q))) as RGB;
  }
}
export function layQuarry(q: { name: string; layout: Layout; things: Thing[]; land: any; boss: any; holds: any; sight: { at: number[]; seen: number[][] }; way: number[][]; round?: boolean }): Laid {
  paint();
  const L = { ...q.layout, tiles: q.layout.tiles.slice(), cut: q.layout.cut.slice() };
  // (all that is not floor is nothing till the land is made; a stronghold's own hall has its own look, and is not of this place)
  for (let i = 0; i < L.tiles.length; i++) if (L.tiles[i] !== 1) L.tiles[i] = 0;
  const h = q.holds.holds[0], inside = h.inside, way = h.way;
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) if ((i >= inside.x - 3 && i <= inside.x + inside.w + 3 && j >= inside.y - 6 && j <= way.y + way.h + 3)) { L.tiles[j * L.w + i] = 0; L.cut[j * L.w + i] = 0; }
  perch = [q.boss.perch.x, q.boss.perch.y]; hold = [h.gx, h.gy]; start = [(q.layout as any).waypoint ? (q.layout as any).start.x : 0, (q.layout as any).start.y]; seed = q.name.length * 3 + perch[0]; bossR = 13; void bossR;
  A.begin(L as Layout, SKIN, 2, undefined, () => [0, false]);
  standing = [...q.things.map((t) => [t.x, t.y]), ...((q.layout as any).hazards as any[]).map((t) => [t.x + 1, t.y + 0.5])];
  // (work places: chips lie round them)
  work = [];
  for (const t of q.things) if (/block|stacked|sledge|obelisk|scaffolding|crane|cart|hand|great face/.test(t.what)) for (let j = Math.floor(t.y - 2); j <= t.y + 2; j++) for (let i = Math.floor(t.x - 2); i <= t.x + 2; i++) (work[j * A.W + i] ??= []).push([t.x, t.y]);
  paths = [];
  const main = q.way.filter((_, i) => i % 7 === 0 || i === q.way.length - 1); // (from where he comes in to the hall, its corners cut)
  for (const pts of [main, ...q.land.lanes.map((l: any) => l.pts)]) for (let i = 1; i < pts.length; i++) { const p = [...pts[i - 1], ...pts[i]]; for (let j = Math.floor(mn(p[1], p[3]) - 2.5); j <= mx(p[1], p[3]) + 2.5; j++) for (let k = Math.floor(mn(p[0], p[2]) - 2.5); k <= mx(p[0], p[2]) + 2.5; k++) (paths[j * A.W + k] ??= []).push(p); }
  G.measure();
  strips = new Map(); wayC = new Map(); beds.clear(); hallAt = [(q.layout as any).boss.x, (q.layout as any).boss.y + 0.8];
  for (const [x, y] of q.way) { const i = Math.floor(across(x, y) / WIDE); (wayC.get(i) ?? wayC.set(i, []).get(i)!).push(along(x, y)); }
  G.shape(LIFTS, lift, (x, y) => { const c = G.highest(G.sight(x, y, -1, 16)); let k = LIFTS.length - 1; while (k > 3 && LIFTS[k] > c) k--; return k; });
  // (THE WALLS CUT IN BLOCKS, solid/hewn.ts; `round`: smooth, as they were)
  const cutWalls = !q.round ? G.cutInBlocks((x, y) => G.highest(G.sight(x, y, -1, 16)), (x, y) => near2(x, y, perch) < 5.5, (x, y) => sunny(x, y, 0)) : null;
  hewn = !!cutWalls;
  // the pines, in stands with gaps between; none so high that it hides the floor
  G.strew(0.85, 101, (x, y, z, r) => {
    if (z < 2.5 || G.fromFloor(x, y) < 1.7 || noise(x * 0.24, y * 0.24, 102) + r * 0.12 < 0.5 || near2(x, y, perch) < 9) return;
    const room = G.highest(G.sight(x, y, -1, 16)) - z, kind = Math.floor(noise(x * 0.17, y * 0.17, 103) * 3.4) % 3, hh = mn(room, ([2.9, 1.9, 2.5][kind] * (0.62 + 0.38 * h2(Math.round(x * 9), Math.round(y * 9), 104))));
    const k = G.levelAt(x, y);
    if (hh < 1 || -G.rim(x, y, k) < 0.35) return;
    pine(x, y, z, kind, hh, Math.round(x * 31 + y * 17));
  });
  const lying: number[][] = [];
  // blocks left lying on the benches, and scree at the walls' feet (`scree`: out of these the small ones come)
  G.strew(2.7, 111, (x, y, z, r) => { if (z < 2 && z > -3.5 && z !== 0 && r < 0.4 && G.fromFloor(x, y) > 0.7 && z + 0.7 < G.highest(G.sight(x, y, -1, 16))) { block(x, y, 0.3 + r * 0.7, 0.35 + r * 0.8, Math.round(r * 9999), z, false, hardAt(x, y, z) ? HARD : LIME); lying.push([x, y]); } });
  // the great cranes at the open edges, an obelisk slung from each over the pit
  const cranes: number[][] = [];
  G.strew(1.1, 131, (x, y, z) => {
    if (z > -1 || z < -2 || G.fromFloor(x, y) < 0.7 || G.sight(x, y, 1, 4) > 3 || G.highest(G.sight(x, y, -1, 16)) < 6 || !opened(x, y, G.sight(x, y, -1, 16)) || cranes.some((c) => near2(x, y, c) < 17) || near2(x, y, start) < 16) return;
    // (none where, from a place the way shows him from, it would stand before his face over the pit)
    if (q.sight.seen.some(([a, b]) => {
      const cx = (a - b) * 32, cy = (a + b) * 16 - 24, S = q.sight.at, hx = ((1002 - S[0] - cx * S[2] + 1100) % 1792 + 1792) % 1792 - 1100, hy = 175 - S[1] - cy * S[3], u = (x - y) * 32 - cx, v = (x + y) * 16 - z * A.ZPX - cy;
      return ab(u - hx) < 230 && v > hy - 110 && v - 270 < hy + 130;
    })) return;
    cranes.push([x, y]);
    // (its arm goes out along the edge as the eye sees it, to the side where the pit is deeper)
    const deep = (a: number, b: number): number => (G.fromFloor(a, b) < 0.6 ? 99 : G.levelAt(a, b)), s = deep(x + 1.7, y - 1.7) < deep(x - 1.7, y + 1.7) ? 1 : -1;
    if (deep(x + 1.7 * s, y - 1.7 * s) > 2) return void cranes.pop();
    crane(x, y, z, 4.0, 1.3 * s, -1.3 * s, 'obelisk', false);
    const X = x + 1.3 * s, Y = y - 1.3 * s, top = z + 3.5;
    put((a, b, c) => { const p = (top - c) / 2.6, k = 0.19 + 0.15 * p; return mx(ab(a - X) - k, ab(b - Y) - k, c - top + mx(ab(a - X), ab(b - Y)) * 1.6, top - 2.6 - c) * 0.9; }, LIME, [X - 0.5, Y - 0.5, top - 2.6, X + 0.5, Y + 0.5, top], false);
    put((a, b, c) => mx(mx(ab(a - X), ab(b - Y)) - 0.32, mn(ab(c - top + 0.8), ab(c - top + 1.9)) - 0.035), ROPE, [X - 0.45, Y - 0.45, top - 2.0, X + 0.45, Y + 0.45, top - 0.7], false);
  });
  const heaps: number[][] = [];
  G.strew(1.6, 121, (x, y, z, r) => {
    const D = G.fromFloor(x, y);
    if (G.plainHeight(x, y) < 1 || D > 0.75 || r > 0.62 || G.sight(x, y, 1, 3) > 1.5 || heaps.some((s) => near2(x, y, s) < 6.5) || near2(x, y, hold) < 6 || near2(x, y, start) < 4 || q.things.some((t) => near2(x, y, [t.x, t.y]) < 2)) return;
    heaps.push([x, y]);
    scree(x, y, 0, 1.15 + r * 0.7, 0.95 + r * 0.7, Math.round(r * 999));
    for (let i = 0; i < 4; i++) { const a = h2(i, heaps.length, 122) * 6.28, d = 0.9 + h2(i, heaps.length, 123) * 0.7; block(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.1 + 0.12 * h2(i, heaps.length, 124), 0.16, i * 7 + heaps.length, 0, false); }
  });
  if (cutWalls) {
    // (at the foot of a corner that broke, its pieces)
    cutWalls.breaks.forEach((b, i) => {
      if (b.foot < -3 || b.z - b.foot > 3.2) return;
      for (let k = 0; k < 3; k++) { const x = b.x + 0.1 + 0.24 * h2(i, k, 151), y = b.y + 0.1 + 0.24 * h2(i, k, 152), z = G.fromFloor(x, y) === 0 ? 0 : G.heightAt(x, y); if (ab(z - b.foot) < 0.01) chip(x, y, z, 0.06 + 0.08 * h2(i, k, 153), i * 5 + k, hardAt(x, y, z) ? HARD : LIME); }
    });
    // (the masons' things, one a screen, where the way goes by: on a kerb or a ledge nobody walks on. What needs a wall behind it stands where one is)
    feet = [];
    const set: number[][] = [], count = [0, 0, 0, 0, 0], byWay = (l: { x: number; y: number }): number => { let d = 99; for (const w of q.way) d = mn(d, near2(l.x, l.y, w)); return d; };
    // (nothing stands between it and the eye)
    const seenAt = (x: number, y: number, z: number): boolean => { for (let k = 0.6; k < 9; k += 0.3) for (const u of [-0.25, 0.25]) if (G.heightAt(x + k + u, y + k - u) > z + (k * 2) / (2 * A.K)) return false; return true; };
    const spots = cutWalls.ledges.filter((l) => near2(l.x, l.y, perch) > 9 && near2(l.x, l.y, start) > 3 && near2(l.x, l.y, hold) > 6 && G.fromFloor(l.x, l.y) < 2.2 && !heaps.some((p) => near2(l.x, l.y, p) < 2) && !q.things.some((t) => near2(l.x, l.y, [t.x, t.y]) < 1.6))
      .filter((l) => !lying.some((p) => near2(l.x, l.y, p) < 1.1) && seenAt(l.x, l.y, l.z)).map((l) => ({ ...l, w: byWay(l) })).filter((l) => l.w < 13);
    for (const l of spots.sort((a, b) => a.w + a.r * 5 - (a.wall > 1.2 ? 14 : 0) - b.w - b.r * 5 + (b.wall > 1.2 ? 14 : 0))) {
      if (set.some((p) => ab(l.x - l.y - p[0] + p[1]) * 32 < 1000 && ab(l.x + l.y - p[0] - p[1]) * 16 < 470)) continue;
      const can = l.z > 0 && l.wall > 1.1 && l.wall < 6 ? [[0, 1, 3], [3, 0, 1], [1, 3, 0]][Number(/_n(\d)/.exec(q.name)?.[1] ?? 0) % 3] : [2, 4], kind = can.reduce((a, b) => (count[b] < count[a] ? b : a));
      count[kind]++;
      masons(kind, l.x, l.y, l.z, l.face, l.wall, cutWalls.cut);
      set.push([l.x, l.y, kind]);
    }
    masonsAt = set;
  }
  // (chips in a low heap where a piece is half worked)
  for (const t of q.things) if (/obelisk|scaffolding|sledge/.test(t.what) && isFloor(Math.floor(t.x + 1.5), Math.floor(t.y + 1))) scree(t.x + 1.5, t.y + 1, 0, 0.95, 0.34, Math.round(t.x * 7 + t.y * 13));
  // (at a hoist and at a cart: a few wedges dropped, at the hoist a coil of rope; flat on the floor, clear of whatever stands or lies in wait there)
  for (const t of q.things) if (/^(crane|cart)/.test(t.what)) {
    const s = Math.round(t.x * 31 + t.y * 17), spot = (n: number, r: number): number[] | null => { for (let i = 0; i < 12; i++) { const a = h2(s, i + n, 161) * 6.28, x = t.x + Math.cos(a) * r, y = t.y + Math.sin(a) * r; if (isFloor(Math.floor(x), Math.floor(y)) && G.footAway(x, y) > 0.4 && standing.every((p) => near2(x, y, p) > 0.85) && L.props.every((p: any) => near2(x, y, [p.x, p.y]) > 0.7)) return [x, y]; } return null; };
    const w = spot(0, 1.15);
    if (w) for (let i = 0; i < 4; i++) { const x = w[0] + (h2(s, i, 162) - 0.5) * 0.7, y = w[1] + (h2(s, i, 163) - 0.5) * 0.7, a = h2(s, i, 164) * 3, c = Math.cos(a), g = Math.sin(a); put((u, v, z) => { const m = (u - x) * c + (v - y) * g, n = -(u - x) * g + (v - y) * c; return mx(ab(n) - 0.05, ab(m) - 0.13, z - 0.03 - (0.13 - m) * 0.2); }, IRON, [x - 0.16, y - 0.16, 0, x + 0.16, y + 0.16, 0.1], false); }
    const r = t.what === 'crane' ? spot(20, 1.5) : null;
    if (r) { put((x, y, z) => { const d = Math.hypot(x - r[0], y - r[1]); let e = 9; for (let k = 0; k < 3; k++) e = mn(e, Math.hypot(d - 0.21 + k * 0.012, z - 0.04 - k * 0.07) - 0.042); return mn(e, capsule(x, y, z, [r[0] + 0.12, r[1] + 0.17, 0.035], [r[0] + 0.62, r[1] + 0.3, 0.035], 0.034, 0.034)); }, ROPE, [r[0] - 0.27, r[1] - 0.27, 0, r[0] + 0.66, r[1] + 0.35, 0.24], false); }
  }
  for (const t of q.things) whole(() => thing(t));
  A.setTags(() => 0);
  const movers: Mover[] = [], kindOf = (p: any): string => (q.things.find((t) => near2(t.x, t.y, [p.x, p.y]) < 0.1 && /barrel|basket|crate|sacks|bags/.test(t.what))?.what ?? (p.kind === 'barrel' ? 'barrel' : 'basket'));
  for (const p of L.props) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [chest(p.x, p.y, false), chest(p.x, p.y, true)] : [breakable(kindOf(p), p.x, p.y, false), breakable(kindOf(p), p.x, p.y, true)] });
  movers.push({ kind: 'hold', i: 0, x: h.gx, y: h.gy, steps: [[...gateLeaf(h.gx, h.gy, false), ...altar(h.altar.x, h.altar.y)], gateLeaf(h.gx, h.gy, true)] });
  const on = q.things.find((t) => /^way on/.test(t.what));
  if (on) movers.push({ kind: 'onward', i: 0, x: on.x, y: on.y, steps: [9, 7, 5, 3, 1].map((n) => heap(on.x, on.y, on.what === 'way on' ? 'x' : 'y', n)) });
  // (his wall whole again: what fills the hole till he is out of it)
  movers.push({ kind: 'wall', i: 0, x: perch[0], y: perch[1], steps: [[{ f: (x, y, z) => mx(G.near(x, y, z) * 0.95 + 0.01, hole(x, y, z) - 0.06, 0.02 - z), m: HARD, stand: false, box: [perch[0] - 4.2, perch[1] - 4.2, 0, perch[0] + 4.2, perch[1] + 2, 8.3] }], []] });
  A.seal();
  return { movers, more: { marks: (q.layout as any).waypoint ? [[(q.layout as any).waypoint.x + 0.0, (q.layout as any).waypoint.y + 0.0]] : [], scree: heaps.map((s) => s.map((v) => Math.round(v * 100) / 100)), perch, start, sight: q.sight.at, seen: q.sight.seen } };
}
