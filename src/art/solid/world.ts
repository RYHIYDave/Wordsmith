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
export const AX = 1.25, AY = -0.52;
const LL = Math.hypot(AX, AY, 1);
export const LX = -AX / LL, LY = -AY / LL, LZ = 1 / LL; // toward it
/** The highest anything reaches (`reach`: a place with greater things says so before it is laid). */
export let TOP = 5.3;
export const FOOT = -5.2;
export const reach = (top: number): void => { TOP = top; };
/** How high a level of raised ground stands (the game's own: floor_map.gd LEDGE_H, 24 dots). */
export const RAISE = 24 / ZPX;
const NN = Math.sqrt(2 * K * K + 1), EX = -K / NN, EY = -K / NN, EZ = -1 / NN;
const mx = Math.max, mn = Math.min, ab = Math.abs;

// --- the colours ---
export type RGB = [number, number, number];
/** A stuff: nine tones, dark to light; `warm`: it has two more rows for a torch's light on it; `glow`: two more for the place's second light (`vein`). */
export type Stuff = { tones: RGB[]; warm?: boolean; glow?: boolean };
let ROW: number[][] = [];
export let NIGHT: RGB[] = [];
export let DAY: RGB[] = [];
/** The place's colours: its stuffs, a torch's own ramp, and what the day makes of a tone. */
export function colours(stuffs: Stuff[], torch: RGB[], day: (c: RGB, tone: number, stuff: number) => RGB, second: RGB[] = torch): void {
  ROW = []; NIGHT = [[0, 0, 0]]; DAY = [[0, 0, 0]];
  stuffs.forEach((s, m) => {
    ROW[m] = [];
    for (let w = 0; w < 5; w++) {
      if (w && !(w > 2 ? s.glow : s.warm)) { ROW[m][w] = ROW[m][0]; continue; }
      ROW[m][w] = NIGHT.length;
      const by = w > 2 ? second : torch, k = [0, 0.3, 0.76, 0.42, 0.84][w], base = s.tones[4], g = (base[0] + base[1] + base[2]) / 330;
      const mix = (c: RGB, i: number): RGB => [0, 1, 2].map((q) => Math.round(mn(255, c[q] * (1 - k) + by[i][q] * (0.75 + 0.25 * g) * k))) as RGB;
      s.tones.forEach((c, i) => { NIGHT.push(mix(c, i)); DAY.push(mix(day(c, i, m), i)); });
    }
  });
  if (NIGHT.length > 256) throw new Error(`too many colours: ${NIGHT.length}`);
}
export const rowOf = (m: number, w = 0): number => ROW[m][w];

// --- the place ---
export type Layout = { w: number; h: number; tiles: number[]; cut: number[]; height: number[]; stair: number[]; walk: number[]; doors: any[]; rooms: any[]; props: any[]; stairs: any[]; ways: any };
/** What a skin says of a dot: its stuff, how much lighter or darker its own working makes it, how it shines; `water`: under water (1 its edge); `mirror`: polished, how
 *  much of what stands over it is seen in it, upside down in its own colours (0 to 1); `raw`: this tone, whatever falls on it (what gives light itself);
 *  `wet`: how much of a vein's light lies on it as a long broken gleam (0 to 1). */
export const S = { m: 0, v: 0, gloss: 0, water: 9, lit: -1, mirror: 0, raw: -1, wet: 0 };
export type Skin = {
  water: number; mist: number;
  floor: (x: number, y: number, i: number, j: number) => void;
  /** A wall, the ground's foot, or anything of a stuff in `worked`: `u` along it (NaN where it is not flat). */
  stone: (x: number, y: number, z: number, u: number, nx: number, ny: number, nz: number, what: number) => void;
  worked: number[];
  other: (m: number, x: number, y: number, z: number, nz: number) => void;
  /** What of a near wall is below the floor, and a near wall with no floor close enough behind it to hide anybody, lie in the ground's picture,
   *  so that what stands stays small. */
  footLies?: boolean;
  /** RAW ROCK in place of dressed stone: how far wall tile (i, j) is broken back at a place (0 to 0.6), `top` how far its head is; below 0: a wall as built. */
  rough?: (i: number, j: number, x: number, y: number, z: number, top: boolean) => number;
  /** CANALS: the map's water (its tiles of kind 3) lies this far below the floor, between quays; 0 or none: such tiles are nothing. */
  canal?: number;
  /** How high a wall is that has no floor nearer behind it than `k` tiles (in place of 3.1 at 5 and 3.9 at 6); 0: as ever. */
  high?: (k: number, i: number, j: number) => number;
  /** Hardly a dot of dither between two tones: every step an edge. */
  clean?: boolean;
  /** Rings on the water. */
  ripple: (x: number, y: number) => number;
};
let skin: Skin;
export type Obj = { f: F3; m: number | F3; x0: number; y0: number; x1: number; y1: number; z0: number; z1: number; stand: boolean; d: number; id: number; lampSafe: boolean };
type Carve = { f: F3; x0: number; y0: number; x1: number; y1: number };
/** `fall`: how slowly it grows weaker (a torch 1.1, a lamp that lights a room 6); below 0: A POOL WITH A HARD EDGE, `r` round on the floor, three
 *  flat rings of light in it and nothing past its rim; `sort`: what godot draws there (0 a flame). */
