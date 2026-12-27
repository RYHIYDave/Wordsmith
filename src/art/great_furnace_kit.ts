// THE GREAT FURNACE, floor 3 (the Stoker's): its colours, its light, and the small kit its rooms and his hall are built with (great_furnace.ts lays them).
//   THE LIGHT COMES OUT OF WHAT ONE SEES: a furnace's mouth in a wall throws a FAN over the floor (`fan`): white-gold at the sill, orange, deep ember, each step a
//   clean edge; whatever stands in it is lit from that side and throws its shadow away from it. A heap, a tub, a trough of coals lights a narrow rim round itself
//   (`rim`), two steps, no more. Nothing else gives light. Where none of it falls the place is soot and black iron.
import * as A from './solid/world';
import type { RGB, Stuff } from './solid/world';
import type { F3 } from './solid/shapes';
import { INK } from './coals';

const mx = Math.max, mn = Math.min, ab = Math.abs;

// --- the stuffs: soot, black iron, brick burnt red, ash; all of it darker than the coals ---
export const IRON = 0, SOOT = 1, BRICK = 2, RUST = 3, WOOD = 4, ASH = 5, BONE = 6, COAL = 7, GLOW = 8;
export const STUFFS: Stuff[] = [
  /* iron  */ { warm: true, tones: [[18, 14, 20], [28, 23, 29], [41, 34, 40], [59, 51, 55], [87, 77, 80], [106, 95, 98], [138, 127, 134], [186, 176, 176], [232, 224, 216]] },
  /* soot  */ { warm: true, tones: [[20, 15, 21], [30, 23, 30], [42, 33, 40], [57, 47, 52], [84, 71, 74], [102, 87, 88], [134, 115, 112], [180, 161, 151], [226, 210, 194]] },
  /* brick */ { warm: true, tones: [[23, 13, 20], [36, 20, 28], [53, 29, 35], [72, 40, 43], [96, 54, 53], [126, 74, 66], [162, 104, 88], [202, 148, 122], [236, 200, 170]] },
  /* rust  */ { warm: true, tones: [[26, 14, 20], [42, 21, 27], [62, 31, 33], [86, 44, 40], [114, 62, 49], [146, 86, 62], [182, 120, 86], [216, 164, 124], [242, 212, 176]] },
  /* wood  */ { warm: true, tones: [[23, 15, 20], [36, 24, 29], [53, 35, 38], [73, 49, 47], [98, 67, 59], [130, 92, 75], [168, 126, 98], [206, 168, 134], [238, 212, 178]] },
  /* ash   */ { warm: true, tones: [[36, 31, 36], [54, 47, 51], [75, 67, 69], [98, 89, 89], [124, 114, 111], [152, 142, 136], [181, 171, 162], [209, 200, 188], [235, 228, 214]] },
  /* bone  */ { warm: true, tones: [[40, 32, 42], [62, 51, 60], [88, 74, 80], [118, 101, 103], [150, 132, 128], [182, 165, 155], [212, 198, 184], [234, 224, 208], [250, 245, 232]] },
  /* coal  */ { warm: true, tones: [[14, 11, 16], [22, 17, 22], [32, 25, 29], [45, 36, 38], [62, 50, 50], [84, 69, 65], [114, 97, 88], [152, 134, 120], [198, 182, 164]] },
  // (what burns: four rows of it, which wake and dull in turn: coals.ts)
  ...[0, 1, 2, 3].map((): Stuff => ({ steady: true, tones: [[66, 16, 26], [104, 22, 26], [148, 32, 24], [194, 52, 22], [230, 86, 24], [248, 130, 36], [255, 178, 64], [255, 220, 124], [255, 246, 208]] })),
];
/** The light on them: ember red to orange (the second row of a stuff), white-gold (the third). */
export const EMBER: RGB[] = [[30, 10, 18], [54, 16, 22], [96, 26, 25], [156, 45, 26], [204, 76, 28], [230, 106, 38], [244, 142, 58], [250, 176, 88], [255, 214, 138]];
export const GOLD: RGB[] = [[60, 20, 20], [96, 34, 24], [150, 56, 26], [206, 92, 30], [242, 134, 40], [252, 162, 56], [255, 204, 108], [255, 230, 160], [255, 248, 218]];
export function colours(): void {
  A.colours(STUFFS, EMBER, (c) => c, { below: { ramp: GOLD, mix: [0, 0.82, 0.86] } });
  INK.crust = COAL; INK.ash = ASH; INK.glow = GLOW; INK.cap = cap;
}

