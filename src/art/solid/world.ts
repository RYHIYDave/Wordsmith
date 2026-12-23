// A PLACE MADE SOLID, UNDER ONE LIGHT. This file knows no place: a floor's own map (layout.json) becomes walls and ground one can walk
// round, things are stood on it (`add`), and every dot of the picture is found by following the eye's line till it meets one (`look`).
//   THE LIGHT comes from the upper left, outside. What it passes is a mask on the floor's own plane (openings.ts, `light`): a dot is lit if,
//     followed down the light's way, it lands in an open piece of the mask, and nothing solid stands between it and the light. So every bar,
//     branch, pillar and wall throws a sharp shadow, and none of them is drawn.
//   THE AIR in the light is seen: how much of it lies on the eye's line, in two flat steps.
//   THE NUMBERS: a dot is one byte: its stuff and warmth x 9 + its tone + 1; 0 is nothing (what lies beyond is seen there). tones.png holds
//     the colours, one row for the night and one for the day.
//   A PLACE gives its stuffs (`colours`), how its floor and walls are worked (`Skin`), and its things (king_tomb.ts is the model of one).
//   Units: a tile is 1; a height of 1 is ZPX dots. A dot (sx, sy) is what is at ((x - y) * 32, (x + y) * 16 - z * ZPX).
import { h2, noise } from './shapes';
import type { F3 } from './shapes';

export const ZPX = 39.2;
export const K = ZPX / 32; // x and y gained for each unit of height along the eye's line
/** The light's way over the floor for each unit it falls: to the lower right. */
export let AX = 1.25, AY = -0.52;
export let LX = 0, LY = 0, LZ = 1; // toward it
/** Where the eye's line begins and the foot of everything; how high walls and the light's own way are asked after. */
export let TOP = 5.3, FOOT = -5.2;
let HIGH = 4.7, CEIL = 4.9;
/** The light of a place, before anything else is said of it: its way over the floor for each unit it falls; how high the place goes, how deep. */
export function setLight(ax = 1.25, ay = -0.52, top = 5.3, foot = -5.2): void {
  AX = ax; AY = ay; TOP = top; FOOT = foot;
  HIGH = top === 5.3 ? 4.7 : top - 0.6; CEIL = top === 5.3 ? 4.9 : top - 0.4;
  const l = Math.hypot(AX, AY, 1), b = Math.hypot(K + AX, K + AY);
  LX = -AX / l; LY = -AY / l; LZ = 1 / l;
  BX = -(K + AY) / b; BY = (K + AX) / b;
}
/** How high a level of raised ground stands (the game's own: floor_map.gd LEDGE_H, 24 dots). */
export const RAISE = 24 / ZPX;
const NN = Math.sqrt(2 * K * K + 1), EX = -K / NN, EY = -K / NN, EZ = -1 / NN;
const mx = Math.max, mn = Math.min, ab = Math.abs;
let BX = 0, BY = 0; // (across the shafts in the air)
setLight();

// --- the colours ---
export type RGB = [number, number, number];
/** A stuff: nine tones, dark to light; `warm`: it has two more rows for a torch's light on it. */
export type Stuff = { tones: RGB[]; warm?: boolean; steady?: boolean }; // (steady: it burns: no cloud dims it)
let ROW: number[][] = [];
export let NIGHT: RGB[] = [];
export let DAY: RGB[] = [];
/** An open place: the same dots while a cloud is before the light (what was lit falls back, a torch's warmth stays), by night and by day. */
export let CLOUD: RGB[] = [], CLOUD_DAY: RGB[] = [];
/** The place's colours: its stuffs, a torch's own ramp, and what the day makes of a tone. */
export function colours(stuffs: Stuff[], torch: RGB[], day: (c: RGB, tone: number, stuff: number) => RGB): void {
  ROW = []; NIGHT = [[0, 0, 0]]; DAY = [[0, 0, 0]]; CLOUD = [[0, 0, 0]]; CLOUD_DAY = [[0, 0, 0]];
  stuffs.forEach((s, m) => {
    ROW[m] = [];
    for (let w = 0; w < 3; w++) {
      if (!s.warm && w) { ROW[m][w] = ROW[m][0]; continue; }
      ROW[m][w] = NIGHT.length;
      const k = [0, 0.3, 0.76][w], base = s.tones[4], g = (base[0] + base[1] + base[2]) / 330;
      const mix = (c: RGB, i: number): RGB => [0, 1, 2].map((q) => Math.round(mn(255, c[q] * (1 - k) + torch[i][q] * (0.75 + 0.25 * g) * k))) as RGB;
      s.tones.forEach((c, i) => { NIGHT.push(mix(c, i)); DAY.push(mix(day(c, i, m), i)); });
      const keep = s.warm ? [0.26, 0.5, 0.8][w] : 0.26, at = ROW[m][w];
      for (const [from, to] of [[NIGHT, CLOUD], [DAY, CLOUD_DAY]]) s.tones.forEach((_, i) => {
        const t = i < 4 || s.steady ? i : 4 + (i - 4) * keep, a = Math.floor(t), b = mn(8, a + 1);
        to.push([0, 1, 2].map((q) => Math.round(from[at + a][q] * (1 - t + a) + from[at + b][q] * (t - a))) as RGB);
      });
    }
  });
  if (NIGHT.length > 256) throw new Error(`too many colours: ${NIGHT.length}`);
}
export const rowOf = (m: number, w = 0): number => ROW[m][w];