export type Lamp = { x: number; y: number; z: number; r: number; k: number; fall: number; sort: number };
/** A crack in the floor that gives light, from one place to another: `wide` at each end, `r` how far it reaches, `k` how strong;
 *  `fall`: how slowly it grows weaker (0.95; a row of lights along a wall 3 to 6). */
export type Vein = { ax: number; ay: number; bx: number; by: number; wa: number; wb: number; r: number; k: number; z: number; fall?: number };
export type Opening = { x0: number; y0: number; x1: number; y1: number; f: (x: number, y: number) => boolean; hull: (x: number, y: number) => boolean };

export let W = 0, H = 0;
let CANAL = 0;
let kind: Uint8Array, cut: Uint8Array, raised: Uint8Array, stair: Uint8Array;
let wh: Float32Array, tall: Uint8Array, alone: Uint8Array;
let well: { x0: number; y0: number; x1: number; y1: number; down: 'x' | 'y'; deep: number } | null = null;
let objs: Obj[] = [], carves: Carve[] = [], lamps: Lamp[] = [], openings: Opening[] = [];
let veins: Vein[] = [], vcells: Vein[][] = [];
let cells: Obj[][] = [], ccells: Carve[][] = [], lcells: Lamp[][] = [];
const NONE: Obj[] = [], NOC: Carve[] = [], NOL: Lamp[] = [], NOV: Vein[] = [];

export const kindAt = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? 0 : kind[j * W + i]);
export const isFloor = (i: number, j: number): boolean => kindAt(i, j) === 1;
/** Floor, or the water of a canal. */
export const isOpen = (i: number, j: number): boolean => { const k = kindAt(i, j); return k === 1 || k === 4; };
export const cutAt = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? 0 : cut[j * W + i]);
export const raisedAt = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < W && j < H && raised[j * W + i] === 1;
export const wallHeight = (i: number, j: number): number => wh[j * W + i];
export const isTall = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < W && j < H && tall[j * W + i] === 1;

/** The map laid out: `low` as high as a wall stands that he may be behind, `fallen(i, j, along, line)` how high it is where it has nothing but the deep before it. */
export function begin(L: Layout, sk: Skin, low = 2, fallen: (i: number, j: number, along: number, line: number) => number = () => low): void {
  skin = sk;
  // (twelve tiles more past its far edges, so that what stands there has room for its foot)
  W = L.w + 12; H = L.h + 12;
  const wide = (a: number[]): Uint8Array => { const o = new Uint8Array(W * H); for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) o[j * W + i] = a[j * L.w + i]; return o; };
  kind = wide(L.tiles); CANAL = sk.canal ?? 0;
  if (CANAL) for (let c = 0; c < kind.length; c++) if (kind[c] === 3) kind[c] = 4;
  cut = wide(L.cut); raised = wide(L.height); stair = wide(L.stair);
  wh = new Float32Array(W * H); tall = new Uint8Array(W * H); alone = new Uint8Array(W * H);
  objs = []; carves = []; lamps = []; openings = []; veins = []; rowsToo = false;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const c = j * W + i;
    if (kind[c] !== 2 && !cut[c]) continue;
    let k = 1;
    for (; k <= 6; k++) if (isFloor(i - k, j - k) || isFloor(i - k, j - k + 1) || isFloor(i - k + 1, j - k)) break;
    const h = (sk.high && sk.high(k, i, j)) || (k >= 6 ? 3.9 : k >= 5 ? 3.1 : low);
    tall[c] = h > low ? 1 : 0;
    alone[c] = sk.footLies && k >= 4 ? 1 : 0;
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
  const run = (i: number, j: number, face: 'x' | 'y'): boolean => i >= 0 && j >= 0 && i < W && j < H && tall[j * W + i] === 1 && kind[j * W + i] === 2 && !cut[j * W + i] && (face === 'y' ? isOpen(i, j + 1) : isOpen(i + 1, j));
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

