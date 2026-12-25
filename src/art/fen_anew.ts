// THE SUNKEN FEN ANEW: floor 10 (behind places_anew.gd, off), made with the prison's tool (art/solid/world.ts: a solid world, one light, every
// dot found along the eye's line). The map is the game's own; this file says what stands on it and what it is made of. Baked by
// tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and fen_anew.gd. What lies drowned under it all: fen_deep.ts.
//   NO WALLS: islands of peat with torn edges that go down under black water (`land`), the walkways' heavy timber between them, on posts.
//   TWO LIGHTS. What is left of the evening, cold, low, from the upper left: long violet shadows. And THE LIGHT THAT SWIMS under the water: it
//     moves, so it is not baked: every dot says how much of it it would take (`takes`: 0 what looks up, 1 sides, 2 undersides and what stands at
//     the water), and Godot turns it gold where the light is (the colours' rows, `palettes`).
//   THE WATER is Godot's own; here a dot of it is only what lies in it or on it (`waters`): a bank under it, a tree mirrored, a shadow, an edge.
import * as A from './solid/world';
import type { Layout, Obj, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, h2, limbs, noise, oct, taper } from './solid/shapes';
import type { F3, Limb } from './solid/shapes';
import type { Laid, Mover } from './king_tomb';

const { S } = A;
type Put = Parameters<typeof A.add>[0];
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const R2 = Math.SQRT1_2;

export const PEAT = 0, MOSS = 1, WOOD = 2, BARK = 3, STONE = 4, SLATE = 5, HIDE = 6, REED = 7, IRON = 8, PAD = 9, RUNE = 10, LAMP = 11, SUNK = 12, MIRROR = 13, SEA = 14, BED = 15;
/** Nine tones a stuff in the dusk: indigo in the dark, turning to the evening's pale rose grey where it still falls. */
const DUSK: RGB[][] = [
  /* peat   */ [[24, 18, 40], [34, 26, 53], [46, 36, 66], [60, 48, 79], [76, 62, 90], [95, 79, 102], [121, 102, 118], [155, 134, 140], [198, 178, 172]],
  /* moss   */ [[20, 26, 44], [26, 38, 55], [33, 53, 65], [43, 69, 73], [57, 88, 80], [77, 109, 90], [106, 134, 108], [144, 161, 140], [192, 200, 172]],
  /* wood   */ [[26, 20, 40], [39, 30, 54], [55, 43, 67], [74, 59, 80], [96, 78, 94], [122, 101, 110], [152, 130, 131], [186, 165, 158], [224, 206, 190]],
  /* bark   */ [[21, 19, 41], [31, 28, 56], [43, 40, 71], [57, 54, 86], [74, 71, 102], [96, 93, 120], [125, 122, 142], [163, 159, 170], [208, 202, 202]],
  /* stone  */ [[25, 23, 46], [37, 35, 63], [51, 50, 80], [68, 67, 97], [88, 87, 114], [111, 110, 131], [141, 139, 151], [178, 174, 176], [220, 213, 206]],
  /* slate  */ [[19, 22, 45], [26, 33, 61], [35, 46, 78], [46, 61, 94], [61, 79, 111], [81, 101, 128], [109, 129, 149], [148, 163, 172], [198, 206, 204]],
  /* hide   */ [[29, 18, 40], [44, 27, 54], [62, 39, 67], [83, 54, 80], [106, 73, 93], [132, 97, 109], [161, 127, 131], [193, 164, 160], [226, 206, 196]],
  /* reed   */ [[27, 25, 41], [40, 37, 52], [56, 51, 62], [75, 69, 72], [97, 90, 83], [122, 114, 97], [152, 143, 117], [187, 177, 146], [222, 212, 182]],
  /* iron   */ [[17, 15, 33], [25, 23, 46], [35, 33, 61], [48, 46, 77], [65, 64, 95], [89, 89, 117], [124, 125, 146], [170, 171, 181], [220, 218, 214]],
  /* pad    */ [[18, 28, 45], [24, 40, 57], [32, 54, 68], [43, 70, 78], [58, 88, 88], [78, 110, 100], [106, 136, 117], [144, 167, 142], [190, 203, 176]],
  /* rune   */ [[70, 18, 52], [108, 24, 66], [150, 34, 80], [194, 50, 98], [228, 76, 120], [246, 112, 146], [255, 152, 176], [255, 194, 206], [255, 228, 230]],
  /* lamp   */ [[84, 42, 48], [130, 64, 50], [176, 92, 52], [216, 128, 62], [242, 166, 84], [255, 200, 118], [255, 224, 158], [255, 240, 200], [255, 250, 232]],
  /* sunk   */ [[34, 31, 62], [36, 33, 65], [38, 35, 68], [41, 38, 72], [44, 42, 76], [48, 46, 81], [53, 51, 87], [59, 57, 93], [66, 64, 100]],
  /* mirror */ [[24, 21, 47], [27, 25, 53], [31, 29, 59], [37, 35, 67], [45, 43, 77], [56, 54, 89], [72, 69, 104], [93, 89, 122], [120, 115, 142]],
  /* sea    */ [[29, 26, 55], [138, 132, 166], [96, 90, 132], [60, 56, 94], [46, 43, 78], [40, 37, 70], [70, 66, 106], [160, 152, 180], [200, 190, 206]],
  /* bed    */ [[34, 31, 62], [35, 32, 63], [36, 33, 65], [38, 35, 67], [40, 37, 70], [42, 39, 73], [44, 42, 76], [47, 45, 79], [50, 48, 83]],
];
/** What the light that swims makes of a dot that takes it: far from it, nearer, near (three rows more; deep green at its rim, gold at its heart). */
const GLOW: RGB[][] = [
  [[24, 34, 50], [32, 48, 58], [44, 64, 66], [62, 82, 72], [84, 102, 78], [114, 126, 84], [150, 152, 96], [190, 184, 126], [226, 214, 166]],
  [[40, 42, 48], [62, 60, 52], [92, 82, 54], [126, 106, 58], [160, 130, 64], [194, 156, 74], [224, 184, 94], [243, 210, 128], [252, 235, 176]],
  [[70, 50, 44], [102, 72, 44], [140, 98, 48], [178, 126, 54], [212, 154, 62], [238, 182, 78], [252, 208, 104], [255, 228, 146], [255, 244, 200]],
];
/** Water with the light in it, by how far off it is: the bed of it from its dark to its light, clear green, then gold. */
const LIT: RGB[][] = [
  [[20, 34, 58], [22, 41, 63], [25, 50, 69], [29, 58, 74], [36, 68, 78], [48, 80, 82], [68, 94, 86], [98, 112, 92], [136, 136, 104]],
  [[25, 46, 64], [33, 57, 68], [46, 70, 71], [66, 84, 73], [94, 99, 74], [128, 118, 76], [168, 142, 82], [206, 172, 98], [236, 206, 138]],
  [[58, 56, 58], [84, 72, 58], [116, 90, 57], [152, 113, 58], [188, 139, 62], [220, 167, 72], [243, 195, 92], [253, 220, 130], [255, 241, 188]],
];
DUSK.forEach((t, m) => { if (m < RUNE) for (let i = 4; i < 9; i++) t[i] = t[i].map((v, q) => Math.round(v * [0.97, 0.9, 0.84, 0.82, 0.84][i - 4] * [0.95, 0.96, 1.06][q])) as RGB; });
export const TAKING = [PEAT, MOSS, WOOD, BARK, STONE, HIDE];
export const stuffs = (): Stuff[] => DUSK.map((tones, m) => ({ tones, warm: TAKING.includes(m) }));
/** The four rows of colours Godot chooses from, dot by dot: the dusk, and the light far off, nearer, near. */
export function palettes(): RGB[][] {
  const mix = (a: RGB, b: RGB, k: number): RGB => [0, 1, 2].map((q) => Math.round(a[q] * (1 - k) + b[q] * k)) as RGB;
  return [0, 1, 2, 3].map((s) => {
    const P: RGB[] = [[0, 0, 0]];
    DUSK.forEach((t, m) => {
      for (let w = 0; w < (TAKING.includes(m) ? 3 : 1); w++) for (let i = 0; i < 9; i++) {
        let c = t[i];
        if (s) {
          if (m === SUNK || m === BED) c = LIT[s - 1][m === SUNK ? mn(8, i + 1) : i];
          else if (m === MIRROR) c = mix(LIT[s - 1][mn(4, 1 + (i >> 1))], t[i], s === 1 ? 0.35 : 0.1);
          else if (m === SEA) c = i === 0 ? LIT[s - 1][1] : i === 1 || i === 7 ? LIT[s - 1][8] : i === 2 || i === 6 ? LIT[s - 1][7] : LIT[s - 1][mn(8, i)];
          else if (w) c = mix(t[i], GLOW[s - 1][mn(8, i + (w === 2 ? (s === 1 ? 1 : 2) : s === 3 ? 1 : 0))], w === 2 ? 0.95 : [0.5, 0.72, 0.84][s - 1]);
          else if (m !== RUNE && m !== LAMP && i < 7) c = mix(t[i], GLOW[s - 1][i], [0.05, 0.1, 0.17][s - 1] * (m === PAD || m === REED ? 2.6 : 1));
        }
        P.push(c);
      }
    });
    return P;
  });
}

// --- the ground of it: what is island, what is walkway, how far it is to either ---
export const WET = -0.42; // how high the water stands
const FOOT = -2.3, G = 8;
type Blob = { x: number; y: number; rx: number; ry: number; rot: number; wob: number; seed: number };
let gw = 0, gh = 0, landD: Float32Array, landH: Float32Array, deckS: Float32Array, deckA: Float32Array, deckK: Int16Array;
let areas: { role: string; blob: Blob }[] = [];
type Deck = { half: number; boards: Uint8Array; seed: number; len: number };
let decks: Deck[] = [];
let stoneAt: { cx: number; cy: number } | null = null, way: { x: number; y: number } | null = null, trod: number[][][] = [];
/** (game/act1_layout.ts blobDist: below 1 on the island) */
function hash(a: number, b: number, k: number): number {
  let v = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(k | 0, 2147483647)) | 0;
  v = Math.imul(v ^ (v >>> 13), 1274126177);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
}
function wander(x: number, y: number, k: number): number {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j, k), b = hash(i + 1, j, k), c = hash(i, j + 1, k), d = hash(i + 1, j + 1, k);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function blobDist(b: Blob, x: number, y: number): number {
  const c = Math.cos(b.rot), s = Math.sin(b.rot), u = ((x - b.x) * c + (y - b.y) * s) / b.rx, v = (-(x - b.x) * s + (y - b.y) * c) / b.ry, d = hy(u, v), a = Math.atan2(v, u);
  return d / (b.wob ? 1 + b.wob * (wander(Math.cos(a) * 1.6 + b.seed, Math.sin(a) * 1.6, 77) - 0.5) * 2 : 1);
}
const onIsland = (x: number, y: number): number => { let d = 9; for (const a of areas) { const b = a.blob; if (ab(x - b.x) < 14 && ab(y - b.y) < 14) d = mn(d, blobDist(b, x, y)); } return d; };
const lerp2 = (a: Float32Array, x: number, y: number, out: number): number => {
  const u = x * G - 0.5, v = y * G - 0.5, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i >= gw - 1 || j >= gh - 1) return out;
  const fx = u - i, fy = v - j, c = j * gw + i;
  return (a[c] * (1 - fx) + a[c + 1] * fx) * (1 - fy) + (a[c + gw] * (1 - fx) + a[c + gw + 1] * fx) * fy;
};
/** How far it is to ground one can stand on (below 0: on it), tiles; how high the land lies. */
export const toLand = (x: number, y: number): number => lerp2(landD, x, y, 99);
const land = (x: number, y: number): number => lerp2(landH, x, y, -9);
/** The deck of a walkway at a place: along it, across it, which; null off it. */
function deckAt(x: number, y: number): [number, number, number] | null {
  const i = Math.floor(x * G - 0.5), j = Math.floor(y * G - 0.5);
  if (i < 0 || j < 0 || i >= gw - 1 || j >= gh - 1) return null;
  const c = j * gw + i, k = deckK[c];
  if (k < 0 || deckK[c + 1] !== k || deckK[c + gw] !== k || deckK[c + gw + 1] !== k) return null;
  return [lerp2(deckS, x, y, 0), lerp2(deckA, x, y, 9), k];
}
const toDeck = (x: number, y: number): number => { const q = deckAt(x, y); return q ? ab(q[1]) - decks[q[2]].half : 9; };
/** The stone he is fought on: its own measures (act1/colossus_fight.gd STONE, JETTY): u along its back edge, v toward the eye. */
const SW = 17, SD = 11;
const toStone = (x: number, y: number): [number, number] => { const dx = x - stoneAt!.cx, dy = y - stoneAt!.cy; return [SW / 2 + (dx - dy) * R2, SD / 2 + (dx + dy) * R2]; };
export const fromStone = (u: number, v: number): [number, number] => { const a = u - SW / 2, b = v - SD / 2; return [stoneAt!.cx + (a + b) * R2, stoneAt!.cy + (b - a) * R2]; };