// --- the place ---
export type Layout = { w: number; h: number; tiles: number[]; cut: number[]; height: number[]; stair: number[]; walk: number[]; doors: any[]; rooms: any[]; props: any[]; stairs: any[]; ways: any };
/** What a skin says of a dot: its stuff, how much lighter or darker its own working makes it, how it shines; `water`: under water (1 its edge). */
export const S = { m: 0, v: 0, gloss: 0, water: 9, lit: -1 };
export type Skin = {
  water: number; mist: number;
  floor: (x: number, y: number, i: number, j: number) => void;
  /** A wall, the ground's foot, or anything of a stuff in `worked`: `u` along it (NaN where it is not flat). */
  stone: (x: number, y: number, z: number, u: number, nx: number, ny: number, nz: number, what: number) => void;
  worked: number[];
  other: (m: number, x: number, y: number, z: number, nz: number) => void;
  /** Rings on the water. */
  ripple: (x: number, y: number) => number;
  /** An open place: the light falls everywhere nothing stands in its way (no openings, no shafts in the air); the sky's tone in its water. */
  sky?: (x: number, y: number, rip: number) => number;
  /** The shape of a wall's head at tile c (p: how far outside the wall's side; h: its height); flat if not told. */
  head?: (c: number, x: number, y: number, z: number, p: number, h: number) => number;
  /** How the foot of it all is lost below (k: 0 at the ground, 1 at FOOT): a tone of the mist, -1 nothing there, 9 as it is. */
  foot?: (k: number, x: number, y: number, z: number, nx: number) => number;
  /** Where the air in the light is seen (a place whose light comes in by windows: only within its walls). */
  air?: (x: number, y: number) => boolean;
  /** Where its light may fall at all (not on what is outside such a place, nor on the heads of walls cut off for the eye). */
  within?: (x: number, y: number, z: number) => boolean;
  /** A PLACE WITHOUT WALLS (the fen): how high its ground is anywhere, in place of the map's tiles: ragged, sloping, going down under the water. */
  land?: (x: number, y: number) => number;
  /** WATER ONE SEES INTO: how high it stands, and the number of a dot of it: what lies under it there (its stuff, its tone, how deep; null: nothing
   *  near), what stands mirrored in it (a tone, -1 nothing), whether a shadow lies on it. 0: the open water, which Godot paints itself. */
  sea?: { z: number; dot: (x: number, y: number, under: { m: number; tone: number; deep: number } | null, mirror: number, shade: boolean, sx: number, sy: number) => number };
  /** How much a dot takes of a light that moves (0 to 2: its stuff's own row, `warm`), in place of the torches' warmth. */
  takes?: (x: number, y: number, z: number, nx: number, ny: number, nz: number, m: number) => number;
};
let skin: Skin;
export type Obj = { f: F3; m: number | F3; x0: number; y0: number; x1: number; y1: number; z0: number; z1: number; stand: boolean; d: number; id: number; lampSafe: boolean; tag: number };
type Carve = { f: F3; x0: number; y0: number; x1: number; y1: number };
export type Lamp = { x: number; y: number; z: number; r: number; k: number; dark: boolean }; // (dark: light with no flame to be seen)
export type Opening = { x0: number; y0: number; x1: number; y1: number; f: (x: number, y: number) => boolean; hull: (x: number, y: number) => boolean };

export let W = 0, H = 0;
let kind: Uint8Array, cut: Uint8Array, raised: Uint8Array, stair: Uint8Array;
let wh: Float32Array, tall: Uint8Array;
let well: { x0: number; y0: number; x1: number; y1: number; down: 'x' | 'y'; deep: number } | null = null;
let objs: Obj[] = [], carves: Carve[] = [], lamps: Lamp[] = [], openings: Opening[] = [];
let cells: Obj[][] = [], ccells: Carve[][] = [], lcells: Lamp[][] = [];
const NONE: Obj[] = [], NOC: Carve[] = [], NOL: Lamp[] = [];

export const kindAt = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? 0 : kind[j * W + i]);
export const isFloor = (i: number, j: number): boolean => kindAt(i, j) === 1;
export const cutAt = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? 0 : cut[j * W + i]);
export const raisedAt = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < W && j < H && raised[j * W + i] === 1;
export const wallHeight = (i: number, j: number): number => wh[j * W + i];
export const isTall = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < W && j < H && tall[j * W + i] === 1;

