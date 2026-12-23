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

export const LAND = { w: 112, h: 122 } as const;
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
/** From (right, down) as the screen has them, tiles, to the world. */
export const from = (u: number, v: number): [number, number] => [26 + (u + v) / R2, 92 + (v - u) / R2];
/** Where it goes: right, down, half as wide as it is. */
const KEYS: readonly V3[] = [
  [-27, 9, 2.5], [-20, 9.5, 2.5], [-13.5, 7, 2.6], [-10, 2, 2.5], [-5, -0.6, 2.6], [0, 0.8, 2.7], [4.5, 1.4, 2.5], [8.5, -2, 2.5], [12, -6, 2.5], [17, -7, 2.4],
  [22, -3.5, 2.3], [26, 0, 2.2], [30, 0.4, 3], [34, -0.4, 5.6], [38.5, -0.2, 6.8], [43, 0.2, 5.4], [46.6, -0.8, 2.6], [51, -3, 2.3], [56, -2, 2.4], [60, 1, 2.4], [64, 1.6, 2.5], [67, 0.8, 2.8], [71.6, 0, 3.6],
];
export const HALL = { u: 80, v: 0, r: 8.2 } as const;
export const SPOTS = { narrow: from(0.4, 0.8), bottle: from(38, 0.4), hall: from(HALL.u, HALL.v) } as const;

/** The way as many rounds: x, y, how wide, how far along. */
const ROUNDS: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = [];
  let s = 0;
  let was: [number, number] | null = null;
  for (let i = 0; i < KEYS.length - 1; i++) {
    const p = [KEYS[Math.max(0, i - 1)], KEYS[i], KEYS[i + 1], KEYS[Math.min(KEYS.length - 1, i + 2)]];
    for (let n = 0; n < 14; n++) {
      const t = n / 14;
      const c = (k: number): number => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t);
      const [x, y] = from(c(0), c(1));
      if (was) s += Math.hypot(x - was[0], y - was[1]);
      was = [x, y];
      out.push([x, y, c(2), s]);
    }
  }
  return out;
})();
const HC = from(HALL.u, HALL.v);
/** THE CLEFT the floods leave by, out of the hall's right side: nobody walks there (clearAt). */
export const CLEFT: readonly V3[] = [[85.5, 0.7, 2.6], [87.8, 1.0, 2.0], [90.2, 1.2, 1.5], [93.4, 0.5, 1.45], [97, 1.1, 1.5], [101, 0.2, 1.6], [105, 0.6, 1.6]];
const OUT: [number, number, number, number][] = CLEFT.map(([u, v, w], i) => [...from(u, v), w, 300 + 3.4 * i]);
/** The middle of the way, for whoever walks it. */
export const MIDDLE = ROUNDS.map((r) => [r[0], r[1]] as const);

