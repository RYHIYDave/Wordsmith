// THE GREAT FURNACE, floor 3 (the Stoker's): its colours, its light, and the small kit its rooms and his hall are built with (great_furnace.ts lays them).
//   THE LIGHT COMES OUT OF WHAT ONE SEES: a furnace's mouth in a wall throws a FAN over the floor (`fan`): white-gold at the sill, orange, deep ember, each step a
//   clean edge; whatever stands in it is lit from that side and throws its shadow away from it. A heap, a tub, a trough of coals lights a narrow rim round itself
//   (`rim`), two steps, no more. Nothing else gives light. Where none of it falls the place is soot and black iron.
import * as A from './solid/world';
import type { RGB, Stuff } from './solid/world';
import type { F3 } from './solid/shapes';
import { noise } from './solid/shapes';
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
/* (its low tones are brown: the light dies away into the floor, it does not end at a line) */
export const EMBER: RGB[] = [[30, 12, 18], [50, 20, 24], [84, 40, 36], [126, 72, 56], [176, 74, 36], [218, 98, 36], [244, 142, 58], [250, 176, 88], [255, 214, 138]];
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
export const dark = (): void => { washes = []; fans = []; rims = []; fcell = new Map(); rcell = new Map(); holes = new Set(); specks = new Set(); };
export const fanList = (): Fan[] => fans;
export const rimList = (): Rim[] => rims;
const over = <T>(m: Map<number, T[]>, q: T, x0: number, y0: number, x1: number, y1: number): void => { for (let j = Math.floor(y0); j <= y1; j++) for (let i = Math.floor(x0); i <= x1; i++) { const c = j * 4096 + i, l = m.get(c); if (l) l.push(q); else m.set(c, [q]); } };
export function fan(q: Fan): void {
  fans.push(q);
  const w = (q.half * 1.02 + q.far * q.wide) * 1.25 + 1, far = q.far * 1.1;
  if (q.face === 'y') over(fcell, q, q.c - w, q.p - 1, q.c + w, q.p + far + 1); else over(fcell, q, q.p - 1, q.c - w, q.p + far + 1, q.c + w);
}
export function rim(q: Rim): void { rims.push(q); over(rcell, q, q.x0 - q.r * 1.7, q.y0 - q.r * 1.7, q.x1 + q.r * 1.7, q.y1 + q.r * 1.7); }
/** A round one. */
export const glow = (x: number, y: number, z: number, own: number, r: number, k = 1): void => rim({ x0: x - own, y0: y - own, x1: x + own, y1: y + own, d: (a, b) => Math.hypot(a - x, b - y) - own, r, k, z });

/** HOW STRONG A FAN IS at a place: 1 at the sill, 0 where the last of it is gone. NO STENCIL: the fire looks out between the coals heaped on its sill, so it goes out over the
 *  floor in tongues, one long, its neighbour short, dark between two of them where a lump stands in its way; farther out it frays along its own rays and is gone in no line.
 *  `torn`: as it lies on a floor; else its calm body (what stands in it, and what the game asks: furnace_anew.gd has the same sum). */