/** The map laid out (`high`: a place that says itself how high each wall is, and whether nobody can stand behind it): `low` as high as a wall stands that he may be behind, `fallen(i, j, along, line)` how high it is where it has nothing but the deep before it. */
export function begin(L: Layout, sk: Skin, low = 2, fallen: (i: number, j: number, along: number, line: number) => number = () => low, high?: (i: number, j: number) => [number, boolean]): void {
  skin = sk;
  // (twelve tiles more past its far edges, so that what stands there has room for its foot)
  W = L.w + 12; H = L.h + 12;
  const wide = (a: number[] | null): Uint8Array => { const o = new Uint8Array(W * H); if (a) for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) o[j * W + i] = a[j * L.w + i]; return o; };
  kind = wide(L.tiles); cut = wide(L.cut); raised = wide(L.height); stair = wide(L.stair);
  wh = new Float32Array(W * H); tall = new Uint8Array(W * H);
  objs = []; carves = []; lamps = []; openings = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const c = j * W + i;
    if (kind[c] !== 2 && !cut[c]) continue;
    if (high) { const [h, t] = high(i, j); wh[c] = h; tall[c] = t ? 1 : 0; continue; }
    let k = 1;
    for (; k <= 6; k++) if (isFloor(i - k, j - k) || isFloor(i - k, j - k + 1) || isFloor(i - k + 1, j - k)) break;
    const h = k >= 6 ? 3.9 : k >= 5 ? 3.1 : low;
    tall[c] = h > low ? 1 : 0;
    wh[c] = h > low ? h + (Math.floor(noise(i * 0.55, j * 0.55, 5) * 3) - 1) * 0.42 : h;
    if (h <= low && (isFloor(i - 1, j) || isFloor(i, j - 1))) {
      let open = true;
      for (let q = 1; q <= 7 && open; q++) for (let s = -2; s <= 2; s++) if (kindAt(i + q + (s > 0 ? s : 0), j + q + (s < 0 ? -s : 0)) || (isFloor(i - 1, j) && kindAt(i + q, j)) || (isFloor(i, j - 1) && kindAt(i, j + q))) { open = false; break; }
      if (open) wh[c] = fallen(i, j, isFloor(i - 1, j) ? j : i, isFloor(i - 1, j) ? i : j + 1000);
    }
  }
}
/** Every straight run of tall wall, seen from its room: face 'y' looks to the lower left (its line y = p, along x), 'x' to the lower right. */
export function faces(f: (face: 'x' | 'y', p: number, a: number, b: number) => void): void {
  const run = (i: number, j: number, face: 'x' | 'y'): boolean => i >= 0 && j >= 0 && i < W && j < H && tall[j * W + i] === 1 && kind[j * W + i] === 2 && !cut[j * W + i] && (face === 'y' ? isFloor(i, j + 1) : isFloor(i + 1, j));
  for (const face of ['x', 'y'] as const) for (let o = 0; o < (face === 'y' ? H : W); o++) for (let q = 0; q < (face === 'y' ? W : H); q++) {
    const is = (n: number): boolean => (face === 'y' ? run(n, o, 'y') : run(o, n, 'x'));
    if (!is(q)) continue;
    let e = q;
    while (is(e)) e++;
    f(face, o + 1, q, e);
    q = e;
  }
}
/** A shape told (u along a wall, w out of it, z up) put on the face at `p`; and its box. */
export const onFace = (face: 'x' | 'y', p: number) => (f: F3): F3 => (face === 'y' ? (x, y, z) => f(x, y - p, z) : (x, y, z) => f(y, x - p, z));
export const faceBox = (face: 'x' | 'y', p: number, u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] =>
  face === 'y' ? [u0, p + w0, z0, u1, p + w1, z1] : [p + w0, u0, z0, p + w1, u1, z1];

/** A thing stood in the place (`tag`: a mark Godot is told of its piece; `id`: a wall's tile + 1, whose piece it then is part of): its shape, its stuff, the box it is in. `stand`: he can be behind it (it is a piece of its own, sorted by d);
 *  otherwise it is of the ground's picture. `lampSafe`: a torch's light goes past it (what holds the torch). */
export function add(o: { f: F3; m: Obj['m']; box: number[]; stand?: boolean; d?: number; lampSafe?: boolean; tag?: number; id?: number }): Obj {
  const [x0, y0, z0, x1, y1, z1] = o.box;
  const q: Obj = { f: o.f, m: o.m, x0, y0, z0, x1, y1, z1, stand: !!o.stand, d: o.d ?? (x0 + y0 + x1 + y1) / 2, id: o.id ?? objs.length + 1 + W * H, lampSafe: !!o.lampSafe, tag: o.tag ?? 0 };
  objs.push(q);
  return q;
}
/** A hollow cut in the walls. */
export const carve = (f: F3, b: number[]): void => { carves.push({ f, x0: b[0], y0: b[1], x1: b[3], y1: b[4] }); };
export const lamp = (x: number, y: number, z: number, r = 3.4, k = 1, dark = false): void => { lamps.push({ x, y, z, r, k, dark }); };
export const lampList = (): Lamp[] => lamps;
export const open = (o: Opening): void => { openings.push(o); };
export const objsNow = (): Obj[] => objs;
export const openingsNow = (): Opening[] => openings;
export const shut = (x0: number, y0: number, x1: number, y1: number): void => { openings = openings.filter((h) => { const x = (h.x0 + h.x1) / 2, y = (h.y0 + h.y1) / 2; return x < x0 || x > x1 || y < y0 || y > y1; }); };

