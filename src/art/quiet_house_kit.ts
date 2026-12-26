// THE HOUSE OF QUIET ANEW, ITS PIECES (floor 14): the stuffs, how floor and wall are worked room by room, the windows that throw the street lamp's
// light, the glass vein, and all that stands in the wards. quiet_house.ts lays them on today's map; solid/world.ts knows how a place is made solid.
//   EVERY STONE, BED AND JAR AT TODAY'S SIZE against the hero (docs/audit/2026-12-23/scale/): only the vein is large, by its length.
//   HUSHED, SAD, STRANGE: no wounds, no emblem, no needle in anybody, no writing.
import * as A from './solid/world';
import type { RGB, Skin, Stuff } from './solid/world';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Look } from './high_windows';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const frac = (v: number): number => v - Math.floor(v);
export type Things = Parameters<typeof A.add>[0][];

// --- the stuffs. Those with three rows come first, three rows each: by night; by a green lamp; in the street lamp's light (godot reads that off the number) ---
export const WASH = 0, BOARD = 1, FLAG = 2, TILE = 3, OAK = 4, LINEN = 5, DADO = 6, IRON = 7, GLASS = 8, PANE = 9, MIST = 10, LAMP = 11, CYAN = 12, BRASS = 13;
export const STUFFS: Stuff[] = [
  /* whitewash */ { warm: true, tones: [[26, 21, 54], [39, 33, 75], [56, 49, 98], [76, 69, 122], [101, 95, 146], [130, 126, 170], [164, 162, 194], [200, 200, 216], [234, 234, 238]] },
  /* boards    */ { warm: true, tones: [[27, 20, 50], [41, 32, 68], [59, 47, 86], [80, 66, 104], [106, 91, 124], [136, 119, 142], [162, 143, 150], [198, 182, 180], [232, 220, 212]] },
  /* flags     */ { warm: true, tones: [[21, 20, 48], [31, 31, 66], [44, 46, 86], [61, 65, 107], [83, 89, 130], [111, 118, 154], [146, 153, 180], [186, 192, 206], [226, 230, 234]] },
  /* tiles     */ { warm: true, tones: [[19, 25, 48], [27, 39, 64], [39, 57, 81], [55, 79, 99], [77, 105, 119], [106, 134, 142], [144, 168, 170], [188, 204, 202], [230, 238, 234]] },
  /* oak       */ { warm: true, tones: [[25, 14, 38], [38, 22, 50], [54, 32, 60], [74, 45, 70], [98, 62, 80], [128, 84, 92], [164, 114, 110], [202, 154, 140], [234, 200, 182]] },
  /* linen     */ { warm: true, tones: [[32, 27, 62], [49, 43, 86], [70, 64, 111], [95, 89, 137], [124, 119, 162], [155, 152, 186], [188, 187, 208], [218, 218, 228], [244, 244, 244]] },
  /* green paint */ { warm: true, tones: [[17, 23, 42], [24, 36, 54], [34, 52, 66], [48, 70, 78], [66, 92, 92], [90, 118, 110], [122, 148, 134], [164, 184, 166], [212, 224, 206]] },
  /* iron      */ { tones: [[18, 16, 38], [27, 25, 54], [39, 38, 72], [55, 55, 92], [76, 78, 114], [104, 108, 140], [142, 148, 172], [192, 198, 212], [238, 242, 246]] },
  /* glass     */ { tones: [[27, 32, 68], [38, 48, 88], [52, 66, 110], [72, 90, 134], [100, 120, 160], [138, 158, 188], [180, 196, 212], [220, 228, 232], [250, 250, 246]] },
  /* lit panes */ { tones: [[60, 40, 74], [98, 66, 86], [136, 94, 96], [172, 126, 106], [204, 160, 120], [228, 192, 142], [244, 218, 170], [252, 238, 202], [255, 250, 232]] },
  /* beyond    */ { tones: [[25, 25, 60], [31, 32, 72], [38, 40, 85], [47, 50, 99], [58, 62, 114], [72, 77, 130], [92, 97, 149], [186, 142, 116], [244, 206, 150]] },
  /* green lamp */ { tones: [[16, 34, 38], [24, 54, 48], [36, 80, 58], [54, 112, 70], [84, 146, 84], [126, 180, 104], [176, 212, 136], [220, 238, 178], [250, 254, 226]] },
  /* friend's cyan */ { tones: [[14, 34, 62], [18, 58, 86], [22, 92, 114], [30, 132, 148], [48, 176, 184], [96, 212, 214], [150, 236, 232], [204, 250, 244], [244, 255, 252]] },
  /* brass     */ { tones: [[28, 18, 44], [46, 30, 56], [70, 46, 62], [100, 68, 66], [138, 98, 72], [178, 134, 84], [216, 178, 112], [246, 220, 162], [255, 250, 222]] },
];
/** The lamps of green glass, and what of the street lamp comes through wet panes: from violet up to pale straw. */
export const GREEN: RGB[] = [[18, 28, 46], [24, 44, 56], [34, 66, 66], [50, 92, 76], [76, 124, 90], [112, 158, 110], [156, 192, 136], [200, 220, 172], [236, 246, 214]];
export const STREET: RGB[] = [[48, 26, 60], [78, 44, 74], [112, 68, 86], [148, 98, 94], [184, 132, 102], [214, 168, 120], [236, 200, 150], [250, 228, 186], [255, 247, 222]];

// --- the rooms, told by quiet_house.ts ---
export type Zone = 'ward' | 'hall' | 'pharmacy' | 'theatre' | 'chapel' | 'passage';
type Rect = { x: number; y: number; w: number; h: number };
export type Region = Rect & { zone: Zone; turned: boolean; id: number };
let regions: Region[] = [], whose = new Int16Array(0);
let stage = { x: 0, y: 0 };
export let spills: { x: number; y: number; r: number; s: number }[] = [];
export let drains: { x: number; y: number }[] = [];
export function tell(R: Region[], table: { x: number; y: number }, D: typeof drains): void {
  regions = R; stage = table; spills = []; drains = D;
  whose = new Int16Array(A.W * A.H).fill(-1);
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) {
    let b = 7;
    R.forEach((r, n) => { const e = hy(mx(0, r.x - i - 0.5, i + 0.5 - r.x - r.w), mx(0, r.y - j - 0.5, j + 0.5 - r.y - r.h)); if (e < b) (b = e), (whose[j * A.W + i] = n); });
  }
}
const regionAt = (x: number, y: number): Region | null => { const i = Math.floor(x), j = Math.floor(y), n = i < 0 || j < 0 || i >= A.W || j >= A.H ? -1 : whose[j * A.W + i]; return n < 0 ? null : regions[n]; };