/** HOW HIS STONE HAS WORN: it is no box (the owner, 25 December: "Can the platform not be a perfect square to start with?"). So much of a tile is gone off its far, its near, its left
 *  and its right edge, every half tile along it (below 0: there it is whole still, its old edge); what is gone is gone by whole setts, along their joints. The numbers are the fight's
 *  own, for it goes by the same where one can stand: godot/assets/eye_feast/feast.json `worn`, act1/eye_feast.gd. */
export type Worn = { far: number[]; near: number[]; left: number[]; right: number[]; kept: number[][]; fallen: number[][] };
let wornBy: Worn | null = null, setts = new Map<number, boolean>();
const SETT = 0.62;
const along = (a: number[], s: number): number => { const q = mx(0, mn(a.length - 1.001, s * 2)), i = Math.floor(q); return a[i] + (a[i + 1] - a[i]) * (q - i); };
const wornAt = (u: number, v: number): number => (wornBy ? mx(along(wornBy.far, u) - v, v - SD + along(wornBy.near, u), along(wornBy.left, v) - u, u - SW + along(wornBy.right, v)) : -9);
/** Whether a sett of it is there still. */
function there(i: number, j: number): boolean {
  const c = i * 4096 + j;
  let q = setts.get(c);
  if (q === undefined) { const [u, v] = toStone((i + 0.5) * SETT, (j + 0.5) * SETT); setts.set(c, (q = wornAt(u, v) < 0 || (!!wornBy && wornBy.kept.some(([a, b, r]) => hy(u - a, v - b) < r)))); }
  return q;
}
/** Of a sett that broke off beside one that is there a stub is left, lower and aslant (one in some): its number, or 0. */
const stubAt = (i: number, j: number): number => (!there(i, j) && (there(i - 1, j) || there(i + 1, j) || there(i, j - 1) || there(i, j + 1)) && h2(i + j * 1013, 33) < 0.42 ? i + j * 1013 : 0);
/** How far it is to what is left of its paving (below 0: in it); the stub here; how far it is to the next one; where in its sett. */
function toSetts(x: number, y: number): [number, number, number, number, number] {
  const i = Math.floor(x / SETT), j = Math.floor(y / SETT), fx = x - i * SETT, fy = y - j * SETT, on = there(i, j);
  let d = 0.6, next = 0.6;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) {
    const e = hy(a < 0 ? fx : a > 0 ? SETT - fx : 0, b < 0 ? fy : b > 0 ? SETT - fy : 0);
    if (there(i + a, j + b) !== on) d = mn(d, e);
    if (e < next && stubAt(i + a, j + b)) next = e;
  }
  return [on ? -d : d, on ? 0 : stubAt(i, j), next, fx, fy];
}

/** Squares of the distance to the nearest marked dot (along a row, then down the columns). */
function far(m: Uint8Array): Float32Array {
  const n = mx(gw, gh), INF = 1e9, o = new Float32Array(gw * gh), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const pass = (len: number, get: (q: number) => number, set: (q: number, d: number) => void): void => {
    let k = 0;
    for (let q = 0; q < len; q++) f[q] = get(q);
    v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) {
      let s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); }
      v[++k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + f[v[k]]); }
  };
  for (let i = 0; i < gw * gh; i++) o[i] = m[i] ? 0 : 1e7;
  for (let y = 0; y < gh; y++) pass(gw, (q) => o[y * gw + q], (q, d) => { o[y * gw + q] = d; });
  for (let x = 0; x < gw; x++) pass(gh, (q) => o[q * gw + x], (q, d) => { o[q * gw + x] = d; });
  return o;
}
export type Fen = { name: string; layout: Layout; walks: any; holds: any; gate: { len: number; half: number; stoneOut: number }; bare?: boolean; worn?: Worn };
function lay(q: Fen): void {
  const L = q.layout, W = L.w + 12, H = L.h + 12;
  gw = W * G; gh = H * G;
  areas = q.walks.areas; stoneAt = (L as any).stone ?? null; wornBy = stoneAt ? q.worn ?? null : null; setts = new Map(); way = (L as any).waypoint ?? null;
  const boards = new Set<number>(q.walks.boards), on = new Uint8Array(gw * gh), off = new Uint8Array(gw * gh);
  const inHall = (i: number, j: number): boolean => L.rooms.some((r) => /hold|hall/.test(r.kind) && i >= r.x - 2 && j >= r.y - 2 && i < r.x + r.w + 2 && j < r.y + r.h + 8);
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
    const c = j * L.w + i;
    if (L.tiles[c] !== 1 || (stoneAt && i > stoneAt.cx - 18) || inHall(i, j)) continue;
    const old = boards.has(c), k = L.cut[c];
    for (let b = 0; b < G; b++) for (let a = 0; a < G; a++) {
      const fx = (a + 0.5) / G, fy = (b + 0.5) / G, s = k === 1 || k === 5 ? fx + fy - 1 : k === 2 || k === 6 ? 1 - fx - fy : k === 4 || k === 8 ? fy - fx : k ? fx - fy : -1;
      if (s > 0 || (old && onIsland(i + fx, j + fy) > 1)) continue;
      on[(j * G + b) * gw + i * G + a] = 1;
    }
  }
  for (let i = 0; i < on.length; i++) off[i] = on[i] ? 0 : 1;
  const a = far(on), b = far(off);
  landD = new Float32Array(gw * gh); landH = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const c = j * gw + i, x = (i + 0.5) / G, y = (j + 0.5) / G, d = on[c] ? -Math.sqrt(b[c]) / G : Math.sqrt(a[c]) / G;
    landD[c] = d;
    if (d > 7) { landH[c] = -9; continue; }
    // (its torn edge: a lip of peat, broken off; then the bank, down under the water; here and there a flat of mud, just out of it)
    const torn = 0.14 + 0.5 * noise(x * 0.9, y * 0.9, 3) + 0.24 * (noise(x * 2.6, y * 2.6, 4) - 0.5), e = d - torn;
    let h = e <= 0 ? 0 : -0.2 * mn(1, e / 0.1) - e * (0.42 + 0.3 * noise(x * 0.4, y * 0.4, 5));
    const flat = noise(x * 0.21 + 9, y * 0.21, 6) - 0.52, reach = mn(1, mx(0, (flat * 14))) * (1.5 + 1.2 * noise(x * 0.7, y * 0.7, 7));
    if (e > 0 && reach > 0) h = mx(h, -0.27 * mn(1, e / 0.55) - 0.13 * mx(0, e - reach + 0.6) - mx(0, e - reach) * 1.1 - 0.05 * noise(x * 3, y * 3, 8));
    landH[c] = h;
  }
  // THE WALKWAYS, by their own curves
  deckS = new Float32Array(gw * gh); deckA = new Float32Array(gw * gh).fill(9); deckK = new Int16Array(gw * gh).fill(-1); decks = [];
  const best = new Float32Array(gw * gh).fill(9);
  const run = (P: number[][], half: number, on2: (x: number, y: number) => boolean): void => {
    const k = decks.length, acc = [0];
    for (let n = 1; n < P.length; n++) acc.push(acc[n - 1] + hy(P[n][0] - P[n - 1][0], P[n][1] - P[n - 1][1]));
    const len = acc[acc.length - 1], boards2 = new Uint8Array(Math.ceil(len / BOARD) + 2);
    for (let n = 0; n + 1 < P.length; n++) {
      const [x0, y0] = P[n], [x1, y1] = P[n + 1], ux = (x1 - x0) / (acc[n + 1] - acc[n]), uy = (y1 - y0) / (acc[n + 1] - acc[n]), r = half + 0.7;
      for (let j = mx(0, Math.floor((mn(y0, y1) - r) * G)); j <= mn(gh - 1, (mx(y0, y1) + r) * G); j++) for (let i = mx(0, Math.floor((mn(x0, x1) - r) * G)); i <= mn(gw - 1, (mx(x0, x1) + r) * G); i++) {
        const px = (i + 0.5) / G - x0, py = (j + 0.5) / G - y0, t0 = px * ux + py * uy, t = mn(acc[n + 1] - acc[n], mx(0, t0)), d = hy(px - ux * t, py - uy * t), c = j * gw + i;
        if (d >= r || d >= best[c]) continue;
        if ((n === 0 && t0 < -0.2) || (n + 2 === P.length && t0 > acc[n + 1] - acc[n] + 0.2)) continue;
        best[c] = d; deckK[c] = k; deckS[c] = acc[n] + t; deckA[c] = (px * uy - py * ux > 0 ? 1 : -1) * d;
      }
    }
    for (let b2 = 0; b2 < boards2.length; b2++) {
      const s = mn(len, (b2 + 0.5) * BOARD);
      let n = 0; while (n + 2 < P.length && acc[n + 1] < s) n++;
      const t = (s - acc[n]) / (acc[n + 1] - acc[n]);
      boards2[b2] = on2(P[n][0] + (P[n + 1][0] - P[n][0]) * t, P[n][1] + (P[n + 1][1] - P[n][1]) * t) ? 1 : 0;
    }
    decks.push({ half, boards: boards2, seed: k * 57 + 3, len });
    lines.push(P);
  };
  lines = [];
  for (const w of q.walks.walks) run(w.pts, q.walks.half, (x, y) => onIsland(x, y) > q.walks.deckTo);
  gateAt = null;
  const l = (L as any).landing;
  if (l && stoneAt) {
    // (act1/f10_gate.gd `site`: from the landing up the screen to where its clearing ends, 0.6 back)
    let s = 0;
    for (; s < 30; s += 0.25) { const i = Math.floor(l.x - (s + 0.25) * R2), j = Math.floor(l.y - (s + 0.25) * R2); if (L.tiles[j * L.w + i] !== 1 || !L.walk[j * L.w + i]) break; }
    const g = mx(0, s - 0.6);
    gateAt = [l.x - g * R2, l.y - g * R2];
    const P: number[][] = [];
    for (let n = -1; n <= 13.8 * 4; n++) P.push([gateAt[0] - (n / 4) * R2, gateAt[1] - (n / 4) * R2]);
    run(P, q.gate.half, (x, y) => toLand(x, y) > -0.5);
  }
}
let lines: number[][][] = [], gateAt: number[] | null = null;
const BOARD = 0.335; // (today's own pitch: tools/godot_f10_walkways.ts PITCH)