const over = (b: { x0: number; y0: number; x1: number; y1: number }, g: number, f: (c: number) => void): void => {
  for (let j = mx(0, Math.floor(b.y0 - g)); j <= mn(H - 1, Math.floor(b.y1 + g)); j++) for (let i = mx(0, Math.floor(b.x0 - g)); i <= mn(W - 1, Math.floor(b.x1 + g)); i++) f(j * W + i);
};
const MG = 32;
let mask: Uint8Array, mw = 0, mh = 0; // (1 open; 2 the air's shafts: within an opening's own edge, cut into blades)
/** All stood and all openings known: the lists by tile, and the light's mask (32 to a tile). */
export function seal(): void {
  cells = Array.from({ length: W * H }, () => NONE); ccells = Array.from({ length: W * H }, () => NOC); lcells = Array.from({ length: W * H }, () => NOL);
  for (const o of objs) over(o, 0.9, (c) => { if (cells[c] === NONE) cells[c] = []; cells[c].push(o); });
  for (const o of carves) over(o, 0.1, (c) => { if (ccells[c] === NOC) ccells[c] = []; ccells[c].push(o); });
  for (const l of lamps) over({ x0: l.x - l.r, y0: l.y - l.r, x1: l.x + l.r, y1: l.y + l.r }, 0, (c) => { if (lcells[c] === NOL) lcells[c] = []; lcells[c].push(l); });
  idle = null;
  if (skin.land) {
    // (a wide place, most of it nothing: how many tiles off the nearest is that holds anything, so that a line goes over it in few steps)
    const q = new Uint8Array(W * H).fill(200);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let any = cells[j * W + i] !== NONE; for (let b = 0; b <= 1 && !any; b++) for (let a = 0; a <= 1; a++) if (skin.land(i + a, j + b) > -4) any = true; if (any) q[j * W + i] = 0; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (const [a, b] of [[-1, 0], [-1, -1], [0, -1], [1, -1]]) if (i + a >= 0 && i + a < W && j + b >= 0) q[j * W + i] = mn(q[j * W + i], q[(j + b) * W + i + a] + 1);
    for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) for (const [a, b] of [[1, 0], [1, 1], [0, 1], [-1, 1]]) if (i + a >= 0 && i + a < W && j + b < H) q[j * W + i] = mn(q[j * W + i], q[(j + b) * W + i + a] + 1);
    idle = q;
  }
  if (skin.sky) return;
  mw = W * MG; mh = H * MG; mask = new Uint8Array(mw * mh);
  for (const h of openings) for (let j = mx(0, Math.floor(h.y0 * MG)); j < mn(mh, h.y1 * MG); j++) for (let i = mx(0, Math.floor(h.x0 * MG)); i < mn(mw, h.x1 * MG); i++)
  {
    const x = (i + 0.5) / MG, y = (j + 0.5) / MG;
    if (!(mask[j * mw + i] & 1) && h.f(x, y)) mask[j * mw + i] |= 1;
    if (!(mask[j * mw + i] & 2) && h.hull(x, y) && blade(x, y, h)) mask[j * mw + i] |= 2;
  }
}
/** The shaft in the air is cut into broad blades that run the way it falls on the screen, dark between them: straight edges, whatever stands there. */
function blade(x: number, y: number, o: Opening): boolean {
  const mid = (o.x0 + o.x1) / 2 * BX + (o.y0 + o.y1) / 2 * BY, r = (o.x1 - o.x0) / 3, c = (x * BX + y * BY - mid) / r; // (-1 to 1 across it)
  const s = h2(Math.round(o.x0 * 7), Math.round(o.y0 * 7), 77) * 0.12;
  return (c > -0.74 && c < -0.42 + s) || (c > -0.24 + s && c < 0.3) || (c > 0.44 && c < 0.62 + s);
}
const passes = (x: number, y: number, z: number): number => {
  if (skin.sky) return 1;
  const i = Math.floor((x + AX * z) * MG), j = Math.floor((y + AY * z) * MG);
  return i < 0 || j < 0 || i >= mw || j >= mh ? 0 : mask[j * mw + i] & 1;
};
const within = (x: number, y: number): number => { const i = Math.floor(x * MG), j = Math.floor(y * MG); return i < 0 || j < 0 || i >= mw || j >= mh ? 0 : mask[j * mw + i] >> 1; };
/** The things `L` stood in the place only while `f` runs (a door's leaf at one of its steps); `only`: a dot that is none of theirs is nothing. */
export function withThings<T>(L: Parameters<typeof add>[0][], f: () => T): T {
  const n = objs.length, put: number[] = [];
  only = new Set();
  for (const q of L) { const o = add(q); only.add(o.id); over(o, 0.9, (c) => { if (cells[c] === NONE) cells[c] = []; cells[c].push(o); put.push(c); }); }
  const r = f();
  for (const c of put.reverse()) cells[c].pop();
  objs.length = n; only = null;
  return r;
}
let only: Set<number> | null = null;
/** A stairwell open in the floor while `f` runs: steps of `deep` going down along x or y; a dot outside it is nothing. */
export function withWell<T>(q: NonNullable<typeof well>, f: () => T): T { well = q; const r = f(); well = null; return r; }

// --- the ground ---
/** How high the ground is at a place on tile c (steps where there is a stair: 1 rises toward -y, 2 toward -x). */
function groundOf(c: number, fx: number, fy: number): number {
  if (well) {
    const x = (c % W) + fx, y = Math.floor(c / W) + fy;
    if (x > well.x0 && x < well.x1 && y > well.y0 && y < well.y1) return -well.deep * (Math.floor(((well.down === 'x' ? x - well.x0 : y - well.y0) - 0.06) / 0.36) + 1);
  }
  const st = stair[c];
  if (st) return (RAISE * mn(4, Math.floor((1 - (st === 1 ? fy : fx)) * 4) + 1)) / 4 - RAISE / 8;
  return raised[c] ? RAISE : 0;
}
export const groundAt = (x: number, y: number): number => { const i = Math.floor(x), j = Math.floor(y); return isFloor(i, j) ? groundOf(j * W + i, x - i, y - j) : 0; };