// --- its light ---
/** A mouth's fan: the wall it is in (face, its line), its middle, half its breadth, how far it reaches, how much it widens; how strong (1: white-gold at its sill). */
export type Fan = { face: 'x' | 'y'; p: number; c: number; half: number; far: number; wide: number; k: number; high: number; from: number };
/** What lights a rim round itself: how far a place on the floor is from it (below 0: under it), how far the light goes; `z` where it burns. */
export type Rim = { x0: number; y0: number; x1: number; y1: number; d: (x: number, y: number) => number; r: number; k: number; z: number; /** (the floor alone takes it) */ floor?: boolean };
/** The iron round a mouth, warm from what lies before it: how far outside the arch a place of the wall is, by its own measure; two steps. */
export type Wash = { face: 'x' | 'y'; p: number; c: number; /** (the mouth's middle along the wall) */ at: number; out: number; e: (u: number, z: number) => number; r: number; k: number };
let washes: Wash[] = [], fans: Fan[] = [], rims: Rim[] = [], fcell = new Map<number, Fan[]>(), rcell = new Map<number, Rim[]>();
export const wash = (q: Wash): void => { washes.push(q); };
export const dark = (): void => { washes = []; fans = []; rims = []; fcell = new Map(); rcell = new Map(); holes = new Set(); };
export const fanList = (): Fan[] => fans;
export const rimList = (): Rim[] => rims;
const over = <T>(m: Map<number, T[]>, q: T, x0: number, y0: number, x1: number, y1: number): void => { for (let j = Math.floor(y0); j <= y1; j++) for (let i = Math.floor(x0); i <= x1; i++) { const c = j * 4096 + i, l = m.get(c); if (l) l.push(q); else m.set(c, [q]); } };
export function fan(q: Fan): void {
  fans.push(q);
  const w = q.half + q.far * q.wide + 1;
  if (q.face === 'y') over(fcell, q, q.c - w, q.p - 1, q.c + w, q.p + q.far + 1); else over(fcell, q, q.p - 1, q.c - w, q.p + q.far + 1, q.c + w);
}
export function rim(q: Rim): void { rims.push(q); over(rcell, q, q.x0 - q.r, q.y0 - q.r, q.x1 + q.r, q.y1 + q.r); }
/** A round one. */
export const glow = (x: number, y: number, z: number, own: number, r: number, k = 1): void => rim({ x0: x - own, y0: y - own, x1: x + own, y1: y + own, d: (a, b) => Math.hypot(a - x, b - y) - own, r, k, z });

