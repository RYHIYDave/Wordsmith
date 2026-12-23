// THE SLOT CANYON, the desert's second floor: its rock, its floor, its round hall. Numbers in, numbers out: nothing here touches a page
// or a file (tools/godot_canyon.ts bakes it; godot/scripts/canyon.gd lights it).
//
// Every picture dot is a line of sight, as the dunes' are (art/dunes.ts). What it meets is NOT painted as a colour but as four numbers:
// which rock, how light, how high, and how near a runnel's bed. The game turns them into colours as it draws: so the sun's shafts light
// the true wall they fall on, and the same rock goes from orange to wine when the rain comes, with one picture held.
//   - THE ROCK: solid but for the way the water cut (`way`), its sides hollowed into folds (`foldAt`) that lean the way the water ran.
//     The bands are laid through the rock itself (`strata`), so each runs on round every bend.
//   - THE WAY IS NEVER HIDDEN: rock between the eye and the floor is cut down (`capAt`): KERB high beside the way, rising behind it only
//     as fast as the line of sight allows. tests/canyon_slot.test.ts holds it to that.
//   - SEVERAL LAYINGS of it (`PLANS`; which one: WS_CANYON=0, 1, 2 as the dunes' WS_DUNES): each its own way and its own great places, and all
//     of them the same hall at the same spot, dot for dot. What only some have: FALLS (the bed drops FALL tiles over a worn lip: the ground's
//     height is true, `base`), POOLS of old green water below them, ARCHES overhead (each a picture of its own, `archDot`: it goes over
//     whoever walks under it), fallen BLOCKS.
//   - Measures: art/dunes.ts's (a tile 64 x 32 picture pixels; heights in tiles, ZPX picture pixels to a tile).

import { ZPX } from './dunes';
export { ZPX };
/** Going up a tile's height along a line of sight, how far x and y each go. */
export const SIGHT = ZPX / 32;
type V3 = readonly [number, number, number];

export const LAND = { w: 158, h: 128 } as const;
/** How high the rock stands behind the way, and before it. */
export const TOP = 9.6;
export const KERB = 0.42;