// --- how far the nearest thing is ---
let idle: Uint8Array | null = null;
let hit: Obj | null = null, hitTile = -1, hitWhat = 0; // 1 the ground and its foot, 2 a wall, 3 a thing
let lampsAway = false;
function part(i: number, j: number, x: number, y: number, wall: boolean): number {
  const c = cut[j * W + i], fx = x - i, fy = y - j;
  let d = mx(ab(fx - 0.5), ab(fy - 0.5)) - 0.5;
  if (c && (wall || kind[j * W + i] !== 1)) {
    const s = c === 1 || c === 5 ? fx + fy - 1 : c === 2 || c === 6 ? 1 - fx - fy : c === 4 || c === 8 ? fy - fx : fx - fy;
    d = mx(d, s * 0.7071);
  }
  return d;
}
function near(x: number, y: number, z: number, ground: boolean): number {
  const i = Math.floor(x), j = Math.floor(y);
  hit = null; hitWhat = 0;
  if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1) return 0.9;
  const here = j * W + i;
  if (idle && idle[here] > 2) return idle[here] - 1;
  let d = 0.9;
  const kh = skin.land ? 1 : kind[here] || cut[here] ? part(i, j, x, y, kind[here] !== 1) : 1;
  if (skin.land) {
    const e = z - skin.land(x, y);
    if (e < 1.6) { d = mn(d, e * 0.62); hitWhat = 1; hitTile = here; }
  } else if (kh <= 0) {
    d = mn(d, z - groundOf(here, x - i, y - j)); hitWhat = 1; hitTile = here;
    if (well && z < 0.4 && x > well.x0 - 1 && x < well.x1 + 1 && y > well.y0 - 1 && y < well.y1 + 1) {
      // (the well's own sides, and its next step up)
      const side = mx(z, -mx(well.x0 - x, x - well.x1, well.y0 - y, y - well.y1));
      if (x > well.x0 && x < well.x1 && y > well.y0 && y < well.y1) {
        const s = well.down === 'x' ? x - well.x0 : y - well.y0, n = Math.floor((s - 0.06) / 0.36), up = mx(z + well.deep * n, s - 0.06 - n * 0.36);
        d = mn(d, side, up);
      }
    }
    if (z < RAISE + 0.9) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const c = here + b * W + a;
      if (!raised[c] && !stair[c]) continue;
      if (stair[c]) {
        // (its steps, each a box)
        for (let q = 0; q < 4; q++) {
          const u = stair[c] === 1 ? y - j - b : x - i - a, v = stair[c] === 1 ? x - i - a : y - j - b;
          const e = mx(ab(v - 0.5) - 0.5, ab(u - (3.5 - q) / 4) - 0.125, z - (RAISE * (q + 1)) / 4 + RAISE / 8);
          if (e < d) { d = e; hitTile = c; }
        }
        continue;
      }
      const e = mx(part(i + a, j + b, x, y, false), z - RAISE);
      if (e < d) { d = e; hitTile = c; }
    }
  } else for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const c = here + b * W + a;
    if (!kind[c] && !cut[c]) continue;
    const e = mx(part(i + a, j + b, x, y, kind[c] !== 1), z - (raised[c] ? RAISE : 0), FOOT - z);
    if (e < d) { d = e; hitWhat = 1; hitTile = c; }
  }
  if (z < HIGH && !skin.land) {
    let dw = 9, tw = -1;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const c = here + b * W + a, h = wh[c];
      if (h === 0 || (ground && !tall[c])) continue;
      const p = part(i + a, j + b, x, y, true);
      let e = mx(p, z - h);
      if (skin.head) e = skin.head(c, x, y, z, p, h);
      else if (h < 1.9) e = brokenWall(i + a, j + b, x, y, z, p, h);
      else if (!tall[c]) e = mn(e, mx(p - 0.05, ab(z - h + 0.07) - 0.07));
      if (e < dw) { dw = e; tw = c; }
    }
    if (dw < 0.7) for (const c of ccells[here]) { const e = -c.f(x, y, z); if (e > dw) dw = e; }
    if (dw < d) { d = dw; hitWhat = 2; hitTile = tw; }
  }
  const L = cells[here];
  for (let q = 0; q < L.length; q++) {
    const o = L[q];
    if ((ground && o.stand) || (lampsAway && o.lampSafe)) continue;
    const e0 = mx(o.x0 - x, x - o.x1, o.y0 - y, y - o.y1, o.z0 - z, z - o.z1);
    if (e0 > 0.25) { if (e0 < d) { d = e0; hitWhat = 3; hit = o; } continue; }
    const e = o.f(x, y, z);
    if (e < d) { d = e; hitWhat = 3; hit = o; }
  }
  return d;
}
/** A wall that has fallen: what is left of its courses, block by block. */
function brokenWall(i: number, j: number, x: number, y: number, z: number, p: number, h: number): number {
  let d = 9;
  for (let q = 0; q < 4; q++) {
    const u = i + 0.25 + 0.5 * (q & 1), v = j + 0.25 + 0.5 * (q >> 1), r = h2(i * 2 + (q & 1), j * 2 + (q >> 1), 41);
    const top = h < 0.1 ? (r < 0.5 ? 0 : r < 0.75 ? 0.24 : 0.5) : 0.5 * Math.round(1 + r * 2);
    if (top) d = mn(d, mx(ab(x - u) - 0.24, ab(y - v) - 0.24, z - top + (x - u) * (r - 0.5) * 0.3));
  }
  return mx(d, p);
}
let mt = 0;
function march(x: number, y: number, z: number, dx: number, dy: number, dz: number, far: number, ground: boolean): boolean {
  let t = 0;
  for (let n = 0; n < 220 && t < far; n++) {
    const d = near(x + dx * t, y + dy * t, z + dz * t, ground);
    if (d < 0.0035) { mt = t; return true; }
    t += mx(d * 0.92, 0.0035);
  }
  return false;
}
/** How high the topmost thing over a place is (-9: nothing). */
export const topAt = (x: number, y: number): number => (march(x, y, TOP, 0, 0, -1, TOP + 1, false) ? TOP - mt : -9);
/** Whether the light falls on this place. */
export function sees(x: number, y: number, z: number, nx: number, ny: number, nz: number): boolean {
  if (!passes(x, y, z) || (skin.within && !skin.within(x, y, z))) return false;
  const px = x + nx * 0.02 + LX * 0.012, py = y + ny * 0.02 + LY * 0.012, pz = z + nz * 0.02 + LZ * 0.012;
  return !march(px, py, pz, LX, LY, LZ, mx(0.1, (CEIL - pz) / LZ), false);
}