export function fanAt(q: Fan, x: number, y: number, torn = true): number {
  const u = q.face === 'y' ? x - q.c : y - q.c, w = (q.face === 'y' ? y : x) - q.p;
  if (w < -0.6 || w > q.far * 1.1) return 0;
  const t = mx(0, w) / q.far, a = u / (q.half * 1.02 + mx(0, w) * q.wide), side = ab(a);
  if (side > 1.25) return 0;
  const sd = q.c * 1.7 + q.p * 0.9, lobe = noise(a * 2.3 + 20, sd + 3, 61) * 0.62 + noise(a * 5.2 + 40, sd + 9, 62) * 0.38, calm = (1 - 0.3 * side * side) * (1 - mx(0, side - 0.62) / 0.63);
  const reach = mx(0.12, (0.5 + 0.95 * (torn ? lobe : 0.5)) * calm);
  let v = 1 - t / reach;
  // (close to the sill it is whole from side to side)
  v = mx(v, 1 - mx(0, w) / (q.half * 1.5) - mx(0, side - 0.9) * 4);
  if (torn) {
    // (along its rays, straight out from the mouth: near the sill hardly, out at the end to shreds)
    const fray = mn(1, 0.12 + t * 1.5);
    v += fray * ((noise(a * 9 + 60, w * 0.13 + sd, 63) - 0.5) * 0.34 + (noise(a * 21 + 60, w * 0.22 + sd, 64) - 0.5) * 0.12 + (noise(x * 0.5 + 9, y * 0.5 + 9, 65) - 0.5) * 0.16);
    v -= mx(0, side - 0.7) * 0.9 * noise(w * 0.5 + 30, sd + (a < 0 ? 5 : 0), 66);
    // (and under the tongues the whole of it, faint: the room's air is warm as far as the fire sees)
    v = mx(v, 0.25 * (1 - t / 0.9) * (1 - side * side * 0.75) + (noise(x * 0.7 + 50, y * 0.7 + 50, 69) - 0.5) * 0.07 + (noise(a * 7 + 80, w * 0.2 + sd, 70) - 0.5) * 0.1 * fray);
  }
  return mx(0, mn(1, v));
}
/** Its steps (strength, light): white-gold, gold, orange, ember, deep ember, the last breath of it, brown. */
export const STEPS: [number, number][] = [[0.8, 4], [0.62, 3.5], [0.44, 3], [0.28, 2], [0.14, 1], [0.03, 0.5]];
const step = (v: number): number => { for (const [a, l] of STEPS) if (v > a) return l; return 0; };
/** How strong the light is on a dot, 0 to 4, by halves. */
type Free = (dx: number, dy: number, dz: number, far: number) => boolean;
export function lightAt(x: number, y: number, z: number, nx: number, ny: number, nz: number, flat: boolean, free: Free, what = 0): number {
  let best = 0;
  const c = Math.floor(y) * 4096 + Math.floor(x), stone = flat ? (FIELD.stone() - 0.5) : 0;
  for (const q of fcell.get(c) ?? []) {
    const e = fanAt(q, x, y, flat);
    // (stone by stone: one takes a little more of it than the next, most of all where there is little left)
    let l = e <= 0 ? 0 : step(e + stone * (e < 0.18 ? 0.025 : 0.05 + 0.09 * (1 - e)));
    if (l <= 0) continue;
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
    if (d > q.r * 1.7 || (what === 3 && !flat && d < 0.02)) continue; // (nothing is lit by what it is part of)
    // (on a wall or a thing beside it: as round as on the floor, and only on the side that looks to it)
    const e = flat ? d + ((noise(x * 0.9 + 70, y * 0.9 + 70, 67) - 0.5) * 0.9 + stone * 0.55) * q.r * mn(1, mx(0, d) / (q.r * 0.3)) : Math.hypot(mx(0, d), mx(0, z - q.z));
    if (e > q.r) continue;
    const l = mx(0.5, (e < q.r * 0.16 ? 2 : e < q.r * 0.4 ? 1 : 0.5) + (e < q.r * 0.66 ? q.k - 1 : mx(0, q.k - 1.5)));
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
let holes = new Set<number>(), specks = new Set<number>();
export function close(floor: (x: number, y: number) => boolean): void {
  const N = 8, M = 32768, lit = new Map<number, number>(), any: Free = () => true;
  const of = (i: number, j: number): number => { const k = j * M + i, was = lit.get(k); if (was !== undefined) return was; const x = (i + 0.5) / N, y = (j + 0.5) / N, v = !floor(x, y) ? 2 : lightAt(x, y, 0.05, 0, 0, 1, true, any) > 0 ? 1 : 0; lit.set(k, v); return v; };
  const seen = new Set<number>();
  for (const c of new Set([...fcell.keys(), ...rcell.keys()])) for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
    const i0 = (c % 4096) * N + a, j0 = Math.floor(c / 4096) * N + b;
    if (seen.has(j0 * M + i0) || of(i0, j0) !== 0) continue;
    const Q = [j0 * M + i0], part = new Set(Q);
    let light = 0, wall = 0;
    for (let n = 0; n < Q.length && Q.length <= 150; n++) { const i = Q[n] % M, j = Math.floor(Q[n] / M); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = of(i + x, j + y), k = (j + y) * M + i + x; if (v === 1) light++; else if (v === 2) wall++; else if (!part.has(k)) { part.add(k); Q.push(k); } } }
    for (const k of Q) seen.add(k);
    if (Q.length <= 150 && light > wall * 6) for (const k of Q) holes.add(k);
  }
  // (and no loose scraps of it: what has torn off and is smaller than a stride is gone)
  const done = new Set<number>();
  for (const [k0, v0] of [...lit]) {
    if (v0 !== 1 || done.has(k0)) continue;
    const Q = [k0], part = new Set(Q);
    for (let n = 0; n < Q.length && Q.length <= 420; n++) { const i = Q[n] % M, j = Math.floor(Q[n] / M); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (j + y) * M + i + x; if (of(i + x, j + y) === 1 && !part.has(k)) { part.add(k); Q.push(k); } } }
    for (const k of Q) done.add(k);
    if (Q.length <= 420) for (const k of Q) specks.add(k);
  }
}
const inSpeck = (x: number, y: number): boolean => specks.size > 0 && specks.has(Math.floor(y * 8) * 32768 + Math.floor(x * 8));
const inHole = (x: number, y: number): boolean => { if (!holes.size) return false; const i = Math.floor(x * 8), j = Math.floor(y * 8); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (holes.has((j + b) * 32768 + i + a)) return true; return false; };
export const holeCount = (): number => holes.size;
/** (what the last dot got: `light` is asked before `takes`; `lit`: a thing that knows its own light says it as it is painted) */
let got = 0, said = -1, most = 4;
export const lit = (l: number): void => { said = l; };
/** (or no more than this: a coal stays a coal in the brightest light) */
export const cap = (l: number): void => { most = l; };
/** How the floor's own tone goes where no light falls: large calm fields, stone by stone (great_furnace.ts); in the light there are none: a pool is one piece. */
export const FIELD = { f: (_x: number, _y: number): number => 0, up: (_x: number, _y: number): number => 0, stone: (): number => 0.5 };
/** (by halves of a step: 0, 0.5, 1 ... 4) */
export const LIFT = [0, 0, 0.8, 1.3, 1.8, 1.3, 1.8, 2.75, 3.75], ROWOF = [0, 1, 1, 1, 1, 2, 2, 2, 2];
export function light(x: number, y: number, z: number, nx: number, ny: number, nz: number, flat: boolean, what: number, free: (dx: number, dy: number, dz: number, far: number, things?: boolean) => boolean): [number, number] {
  got = said >= 0 ? said : z < -0.2 ? 0 : lightAt(x, y, z, nx, ny, nz, flat, free, what);
  got = mn(got, most); said = -1; most = 4;
  got = mx(0, Math.round(got * 2) / 2);
  if (flat && got > 0 && got <= 1 && inSpeck(x, y)) got = 0;
  if (flat && got === 0 && z > -0.2 && inHole(x, y)) got = 0.5;
  // (ash takes the light a step calmer than stone does)
  if (flat && got > 0 && A.S.m === ASH) A.S.v = A.S.v * 0.7 - 0.25;
  // (what the night itself gives: from above most, a little from the left)
  const amb = 0.5 + 0.45 * mx(0, 1 - ab(nz) * 2) + 1.5 * mx(0, nz) + 0.95 * mx(0, ny) - 0.3 * mx(0, nx) + 0.2 * mx(0, -ny);
  return [amb + (flat && got === 0 ? FIELD.f(x, y) : 0), LIFT[got * 2] + (flat && got > 0 && got < 4 ? mn(1, FIELD.up(x, y)) : 0)];
}
export const takes = (): number => ROWOF[got * 2];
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