const smooth = (t: number): number => t * t * (3 - 2 * t);
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const step = (a: number, b: number, v: number): number => smooth(clamp((v - a) / (b - a)));
function h3(x: number, y: number, z: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function level(i: number, j: number, c: number, u: number, v: number): number {
  const a = h3(i, j, c), b = h3(i + 1, j, c), d = h3(i, j + 1, c), e = h3(i + 1, j + 1, c);
  return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
}
function n3(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
  const a = level(i, j, k, u, v);
  return a + (level(i, j, k + 1, u, v) - a) * w;
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE WAY

const R2 = Math.SQRT2;
const OX = 28, OY = 74;
/** From (right, down) as the screen has them, tiles, to the world. */
export const from = (u: number, v: number): [number, number] => [OX + (u + v) / R2, OY + (v - u) / R2];
/** Which laying this is. */
export const LAYING = Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.WS_CANYON ?? 0);
type Trunk = readonly [number, number, number, number, number, number, number];
/** All in tiles as the screen has them, right and down; THE ROUTE and its side ways also how half as wide it is there. */
interface Plan {
  main: readonly V3[];
  /** a second way round, and the side slots (a chest at the end of each) */
  more: readonly (readonly V3[])[];
  /** round places: right, down, how wide */
  rooms: readonly V3[];
  /** pillars of rock the water went round */
  pillars: readonly V3[];
  /** where the bed falls: the point of the route that is the lip (the way must run straight down the screen there) */
  falls: readonly (readonly [number, number])[];
  pools: readonly V3[];
  /** right, down (its middle), half as wide as its foot is apart */
  arches: readonly V3[];
  /** right, down, half its length, half its breadth, how high, how turned, how tilted */
  blocks: readonly (readonly [number, number, number, number, number, number, number])[];
  /** THE ENDS: where a wall runs out to the side of the screen it comes down in a shoulder, cut open, never in a cliff: right, down, which
   * side, how fast it rises again up the screen; and how far down the screen it goes, where not all the way */
  ends: readonly (readonly [number, number, number, number, number?])[];
  trunks: readonly Trunk[];
  /** where driftwood lies thick along both sides: from and to, right */
  bed: readonly [number, number, number] | null;
  spots: { start: readonly [number, number]; narrow: readonly [number, number]; bottle: readonly [number, number] };
}
/** The last of the way, the same in every laying: the last narrows and the hall's door. */
const DOOR: readonly V3[] = [[60, 60, 5.6], [65, 60.5, 3], [70, 58, 2.7], [75, 56, 2.7], [80, 58, 2.9], [84.6, 59.4, 3.4]];
export const HALL = { u: 92.5, v: 59.5, r: 8.2 } as const;
/** How far the bed drops at each of the falls. */
export const FALL = 2.4;
const HALL_END = [HALL.u + HALL.r, HALL.v, 1, 1.6] as const;
const PLANS: readonly Plan[] = [
  {
    // THREE ROWS, one under the other, far enough apart that each has its far wall; no lane under 4 tiles to walk
    main: [
      // in from the dunes through a crack too thin to go back by; the narrows
      [-27, 3, 1.1], [-19, 2, 1.2], [-14, 1, 3.4], [-8, 0, 4.8], [-1, -0.5, 3.2], [5, 0.5, 2.6], [11, 3, 2.7], [16, 1, 2.6], [20, -3, 2.7], [25, -4.5, 2.8], [30, -1, 2.7], [34, 0.5, 3.2],
      // THE BOTTLE, a pillar left standing in it: the first ring
      [40, 0, 6.8], [46, 0, 8.7], [52, 0, 6.3], [56, -1.5, 2.8], [61, -5, 2.7], [67, -5, 2.8], [72, -1, 2.8], [75, 6, 3], [75.5, 13, 3], [73, 20, 2.9], [67, 26, 2.8], [60, 28, 3.1],
      // THE DRY BED, and what lies in it
      [53, 27, 4], [46, 29, 4.5], [39, 31, 4.6], [32, 29, 4.2], [27, 27.5, 2.9],
      // THE KIDNEY, its own pillar
      [21, 28, 6], [15, 30, 7.8], [9, 29, 4.7], [3, 30, 2.9], [-3, 34, 2.9], [-6, 41, 3], [-5, 49, 3], [0, 56, 2.9], [6, 59, 3.2],
      // THE TWO WAYS round the great fin (this the upper): the second ring
      [10, 58, 3], [15, 53.5, 2.8], [21, 51.5, 2.7], [27, 52, 2.7], [33, 54, 2.8], [38, 58.5, 3], [42, 59.5, 3.3],
      // THE LONG ROOM
      [48, 58, 5.5], [54, 58, 7], ...DOOR,
    ],
    more: [
      [[8, 59.5, 3], [10.5, 61.5, 2.9], [14, 65, 2.8], [20, 67, 2.8], [27, 67, 2.7], [33, 64.5, 2.8], [38, 60.5, 3]],
      [[20.5, -3, 2.6], [20.5, -7, 2.5], [23, -10.5, 2.6], [26, -13, 3.2]],
      [[39.5, 31, 2.8], [40.5, 36, 2.6], [42, 39.5, 2.7], [45, 41, 3.2]],
    ],
    rooms: [], falls: [], pools: [], arches: [], blocks: [],
    pillars: [[46.3, -0.7, 2.1], [15.5, 29.6, 1.7]],
    ends: [[78.4, 12, 1, 1.6], [-9, 43, -1, 1.6], HALL_END, [29.2, -13, 1, 3.4]],
    trunks: [
      // over the narrow way, wedged from wall to wall far over his head
      [-1.8, -1.2, 4.5, 6.2, -3.4, 5.9, 0.33], [1.6, -2.2, 5.2, 3.6, -2.3, 6.6, 0.12], [0.8, -1.9, 5.0, -0.2, -0.9, 4.0, 0.1], [3.8, -2.7, 5.5, 4.8, -1.6, 4.7, 0.11],
      [40.0, -5.2, 0.3, 45.0, -7.9, 2.4, 0.34], [41.6, -6.8, 0.3, 43.8, -6.4, 0.45, 0.2],
      [61.5, 24.9, 4.8, 70.5, 21.8, 6.4, 0.34], [17.5, 49.6, 2.6, 24.5, 48.4, 3.5, 0.28],
    ],
    bed: [29.5, 55.5, 20],
    spots: { start: [-9, 0.6], narrow: [8, 1.8], bottle: [41, 1.6] },
  },
  {
    // THE DRY FALLS: in from the right, high up; the bed comes down in three steps, a round basin under each with old green water in it
    main: [
      [62, -33, 1.1], [55, -32.5, 1.2], [50, -33, 3.4], [44, -34, 4.8], [37, -33.5, 3.2], [31, -32, 2.8], [25, -32.5, 3.5], [19, -34, 4.4], [13, -34, 5], [7, -32, 3.2], [1, -29, 2.9], [-2, -24, 2.9], [-2.5, -20, 2.7],
      // the first
      [-2.5, -17, 2.6], [-2.4, -14, 3], [0.5, -9.5, 3], [5, -6, 3.2], [11, -5, 3.5], [17, -6.5, 3.2], [23, -5, 2.9],
      // THE FORK'S ROOM, a pillar left standing in it
      [29, -3.5, 6], [35, -3.5, 7.9], [41, -4.5, 5.2], [46, -5.5, 2.9], [52, -5, 2.8], [57.5, -1, 2.9], [60, 4, 2.9], [60.5, 8, 2.7],
      // the second
      [60.5, 11, 2.6], [60.4, 14, 3], [57.5, 19, 3], [52, 23, 3], [46, 24, 3.5], [40, 22.5, 2.7], [34, 23.5, 3], [28, 25.5, 4.7], [21, 25.5, 4.8], [15, 24, 2.9], [9, 25, 2.8], [4, 29, 2.9], [2, 34, 2.8],
      // the third
      [2, 37.5, 2.6], [2.1, 40.5, 3], [5, 46, 3], [10, 51, 3.4], [16, 54, 2.8], [22, 55.5, 2.9],
      // THE TWO WAYS round a fin (this the upper)
      [26, 54, 3.2], [31, 51.5, 3.4], [37, 52, 3.4], [42, 55.5, 3.2], [47, 58.5, 3.6], [53, 59, 5.6], ...DOOR,
    ],
    more: [
      [[23.5, 56.5, 3], [27, 61, 2.8], [32, 64.5, 2.8], [38, 64, 2.8], [43, 60.5, 3]],
      [[33, -32, 2.7], [33.5, -27, 2.6], [36, -23.5, 2.7], [39.5, -21.5, 3.2]],
      [[25.5, 24, 2.7], [25.5, 18.5, 2.6], [23, 14.5, 2.6], [19.5, 12, 3.2]],
    ],
    rooms: [[-2.6, -8.6, 7.4], [60.6, 19.4, 7.6], [2, 46, 7.6]],
    falls: [[-2.5, -17], [60.5, 11], [2, 37.5]],
    pools: [[-4.4, -8, 2.7], [62.6, 20.2, 2.8], [0, 46.6, 2.8]],
    arches: [], blocks: [],
    pillars: [[35.2, -4.2, 1.9]],
    ends: [[-9.6, -9, -1, 1.6], [68, 19, 1, 1.6], [-5.4, 46, -1, 1.6], HALL_END, [16.4, 12, -1, 3.4],
      // (and the outer walls of the bends over the falls)
      [-6.4, -27, -1, 1.6, -19.5], [64.4, 1, 1, 1.6, 8.5], [-1.8, 30, -1, 1.6, 35]],
    trunks: [
      [27, -35.2, 4.4, 35.5, -36.4, 5.8, 0.33], [30, -35.6, 4.9, 31.8, -35.2, 6.2, 0.12], [40, -38.4, 0.3, 45, -39.4, 2.6, 0.32],
      [28, -9.8, 0.3, 33, -11.6, 2.5, 0.34], [12, -9, 4.4, 20, -10.2, 5.6, 0.3], [40, 19.4, 4.4, 47.5, 20.6, 5.7, 0.32], [28, 48.8, 2.8, 35, 47.6, 3.7, 0.28],
    ],
    bed: [9.8, 22, 30],
    spots: { start: [45, -33], narrow: [27, -31.6], bottle: [30, -1.6] },
  },
  {
    // THE ARCHES: the walls meet overhead three times, and past each lies a yard with the sky open over it
    main: [
      [-16, -9, 1.1], [-9, -10, 1.2], [-4, -11, 3.4], [2, -12, 4.8], [8, -12.5, 3.2], [14, -12, 2.8], [20, -14, 2.8], [26, -15.5, 3],
      // a pillar left standing: the first ring
      [32, -16.5, 6], [38, -17, 7.9], [44, -16, 5.6], [49, -14.5, 2.9], [55, -14, 2.8], [60, -11.5, 2.9], [64, -7, 2.9], [65.5, -2.5, 2.9],
      // under the first arch, and its yard
      [66, 1.5, 3], [66, 5, 3.2], [65, 11, 3.4], [59, 14.5, 3.2], [53, 15, 2.8], [47, 14.5, 2.8], [42, 13.5, 2.9],
      // THE TWO WAYS (this the upper): the second ring
      [37, 10, 2.8], [31, 7.5, 2.7], [25, 7.5, 2.7], [19, 10, 2.8], [14, 14, 3], [8, 15, 2.8], [2, 16, 2.8], [-3, 18.5, 2.9], [-5.5, 23, 2.9],
      // the second
      [-6, 27.5, 3], [-6, 31, 3.2], [-4, 37, 3.4], [2, 40.5, 3.2], [8, 41, 2.8], [14, 40, 2.8], [20, 37.5, 2.8], [26, 37, 4.4], [32, 36, 4.4], [37, 36, 2.9], [41.5, 39, 2.9], [43, 43, 2.9],
      // the third, and the yard of fallen blocks; and on
      [43.2, 47, 3], [43.4, 50.5, 3.2], [46, 56.5, 3.4], [52, 60, 4], ...DOOR,
    ],
    more: [
      [[40, 13, 3], [36, 17.5, 2.8], [30, 20.5, 2.8], [24, 20.5, 2.7], [18.5, 17.5, 2.8], [15, 14.5, 3]],
      [[12, -12, 2.7], [12, -16.5, 2.6], [14.5, -20, 2.6], [18, -22.5, 3.2]],
      [[25, 38, 2.8], [25, 43.5, 2.6], [22.5, 47, 2.7], [19, 49, 3.2]],
    ],
    rooms: [[66, 11, 7.6], [-5.6, 37, 7.6], [43.4, 57.5, 8.8]],
    falls: [], pools: [],
    arches: [[66, 1, 4], [-6, 27, 4], [43.2, 46.5, 4]],
    blocks: [
      [38.1, 55.2, 2.3, 1.5, 1.75, 0.45, 0.2], [49.5, 53.9, 1.7, 1.35, 1.35, -0.6, -0.16], [40.2, 61.4, 1.5, 1.4, 1.2, -0.3, 0.14], [45.2, 63.1, 2.1, 1.2, 1.15, 0.2, -0.13],
      // (what broke off them)
      [35.8, 53.4, 0.5, 0.42, 0.5, 1, 0.1], [36.4, 58.2, 0.62, 0.5, 0.55, 0.3, -0.2], [47.2, 52.4, 0.5, 0.45, 0.45, 2, 0.1], [42.2, 63.4, 0.45, 0.4, 0.42, 0.8, 0], [38.3, 63.1, 0.42, 0.36, 0.36, 1.6, 0.2],
    ],
    pillars: [[38.2, -17.6, 2]],
    ends: [[73.6, 10, 1, 1.6], [-13.2, 36, -1, 1.6], [34.4, 57, -1, 1.6], HALL_END, [21.2, -22.5, 1, 3.4]],
    trunks: [
      [6, -15.6, 4.4, 13, -16.6, 5.6, 0.32], [31, -22.6, 0.3, 36, -24.6, 2.4, 0.34], [32.6, -23.6, 0.3, 34.6, -23, 0.45, 0.2],
      [24, 4.6, 2.8, 32, 3.6, 3.7, 0.3], [6, 11.6, 4.6, 13, 10.6, 5.6, 0.3], [24, 32, 0.3, 28.5, 30.4, 2.3, 0.3],
    ],
    bed: [28.5, 39, 32],
    spots: { start: [1, -11.4], narrow: [15, -11], bottle: [32, -14.6] },
  },
];
const PLAN = PLANS[LAYING] ?? PLANS[0];
const MAIN = PLAN.main;
const PILLARS = PLAN.pillars;
export const POOLS = PLAN.pools;
export const ARCHES = PLAN.arches;
export const BLOCKS = PLAN.blocks;
/** Each of the falls: its lip (right, down). Above the first the bed lies FALLS.length times FALL high; at the hall it is 0. */
export const FALLS = PLAN.falls;
export const SPOTS = { start: from(...PLAN.spots.start), narrow: from(...PLAN.spots.narrow), bottle: from(...PLAN.spots.bottle), hall: from(HALL.u, HALL.v) } as const;

const LANE = 3.2;
type Round = [number, number, number, number];
/** A way as many rounds: x, y, how wide, how far along (from `s0`). */
function rounds(K: readonly V3[], s0: number): Round[] {
  const out: Round[] = [];
  let s = s0;
  let was: [number, number] | null = null;
  for (let i = 0; i < K.length - 1; i++) {
    const p = [K[Math.max(0, i - 1)], K[i], K[i + 1], K[Math.min(K.length - 1, i + 2)]];
    for (let n = 0; n < 8 + (i === K.length - 2 ? 1 : 0); n++) {
      const t = n / 8;
      const c = (k: number): number => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t);
      const [x, y] = from(c(0), c(1));
      if (was) s += Math.hypot(x - was[0], y - was[1]);
      was = [x, y];
      // (no lane narrower than this: 4 tiles of it to walk, past what the wall's foot and the kerb take)
      const wide = c(2);
      out.push([x, y, wide > 2.3 ? Math.max(LANE, wide) : wide, s]);
    }
  }
  return out;
}
/** (the number along is counted so that it ends the same in every laying: the folds by the hall's door are the same there) */
const long = (R: Round[]): number => R[R.length - 1][3];
const START = LAYING ? long(rounds(PLANS[0].main, 0)) - long(rounds(MAIN, 0)) : 0;
const WAYS: Round[][] = [rounds(MAIN, START), ...PLAN.more.map((K, i) => rounds(K, [420, 520, 580][i]))];
/** The number along of each lip. */
const LIPS = FALLS.map(([u, v]) => {
  const [x, y] = from(u, v);
  return WAYS[0].reduce((a, q) => (Math.hypot(q[0] - x, q[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? q : a))[3];
});
/** The middle of the way through, from where he comes in to the hall. */
export const MIDDLE: readonly (readonly [number, number])[] = [
  ...WAYS[0].filter((q) => q[2] > 2.55 && q[3] > START + 10).map(([x, y]) => {
    // (round a pillar, on its near side)
    for (const [u, v, rad] of PILLARS) {
      const [a, b] = from(u, v), l = Math.hypot(x - a, y - b);
      if (l < rad + 2.6) {
        const du = (x - a - (y - b)) / R2, dv = Math.sqrt(Math.max(0, (rad + 2.6) ** 2 - du * du));
        return from(u + du, v + dv);
      }
    }
    return [x, y] as const;
  }), from(HALL.u, HALL.v)];
const HC = from(HALL.u, HALL.v);
/** THE CLEFT the floods leave by, out of the hall's right side, the same in every laying: nobody walks there (clearAt). */
export const CLEFT: readonly V3[] = ([[5.5, 0.7, 2.6], [7.8, 1.0, 2.0], [10.2, 1.2, 1.5], [13.4, 0.5, 1.45], [17, 1.1, 1.5], [21, 0.2, 1.6], [25, 0.6, 1.6]] as const).map(([u, v, w]) => [HALL.u + u, HALL.v + v, w] as const);
const OUT: Round[] = CLEFT.map(([u, v, w], i) => [...from(u, v), w, 700 + 3.4 * i]);

const GR = 8;
const GW = LAND.w * GR + 1;
const GH = LAND.h * GR + 1;
let DG: Float32Array, SG: Float32Array, CG: Float32Array;
/** how far to the side of the way's middle; how whole the folds are (0 where two stretches of wall meet) */
let LG: Float32Array, FG: Float32Array;
/** how many falls are still below the way nearest to here */
let BG: Float32Array;
let made = false;
function grids(): void {
  if (made) return;
  made = true;
  DG = new Float32Array(GW * GH);
  SG = new Float32Array(GW * GH);
  CG = new Float32Array(GW * GH);
  LG = new Float32Array(GW * GH);
  FG = new Float32Array(GW * GH).fill(1);
  BG = new Float32Array(GW * GH);
  const FAR = 9;
  DG.fill(FAR);
  const NG = new Float32Array(GW * GH).fill(1e9);
  // (a side slot lies as high as the way does where it leaves it)
  const below = (s: number): number => LIPS.reduce((k, l) => k + (s < l - 0.01 ? 1 : 0), 0);
  const highs = WAYS.map((W, n) => (n === 0 ? -1 : below(WAYS[0].reduce((a, q) => (Math.hypot(q[0] - W[0][0], q[1] - W[0][1]) < Math.hypot(a[0] - W[0][0], a[1] - W[0][1]) ? q : a))[3])));
  WAYS.forEach((W, wn) => {
    for (let n = 1; n < W.length; n++) {
      const [a, b, w, s] = W[n - 1], [a1, b1, w1, s1] = W[n];
      const high = wn === 0 ? below(s) : highs[wn];
      const ex = a1 - a, ey = b1 - b, l2 = ex * ex + ey * ey, R = Math.max(w, w1) + FAR;
      for (let j = Math.max(0, Math.floor((Math.min(b, b1) - R) * GR)); j < Math.min(GH, (Math.max(b, b1) + R) * GR); j++)
        for (let i = Math.max(0, Math.floor((Math.min(a, a1) - R) * GR)); i < Math.min(GW, (Math.max(a, a1) + R) * GR); i++) {
          const x = i / GR - a, y = j / GR - b, o = j * GW + i;
          const t = clamp((x * ex + y * ey) / l2);
          const m = Math.hypot(x - ex * t, y - ey * t);
          const d = m - w - (w1 - w) * t;
          if (d < DG[o]) (DG[o] = d), (SG[o] = s + (s1 - s) * t), (LG[o] = x * ey - y * ex > 0 ? m : -m);
          if (m < NG[o]) (NG[o] = m), (BG[o] = high);
        }
    }
  });
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      const x = i / GR, y = j / GR, o = j * GW + i;
      // (the wide places are no two of one shape)
      const wideAt = Math.abs(LG[o]) - DG[o];
      DG[o] += 1.5 * clamp((wideAt - 3.6) / 3) * (n3(x / 3.3, y / 3.3, 70) - 0.42);
      for (let n = 1; n < OUT.length; n++) {
        const [a, b, w, s] = OUT[n - 1], [a1, b1, w1, s1] = OUT[n];
        const ex = a1 - a, ey = b1 - b;
        const t = clamp(((x - a) * ex + (y - b) * ey) / (ex * ex + ey * ey));
        const d = Math.hypot(x - a - ex * t, y - b - ey * t) - w - (w1 - w) * t;
        if (d < DG[o]) (DG[o] = d), (SG[o] = s + (s1 - s) * t), (BG[o] = 0);
      }
      const hd = Math.hypot(x - HC[0], y - HC[1]) - HALL.r;
      // (rounded where the way opens into the hall)
      if (hd < FAR + 1) {
        const k = clamp(0.5 + (0.5 * (hd - DG[o])) / 1.6);
        if (hd < DG[o]) SG[o] = 1000 + hallTurn(x, y) * HALL.r;
        DG[o] = hd * (1 - k) + DG[o] * k - 1.6 * k * (1 - k);
      }
      for (const [u, v, rad] of PLAN.rooms) {
        const [a, b] = from(u, v);
        const an = Math.atan2(y - b, x - a);
        const rd = Math.hypot(x - a, y - b) - rad * (1 + 0.05 * Math.sin(an * 3 + u) + 0.03 * Math.sin(an * 5 + v));
        if (rd > FAR) continue;
        const k = clamp(0.5 + (0.5 * (rd - DG[o])) / 1.6);
        DG[o] = rd * (1 - k) + DG[o] * k - 1.6 * k * (1 - k);
      }
      PILLARS.forEach(([u, v, rad], n) => {
        const [a, b] = from(u, v);
        const an = Math.atan2(y - b, x - a);
        const d = rad * (1 + 0.13 * Math.sin(an * 2 + n) + 0.08 * Math.sin(an * 3 + 2 * n)) - Math.hypot(x - a, y - b);
        if (d > DG[o]) (DG[o] = d), (SG[o] = 3000 + 200 * n + an * rad);
      });
    }
  // (the number along, evened out: it goes by small jumps where the way widens)
  for (let n = 0; n < 4; n++) {
    const was = SG.slice();
    for (let j = 3; j < GH - 3; j++)
      for (let i = 3; i < GW - 3; i++) {
        const o = j * GW + i;
        if (DG[o] < -1.6 || DG[o] > 3.4) continue;
        let q = 0, m = 0;
        for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) {
          const v = was[o + b * GW + a];
          if (Math.abs(v - was[o]) < 3.2) (q += v), m++;
        }
        SG[o] = q / m;
      }
  }
  // (where two stretches of wall meet, and how far their number along jumps, the folds are drawn out flat: no torn edge between them)
  const near = Math.ceil(1.5 * GR);
  for (let j = 1; j < GH; j++)
    for (let i = 1; i < GW; i++) {
      const o = j * GW + i;
      if (DG[o] < -1.5 || DG[o] > 3 || (Math.abs(SG[o] - SG[o - 1]) < 0.8 && Math.abs(SG[o] - SG[o - GW]) < 0.8)) continue;
      for (let b = -near; b <= near; b++) for (let a = -near; a <= near; a++) {
        if (i + a < 0 || i + a >= GW || j + b < 0 || j + b >= GH) continue;
        const k = o + b * GW + a, v = clamp((Math.hypot(a, b) / GR - 0.2) / 1.2);
        if (v < FG[k]) FG[k] = v;
      }
    }
  const ends = new Uint8Array(GW * GH);
  // (the steps of the bed, away from it: run into each other, no comb of small cliffs where one step's rock meets the next one's)
  let soften = BG;
  if (LIPS.length) for (const [st, len, rows] of [[1, GW, GH], [GW, GH, GW], [1, GW, GH], [GW, GH, GW]]) {
    const out = new Float32Array(GW * GH), R = 14;
    for (let q = 0; q < rows; q++) {
      const o = st === 1 ? q * GW : q;
      let sum = 0;
      for (let k = -R; k < len; k++) {
        sum += soften[o + Math.min(len - 1, k + R) * st];
        if (k - R - 1 >= 0) sum -= soften[o + (k - R - 1) * st];
        if (k >= 0) out[o + k * st] = sum / Math.min(2 * R + 1, k + R + 1);
      }
    }
    soften = out;
  }
  // how high the rock may stand: how far up the screen from here (along x and y alike) the nearest floor is
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      let t = 99;
      // (how high the bed lies: here, or there where that floor is)
      const own = (DG[j * GW + i] > 1.2 ? soften[j * GW + i] : BG[j * GW + i]) * FALL;
      // (the far wall's own foot, where it bulges out over the floor's edge: it hides none of it, and is not cut: cut, it was toothed)
      let n0 = 0;
      if (DG[j * GW + i] < 0.15 && DG[j * GW + i] > -0.9)
        for (let n = 1; n < 1.3 * GR && i >= n && j >= n; n++) {
          const o = (j - n) * GW + i - n;
          if (DG[o] < DG[o + GW + 1] - 0.004) break;
          if (DG[o] >= 0.15) {
            n0 = n;
            break;
          }
        }
      let high = own;
      for (let n = n0; n < 16 * GR; n++) {
        const a = i - n, b = j - n;
        if (a < 0 || b < 0) break;
        if (DG[b * GW + a] < 0.15) {
          t = n / GR;
          high = BG[b * GW + a] * FALL;
          break;
        }
      }
      if (t > 15.5) high = own;
      let cap = t > 15.5 ? TOP : Math.max(KERB, Math.min(TOP, KERB + (t - 3) * 0.6));
      if (t > 15.5) {
        // (no floor up the screen from here nor down it: rock at the side of everything)
        let td = 99;
        for (let n = 1; n < 14 * GR; n++) {
          const a = i + n, b = j + n;
          if (a >= GW || b >= GH) break;
          if (DG[b * GW + a] < 0) {
            td = n / GR;
            break;
          }
        }
        if (td > 50) ends[j * GW + i] = 1;
        }
      const u = (i / GR - OX - (j / GR - OY)) / R2, v = (i / GR - OX + j / GR - OY) / R2;
      for (const [eu, ev, side, rise, to] of PLAN.ends) {
        if (to !== undefined && v > to) continue;
        const out = (u - eu) * side;
        if (out > -3 && out < 15 && Math.abs(v - ev) < 14) cap = Math.min(cap, KERB + rise * Math.max(0, ev - v) + 0.5 * Math.max(0, out));
      }
      // (THE CLEFT: over the hall's right side the shoulder is lowest before it, and over its far side the rock stands up again, so that it is
      // seen to be one)
      const end = HALL.u + HALL.r, dv = v - HALL.v;
      if (u > end - 3 && Math.abs(dv) < 14) {
        const lip = 2.2 * step(end - 0.5, end + 2, u) * step(0.4, -0.6, dv);
        cap = Math.min(t > 15.5 ? TOP : Math.max(KERB, Math.min(TOP, KERB + (t - 3) * 0.6)), KERB + 1.6 * Math.max(0, -dv) + 0.5 * Math.max(0, u - end) * step(1.2, -0.2, dv) + lip);
      }
      CG[j * GW + i] = cap + high;
    }
  const ease = (o: number, from1: number, rise: number): void => {
    if (ends[o] && CG[from1] + rise / GR < CG[o]) CG[o] = CG[from1] + rise / GR;
  };
  for (let n = 0; n < 2; n++) {
    for (let j = 1; j < GH; j++) for (let i = GW - 2; i >= 0; i--) ease(j * GW + i, (j - 1) * GW + i + 1, 0.55);
    for (let j = GH - 2; j >= 0; j--) for (let i = 1; i < GW; i++) ease(j * GW + i, (j + 1) * GW + i - 1, 0.55);
    for (let j = GH - 2; j >= 0; j--) for (let i = GW - 2; i >= 0; i--) ease(j * GW + i, (j + 1) * GW + i + 1, 1.5);
  }
}
/** How far past the lip of the fall by (x, y) it lies, down the screen, tiles (99: no fall by it), and which fall. */
export function lipAt(x: number, y: number): [number, number] {
  for (let k = 0; k < FALLS.length; k++) {
    const u = (x - OX - (y - OY)) / R2 - FALLS[k][0], v = (x - OX + y - OY) / R2 - FALLS[k][1];
    if (Math.abs(u) < 9 && Math.abs(v) < 4) return [v + 0.42 * (n3(u * 0.7, k, 61) - 0.5) + 0.05 * u * u * 0.35, k];
  }
  return [99, 0];
}
/** HOW HIGH THE BED LIES at (x, y), tiles: level, but for the falls: a lip worn round, a steep face, a scoop at its foot. */
export function base(x: number, y: number): number {
  if (!FALLS.length) return 0;
  const [p, k] = lipAt(x, y);
  const n = FALLS.length - k;
  if (p < 90) return FALL * (p <= 0 ? n : p < 0.4 ? n - 0.16 * (p / 0.4) ** 2 : p < 0.85 ? n - 0.16 - (0.76 * (p - 0.4)) / 0.45 : p < 1.3 ? n - 1 + 0.08 * (1 - (p - 0.85) / 0.45) ** 2 : n - 1);
  grids();
  return FALL * BG[clamp(Math.round(y * GR), 0, GH - 1) * GW + clamp(Math.round(x * GR), 0, GW - 1)];
}
/** How far round the hall's wall, from the middle of its far side: less than 0 to the left, on the screen. */
function hallTurn(x: number, y: number): number {
  const u = (x - HC[0] - (y - HC[1])) / R2, v = (x - HC[0] + y - HC[1]) / R2;
  return Math.atan2(u, -v);
}
function read(g: Float32Array, x: number, y: number): number {
  const fx = clamp(x * GR, 0, GW - 1.001), fy = clamp(y * GR, 0, GH - 1.001);
  const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, o = j * GW + i;
  return (g[o] * (1 - u) + g[o + 1] * u) * (1 - v) + (g[o + GW] * (1 - u) + g[o + GW + 1] * u) * v;
}
/** How far (x, y) is from the way's edge, tiles: less than 0 on the way. */
export function way(x: number, y: number): number {
  grids();
  { const fx = x * GR, fy = y * GR; if (fx > 2 && fy > 2 && fx < GW - 3 && fy < GH - 3) return soft(DG, fx, fy, read(DG, x, y)); }
  return read(DG, x, y);
}
/** A grid read with no corner at its lines (each place from the nine about it); what differs from `by` by a jump counts as `by`. */
function soft(g: Float32Array, fx: number, fy: number, by: number): number {
  const i = Math.round(fx), j = Math.round(fy), u = fx - i, v = fy - j;
  const U = [0.5 * (0.5 - u) ** 2, 0.75 - u * u, 0.5 * (0.5 + u) ** 2], V = [0.5 * (0.5 - v) ** 2, 0.75 - v * v, 0.5 * (0.5 + v) ** 2];
  let q = 0;
  for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) {
    const o = g[(j + b - 1) * GW + i + a - 1];
    q += U[a] * V[b] * (Math.abs(o - by) < 1.5 ? o : by);
  }
  return q;
}
/** How far along the way (x, y) lies (past 500: how far round the hall); between two places far apart along it, the nearer. */
function along(x: number, y: number): number {
  const fx = clamp(x * GR, 0, GW - 1.001), fy = clamp(y * GR, 0, GH - 1.001);
  const i = Math.floor(fx), j = Math.floor(fy), o = j * GW + i;
  const a = SG[o], b = SG[o + 1], c = SG[o + GW], d = SG[o + GW + 1];
  if (Math.max(a, b, c, d) - Math.min(a, b, c, d) > 1.5) return SG[Math.round(fy) * GW + Math.round(fx)];
  if (fx > 2 && fy > 2 && fx < GW - 3 && fy < GH - 3) return soft(SG, fx, fy, a);
  const u = fx - i, v = fy - j;
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}
/** How high the rock may stand at (x, y): smooth where it slopes, a sheer edge where it is one. */
/** How whole the folds are at (x, y); how far to the side of the way's middle it lies. */
export const wholeAt = (x: number, y: number): number => (grids(), smooth(clamp(read(FG, x, y))));
const sideAt = (x: number, y: number): number => read(LG, x, y);
export function capAt(x: number, y: number): number {
  grids();
  const fx = clamp(x * GR, 0, GW - 1.001), fy = clamp(y * GR, 0, GH - 1.001);
  const i = Math.floor(fx), j = Math.floor(fy), o = j * GW + i;
  const a = CG[o], b = CG[o + 1], c = CG[o + GW], d = CG[o + GW + 1];
  if (Math.max(a, b, c, d) - Math.min(a, b, c, d) > 1.2) return CG[Math.round(fy) * GW + Math.round(fx)];
  const u = fx - i, v = fy - j;
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE FOLDS

/** The fold (x, y, z) lies in: its number and how far across it (0..1): 0 and 1 at the knives between two, a half in the hollow. */
export function foldAt(x: number, y: number, z: number): number {
  grids();
  const s = along(x, y);
  const wind = 1.5 * (n3(x / 4.6, y / 4.6, z / 4.2) - 0.5);
  if (s > 2500) return s * 0.33 - 0.24 * z + wind;
  if (s > 900) {
    // (in the hall every fold leans to the middle of the far side as it climbs)
    const a = (s - 1000) / HALL.r;
    return a * HALL.r * 0.36 + 0.21 * z * Math.tanh(a * 2.2) + wind * 0.55 + 40;
  }
  return s * 0.27 - 0.24 * z + wind * 0.9;
}
const across = (f: number): number => f - Math.floor(f);
/** How far the rock is hollowed out at (x, y, z), tiles. */
function hollow(x: number, y: number, z: number): number {
  const whole = wholeAt(x, y);
  const f = foldAt(x, y, z);
  const t = across(f);
  // a wave about to break: one long side, one short, a knife between
  // (its edge a little blunt: one as thin as nothing is stepped over by some lines of sight and not by others, and looks torn)
  const w = Math.sqrt(Math.sin(Math.PI * (t + 0.11 * Math.sin(2 * Math.PI * t))) ** 2 + 0.004);
  const g = across(f * 2.0 + 0.3 * z + 0.7 * n3(x / 2, y / 2, z / 2));
  const deep = 0.75 + 0.85 * h3(Math.floor(f), 3, 7);
  const belly = 0.5 * Math.sin(z * 0.62 + 5 * n3(x / 7, y / 7, 2.5));
  const up = z - base(x, y);
  return ((deep * w + 0.055 * Math.sin(Math.PI * g)) * whole + 0.62 * (1 - whole)) * step(-0.2, 1.6, up) + belly * step(0.3, 2.5, up) + 0.12;
}

/** WHAT THE FLOOD LEFT: whole trunks, [from, to, how thick], jammed where it let them go. */
export const TRUNKS: readonly { a: V3; b: V3; r: number }[] = (() => {
  const t = (u0: number, v0: number, z0: number, u1: number, v1: number, z1: number, r: number): { a: V3; b: V3; r: number } => ({ a: [...from(u0, v0), z0] as unknown as V3, b: [...from(u1, v1), z1] as unknown as V3, r });
  const out = [...PLAN.trunks, [66, 56.8, 4.6, 73.5, 53.6, 5.8, 0.3], [86.5, 54.6, 0.3, 88.5, 51.9, 2.7, 0.33], [97.9, 54.1, 0.3, 99.5, 56.1, 0.4, 0.2]].map(([a, b, c, d, e, f, r]) => {
    const [x, y] = from((a + d) / 2, (b + e) / 2 + 3), q = base(x, y);
    return t(a, b, c + q, d, e, f + q, r);
  });
  if (!PLAN.bed) return out;
  // THE DRY BED: what the last flood let go of, thick along both its sides, the middle of it left to walk
  const D = (n: number, k: number): number => h3(n, k, 91);
  for (let n = 0; n < Math.round(((PLAN.bed[1] - PLAN.bed[0]) / 26) * 60); n++) {
    const [b0, b1, from0] = PLAN.bed, u = b0 + D(n, 1) * (b1 - b0), far = n % 5 < 3;
    const at = Math.max(1, MAIN.findIndex(([q], i) => i > from0 && (q < u) !== (MAIN[i - 1][0] < u))), [u1, v1] = MAIN[at - 1], [u2, v2] = MAIN[at];
    const mid = v1 + ((v2 - v1) * (u - u1)) / (u2 - u1), v = far ? mid - 3.0 - 1.5 * D(n, 2) : mid + 3.1 + 0.9 * D(n, 2);
    const a = (D(n, 3) - 0.5) * 1.5, l = 0.8 + 2.4 * D(n, 4) ** 2, lift = far ? 0.9 * D(n, 5) : 0;
    // (none across the middle)
    if (Math.abs(v - mid) - Math.abs(Math.sin(a) * l * 0.5) < 2.75) continue;
    const q = base(...from(u, v));
    out.push(t(u - Math.cos(a) * l, v - Math.sin(a) * l * 0.5, q + 0.1, u + Math.cos(a) * l, v + Math.sin(a) * l * 0.5, q + 0.14 + lift, 0.06 + 0.17 * D(n, 6) ** 2));
  }
  return out;
})();
const TRUNK_AT = new Map<number, { a: V3; b: V3; r: number }[]>();
function trunksBy(x: number, y: number): { a: V3; b: V3; r: number }[] {
  const k = (Math.floor(x) << 10) | Math.floor(y);
  let l = TRUNK_AT.get(k);
  if (!l) TRUNK_AT.set(k, (l = TRUNKS.filter(({ a, b }) => x > Math.min(a[0], b[0]) - 3 && x < Math.max(a[0], b[0]) + 3 && y > Math.min(a[1], b[1]) - 3 && y < Math.max(a[1], b[1]) + 3)));
  return l;
}
function trunkAt(x: number, y: number, z: number, thick = 0): number {
  let best = 1.6;
  for (const { a, b, r } of trunksBy(x, y)) {
    if (r < thick) continue;
    const d0 = b[0] - a[0], d1 = b[1] - a[1], d2 = b[2] - a[2], l = d0 * d0 + d1 * d1 + d2 * d2;
    const t = clamp(((x - a[0]) * d0 + (y - a[1]) * d1 + (z - a[2]) * d2) / l);
    const bend = 0.22 * Math.sin(t * 5 + a[0]);
    const d = Math.hypot(x - a[0] - d0 * t, y - a[1] - d1 * t, z - a[2] - d2 * t - bend) - r * (1 - 0.45 * t) + 0.05 * n3(x * 5, y * 5, z * 5);
    if (d < best) best = d;
  }
  return best;
}
/** THE FALLEN BLOCKS: corners of the rim, come down and worn; how far (x, y, z) is from the nearest, and which. */
const BLOCK_AT = BLOCKS.map(([u, v, l, w, h, turn, tilt], n) => ({ at: from(u, v), l, w, h, c: Math.cos(turn - Math.PI / 4), s: Math.sin(turn - Math.PI / 4), tilt, n }));
export function blockAt(x: number, y: number, z: number): [number, number, number, number] {
  let best: [number, number, number, number] = [1.6, 0, 0, 0];
  for (const { at, l, w, h, c, s, tilt, n } of BLOCK_AT) {
    const dx = x - at[0], dy = y - at[1];
    if (Math.abs(dx) > 4.5 || Math.abs(dy) > 4.5) continue;
    const p = dx * c + dy * s, q = dy * c - dx * s, t = z - p * tilt;
    const rough = 0.34 * (n3(p * 0.9 + n * 9, q * 0.9, z * 0.9) - 0.5) + 0.12 * (n3(p * 3 + n, q * 3, z * 3) - 0.5) + 0.07 * (h3(Math.floor(t * 3.1 + 0.4 * n3(p, q, n) + n), n, 12) - 0.5);
    const a = Math.abs(p + 0.25 * q) - l + 0.3, b = Math.abs(q) - w + 0.3 + 0.2 * z, e = t - h + 0.3;
    let d = Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(0, Math.max(a, b, e)) - 0.3;
    // (three of its corners broken off as it came down)
    for (let m = 0; m < 3; m++) {
      const an = h3(n, m, 71) * 6.283, up = 0.25 + 0.6 * h3(n, m, 72);
      const cx = Math.cos(an) / l, cy = Math.sin(an) / w, cz = up / h, k = Math.hypot(cx, cy, cz);
      d = Math.max(d, ((p * cx + q * cy + t * cz) - 0.78 - 0.22 * h3(n, m, 73)) / k);
    }
    d += rough;
    if (d < best[0]) best = [d, p, q, t];
  }
  return best;
}
// THE ARCHES
const ARCH_DEEP = 1.9;
export const ARCH_TOP = 8.4;
/** How far (x, y, z) is from the rock of arch `k`, near enough. */
export function archAt(k: number, x: number, y: number, z: number): number {
  const [cu, cv, half] = ARCHES[k];
  const p = (x - OX - (y - OY)) / R2 - cu + 0.5 * (n3(z / 2.2, k * 5, 3) - 0.5), q = (x - OX + y - OY) / R2 - cv;
  const r = Math.abs(p) / half;
  // (the hole: narrower and higher than a half round, one shoulder lower; over it the rock, thinnest at its crown, and down to either side)
  const hole = r < 1 ? 4.5 * Math.pow(1 - r * r, 0.42) * (1 - 0.05 * p) : 0;
  const over = 7.3 + 0.16 * p - (p < 0 ? 0.066 : 0.05) * p * p + 0.7 * (n3(p / 2.4, k * 3, 8) - 0.5);
  const deep = ARCH_DEEP * (1 + 0.32 * r * r * 0.5) + 0.5 * (n3(p / 2, z / 1.6, k * 7) - 0.5) + 0.16 * (h3(Math.floor(strata(x, y, z)), k, 5) - 0.5) - 0.35 * step(over - 1.4, over, z);
  return Math.max((Math.abs(q) - deep) * 0.8, (z - over) * 0.7, (hole - z) * (r < 1 ? 0.5 : 0.02) - (r < 1 ? 0 : 0.3 + (r - 1) * 2));
}
/** How deep in the night under an arch (x, y) lies: 1 under its middle. */
export function nightAt(x: number, y: number): number {
  let n = 0;
  for (const [cu, cv, half] of ARCHES) {
    const p = Math.abs((x - OX - (y - OY)) / R2 - cu), q = Math.abs((x - OX + y - OY) / R2 - cv + 0.6);
    n = Math.max(n, (1 - step(ARCH_DEEP + 0.3, ARCH_DEEP + 2.2, q)) * (1 - step(half + 1, half + 4, p)));
  }
  return n;
}
/** How far (x, y, z) is from rock, tiles, near enough (less than 0: in it). */
export function rockAt(x: number, y: number, z: number): number {
  const over = (z - capAt(x, y)) * 0.55;
  if (over > 1.3) return over;
  const d = way(x, y);
  if (d < -1.4) return -d - 0.3;
  if (d > 2.6) return Math.max(-1, over);
  return Math.max(hollow(x, y, z) - d, over);
}

// ---------------------------------------------------------------------------------------------------------------------------
// WHAT EACH DOT IS

/** The rocks, each a row of the game's colours: 0 to 7 the wall's, from the violet at its foot to the orange at its head. */
export const ROW = { wall: 8, floor: 8, cut: 9, wood: 10, fall: 11, water: 12, rows: 13 } as const;
export const TONES = 12;
export interface Dot {
  row: number;
  /** 0 to 11 */
  tone: number;
  z: number;
  /** 0 to 1: how near a runnel's bed (on the way's floor: the trickle's) */
  run: number;
  /** how many falls high `z` is counted from */
  high: number;
}

/** Where in the pile of bands (x, y, z) lies. */
export function strata(x: number, y: number, z: number): number {
  return z * 1.75 + 5.2 * (n3(x / 10, y / 10, z / 14) - 0.5) + 1.5 * (n3(x / 3.4, y / 3.4, z / 4) - 0.5) + 0.055 * (x - y);
}

/** `high`: that z is counted from as many falls up as leaves it within what a picture's byte holds. */
const told = (d: { row: number; tone: number; run: number }, z: number, b: number): Dot => {
  let high = Math.round(b / FALL);
  while (z - high * FALL > 9.7) high++;
  return { ...d, z: Math.max(0, z - high * FALL), high };
};
/** What the line of sight through the picture's dot (px, py) meets. */
export function dotAt(px: number, py: number): Dot {
  return look(px, py, -1) as Dot;
}
/** The same of arch `k` alone: null where it is not there, or something stands before it. */
export function archDot(k: number, px: number, py: number): Dot | null {
  return look(px, py, k);
}
function look(px: number, py: number, arch: number): Dot | null {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  let z = arch < 0 ? TOP + FALLS.length * FALL + 0.05 : ARCH_TOP;
  let what = 0;
  // (in open air by long steps; one that ends in rock is taken back and gone over again by short ones, down to `slow`)
  let last = 0, slow = 99;
  for (let n = 0; n < 4000; n++) {
    const x = X + z * SIGHT, y = Y + z * SIGHT;
    const r = rockAt(x, y, z), t = trunkAt(x, y, z), f = z - base(x, y), c = BLOCKS.length ? blockAt(x, y, z)[0] : 9, g = arch < 0 ? 9 : archAt(arch, x, y, z);
    const d = Math.min(r, t, c, g);
    if (last > 0.02 && (f <= 0 || d < 0.006)) {
      slow = z;
      z += last;
      last = 0;
      continue;
    }
    if (f <= 0) break;
    if (d < 0.006) {
      what = d === g ? 4 : d === c ? 3 : t < r ? 2 : 1;
      break;
    }
    // (small: a longer step goes over the thin edge between two folds, and leaves it torn; and over a fall's lip)
    last = Math.min(Math.max(0.003, d < 0.2 ? d * 0.04 : 0.008 + (d - 0.2) * 0.22), z > slow - 0.02 && slow < 90 ? 0.012 : 1, FALLS.length && lipAt(x, y)[0] < 90 ? 0.02 : 1);
    z -= last;
    if (z <= 0 && last <= 0.02) {
      z = 0;
      break;
    }
  }
  z = Math.max(0, z);
  if (arch >= 0 && what !== 4) return null;
  const x = X + z * SIGHT, y = Y + z * SIGHT;
  const dith = ((px ^ py) & 1) - 0.5;
  const B = base(x, y);
  // (from the bed by it)
  const up = z - B;
  if (what === 0) {
    const [p, k] = lipAt(x, y);
    return p > 0.02 && p < 1.3 ? told(fall(x, y, z, p, k), z, FALL * (FALLS.length - k - 1)) : told(ground(x, y, px, py), B, B);
  }
  const night = ARCHES.length ? nightAt(x, y) : 0;
  // (where a wall ends in a sheer edge, seen along it: a sliver of its side would glitter there)
  if (what === 1 && up > 1 && way(x + 0.1, y + 0.1) > 0.3 && z > capAt(x + 0.1, y + 0.1) + 0.1) return told({ row: ROW.cut, tone: clamp(1.6 + (h3(Math.floor(strata(x, y, z)), 5, 1) - 0.5), 0, 3), run: 0 }, z, B);
  if (what === 1 && up > 1 && z > Math.min(capAt(x + 0.07, y - 0.07), capAt(x - 0.07, y + 0.07)) + 0.4) return told({ row: ROW.cut, tone: 1.2, run: 0 }, z, B);
  const e = 0.05;
  const F = what === 4 ? (p: number, q: number, w: number): number => archAt(arch, p, q, w) : what === 3 ? (p: number, q: number, w: number): number => blockAt(p, q, w)[0] : what === 2 ? (p: number, q: number, w: number): number => trunkAt(p, q, w) : rockAt;
  if (what === 1 && (z > capAt(x, y) - 0.09 || way(x, y) > 2.55)) {
    // THE CUT: rock taken off so that he is seen: dark, its bands lying open like the rings of a tree, darker the further from the way
    const d = way(x, y);
    const q = strata(x, y, z) * 1.6;
    const line = Math.abs(across(q) - 0.5) > 0.42;
    const lip = d < 0.55 + 0.5 * n3(x * 1.3, y * 1.3, 4);
    const tall = up > TOP - 1;
    const tone = (lip ? 5.4 : 1.9 + 2.1 * Math.exp(-d / 5) + 1.2 * (n3(x / 5, y / 5, 6) - 0.5)) + (h3(Math.floor(q), 5, 1) - 0.5) * 1.3 - (line ? 1.2 : 0);
    return told({ row: ROW.cut, tone: clamp(tall ? Math.min(tone, 1.3) : tone, 0, 7), run: 0 }, z, B);
  }
  const nx = F(x + e, y, z) - F(x - e, y, z), ny = F(x, y + e, z) - F(x, y - e, z), nz = F(x, y, z + e) - F(x, y, z - e);
  const l = Math.hypot(nx, ny, nz) || 1;
  const N: V3 = [nx / l, ny / l, nz / l];
  // the day, far overhead and to the left
  const lit = clamp(N[0] * -0.3 + N[1] * 0.52 + N[2] * 0.8, -1, 1);
  if (what === 2) {
    const grain = (n3(x * 1.2, y * 1.2, z * 13) > 0.6 ? -1.6 : 0) + (n3(x * 3, y * 3, z * 3) > 0.7 ? 0.8 : 0);
    return told({ row: ROW.wood, tone: clamp(3.2 + 3.6 * lit + grain - 3 * night, 0, 9), run: 0 }, z, B);
  }
  if (what === 3) {
    // (a corner of the rim: its bands lie as it fell, its edges worn pale)
    const [, bp, bq, bt] = blockAt(x, y, z);
    const s = bt * 2.3 + 0.9 * n3(bp * 0.8, bq * 0.8, 14) + bp * 0.14, t = across(s), fine = across(s * 4);
    const worn = clamp((rockEdge(F, x, y, z, N) - 0.05) * 7);
    const v = 2.2 + 4.6 * lit + (h3(Math.floor(s), 3, 3) - 0.5) * 1.3 + (t < 0.1 ? -1.2 : t < 0.2 ? 0.5 : 0) + (fine < 0.28 ? -0.5 : 0) + 1.3 * worn - 1.5 * (1 - step(0, 0.45, z)) + (n3(x * 2.2, y * 2.2, z * 2.2) > 0.66 ? -0.9 : 0);
    const hue = 2.2 + 2.9 * lit + 1.3 * (h3(Math.floor(s), 1, 9) - 0.5) + 0.9 * (n3(x, y, z + 3) - 0.5);
    return told({ row: clamp(Math.floor(hue + 0.5 + dith * 0.5), 0, 7), tone: clamp(v, 0, 10), run: 0 }, z, 0);
  }
  if (what === 4) {
    const s = strata(x, y, z), i = Math.floor(s), t = across(s), fine = across(s * 5);
    const under = 1 - step(0.2, 1.9, z - 4.5 * Math.pow(Math.max(0, 1 - (((x - OX - (y - OY)) / R2 - ARCHES[arch][0]) / ARCHES[arch][2]) ** 2), 0.42));
    let v = 1.9 + 3.3 * Math.pow(clamp(z / 8.5), 0.85) + 3.9 * lit + (h3(i, 2, 2) - 0.5) * 1.5 + (t < 0.09 ? -1.25 : t < 0.2 ? 0.55 : 0) + (fine < 0.3 ? -0.5 : 0);
    // (dark over the hole, and streaks of old water down its face)
    v += -1.4 * under + (n3((x - y) * 1.7, z / 5, 33) > 0.66 && N[2] < 0.5 ? -0.7 : 0);
    // (its ends go down into the dark rock either side)
    v -= 4.4 * step(ARCHES[arch][2] + 0.8, ARCHES[arch][2] + 5.6, Math.abs((x - OX - (y - OY)) / R2 - ARCHES[arch][0]));
    const hue = clamp(z / 8.2 + 0.05 + 0.24 * (h3(i, 1, 1) - 0.5) + 0.16 * lit, 0, 1) * 7;
    return told({ row: clamp(Math.floor(hue + 0.5 + dith * 0.5), 0, 7), tone: clamp(v, 0, 10.5), run: 0 }, z, 0);
  }
  // what stands close about it keeps the day off it
  let open = 0;
  for (const [k, w] of [[0.35, 0.4], [0.9, 0.35], [1.8, 0.25]] as const) open += w * clamp(rockAt(x + N[0] * k, y + N[1] * k, z + N[2] * k + k * 0.5) / k);
  const q = strata(x, y, z);
  const i = Math.floor(q), t = across(q);
  const hue = clamp(up / 7.4 + 0.02 + 0.26 * (h3(i, 1, 1) - 0.5) + 0.16 * lit, 0, 1) * 7;
  const f = foldAt(x, y, z);
  const at = across(f);
  // (the bands: each its own tone, a dark seam under each, fine layers within)
  const fine = across(q * 5);
  let v = 1.5 + 3.5 * Math.pow(clamp(up / 8.5), 0.85) + 3.5 * lit * (0.5 + 0.5 * open) + 1.6 * (open - 0.6);
  v += (h3(i, 2, 2) - 0.5) * 1.5 + (t < 0.09 ? -1.25 : t < 0.2 ? 0.55 : 0) + (fine < 0.3 ? -0.5 : 0);
  // (the knife between two folds takes the light)
  const whole = wholeAt(x, y);
  if (at < 0.045 || at > 0.975) v += 1.3 * whole;
  // (its head goes up out of the light, and its foot stands in the dark)
  const cap = Math.min(TOP + B, capAt(x, y));
  v -= 3.2 * step(cap - 2.6, cap, z) * step(1.5, 4, cap - B) + 0.9 * (1 - step(0, 0.7, up)) + 2.6 * night * (1 - step(5, 7.5, up));
  // (THE HIGH WATER'S MARK: a line of dry mud, level, all along)
  if (Math.abs(up - 2.3 - 0.1 * n3(x, y, 9)) < 0.035) v -= 1.1;
  // (how many tiles a fold's number changes in here: so that a runnel is as wide wherever it runs)
  const e2 = 0.08;
  const turn = Math.max(0.05, Math.hypot(foldAt(x + e2, y, z) - f, foldAt(x, y + e2, z) - f, foldAt(x, y, z + e2) - f) / e2);
  const bed = Math.abs(at - 0.55 - 0.13 * Math.sin(z * 1.9 + Math.floor(f) * 2) - 0.1 * (n3(x, y, z * 1.4) - 0.5));
  const bed2 = h3(Math.floor(f), 8, 8) > 0.4 ? Math.abs(at - 0.8 + 0.09 * Math.sin(z * 2.6 + Math.floor(f))) : 1;
  return told({ row: clamp(Math.floor(hue + 0.5 + dith * 0.5), 0, 7), tone: clamp(v, 0, 10.5), run: whole < 0.7 ? 0 : clamp(1 - Math.min(bed, bed2 * 1.3) / turn / 0.13) }, z, B);
}
/** How sharply the rock turns away by (x, y, z): 0 on a flat face. */
function rockEdge(F: (x: number, y: number, z: number) => number, x: number, y: number, z: number, N: V3): number {
  const k = 0.18;
  const t: V3 = Math.abs(N[2]) < 0.8 ? [-N[1], N[0], 0] : [1, 0, 0];
  const w: V3 = [N[1] * t[2] - N[2] * t[1], N[2] * t[0] - N[0] * t[2], N[0] * t[1] - N[1] * t[0]];
  let m = 0;
  for (const [a, b, c] of [t, w]) m = Math.max(m, F(x + a * k, y + b * k, z + c * k), F(x - a * k, y - b * k, z - c * k));
  return m;
}
/** A FALL'S FACE: stone worn smooth, fluted by the water that is gone, dark where it ran last. */
function fall(x: number, y: number, z: number, p: number, k: number): { row: number; tone: number; run: number } {
  const u = (x - OX - (y - OY)) / R2 - FALLS[k][0];
  const down = clamp((FALL * (FALLS.length - k) - z) / FALL);
  const q = strata(x, y, z), t = across(q), i = Math.floor(q);
  const bend = u + 0.25 * Math.sin(down * 3 + u);
  const flute = Math.sin(bend * 4.6 + 1.5 * n3(u, 4, k)) * 0.6 + Math.sin(bend * 10.5) * 0.3;
  const wet = 1 - step(0.5, 1.25, Math.abs(bend - 0.35 * Math.sin(k * 2 + 1)) + 0.35 * (n3(u * 3, z * 0.8, 7) - 0.5));
  // (the lip takes the light, the foot stands in the dark)
  let v = 4.4 - 1.7 * down + 1.15 * flute + (h3(i, 2, 2) - 0.5) * 1.1 + (t < 0.1 ? -0.9 : 0) + 3.1 * (1 - step(0.1, 0.42, p)) - 1.4 * step(0.75, 1, down);
  v -= 1.6 * wet * step(0.12, 0.3, p);
  if (wet > 0.5 && across(bend * 3.1) < 0.16) v += 1.9;
  return { row: ROW.fall, tone: clamp(v, 0, 10), run: clamp(1 - Math.abs(across(bend * 1.3 + 0.2 * n3(u, z, 5)) - 0.5) * 3.4) * wet };
}

/** The floor: what the last flood laid down as it went. */
/** How far (x, y) is from the edge of the nearest pool: less than 0 in it. */
export function poolAt(x: number, y: number): number {
  let best = 9;
  for (const [u, v, r] of POOLS) {
    const [a, b] = from(u, v), an = Math.atan2(y - b, x - a);
    best = Math.min(best, Math.hypot(x - a, y - b) - r * (1 + 0.1 * Math.sin(an * 2 + u) + 0.06 * Math.sin(an * 3 + v) + 0.03 * Math.sin(an * 7)));
  }
  return best;
}
function ground(x: number, y: number, px: number, py: number): { row: number; tone: number; run: number } {
  const d = way(x, y);
  const pool = POOLS.length ? poolAt(x, y) : 9;
  if (pool < 0) {
    // OLD GREEN WATER: deep in its middle, scum and drowned stones at its edge
    const edge = Math.exp(pool * 2.2);
    let v = 2.3 + 3.1 * edge + 1.2 * (n3(x * 0.9, y * 0.9, 51) - 0.5);
    if (n3(x * 2.6, y * 2.6, 52) > 0.70 - 0.16 * edge) v += 1.5;
    if (pool > -0.1) v = 1.2;
    return { row: ROW.water, tone: clamp(v, 0, 9), run: 0 };
  }
  // (ripples across the water's way, in drifts; mud dried and cracked where it stood; stones)
  const go = along(x, y);
  const hall = go > 900 && go < 2500;
  const s = hall ? Math.hypot(x - HC[0], y - HC[1]) * 1.1 : go;
  let v = 3.7 + 1.5 * (n3(x / 3.5, y / 3.5, 20) - 0.5) - 1.5 * step(-1.3, 0.1, d);
  const mud = n3(x / 3.2, y / 3.2, 31);
  const rp = across(s * 1.7 + d * 0.22 + 2.4 * n3(x / 2.2, y / 2.2, 22));
  if (mud < 0.63) {
    if (n3(x / 2.8, y / 2.8, 23) > 0.42) v += rp < 0.2 ? -0.8 : rp < 0.42 ? 0.5 : 0;
  } else {
    let a = 9, b = 9;
    const cx = x * 1.5, cy = y * 1.5;
    for (let q = -1; q < 2; q++)
      for (let w = -1; w < 2; w++) {
        const m = Math.floor(cx) + q, n = Math.floor(cy) + w;
        const r = Math.hypot(m + h3(m, n, 1) - cx, n + h3(m, n, 2) - cy);
        if (r < a) (b = a), (a = r);
        else if (r < b) b = r;
      }
    v += mud < 0.645 ? 0.6 : b - a < 0.07 ? -1.9 : b - a < 0.15 ? 0.65 : 0.15;
  }
  const sx = Math.floor(x * 2.4), sy = Math.floor(y * 2.4);
  const st = h3(sx, sy, 40);
  if (st > 0.9 - 0.12 * step(-1.6, 0, d)) {
    const r = 0.08 + 0.2 * h3(sx, sy, 41);
    const ax = x * 2.4 - sx - 0.5, ay = y * 2.4 - sy - 0.5;
    const q = Math.hypot(ax, ay) / r;
    if (q < 1) v += ax - ay < 0 ? 1.8 : -0.4;
    else if (Math.hypot(ax - 0.1, ay - 0.02) / r < 1) v -= 1.4;
  }
  if (h3(px, py, 9) > 0.994) v -= 0.9;
  if (pool < 2.6) {
    // (the lines it stood at as it dried, one within the other, pale; and the stone still dark by it)
    const l = pool + 0.13 * (n3(x * 1.6, y * 1.6, 53) - 0.5);
    v += l < 0.4 ? -1.3 : [0.52, 0.95, 1.5, 2.2].some((q, i) => Math.abs(l - q) < 0.075 - 0.01 * i) ? 1.9 - 0.6 * l : 0;
  }
  const [lp] = lipAt(x, y);
  // (worn pale toward a lip; dark where the water struck below it)
  if (lp < 90) v += lp < 0 ? 1.7 * step(-1.5, 0, lp) : -1.9 * (1 - step(1.3, 3.2, lp));
  if (ARCHES.length) v -= 3 * nightAt(x, y);
  if (BLOCKS.length) v -= 1.7 * clamp(1 - blockAt(x, y, 0.15)[0] / 0.5) + 1.3 * clamp(1 - blockAt(x - 0.5, y - 0.2, 0.3)[0] / 0.35);
  // (runnels over the hall's floor, all to its middle)
  const a = hallTurn(x, y) + 0.12 * Math.sin(s * 1.1) + 0.3 * (n3(x / 2.5, y / 2.5, 44) - 0.5);
  const way1 = (a / (2 * Math.PI)) * 26;
  const lives = h3(Math.floor(way1), 6, 6) * 7 < s;
  const run = hall && lives ? clamp(1 - Math.abs(across(way1) - 0.5) / clamp((0.35 + 0.35 * h3(Math.floor(way1), 7, 6)) / (s + 0.5), 0.03, 0.4)) : go < 900 ? clamp(1 - Math.abs(sideAt(x, y) - 0.9 * Math.sin(go * 0.33) - 0.6 * Math.sin(go * 0.83 + 1)) / (0.3 + 0.38 * n3(go * 0.7, 3, 45))) * step(HALL.r + 0.7, HALL.r + 3, Math.hypot(x - HC[0], y - HC[1])) : 0;
  return { row: ROW.floor, tone: clamp(v, 0, 10), run };
}
/** Whether a body may stand at (x, y): clear of the wall's foot, and of the kerb, which must not hide its feet. */
export function clearAt(x: number, y: number): boolean {
  if ((x - OX - (y - OY)) / R2 > HALL.u + HALL.r - 0.5) return false;
  if (way(x, y) > -0.3 || way(x + 0.45, y + 0.45) > -0.1) return false;
  if (POOLS.length && poolAt(x, y) < 0.15) return false;
  // (above a lip he may stand to its edge; he goes over it, never walks it)
  const [p] = lipAt(x, y);
  if (p > -0.35 && p < 1.55) return false;
  // (nor where a fallen block stands before him)
  if (BLOCKS.length) for (let z = 0; z < 1.9; z += 0.12) if (blockAt(x + z * SIGHT, y + z * SIGHT, z)[0] < (z < 0.4 ? 0.3 : 0.04)) return false;
  for (let z = 0.1; z < 1.6; z += 0.4) if (trunkAt(x, y, z + base(x, y), 0.13) < 0.15) return false;
  return true;
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE COLOURS: a row a rock, TONES to a row, dark to light: by day, then the same in the rain

const hex = (s: string): V3 => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const RAMP = {
  foot: ['#0e0a1c', '#171029', '#231738', '#332048', '#472a57', '#5e3565', '#77426e', '#935571', '#b06d72', '#cc8a74', '#e4aa7c', '#f8d294'],
  waist: ['#100a1d', '#1c102c', '#30173b', '#4b1f49', '#6b2a54', '#8f395b', '#b24b5e', '#cf6260', '#e47f62', '#ee9f64', '#f9c27a', '#ffe3a4'],
  head: ['#120a1a', '#221126', '#3b1930', '#5c2434', '#823233', '#a94431', '#cc5c33', '#e67a3b', '#f59a49', '#fdb95f', '#ffd682', '#fff0b4'],
  floor: ['#120d20', '#1c1530', '#2a2040', '#3b2d50', '#4c395a', '#5a4460', '#744f64', '#8c5f68', '#c48f5a', '#e0b26c', '#f0cd88', '#ffecb4'],
  cut: ['#07050f', '#0c0817', '#130d21', '#1c132d', '#291b3b', '#3b2549', '#563352', '#7c4858', '#a5635c', '#c98562', '#e4ab70', '#f8d594'],
  fall: ['#0f0a1b', '#1a1129', '#2b1a39', '#432646', '#5f3551', '#7d4658', '#9d5a5e', '#bd7466', '#d89472', '#ebb582', '#f7d59c', '#fff0c8'],
  water: ['#070f16', '#0a1a20', '#0e2a2c', '#143a38', '#1d4b42', '#2b5e4a', '#427252', '#5f875c', '#829e68', '#a8b67c', '#cfcf98', '#f0e8c0'],
  wood: ['#0e0a18', '#191222', '#281c2c', '#3a2a34', '#50393b', '#694d43', '#84644f', '#a07e60', '#bc9a75', '#d4b68c', '#e8d1a6', '#fbecc6'],
};
const WET = {
  foot: ['#06060f', '#0a0a18', '#100e21', '#18122b', '#211735', '#2d1d3f', '#3b2549', '#4c3054', '#604061', '#785571', '#957086', '#bb95a4'],
  waist: ['#07060f', '#0d0917', '#160c20', '#220f29', '#301431', '#411a38', '#54223f', '#6a2e48', '#834054', '#9e5766', '#ba767e', '#d8a0a0'],
  head: ['#08060f', '#100916', '#1c0c1e', '#2b0f25', '#3d132a', '#51182e', '#671f33', '#802b3b', '#9a3d48', '#b4575a', '#cb7a76', '#e4a69c'],
  floor: ['#07070f', '#0c0c19', '#131224', '#1b192f', '#252139', '#312a44', '#3f354f', '#50435b', '#67566a', '#82707e', '#a39198', '#cbbbb8'],
  cut: ['#040409', '#07060f', '#0b0916', '#110d1f', '#181228', '#221832', '#30203d', '#442c4a', '#5e3f5a', '#7c586e', '#9d7888', '#c4a2a8'],
  fall: ['#07060f', '#0d0917', '#160f21', '#22172d', '#301f38', '#402943', '#53364e', '#69465a', '#835b69', '#a0757d', '#be9698', '#ddbfbc'],
  water: ['#04070c', '#060c12', '#09141a', '#0d1f24', '#132b2e', '#1b3938', '#274a43', '#395d50', '#527562', '#72907a', '#97ae99', '#c3d2c2'],
  wood: ['#07060e', '#0d0b16', '#15111e', '#1f1927', '#2b2230', '#392e39', '#4a3d44', '#5e5052', '#766764', '#91827b', '#ae9f95', '#d0c4b6'],
};
/** The colours as one small picture: TONES wide by day, TONES more in the rain; ROW.rows high. */
export function colours(): Uint8Array {
  const out = new Uint8Array(TONES * 2 * ROW.rows * 4);
  [RAMP, WET].forEach((K, n) => {
    for (let r = 0; r < ROW.rows; r++)
      for (let t = 0; t < TONES; t++) {
        let c: V3;
        if (r < 8) {
          const k = (r / 7) * 2;
          const [p, q] = k < 1 ? [K.foot, K.waist] : [K.waist, K.head];
          const m = k < 1 ? k : k - 1;
          const g = hex(p[t]), h = hex(q[t]);
          c = [0, 1, 2].map((i) => Math.round(g[i] + (h[i] - g[i]) * m)) as unknown as V3;
        } else c = hex([K.floor, K.cut, K.wood, K.fall, K.water][r - 8][t]);
        out.set([c[0], c[1], c[2], 255], (r * TONES * 2 + n * TONES + t) * 4);
      }
  });
  return out;
}