/** A thing stood in the place: its shape, its stuff, the box it is in. `stand`: he can be behind it (it is a piece of its own, sorted by d);
 *  otherwise it is of the ground's picture. `lampSafe`: a torch's light goes past it (what holds the torch). */
export function add(o: { f: F3; m: Obj['m']; box: number[]; stand?: boolean; d?: number; lampSafe?: boolean }): Obj {
  const [x0, y0, z0, x1, y1, z1] = o.box;
  const q: Obj = { f: o.f, m: o.m, x0, y0, z0, x1, y1, z1, stand: !!o.stand, d: o.d ?? (x0 + y0 + x1 + y1) / 2, id: objs.length + 1 + W * H, lampSafe: !!o.lampSafe };
  objs.push(q);
  return q;
}
/** A hollow cut in the walls. */
export const carve = (f: F3, b: number[]): void => { carves.push({ f, x0: b[0], y0: b[1], x1: b[3], y1: b[4] }); };
export const lamp = (x: number, y: number, z: number, r = 3.4, k = 1, fall = 1.1, sort = 0): void => { lamps.push({ x, y, z, r, k, fall, sort }); };
export const vein = (v: Vein): void => { veins.push(v); if (v.fall !== undefined) rowsToo = true; };
let rowsToo = false;
export const veinList = (): Vein[] => veins;
/** The nearest vein to a place on the floor: [how far, how wide it is there, where: x, y, whose reach, how strong, how high]; far off: 9. */
const VN = [9, 0, 0, 0, 1, 0, 0, 0.95];
export function veinNear(x: number, y: number): number[] {
  VN[0] = 9;
  for (const v of vcells[Math.floor(y) * W + Math.floor(x)] ?? NOV) {
    const ux = v.bx - v.ax, uy = v.by - v.ay, t = mn(1, mx(0, ((x - v.ax) * ux + (y - v.ay) * uy) / (ux * ux + uy * uy + 1e-9))), qx = v.ax + ux * t, qy = v.ay + uy * t, d = Math.hypot(x - qx, y - qy);
    if (d < VN[0]) (VN[0] = d), (VN[1] = v.wa + (v.wb - v.wa) * t), (VN[2] = qx), (VN[3] = qy), (VN[4] = v.r), (VN[5] = v.k), (VN[6] = v.z), (VN[7] = v.fall ?? 0.95);
  }
  return VN;
}
export const lampList = (): Lamp[] => lamps;
export const open = (o: Opening): void => { openings.push(o); };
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
  vcells = Array.from({ length: W * H }, () => NOV);
  for (const v of veins) over({ x0: mn(v.ax, v.bx) - v.r, y0: mn(v.ay, v.by) - v.r, x1: mx(v.ax, v.bx) + v.r, y1: mx(v.ay, v.by) + v.r }, 0, (c) => { if (vcells[c] === NOV) vcells[c] = []; vcells[c].push(v); });
  mw = W * MG; mh = H * MG; mask = new Uint8Array(mw * mh);
  for (const h of openings) for (let j = mx(0, Math.floor(h.y0 * MG)); j < mn(mh, h.y1 * MG); j++) for (let i = mx(0, Math.floor(h.x0 * MG)); i < mn(mw, h.x1 * MG); i++)
  {
    const x = (i + 0.5) / MG, y = (j + 0.5) / MG;
    if (!(mask[j * mw + i] & 1) && h.f(x, y)) mask[j * mw + i] |= 1;
    if (!(mask[j * mw + i] & 2) && h.hull(x, y) && blade(x, y, h)) mask[j * mw + i] |= 2;
  }
}
/** The shaft in the air is cut into broad blades that run the way it falls on the screen, dark between them: straight edges, whatever stands there. */
const BL = Math.hypot(K + AX, K + AY), BX = -(K + AY) / BL, BY = (K + AX) / BL;
function blade(x: number, y: number, o: Opening): boolean {
  const mid = (o.x0 + o.x1) / 2 * BX + (o.y0 + o.y1) / 2 * BY, r = (o.x1 - o.x0) / 3, c = (x * BX + y * BY - mid) / r; // (-1 to 1 across it)
  const s = h2(Math.round(o.x0 * 7), Math.round(o.y0 * 7), 77) * 0.12;
  return (c > -0.74 && c < -0.42 + s) || (c > -0.24 + s && c < 0.3) || (c > 0.44 && c < 0.62 + s);
}
const passes = (x: number, y: number, z: number): number => {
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
  return raised[c] ? RAISE : kind[c] === 4 ? -CANAL : 0;
}
export const groundAt = (x: number, y: number): number => { const i = Math.floor(x), j = Math.floor(y); return isFloor(i, j) ? groundOf(j * W + i, x - i, y - j) : 0; };