// --- a dot ---
/** What a dot is: its number (0 nothing), whether it stands, whose it is and how deep it sorts. */
export type Dot = { c: number; stand: boolean; id: number; d: number; tag: number };
const out: Dot = { c: 0, stand: false, id: 0, d: 0, tag: 0 };
/** The mark of a wall's tile (0 none), for a place that hides some of its walls. */
export let tagOf: (c: number) => number = () => 0;
export const setTags = (f: (c: number) => number): void => { tagOf = f; };
const par = (sx: number, sy: number): number => (sx + sy) & 1;
const tone = (v: number, sx: number, sy: number): number => { const i = Math.floor(v); return mx(0, mn(8, v - i > 0.45 + 0.1 * par(sx, sy) ? i + 1 : i)); };
const pack = (m: number, w: number, v: number, sx: number, sy: number): number => ROW[m][w] + tone(v, sx, sy);

/** The eye's line of the dot (sx, sy), from high up down to the foot of everything. `ground`: only what lies or can never hide him. */
export function look(sx: number, sy: number, ground: boolean): Dot {
  const s = (sy + 0.5 + ZPX * TOP) / 16, d = (sx + 0.5) / 32, x = (s + d) / 2, y = (s - d) / 2;
  out.c = 0; out.stand = false; out.id = 0;
  if (!march(x, y, TOP, EX, EY, EZ, (TOP - FOOT) * NN, ground)) {
    if (skin.sea && !only) out.c = sea(x, y, false, ground, sx, sy);
    return out;
  }
  const t = mt, px = x + EX * t, py = y + EY * t, pz = TOP + EZ * t;
  near(px, py, pz, ground);
  if (skin.sea && pz < skin.sea.z) { if (!only) out.c = sea(x, y, true, ground, sx, sy); return out; }
  const what = hitWhat, o = hit, tile = hitTile;
  if (only && !(what === 3 && only.has(o!.id))) return out;
  if (well && !(what === 1 && px > well.x0 - 0.02 && px < well.x1 + 0.02 && py > well.y0 - 0.02 && py < well.y1 + 0.02 && pz < -0.01)) return out;
  out.stand = what === 3 ? o!.stand : what === 2 ? !tall[tile] : false;
  out.id = what === 3 ? o!.id : tile + 1;
  out.d = what === 3 ? o!.d : (tile % W) + Math.floor(tile / W) + 1;
  out.tag = what === 3 ? o!.tag : what === 2 ? tagOf(tile) : 0;
  out.c = shade(px, py, pz, what, o, ground, sx, sy, false);
  return out;
}