/** THE TIMBER of all walkways: boards across, no two at one height, worn round at their ends; two beams under them. */
function timber(x: number, y: number, z: number): number {
  if (z > 0.4 || z < -0.75) return mx(0.12, z > 0 ? z - 0.2 : -0.6 - z);
  const q = deckAt(x, y);
  if (!q) return 0.2;
  const [s, a, k] = q, D = decks[k], n = Math.floor(s / BOARD), aa = ab(a);
  let d = 9;
  for (let i = n - 1; i <= n + 1; i++) {
    if (i < 0 || !D.boards[i]) continue;
    const r = h2(i, D.seed), r2 = h2(i, D.seed, 1), end = D.half - 0.02 + (h2(i, D.seed, a > 0 ? 2 : 3) - 0.35) * 0.24, lift = (r - 0.5) * 0.045 + a * (r2 - 0.5) * 0.02;
    const u = s - (i + 0.5) * BOARD + a * (h2(i, D.seed, 4) - 0.5) * 0.03;
    d = mn(d, mx(ab(u) - 0.148, aa - end, ab(z - 0.0 - lift) - 0.05));
  }
  if (D.boards[mx(0, mn(D.boards.length - 1, n))]) d = mn(d, mx(ab(aa - D.half * 0.7) - 0.1, ab(z + 0.2) - 0.13));
  return d * 0.8;
}
const put = (f: F3, m: Obj['m'], b: number[], stand = true, d = b[0] + b[1]): Obj => A.add({ f, m, box: b, stand, d });
/** The boards laid, tile by tile; posts at their edges with rope round them. */
function walkways(): void {
  const R = 3;
  for (let j = 0; j < A.H; j += R) for (let i = 0; i < A.W; i += R) {
    let any = false;
    for (let b = 0; b < R * 2 && !any; b++) for (let a = 0; a < R * 2; a++) if (toDeck(i + (a + 0.5) / 2, j + (b + 0.5) / 2) < 0.4) { any = true; break; }
    if (any) put(timber, WOOD, [i, j, -0.4, i + R, j + R, 0.12], false);
  }
  lines.forEach((P, k) => {
    const D = decks[k];
    let s = 0, next = 0.6;
    for (let n = 1; n < P.length; n++) {
      const l = hy(P[n][0] - P[n - 1][0], P[n][1] - P[n - 1][1]), ux = (P[n][0] - P[n - 1][0]) / l, uy = (P[n][1] - P[n - 1][1]) / l;
      s += l;
      if (s < next) continue;
      next = s + 2.7;
      if (!D.boards[mn(D.boards.length - 1, Math.floor(s / BOARD))]) continue;
      for (const e of [-1, 1]) {
        const o = D.half + 0.06, X = P[n][0] + uy * o * e, Y = P[n][1] - ux * o * e, r = h2(n, k * 2 + e, 9);
        if (land(X, Y) > -0.2) continue;
        post(X, Y, 0.14 + 0.16 * r + (r > 0.85 ? 0.12 : 0), 0.07 + 0.02 * h2(n, k, 8), n + k * 31 + e);
      }
    }
  });
}
function post(X: number, Y: number, h: number, r: number, s: number): void {
  const lx = (h2(s, 1) - 0.5) * 0.1, ly = (h2(s, 2) - 0.5) * 0.1, top = h - 0.04;
  put((x, y, z) => { const a = x - X - lx * z, b = y - Y - ly * z, w = r * (1 - 0.1 * z); return mn(mx(oct(a, b, w), z - h + (a + b * 0.6) * (h2(s, 3) - 0.3) * 0.9), mx(oct(a, b, w + 0.024), ab(ab(z - top + 0.12) - 0.03) - 0.022)) * 0.9; },
    (x, y, z) => (oct(x - X - lx * z, y - Y - ly * z, r + 0.012) > 0 && z > top - 0.3 ? REED : WOOD), [X - r - 0.1, Y - r - 0.1, FOOT, X + r + 0.1, Y + r + 0.1, h + 0.05], true, X + Y);
}