/** How far out of a fan's middle a place is: 0 at the sill, 1 at its edge. (One smooth line: a tongue, its sides running out from the mouth's own.) */
export function fanAt(q: Fan, x: number, y: number): number {
  const u = q.face === 'y' ? x - q.c : y - q.c, w = (q.face === 'y' ? y : x) - q.p;
  if (w < -0.6 || w > q.far) return 9;
  const t = mx(0, w) / q.far, side = (q.half + mx(0, w) * q.wide) * Math.sqrt(mx(0.0001, 1 - t * t * t));
  const a = ab(u) / side;
  return a > 1 ? 9 : 1 - (1 - t) * Math.sqrt(mx(0, 1 - a ** 5));
}
/** The steps: how far out each ends. */
export const STEPS = [0.2, 0.46, 0.74, 1];
/** How strong the light is on a dot, 0 to 4: its steps. */
type Free = (dx: number, dy: number, dz: number, far: number) => boolean;
export function lightAt(x: number, y: number, z: number, nx: number, ny: number, nz: number, flat: boolean, free: Free, what = 0): number {
  let best = 0;
  const c = Math.floor(y) * 4096 + Math.floor(x);
  for (const q of fcell.get(c) ?? []) {
    const e = fanAt(q, x, y);
    if (e > 1) continue;
    let l = e < STEPS[0] ? 4 : e < STEPS[1] ? 3 : e < STEPS[2] ? 2 : 1;
    l = mn(l, q.k);
    // (toward the mouth's own fire: the nearest place of its sill, some way up)
    const u = q.face === 'y' ? x - q.c : y - q.c, w = mx(0.05, (q.face === 'y' ? y : x) - q.p), to = mx(-q.half * 0.55, mn(q.half * 0.55, u * 0.35)) - u, up = q.from + q.high * 0.45 - z;
    const L = Math.hypot(to, w + 0.5, up), dx = (q.face === 'y' ? to : -(w + 0.5)) / L, dy = (q.face === 'y' ? -(w + 0.5) : to) / L, dz = up / L;
    if (!flat) {
      // (what stands in it: the side to the fire takes it whole, one that is only grazed a step less, the back nothing; above the mouth's own height it goes)
      const s = nx * dx + ny * dy + nz * dz;
      if (s < 0.06) continue;
      if (s < 0.4) l -= 1;
      if (z > q.from + q.high * 1.05 + w * 0.22) l -= 2; else if (z > q.from + q.high * 0.7 + w * 0.12) l -= 1;
    }
    if (l <= best || !free(dx, dy, dz, L - 0.7)) continue;
    best = l;
  }
  for (const q of rcell.get(c) ?? []) {
    if (q.floor && !flat) continue;
    const d = q.d(x, y);
    if (d > q.r || (what === 3 && !flat && d < 0.02)) continue; // (nothing is lit by what it is part of)
    // (on a wall or a thing beside it: as round as on the floor, and only on the side that looks to it)
    const e = flat ? d : Math.hypot(mx(0, d), mx(0, z - q.z));
    if (e > q.r) continue;
    let l = (e < q.r * 0.42 ? 2 : 1) + q.k - 1;
    if (!flat && what === 3) {
      const h = 0.05, gx = q.d(x + h, y) - q.d(x - h, y), gy = q.d(x, y + h) - q.d(x, y - h), g = Math.hypot(gx, gy) || 1, s = ((-gx * nx - gy * ny) / g) * 0.8 - nz * 0.3 * Math.sign(z - q.z) + 0.15;
      if (s < 0.05) continue;
    } else if (!flat && (((q.x0 + q.x1) / 2 - x) * nx + ((q.y0 + q.y1) / 2 - y) * ny < 0.05 || nz > 0.5)) continue; // (a wall's own room side alone)
    if (l > best) best = l;
  }
  if (!flat && z < 7) for (const q of washes) {
    const w = (q.face === 'y' ? y : x) - q.p, u = (q.face === 'y' ? x : y) - q.c;
    if (w > q.out || w < -0.2 || ab(u - q.at) > 6) continue;
    const e = q.e(u, z) + mx(0, z - 1.6) * 0.16, s = q.face === 'y' ? ny : nx;
    if (e > q.r || s < 0.25) continue;
    const l = (e < q.r * 0.4 ? 2 : 1) + q.k - 1;
    if (l > best) best = l;
  }
  return best;
}
/** NO HOLES IN THE LIGHT: a scrap of floor no larger than a stride and a half, dark between two fires' lights, belongs to them (told by the eighth of a tile). */
let holes = new Set<number>();
export function close(floor: (x: number, y: number) => boolean): void {
  const N = 8, M = 32768, lit = new Map<number, number>(), any: Free = () => true;
  const of = (i: number, j: number): number => { const k = j * M + i, was = lit.get(k); if (was !== undefined) return was; const x = (i + 0.5) / N, y = (j + 0.5) / N, v = !floor(x, y) ? 2 : lightAt(x, y, 0.05, 0, 0, 1, true, any) > 0 ? 1 : 0; lit.set(k, v); return v; };
  const seen = new Set<number>();
  for (const c of new Set([...fcell.keys(), ...rcell.keys()])) for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
    const i0 = (c % 4096) * N + a, j0 = Math.floor(c / 4096) * N + b;
    if (seen.has(j0 * M + i0) || of(i0, j0) !== 0) continue;
    const Q = [j0 * M + i0], part = new Set(Q);
    let light = 0, wall = 0;
    for (let n = 0; n < Q.length && Q.length <= 110; n++) { const i = Q[n] % M, j = Math.floor(Q[n] / M); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = of(i + x, j + y), k = (j + y) * M + i + x; if (v === 1) light++; else if (v === 2) wall++; else if (!part.has(k)) { part.add(k); Q.push(k); } } }
    for (const k of Q) seen.add(k);
    if (Q.length <= 110 && light > wall * 6) for (const k of Q) holes.add(k);
  }
}
const inHole = (x: number, y: number): boolean => { if (!holes.size) return false; const i = Math.floor(x * 8), j = Math.floor(y * 8); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (holes.has((j + b) * 32768 + i + a)) return true; return false; };
export const holeCount = (): number => holes.size;
/** (what the last dot got: `light` is asked before `takes`; `lit`: a thing that knows its own light says it as it is painted) */
let got = 0, said = -1, most = 4;
export const lit = (l: number): void => { said = l; };
/** (or no more than this: a coal stays a coal in the brightest light) */
export const cap = (l: number): void => { most = l; };
/** How the floor's own tone goes where no light falls: large calm fields, stone by stone (great_furnace.ts); in the light there are none: a pool is one piece. */
export const FIELD = { f: (_x: number, _y: number): number => 0, up: (_x: number, _y: number): number => 0 };
export const LIFT = [0, 0.8, 1.8, 1.8, 3.75], ROWOF = [0, 1, 1, 2, 2];
export function light(x: number, y: number, z: number, nx: number, ny: number, nz: number, flat: boolean, what: number, free: (dx: number, dy: number, dz: number, far: number, things?: boolean) => boolean): [number, number] {
  got = said >= 0 ? said : z < -0.2 ? 0 : lightAt(x, y, z, nx, ny, nz, flat, free, what);
  got = mn(got, most); said = -1; most = 4;
  if (flat && got === 0 && z > -0.2 && inHole(x, y)) got = 1;
  // (ash in a fire's light is one pale piece: its drifts are told apart only where none falls)
  if (flat && got > 0 && A.S.m === ASH) A.S.v = 0;
  // (what the night itself gives: from above most, a little from the left)
  const amb = 0.5 + 0.45 * mx(0, 1 - ab(nz) * 2) + 1.5 * mx(0, nz) + 0.95 * mx(0, ny) - 0.3 * mx(0, nx) + 0.2 * mx(0, -ny);
  return [amb + (flat && got === 0 ? FIELD.f(x, y) : 0), LIFT[got] + (flat && got > 0 && got < 4 ? mn(1, FIELD.up(x, y)) : 0)];
}
export const takes = (): number => ROWOF[got];
export const lastLight = (): number => got;