// --- how floor and wall are worked: quiet joints, a few worn places, nothing even ---
/** Planks along the room's long way, a quarter tile broad. */
function planks(u: number, v: number, m: number, s: number): void {
  const w = 0.25, n = Math.floor(v / w), f = v - n * w, len = 2.4 + 1.6 * h2(n, s, 2), q = u / len + h2(n, s, 3), b = Math.floor(q), fu = (q - b) * len, r = h2(n, b, s + 4);
  S.m = m;
  let t = (r < 0.13 ? -0.7 : r > 0.88 ? 0.55 : (r - 0.5) * 0.3) + (noise(u * 0.7, n * 3.3, 6) - 0.5) * 0.35;
  if (f < 0.034 || fu < 0.03) t -= 1.0; else if (f > w - 0.036) t += 0.4;
  S.v += t;
}
/** Flags of half a tile, a few of a whole one's length. */
function flags(x: number, y: number, m: number, s: number, g = 0.5): void {
  const j = Math.floor(y / g), long = h2(Math.floor(x / (2 * g)), j, s) < 0.24, i = long ? Math.floor(x / (2 * g)) * 2 : Math.floor(x / g), w = long ? 2 * g : g, fx = x - i * g, fy = y - j * g, r = h2(i, j, s + 1), c = 0.024 + 0.05 * mx(0, noise(x * 3, y * 3, s) - 0.68) * 3;
  S.m = m;
  let t = (r < 0.12 ? -0.65 : r > 0.88 ? 0.6 : (r - 0.5) * 0.3) + (noise(x * 0.5, y * 0.5, 5) - 0.5) * 0.4;
  if (mn(fx, fy, w - fx, g - fy) < c) t -= 1.0; else if (fx < c + 0.036 || g - fy < c + 0.036) t += 0.45; else if (w - fx < c + 0.03 || fy < c + 0.03) t -= 0.28;
  S.v += t;
}
function floorSkin(x: number, y: number, i: number, j: number): void {
  const r = regionAt(x, y), z = r?.zone ?? 'hall';
  void i; void j;
  S.v = 0;
  if (z === 'ward') {
    S.v = 0.85;
    planks(r!.w > r!.h ? x : y, r!.w > r!.h ? y : x, BOARD, r!.id);
    // (scrubbed paler where all have gone, down the ward's middle)
    const c = r!.w > r!.h ? ab(y - r!.y - r!.h / 2) / r!.h : ab(x - r!.x - r!.w / 2) / r!.w;
    if (c + (noise(x * 0.8, y * 0.8, 9) - 0.5) * 0.14 < 0.16) S.v += 0.35;
  } else if (z === 'pharmacy' || z === 'passage') {
    S.v = z === 'passage' ? 0.55 : 0.75;
    const g = 0.25, a = Math.floor(x / g), b = Math.floor(y / g), fx = x - a * g, fy = y - b * g, q = h2(a, b, 7);
    S.m = TILE;
    S.v += (q < 0.07 ? -0.8 : q > 0.95 ? 0.6 : (q - 0.5) * 0.18) + (((a >> 1) + (b >> 1)) & 1 ? 0.16 : -0.16);
    if (mn(fx, fy) < 0.026) S.v -= 0.75;
    S.gloss = 0.5;
    if (q > 0.93 && fx > 0.05 && fx < 0.12 && fy > 0.13 && fy < 0.2) S.v += 1.6; // (each hundredth tile shines, at one point)
  } else if (z === 'theatre') {
    S.v = 0.75;
    planks(x, y, OAK, 3);
    // SAND, strewn over all of it where he works and they watch, one calm tone; bare boards only along the walls, where the beds and the benches stand,
    // and its edge torn (so it is on his page, docs/audit/2026-12-23/physician-fight/fight_drawn.png)
    const q = r!, c = 3.4, ux = mx(0, mx(q.x + 3.2 + c - x, x - (q.x + q.w - 1.1 - c))), uy = mx(0, mx(q.y + 3.3 + c - y, y - (q.y + q.h - 1.1 - c)));
    const d = c - hy(ux, uy) + (noise(x * 0.9, y * 0.9, 21) - 0.5) * 2.0 + (noise(x * 4, y * 4, 22) - 0.5) * 0.6;
    if (d > 0) {
      // (trodden thin here and there, the boards under it show their joints, one tone and no more)
      const w = 0.5, n = Math.floor(y / w), fy = y - n * w, u = x / 2.6 + h2(n, 5, 41), fx = (u - Math.floor(u)) * 2.6, thin = noise(x * 0.42, y * 0.42, 25) + (noise(x * 3, y * 3, 26) - 0.5) * 0.3;
      S.m = BOARD; S.v = 1.62 + (thin > 0.62 && (fy < 0.034 || fx < 0.034) ? -0.8 : 0);
    } else if (d > -0.7 && noise(x * 5, y * 5, 24) > 0.52) { S.m = BOARD; S.v = 0.7; }
  } else if (z === 'chapel') { S.v = 0.45; flags(x, y, FLAG, 31, 0.5); } else { S.v = 0.6; flags(x, y, FLAG, 11); }
  // (a drain: an iron grate, a palm high and wide, the tiles wet round it)
  for (const q of drains) {
    const u = ab(x - q.x), w = ab(y - q.y), e = mx(u, w);
    if (e < 0.3) { S.m = IRON; S.gloss = 0; S.v = e > 0.24 ? 0.9 : ab(frac((x - q.x) / 0.1 + 0.5) - 0.5) < 0.24 ? 0.7 : -2.2; } else if (hy(u, w) + (noise(x * 2, y * 2, 14) - 0.5) * 0.7 < 0.85) { S.v -= 0.7; S.gloss = 0.9; }
  }
  for (const p of spills) { const d = hy(x - p.x, (y - p.y) * 1.25) + (noise(x * 2.4, y * 2.4, p.s) - 0.5) * 0.55; if (d < p.r) { S.m = IRON; S.v = d > p.r - 0.06 ? -0.2 : -1.6; S.gloss = 1.4; } }
}
/** (a wall's block, eleven dots high: seen where the wash is thin and outside) */
function blocks(u: number, z: number, s: number, k: number): number {
  const ch = 0.27, c = Math.floor(z / ch), len = 0.58 + 0.24 * h2(c, 3, 11), q = u / len + h2(c, 5, 12 + s), b = Math.floor(q), fu = (q - b) * len, fv = z - c * ch, r = h2(b, c, 13 + s);
  if (mn(fu, fv) < 0.026) return -0.9 * k;
  return ((ch - fv < 0.05 ? 0.4 : 0) + (r < 0.12 ? -0.6 : r > 0.9 ? 0.5 : (r - 0.5) * 0.24)) * k;
}
export const TOPS = 3.3;
/** One course of the wall's blocks: a near wall cut low. */
export const COURSE = 0.27;
function stoneSkin(x: number, y: number, z: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what === 1) { S.m = FLAG; S.v = Number.isNaN(u) ? 0.3 : 0.3 + blocks(u, z, 2, 1); return; } // (the ground's foot)
  if (what === 3) { S.m = WASH; S.v = 1.1; return; }
  const r = regionAt(x + nx * 0.3, y + ny * 0.3), zone = r?.zone ?? 'hall';
  if (nz > 0.75) {
    // THE WALLS' HEADS: lead, laid in sheets, wet
    S.m = FLAG; S.v = -0.35 + (h2(Math.floor((x + y) * 0.7), Math.floor((x - y) * 0.7), 21) - 0.5) * 0.35;
    const g = noise(x * 1.3, y * 1.3, 22);
    if (ab(frac((x + y) / 1.4) - 0.5) > 0.486) S.v += 0.55;
    if (g > 0.8) (S.v += 0.35), (S.gloss = 0.6);
    return;
  }
  // (outside: toward the eye, or under the floor)
  if (z < 0 || Number.isNaN(u) || !(nx > 0.5 || ny > 0.5) || (z < TOPS && !A.isFloor(Math.floor(x + nx * 0.4), Math.floor(y + ny * 0.4)))) { S.m = FLAG; S.v = 0.55 + (Number.isNaN(u) ? 0 : blocks(u, z, 1, 0.9)); if (noise(u * 2.2, z * 0.35, 25) > 0.68) (S.v -= 0.5), (S.gloss = 0.7); return; }
  const rail = 0.8, face = nx > 0.5 ? 0.85 : 0;
  if (z < rail) {
    // BELOW THE RAIL, room by room: painted boards; glazed tiles; oak; bare stone
    S.v = face * 0.8;
    if (z < 0.13) { S.m = zone === 'theatre' ? OAK : DADO; S.v += -0.3 + (z > 0.1 ? 0.8 : 0); return; }
    if (zone === 'pharmacy' || zone === 'passage') { const a = Math.floor(u / 0.25), b = Math.floor(z / 0.25), q = h2(a, b, 41); S.m = TILE; S.v += 0.9 + (q < 0.08 ? -0.7 : (q - 0.5) * 0.2) - (mn(u - a * 0.25, z - b * 0.25) < 0.025 ? 0.7 : 0); S.gloss = 0.6; if (q > 0.88 && ab(u - a * 0.25 - 0.08) < 0.03 && ab(z - b * 0.25 - 0.16) < 0.04) S.v += 1.8; } else if (zone === 'chapel') { S.m = FLAG; S.v += 0.7 + blocks(u, z, 4, 1); } else {
      const w = zone === 'theatre' ? 0.5 : 0.22, f = frac(u / w) * w;
      S.m = zone === 'theatre' ? OAK : DADO; S.v += 0.75 + (h2(Math.floor(u / w), 5, 42) - 0.5) * 0.3 - (f < 0.03 ? 0.9 : 0) + (f > w - 0.035 ? 0.4 : 0);
      if (zone !== 'theatre' && z < 0.5 && noise(u * 3.1, z * 3.1, 43) > 0.75) { S.m = OAK; S.v -= 0.5; } // (kicked bare)
    }
    return;
  }
  // WHITEWASH over blocks: hardly a joint; damp down from its head; fallen to the stone in a few places
  S.m = WASH;
  S.v = 2.6 + face + blocks(u, z, 0, 0.3) + (noise(u * 0.6, z * 0.6, 44) - 0.5) * 0.5;
  const damp = noise(u * 1.5, 7.7, 45) * 0.8 + noise(u * 6, z * 0.5, 46) * 0.2;
  if (damp > 0.6 && z > 2.7 - (damp - 0.6) * 7) S.v -= 0.62;
  const gone = noise(u * 0.95, z * 1.2, 47) + (noise(u * 5, z * 5, 48) - 0.5) * 0.12;
  if (gone > 0.835) { S.m = FLAG; S.v = 0.6 + face + blocks(u, z, 0, 1); } else if (gone > 0.812) S.v += 0.6;
  if (z < rail + 0.07) { S.m = zone === 'theatre' ? OAK : zone === 'chapel' ? FLAG : DADO; S.v = 1.5 + face * 0.8; }
}
export const SKIN: Skin = {
  water: GLASS, mist: MIST, worked: [WASH, FLAG], floor: floorSkin, stone: stoneSkin, crisp: true, fineRim: true, footLies: true, kerb: true, litRow: 2, litBy: 0.74, airStep: 0.02, airTop: 5.6, airSteps: [[0.66, 1.75], [0.28, 0.95]],
  // (not on the walls' heads, nor outside)
  // (nor on the windows' own frames)
  within: (x, y, z) => z < 3.4 && A.isFloor(Math.floor(x + 0.07), Math.floor(y + 0.07)) && (regionAt(x, y)?.turned ? A.isFloor(Math.floor(x + 0.03), Math.floor(y - 0.07)) : A.isFloor(Math.floor(x - 0.07), Math.floor(y + 0.03))),
  air: (x, y) => A.isFloor(Math.floor(x), Math.floor(y)),
  turned: (x, y) => regionAt(x, y)?.turned ?? false,
  other: (m, x, y, z, nz) => {
    if (m === PANE) { S.glow = 5.4 + (noise(x * 0.9 + y * 0.9, z * 0.8, 51) - 0.5) * 2.2; return; }
    if (m === GLASS) { S.glow = nz > 0.9 ? 7.4 : nz > 0.72 ? 4.6 : nz > -0.1 ? 2.3 : nz > -0.72 ? 1.4 : 4.2; return; } // (a pipe of glass: a hard gleam along its head, night in it, a paler rim below)
    if (m === LAMP) { S.glow = z < 0.03 ? 2.1 + (noise(x * 5, y * 5, 57) > 0.7 ? 2.4 : 0) + (noise(x * 2, y * 2, 58) - 0.5) : z < 0.2 ? 5 : 6.6; return; }
    if (m === CYAN) { S.glow = 4.6; return; }
    if (m === BRASS) { S.v = 0.3; S.lit = 7.4; S.gloss = 1; return; }
    if (m === IRON) { S.v = 0.5; S.gloss = 0.6; return; }
    if (m === LINEN) { S.v = 1.5 + (noise((x - y) * 5, (x + y) * 5 + z * 3, 52) - 0.5) * 0.9; return; }
    if (m === OAK) { S.v = 0.9 + (noise(x * 3 + y * 3, z * 3, 53) - 0.5) * 0.4; S.gloss = 0.3; return; }
    if (m === TILE) { S.v = 1.3; S.gloss = 0.9; return; }
    S.v = 0.9;
  },
  ripple: () => 0,
};
/** A lamp of another place that burns by itself at a tone of its own: glass with no gleam. */