// --- what stands in the water ---
/** A dead tree: a bent trunk on roots like a claw, three or four boughs that fork, moss hanging from them. No two alike. */
function tree(X: number, Y: number, s: number, big: number): void {
  const N: Limb[] = [], r = (i: number, k = 0): number => h2(s, i, k + 40), z0 = mx(-1.4, land(X, Y)), T = big * (2.75 + 0.75 * r(1)), lean = r(2) * 6.283, k0 = 0.16 + 0.3 * r(3);
  const pts: number[][] = [[0, 0, z0 - 0.2]];
  for (let i = 1; i <= 4; i++) { const t = i / 4; pts.push([Math.cos(lean) * k0 * T * t * t * 0.6 + (r(i, 1) - 0.5) * 0.36, Math.sin(lean) * k0 * T * t * t * 0.6 + (r(i, 2) - 0.5) * 0.36, z0 + (T - z0 * 0.3) * t * 0.8]); }
  const R0 = 0.165 * big + 0.05;
  for (let i = 0; i < 4; i++) N.push({ a: pts[i], b: pts[i + 1], ra: R0 * (1 - i * 0.2), rb: R0 * (0.8 - i * 0.2) });
  const nr = 5 + Math.floor(r(9) * 2);
  for (let i = 0; i < nr; i++) {
    const a = ((i + r(i, 3) * 0.6) / nr) * 6.283, l = (0.5 + 0.45 * r(i, 4)) * big, h = z0 + 0.7 + 0.3 * r(i, 5);
    const m = [Math.cos(a) * l * 0.55, Math.sin(a) * l * 0.55, h - 0.24];
    N.push({ a: [pts[1][0] * 0.3, pts[1][1] * 0.3, h + 0.12], b: m, ra: R0 * 0.62, rb: R0 * 0.44 }, { a: m, b: [Math.cos(a) * l * 1.25, Math.sin(a) * l * 1.25, z0 - 0.55], ra: R0 * 0.44, rb: R0 * 0.2 });
  }
  const hang: number[][] = [], nb = 3 + Math.floor(r(6) * 2.4);
  for (let i = 0; i < nb; i++) {
    const from = pts[mn(4, 2 + (i % 3))], a = lean + 1 + i * 2.2 + r(i, 6), l = (0.6 + 0.7 * r(i, 7)) * big, u = 0.3 + 0.6 * r(i, 8);
    const m = [from[0] + Math.cos(a) * l * 0.6, from[1] + Math.sin(a) * l * 0.6, from[2] + u * 0.35 * l], e = [m[0] + Math.cos(a + 0.5) * l * 0.6, m[1] + Math.sin(a + 0.5) * l * 0.6, m[2] + u * 0.8 * l], e2 = [m[0] + Math.cos(a - 0.8) * l * 0.5, m[1] + Math.sin(a - 0.8) * l * 0.5, m[2] - 0.05 + 0.2 * l * r(i, 9)];
    N.push({ a: from, b: m, ra: R0 * 0.42, rb: R0 * 0.28 }, { a: m, b: e, ra: R0 * 0.28, rb: 0.025 }, { a: m, b: e2, ra: R0 * 0.22, rb: 0.02 });
    if (r(i, 10) > 0.35) hang.push([m[0] * 0.5 + e2[0] * 0.5, m[1] * 0.5 + e2[1] * 0.5, m[2] * 0.5 + e2[2] * 0.5, 0.4 + 0.8 * r(i, 11), a]);
  }
  let B = [9, 9, 9, -9, -9, -9];
  for (const l of N) for (const p of [l.a, l.b]) B = [mn(B[0], p[0] - 0.34), mn(B[1], p[1] - 0.34), mn(B[2], p[2] - 0.3), mx(B[3], p[0] + 0.34), mx(B[4], p[1] + 0.34), mx(B[5], p[2] + 0.12)];
  // (its limbs by height, so that a dot asks only those near it)
  const C: Limb[][] = [], n = 12, zs = (B[5] - B[2]) / n;
  for (let i = 0; i < n; i++) C.push(N.filter((l) => mn(l.a[2], l.b[2]) - 0.5 < B[2] + zs * (i + 1) && mx(l.a[2], l.b[2]) + 0.5 > B[2] + zs * i));
  const beard = (x: number, y: number, z: number): number => {
    let d = 9;
    for (const [a, b, c, l, an] of hang) {
      const u = (x - a) * Math.cos(an) + (y - b) * Math.sin(an), w = -(x - a) * Math.sin(an) + (y - b) * Math.cos(an), i = Math.floor(u / 0.085), rag = l * (0.35 + 0.65 * h2(i, s, 21)) * (1 - ab(u) * 2.2);
      d = mn(d, mx(ab(u) - 0.34, ab(w + Math.sin(u * 9 + s) * 0.03) - 0.035, z - c - 0.04, c - rag - z));
    }
    return d * 0.6;
  };
  put((x, y, z) => { const a = x - X, b = y - Y, i = mx(0, mn(n - 1, Math.floor((z - B[2]) / zs))); return mn(0.5, limbs(C[i], a, b, z), beard(a, b, z)); }, (x, y, z) => (beard(x - X, y - Y, z) < 0.012 ? MOSS : BARK), [X + B[0], Y + B[1], mx(FOOT, B[2]), X + B[3], Y + B[4], mn(A.TOP - 0.7, B[5])], true, X + Y);
}
/** A bed of reeds, thirty blades and a few brown heads, all leaning one way. */
function reeds(X: number, Y: number, s: number, tall: number): void {
  const n = 16, P: number[][] = [];
  for (let i = 0; i < n; i++) { const a = h2(i, s, 3) * 6.283, q = 0.62 * Math.sqrt(h2(i, s, 4)), h = tall * (0.55 + 0.6 * h2(i, s, 5)); P.push([Math.cos(a) * q, Math.sin(a) * q, h, 0.1 + 0.3 * h2(i, s, 6), i % 5 === 0 ? 1 : 0, (h2(i, s, 7) - 0.5) * 0.3]); }
  put((x, y, z) => {
    let d = 0.6; const a = x - X, b = y - Y, t = mx(0, z + 0.5);
    for (const [u, v, h, l, head, side] of P) {
      const c = a - u - l * t * t * 0.42, e = b - v - side * t * t * 0.5, w = head && z > h - 0.2 ? 0.036 : 0.022 * (1 - (z / h) * 0.6);
      d = mn(d, mx(mx(ab(c), ab(e)) - w, z - h));
    }
    return d * 0.72;
  }, REED, [X - 0.8, Y - 0.8, -0.9, X + 1.4, Y + 1, tall * 1.2], true, X + Y + 0.2);
}
/** Lily pads: great round leaves with a notch, their rims turned up; two on one another. */
function pads(X: number, Y: number, s: number): void {
  const P: number[][] = [];
  for (let i = 0; i < 9 + (s % 4); i++) { const r = 0.12 + 0.15 * h2(i, s, 1), a = h2(i, s, 2) * 6.28, q = i ? 0.25 + 1.05 * h2(i, s, 3) : 0; P.push([Math.cos(a) * q, Math.sin(a) * q, r, h2(i, s, 4) * 6.28]); }
  put((x, y, z) => { let d = 0.5; for (const [u, v, r, n] of P) { const a = x - X - u, b = y - Y - v, q = hy(a, b), an = ab(((Math.atan2(b, a) - n + 9.42) % 6.283) - 3.1416); d = mn(d, mx(q - r, an < 0.25 ? 0.02 : -1, ab(z - WET - 0.05 - mx(0, q - r + 0.08) * 0.8) - 0.03)); } return d * 0.7; }, PAD, [X - 1.7, Y - 1.7, WET - 0.05, X + 1.7, Y + 1.7, WET + 0.16], false);
}
/** A tussock of sedge at an island's rim: a hump with blades. */
function tussock(X: number, Y: number, s: number): void {
  const k = 0.5 + 0.3 * h2(s, 5);
  put((x, y, z) => {
    const a = (x - X) / k, b = (y - Y) / k, q = hy(a, b), an = Math.atan2(b, a), i = Math.floor(an * 2.7), f = an * 2.7 - i - 0.5, out = 0.12 + 0.3 * mx(0, z / k) + 0.09 * h2(i, s, 8);
    return mn(mx(q - 0.2 + z * 0.3, z - 0.16), mx(ab(q - out) - 0.035, ab(f) * 0.16 - 0.055, z - (0.24 + 0.26 * h2(i, s, 9)) * k)) * 0.6;
  }, (_x, _y, z) => (z > 0.13 ? REED : MOSS), [X - 0.55, Y - 0.55, -0.2, X + 0.55, Y + 0.55, 0.5 * k + 0.08], false);
}
/** An old house of worship gone down: its roof's ridge and gables out of the water, slates torn off its rafters, a stump of its tower, its bell hanging. */
function chapel(X: number, Y: number, alongX: boolean, s: number, l = 2.7, tower = true): void {
  const loc = (x: number, y: number): [number, number] => (alongX ? [x - X, y - Y] : [y - Y, x - X]), hi = 1.35, w = 2.0, bx = (r: number, q: number): number[] => (alongX ? [X - r, Y - q, FOOT, X + r, Y + q, hi + 0.3] : [X - q, Y - r, FOOT, X + q, Y + r, hi + 0.3]);
  const hole = (u: number, z: number, side: number): boolean => { const e = noise(u * 0.9 + s, z * 1.3 + side * 7, 31); return e > 0.64; };
  put((x, y, z) => {
    const [u, v] = loc(x, y), sl = (z - hi) * 0.72 + ab(v) * 0.7, t = u * 0.06, side = v > 0 ? 1 : 0, c = Math.floor((hi - z) / 0.16);
    const slates = mx(ab(sl + t) - 0.06 - 0.016 * ((((hi - z) / 0.16) % 1 + 1) % 1), ab(u) - l, hole(Math.floor(u / 0.19 + (c & 1) * 0.5) * 0.19, c * 0.16, side) ? 0.05 : -1);
    const raft = mx(ab(sl + t + 0.12) - 0.06, ab((((u / 0.42) % 1) + 1.5) % 1 - 0.5) * 0.42 - 0.038, ab(u) - l), ridge = mx(ab(v) - 0.1, ab(z - hi - 0.02 + t) - 0.1, ab(u) - l - 0.1);
    const gable = mx(ab(ab(u) - l + 0.12) - 0.14, sl + t + 0.1, -mx(ab(v) - 0.3, ab(z - 0.35) - 0.42));
    return mn(slates, raft, ridge, gable) * 0.8;
  }, (x, y, z) => { const [u, v] = loc(x, y), sl = (z - hi) * 0.72 + ab(v) * 0.7 + u * 0.06; return ab(ab(u) - l + 0.12) < 0.15 && sl < -0.06 ? STONE : sl < -0.055 || ab(v) < 0.1 ? WOOD : SLATE; }, bx(l + 0.2, w + 2.4), true, X + Y + 0.6);
  if (!tower) return;
  const [TX, TY] = alongX ? [X - l - 0.95, Y] : [X, Y - l - 0.95], tz = 3.1, lean = 0.09;
  put((x, y, z) => {
    const a = x - TX - z * lean, b = y - TY + z * lean * 0.7, q = mx(ab(a), ab(b)), open = mn(mx(ab(a) - 0.42, ab(z - 2.0) - 0.62 + ab(a) * 0.7), mx(ab(b) - 0.42, ab(z - 2.0) - 0.62 + ab(b) * 0.7));
    const wall = mx(q - 0.78, z - tz + 0.8 * noise(a * 2 + s, b * 2, 33), -open), band = mx(q - 0.88, ab(z - 1.22) - 0.05), bell = mx(hy(a, b) - 0.16 - mx(0, 2.15 - z) * 0.34, ab(z - 1.93) - 0.3), beam = mx(ab(b) - 0.06, ab(a) - 0.76, ab(z - 2.3) - 0.07);
    return mn(wall, band, bell, beam) * 0.85;
  }, (x, y, z) => { const a = x - TX - z * lean, b = y - TY + z * lean * 0.7; return hy(a, b) < 0.4 && z > 1.55 && z < 2.26 ? IRON : ab(z - 2.3) < 0.09 && ab(b) < 0.08 ? WOOD : STONE; }, [TX - 0.95, TY - 1.2, FOOT, TX + 1.25, TY + 0.95, tz], true, TX + TY);
}
/** One of the cult's boats, moored, a lamp on a pole at its stern and nobody in it. */
function boat(X: number, Y: number, an: number, s: number, lit: boolean): void {
  const c = Math.cos(an), n = Math.sin(an), l = 1.15, w = 0.36;
  const loc = (x: number, y: number): [number, number] => [(x - X) * c + (y - Y) * n, -(x - X) * n + (y - Y) * c];
  put((x, y, z0) => {
    const [u, v] = loc(x, y), k = 1 - (u / l) ** 2, z = z0 - WET - (1 - k) * 0.14, wide = w * Math.sqrt(mx(0.02, k)) * (0.72 + 0.42 * mn(1, mx(0, z + 0.12) / 0.4));
    const hull = mx(ab(v) - wide, ab(u) - l, z - 0.3, -0.16 - z), inn = mx(ab(v) - wide + 0.07, ab(u) - l + 0.12, 0.02 - z), rim = mx(ab(ab(v) - wide) - 0.045, ab(z - 0.29) - 0.04, ab(u) - l);
    return mn(mx(hull, -inn), rim, mx(ab(ab(u) - 0.36) - 0.07, ab(z - 0.2) - 0.03, ab(v) - wide)) * 0.75;
  }, (x, y, z) => (z - WET > 0.42 && ab(loc(x, y)[0]) > 0.85 ? IRON : WOOD), [X - 1.45, Y - 1.45, WET - 0.3, X + 1.45, Y + 1.45, 0.2], true, X + Y);
  const px = X - c * 0.88, py = Y - n * 0.88;
  put((x, y, z) => { const a = x - px, b = y - py; return mn(mx(ab(a) - 0.035, ab(b) - 0.035, z - 1.15), mx(ab(a - 0.13) - 0.16, ab(b) - 0.03, ab(z - 1.12) - 0.03), mx(oct(a - 0.26, b, 0.1), ab(z - 0.87) - 0.13), mx(oct(a - 0.26, b, 0.13), ab(ab(z - 0.87) - 0.15) - 0.025)); },
    (x, y, z) => (lit && oct(x - px - 0.26, y - py, 0.102) < 0.004 && ab(z - 0.87) < 0.128 ? LAMP : IRON), [px - 0.2, py - 0.2, WET, px + 0.5, py + 0.2, 1.2], true, X + Y + 0.05);
  if (lit) glows.push([px + 0.26, py, 0.87]);
}
let glows: number[][] = [];
/** An arm of something, asleep: out of the water, over, and down into it again; suckers under it, moss on it: one takes it for a fallen tree. */
export function sleeper(X: number, Y: number, an: number, half: number, high: number, bend: number): Put[] {
  const P: number[][] = [], n = 14, c = Math.cos(an), q = Math.sin(an);
  for (let i = 0; i <= n; i++) { const t = i / n, u = (t * 2 - 1) * half, w = Math.sin(t * 6.283) * 0.5 * bend; P.push([X + u * c - w * q, Y + u * q + w * c, WET - 0.6 + (high + 0.6) * Math.sin(Math.PI * mn(1, t * 1.06)) ** 0.72, 0.36 * (1 - t) ** 0.8 + 0.08]); }
  const f = (x: number, y: number, z: number): [number, number, number[], number[]] => {
    let d = 9, at = 0, A0 = P[0], B0 = P[1];
    for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], e = capsule(x, y, z, a, b, a[3], b[3]); if (e < d) (d = e, at = i, A0 = a, B0 = b); }
    const ux = B0[0] - A0[0], uy = B0[1] - A0[1], uz = B0[2] - A0[2], t = mn(1, mx(0, ((x - A0[0]) * ux + (y - A0[1]) * uy + (z - A0[2]) * uz) / (ux * ux + uy * uy + uz * uz)));
    return [d, at + t, A0, B0];
  };
  return [{
    f: (x, y, z) => {
      const [d, t, a, b] = f(x, y, z);
      if (d > 0.2) return d * 0.85;
      // (flat along its belly, a keel along its back, and two rows of cups under it)
      const k = t - Math.floor(t), m = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r = a[3] + (b[3] - a[3]) * k, side = (x - m[0]) * -q + (y - m[1]) * c, up = z - m[2];
      const cup = (((t * 3.4) % 1) + 1) % 1 - 0.5, belly = mx(d, -up - r * 0.62), o = hy(cup * 0.36, ab(ab(side) - r * 0.42)) - r * 0.27;
      return mn(belly + 0.03 * mx(0, Math.sin(t * 17 + noise(x * 3, y * 3, 5) * 3)) * mx(0, up / r), mx(ab(o) - 0.03, up + r * 0.5, -up - r * 0.78)) * 0.7;
    },
    m: (x, y, z) => { const [d, t, a, b] = f(x, y, z), k = t - Math.floor(t), up = z - (a[2] + (b[2] - a[2]) * k); return d > -0.09 && up > 0.12 && noise(x * 1.7, y * 1.7 + z, 12) > 0.6 ? MOSS : HIDE; },
    stand: true, d: X + Y, box: [X - ab(c) * half - 0.9, Y - ab(q) * half - 0.9, FOOT, X + ab(c) * half + 0.9, Y + ab(q) * half + 0.9, high + 0.75],
  }];
}
/** A hut on stilts that has sunk on one side: a crooked roof of reed, a black doorway, a ladder that ends in the water. */
function hut(X: number, Y: number, s: number): void {
  const t = 0.1;
  put((x, y, z0) => {
    const a = x - X, b = y - Y, z = z0 - a * t + b * 0.05, legs = mx(mx(ab(ab(a) - 0.9), ab(ab(b) - 0.8)) - 0.05, z - 0.55), floor = mx(ab(a) - 1.15, ab(b) - 1.05, ab(z - 0.55) - 0.045);
    const wall = mx(ab(a) - 0.95, ab(b) - 0.85, ab(z - 1.4) - 0.84, -mx(ab(a) - 0.84, ab(b) - 0.74, ab(z - 1.45) - 0.82), -mx(ab(a - 0.15) - 0.3, ab(b - 0.85) - 0.3, ab(z - 1.31) - 0.72), -mx(ab(a - 0.95) - 0.3, ab(b) - 0.2, ab(z - 1.5) - 0.17)) + 0.01 * (ab((((a + b) / 0.17) % 1 + 1.5) % 1 - 0.5) < 0.09 ? 1 : 0);
    const eave = h2(Math.floor((a + b) * 6), s, 3) * 0.12, roof = mx((z - 3.0) * 0.62 + ab(b) * 0.72, -((z - 3.0) * 0.62 + ab(b) * 0.72) - 0.1, ab(a) - 1.2 - 0.1 * h2(Math.floor(b * 7), s), 1.98 - eave - z);
    const lad = mx(ab(ab(a - 0.15) - 0.18) - 0.026, ab(b - 1.1 - (0.7 - z) * 0.28) - 0.03, z - 0.6), rung = mx(ab(a - 0.15) - 0.2, ab(b - 1.1 - (0.7 - z) * 0.28) - 0.03, ab((((z / 0.19) % 1) + 1.5) % 1 - 0.5) * 0.19 - 0.022, z - 0.55);
    return mn(legs, floor, wall, roof, lad, rung) * 0.8;
  }, (x, y, z0) => { const b = y - Y, z = z0 - (x - X) * t + b * 0.05; return z > 1.8 && (z - 3.0) * 0.62 + ab(b) * 0.72 > -0.11 ? REED : WOOD; }, [X - 1.45, Y - 1.4, FOOT, X + 1.45, Y + 1.7, 3.2], true, X + Y + 0.5);
}
/** A cart gone in up to its axle: one wheel high, its bed at a slant. */
function cart(X: number, Y: number, s: number): void {
  const zb = land(X, Y);
  put((x, y, z0) => {
    const a = x - X, b = y - Y, z = z0 - zb + a * 0.24 - 0.35, bed = mx(ab(a) - 0.95, ab(b) - 0.52, ab(z - 0.28) - 0.05), side = mx(ab(a) - 0.95, ab(ab(b) - 0.5) - 0.045, ab(z - 0.5) - 0.2, ab((((z / 0.2) % 1) + 1.5) % 1 - 0.5) * 0.2 - 0.07), pole = mx(ab(b) - 0.05, ab(a - 1.5) - 0.65, ab(z - 0.22) - 0.05);
    const wh = (o: number): number => { const q = hy(a, z - 0.12), an = Math.atan2(z - 0.12, a) / 1.0472; return mx(ab(b - o) - 0.05, mn(ab(q - 0.46) - 0.055, mx(ab((((an % 1) + 1.5) % 1) - 0.5) * q * 1.05 - 0.04, q - 0.46), q - 0.1)); };
    return mn(bed, side, pole, wh(0.64), wh(-0.64)) * 0.85;
  }, WOOD, [X - 1.05, Y - 0.75, zb - 0.6, X + 2.2, Y + 0.75, zb + 1.35], true, X + Y);
}
/** A pier of the old bridge, and what is left of its arch. */
function arch(X: number, Y: number, s: number, half = false): void {
  put((x, y, z) => {
    const a = x - X, b = y - Y, q = hy(a, z + 0.6), ring = mx(ab(q - 2.1) - 0.3, ab(b) - 0.62, half ? a - 0.2 + noise(b * 3, z * 3, 6) * 0.5 : -1), fill = mx(ab(b) - 0.58, 2.1 - q, z - 1.75 + 0.5 * noise(Math.floor(a * 2.4) + s, 1, 3), ab(a) - 2.7, half ? a + 0.3 + noise(b * 3, z * 2, 7) * 0.6 : -1);
    return mn(ring, fill) * 0.85;
  }, STONE, [X - 2.75, Y - 0.7, FOOT, X + 2.75, Y + 0.7, 1.95], true, X + Y + 0.4);
}
/** A standing stone of the cult's: four sides, a cut top, and one deep groove burning in it. */
function menhir(X: number, Y: number, h: number, w: number, s: number, lit: boolean, turn = 0): void {
  const c = Math.cos(turn), n = Math.sin(turn), lean = (h2(s, 1) - 0.5) * 0.1;
  const loc = (x: number, y: number, z: number): [number, number] => { const a = x - X - z * lean, b = y - Y + z * lean * 0.6; return [a * c + b * n, -a * n + b * c]; };
  const cut = (u: number, z: number): number => { const k = z / h; let d = 9; for (const [z0, z1, u0, u1] of [[0.24, 0.82, 0, 0], [0.4, 0.5, 0, 0.55], [0.56, 0.65, 0, -0.5], [0.7, 0.77, 0, 0.42]]) { const t = mn(1, mx(0, (k - z0) / (z1 - z0))), x0 = (u0 + (u1 - u0) * t) * w; d = mn(d, hy(u - x0, (k - z0 - (z1 - z0) * t) * h)); } return d - 0.062; };
  put((x, y, z) => { const [a, b] = loc(x, y, z), k = 1 - 0.3 * mx(0, z / h), body = mx(mx(ab(a), ab(b)) - w * k, (ab(a) + ab(b)) * 0.7071 - w * k * 1.22, z - h + a * 0.55), base = mx(mx(ab(a), ab(b)) - w * 1.35, z - 0.16); const g = mx(mn(b > ab(a) ? cut(a, z) : 9, a > ab(b) ? cut(b, z) : 9), w * k - 0.09 - mx(ab(a), ab(b))); return mn(mx(body, -g), base) * 0.85; },
    (x, y, z) => { const [a, b] = loc(x, y, z), k = 1 - 0.3 * mx(0, z / h); return lit && z > 0.3 && mx(ab(a), ab(b)) < w * k - 0.03 && z < h * 0.9 ? RUNE : STONE; }, [X - w * 1.6 - 0.2, Y - w * 1.6 - 0.2, mx(FOOT, mn(0, land(X, Y))), X + w * 1.6 + 0.3, Y + w * 1.6 + 0.2, h + w], true, X + Y);
}
/** THE CULT'S GATEHOUSE at a stronghold's court: a keep of black stone gone half under, two squat towers, a door barred and marked; `up`: open. */
function keep(X: number, Y: number): void {
  const yb = Y - 1.1;
  put((x, y, z) => {
    const a = x - X, b = y - yb, wall = mx(ab(a) - 3.2, ab(b) - 0.95, z - 2.5), mer = mx(ab(a) - 3.2, ab(ab(b) - 0.82) - 0.13, z - 2.78, ab((((a / 0.56) % 1) + 1.5) % 1 - 0.5) * 0.56 - 0.16), door = mx(ab(a) - 1.02, 0.1 - b, z > 1.25 ? hy(a, z - 1.25) - 1.02 : -1);
    let t = 9;
    for (const e of [-1, 1]) { const p = a - e * 3.1, q = b - 0.1; t = mn(t, mx(oct(p, q, 0.98 - 0.04 * z), z - 3.1), mx(oct(p, q, 1.02), ab(z - 3.14) - 0.09), mx(ab(oct(p, q, 0.9)) - 0.11, ab((((Math.atan2(q, p) / 0.5236) % 1) + 1.5) % 1 - 0.5) - 0.28, ab(z - 3.34) - 0.15)); }
    return mn(mx(mn(wall, mer), -door), t) * 0.85;
  }, STONE, [X - 4.4, Y - 2.4, FOOT, X + 4.4, Y + 0.32, 3.95], true, X + Y - 0.9);
  // (a hood of timber over the door, chains down its sides)
  put((x, y, z) => { const a = ab(x - X); return mn(mx(ab(z - 2.42 + a * 0.4) - 0.08, a - 1.5, ab(y - Y - 0.02) - 0.34), mx(ab(a - 1.2) - 0.1, ab(y - Y + 0.05) - 0.12, z - 2.0)) * 0.85; }, WOOD, [X - 1.6, Y - 0.4, 0, X + 1.6, Y + 0.4, 2.55], true, X + Y + 0.02);
}
function keepDoor(X: number, Y: number, shut: boolean): Put[] {
  if (!shut) return [{ f: (x, y, z) => mx(ab(ab(x - X) - 0.98) - 0.05, ab(y - Y + 0.5) - 0.42, z - 1.9), m: WOOD, stand: true, d: X + Y - 0.86, box: [X - 1.1, Y - 1, 0, X + 1.1, Y, 2] }];
  return [{ f: (x, y, z) => { const a = x - X, in1 = z > 1.25 ? hy(a, z - 1.25) - 1.0 : ab(a) - 1.0; return mn(mx(in1, ab(y - Y + 0.72) - 0.06, -0.012 + (ab((((a / 0.2) % 1) + 1.5) % 1 - 0.5) < 0.07 ? 0.03 : 0)), mx(in1, ab(ab(z - 1.0) - 0.55) - 0.09, ab(y - Y + 0.64) - 0.05), mx(ab(hy(a, z - 1.2) - 0.36) - 0.06, 0.95 - z, ab(y - Y + 0.61) - 0.05), mx(ab(a) - 0.3, ab(ab(z - 0.66) - 0.13) - 0.045, ab(y - Y + 0.61) - 0.05)); },
    m: (x, y, z) => { const a = x - X; return y > Y - 0.6 && ((ab(hy(a, z - 1.2) - 0.36) < 0.07 && z > 0.94) || (ab(a) < 0.31 && ab(ab(z - 0.66) - 0.13) < 0.055)) ? RUNE : ab(ab(z - 1.0) - 0.55) < 0.1 ? IRON : WOOD; }, stand: true, d: X + Y - 0.86, box: [X - 1.05, Y - 0.85, 0, X + 1.05, Y - 0.5, 2.3] }, altar(X, Y + 1.55)];
}
/** The altar whose words open it: a block of black stone, a bowl of the cult's fire sunk in it. */
const altar = (X: number, Y: number): Put => ({ f: (x, y, z) => { const a = ab(x - X), b = ab(y - Y); return mn(mx(a - 0.72 + z * 0.1, b - 0.32, z - 0.5), mx(a - 0.8, b - 0.4, ab(z - 0.55) - 0.055), mx(a - 0.84, b - 0.44, z - 0.09)) * 0.9; }, m: (x, y, z) => (z > 0.59 && ab(ab(x - X) - 0.36) < 0.2 && ab(ab(y - Y) - 0.0) < 0.06 ? RUNE : STONE), stand: true, d: X + Y, box: [X - 1, Y - 0.55, 0, X + 1, Y + 0.55, 0.8] });
/** An iron basket on a post, the cult's lamp in it. */
function basket(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y, r = hy(a, b); return mn(mx(ab(a) - 0.05, ab(b) - 0.05, z - 0.9), mx(oct(a, b, 0.1 + mx(0, z - 0.85) * 0.5), ab(z - 1.03) - 0.17), mx(oct(a, b, 0.22), z - 0.08), mx(r - 0.1, ab(z - 1.2) - 0.05)) * 0.85; }, (_x, _y, z) => (z > 1.16 ? LAMP : IRON), [X - 0.3, Y - 0.3, 0, X + 0.3, Y + 0.3, 1.27], true, X + Y);
  A.lamp(X, Y, 1.3, 3, 0.9); glows.push([X, Y, 1.2]);
}