// --- building at a wall ---
/** A WALL'S OWN MEASURE: u along it (from `c`), w out of it, z up. Told so, a thing stands the same at either of a room's two far walls, the one the other's mirror. */
export type Frame = { face: 'x' | 'y'; p: number; c: number; /** (how high the ground is it stands on) */ lift: number; T: (f: F3) => F3; B: (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number) => number[]; at: (u: number, w: number) => [number, number]; of: (x: number, y: number) => [number, number] };
export const frame = (face: 'x' | 'y', p: number, c: number, lift = 0): Frame => ({
  face, p, c, lift,
  T: face === 'y' ? (f) => (x, y, z) => f(x - c, y - p, z - lift) : (f) => (x, y, z) => f(y - c, x - p, z - lift),
  B: (u0, w0, z0, u1, w1, z1) => (face === 'y' ? [c + u0, p + w0, z0 + lift, c + u1, p + w1, z1 + lift] : [p + w0, c + u0, z0 + lift, p + w1, c + u1, z1 + lift]),
  at: (u, w) => (face === 'y' ? [c + u, p + w] : [p + w, c + u]),
  of: (x, y) => (face === 'y' ? [x - c, y - p] : [y - c, x - p]),
});
export type Obj = Parameters<typeof A.add>[0];
type More = { stand?: boolean; d?: number; v?: F3; paint?: (u: number, w: number, z: number, nu: number, nw: number, nz: number) => void; slice?: (u: number, w: number) => number; id?: number; ghost?: boolean };
/** A thing of a wall's: its shape, its stuff, its box, all in the wall's own measure; `d`: how deep it sorts, as u + w. */
export const part = (F: Frame, f: F3, m: number | F3, b: [number, number, number, number, number, number], q: More = {}): Obj => ({
  f: F.T(f), m: typeof m === 'number' ? m : F.T(m), box: F.B(...b), stand: q.stand, d: q.d === undefined ? undefined : F.c + F.p + q.d, v: q.v ? F.T(q.v) : undefined, ghost: q.ghost,
  slice: q.slice ? (x, y) => q.slice!(...F.of(x, y)) : undefined,
  paint: q.paint ? (x, y, z, nx, ny, nz) => { const [u, w] = F.of(x, y); if (F.face === 'y') q.paint!(u, w, z - F.lift, nx, ny, nz); else q.paint!(u, w, z - F.lift, ny, nx, nz); } : undefined,
});
export const put = (...a: Parameters<typeof part>): void => { A.add(part(...a)); };
/** Rivets in a row: how far (u, v) is from the nearest, `g` apart. */
export const rivet = (u: number, v: number, g: number): number => Math.hypot((ab((u / g + 400.5) % 1) - 0.5) * g, v);