// --- how far the nearest thing is ---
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
  let d = 0.9;
  const kh = kind[here] || cut[here] ? part(i, j, x, y, kind[here] !== 1) : 1;
  if (kh <= 0) {
    d = mn(d, z - groundOf(here, x - i, y - j)); hitWhat = 1; hitTile = here;
    if (well && z < 0.4 && x > well.x0 - 1 && x < well.x1 + 1 && y > well.y0 - 1 && y < well.y1 + 1) {
      // (the well's own sides, and its next step up)
      const side = mx(z, -mx(well.x0 - x, x - well.x1, well.y0 - y, y - well.y1));
      if (x > well.x0 && x < well.x1 && y > well.y0 && y < well.y1) {
        const s = well.down === 'x' ? x - well.x0 : y - well.y0, n = Math.floor((s - 0.06) / 0.36), up = mx(z + well.deep * n, s - 0.06 - n * 0.36);
        d = mn(d, side, up);
      }
    }
    if (CANAL && kind[here] === 4 && z < 0.9) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      // (the quay beside it)
      const c = here + b * W + a;
      if (kind[c] === 4 || (!kind[c] && !cut[c])) continue;
      const e = mx(part(i + a, j + b, x, y, false), z);
      if (e < d) { d = e; hitTile = c; }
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
    const e = mx(part(i + a, j + b, x, y, kind[c] !== 1), z - (raised[c] ? RAISE : kind[c] === 4 ? -CANAL : 0), FOOT - z);
    if (e < d) { d = e; hitWhat = 1; hitTile = c; }
  }
  if (z < 4.7) {
    let dw = 9, tw = -1;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const c = here + b * W + a, h = wh[c];
      if (h === 0 || (ground && !tall[c] && !alone[c])) continue;
      const p = part(i + a, j + b, x, y, true);
      let e = mx(p, z - h);
      if (h < 1.9) e = skin.rough && skin.rough(i + a, j + b, x, y, z, false) >= 0 ? mx(p, z - h - 0.3) : brokenWall(i + a, j + b, x, y, z, p, h);
      else if (!tall[c]) e = mn(e, mx(p - 0.05, ab(z - h + 0.07) - 0.07));
      if (e < dw) { dw = e; tw = c; }
    }
    if (skin.rough && dw < 0.95) dw = roughWall(tw, x, y, z, dw);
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
/** RAW ROCK: how deep a place is in the walls taken together, less what is broken off there (Skin.rough). */
function roughWall(tw: number, x: number, y: number, z: number, dw: number): number {
  const ti = tw % W, tj = Math.floor(tw / W), back = skin.rough!(ti, tj, x, y, z, false);
  if (back < 0) return dw;
  // (a tall wall is whole on the side of the void, so that nothing is ever seen through it)
  const i = Math.floor(x), j = Math.floor(y), whole = tall[tw] === 1;
  let q = part(ti, tj, x, y, true);
  if (q > 0) q += back * (whole && !kindAt(i, j) ? 0.15 : 1);
  else {
    q = -1.5;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const c = (j + b) * W + i + a;
      let e = mx(ab(x - i - a - 0.5), ab(y - j - b - 0.5)) - 0.5;
      if (wh[c] > z && !cut[c]) continue;
      if (wh[c] > z) { const o = part(i + a, j + b, x, y, true); e = o > 0 ? e : mx(e, -o); }
      q = mx(q, -e + back * (whole && !kind[c] && !cut[c] ? 0.15 : 1));
    }
  }
  return mx(q, z - (wh[tw] < 1.9 ? wh[tw] + 0.45 : wh[tw]) + skin.rough!(ti, tj, x, y, z, true)) * 0.72;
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
/** Whether the light falls on this place. */
export function sees(x: number, y: number, z: number, nx: number, ny: number, nz: number): boolean {
  if (!passes(x, y, z)) return false;
  const px = x + nx * 0.02 + LX * 0.012, py = y + ny * 0.02 + LY * 0.012, pz = z + nz * 0.02 + LZ * 0.012;
  return !march(px, py, pz, LX, LY, LZ, mx(0.1, (4.9 - pz) / LZ), false);
}