/** HIS GATEWAY: two great stones with a beam of the fen's wood across them, chained, the cult's marks burning in them. */
function gateway(): void {
  if (!gateAt) return;
  const [gx, gy] = gateAt, o = 2.12;
  for (const e of [-1, 1]) menhir(gx + e * o * R2, gy - e * o * R2, 3.15, 0.36, 91 + e, true);
  const t = (x: number, y: number): [number, number] => [(x - gx) * R2 - (y - gy) * R2, (x - gx) * R2 + (y - gy) * R2];
  put((x, y, z) => { const [a, b] = t(x, y), bow = 0.012 * a * a; let d = mx(ab(a) - 2.95, ab(b) - 0.21, ab(z - 3.32 - bow) - 0.2); d = mx(d, ab(a) - 2.8 - 0.3 * h2(Math.floor(z * 9), 3)); for (const e of [-1, 1]) d = mn(d, mx(ab(a - e * o) - 0.13, ab(b) - 0.27, ab(z - 3.32) - 0.28)); return d * 0.85; }, (x, y) => { const [a] = t(x, y); return ab(ab(a) - o) < 0.135 ? IRON : WOOD; }, [gx - 2.3, gy - 2.3, 3, gx + 2.3, gy + 2.3, 3.75], true, gx + gy + 0.1);
  for (const [a, l] of [[-0.9, 0.7], [0, 1.0], [0.9, 0.7]]) { const px = gx + a * R2, py = gy - a * R2; put((x, y, z) => { const i = Math.floor(z / 0.13), f = z / 0.13 - i - 0.5, u = (x - px) * R2 - (y - py) * R2, v = (x - px) * R2 + (y - py) * R2; return mx(i & 1 ? mx(ab(u) - 0.06, ab(v) - 0.025) : mx(ab(u) - 0.025, ab(v) - 0.06), (ab(f) - 0.46) * 0.1, z - 3.2, 3.2 - l - z) * 0.9; }, IRON, [px - 0.1, py - 0.1, 3.2 - l, px + 0.1, py + 0.1, 3.2], true, gx + gy + 0.05); }
}
/** HIS STONE: great slabs, the joints between them open to the water; its sides go down in cut blocks; broken along the front. */
function slabs(x: number, y: number): [number, number, number, number] {
  // (which slab, how far to its edge: today's own paving, art/fen.ts: 0.62 of a tile each way along the world's lines: the very joints his
  // entrance's light comes up by, boss_cines/eye.gd _deep)
  const Q = 0.62, [u, v] = toStone(x, y), i = Math.floor(x / Q), j = Math.floor(y / Q), fx = x - i * Q, fy = y - j * Q;
  return [i + j * 1013, mn(fx, Q - fx, fy, Q - fy), u, v];
}
/** How far a place of his stone is from the light's own way up through it (below 0: in it): two ragged cracks from the edge toward him, wide there,
 *  thinning out down the stone; they run along the slabs' joints and jump from one to the next. */