const GR = 8;
const GW = LAND.w * GR + 1;
const GH = LAND.h * GR + 1;
let DG: Float32Array, SG: Float32Array, CG: Float32Array;
let made = false;
function grids(): void {
  if (made) return;
  made = true;
  DG = new Float32Array(GW * GH);
  SG = new Float32Array(GW * GH);
  CG = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      const x = i / GR, y = j / GR, o = j * GW + i;
      let best = 1e9, at = 0;
      for (const L of [ROUNDS, OUT]) for (let n = 1; n < L.length; n++) {
        const [a, b, w, s] = L[n - 1], [a1, b1, w1, s1] = L[n];
        const ex = a1 - a, ey = b1 - b;
        const t = clamp(((x - a) * ex + (y - b) * ey) / (ex * ex + ey * ey));
        const d = Math.hypot(x - a - ex * t, y - b - ey * t) - w - (w1 - w) * t;
        if (d < best) (best = d), (at = s + (s1 - s) * t);
      }
      const hd = Math.hypot(x - HC[0], y - HC[1]) - HALL.r;
      // (rounded where the way opens into the hall)
      const k = clamp(0.5 + (0.5 * (hd - best)) / 1.6);
      DG[o] = hd * (1 - k) + best * k - 1.6 * k * (1 - k);
      SG[o] = hd < best ? 1000 + hallTurn(x, y) * HALL.r : at;
    }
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
      // (past the hall's right side it comes down in a shoulder, cut open, and not in a cliff)
      const u = (i / GR - 26 - (j / GR - 92)) / R2, v = (i / GR - 26 + j / GR - 92) / R2, end = HALL.u + HALL.r;
      // (and over the far side of the cleft it stands up again, so that it is seen to be one)
      const lip = 2.2 * step(end - 0.5, end + 2, u) * step(0.4, -0.6, v);
      const most = u > end - 3 ? KERB + 1.6 * Math.max(0, -v) + 0.5 * Math.max(0, u - end) * step(1.2, -0.2, v) + lip : TOP;
      CG[j * GW + i] = Math.min(most, t > 15.5 ? TOP : Math.max(KERB, Math.min(TOP, KERB + (t - 3) * 0.6)));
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
  if (s > 500) {
    // (in the hall every fold leans to the middle of the far side as it climbs)
    const a = (s - 1000) / HALL.r;
    return a * HALL.r * 0.36 + 0.21 * z * Math.tanh(a * 2.2) + wind * 0.55 + 40;
  }
  return s * 0.27 - 0.24 * z + wind * 0.9;
}
const across = (f: number): number => f - Math.floor(f);
/** How far the rock is hollowed out at (x, y, z), tiles. */
function hollow(x: number, y: number, z: number): number {
  const f = foldAt(x, y, z);
  const t = across(f);
  // a wave about to break: one long side, one short, a knife between
  const w = Math.sin(Math.PI * Math.pow(t, 0.72));
  const g = across(f * 2.0 + 0.3 * z + 0.7 * n3(x / 2, y / 2, z / 2));
  const deep = 0.75 + 0.85 * h3(Math.floor(f), 3, 7);
  const belly = 0.5 * Math.sin(z * 0.62 + 5 * n3(x / 7, y / 7, 2.5));
  return (deep * w + 0.055 * Math.sin(Math.PI * g)) * step(-0.2, 1.6, z) + belly * step(0.3, 2.5, z) + 0.12;
}