// --- a dot ---
/** What a dot is: its number (0 nothing), whether it stands, whose it is and how deep it sorts. */
export type Dot = { c: number; stand: boolean; id: number; d: number };
const out: Dot = { c: 0, stand: false, id: 0, d: 0 };
const par = (sx: number, sy: number): number => (sx + sy) & 1;
const tone = (v: number, sx: number, sy: number): number => { const i = Math.floor(v); return mx(0, mn(8, v - i > (skin.clean ? 0.49 + 0.02 * par(sx, sy) : 0.45 + 0.1 * par(sx, sy)) ? i + 1 : i)); };
const pack = (m: number, w: number, v: number, sx: number, sy: number): number => ROW[m][w] + tone(v, sx, sy);

/** The eye's line of the dot (sx, sy), from high up down to the foot of everything. `ground`: only what lies or can never hide him. */
export function look(sx: number, sy: number, ground: boolean): Dot {
  const s = (sy + 0.5 + ZPX * TOP) / 16, d = (sx + 0.5) / 32, x = (s + d) / 2, y = (s - d) / 2;
  out.c = 0; out.stand = false; out.id = 0;
  if (!march(x, y, TOP, EX, EY, EZ, (TOP - FOOT) * NN, ground)) return out;
  const t = mt, px = x + EX * t, py = y + EY * t, pz = TOP + EZ * t;
  near(px, py, pz, ground);
  const what = hitWhat, o = hit, tile = hitTile;
  if (only && !(what === 3 && only.has(o!.id))) return out;
  if (well && !(what === 1 && px > well.x0 - 0.02 && px < well.x1 + 0.02 && py > well.y0 - 0.02 && py < well.y1 + 0.02 && pz < -0.01)) return out;
  out.stand = what === 3 ? o!.stand : what === 2 ? !tall[tile] && !alone[tile] && !(skin.footLies && pz < 0) : false;
  out.id = what === 3 ? o!.id : tile + 1;
  out.d = what === 3 ? o!.d : (tile % W) + Math.floor(tile / W) + 1;
  out.c = shade(px, py, pz, what, o, ground, sx, sy, false);
  return out;
}