const CRACKS = [[4.6, 6.4, 0.085, 0.55], [12.3, 4.3, 0.07, -0.35]];
function crackAt(x: number, y: number): number {
  const [u, v] = toStone(x, y);
  let d = 9;
  CRACKS.forEach(([u0, long, wide, lean], n) => {
    if (v > long || v < -0.4) return;
    const at = (t: number): number => u0 + lean * t + (noise(t * 1.15, n * 7, 71) - 0.5) * 1.5 + (noise(t * 4.2, n * 7 + 3, 72) - 0.5) * 0.36, k = 1 - v / long;
    d = mn(d, ab(u - at(v)) * 0.75 - wide * (0.12 + 1.9 * k * k * k) * (0.55 + 0.9 * noise(v * 3.3, n + 9, 73)) * mn(1, k * 5));
    // (a side branch, short, from the first)
    if (n === 0 && v > 2.1 && v < 3.9) d = mn(d, ab(u - at(2.1) + (v - 2.1) * 0.9 + (noise(v * 4, 5, 74) - 0.5) * 0.3) * 0.7 - 0.03 * (3.9 - v) / 1.8);
  });
  return d;
}
/** How much deeper than its neighbours a slab lies: most by a hair, one in nine sunk; and whether its corner is gone. */
const sunkBy = (id: number): number => (h2(id, 8) - 0.4) * 0.04 - (h2(id, 9) > 0.89 ? 0.075 : 0);
function hisStone(): void {
  if (!stoneAt) return;
  const { cx, cy } = stoneAt;
  const f: F3 = (x, y, z) => {
    if (z > 0.35) return z - 0.02;
    const [u, v] = toStone(x, y), side = mx(-u, u - SW, -v, v - SD), jet = mx(ab(u - SW / 2) - 1.1, SD - 0.5 - v, v - SD - 3.6), over = 0.1 * h2(Math.floor(u / 0.9), Math.floor(z / 0.3), 4) + 0.1 * h2(Math.floor(v / 0.9), Math.floor(z / 0.3), 5);
    let d = 9, low = false;
    if (side < 1.2) { d = mx(side - over, z); if (d < 0.3 && side < 0) { const [id, e] = slabs(x, y); const Q = 0.62, fx = (x / Q - Math.floor(x / Q)) * Q, fy = (y / Q - Math.floor(y / Q)) * Q, lost = h2(id, 10) > 0.93 ? 0.2 + 0.12 * h2(id, 11) - fx - fy + 0.05 * noise(x * 9, y * 9, 75) : -1; d = mx(d, z - sunkBy(id) + (h2(id, 9) < 0.1 ? (fx - 0.3) * 0.09 : 0), mn(mx(0.018 - e, lost), z + 0.075 + 0.05 * h2(id, 12)), -crackAt(x, y)); } }
    if (wornBy && side < 1.2) {
      // (broken along its joints: the courses under it stick out or stand back; of a sett that went a stub is left, lower and aslant; some lie in the water before it)
      const [far, stub, next, fx, fy] = toSetts(x, y), i = Math.floor(x / SETT), j = Math.floor(y / SETT), c = Math.floor(z / 0.21 + 40);
      d = mx(d, far - 0.10 * h2(c, i * 7 + j * 3, 31) * (z < -0.13 ? 1 : 0.15) + 0.035 * noise(x * 8, y * 8, 32));
      const was = d;
      d = mn(d, mx(next + 0.01, z + 0.03));
      if (stub) d = mn(d, mx(side - 0.05, z + 0.13 + 0.17 * h2(stub, 34) + (fx - 0.31) * (h2(stub, 35) - 0.5) * 0.42 + (fy - 0.31) * (h2(stub, 36) - 0.5) * 0.42, 0.02 + 0.10 * h2(stub, 37) - fx, fx - SETT + 0.02, 0.02 + 0.10 * h2(stub, 38) - fy, fy - SETT + 0.02));
      // (setts that fell lie in the water in its gaps, aslant, half drowned)
      wornBy.fallen.forEach(([a, b, turn, tip, way_, top], n) => {
        const du = u - a, dv = v - b, off = hy(du, dv) - 0.55;
        if (far < 0.02) return;
        if (off > 0.05) { d = mn(d, off); return; }
        const c1 = Math.cos(turn), s1 = Math.sin(turn), c2 = Math.cos(way_), s2 = Math.sin(way_), k = (du * c2 + dv * s2) * tip, w = z - top - k, p = du * c1 + dv * s1, r = dv * c1 - du * s1;
        d = mn(d, mx(ab(p) - 0.30, ab(r) - 0.27 - 0.05 * h2(n, 41), ab(w) * 0.9 - 0.075, ab(p) + ab(r) - 0.50));
      });
      low = d < was;
    }
    if (jet < 1) { const k = Math.floor(v / 0.62), q = ((v / 0.62) % 1) * 0.62; d = mn(d, mx(jet - 0.08 * h2(k, 6), z + 0.03 * h2(k, 7), mn(0.018 - mn(q, 0.62 - q), z + 0.08))); }
    return d * (low ? 0.6 : 0.85);
  };
  put(f, STONE, [cx - 10.4, cy - 10.4, FOOT, cx + 10.4, cy + 10.4, 0.06], false);
  // (what stands on it for good, at its near corner: the way on, a stone arch gone blind, drowned to its shoulders in weed)
}
/** THE WAY ON (`onward`; game/ways.ts ONWARD 10): an old causeway off the stone's near side, drowned; it comes up out of the water when he is dead.
 *  Squat kerb stones stand along it where today's stand: those on his stone always, the others come up with it. */
function kerb(X: number, Y: number, z0: number, s: number): Put {
  const t = (h2(s, 3) - 0.5) * 0.25, h = 0.4 + 0.16 * h2(s, 4);
  return { f: (x, y, z) => mx(ab(x - X - t * z) - 0.15, ab(y - Y) - 0.11, z > z0 + h - 0.15 ? hy(x - X - t * z, z - z0 - h + 0.15) - 0.15 : -1, z0 - 0.4 - z) * 0.85, m: STONE, stand: true, d: X + Y, box: [X - 0.4, Y - 0.2, mx(FOOT, z0 - 0.4), X + 0.4, Y + 0.2, z0 + h + 0.05] };
}
function causeway(rx: number, ry: number, up: number): Put[] {
  const z0 = -1.5 + 1.5 * up, X = rx + 6.4;
  return [{ f: (x, y, z) => { const i = Math.floor(x / 0.62), q = x - i * 0.62; return mx(rx + 1.6 - x, x - X - 0.3 * h2(Math.floor(y * 3), 5), ab(y - ry - 0.5) - 0.82 - 0.1 * h2(i, 6), z - z0 + h2(i, 7) * 0.05, z0 - 0.55 - z, 0.018 - mn(q, 0.62 - q), 4.0 - (x - stoneAt!.cx + y - stoneAt!.cy) * R2 + 1.55) * 0.85; }, m: STONE, stand: false, box: [rx + 1.6, ry - 0.5, z0 - 0.55, X + 0.35, ry + 1.5, z0 + 0.02] },
    ...[3.7, 4.9, 6.1].flatMap((a, k) => [-0.42, 1.42].map((b) => kerb(rx + a, ry + b, z0, k * 5 + (b > 0 ? 1 : 2))))];
}

