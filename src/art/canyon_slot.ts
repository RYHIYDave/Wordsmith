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
function n3(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
  const f = (c: number): number => {
    const a = h3(i, j, c), b = h3(i + 1, j, c), d = h3(i, j + 1, c), e = h3(i + 1, j + 1, c);
    return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
  };
  const a = f(k);
  return a + (f(k + 1) - a) * w;
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE WAY

const R2 = Math.SQRT2;
const OX = 28, OY = 74;
/** From (right, down) as the screen has them, tiles, to the world. */
export const from = (u: number, v: number): [number, number] => [OX + (u + v) / R2, OY + (v - u) / R2];
/** THE ROUTE, as the screen has it: right, down, half as wide as it is. Three rows, one under the other, far enough apart that each has its
 * far wall; no lane under 4 tiles to walk. */
const MAIN: readonly V3[] = [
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
  // THE LONG ROOM; the last narrows; the hall's door
  [48, 58, 5.5], [54, 58, 7], [60, 60, 5.6], [65, 60.5, 3], [70, 58, 2.7], [75, 56, 2.7], [80, 58, 2.9], [84.6, 59.4, 3.4],
];
const LOWER: readonly V3[] = [[8, 59.5, 3], [10.5, 61.5, 2.9], [14, 65, 2.8], [20, 67, 2.8], [27, 67, 2.7], [33, 64.5, 2.8], [38, 60.5, 3]];
/** The side slots, a chest at the end of each. */
const SLOTS: readonly (readonly V3[])[] = [
  [[20.5, -3, 2.6], [20.5, -7, 2.5], [23, -10.5, 2.6], [26, -13, 3.2]],
  [[39.5, 31, 2.8], [40.5, 36, 2.6], [42, 39.5, 2.7], [45, 41, 3.2]],
];
export const HALL = { u: 92.5, v: 59.5, r: 8.2 } as const;
/** THE ENDS: where a wall runs out to the side of the screen it comes down in a shoulder, cut open, never in a cliff: [right, down, which
 * side, how fast it rises again up the screen]. */
const ENDS: readonly (readonly [number, number, number, number])[] = [[78.4, 12, 1, 1.6], [-9, 43, -1, 1.6], [HALL.u + HALL.r, HALL.v, 1, 1.6], [29.2, -13, 1, 3.4]];
/** Pillars of rock the water went round: right, down, how thick. */
const PILLARS: readonly V3[] = [[46.3, -0.7, 2.1], [15.5, 29.6, 1.7]];
export const SPOTS = { start: from(-9, 0.6), narrow: from(8, 1.8), bottle: from(41, 1.6), hall: from(HALL.u, HALL.v) } as const;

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
const WAYS: Round[][] = [rounds(MAIN, 0), rounds(LOWER, 420), rounds(SLOTS[0], 520), rounds(SLOTS[1], 580)];
/** The middle of the way through, from where he comes in to the hall. */
export const MIDDLE: readonly (readonly [number, number])[] = [
  ...WAYS[0].filter((q) => q[2] > 2.55 && q[3] > 10).map(([x, y]) => {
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

const GR = 8;
const GW = LAND.w * GR + 1;
const GH = LAND.h * GR + 1;
let DG: Float32Array, SG: Float32Array, CG: Float32Array;
/** how far to the side of the way's middle; how whole the folds are (0 where two stretches of wall meet) */
let LG: Float32Array, FG: Float32Array;
let made = false;
function grids(): void {
  if (made) return;
  made = true;
  DG = new Float32Array(GW * GH);
  SG = new Float32Array(GW * GH);
  CG = new Float32Array(GW * GH);
  LG = new Float32Array(GW * GH);
  FG = new Float32Array(GW * GH).fill(1);
  const FAR = 9;
  DG.fill(FAR);
  for (const W of WAYS)
    for (let n = 1; n < W.length; n++) {
      const [a, b, w, s] = W[n - 1], [a1, b1, w1, s1] = W[n];
      const ex = a1 - a, ey = b1 - b, l2 = ex * ex + ey * ey, R = Math.max(w, w1) + FAR;
      for (let j = Math.max(0, Math.floor((Math.min(b, b1) - R) * GR)); j < Math.min(GH, (Math.max(b, b1) + R) * GR); j++)
        for (let i = Math.max(0, Math.floor((Math.min(a, a1) - R) * GR)); i < Math.min(GW, (Math.max(a, a1) + R) * GR); i++) {
          const x = i / GR - a, y = j / GR - b, o = j * GW + i;
          const t = clamp((x * ex + y * ey) / l2);
          const m = Math.hypot(x - ex * t, y - ey * t);
          const d = m - w - (w1 - w) * t;
          if (d < DG[o]) (DG[o] = d), (SG[o] = s + (s1 - s) * t), (LG[o] = x * ey - y * ex > 0 ? m : -m);
        }
    }
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      const x = i / GR, y = j / GR, o = j * GW + i;
      // (the wide places are no two of one shape)
      const wideAt = Math.abs(LG[o]) - DG[o];
      DG[o] += 1.5 * clamp((wideAt - 3.6) / 3) * (n3(x / 3.3, y / 3.3, 70) - 0.42);
      const hd = Math.hypot(x - HC[0], y - HC[1]) - HALL.r;
      // (rounded where the way opens into the hall)
      if (hd < FAR + 1) {
        const k = clamp(0.5 + (0.5 * (hd - DG[o])) / 1.6);
        if (hd < DG[o]) SG[o] = 1000 + hallTurn(x, y) * HALL.r;
        DG[o] = hd * (1 - k) + DG[o] * k - 1.6 * k * (1 - k);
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
  // how high the rock may stand: how far up the screen from here (along x and y alike) the nearest floor is
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      let t = 99;
      for (let n = 0; n < 16 * GR; n++) {
        const a = i - n, b = j - n;
        if (a < 0 || b < 0) break;
        if (DG[b * GW + a] < 0.15) {
          t = n / GR;
          break;
        }
      }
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
      for (const [eu, ev, side, rise] of ENDS) {
        const out = (u - eu) * side;
        if (out > -3 && out < 15 && Math.abs(v - ev) < 14) cap = Math.min(cap, KERB + rise * Math.max(0, ev - v) + 0.5 * Math.max(0, out));
      }
      CG[j * GW + i] = cap;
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
  return read(DG, x, y);
}
/** How far along the way (x, y) lies (past 500: how far round the hall); between two places far apart along it, the nearer. */
function along(x: number, y: number): number {
  const fx = clamp(x * GR, 0, GW - 1.001), fy = clamp(y * GR, 0, GH - 1.001);
  const i = Math.floor(fx), j = Math.floor(fy), o = j * GW + i;
  const a = SG[o], b = SG[o + 1], c = SG[o + GW], d = SG[o + GW + 1];
  if (Math.max(a, b, c, d) - Math.min(a, b, c, d) > 1.5) return SG[Math.round(fy) * GW + Math.round(fx)];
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
  const w = Math.sin(Math.PI * (t + 0.11 * Math.sin(2 * Math.PI * t)));
  const g = across(f * 2.0 + 0.3 * z + 0.7 * n3(x / 2, y / 2, z / 2));
  const deep = 0.75 + 0.85 * h3(Math.floor(f), 3, 7);
  const belly = 0.5 * Math.sin(z * 0.62 + 5 * n3(x / 7, y / 7, 2.5));
  return ((deep * w + 0.055 * Math.sin(Math.PI * g)) * whole + 0.62 * (1 - whole)) * step(-0.2, 1.6, z) + belly * step(0.3, 2.5, z) + 0.12;
}

/** WHAT THE FLOOD LEFT: whole trunks, [from, to, how thick], jammed where it let them go. */
export const TRUNKS: readonly { a: V3; b: V3; r: number }[] = (() => {
  const t = (u0: number, v0: number, z0: number, u1: number, v1: number, z1: number, r: number): { a: V3; b: V3; r: number } => ({ a: [...from(u0, v0), z0] as unknown as V3, b: [...from(u1, v1), z1] as unknown as V3, r });
  const out = [
    // over the narrow way, wedged from wall to wall far over his head
    t(-1.8, -1.2, 4.5, 6.2, -3.4, 5.9, 0.33), t(1.6, -2.2, 5.2, 3.6, -2.3, 6.6, 0.12), t(0.8, -1.9, 5.0, -0.2, -0.9, 4.0, 0.1), t(3.8, -2.7, 5.5, 4.8, -1.6, 4.7, 0.11),
    t(40.0, -5.2, 0.3, 45.0, -7.9, 2.4, 0.34), t(41.6, -6.8, 0.3, 43.8, -6.4, 0.45, 0.2),
    t(61.5, 24.9, 4.8, 70.5, 21.8, 6.4, 0.34), t(17.5, 49.6, 2.6, 24.5, 48.4, 3.5, 0.28), t(66, 56.8, 4.6, 73.5, 53.6, 5.8, 0.3),
    t(86.5, 54.6, 0.3, 88.5, 51.9, 2.7, 0.33), t(97.9, 54.1, 0.3, 99.5, 56.1, 0.4, 0.2),
  ];
  // THE DRY BED: what the last flood let go of, thick along both its sides, the middle of it left to walk
  const D = (n: number, k: number): number => h3(n, k, 91);
  for (let n = 0; n < 60; n++) {
    const u = 29.5 + D(n, 1) * 26, far = n % 5 < 3;
    const at = Math.max(1, MAIN.findIndex(([q, , ], i) => i > 20 && q < u)), [u1, v1] = MAIN[at - 1], [u2, v2] = MAIN[at];
    const mid = v1 + ((v2 - v1) * (u - u1)) / (u2 - u1), v = far ? mid - 3.0 - 1.5 * D(n, 2) : mid + 3.1 + 0.9 * D(n, 2);
    const a = (D(n, 3) - 0.5) * 1.5, l = 0.8 + 2.4 * D(n, 4) ** 2, lift = far ? 0.9 * D(n, 5) : 0;
    // (none across the middle)
    if (Math.abs(v - mid) - Math.abs(Math.sin(a) * l * 0.5) < 2.75) continue;
    out.push(t(u - Math.cos(a) * l, v - Math.sin(a) * l * 0.5, 0.1, u + Math.cos(a) * l, v + Math.sin(a) * l * 0.5, 0.14 + lift, 0.06 + 0.17 * D(n, 6) ** 2));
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
/** How far (x, y, z) is from rock, tiles, near enough (less than 0: in it). */
export function rockAt(x: number, y: number, z: number): number {
  const d = way(x, y);
  if (d < -1.4) return -d - 0.3;
  if (d > 2.6) return Math.max(-1, (z - capAt(x, y)) * 0.55);
  return Math.max(hollow(x, y, z) - d, (z - capAt(x, y)) * 0.55);
}

// ---------------------------------------------------------------------------------------------------------------------------
// WHAT EACH DOT IS

/** The rocks, each a row of the game's colours: 0 to 7 the wall's, from the violet at its foot to the orange at its head. */
export const ROW = { wall: 8, floor: 8, cut: 9, wood: 10, rows: 11 } as const;
export const TONES = 12;
export interface Dot {
  row: number;
  /** 0 to 11 */
  tone: number;
  z: number;
  /** 0 to 1: how near a runnel's bed (on the way's floor: the trickle's) */
  run: number;
}

/** Where in the pile of bands (x, y, z) lies. */
export function strata(x: number, y: number, z: number): number {
  return z * 1.75 + 5.2 * (n3(x / 10, y / 10, z / 14) - 0.5) + 1.5 * (n3(x / 3.4, y / 3.4, z / 4) - 0.5) + 0.055 * (x - y);
}

export function dotAt(px: number, py: number): Dot {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  let z = TOP + 0.05;
  let what = 0;
  for (let n = 0; n < 2400; n++) {
    const x = X + z * SIGHT, y = Y + z * SIGHT;
    const r = rockAt(x, y, z), t = trunkAt(x, y, z);
    const d = Math.min(r, t);
    if (d < 0.006) {
      what = t < r ? 2 : 1;
      break;
    }
    z -= Math.max(0.003, d * 0.045); // (small: a longer step goes over the thin edge between two folds, and leaves it torn)
    if (z <= 0) {
      z = 0;
      break;
    }
  }
  const x = X + z * SIGHT, y = Y + z * SIGHT;
  const dith = ((px ^ py) & 1) - 0.5;
  if (what === 0) return ground(x, y, px, py);
  const e = 0.05;
  const F = what === 2 ? (p: number, q: number, w: number): number => trunkAt(p, q, w) : rockAt;
  if (what === 1 && (z > capAt(x, y) - 0.09 || way(x, y) > 2.55)) {
    // THE CUT: rock taken off so that he is seen: dark, its bands lying open like the rings of a tree, darker the further from the way
    const d = way(x, y);
    const q = strata(x, y, z) * 1.6;
    const line = Math.abs(across(q) - 0.5) > 0.42;
    const lip = d < 0.55 + 0.5 * n3(x * 1.3, y * 1.3, 4);
    const tall = z > TOP - 1;
    const tone = (lip ? 5.4 : 1.9 + 2.1 * Math.exp(-d / 5) + 1.2 * (n3(x / 5, y / 5, 6) - 0.5)) + (h3(Math.floor(q), 5, 1) - 0.5) * 1.3 - (line ? 1.2 : 0);
    return { row: ROW.cut, tone: clamp(tall ? Math.min(tone, 1.3) : tone, 0, 7), z, run: 0 };
  }
  const nx = F(x + e, y, z) - F(x - e, y, z), ny = F(x, y + e, z) - F(x, y - e, z), nz = F(x, y, z + e) - F(x, y, z - e);
  const l = Math.hypot(nx, ny, nz) || 1;
  const N: V3 = [nx / l, ny / l, nz / l];
  // the day, far overhead and to the left
  const lit = clamp(N[0] * -0.3 + N[1] * 0.52 + N[2] * 0.8, -1, 1);
  if (what === 2) {
    const grain = (n3(x * 1.2, y * 1.2, z * 13) > 0.6 ? -1.6 : 0) + (n3(x * 3, y * 3, z * 3) > 0.7 ? 0.8 : 0);
    return { row: ROW.wood, tone: clamp(3.2 + 3.6 * lit + grain, 0, 9), z, run: 0 };
  }
  // what stands close about it keeps the day off it
  let open = 0;
  for (const [k, w] of [[0.35, 0.4], [0.9, 0.35], [1.8, 0.25]] as const) open += w * clamp(rockAt(x + N[0] * k, y + N[1] * k, z + N[2] * k + k * 0.5) / k);
  const q = strata(x, y, z);
  const i = Math.floor(q), t = across(q);
  const hue = clamp(z / 7.4 + 0.02 + 0.26 * (h3(i, 1, 1) - 0.5) + 0.16 * lit, 0, 1) * 7;
  const f = foldAt(x, y, z);
  const at = across(f);
  // (the bands: each its own tone, a dark seam under each, fine layers within)
  const fine = across(q * 5);
  let v = 1.5 + 3.5 * Math.pow(clamp(z / 8.5), 0.85) + 3.5 * lit * (0.5 + 0.5 * open) + 1.6 * (open - 0.6);
  v += (h3(i, 2, 2) - 0.5) * 1.5 + (t < 0.09 ? -1.25 : t < 0.2 ? 0.55 : 0) + (fine < 0.3 ? -0.5 : 0);
  // (the knife between two folds takes the light)
  const whole = wholeAt(x, y);
  if (at < 0.045 || at > 0.975) v += 1.3 * whole;
  // (its head goes up out of the light, and its foot stands in the dark)
  const cap = Math.min(TOP, capAt(x, y));
  v -= 3.2 * step(cap - 2.6, cap, z) * step(1.5, 4, cap) + 0.9 * (1 - step(0, 0.7, z));
  // (THE HIGH WATER'S MARK: a line of dry mud, level, all along)
  if (Math.abs(z - 2.3 - 0.1 * n3(x, y, 9)) < 0.035) v -= 1.1;
  // (how many tiles a fold's number changes in here: so that a runnel is as wide wherever it runs)
  const e2 = 0.08;
  const turn = Math.max(0.16, Math.hypot(foldAt(x + e2, y, z) - f, foldAt(x, y + e2, z) - f, foldAt(x, y, z + e2) - f) / e2);
  const bed = Math.abs(at - 0.55 - 0.13 * Math.sin(z * 1.9 + Math.floor(f) * 2) - 0.1 * (n3(x, y, z * 1.4) - 0.5));
  const bed2 = h3(Math.floor(f), 8, 8) > 0.4 ? Math.abs(at - 0.8 + 0.09 * Math.sin(z * 2.6 + Math.floor(f))) : 1;
  return { row: clamp(Math.floor(hue + 0.5 + dith * 0.5), 0, 7), tone: clamp(v, 0, 10.5), z, run: whole < 0.7 ? 0 : clamp(1 - Math.min(bed, bed2 * 1.3) / turn / 0.13) };
}

/** The floor: what the last flood laid down as it went. */
function ground(x: number, y: number, px: number, py: number): Dot {
  const d = way(x, y);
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
  // (runnels over the hall's floor, all to its middle)
  const a = hallTurn(x, y) + 0.12 * Math.sin(s * 1.1) + 0.3 * (n3(x / 2.5, y / 2.5, 44) - 0.5);
  const way1 = (a / (2 * Math.PI)) * 26;
  const lives = h3(Math.floor(way1), 6, 6) * 7 < s;
  const run = hall && lives ? clamp(1 - Math.abs(across(way1) - 0.5) / clamp((0.35 + 0.35 * h3(Math.floor(way1), 7, 6)) / (s + 0.5), 0.03, 0.4)) : go < 900 ? clamp(1 - Math.abs(sideAt(x, y) - 0.9 * Math.sin(go * 0.33) - 0.6 * Math.sin(go * 0.83 + 1)) / (0.3 + 0.38 * n3(go * 0.7, 3, 45))) : 0;
  return { row: ROW.floor, tone: clamp(v, 0, 10), z: 0, run };
}
/** Whether a body may stand at (x, y): clear of the wall's foot, and of the kerb, which must not hide its feet. */
export function clearAt(x: number, y: number): boolean {
  if (way(x, y) > -0.3 || way(x + 0.45, y + 0.45) > -0.1) return false;
  for (let z = 0.1; z < 1.6; z += 0.4) if (trunkAt(x, y, z, 0.13) < 0.15) return false;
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
  wood: ['#0e0a18', '#191222', '#281c2c', '#3a2a34', '#50393b', '#694d43', '#84644f', '#a07e60', '#bc9a75', '#d4b68c', '#e8d1a6', '#fbecc6'],
};
const WET = {
  foot: ['#06060f', '#0a0a18', '#100e21', '#18122b', '#211735', '#2d1d3f', '#3b2549', '#4c3054', '#604061', '#785571', '#957086', '#bb95a4'],
  waist: ['#07060f', '#0d0917', '#160c20', '#220f29', '#301431', '#411a38', '#54223f', '#6a2e48', '#834054', '#9e5766', '#ba767e', '#d8a0a0'],
  head: ['#08060f', '#100916', '#1c0c1e', '#2b0f25', '#3d132a', '#51182e', '#671f33', '#802b3b', '#9a3d48', '#b4575a', '#cb7a76', '#e4a69c'],
  floor: ['#07070f', '#0c0c19', '#131224', '#1b192f', '#252139', '#312a44', '#3f354f', '#50435b', '#67566a', '#82707e', '#a39198', '#cbbbb8'],
  cut: ['#040409', '#07060f', '#0b0916', '#110d1f', '#181228', '#221832', '#30203d', '#442c4a', '#5e3f5a', '#7c586e', '#9d7888', '#c4a2a8'],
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
        } else c = hex((r === ROW.floor ? K.floor : r === ROW.cut ? K.cut : K.wood)[t]);
        out.set([c[0], c[1], c[2], 255], (r * TONES * 2 + n * TONES + t) * 4);
      }
  });
  return out;
}