function shade(px: number, py: number, pz: number, what: number, o: Obj | null, ground: boolean, sx: number, sy: number, mirrored: boolean): number {
  const e = 0.011;
  let nx = near(px + e, py, pz, ground) - near(px - e, py, pz, ground), ny = near(px, py + e, pz, ground) - near(px, py - e, pz, ground), nz = near(px, py, pz + e, ground) - near(px, py, pz - e, ground);
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl; ny /= nl; nz /= nl;
  const up = nz > 0.75, flat = what === 1 && up && pz > -0.05;
  S.v = 0; S.gloss = 0; S.water = 9; S.lit = -1; S.mirror = 0; S.raw = -1; S.wet = 0;
  const canal = CANAL > 0 && what === 1 && pz < -0.02 && pz > -CANAL - 0.05 && kindAt(Math.floor(px + nx * 0.1), Math.floor(py + ny * 0.1)) === 4;
  if (canal && up) return water(px, py, canalEdge(px, py), sx, sy, ground, pz, mirrored);
  S.m = what === 3 ? (typeof o!.m === 'number' ? o!.m : o!.m(px, py, pz)) : skin.worked[what === 2 ? 0 : 1];
  if (flat) {
    skin.floor(px, py, Math.floor(px), Math.floor(py));
    if (S.water < 1 && !mirrored) return water(px, py, S.water, sx, sy, ground, 0, false);
  } else if (skin.worked.includes(S.m)) {
    const u = what === 3 ? NaN : ab(nx) > 0.9 ? py : ab(ny) > 0.9 ? px : ab(nx) > 0.5 && ab(ny) > 0.5 ? (nx * ny > 0 ? (px - py) * 0.7071 : (px + py) * 0.7071) : NaN;
    skin.stone(px, py, pz, u, nx, ny, nz, what);
  } else skin.other(S.m, px, py, pz, nz);
  if (S.raw >= 0) return pack(S.m, 0, S.raw, sx, sy);
  // (polished: what is over it, upside down, found first: it asks of other places)
  let seen = 0;
  const mir = mirrored ? 0 : S.mirror;
  if (mir > 0) {
    const m0 = S.m, v0 = S.v, g0 = S.gloss, l0 = S.lit;
    if (march(px, py, pz + 0.03, EX, EY, -EZ, 6 * NN, ground)) {
      const t = mt, qx = px + EX * t, qy = py + EY * t, qz = pz + 0.03 - EZ * t;
      near(qx, qy, qz, ground);
      if (!(hitWhat === 1 && qz < pz + 0.1)) seen = shade(qx, qy, qz, hitWhat, hit, ground, sx, sy, true);
    }
    S.m = m0; S.v = v0; S.gloss = g0; S.lit = l0; S.raw = -1;
  }
  // edges and hollows, from the shape itself: an edge catches light, a hollow holds the dark
  const r1 = 0.055, c1 = near(px + nx * r1, py + ny * r1, pz + nz * r1, ground) / r1, r2 = 0.24, c2 = near(px + nx * r2, py + ny * r2, pz + nz * r2, ground) / r2;
  let ao = mn(1, 0.42 + 0.58 * mn(1, c1 * 0.45 + c2 * 0.62));
  if (flat) ao = mn(ao, 0.5 + 0.5 * mn(1, (near(px, py, pz + 0.62, ground) / 0.62) * 1.05));
  const edge = flat ? 0 : mx(0, 1 + near(px - nx * 0.045, py - ny * 0.045, pz - nz * 0.045, ground) / 0.045 - 0.12);
  // what the night itself gives: from above and from the left most
  const amb = 0.68 + 1.35 * mx(0, nz) + 0.95 * mx(0, ny) - 0.35 * mx(0, nx) + 0.25 * mx(0, -ny);
  let v = (S.v * 0.8 + amb + edge * 1.1) * ao + 0.25;
  // THE LIGHT
  const face = nx * LX + ny * LY + nz * LZ, lit = face > 0.02 && sees(px, py, pz, nx, ny, nz);
  if (lit) v = S.lit >= 0 ? S.lit : v + (flat ? 2 : 2) + 2.85 * Math.sqrt(face) + S.gloss * 0.9;
  else if (!flat) {
    // (thrown back up from the floor it falls on)
    let n0 = 0;
    for (const [a, b] of BACK) n0 += passes(px + a + nx * 0.8, py + b + ny * 0.8, 0);
    v += n0 * 0.13 * (pz < 2.4 ? 1 : 0.4);
  }
  // THE TORCHES
  let warm = 0;
  for (const l of lcells[Math.floor(py) * W + Math.floor(px)] ?? NOL) {
    const ax = l.x - px, ay = l.y - py, az = l.z - pz, q = Math.hypot(ax, ay, az);
    if (q > l.r && l.fall >= 0) continue;
    // (its rim is uneven, as the glass and the smoke make it)
    const th = l.fall < 0 ? Math.atan2(ay, ax) : 0, u = l.fall < 0 ? (Math.hypot(ax, ay) / l.r) * (1 + 0.045 * Math.sin(3 * th + l.x * 7) + 0.03 * Math.sin(7 * th + l.y * 5)) : 0;
    if (u > 1) continue;
    let k = l.fall < 0 ? l.k * (0.45 + 0.55 * mx(0, (ax * nx + ay * ny + az * nz) / q)) * (u < 0.86 ? 1.02 - 0.62 * u - 0.09 * Math.sin(th * 5 + l.y) * u : 0.36)
      : ((l.k * 3.6 * mx(0, 0.18 + (0.82 * (ax * nx + ay * ny + az * nz)) / q)) / (1 + (q * q) / l.fall)) * mn(1, (l.r - q) / 0.9);
    if (k > 0.25 && q > 0.45) { lampsAway = true; if (march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, q - 0.35, ground)) k *= 0.15; lampsAway = false; }
    warm += k;
  }
  // THE SECOND LIGHT, out of the floor's cracks
  let glow = 0;
  if (rowsToo) glow = rowLight(px, py, pz, nx, ny, nz, ground);
  else if (veins.length) {
    const V = veinNear(px, py);
    if (V[0] < V[4]) {
      const ax = V[2] - px, ay = V[3] - py, az = V[6] + 0.22 - pz, q = Math.hypot(ax, ay, az);
      if (q < V[4]) {
        glow = ((V[5] * 3.6 * mx(0, 0.24 + (0.76 * (ax * nx + ay * ny + az * nz)) / (q + 1e-6))) / (1 + (q * q) / V[7])) * mn(1, (V[4] - q) / 0.9);
        if (glow > 0.25 && q > 0.4 && march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, q - 0.12, ground)) glow *= 0.15;
      }
    }
  }
  if (S.wet > 0 && !mirrored) { const w0 = S.wet, g = gleam(px, py, w0); if (g > 0) { glow += g * 2.2; } }
  v += (warm + glow) * 1.1;
  // THE AIR between the eye and it, where the light goes through: a shaft in two flat steps, its top lost under the vault
  if (openings.length && !mirrored && pz > -0.2) {
    let air = 0;
    const fx = px + AX * pz, fy = py + AY * pz; // (its place on the mask, and how that goes as the eye's line rises)
    for (let h = 0.15; h < 4.6 - pz; h += 0.045) air += within(fx + (K + AX) * h, fy + (K + AY) * h);
    const thick = air * 0.045;
    if (!lit) v += thick > 1.7 ? 1.7 : thick > 0.35 ? 1.0 : 0;
  }
  const pinker = glow > warm, wk = pinker ? glow : warm, wf = wk / (wk + (lit ? 3 : 0.55)) + (h2(sx, sy, 33) - 0.5) * (skin.clean ? 0.012 : 0.05), w = wf > 0.63 ? (pinker ? 4 : 2) : wf > 0.36 ? (pinker ? 3 : 1) : 0;
  // THE FOOT OF IT ALL goes down into the mist, in flat bands, paler and colder
  if (pz < -0.12 && !well && !canal) {
    const k = pz / FOOT;
    if (k > 0.94) return 0;
    if (k > 0.34) return ROW[skin.mist][0] + (k > 0.62 ? 2 : 3) - (nx > 0.5 ? 1 : 0);
    v = v * (1 - k * 0.9) + 1.5 * k;
  }
  if (seen) {
    // (what is seen in the stone keeps its colour, a little darker, where it is brighter than the stone is by itself)
    const t0 = (seen - 1) % 9, t = t0 * mir - 0.2;
    if (t > v - 0.6) return pack2(seen - t0, t, sx, sy);
  }
  return pack(S.m, w, mx(0, v), sx, sy);
}
const pack2 = (row: number, v: number, sx: number, sy: number): number => row + tone(mx(0, v), sx, sy);
/** ROWS OF LIGHT (veins that say their `fall`): all that reach a place, the strongest whole and the others at half, each with its own shadows. */
function rowLight(px: number, py: number, pz: number, nx: number, ny: number, nz: number, ground: boolean): number {
  let most = 0, rest = 0;
  for (const v of vcells[Math.floor(py) * W + Math.floor(px)] ?? NOV) {
    const ux = v.bx - v.ax, uy = v.by - v.ay, t = mn(1, mx(0, ((px - v.ax) * ux + (py - v.ay) * uy) / (ux * ux + uy * uy + 1e-9)));
    const ax = v.ax + ux * t - px, ay = v.ay + uy * t - py, az = v.z - pz, q = Math.hypot(ax, ay, az);
    if (q >= v.r) continue;
    let k = ((v.k * 3.6 * mx(0, 0.24 + (0.76 * (ax * nx + ay * ny + az * nz)) / (q + 1e-6))) / (1 + (q * q) / (v.fall ?? 0.95))) * mn(1, (v.r - q) / 0.9);
    if (k > 0.2 && q > 0.4 && march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, q - 0.12, ground)) k *= 0.15;
    if (k > most) (rest += most), (most = k); else rest += k;
  }
  return most + mn(rest, most) * 0.35;
}
const BACK = [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9], [1.7, 1.2], [-1.5, 1.3]];