// --- how it is all worked ---
const lineDist = (P: number[][], x: number, y: number): number => { let d = 99; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, e] = P[i + 1], ux = c - a, uy = e - b, t = mn(1, mx(0, ((x - a) * ux + (y - b) * uy) / (ux * ux + uy * uy + 1e-9))); d = mn(d, hy(x - a - ux * t, y - b - uy * t)); } return d; };
let trodAt: Map<number, number[][][]> = new Map();
const spots = new Set<string>();
function floorSkin(x: number, y: number): void {
  const d = toLand(x, y), big = noise(x * 0.36, y * 0.36, 11), mid = noise(x * 1.1, y * 1.1, 12);
  S.m = PEAT; S.v = -1.35; S.gloss = 0;
  if (way) {
    // (the waypoint: a round of worn stone, eight pieces and a hub, sunk in the peat)
    const a = x - way.x, b = y - way.y, q = hy(a, b), an = ((Math.atan2(b, a) / 0.7854 + 8.5) % 1) - 0.5;
    if (q < 0.82) { S.m = STONE; S.v = q > 0.75 ? -0.9 : ab(q - 0.44) < 0.025 || (q > 0.44 && ab(an) * q < 0.035) ? -1.6 : 0.1 + (h2(Math.floor(Math.atan2(b, a) / 0.7854 + 8.5), 3) - 0.5) * 0.7; return; }
  }
  // MOSS in broad soft cushions, a step above the peat; bare trodden ground from mouth to mouth
  let path = 9;
  for (const P of trodAt.get(Math.floor(y / 8) * 4096 + Math.floor(x / 8)) ?? []) path = mn(path, lineDist(P, x, y));
  const worn = path + (mid - 0.5) * 0.7, moss = big + (mid - 0.5) * 0.28 - (worn < 1.0 ? 0.3 : 0);
  if (moss > 0.5) { S.m = MOSS; S.v = moss < 0.525 ? -0.1 : moss > 0.7 ? -0.55 : -1; if (moss > 0.56 && h2(Math.floor(x * 5), Math.floor(y * 5), 13) > 0.95) S.v += 0.8; } else if (moss > 0.475) S.v = -2.1;
  else if (worn < 0.8) { S.v = -0.5 + (noise(x * 0.8, y * 2.2, 15) > 0.62 ? 0.4 : 0); if (worn > 0.72) S.v -= 0.5; }
  else if (h2(Math.floor(x * 3.1), Math.floor(y * 3.1), 14) > 0.93) S.v += 0.75;
  if (d > 0.02) { S.m = PEAT; S.v = -1.5; S.gloss = 0.6; } // (its wet rim)
}
function stoneSkin(px: number, py: number, pz: number, _u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what === 1) {
    // (the bank: peat cut in layers, roots hanging out of it, wet where the water goes up and down)
    const l = pz * 6 + noise(px * 1.3, py * 1.3, 17) * 1.6;
    S.v = pz < WET + 0.12 ? -0.9 : (l - Math.floor(l) < 0.22 ? -1 : 0.1); S.gloss = pz < WET + 0.16 ? 0.9 : 0;
    if (nz > 0.6 && pz > WET && pz < -0.2) S.v = 0.15 + (noise(px * 2, py * 2, 18) > 0.6 ? 0.45 : 0);
    return;
  }
  if (S.m === STONE) {
    if (wornBy && nz > 0.5 && pz < -0.08 && ab(px - stoneAt!.cx) < 11 && ab(py - stoneAt!.cy) < 11 && !there(Math.floor(px / SETT), Math.floor(py / SETT))) {
      // (a stub, a sett that fell: worn stone like the rest, wet, moss on every other one)
      const id = Math.floor(px / SETT) + Math.floor(py / SETT) * 1013;
      S.v = -2.6 + (h2(id, 21) - 0.5) * 0.9 - (pz < WET + 0.10 ? 1.1 : 0); S.gloss = 0.5;
      if (h2(id, 28) > 0.5 && noise(px * 2.1, py * 2.1, 29) > 0.42) { S.m = MOSS; S.v = -1.6; }
      return;
    }
    if (nz > 0.75 && stoneAt && ab(px - stoneAt.cx) < 14 && ab(py - stoneAt.cy) < 14 && pz > -0.2) {
      const [id, e, u, v] = slabs(px, py), r = h2(id, 21);
      S.v = pz < -0.05 && (e < 0.03 || pz < -0.07) ? -6 : (r > 0.87 ? 0.8 : r < 0.13 ? -0.8 : (r - 0.5) * 0.5) - 3.5 + (e < 0.05 ? 0.5 : 0); // (the joints: dark, quiet)
      // (worn hollow in the middle, one crack in five, moss along the back edge where the water comes over)
      if (h2(id, 22) > 0.86 && ab((u * 1.6 + Math.sin(v * 5 + r * 9) * 0.15) % 1 - 0.5) < 0.04) S.v -= 1;
      if (noise(u * 0.7, v * 0.9, 23) > 0.55 + mx(0, mn(v, SD - v, u, SW - u)) * 0.1) { S.m = MOSS; S.v = -3; }
      // (wet: broad pools of a paler sheen, running with the evening's light)
      S.gloss = noise(u * 0.5 + v * 0.2, v * 0.9, 25) > 0.6 ? 1.5 : 0;
      return;
    }
    const w = ab(nx) > ab(ny) ? py : px, c = Math.floor(pz / 0.27 + 50), q = (w / 0.72 + (c & 1) * 0.5) % 1, f = (((pz / 0.27) % 1) + 1) % 1, b = h2(c, Math.floor(w / 0.72 + (c & 1) * 0.5), 24);
    if (nz < 0.6) S.v = (b > 0.88 ? 0.6 : b < 0.12 ? -0.5 : (b - 0.5) * 0.3) - (f < 0.13 || (q + 1) % 1 < 0.05 ? 0.9 : f > 0.84 ? -0.4 : 0);
    if (nz > 0.5 && noise(px * 1.4, py * 1.4, 26) > 0.5) { S.m = MOSS; S.v = 0; } else if (pz < 0.5 && noise(w * 1.6, pz * 2.2, 27) > 0.55 + pz * 0.5) { S.m = MOSS; S.v = -0.4; }
  }
}
function otherSkin(m: number, x: number, y: number, z: number, nz: number): void {
  if (m === WOOD) {
    const q = z > -0.12 && z < 0.12 ? deckAt(x, y) : null;
    if (q && nz > 0.6) {
      const [s, a, k] = q, i = Math.floor(s / BOARD), r = h2(i, k, 30), f = s / BOARD - i;
      S.v = (r > 0.87 ? 0.75 : r < 0.12 ? -0.7 : (r - 0.5) * 0.5) - 1.45; S.gloss = r > 0.8 ? 0.9 : 0;
      if (ab(f - 0.5 - (h2(i, k, 31) - 0.5) * 0.5 - Math.sin(a * 2 + i) * 0.05) < 0.035 && h2(i, Math.floor(a * 1.5), 32) > 0.4) S.v -= 1.1; // (its grain, opened)
      if (ab(ab(a) - decks[k].half * 0.7) < 0.05 && ab(f - 0.5) < 0.14) S.v = -1.6; // (the nails)
      if (ab(a) > decks[k].half - 0.16) S.v += 0.5;
      if (noise(x * 0.8, y * 0.8, 33) > 0.66 && ab(a) > 0.7) { S.m = MOSS; S.v = -0.5; }
    } else S.v = (noise((x + y) * 3, z * 0.8, 34) - 0.5) * 0.9;
  } else if (m === BARK) S.v = (noise((x - y) * 5, z * 1.2, 35) - 0.5) * 1.1;
  else if (m === SLATE) { const c = Math.floor(z / 0.16), q = h2(c, Math.floor((x + y) / 0.19 + (c & 1) * 0.5), 36); S.v = q > 0.88 ? 0.7 : q < 0.12 ? -0.7 : (q - 0.5) * 0.5; S.gloss = 0.6; } else if (m === HIDE) { S.v = -0.2 + (noise(x * 2.2 + z, y * 2.2, 37) > 0.58 ? -0.8 : 0.2); S.gloss = 1.4; } else if (m === MOSS) S.v = (noise(x * 3, y * 3 + z * 4, 38) - 0.5) * 0.8;
  else if (m === REED) S.v = (noise((x - y) * 6, z * 0.7, 39) - 0.5) * 1.2; else if (m === PAD) { S.v = -1.2; S.gloss = 0.4; } else if (m === IRON) S.v = -0.5;
  else if (m === LAMP) { S.v = 5.5; S.lit = 8; } else if (m === RUNE) { S.v = 3.6; S.lit = 6; }
}
/** How much a dot takes of the light under the water. */
function takes(x: number, y: number, z: number, _nx: number, _ny: number, nz: number, m: number): number {
  const h = z - WET, up = mx(0, nz);
  // (his stone keeps it out: only its rim has it, and the lips of its two cracks)
  if (stoneAt && m !== RUNE && z > -0.3 && z < 0.05 && ab(x - stoneAt.cx) < 11 && ab(y - stoneAt.cy) < 11) {
    const [u, v] = toStone(x, y), rim = mn(u, SW - u, v, SD - v);
    if (rim > 0.02) { const c = crackAt(x, y); return c < 0.02 ? 2 : c < 0.075 || (rim < 0.1 && v < 0.12) ? 1 : 0; }
  }
  const k = 1.12 - h * 0.27 - up * (h < 0.1 ? 0.5 : 1.5) + mx(0, -nz) * 0.9 + (m === HIDE ? 0.15 : 0);
  return k > 1.0 ? 2 : k > 0.32 ? 1 : 0;
}
/** A dot of the water: 0 is the open water. */
function waters(x: number, y: number, under: { m: number; tone: number; deep: number } | null, mirror: number, shade: boolean, sx: number, sy: number): number {
  const sea = A.rowOf(SEA), clamp = (v: number): number => mx(0, mn(8, Math.round(v)));
  if (under && under.deep < 0.035) return sea + 1;
  if (under && under.deep < 0.09) return sea + ((sx + sy) & 1 ? 2 : 2);
  if (under && under.deep < 1.0) return A.rowOf(SUNK) + clamp(under.tone * 0.9 + 1.4 - under.deep * 3.2);
  if (mirror >= 0) return A.rowOf(MIRROR) + clamp(mirror);
  if (under && under.deep < 1.75) return A.rowOf(SUNK) + clamp(under.tone * 0.6 + 0.8 - under.deep * 1.6);
  void x; void y;
  return shade ? sea : 0;
}
const SKIN: Skin = {
  water: SEA, mist: SEA, floor: floorSkin, stone: stoneSkin, worked: [STONE, PEAT], other: otherSkin,
  ripple: (x, y) => { const q = noise((x - y) * 0.8, (x + y) * 4.5, 51); return q > 0.62 ? 1 : q < 0.3 ? -0.6 : 0; },
  sky: () => 0, terrain: land, sea: { z: WET, dot: waters }, takes,
};

// --- what can be opened and broken ---
function chest(X: number, Y: number, open: boolean): Put[] {
  const f = (a: number, b: number, z: number): number => {
    const body = mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
    return mn(body, open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.72 + b * b * 2.4));
  };
  return [{ f: (x, y, z) => f(x - X, y - Y, z), m: (x, y, z) => { const a = x - X; return ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? IRON : WOOD; }, stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.4, 1] }];
}
function vessel(X: number, Y: number, barrel: boolean, broken: boolean): Put[] {
  const s = Math.round(X * 31 + Y * 17), m = barrel ? WOOD : STONE, b0 = [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.5, 0.75];
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 8; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.65, b = y - Y - (h2(i, s, 1) - 0.5) * 0.65, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.16, ab(b * Math.cos(t) - a * Math.sin(t)) - (barrel ? 0.05 : 0.1), z - 0.05 - 0.05 * h2(i, s, 3))); } return q; }, m, stand: false, d: X + Y, box: [X - 0.6, Y - 0.6, 0, X + 0.6, Y + 0.6, 0.12] }];
  if (barrel) return [{ f: (x, y, z) => mx(oct(x - X, y - Y, 0.25 + 0.055 * (1 - ((z - 0.36) / 0.36) ** 2)), z - 0.72, -mx(oct(x - X, y - Y, 0.22), 0.68 - z)) * 0.9, m: (_x, _y, z) => (ab(ab(z - 0.36) - 0.2) < 0.035 ? IRON : WOOD), stand: true, d: X + Y, box: b0 }];
  return [{ f: (x, y, z) => { const r = z < 0.44 ? 0.13 + 0.17 * Math.sin((z / 0.5) * 2.6) : 0.12 + mx(0, z - 0.52) * 0.9; return mx(oct(x - X, y - Y, r), z - 0.62, -mx(oct(x - X, y - Y, 0.1), 0.5 - z)) * 0.75; }, m, stand: true, d: X + Y, box: b0 }];
}