/** WHAT THE FLOOD LEFT: whole trunks, [from, to, how thick], jammed where it let them go. */
export const TRUNKS: readonly { a: V3; b: V3; r: number }[] = (() => {
  const t = (u0: number, v0: number, z0: number, u1: number, v1: number, z1: number, r: number): { a: V3; b: V3; r: number } => ({ a: [...from(u0, v0), z0] as unknown as V3, b: [...from(u1, v1), z1] as unknown as V3, r });
  return [
    // over the narrow way, wedged from wall to wall far over his head; one stranded against the wall's foot
    t(-9.8, -0.9, 4.5, -1.6, -3.1, 5.9, 0.33), t(-6.4, -1.9, 5.2, -4.4, -2.0, 6.6, 0.12), t(-7.2, -1.6, 5.0, -8.2, -0.6, 4.0, 0.1), t(-4.2, -2.4, 5.5, -3.2, -1.3, 4.7, 0.11), t(3.0, -2.2, 0.25, 6.6, -3.0, 0.8, 0.24),
    t(31.5, -5.6, 0.3, 36.6, -8.2, 2.3, 0.34), t(33.2, -7.2, 0.3, 35.4, -6.6, 0.45, 0.2),
    t(74.0, -4.9, 0.3, 76.0, -7.6, 2.7, 0.33), t(85.4, -5.4, 0.3, 87.0, -3.4, 0.4, 0.2),
  ];
})();
function trunkAt(x: number, y: number, z: number): number {
  let best = 9;
  for (const { a, b, r } of TRUNKS) {
    if (Math.abs(x - a[0]) > 9 || Math.abs(y - a[1]) > 9) continue;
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
  /** 0 to 1: how near a runnel's bed */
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
  for (let n = 0; n < 420; n++) {
    const x = X + z * SIGHT, y = Y + z * SIGHT;
    const r = rockAt(x, y, z), t = trunkAt(x, y, z);
    const d = Math.min(r, t);
    if (d < 0.006) {
      what = t < r ? 2 : 1;
      break;
    }
    z -= Math.max(0.004, d * 0.3);
    if (z <= 0) {
      z = 0;
      break;
    }
  }
  const x = X + z * SIGHT, y = Y + z * SIGHT;
  const dith = ((px ^ py) & 1) - 0.5;
  if (what === 0) return ground(x, y, px, py);
  const e = 0.05;
  const F = what === 2 ? trunkAt : rockAt;
  if (what === 1 && (z > capAt(x, y) - 0.09 || way(x, y) > 2.55)) {
    // THE CUT: rock taken off so that he is seen: dark, its bands lying open like the rings of a tree, darker the further from the way
    const d = way(x, y);
    const q = strata(x, y, z) * 1.6;
    const line = Math.abs(across(q) - 0.5) > 0.42;
    const lip = d < 0.55 + 0.5 * n3(x * 1.3, y * 1.3, 4);
    const tall = z > TOP - 1;
    const tone = (lip ? 5.4 : 4.0 - 0.21 * d + 1.2 * (n3(x / 5, y / 5, 6) - 0.5)) + (h3(Math.floor(q), 5, 1) - 0.5) * 1.3 - (line ? 1.2 : 0);
    return { row: ROW.cut, tone: clamp(tall ? Math.min(tone, 0.6) : tone, 0, 7), z, run: 0 };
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
  if (at < 0.045 || at > 0.975) v += 1.3;
  // (its head goes up out of the light, and its foot stands in the dark)
  v -= 3.2 * step(TOP - 2.6, TOP, z) + 0.9 * (1 - step(0, 0.7, z));
  // (THE HIGH WATER'S MARK: a line of dry mud, level, all along)
  if (Math.abs(z - 2.3 - 0.1 * n3(x, y, 9)) < 0.035) v -= 1.1;
  // (how many tiles a fold's number changes in here: so that a runnel is as wide wherever it runs)
  const e2 = 0.08;
  const turn = Math.max(0.16, Math.hypot(foldAt(x + e2, y, z) - f, foldAt(x, y + e2, z) - f, foldAt(x, y, z + e2) - f) / e2);
  const bed = Math.abs(at - 0.55 - 0.13 * Math.sin(z * 1.9 + Math.floor(f) * 2) - 0.1 * (n3(x, y, z * 1.4) - 0.5));
  const bed2 = h3(Math.floor(f), 8, 8) > 0.4 ? Math.abs(at - 0.8 + 0.09 * Math.sin(z * 2.6 + Math.floor(f))) : 1;
  return { row: clamp(Math.floor(hue + 0.5 + dith * 0.5), 0, 7), tone: clamp(v, 0, 10.5), z, run: clamp(1 - Math.min(bed, bed2 * 1.3) / turn / 0.13) };
}

/** The floor: what the last flood laid down as it went. */
function ground(x: number, y: number, px: number, py: number): Dot {
  const d = way(x, y);
  // (ripples across the water's way, in drifts; mud dried and cracked where it stood; stones)
  const go = along(x, y);
  const hall = go > 500;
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
  const run = hall && lives ? clamp(1 - Math.abs(across(way1) - 0.5) / clamp((0.35 + 0.35 * h3(Math.floor(way1), 7, 6)) / (s + 0.5), 0.03, 0.4)) : 0;
  return { row: ROW.floor, tone: clamp(v, 0, 10), z: 0, run };
}
/** Whether a body may stand at (x, y): clear of the wall's foot, and of the kerb, which must not hide its feet. */
export function clearAt(x: number, y: number): boolean {
  if ((x - 26 - (y - 92)) / R2 > HALL.u + HALL.r - 0.5) return false;
  if (way(x, y) > -0.3 || way(x + 0.45, y + 0.45) > -0.1) return false;
  for (let z = 0.1; z < 1.6; z += 0.4) if (trunkAt(x, y, z) < 0.15) return false;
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