/** How near the edge of its water a place on a canal is: over 0.92 where it laps at the quay. */
function canalEdge(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  let d = 1;
  if (kindAt(i - 1, j) !== 4) d = mn(d, fx);
  if (kindAt(i + 1, j) !== 4) d = mn(d, 1 - fx);
  if (kindAt(i, j - 1) !== 4) d = mn(d, fy);
  if (kindAt(i, j + 1) !== 4) d = mn(d, 1 - fy);
  return d < 0.055 ? 1 : 0.5;
}
/** A LONG BROKEN GLEAM: a light low over something wet lies in it straight down the screen from where it burns (that way only: x and y grow alike),
 *  broken by what ripples; how strong, 0 to 1. */
function gleam(px: number, py: number, wet: number): number {
  const c = Math.floor((px - py) * 16), row = Math.floor((px + py) * 8);
  for (let t = 0.3; t < 5.4; t += 0.16) {
    const x = px - t, y = py - t, i = Math.floor(x), j = Math.floor(y);
    if (kindAt(i, j) === 2 || !kindAt(i, j)) {
      const V = veinNear(px - t + 0.5, py - t + 0.5);
      if (V[0] > 0.75 || V[5] < 0.3) return 0;
      // (each light its own streak, thinner and more broken the further from it)
      const k = Math.floor(c / 9), at = h2(k, 5, 151), u = ab((c / 9 - k) - 0.5) * 2, far = t / 5.4;
      if (at < 0.3) return 0;
      const w = (0.72 - 0.4 * far) * (0.5 + 0.8 * at) - ab(noise(row * 0.6, k * 7, 152) - 0.5) * 0.9;
      return u < w && noise(row * 0.9, k * 3, 153) > 0.12 + 0.75 * far ? wet * V[5] * (1.1 - 0.7 * far) : 0;
    }
  }
  return 0;
}
/** STANDING WATER: what is above it, upside down, broken by rings; the light that falls on it. A vein's light seen in it keeps its colour, where the
 *  water has rows for it, and lies on it in long broken gleams. */