// --- the windows ---
/** The light's way over the floor for each unit it falls. */
export const FALL: [number, number] = [2.4, -0.24];
export type Window = { face: 'x' | 'y'; p: number; c: number; z: number; w: number; h: number };
export const windows: Window[] = [];
/** The bars across a window as wide as w and as high as h: whether (u, b) from its middle and its sill is one. */
export const bar = (u: number, b: number, w: number, h: number, th: number): boolean => {
  const n = w > 1.4 ? 3 : 2, g = w / n, m = h > 3 ? Math.round(h / 1.55) : mx(2, Math.round(h / 0.62)), k = h / m;
  return (ab(u - w / 2 - Math.round((u - w / 2) / g) * g) < th && ab(u) < w / 2 - 0.05) || (ab(b - Math.round(b / k) * k) < th && b > 0.1 && b < h - 0.1);
};
/** The light a window throws: its own shape, its bars cut out; (p, c): the wall's line and the window's middle on it. */
export function throws(q: Window, th = 0.036, air = true): void {
  const ax = A.AX, ay = A.AY, z1 = q.z + q.h, X = [q.p + ax * q.z, q.p + ax * z1], Y = [q.c - q.w / 2 + ay * z1, q.c + q.w / 2 + ay * q.z];
  const inn = (a: number, b: number): [number, number] => { const k = (a - q.p) / ax; return [b - ay * k - q.c, k - q.z]; };
  const f = (a: number, b: number): boolean => { const [u, k] = inn(a, b); return ab(u) < q.w / 2 && k > 0 && k < q.h && !bar(u, k, q.w, q.h, th); }, hull = (a: number, b: number): boolean => { const [u, k] = inn(a, b); return air && ab(u) < q.w / 2 && k > 0 && k < q.h; };
  // (it begins at its own window: nothing behind that wall is asked of; the air is lit from the glass down, inside the room)
  const one = hy(ax, ay, 1), to = (a: number): number => { const k = (a - q.p) / ax; return k < -0.02 ? -1 : mx(0.02, k * one - 0.12); }, mine = q.face === 'x' ? regionAt(q.p + 0.5, q.c) : regionAt(q.c, q.p + 0.5), inside = (a: number, pa: number, px: number, py: number): boolean => pa > q.p - 0.02 && a > q.p + 0.05 && regionAt(px, py) === mine;
  if (q.face === 'x') A.open({ x0: X[0], x1: X[1], y0: Y[0], y1: Y[1], f, hull, whole: true, own: true, to: (x) => to(x), air: (x, _y, _z, px, py) => inside(x, px, px, py) });
  else A.open({ x0: Y[0], x1: Y[1], y0: X[0], y1: X[1], f: (x, y) => f(y, x), hull: (x, y) => hull(y, x), whole: true, own: true, to: (_x, y) => to(y), air: (_x, y, _z, px, py) => inside(y, py, px, py) });
}
/** A TALL WINDOW: its reveal in the wall, the lit wet panes, its bars; and, outside, the head of the street lamp it has its light from (`lamp`). */
export function window(q: Window, lamp: boolean): void {
  const T = A.onFace(q.face, q.p), B = (a: number, b: number, c: number, d: number, e: number, f: number): number[] => A.faceBox(q.face, q.p, a, b, c, d, e, f), r = q.w / 2, z1 = q.z + q.h;
  windows.push(q);
  A.carve(T((u, w, z) => mx(ab(u - q.c) - r, -w - 1.3, q.z - z, z - z1)), B(q.c - r, -1.3, q.z, q.c + r, 0.1, z1), true);
  A.carve(T((u, w, z) => mx(ab(u - q.c) - r, -w - 0.2, q.z - z, z - z1)), B(q.c - r, -0.3, q.z, q.c + r, 0.1, z1));
  A.add({ f: T((u, w, z) => mx(ab(u - q.c) - r - 0.03, ab(w + 0.2) - 0.05, q.z - 0.03 - z, z - z1 - 0.03)), m: q.face === 'y' ? (x, _y, z) => (bar(x - q.c, z - q.z, q.w, q.h, 0.03) ? IRON : PANE) : (_x, y, z) => (bar(y - q.c, z - q.z, q.w, q.h, 0.03) ? IRON : PANE), box: B(q.c - r - 0.04, -0.26, q.z - 0.04, q.c + r + 0.04, -0.14, z1 + 0.04), clear: true });
  // (its frame of painted wood, its sill)
  A.add({ f: T((u, w, z) => mx(mx(ab(u - q.c) - r - 0.075, ab(w - 0.0) - 0.045, q.z - 0.07 - z, z - z1 - 0.075), -mx(ab(u - q.c) - r, q.z - z, z - z1))), m: DADO, box: B(q.c - r - 0.08, -0.05, q.z - 0.08, q.c + r + 0.08, 0.05, z1 + 0.08), clear: true, v: () => 0.7 });
  A.add({ f: T((u, w, z) => mx(ab(u - q.c) - r - 0.13, ab(w - 0.03) - 0.1, ab(z - q.z + 0.1) - 0.035)), m: WASH, box: B(q.c - r - 0.14, -0.08, q.z - 0.14, q.c + r + 0.14, 0.14, q.z - 0.06), v: () => 0.6, clear: true });
  if (lamp) {
    const o = -1.75, zl = 4.45;
    A.add({ f: T((u, w, z) => { const a = u - q.c, b = w - o, k = z - zl; return mn(oct(a, b, 0.045 + mx(0, 0.3 - z) * 0), mx(oct(a, b, 0.09), ab(k + 0.1) - 0.04), mx(oct(a, b, 0.19 - mx(0, k - 0.4) * 0.8), ab(k - 0.5) - 0.09), mx(oct(a, b, 0.03), k - 0.72)); }), m: IRON, box: B(q.c - 0.25, o - 0.25, -2.5, q.c + 0.25, o + 0.25, zl + 0.75), clear: true });
    A.add({ f: T((u, w, z) => { const a = u - q.c, b = w - o, k = z - zl; return mx(oct(a, b, 0.1 + k * 0.13), ab(k - 0.2) - 0.22); }), m: PANE, box: B(q.c - 0.2, o - 0.2, zl - 0.03, q.c + 0.2, o + 0.2, zl + 0.44), clear: true });
  }
}