function shade(px: number, py: number, pz: number, what: number, o: Obj | null, ground: boolean, sx: number, sy: number, mirrored: boolean): number {
  const e = 0.011;
  let nx = near(px + e, py, pz, ground) - near(px - e, py, pz, ground), ny = near(px, py + e, pz, ground) - near(px, py - e, pz, ground), nz = near(px, py, pz + e, ground) - near(px, py, pz - e, ground);
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl; ny /= nl; nz /= nl;
  const up = nz > 0.75, flat = what === 1 && up && (skin.land ? pz > skin.sea!.z : pz > -0.05);
  S.v = 0; S.gloss = 0; S.water = 9; S.lit = -1;
  S.m = what === 3 ? (typeof o!.m === 'number' ? o!.m : o!.m(px, py, pz)) : skin.worked[what === 2 ? 0 : 1];
  if (flat) {
    skin.floor(px, py, Math.floor(px), Math.floor(py));
    if (S.water < 1 && !mirrored) return water(px, py, S.water, sx, sy, ground);
  } else if (skin.worked.includes(S.m)) {
    const u = what === 3 ? NaN : ab(nx) > 0.9 ? py : ab(ny) > 0.9 ? px : ab(nx) > 0.5 && ab(ny) > 0.5 ? (nx * ny > 0 ? (px - py) * 0.7071 : (px + py) * 0.7071) : NaN;
    skin.stone(px, py, pz, u, nx, ny, nz, what);
  } else skin.other(S.m, px, py, pz, nz);
  // edges and hollows, from the shape itself: an edge catches light, a hollow holds the dark
  const r1 = 0.055, c1 = near(px + nx * r1, py + ny * r1, pz + nz * r1, ground) / r1, r2 = 0.24, c2 = near(px + nx * r2, py + ny * r2, pz + nz * r2, ground) / r2;
  let ao = mn(1, 0.42 + 0.58 * mn(1, c1 * 0.45 + c2 * 0.62));
  if (flat) ao = mn(ao, 0.5 + 0.5 * mn(1, (near(px, py, pz + 0.62, ground) / 0.62) * 1.05));
  const edge = flat ? 0 : mx(0, 1 + near(px - nx * 0.045, py - ny * 0.045, pz - nz * 0.045, ground) / 0.045 - 0.12);
  // what the night itself gives: from above and from the left most
  const amb = 0.68 + 1.35 * mx(0, nz) + 0.95 * mx(0, ny) - 0.35 * mx(0, nx) + 0.25 * mx(0, -ny);
  let v = (S.v * 0.8 + amb + edge * 1.1) * ao + 0.25;
  // THE LIGHT
  const face = nx * LX + ny * LY + nz * LZ, lit = face > 0.02 && !(well && pz < -0.02) && sees(px, py, pz, nx, ny, nz);
  if (lit) v = S.lit >= 0 ? S.lit : v + (flat ? 2 : 2) + 2.85 * Math.sqrt(face) + S.gloss * 0.9;
  else if (!flat && !skin.sky) {
    // (thrown back up from the floor it falls on)
    let n0 = 0;
    for (const [a, b] of BACK) n0 += passes(px + a + nx * 0.8, py + b + ny * 0.8, 0);
    v += n0 * 0.13 * (pz < 2.4 ? 1 : 0.4);
  }
  // THE TORCHES
  let warm = 0;
  for (const l of lcells[Math.floor(py) * W + Math.floor(px)] ?? NOL) {
    const ax = l.x - px, ay = l.y - py, az = l.z - pz, q = Math.hypot(ax, ay, az);
    if (q > l.r) continue;
    let k = ((l.k * 3.6 * mx(0, 0.18 + (0.82 * (ax * nx + ay * ny + az * nz)) / q)) / (1 + (q * q) / 1.1)) * mn(1, (l.r - q) / 0.9);
    if (k > 0.25 && q > 0.45) { lampsAway = true; if (march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, q - 0.35, ground)) k *= 0.15; lampsAway = false; }
    warm += k;
  }
  v += warm * (skin.sky && lit ? 0.4 : 1.1); // (in the open a torch by a moonlit wall adds little: else it burns white)
  // THE AIR between the eye and it, where the light goes through: a shaft in two flat steps, its top lost under the vault
  if (!mirrored && !skin.sky && pz > -0.2) {
    let air = 0;
    const fx = px + AX * pz, fy = py + AY * pz; // (its place on the mask, and how that goes as the eye's line rises)
    for (let h = 0.15; h < 4.6 - pz; h += 0.09) if (!skin.air || skin.air(px + K * h, py + K * h)) air += within(fx + (K + AX) * h, fy + (K + AY) * h);
    const thick = air * 0.09;
    if (!lit) v += thick > 1.7 ? 1.7 : thick > 0.35 ? 1.0 : 0;
  }
  const wf = warm / (warm + (lit ? 3 : 0.55)) + (noise(px * 3.5 + pz * 2, py * 3.5 - pz * 2, 34) - 0.5) * 0.22 + (h2(sx >> 1, sy >> 1, 33) - 0.5) * 0.07, w = wf > 0.62 ? 2 : wf > 0.39 ? 1 : 0;
  if (skin.takes) return pack(S.m, ROW[S.m][1] === ROW[S.m][0] ? 0 : skin.takes(px, py, pz, nx, ny, nz, S.m), mx(0, v), 0, 0); // (no mixed tones: broad flat pieces)
  if (well) v = v * 0.8 + 0.7 + pz * 1.7; // (a stairwell goes down into the dark)
  // THE FOOT OF IT ALL goes down into the mist, in flat bands, paler and colder
  if (pz < -0.12 && !well) {
    const k = pz / FOOT;
    if (skin.foot) { const t = skin.foot(k, px, py, pz, nx); if (t < 0) return 0; if (t < 9) return ROW[skin.mist][0] + t; }
    else if (k > 0.94) return 0;
    if (!skin.foot && k > 0.34) return ROW[skin.mist][0] + (k > 0.62 ? 2 : 3) - (nx > 0.5 ? 1 : 0);
    v = v * (1 - k * 0.9) + 1.5 * k;
  }
  return pack(S.m, w, mx(0, v), sx, sy);
}
/** WATER ONE SEES INTO (`Skin.sea`): the dot whose eye's line starts at (x, y, TOP): what is under it where the march ended (mt), what is mirrored. */
function sea(x: number, y: number, under: boolean, ground: boolean, sx: number, sy: number): number {
  const q = skin.sea!, t0 = (TOP - q.z) * NN, px = x + EX * t0, py = y + EY * t0, bx = x + EX * mt, by = y + EY * mt, bz = TOP + EZ * mt;
  let b: { m: number; tone: number; deep: number } | null = null;
  if (under) {
    near(bx, by, bz, ground);
    const n = shade(bx, by, bz, hitWhat, hit, ground, sx, sy, true) - 1, m = S.m;
    b = { m, tone: n % 9, deep: q.z - bz };
  }
  const wob = skin.ripple(px, py) * 0.05, z0 = q.z + 0.02;
  let mirror = -1;
  if (px > 1 && py > 1 && px < W - 1 && py < H - 1) {
    if (march(px, py, z0, EX + wob, EY - wob, -EZ, 7 * NN, ground)) {
      const t = mt, qx = px + (EX + wob) * t, qy = py + (EY - wob) * t, qz = z0 - EZ * t;
      near(qx, qy, qz, ground);
      mirror = (shade(qx, qy, qz, hitWhat, hit, ground, sx, sy, true) - 1) % 9;
    }
  }
  return q.dot(px, py, b, mirror, !sees(px, py, q.z, 0, 0, 1), sx, sy);
}
const BACK = [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9], [1.7, 1.2], [-1.5, 1.3]];