function water(px: number, py: number, k: number, sx: number, sy: number, ground: boolean, z0: number, mirrored: boolean): number {
  const br = noise((px - py) * 0.9, (px + py) * 5, 51), rip = (br > 0.66 && Math.floor((px + py) * 8) % 3 === 0 ? 1 : 0) + skin.ripple(px, py);
  if (mirrored) return pack(skin.water, 0, 1.4, sx, sy);
  const wob = rip * 0.012, lit = sees(px, py, z0, 0, 0, 1), own = ROW[skin.water][3] !== ROW[skin.water][0], g = own ? gleam(px, py, 1) : 0;
  let w = g > 0.5 ? 4 : g > 0 ? 3 : 0, v = (lit ? 5.4 : 1.7) + rip * (lit ? 1.1 : 0.35);
  if (own) v += (rip > 0.5 ? 0.9 : 0) + mn(1.6, rowLight(px, py, z0, 0, 0, 1, ground) * 0.6);
  if (march(px, py, z0 + 0.03, EX + wob, EY - wob, -EZ, 6 * NN, ground)) {
    const t = mt, qx = px + (EX + wob) * t, qy = py + (EY - wob) * t, qz = z0 + 0.03 - EZ * t;
    near(qx, qy, qz, ground);
    const c = shade(qx, qy, qz, hitWhat, hit, ground, sx, sy, true) - 1, tn = c % 9, row = c - tn + 1;
    if (!own) return pack(skin.water, 0, mx(0.6, tn * 0.82 + (lit ? 2.6 : 0) + (k > 0.92 ? 0.8 : 0)), sx, sy);
    v = mx(v * 0.8, tn * 0.82 + (lit ? 2.6 : 0) + rip * 0.6);
    if (own && !w && tn > 2) w = ROW.some((r) => row === r[4] && r[4] !== r[0]) || (S.raw >= 0 && tn > 3) ? 4 : ROW.some((r) => row === r[3] && r[3] !== r[0]) ? 3 : 0;
  }
  if (g > 0) v = mx(v, 3.6 + g * 3.6);
  return pack(skin.water, w, v + (k > 0.93 ? 0.9 : 0), sx, sy);
}
/** For what moves (godot): how the floor is lit: the light 0 or 1 (or, where a place has no openings, whether it is the second light that
 *  falls there), how warm it is (or how strong that second light is), whether it is water or polished. */
export function floorAt(x: number, y: number): [number, number, number] {
  const i = Math.floor(x), j = Math.floor(y);
  if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1 || (kind[j * W + i] !== 1 && kind[j * W + i] !== 4)) return [0, 0, 0];
  const canal = kind[j * W + i] === 4;
  let warm = 0;
  for (const l of lcells[j * W + i]) { const q = Math.hypot(l.x - x, l.y - y, 1); if (q < l.r) warm += ((l.k * 1.6) / (1 + (q * q) / (l.fall + 0.3))) * mn(1, (l.r - q) / 0.9); }
  S.water = 9; S.mirror = 0;
  if (!openings.length) {
    const V = veinNear(x, y), glow = rowsToo ? mn(1, rowLight(x, y, 0.01, 0, 0, 1, true) / 2.6) : V[0] < V[4] ? ((V[5] * 1.6) / (1 + (V[0] * V[0]) / V[7])) * mn(1, (V[4] - V[0]) / 0.9) : 0;
    if (!canal) skin.floor(x, y, i, j);
    return [glow > warm ? 1 : 0, mn(1, mx(glow, warm)), (CANAL ? canal : S.water < 1 || S.mirror > 0) ? 1 : 0];
  }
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
    for (let y = Y - Math.ceil(TOP * ZPX) - 2; y <= Y + 32 + 205 + 100; y += 100) for (const x of [X - 32, X + 32]) s.add(`${Math.floor(x / B)},${Math.floor(y / B)}`);
  }
  return [...s].map((q) => q.split(',').map(Number) as [number, number]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