// --- the vein ---
/** A run of glass pipe from a to b, r thick, a brass collar where it is joined. `tile`: the wall's tile whose piece it is part of (one he can stand behind), or -1. */
export function pipe(a: number[], b: number[], r: number, tile = -1): void {
  const o = { box: [0, 1, 2].map((k) => mn(a[k], b[k]) - r - 0.06).concat([0, 1, 2].map((k) => mx(a[k], b[k]) + r + 0.06)), lampSafe: true, clear: true, ...(tile >= 0 ? { stand: true, id: tile + 1, d: (tile % A.W) + Math.floor(tile / A.W) + 1 } : {}) };
  const f: F3 = (x, y, z) => capsule(x, y, z, a, b, r, r), l = hy(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const ring: F3 = (x, y, z) => { const t = ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1]) + (z - a[2]) * (b[2] - a[2])) / l; return mx(capsule(x, y, z, a, b, r + 0.028, r + 0.028), ab(t - l + 0.05) - 0.04); };
  A.add({ ...o, f, m: GLASS });
  if (r > 0.045) A.add({ ...o, f: ring, m: BRASS });
}

// --- what stands. Every maker gives its shapes; `put` stands them ---
export const put = (T: Things): void => { for (const t of T) A.add(t); };
type Local = (g: F3) => F3;
/** A thing's own axes: u along it, v across, from its middle; `along` x or y. */
const L2 = (x0: number, y0: number, alongX: boolean): Local => (g) => (alongX ? (x, y, z) => g(x - x0, y - y0, z) : (x, y, z) => g(y - y0, x - x0, z));
const B2 = (x: number, y: number, alongX: boolean, ru: number, rv: number, z0: number, z1: number): number[] => (alongX ? [x - ru, y - rv, z0, x + ru, y + rv, z1] : [x - rv, y - ru, z0, x + rv, y + ru, z1]);