// --- a laying ---
/** Whether there is open water all round a place: `r` tiles of it to any shore, any boards. */
function clear(x: number, y: number, r: number): boolean {
  if (x < 3 || y < 3 || x > A.W - 3 || y > A.H - 3 || toLand(x, y) < r) return false;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (toDeck(X, Y) < 0.5) return false; }
  return toDeck(x, y) > 0.5;
}
/** How much floor a thing so high would hide from the eye (what lies up the screen from it). */
const hides = (x: number, y: number, h: number): number => { let n = 0; for (let k = 0.5; k < h * 1.2; k += 0.5) if (toLand(x - k, y - k) < 0 || toDeck(x - k, y - k) < 0) n++; return n; };
export function layFen(q: Fen): Laid {
  A.setLight(1.55, -0.62, 6.2, FOOT);
  A.colours(stuffs(), LIT[0], (c) => c);
  const L = q.layout;
  lay(q);
  glows = []; spots.clear();
  A.begin({ ...L, tiles: L.tiles.map((t) => (t === 2 ? 0 : t)), cut: L.cut.map(() => 0) }, SKIN);
  // (where feet have gone: from each walkway's end to its island's middle)
  trodAt = new Map();
  const tread = (P: number[][]): void => { const done = new Set<number>(); for (const [x, y] of P) for (const a of [-2, 2]) for (const b of [-2, 2]) { const c = Math.floor((y + b) / 8) * 4096 + Math.floor((x + a) / 8); if (done.has(c)) continue; done.add(c); if (!trodAt.has(c)) trodAt.set(c, []); trodAt.get(c)!.push(P); } };
  const mid = areas.map(() => [0, 0, 0]);
  const nearest = (p: number[]): number => { let k = -1, d = 9e9; areas.forEach((a, i) => { const e = hy(a.blob.x - p[0], a.blob.y - p[1]); if (e < d) (d = e, k = i); }); return k; };
  for (const w of q.walks.walks) for (const [p, dir] of [[w.pts[0], w.pts[4]], [w.pts[w.pts.length - 1], w.pts[w.pts.length - 5]]]) {
    const k = nearest(p), b = areas[k].blob, P: number[][] = [];
    for (let i = 0; i <= 6; i++) { const t = i / 6, u = 1 - t; const s = [p[0] + (dir[0] - p[0]) * 2, p[1] + (dir[1] - p[1]) * 2]; P.push([s[0] * u * u + p[0] * 2 * u * t + b.x * t * t, s[1] * u * u + p[1] * 2 * u * t + b.y * t * t]); }
    tread(P); mid[k][2]++;
  }
  walkways();
  const holds: any[] = q.holds?.holds ?? [], movers: Mover[] = [];
  for (const h of holds) {
    keep(h.gx, h.gy);
    basket(h.gx - 2.5, h.gy + 1.5); basket(h.gx + 2.5, h.gy + 1.5);
    movers.push({ kind: 'hold' as any, i: h.n, x: h.gx, y: h.gy, steps: [keepDoor(h.gx, h.gy, true), keepDoor(h.gx, h.gy, false)] });
  }
  if (stoneAt) hisStone();
  gateway();
  (q.holds?.pillars ?? []).forEach((p: { x: number; y: number }, i: number) => menhir(p.x, p.y, 3.6, 0.27, 200 + i, true));
  const on = (L.ways as any).onward;
  if (on && stoneAt) {
    const ref = (L.ways as any).a1.way.ref as { x: number; y: number };
    for (const [a, b] of [[0.5, -0.42], [1.6, -0.42], [2.7, -0.42], [0.5, 1.42], [1.6, 1.42]]) A.add(kerb(ref.x + a, ref.y + b, 0, a * 10 + b));
    movers.push({ kind: 'onward' as any, i: 0, x: ref.x, y: ref.y, steps: Array.from({ length: 11 }, (_, k) => causeway(ref.x, ref.y, k / 10)) });
  }
  // GREAT THINGS, one to an island, never two of a kind in a row; behind it where the eye has room, never before it
  const order = areas.map((a, i) => ({ a, i })).filter((q2) => q2.a.role !== 'yard'), KIND = ['chapel', 'hut', 'boats', 'sleeper', 'arch', 'cart', 'tower', 'boats', 'hut', 'roof', 'sleeper', 'arch'];
  const taken: number[][] = holds.map((h) => [h.gx, h.gy - 1, 6]);
  const more: Record<string, unknown> = {}, arms: number[][] = [];
  if (gateAt) for (let k = 0; k < 16; k++) taken.push([gateAt[0] - k * R2, gateAt[1] - k * R2, 3]);
  // (and the water where it opens its eye: fen_anew.gd, 4.2 along the causeway, 7 to its left)
  if (gateAt) taken.push([gateAt[0] - 4.2 * R2 - 7 * R2, gateAt[1] - 4.2 * R2 + 7 * R2, 4.6]);
  const room = (x: number, y: number, r: number): boolean => clear(x, y, r) && taken.every(([a, b, c]) => hy(a - x, b - y) > c + r + 0.4);
  let kind = 0;
  order.forEach(({ a, i }) => {
    const b = a.blob, big = mx(b.rx, b.ry), late = i > order.length * 0.72;
    if (a.role === 'boss') return;
    for (let tr = 0; tr < 3; tr++) {
      const what = KIND[(kind + tr) % KIND.length], r = { chapel: 2.8, hut: 1.3, boats: 1.3, sleeper: 1.0, arch: 1.6, cart: 0.9, tower: 2.4, roof: 2.4 }[what]!;
      let best: number[] | null = null, bs = 1e9;
      for (let n = 0; n < 60; n++) {
        const an = h2(n, i, 61) * 6.283, d = big + r + 0.3 + h2(n, i, 62) * 2.6, x = b.x + Math.cos(an) * d, y = b.y + Math.sin(an) * d;
        if (!room(x, y, r)) continue;
        const s = (x + y - b.x - b.y) * 0.4 + hides(x, y, what === 'chapel' || what === 'tower' ? 3.4 : 2) * 1.5 + ab(ab(an - 3.9) - 0.6) + d * 0.2;
        if (s < bs) (bs = s, best = [x, y, an]);
      }
      if (!best || bs > 6) continue;
      const [x, y, an] = best, s = i * 13 + 5, ax = ab(Math.cos(an)) < ab(Math.sin(an));
      if (what === 'chapel' || what === 'tower') chapel(x, y, ax, s, 2.4, true);
      else if (what === 'roof') chapel(x, y, ax, s, 2.2, false);
      else if (what === 'hut') hut(x, y, s);
      else if (what === 'arch') arch(x, y, s, h2(s, 1) > 0.5);
      else if (what === 'cart') cart(x, y, s);
      else if (what === 'boats') { const t = an + 1.571; boat(x, y, t + 0.2, s, true); taken.push([x, y, 1.2]); for (const e of [-1, 1]) for (let k = 1; k <= 2; k++) { const X = x + Math.cos(t) * 3.1 * e * k * 0.88 + Math.cos(an) * k * 0.7, Y = y + Math.sin(t) * 3.1 * e * k * 0.88 + Math.sin(an) * k * 0.7; if (room(X, Y, 1.2)) { boat(X, Y, t + 0.3 * h2(k, s), s + k, true); taken.push([X, Y, 1.2]); } } } else if (what === 'sleeper') { for (const p of sleeper(x, y, an + 1.571, 2.2, 1.25, 1)) A.add(p); arms.push([x, y]); }
      taken.push([x, y, what === 'sleeper' ? 2.4 : r]);
      kind += tr + 1;
      break;
    }
    void late;
  });
  // DEAD TREES: thick at first, then fewer, then none, for the last of the way is water
  const last = order.length - 1;
  for (let n = 0; n < A.W * A.H * 0.5; n++) {
    const x = h2(n, 71) * A.W, y = h2(n, 72) * A.H, d = toLand(x, y);
    if (d > 6.5 || d < 0.75) continue;
    const k = nearest([x, y]), t = k / last;
    if (areas[k].role === 'boss' || h2(n, 73) < t * 1.15 - 0.05 || !room(x, y, 0.55)) continue;
    const front = hides(x, y, 3), big = front > 1 ? 0.75 : 0.9 + 0.25 * h2(n, 74);
    if (front > 1 && h2(n, 75) > 0.1) continue;
    tree(x, y, n, big); taken.push([x, y, 2.5 + h2(n, 76) * 2.4]);
  }
  const padded: number[][] = [];
  // REEDS where the bank is shallow, PADS on the still water, SEDGE at the rims: in beds, with bare bank between
  for (let n = 0; n < A.W * A.H * 1.6; n++) {
    const x = h2(n, 81) * A.W, y = h2(n, 82) * A.H, d = toLand(x, y);
    if (d > 6 || d < -1.4 || toDeck(x, y) < 0.55 || (gateAt && hy(gateAt[0] - 11.2 * R2 - x, gateAt[1] + 2.8 * R2 - y) < 4.6)) continue;
    const bed = noise(x * 0.24, y * 0.24, 83), h = land(x, y), key = `${Math.floor(x / 0.8)},${Math.floor(y / 0.8)}`;
    if (spots.has(key) || taken.some(([a, b, c]) => c < 1.3 && hy(a - x, b - y) < c)) continue;
    if (h < -0.3 && h > -1.0 && bed > 0.6 && d < 2.6) { spots.add(key); if (h2(n, 84) < (hides(x, y, 1.2) > 1 ? 0.12 : 0.6)) reeds(x, y, n, hides(x, y, 1.2) > 1 ? 0.45 : 0.68 + 0.3 * h2(n, 85)); } else if (h < -1.0 && d > 1.4 && bed < 0.36 && h2(n, 86) > 0.55) { spots.add(key); if (bed < 0.3 && room(x, y, 1.3) && !padded.some(([a, b]) => hy(a - x, b - y) < 3.4)) { pads(x, y, n); padded.push([x, y]); } } else if (d > -0.75 && d < 0.1 && h > -0.1 && bed > 0.42 && h2(n, 87) > 0.72 && !L.props.some((p) => hy(p.x - x, p.y - y) < 1) && (!way || hy(way.x - x, way.y - y) > 2)) { spots.add(key); tussock(x, y, n); }
  }
  for (const p of L.props) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [chest(p.x, p.y, false), chest(p.x, p.y, true)] : [vessel(p.x, p.y, p.kind === 'barrel', false), vessel(p.x, p.y, p.kind === 'barrel', true)] });
  A.seal();
  // (for the crowds: where the mud lies just out of the water, or weed stands in the shallows, along each island's edge)
  const beds: number[][] = [];
  for (let n = 0; n < 60000 && beds.length < 260; n++) {
    const x = h2(n, 91) * A.W, y = h2(n, 92) * A.H, d = toLand(x, y);
    if (d < 0.5 || d > 1.7 || toDeck(x, y) < 0.8 || !beds.every(([a, b]) => hy(a - x, b - y) > 2.2)) continue;
    const h = land(x, y);
    if (h > WET - 0.12) beds.push([Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
  }
  Object.assign(more, { marks: way ? [[way.x, way.y]] : [], glows, arms, beds, gate: gateAt, islands: areas.map((a) => [Math.round(a.blob.x * 100) / 100, Math.round(a.blob.y * 100) / 100, a.role]) });
  return { movers, more };
}
void taper;