/** STANDING WATER: what is above it, upside down, broken by rings; the light that falls on it. */
function water(px: number, py: number, k: number, sx: number, sy: number, ground: boolean): number {
  const br = noise((px - py) * 0.9, (px + py) * 5, 51), rip = (br > 0.66 && Math.floor((px + py) * 8) % 3 === 0 ? 1 : 0) + skin.ripple(px, py);
  const wob = rip * 0.012, lit = sees(px, py, 0, 0, 0, 1);
  if (march(px, py, 0.03, EX + wob, EY - wob, -EZ, 6 * NN, ground)) {
    const t = mt, qx = px + (EX + wob) * t, qy = py + (EY - wob) * t, qz = 0.03 - EZ * t;
    near(qx, qy, qz, ground);
    const tn = (shade(qx, qy, qz, hitWhat, hit, ground, sx, sy, true) - 1) % 9;
    return pack(skin.water, 0, mx(0.6, tn * 0.82 + (lit ? 2.6 : 0) + (k > 0.92 ? 0.8 : 0)), sx, sy);
  }
  if (skin.sky) return pack(skin.water, 0, skin.sky(px, py, rip) + (k > 0.93 ? 0.9 : 0), sx, sy);
  return pack(skin.water, 0, (lit ? 5.4 : 1.7) + rip * (lit ? 1.1 : 0.35) + (k > 0.93 ? 0.9 : 0), sx, sy);
}
/** For what moves (godot): how the floor is lit: the light 0 or 1, how warm it is, whether it is water. */
export function floorAt(x: number, y: number): [number, number, number] {
  const i = Math.floor(x), j = Math.floor(y);
  if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1 || kind[j * W + i] !== 1) return [0, 0, 0];
  if (skin.land) return [sees(x, y, 0.08, 0, 0, 1) ? 1 : 0, 0, 0];
  let warm = 0;
  for (const l of lcells[j * W + i]) { const q = Math.hypot(l.x - x, l.y - y, 1); if (q < l.r) warm += ((l.k * 1.6) / (1 + (q * q) / 1.4)) * mn(1, (l.r - q) / 0.9); }
  S.water = 9;
  skin.floor(x, y, i, j);
  const z = groundAt(x, y);
  return [sees(x, y, z + 0.01, 0, 0, 1) ? 1 : 0, mn(1, warm), S.water < 1 ? 1 : 0];
}
/** The blocks of `B` dots that hold anything. */
export function blocks(B: number): [number, number][] {
  const s = new Set<string>();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const c = j * W + i;
    if (!kind[c] && !cut[c]) continue;
    const X = (i - j) * 32, Y = (i + j) * 16;
    for (let y = Y - (TOP === 5.3 ? 210 : TOP * ZPX); y <= Y + 32 + (TOP === 5.3 ? 205 : -FOOT * ZPX) + 100; y += 100) for (const x of [X - 32, X + 32]) s.add(`${Math.floor(x / B)},${Math.floor(y / B)}`);
  }
  // (and what stands out past the map's own ground: a pier, a gallows)
  for (const o of objs) {
    const x0 = (o.x0 - o.y1) * 32, x1 = (o.x1 - o.y0) * 32, y0 = (o.x0 + o.y0) * 16 - o.z1 * ZPX, y1 = (o.x1 + o.y1) * 16 - o.z0 * ZPX;
    for (let y = Math.floor(y0 / B); y <= Math.floor(y1 / B); y++) for (let x = Math.floor(x0 / B); x <= Math.floor(x1 / B); x++) s.add(`${x},${y}`);
  }
  return [...s].map((q) => q.split(',').map(Number) as [number, number]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