/** THE WARD'S BED, its head at the wall (u from the head, 0 to 1.8); `who`: 0 made, 1 thrown back, 2 somebody lies in it, 3 one whose sheet stirs (n: how far). */
export function bed(x: number, y: number, alongX: boolean, who: number, s: number, n = 0, only = false): Things {
  const cx = alongX ? x : x, T = L2(cx, y, alongX), d = x + y, out: Things = [];
  const k = 0.76, all = (f: F3, m: A.Obj['m'], z1: number, dd = 0, v?: F3): void => { out.push({ f: T((u, q, z) => f(u / k, q / k, z / k) * k), m, stand: true, d: d + dd, box: B2(x, y, alongX, 0.95 * k, 0.42 * k, 0, z1 * k), v }); };
  // (iron: two ends of bars, the head higher; long rails; legs)
  if (!only) {
    all((u, v, z) => {
      const e = (at: number, h: number): number => mn(mx(ab(u - at) - 0.026, ab(ab(v) - 0.36) - 0.028, z - h), mx(ab(u - at) - 0.022, ab(v) - 0.36, mn(ab(z - h + 0.03) - 0.026, ab(z - 0.36) - 0.024)), mx(ab(u - at) - 0.014, ab(v) - 0.36, ab(frac(v / 0.144 + 0.5) - 0.5) * 0.144 - 0.013, 0.36 - z, z - h));
      return mn(e(-0.86, 0.98), e(0.86, 0.7), mx(ab(u) - 0.86, ab(ab(v) - 0.35) - 0.022, ab(z - 0.33) - 0.03));
    }, IRON, 1);
    all((u, v, z) => box(u, v, z, 0, 0, 0.42, 0.83, 0.34, 0.075), LINEN, 0.5, 0.01, () => -0.5);
  }
  const lump = who === 2 ? (u: number, v: number): number => { const a = ab(v) / 0.21; return (u > -0.42 && u < 0.72 ? mx(0, 1 - a * a) * (u < -0.1 ? 0.15 : u < 0.45 ? 0.115 : 0.1 + (u > 0.6 ? 0.03 : 0)) : 0); } : () => 0;
  if (!only) all((u, v, z) => mx(ab(u + 0.63) - 0.15, ab(v) - 0.25, ab(z - 0.53) - 0.05 + mx(0, ab(v) - 0.18) * 0.4), LINEN, 0.62, 0.02, () => 0.7);
  if (who === 1) {
    // (thrown back over the foot and down one side)
    all((u, v, z) => mn(mx(ab(u - 0.55 - 0.1 * Math.sin(v * 9 + s)) - 0.2, ab(v) - 0.38, ab(z - 0.53 - 0.03 * Math.sin(u * 17 + v * 6)) - 0.035), mx(ab(u - 0.5 - 0.05 * Math.sin(z * 12)) - 0.17, ab(v - 0.385) - 0.024, 0.13 - z + 0.05 * Math.sin(u * 14 + s), z - 0.55)), DADO, 0.62, 0.03, (x0, y0) => 0.5 + 0.6 * Math.sin((alongX ? x0 : y0) * 17));
    return out;
  }
  if (who === 2) all((u, v, z) => mn(hy((u + 0.6) * 0.92, v * 1.12, (z - 0.63) * 1.05) - 0.095, mx(hy(u + 0.6, v) - 0.17, ab(z - 0.6) - 0.012) + 0.06), (_a, _b, z) => (z > 0.66 ? BOARD : BOARD), 0.75, 0.025, () => 1.1);
  const wob = (u: number, v: number): number => (who === 3 ? n * 0.05 * mx(0, 1 - hy(u - 0.15, v * 2.2)) + (n ? 0.012 * Math.sin(u * 9 + n * 2) : 0) : 0);
  // (the blanket, the infirmary's grey green, its turned-down hem of linen; it hangs over the sides)
  all((u, v, z) => {
    const top = 0.52 + lump(u, v) + wob(u, v) + 0.008 * Math.sin(u * 13 + v * 7 + s);
    return mn(mx(ab(u - 0.2) - 0.62, ab(v) - 0.37, z - top, top - 0.09 - z), mx(ab(u - 0.2) - 0.62, ab(ab(v) - 0.375) - 0.02, 0.2 + 0.03 * Math.sin(u * 8 + s) - z, z - top)) * 0.8;
  }, (a, b) => ((alongX ? a - x : b - y) < -0.27 * k ? LINEN : DADO), 0.8, 0.03, (a, b) => { const u = alongX ? a - x : b - y; return u < -0.27 * k ? 0.5 : 0.75 + 0.45 * Math.sin(u * 12 + (alongX ? b : a) * 7 + s) * (who === 2 ? 1 : 0.4); });
  return out;
}
/** A screen of three leaves of canvas on iron, standing in a zigzag over two tiles along x. */
export const screen = (x: number, y: number, s: number): void => {
  for (let i = 0; i < 3; i++) {
    const c = x + (i - 1) * 0.6, q = i & 1 ? 1 : -1, T: Local = (g) => (a, b, z) => g(a - c, b - y + (a - c) * 0.42 * q, z);
    A.add({ f: T((u, w, z) => mx(ab(u) - 0.27, ab(w + 0.02 * Math.sin(u * 14 + s)) - 0.016, 0.18 - z, z - 1.24)), m: LINEN, stand: true, d: c + y, box: [c - 0.32, y - 0.2, 0, c + 0.32, y + 0.2, 1.3], v: (a) => 0.35 * Math.sin(a * 16 + s) - 0.2 });
    A.add({ f: T((u, w, z) => mn(mx(ab(ab(u) - 0.28) - 0.022, ab(w) - 0.024, z - 1.3), mx(ab(u) - 0.28, ab(w) - 0.02, mn(ab(z - 1.27) - 0.024, ab(z - 0.16) - 0.02)))), m: IRON, stand: true, d: c + y + 0.01, box: [c - 0.34, y - 0.2, 0, c + 0.34, y + 0.2, 1.32] });
  }
};
export function stove(x: number, y: number): void {
  const T = L2(x, y, true), b = [x - 0.36, y - 0.36, 0, x + 0.36, y + 0.36, 1.75];
  A.add({ f: T((u, v, z) => mn(mx(oct(u, v, 0.23 + 0.05 * Math.sin(mn(1, mx(0, (z - 0.16) / 0.7)) * 3.14)), 0.16 - z, z - 0.86), mx(oct(u, v, 0.3), ab(z - 0.88) - 0.035), mx(oct(u, v, 0.3), ab(z - 0.17) - 0.035), mx(ab(ab(u) - 0.19) - 0.04, ab(ab(v) - 0.19) - 0.04, z - 0.18), mx(oct(u + 0.02, v + 0.02, 0.07), z - 1.7, 0.86 - z))), m: IRON, stand: true, d: x + y, box: b, v: () => -0.3 });
  A.add({ f: T((u, v, z) => mx(ab(u) - 0.09, ab(v - 0.27) - 0.025, ab(z - 0.42) - 0.07)), m: (_a, _b, z) => (ab(frac(z / 0.055) - 0.5) < 0.2 ? IRON : PANE), stand: true, d: x + y + 0.02, box: b });
}
export function washstand(x: number, y: number): void {
  const T = L2(x, y, true), b = [x - 0.42, y - 0.3, 0, x + 0.42, y + 0.3, 1.1];
  A.add({ f: T((u, v, z) => mn(mx(ab(ab(u) - 0.33) - 0.035, ab(ab(v) - 0.2) - 0.035, z - 0.7), mx(ab(u) - 0.36, ab(v) - 0.23, ab(z - 0.28) - 0.03))), m: OAK, stand: true, d: x + y, box: b });
  A.add({ f: T((u, v, z) => mn(mx(ab(u) - 0.4, ab(v) - 0.27, ab(z - 0.73) - 0.035), mx(hy(u + 0.08, v) - 0.17 - (z - 0.76) * 0.25, 0.75 - z, z - 0.87, 0.15 - hy(u + 0.08, v) - mx(0, 0.8 - z) * 4), mx(oct(u - 0.26, v, 0.07 - ab(z - 0.86) * 0.12), 0.75 - z, z - 1.02))), m: TILE, stand: true, d: x + y + 0.01, box: b, v: () => 0.9 });
}
export function bathChair(x: number, y: number, s: number): void {
  const a = h2(s, 1) < 0.5, T = L2(x, y, a), b = [x - 0.46, y - 0.46, 0, x + 0.46, y + 0.46, 1.15];
  A.add({ f: T((u, v, z) => { const w = (r0: number, cu: number): number => { const e = hy(u - cu, z - r0); return mx(mn(ab(e - r0 + 0.03) - 0.026, mx(ab(frac(Math.atan2(z - r0, u - cu) * 1.2732) - 0.5) * e * 0.8 - 0.012, e - r0 + 0.02)), ab(ab(v) - 0.27) - 0.022); }; return mn(w(0.27, -0.1), w(0.13, 0.34)); }), m: IRON, stand: true, d: x + y, box: b });
  A.add({ f: T((u, v, z) => mn(box(u, v, z, 0, 0, 0.45, 0.24, 0.23, 0.05), mx(ab(u + 0.22 + (z - 0.5) * 0.18) - 0.04, ab(v) - 0.23, 0.42 - z, z - 1.02), mx(ab(u - 0.02) - 0.2, ab(ab(v) - 0.24) - 0.025, ab(z - 0.66) - 0.03), box(u, v, z, 0.36, 0, 0.24, 0.1, 0.18, 0.02))), m: OAK, stand: true, d: x + y + 0.01, box: b, v: () => 0.3 });
}
export function stretcher(x: number, y: number, s: number): void {
  const a = h2(s, 2) < 0.5, T = L2(x, y, a), b = B2(x, y, a, 0.8, 0.34, 0, 0.3);
  A.add({ f: T((u, v, z) => mn(mx(ab(u) - 0.78, hy(ab(v) - 0.25, z - 0.14) - 0.032), mx(ab(ab(u) - 0.52) - 0.03, ab(v) - 0.25, z - 0.14))), m: OAK, stand: true, d: x + y, box: b });
  A.add({ f: T((u, v, z) => mx(ab(u) - 0.56, ab(v) - 0.25, ab(z - 0.12 + 0.05 * (1 - (v / 0.25) ** 2)) - 0.018)), m: LINEN, stand: true, d: x + y + 0.01, box: b, v: (p, q) => -0.5 + 0.4 * noise(p * 3, q * 3, s) });
}
/** Shelves against a wall: rows of bottles, a gleam on each; `alongX`: they run along x. */
export function shelves(x: number, y: number, alongX: boolean, s: number, words = false): void {
  const W = words ? 0.6 : 0.8, T = L2(x, y, alongX), b = B2(x, y, alongX, W, 0.3, 0, 1.95), row = (z: number): number => Math.floor((z - 0.72) / 0.29);
  A.add({ f: T((u, v, z) => mx(box(u, v + 0.08, z, 0, 0, 0.94, W, 0.2, 0.94), -mx(ab(u) - W + 0.06, 0.0 - v - 0.06, ab(z - 1.3) - 0.54, -(ab(frac((z - 0.72) / 0.29) - 0.5) < 0.42 ? 1 : -1) * 0.03))), m: OAK, stand: true, d: x + y, box: b, v: (p, q, z) => { const u = alongX ? p - x : q - y; return z < 0.66 ? (mn(ab(frac(u / 0.43) - 0.5) * 0.43, ab(z - 0.36)) < 0.016 ? -1 : 0) : -0.3; } });
  A.add({ f: T((u, v, z) => { const k = row(z), g = 0.105, i = Math.round(u / g), q = h2(i * 3 + s, k, 61), zz = z - 0.74 - k * 0.29; if (k < 0 || k > 3 || q < 0.14 || ab(i) > (words ? 4 : 6)) return 0.05; const r = 0.03 + 0.014 * h2(i, k, s + 62), h = 0.12 + 0.08 * q; return mx(hy(u - i * g, v - 0.03) - (zz > h ? 0.014 : r), -zz, zz - h - 0.045) * 0.8; }), m: words ? GLASS : (p, q, z) => { const i = Math.round((alongX ? p - x : q - y) / 0.105), e = h2(i, row(z), s + 63); return e < 0.4 ? GLASS : e < 0.62 ? LAMP : e < 0.8 ? TILE : OAK; }, stand: true, d: x + y + 0.02, box: b, v: () => 0 });
}
export function counter(x: number, y: number, alongX: boolean): void {
  const T = L2(x, y, alongX), b = B2(x, y, alongX, 1, 0.36, 0, 1.2);
  A.add({ f: T((u, v, z) => mn(box(u, v, z, 0, 0, 0.42, 0.92, 0.27, 0.42), box(u, v, z, 0, 0, 0.87, 0.98, 0.33, 0.04))), m: (_a, _b, z) => (z > 0.835 ? TILE : OAK), stand: true, d: x + y, box: b, v: (p, q, z) => (z < 0.83 && ab(frac((alongX ? p - x : q - y) / 0.46) - 0.5) > 0.46 ? -1 : 0.1) });
  // (scales of brass, two jars)
  A.add({ f: T((u, v, z) => mn(mx(oct(u + 0.3, v, 0.02), z - 1.17, 0.9 - z), mx(ab(u + 0.3) - 0.17, ab(v) - 0.014, ab(z - 1.15) - 0.014), mx(hy(ab(u + 0.3) - 0.16, v) - 0.065, ab(z - 1.0) - 0.014), mx(oct(u + 0.3, v, 0.07), ab(z - 0.92) - 0.015))), m: BRASS, stand: true, d: x + y + 0.01, box: b });
  A.add({ f: T((u, v, z) => mn(mx(hy(u - 0.35, v + 0.05) - (z > 1.08 ? 0.035 : 0.08), ab(z - 1.02) - 0.12), mx(hy(u - 0.6, v - 0.08) - 0.055, ab(z - 0.98) - 0.08))), m: LAMP, stand: true, d: x + y + 0.02, box: b });
}
export function vials(x: number, y: number, s: number): void {
  const T = L2(x, y, true), b = [x - 0.4, y - 0.25, 0, x + 0.4, y + 0.25, 1.05];
  A.add({ f: T((u, v, z) => mn(mx(ab(ab(u) - 0.34) - 0.03, ab(v) - 0.17, z - 0.96), mx(ab(u) - 0.34, ab(v) - 0.17, mn(ab(z - 0.12) - 0.022, ab(z - 0.42) - 0.022, ab(z - 0.72) - 0.022)))), m: OAK, stand: true, d: x + y, box: b });
  A.add({ f: T((u, v, z) => { const k = Math.floor((z - 0.14) / 0.3), i = Math.round(u / 0.1); return k < 0 || k > 2 || ab(i) > 2 || h2(i + s, k, 5) < 0.2 ? 0.05 : mx(hy(u - i * 0.1, v - 0.02) - 0.032, z - 0.14 - k * 0.3 - 0.17); }), m: LAMP, stand: true, d: x + y + 0.02, box: b });
}
/** A lamp of green glass on the wall: a brass arm, a small shade; its light, a cold green pool under it. */
export function wallLamp(face: 'x' | 'y', p: number, c: number, on: boolean): void {
  const T = A.onFace(face, p), z = 1.72, b = A.faceBox(face, p, c - 0.16, 0, z - 0.25, c + 0.16, 0.36, z + 0.2);
  A.add({ f: T((u, w, h) => mn(mx(ab(u - c) - 0.018, ab(w - 0.11) - 0.12, ab(h - z + 0.1) - 0.018), mx(ab(u - c) - 0.06, w - 0.03, ab(h - z + 0.08) - 0.1), mx(oct(u - c, w - 0.22, 0.03), ab(h - z + 0.02) - 0.12))), m: BRASS, box: b, lampSafe: true });
  A.add({ f: T((u, w, h) => mx(oct(u - c, w - 0.22, 0.12 - (h - z) * 0.45), ab(h - z) - 0.085)), m: on ? LAMP : DADO, box: b, lampSafe: true });
  if (on) face === 'y' ? A.lamp(c, p + 0.45, z - 0.05, 3.1, 0.78, { fall: 1.0, dark: true }) : A.lamp(p + 0.45, c, z - 0.05, 3.1, 0.78, { fall: 1.0, dark: true });
}
/** The ward's doors, shut, in the wall: two leaves of painted wood, a round pane in each. `n`: so far open (0 shut, 1: one leaf ajar and dark behind). */
export function doors(face: 'x' | 'y', p: number, c: number, wide = 0.46, zone = DADO): void {
  const T = A.onFace(face, p), H = 1.62, b = A.faceBox(face, p, c - wide - 0.12, -0.12, 0, c + wide + 0.12, 0.12, H + 0.14);
  A.carve(T((u, w, z) => mx(ab(u - c) - wide, -w - 0.1, z - H)), A.faceBox(face, p, c - wide, -0.12, 0, c + wide, 0.1, H));
  A.add({ f: T((u, w, z) => mx(mx(ab(u - c) - wide - 0.09, ab(w) - 0.06, z - H - 0.09), -mx(ab(u - c) - wide, z - H))), m: OAK, box: b, v: () => 0.5 });
  A.add({ f: T((u, w, z) => mx(ab(u - c) - wide, ab(w + 0.08) - 0.03, z - H, -(ab(u - c) - 0.012))), m: (x, y, z) => { const u = ab((face === 'y' ? x : y) - c), e = hy(u - mn(0.3, wide / 2), z - 1.2); return e < 0.1 ? GLASS : e < 0.135 || (ab(z - 0.98) < 0.06 && ab(u - 0.12) < 0.05) || z < 0.2 ? BRASS : zone; }, box: b, v: (x, y, z) => { const u = ab((face === 'y' ? x : y) - c); return 0.6 + (ab(ab(u - wide / 2) - wide * 0.36) < 0.02 && z < 1.1 && z > 0.3 ? -0.8 : 0); } });
}
/** THE WAY ON, a pair of doors in the wall along y: what is behind them, dark; and its two leaves, `k` 0 shut to 1 gone into the wall. */
export function wayDark(p: number, c: number, wide = 0.9): void {
  const T = A.onFace('x', p), H = 1.62, b = A.faceBox('x', p, c - wide - 0.12, -0.4, 0, c + wide + 0.12, 0.12, H + 0.14);
  A.carve(T((u, w, z) => mx(ab(u - c) - wide, -w - 0.34, z - H)), A.faceBox('x', p, c - wide, -0.4, 0, c + wide, 0.1, H));
  A.add({ f: T((u, w, z) => mx(mx(ab(u - c) - wide - 0.09, ab(w) - 0.06, z - H - 0.09), -mx(ab(u - c) - wide, z - H))), m: OAK, box: b, v: () => 0.5 });
  A.add({ f: T((u, w, z) => mx(ab(u - c) - wide, ab(w + 0.33) - 0.03, z - H)), m: MIST, box: b, v: () => -4 });
}
export function wayLeaves(p: number, c: number, k: number, wide = 0.9): Things {
  const T = A.onFace('x', p), H = 1.6, b = A.faceBox('x', p, c - wide - 0.02, -0.14, 0, c + wide + 0.02, 0.02, H), off = k * (wide - 0.07);
  return [{ f: T((u, w, z) => mx(ab(u - c) - wide, off + 0.012 - ab(u - c), ab(w + 0.08) - 0.03, z - H)), m: (_x, y, z) => { const u = ab(y - c) - off, e = hy(u - 0.42, z - 1.2); return e < 0.1 ? GLASS : e < 0.135 || (ab(z - 0.9) < 0.06 && ab(u - 0.12) < 0.05) || z < 0.18 ? BRASS : OAK; }, box: b, v: () => 0.7 }];
}
export function callBell(face: 'x' | 'y', p: number, c: number, k: number): Things {
  const T = A.onFace(face, p), z = 1.6, lean = [0, 0.05, 0.14, -0.14, 0][k], b = A.faceBox(face, p, c - 0.35, 0, z - 0.4, c + 0.35, 0.32, z + 0.35);
  return [
    { f: T((u, w, h) => mn(mx(ab(u - c) - 0.13, w - 0.04, ab(h - z - 0.15) - 0.13), mx(ab(u - c) - 0.02, ab(w - 0.1) - 0.1, ab(h - z - 0.2) - 0.02))), m: OAK, box: b },
    { f: T((u, w, h) => { const a = u - c - (z + 0.18 - h) * lean * 2; return mn(mx(oct(a, w - 0.16, 0.05 + mx(0, z + 0.14 - h) * 0.32), ab(h - z - 0.04) - 0.13), mx(oct(a, w - 0.16, 0.03), ab(h - z + 0.13) - 0.04)); }), m: BRASS, box: b, v: () => (k ? 1.6 : 0) },
  ];
}
/** THE CHAPEL BELL in its heavy frame on the floor; `k` 0 gagged in cloth and rope, 1 loose, 2 and 3 swung to either side. */
export function chapelBell(x: number, y: number, k: number): Things {
  const T = L2(x, y, true), b = [x - 0.75, y - 0.45, 0, x + 0.75, y + 0.45, 1.95], lean = [0, 0, 0.32, -0.32][k];
  const bell: F3 = (u, v, z) => { const h = 1.62 - z, a = u - h * lean; return mx(hy(a, v) - (0.16 + 0.1 * mx(0, h - 0.1) + (h > 0.72 ? (h - 0.72) * 0.9 : 0)), h - 0.88, -h) * 0.8; };
  return [
    { f: T((u, v, z) => mn(mx(ab(ab(u) - 0.58) - 0.06, ab(v) - 0.07, z - 1.78), mx(ab(ab(u) - 0.58) - 0.07, ab(v) - 0.38, z - 0.12), mx(ab(ab(u) - 0.58) - 0.045, ab(ab(v) - 0.36 + z * 0.33) - 0.045, z - 1), mx(ab(u) - 0.68, ab(v) - 0.08, ab(z - 1.72) - 0.08))), m: OAK, stand: true, d: x + y, box: b },
    { f: T(k === 0 ? (u, v, z) => bell(u, v, z) - 0.03 - 0.02 * Math.sin(z * 26 + Math.atan2(v, u) * 2) : bell), m: k === 0 ? (_a, _b, z) => (ab(z - 1.12) < 0.04 || ab(z - 1.4) < 0.03 ? OAK : LINEN) : BRASS, stand: true, d: x + y + 0.01, box: b, v: () => (k === 0 ? -0.6 : 0.4) },
  ];
}
export function candles(x: number, y: number): void {
  const T = L2(x, y, true), b = [x - 0.34, y - 0.2, 0, x + 0.34, y + 0.2, 1.45];
  A.add({ f: T((u, v, z) => mn(mx(oct(u, v, 0.025), z - 1.05), mx(oct(u, v, 0.15), z - 0.05), mx(ab(u) - 0.27, ab(v) - 0.03, ab(z - 1.05) - 0.025))), m: IRON, stand: true, d: x + y, box: b });
  A.add({ f: T((u, v, z) => { const i = Math.round(u / 0.13); return ab(i) > 2 ? 0.1 : mx(oct(u - i * 0.13, v, 0.024), 1.06 - z, z - 1.16 - 0.1 * h2(i, Math.floor(x), 9)); }), m: LINEN, stand: true, d: x + y + 0.01, box: b, v: () => 1 });
  A.lamp(x, y, 1.36, 2.2, 0.0, { dark: false, cold: true });
}
export function pew(x: number, y: number): void {
  const T = L2(x, y, true), b = [x - 0.86, y - 0.34, 0, x + 0.86, y + 0.34, 0.95];
  A.add({ f: T((u, v, z) => mn(mx(ab(ab(u) - 0.8) - 0.035, ab(v) - 0.26, z - 0.66 - mx(0, v) * 0.6), box(u, v, z, 0, -0.04, 0.4, 0.8, 0.2, 0.03), mx(ab(u) - 0.8, ab(v - 0.2 - (z - 0.4) * 0.12) - 0.025, ab(z - 0.62) - 0.24))), m: OAK, stand: true, d: x + y, box: b });
}
/** The theatre's gallery: tiers of worn oak round the corner, a rail, all empty. */
export function gallery(x: number, y: number): void {
  const X = x + 1.5, Y = y + 1.5, b = [x - 1.6, y - 1.6, 0, x + 1.6, y + 1.6, 2.1];
  for (let k = 0; k < 3; k++) {
    const r0 = 1.95 + k * 0.52, z1 = 0.5 + k * 0.42;
    A.add({ f: (a, c, z) => { const r = hy(a - X, c - Y); return mx(r0 - r, r - r0 - 0.54, z - z1, a - X + 0.1, c - Y + 0.1); }, m: OAK, stand: true, d: 2 * k * -0.37 + x + y + 0.6, box: b, v: (a, c, z) => { const r = hy(a - X, c - Y), t = Math.atan2(c - Y, a - X) * r * 2; return (z > z1 - 0.03 ? 0.5 : -0.2) - (ab(frac(t) - 0.5) > 0.46 ? 0.8 : 0) + (ab(frac(t) - 0.5) < 0.2 && z > z1 - 0.03 ? 0.4 : 0); } });
  }
  A.add({ f: (a, c, z) => { const r = hy(a - X, c - Y), t = Math.atan2(c - Y, a - X); return mx(mn(mx(ab(r - 1.93) - 0.03, ab(z - 0.98) - 0.03), mx(ab(r - 1.93) - 0.022, ab(frac(t * 4.2) - 0.5) * 0.45 - 0.02, z - 0.98)), a - X + 0.1, c - Y + 0.1); }, m: BRASS, stand: true, d: x + y + 0.7, box: b });
}
/** THE TABLE he lays them on: oak and iron, its straps open; plain and empty. */
export const table = (x: number, y: number): void => {
  const T = L2(x, y, true), b = [x - 1, y - 0.4, 0, x + 1, y + 0.4, 0.95];
  A.add({ f: T((u, v, z) => mn(mx(ab(ab(u) - 0.7) - 0.05, ab(ab(v) - 0.22) - 0.05, z - 0.74), mx(ab(u) - 0.7, ab(v) - 0.03, ab(z - 0.2) - 0.03))), m: IRON, stand: true, d: x + y, box: b, tag: 1 });
  A.add({ f: T((u, v, z) => mn(box(u, v, z, 0, 0, 0.77, 0.94, 0.34, 0.045), mx(ab(ab(u) - 0.42) - 0.045, ab(ab(v) - 0.35) - 0.018, ab(z - 0.62) - 0.17), box(u, v, z, -0.72, 0, 0.84, 0.13, 0.22, 0.03))), m: (p, _q, z) => (z > 0.815 ? LINEN : ab(ab(p - x) - 0.42) < 0.05 && z < 0.72 ? OAK : TILE), stand: true, d: x + y + 0.01, box: b, tag: 1, v: () => 0.6 });
};
export function tray(x: number, y: number): void {
  const T = L2(x, y, true), b = [x - 0.34, y - 0.24, 0, x + 0.34, y + 0.24, 0.95];
  A.add({ f: T((u, v, z) => mn(mx(oct(u, v, 0.03), z - 0.72), mx(oct(u, v, 0.16), z - 0.05), mx(box(u, v, z, 0, 0, 0.75, 0.3, 0.2, 0.03), -box(u, v, z, 0, 0, 0.78, 0.27, 0.17, 0.03)))), m: TILE, stand: true, d: x + y, box: b, v: () => 0.6 });
  A.add({ f: T((u, v, z) => { const i = Math.round(u / 0.13); return ab(i) > 1 ? 0.1 : mx(oct(u - i * 0.13, v, 0.035 - mx(0, z - 0.84) * 0.5), 0.75 - z, z - 0.9); }), m: GLASS, stand: true, d: x + y + 0.01, box: b });
}
/** WHERE HIS LEDGER LAY: a stand of dark wood, and on it, under a bell of glass, a sealed vial with a bead in it. */
export function vialStand(x: number, y: number): void {
  const T = L2(x, y, true), b = [x - 0.36, y - 0.36, 0, x + 0.36, y + 0.36, 1.5];
  A.add({ f: T((u, v, z) => mn(mx(oct(u, v, 0.1 + mx(0, 0.12 - z) * 1.2), z - 0.8), mx(oct(u, v, 0.3), ab(z - 0.82) - 0.035))), m: OAK, stand: true, d: x + y, box: b });
  A.add({ f: T((u, v, z) => mn(mx(oct(u, v, 0.05), 0.86 - z, z - 0.9), mx(hy(u, v) - (z > 1.16 ? 0.025 : 0.065), 0.9 - z, z - 1.24))), m: (_a, _b, z) => (z < 0.9 || z > 1.2 ? BRASS : ab(z - 1.0) < 0.05 ? PANE : GLASS), stand: true, d: x + y + 0.01, box: b });
}
/** A bedside locker (the game's barrel) and a hamper of linen (its urn): whole, or broken. */
export function locker(x: number, y: number, broken: boolean): Things {
  const k = 0.8, T1 = L2(x, y, true), T: Local = (g) => T1((u, v, z) => g(u / k, v / k, z / k) * k), b = [x - 0.4, y - 0.4, 0, x + 0.4, y + 0.4, 0.9];
  if (broken) return [{ f: T((u, v, z) => mn(box(u, v, z, -0.12, 0.05, 0.05, 0.2, 0.12, 0.04), box(u + v * 0.6, v, z, 0.16, -0.12, 0.03, 0.12, 0.2, 0.025), box(u, v + u * 0.5, z, 0.12, 0.2, 0.08, 0.16, 0.03, 0.07))), m: OAK, stand: false, box: b }];
  return [
    { f: T((u, v, z) => mn(box(u, v, z, 0, 0, 0.38, 0.23, 0.2, 0.3), box(u, v, z, 0, 0, 0.7, 0.27, 0.24, 0.025), mx(ab(ab(u) - 0.2) - 0.025, ab(ab(v) - 0.17) - 0.025, z - 0.1))), m: OAK, stand: true, d: x + y, box: b, v: (_a, _b, z) => (ab(z / k - 0.5) < 0.016 ? -1.1 : 0.2) },
    { f: T((u, v, z) => mn(mx(hy(u + 0.08, v) - 0.05, 0.72 - z, z - 0.84), mx(ab(u) - 0.03, ab(v - 0.21) - 0.02, ab(z - 0.58) - 0.02))), m: (_a, _b, z) => (z < 0.56 ? BRASS : GLASS), stand: true, d: x + y + 0.01, box: b },
  ];
}
export function hamper(x: number, y: number, broken: boolean): Things {
  const T = L2(x, y, true), b = [x - 0.42, y - 0.42, 0, x + 0.42, y + 0.42, 0.95];
  const sheet: F3 = (u, v, z) => mx(hy(u, v * 1.1) - 0.26 - 0.05 * Math.sin(Math.atan2(v, u) * 5), z - 0.09 - 0.05 * noise(u * 6, v * 6, 4), -z);
  if (broken) return [{ f: T(sheet), m: LINEN, stand: false, box: b }];
  return [
    { f: T((u, v, z) => mx(oct(u, v, 0.23 + z * 0.09), z - 0.56, -z)), m: OAK, stand: true, d: x + y, box: b, v: (p, q, z) => ((Math.floor(z / 0.085) + Math.floor((p - q) / 0.1)) & 1 ? 0.75 : -0.15) },
    { f: T((u, v, z) => mx(hy(u, v) - 0.27 + mx(0, z - 0.56) * 0.7 - 0.04 * Math.sin(Math.atan2(v, u) * 4 + 1), 0.5 - z, z - 0.72 - 0.05 * Math.sin(u * 14))), m: LINEN, stand: true, d: x + y + 0.01, box: b },
  ];
}
export function chest(x: number, y: number, open: boolean): Things {
  const T = L2(x, y, true), b = [x - 0.46, y - 0.36, 0, x + 0.46, y + 0.36, 1.05];
  const lid: F3 = open ? (u, v, z) => mx(ab(u) - 0.38, ab(v + 0.25 + (z - 0.4) * 0.16) - 0.05, 0.38 - z, z - 0.86) : (u, v, z) => mx(ab(u) - 0.38, hy(v, (z - 0.4) * 1.25) - 0.25, 0.4 - z);
  return [
    { f: T((u, v, z) => mn(open ? mx(box(u, v, z, 0, 0, 0.2, 0.37, 0.24, 0.2), -box(u, v, z, 0, 0, 0.32, 0.31, 0.18, 0.2)) : box(u, v, z, 0, 0, 0.2, 0.37, 0.24, 0.2), lid(u, v, z))), m: OAK, stand: true, d: x + y, box: b, v: () => 0.5 },
    { f: T((u, v, z) => mn(mx(ab(ab(u) - 0.27) - 0.035, mn(box(u, v, z, 0, 0, 0.2, 0.39, 0.262, 0.2), lid(u, v, z) - 0.02), open && z > 0.36 && v > -0.2 ? 0.1 : -9), mx(ab(u) - 0.06, ab(v - 0.255) - 0.022, ab(z - 0.36) - 0.06))), m: BRASS, stand: true, d: x + y + 0.01, box: b },
  ];
}
/** SPILLED TONIC: a green puddle; it works (`k` 1, 2), and gives a cloud off that stands up over it, rag by rag (3 to 6). */
export function tonic(x: number, y: number, k: number, s: number): Things {
  const b = [x - 0.62, y - 0.62, 0, x + 0.62, y + 0.62, 1.5], out: Things = [];
  out.push({ f: (a, c, z) => mx(hy(a - x, (c - y) * 1.1) - 0.36 - 0.16 * (noise(a * 3.3, c * 3.3, s) - 0.3), z - 0.022, -z), m: LAMP, stand: false, box: b });
  if (k === 1 || k === 2) out.push({ f: (a, c, z) => { let d = 9; for (let i = 0; i < 5; i++) { const p = h2(i, s, k) * 6.28, r = 0.28 * h2(i, s, 7); d = mn(d, hy(a - x - Math.cos(p) * r, c - y - Math.sin(p) * r, z - 0.02) - 0.04 - 0.05 * h2(i, k, s)); } return d; }, m: LAMP, stand: true, d: x + y, box: b });
  if (k > 2) {
    // (rolling heaps, side by side, wide and low, the ones behind higher; never one that stands up in a point)
    const g = [0.45, 0.72, 0.92, 1][k - 3], P = [[-0.3, -0.05, 0.13, 0.24], [0.02, -0.2, 0.28, 0.27], [0.29, -0.1, 0.16, 0.22], [-0.13, 0.22, 0.12, 0.2], [0.17, 0.2, 0.1, 0.17], [-0.17, -0.22, 0.36, 0.17], [0.23, -0.26, 0.4, 0.13]];
    out.push({ f: (a, c, z) => { let d = 9; P.forEach(([u, w, h, r], i) => { const e = hy(a - x - u * (0.7 + 0.35 * g), c - y - w * (0.7 + 0.35 * g), (z - h * g) * 1.15) - r * g * (1 + 0.07 * Math.sin(k * 2.1 + i * 1.9)); if (e < d) d = e; }); return mx(d + (noise(a * 9 + k, (c + z) * 9, s) - 0.5) * 0.05, 0.02 - z) * 0.7; }, m: DADO, stand: true, d: x + y + 0.02, box: b, v: (_a, _b, z) => 1.7 + z * 2.4 });
  }
  return out;
}
/** The round of the waypoint: a low stone, a ring of the friend's cyan let into it. */
export const waystone = (x: number, y: number): void => {
  const q = (a: number, b: number): number => oct(a - x, b - y, 0);
  A.add({ m: (a, b, z) => { const r = q(a, b), t = Math.atan2(b - y, a - x); return z > 0.06 && (ab(r - 0.56) < 0.035 || ab(r - 0.24) < 0.03 || (r < 0.56 && r > 0.24 && ab(frac((t / 6.2832) * 6) - 0.5) < 0.045)) ? CYAN : FLAG; }, f: (a, b, z) => mx(q(a, b) - 0.72, z - 0.09, -z), box: [x - 0.74, y - 0.74, 0, x + 0.74, y + 0.74, 0.1], v: () => 0.5 });
};

/** THE THEATRE'S UPPER WINDOWS, behind the glass vein: tall sashes like all the others, clear of jars, so that the lamplight reaches the table. */
export const SASH: Look = {
  wall: WASH, frame: DADO, broad: 0.09,
  inn: (u, b, q) => mx(ab(u) - q.w / 2, -b, b - q.h),
  comes: (u, b, q) => !bar(u, b, q.w, q.h, 0.036),
  glass: (u, b, q) => (bar(u, b, q.w, q.h, 0.034) ? IRON : PANE),
};
