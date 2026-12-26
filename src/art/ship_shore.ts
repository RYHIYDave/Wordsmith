// THE CHAINED ONE'S SHORE: a graveyard of ships at low tide, his own place (behind godot/scripts/shore/ship_shore.gd SHORE, off), made with the prison's tool
// (art/solid/world.ts: a solid world, one light, every dot found along the eye's line). This file knows only the shore. Baked by tools/godot_solid.ts.
//   THE LIGHT is late and low, from the upper left, over the water, under a storm that goes off: what it falls on lies in a stuff's third row (`gold`), so that
//     godot can close the clouds by the colours alone; a fire's warmth in its second; all else in the first, slate and violet.
//   THE GROUND is wet sand: pale, ribbed toward the sea, with a dull mirror in its wet lengths (`wetAt`); in the middle THE RING his chain has swept.
//   THE GREAT WRECK lies along the far side on her bilge: her forward half only ribs, the light coming through them; her stern whole, one lamp in it.
//   THE SEA is godot's own (ship_shore.gd): where the sand ends (`shoreAt`) there is nothing here.
// Units: a tile is 1, a height of 1 is 39.2 dots. The hall: x 28 to 52, y 28 to 53; the anchor's place its middle.
import { begin as beginGround, lies, sandAt } from './shore_ground';
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, chain, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover } from './king_tomb';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot, sin = Math.sin, cos = Math.cos;
type Put = Parameters<typeof A.add>[0];
/** (a piece of the shore stood again elsewhere: the way through the level, shore_way.ts; the hall itself is never moved) */
let AWAY: [number, number] = [0, 0];
/** (what is added while `f` runs is not laid but handed back: a thing that moves, step by step) */
let into: Put[] | null = null;
export function taken(f: () => void): Put[] { into = []; f(); const r = into; into = null; return r; }
export const add = (o: Put): void => {
  const [a, b] = AWAY, lay = (q: Put): void => { if (into) into.push(q); else A.add(q); };
  if (!a && !b) { lay(o); return; }
  const to = <R>(f: (x: number, y: number, z: number, ...n: number[]) => R) => (x: number, y: number, z: number, ...n: number[]): R => f(x - a, y - b, z, ...n), q = o.box;
  lay({ ...o, f: to(o.f), m: typeof o.m === 'function' ? to(o.m) : o.m, v: o.v && to(o.v), paint: o.paint && (to(o.paint as never) as never), slice: o.slice && ((x, y) => o.slice!(x - a, y - b)), box: [q[0] + a, q[1] + b, q[2], q[3] + a, q[4] + b, q[5]], d: o.d === undefined ? undefined : o.d + a + b });
};
export const elsewhere = (a: number, b: number, f: () => void): void => { AWAY = [a, b]; f(); AWAY = [0, 0]; };

export const HALL = { x0: 28, y0: 28, x1: 52, y1: 53 };
export const MID: [number, number] = [40, 40.5];
/** Where chained_fight.gd stands its four fire baskets in a hall of this size. */
export const FIRES: [number, number][] = [[-9.5, 2], [5, -9], [9, 5], [-5, 9]].map(([a, b]) => [MID[0] + a * ((HALL.x1 - HALL.x0) / 24), MID[1] + b * ((HALL.y1 - HALL.y0) / 24)]);
/** The light's way over the floor for each unit it falls (ship_shore.gd FALL). */
export const FALL: [number, number] = [1.95, -0.81];

// --- the stuffs: each in the shade (slate, violet), and where the light falls (silver, then pale gold) ---
export const SAND = 0, WET = 1, TIMBER = 2, PLANK = 3, IRON = 4, ROPE = 5, WEED = 6, SAIL = 7, LAMP = 8, SHELL = 9, PAINT = 10, ROCK = 11;
type Two = { shade: RGB[]; lit?: RGB[] };
const TWO: Two[] = [
  /* sand   */ { shade: [[22, 20, 41], [31, 28, 52], [42, 38, 66], [55, 50, 80], [69, 63, 94], [86, 79, 109], [107, 100, 127], [133, 126, 148], [162, 156, 171]],
    lit: [[29, 24, 49], [40, 33, 62], [53, 44, 76], [67, 57, 91], [81, 71, 105], [97, 86, 118], [119, 107, 133], [153, 141, 150], [212, 199, 173]] },
  /* wet    */ { shade: [[28, 27, 52], [37, 36, 64], [48, 47, 78], [60, 59, 92], [74, 73, 106], [90, 90, 121], [108, 111, 136], [132, 138, 152], [166, 170, 170]],
    lit: [[35, 39, 68], [44, 50, 82], [55, 63, 96], [68, 78, 111], [80, 91, 123], [96, 110, 136], [121, 135, 148], [172, 181, 164], [223, 213, 170]] },
  /* timber */ { shade: [[14, 13, 28], [20, 18, 37], [28, 25, 47], [37, 33, 57], [48, 43, 68], [61, 55, 80], [78, 71, 95], [102, 94, 114], [134, 125, 139]],
    lit: [[24, 20, 38], [36, 30, 49], [51, 42, 60], [69, 57, 71], [91, 75, 83], [117, 97, 96], [148, 124, 111], [184, 158, 130], [222, 199, 160]] },
  /* plank  */ { shade: [[24, 22, 42], [34, 31, 54], [46, 42, 67], [59, 54, 80], [74, 68, 94], [91, 85, 109], [112, 105, 126], [139, 131, 147], [172, 164, 172]],
    lit: [[40, 34, 52], [57, 49, 67], [76, 66, 82], [98, 86, 98], [122, 108, 113], [147, 131, 128], [174, 156, 143], [202, 184, 160], [232, 217, 184]] },
  /* iron   */ { shade: [[18, 15, 32], [27, 22, 43], [39, 30, 54], [54, 40, 63], [72, 52, 71], [93, 67, 79], [118, 88, 92], [148, 118, 114], [184, 156, 146]],
    lit: [[26, 19, 35], [38, 26, 43], [53, 35, 50], [70, 45, 55], [89, 57, 59], [111, 73, 65], [138, 96, 77], [173, 132, 104], [214, 184, 150]] },
  /* rope   */ { shade: [[30, 27, 46], [42, 38, 58], [56, 51, 71], [72, 66, 85], [90, 83, 99], [110, 103, 114], [133, 125, 131], [160, 152, 152], [190, 182, 176]],
    lit: [[48, 41, 55], [68, 58, 69], [91, 79, 83], [116, 101, 97], [141, 124, 111], [167, 149, 127], [191, 173, 146], [214, 198, 168], [236, 223, 196]] },
  /* weed   */ { shade: [[14, 20, 34], [18, 28, 42], [23, 38, 50], [30, 49, 58], [39, 62, 65], [51, 77, 73], [69, 95, 84], [95, 118, 100], [130, 148, 124]],
    lit: [[18, 24, 36], [24, 34, 43], [32, 46, 50], [42, 59, 55], [55, 73, 60], [72, 88, 66], [94, 106, 77], [125, 130, 95], [168, 166, 126]] },
  /* sail   */ { shade: [[44, 39, 62], [60, 54, 76], [78, 70, 90], [97, 88, 103], [118, 108, 117], [142, 130, 131], [170, 156, 146], [200, 184, 161], [230, 215, 184]],
    lit: [[74, 66, 84], [96, 87, 101], [119, 109, 117], [142, 132, 131], [165, 155, 146], [188, 178, 161], [208, 199, 176], [226, 218, 193], [243, 237, 214]] },
  /* lamp   */ { shade: [[58, 28, 40], [96, 46, 44], [140, 72, 46], [186, 106, 52], [224, 144, 66], [248, 184, 92], [255, 214, 130], [255, 236, 178], [255, 249, 224]] },
  /* shell  */ { shade: [[52, 47, 74], [72, 66, 92], [94, 87, 110], [118, 110, 128], [143, 135, 146], [168, 160, 164], [193, 186, 184], [216, 210, 202], [238, 233, 220]] },
  /* paint  */ { shade: [[30, 18, 38], [46, 25, 47], [66, 34, 55], [90, 45, 60], [117, 60, 64], [144, 80, 70], [171, 108, 82], [197, 142, 104], [222, 182, 142]] },
  /* rock   */ { shade: [[20, 21, 40], [28, 30, 52], [38, 41, 65], [50, 53, 78], [64, 67, 92], [82, 84, 107], [104, 105, 125], [132, 131, 146], [166, 163, 170]] },
];
const FIRE: RGB[] = [[50, 26, 46], [78, 38, 52], [112, 56, 56], [150, 80, 58], [188, 110, 64], [220, 146, 78], [242, 184, 108], [253, 217, 152], [255, 241, 206]];
const TAKES = TWO.map((t) => !!t.lit);
export const STUFFS: Stuff[] = TWO.map((t, m) => ({ tones: t.shade, warm: TAKES[m] }));
/** The colours, row by row (0 the shade, 1 a fire's warmth, 2 the light); and the same place at dusk, the break in the clouds shut: what was lit is no more than what was not. */
export let DUSK: RGB[] = [], COLD: number[] = [];
/** How many tones the light adds on level ground (world.ts shade: 2 + 2.85 sqrt(LZ)). */
const ADDS = 2 + 2.85 * Math.sqrt(1 / hy(FALL[0], FALL[1], 1));
function paintColours(): void {
  beginGround({ SAND, WET, PLANK, IRON, ROPE, WEED, SHELL, mid: MID as [number, number], ring: RING, inland, wet: wetAt, tone: ownTone });
  A.colours(STUFFS, FIRE, (c) => c, { below: { ramp: FIRE, mix: [0, 0.5, 0] } });
  const mix = (a: RGB, b: RGB, k: number): RGB => [0, 1, 2].map((q) => Math.round(a[q] * (1 - k) + b[q] * k)) as RGB;
  const at = (t: RGB[], v: number): RGB => { const i = mx(0, mn(7, Math.floor(v))); return mix(t[i], t[i + 1], mx(0, mn(1, v - i))); };
  DUSK = [[0, 0, 0]]; COLD = [0];
  // (dusk, not night: colder and a third darker, but the wet sand still holds the sky)
  const dim = (c: RGB, m: number): RGB => { const k = m === WET ? 1.28 : m === SAND ? 1.1 : 0.92; return [c[0] * k * 0.89, c[1] * k * 0.97, mn(255, c[2] * k * 1.02)].map(Math.round) as RGB; };
  TWO.forEach((t, m) => {
    const rows = A.rowsNow()[m];
    for (let w = 0; w < (TAKES[m] ? 3 : 1); w++) for (let i = 0; i < 9; i++) {
      const n = rows[w] + i;
      if (w === 2) A.NIGHT[n] = t.lit![i];
      DUSK[n] = m === LAMP ? A.NIGHT[n] : w === 1 ? mix(A.NIGHT[n], dim(t.shade[i], m), 0.12) : dim(w === 2 ? at(t.shade, i - ADDS * 0.86) : t.shade[i], m);
      COLD[n] = w === 1 ? rows[0] + mx(0, i - 1) : n;
    }
  });
}

// --- where the sand ends ---
/** The line where sand and water meet at half tide, along y; behind the great wreck the sea comes in to a cove. */
export function shoreAt(y: number): number {
  const q = mx(0, 27 - y), cove = q * 0.62 + q * q * 0.012;
  return 27.55 + cove + 0.5 * sin(y * 0.31 + 0.4) + 0.32 * sin(y * 0.74 + 2.1) + 0.14 * sin(y * 1.9 + 1) + 0.3 * mx(0, y - 50) * 0.12;
}
/** How far up the sand from that line. */
export const inland = (x: number, y: number): number => x - shoreAt(y);

// --- the ground ---
const RING = 5.85;
const ringR = (x: number, y: number): [number, number] => { const a = Math.atan2(y - MID[1], x - MID[0]); return [hy(x - MID[0], y - MID[1]) + 0.1 * sin(a * 3 + 1.2) + 0.06 * sin(a * 7), a]; };
/** The sky as it lies in the wet: great masses of cloud, darker and lighter, and a long torn break of pale light that runs the way the shore does. 0 to 8. */
function skyIn(x: number, y: number): number {
  const w = (noise(x * 0.42, y * 0.42, 401) - 0.5) * 1.5 + (noise(x * 1.1, y * 1.1, 402) - 0.5) * 0.5;
  const c = noise(x * 0.36 + w * 0.3, y * 0.2 + w * 0.2, 403) * 0.7 + noise(x * 0.9 + w * 0.4, y * 0.5, 404) * 0.3;
  let t = c < 0.4 ? 3.6 : c < 0.56 ? 4.3 : 5;
  // (the break: a long zone of it, in it the light lies in torn flecks that run the way the shore does, close together in its middle)
  // (along the way to him one such after another, so that every pool has its share)
  const off = x - 37.1 - 0.1 * (y - 40) - w * 0.5, zone = 1 - ab(y > 58 || x > 57 ? off - Math.round(off / 5.2) * 5.2 : off) / 1.9;
  if (zone > 0) {
    const n = noise(x * 2.3 + w * 0.5, y * 0.55, 405) * 0.6 + noise(x * 6.1 + w, y * 1.5, 406) * 0.4 + zone * 0.34;
    t = n > 0.93 ? 7.7 : n > 0.84 ? 6.8 : n > 0.74 ? 5.8 : t;
  }
  return t;
}
/** POOLS the tide has left along the way to him (shore_way.ts lays them: middle, how long, how broad, turned how far); the hall has none but its ring. */
export const POOLS: [number, number, number, number, number][] = [];
/** A SHIP'S DECK one walks on, and the groove a chain has made in the sand (shore_way.ts): how far in the one a place is, how far from the middle of the other. */
export const UNDERFOOT: { deck: ((x: number, y: number) => number) | null; groove: ((x: number, y: number) => number) | null; own: ((x: number, y: number) => number) | null; wet: ((x: number, y: number) => number) | null; ground: ((x: number, y: number, e: number, wet: boolean) => boolean) | null } = { deck: null, groove: null, own: null, wet: null, ground: null };
/** HIS HALL'S SAND, ploughed by his chain as far as it reaches, the darkest of the shore: how much of it a place is (0 to 1), its edge torn. */
const ploughed = (x: number, y: number): number => { const [r, a] = ringR(x, y); return x > 27 && r > RING ? mx(0, mn(1, (13.2 + 2.2 * noise(a * 2.2 + 9, 2, 425) + 0.8 * noise(a * 7 + 9, 5, 425) - r) * 1.6)) : 0; };
/** How much lighter or darker a room's own ground is. */
const ownTone = (x: number, y: number): number => (ploughed(x, y) > 0.5 ? -1.75 : UNDERFOOT.own ? UNDERFOOT.own(x, y) : 0);
/** THE FURROWS his chain has left there: long bows round the anchor, broad, each a dark trough with its outer wall thrown up; where a newer one crosses an older, that is gone. */
function furrow(x: number, y: number): number {
  const [r, a] = ringR(x, y); let w = 0;
  for (let k = 0; k < 6; k++) {
    const R = RING + 1.1 + (k + 0.3 + 0.5 * h2(k, 1, 426)) * 1.15, from = h2(k, 2, 426) * 6.28, long = 1.0 + 0.9 * h2(k, 3, 426), u = (((a - from) % 6.283) + 6.283) % 6.283; if (u > long) continue;
    const broad = (0.46 + 0.16 * h2(k, 4, 426)) * mn(1, u * 3.2, (long - u) * 2.2) + 0.03 * sin(a * 23 + k), d = r - R - 0.5 * (u / long - 0.5) - 0.12 * sin(u * 5 + k);
    if (ab(d) < broad) w = d > broad * 0.5 ? 0.35 : d < -broad * 0.35 ? -1.7 : -0.9; else if (d > 0 && d < broad + 0.2 && broad > 0.08) w = d < broad + 0.08 ? 2.7 : 1.5; else if (d < 0 && d > -broad - 0.1 && broad > 0.08) w = 0.5;
  }
  return w;
}
function deckSkin(x: number, y: number, d: number): void {
  const n = Math.floor(y / 0.31), f = y / 0.31 - n, long = 2.6 + 1.4 * h2(n, 1, 431), q = x / long + h2(n, 2, 431), k = Math.floor(q), along = (q - k) * long;
  // (sand the wind has blown in: deep where she is torn open, in drifts along her sides)
  const drift = mx(0, 1 - d / 1.5) * 0.5 + mx(0, (57.5 - x) / 4.5) * 0.9 + 0.55 * noise(x * 0.7, y * 1.3, 432) + 0.25 * noise(x * 2.4, y * 3, 433);
  if (drift > 0.86) { S.m = SAND; S.v = sandAt(x, y) * 0.7 + (drift < 0.9 ? -0.6 : 0.35); return; }
  S.m = PLANK; S.v = (h2(n, k, 434) - 0.5) * 1.1 + (f < 0.1 ? -2.4 : f > 0.86 ? 0.35 : 0) + (along < 0.05 ? -2 : 0) + grain(x, y, n & 7) - 0.35;
  if ((ab(along - 0.16) < 0.03 || ab(along - long + 0.11) < 0.03) && ab(ab(f - 0.52) - 0.22) < 0.08) S.v = -2.2;
  if (h2(n, k, 435) < 0.045) S.v = -3.4; // (a plank gone: the dark under her)
  if (noise(x * 1.1, y * 0.9, 436) > 0.72) S.v -= 0.8;
}
/** How deep in one of them a place is: over 0 in it, 0 at its edge. */
function poolAt(x: number, y: number): number {
  let d = -9;
  for (const [cx, cy, a, b, yaw] of POOLS) {
    const X = x - cx, Y = y - cy; if (X * X + Y * Y > (a + b) * (a + b)) continue;
    const s = X * cos(yaw) + Y * sin(yaw), u = -X * sin(yaw) + Y * cos(yaw), g = Math.atan2(u / b, s / a);
    d = mx(d, 1 + 0.16 * sin(g * 3 + cx) + 0.1 * sin(g * 5 + cy) + 0.12 * (noise(x * 1.7, y * 1.7, 418) - 0.5) - hy(s / a, u / b));
  }
  return d;
}
/** How wet a place is: 0 damp sand, 1 a film of water one sees the sky in: long lengths along the shore, tongues up from it; the most of the ring. */
export function wetAt(x: number, y: number): number {
  const e = inland(x, y), [r, a] = ringR(x, y);
  if (r < RING) {
    // (his chain has swept it hollow: water stands in long bows, smooth sand between them)
    const n = noise(a * 1.9 + 20 + r * 0.25, r * 1.15, 413) * 0.66 + noise(a * 5 + 40, r * 2.6, 414) * 0.34;
    return r > 1.15 && r < RING - 0.3 - 0.25 * noise(a * 3 + 9, 1, 415) && n + 0.09 * (noise((x - y) * 8, (x + y) * 6, 417) - 0.5) > 0.4 ? 1 : r < 0.72 + 0.16 * sin(a * 4) ? 1 : 0;
  }
  if (UNDERFOOT.deck && UNDERFOOT.deck(x, y) > 0) return 0;
  const pool = POOLS.length ? poolAt(x, y) : -9;
  if (pool > 0) return pool < 0.5 && noise(x * 1.1 + 5, y * 0.55, 419) > 0.74 + pool * 0.3 ? 0 : 1; // (a pool, a bar of sand in it here and there)
  // (outside it: long shallow lengths behind the ripples, their edges eaten out by the sand's own ribs)
  const n = noise(x * 0.8 + 3, y * 0.2 + 1, 411) * 0.6 + noise(x * 2.4, y * 0.6, 412) * 0.3 + noise((x - y) * 9, (x + y) * 6, 416) * 0.1, up = mx(0, 1 - e / 5.2) + (UNDERFOOT.wet ? UNDERFOOT.wet(x, y) : 0) - 0.5 * ploughed(x, y), rib = 0.07 * sin((e + noise(x * 0.8, y * 0.33, 911) * 1.25) * 18.5);
  return n + rib + up * 0.36 + (e < 0.55 ? 0.5 : 0) > 0.79 ? 1 : 0;
}
/** The line of weed the last tide has left: tangled strands, thick here, hardly any there. */
function weedAt(x: number, y: number, e: number): number {
  const line = 1.75 + 0.7 * sin(y * 0.42 + 1) + 0.5 * noise(y * 0.9, 4, 441), d = ab(e - line), thick = 0.1 + 0.62 * mx(0, noise(y * 0.5, 9, 442) - 0.22);
  if (d > thick * 1.6) return -9;
  const w = noise(x * 1.7, y * 1.7, 443) * 2.6, n = noise(x * 5.2 + w, y * 2.4 - w, 444) * 0.55 + noise(x * 11 - w, y * 7 + w, 445) * 0.45, k = 0.42 + 0.34 * (d / (thick * 1.6)) ** 2;
  return n < k ? -9 : n > k + 0.2 ? 0.9 : n > k + 0.09 ? -0.2 : -1.5;
}
function floorSkin(px: number, py: number): void {
  const e = inland(px, py), [r, a] = ringR(px, py), wet = wetAt(px, py) > 0;
  S.m = SAND;
  if (r < RING) {
    // THE RING: swept hard and smooth, wet, the sky in it; what his chain has drawn into it, long arcs, broken, never whole circles
    const k = Math.floor(r / 0.3), f = r / 0.3 - k, from = h2(k, 1, 421) * 6.28, long = 0.8 + 2.6 * h2(k, 2, 421), u = (((a - from) % 6.283) + 6.283) % 6.283, arc = r > 1.4 && h2(k, 3, 421) < 0.85 && u < long && f < 0.2 * mn(1, u * 2.4, (long - u) * 2.4) ? 1 : 0;
    if (r < 0.72 + 0.16 * sin(a * 4)) { S.m = WET; S.lit = 3; S.v = -2; return; }
    if (r < 1.3 + 0.22 * sin(a * 3 + 2) + 0.1 * sin(a * 8)) { S.v = -0.55 + sandAt(px, py) * 0.6 - 0.5 * cos(a - 2.75); return; } // (about the anchor's foot it is heaped)
    if (wet) {
      const t = skyIn(px, py) + (arc ? (h2(k, 4, 421) < 0.6 ? -0.7 : 0.8) : 0);
      S.m = WET; S.lit = t; S.v = (t - 6) * 0.75; S.mirror = 0.8;
      return;
    }
    S.v = -0.75 + sandAt(px, py) * 0.5 + (arc ? (f < 0.09 ? 1.5 : -0.9) : 0);
    return;
  }
  // (its lip: sand pushed up, higher here than there, open in places, lit on the side toward the light; crumbs of it outside)
  const high = mx(0, noise(a * 2.6 + 9, 3, 422) * 1.5 - 0.22), rim = r - RING - 0.05 * sin(a * 11);
  if (rim < 0.4 * high && high > 0.16) {
    const to = cos(a - Math.atan2(-FALL[1], -FALL[0])), g = rim < 0.2 * high ? -1 : 1;
    S.v = g * to * 1.35 * mn(1, high) + sandAt(px, py) * 0.8 + (noise(a * 40, r * 9, 424) - 0.5) * 0.9;
    return;
  }
  if (rim < 0.9 && noise(px * 7, py * 7, 423) > 0.8 + rim * 0.12) { S.v = noise(px * 5.2 + 0.35, py * 5.2 - 0.15, 423) > noise(px * 5.2, py * 5.2, 423) ? 1.2 : -1.1; return; }
  if (UNDERFOOT.deck) { const d = UNDERFOOT.deck(px, py); if (d > 0) { deckSkin(px, py, d); return; } }
  if (UNDERFOOT.groove && !wet) { const g = UNDERFOOT.groove(px, py) + 0.05 * (noise(px * 6, py * 6, 437) - 0.5); if (g < 0.4) { S.v = g < 0.27 ? -1.35 + 0.4 * sandAt(px, py) : (g < 0.33 ? -0.5 : 0.9) + sandAt(px, py) * 0.6; return; } }
  if (POOLS.length) {
    const p = poolAt(px, py);
    if (p > 0 && wet) { const g = UNDERFOOT.groove ? UNDERFOOT.groove(px - 0.16, py - 0.16) : 9, t = g < 0.3 && noise(px * 3.1 - py * 3.1, 4, 439) > 0.3 ? 2.2 : skyIn(px, py); S.m = WET; S.lit = p < 0.05 ? 5.4 : t; S.v = (S.lit - 6) * 0.75; S.mirror = 0.8; return; }
    if (p > -0.12) { S.v = -0.85 + sandAt(px, py) * 0.6 + (p > -0.03 ? -0.4 : 0); return; } // (its rim, dark with wet)
  }
  if (UNDERFOOT.ground && UNDERFOOT.ground(px, py, e, wet)) return;
  if (!wet && ploughed(px, py) > 0.5) { const f = furrow(px, py); if (f) { S.v = f + sandAt(px, py) * 0.7; return; } }
  const on = lies(px, py);
  if (on) { S.m = on[0]; if (on[2]) { S.lit = on[1]; S.v = (on[1] - 6) * 0.75; S.mirror = 0; } else S.v = on[1]; return; }
  const weeds = weedAt(px, py, e);
  if (weeds > -5) { S.m = WEED; S.v = weeds - 1.4; return; }
  if (wet) {
    // (outside the ring only the sky lies in it, paler than the sand is; the wind has ruffled it)
    const f = noise(px * 7 + 3, py * 2.2, 438), t = mx(4.7, skyIn(px, py) + 0.35) + (f > 0.7 ? 0.9 : f < 0.26 ? -0.7 : 0), back = !wetAt(px - 0.05, py + 0.02), front = !wetAt(px + 0.05, py - 0.02);
    S.m = WET; S.lit = back ? 3.4 : front ? 6.4 : t; S.v = (t - 6) * 0.75; S.mirror = e < 3 ? 0.75 : 0;
    return;
  }
  S.v = sandAt(px, py);
}

// --- how things are worked ---
/** A place's own frame: turned about the upright by `yaw`, heeled over by `heel` about its own length, its nose up by `pitch`; from a place to [along, across, up]. */
export function frame(cx: number, cy: number, cz: number, yaw: number, heel = 0, pitch = 0): (x: number, y: number, z: number) => [number, number, number] {
  const cy1 = cos(yaw), sy1 = sin(yaw), ch = cos(heel), sh = sin(heel), cp = cos(pitch), sp = sin(pitch);
  return (x, y, z) => {
    const a = x - cx, b = y - cy, c = z - cz, s0 = a * cy1 + b * sy1, t = -a * sy1 + b * cy1, s = s0 * cp + c * sp, h0 = -s0 * sp + c * cp;
    return [s, t * ch + h0 * sh, -t * sh + h0 * ch];
  };
}
/** Grain along a timber: `u` along, `v` across; a split here and there. */
export const grain = (u: number, v: number, s: number): number => { const g = noise(u * 1.3 + s * 7, v * 13, 441 + s); return g > 0.72 ? -0.75 : g < 0.26 ? 0.45 : 0; };
const SKIN: Skin = {
  water: WET, mist: ROCK, worked: [ROCK, SAND], floor: floorSkin, gold: true, fineRim: true, crisp: true, openGround: true, fine: true, deepMirror: true,
  sky: () => 4,
  ripple: () => 0,
  hole: (x, y) => inland(x, y) < 0,
  mirrors: (x, y) => wetAt(x, y) > 0 && inland(x, y) > 0,
  stone: (x, y, z, _u, nx, ny, nz) => {
    if (S.m === ROCK) { const b = Math.floor(z * 5 + noise(x * 2, y * 2, 451) * 2); S.v = (h2(b, 1, 452) - 0.5) * 0.9 + (nz > 0.6 ? 0.5 : 0) + (noise(x * 4 + z, y * 4 - z, 453) > 0.68 ? -0.6 : 0); if (z < 0.1 + 0.22 * noise(x * 3, y * 3, 454)) { S.m = WEED; S.v -= 0.8; } } else S.v = (noise(x * 2.6, y * 2.6, 455) - 0.5) * 0.8 + 0.2;
    void nx; void ny;
  },
  other: (m, x, y, z) => {
    if (m === IRON) S.v = noise(x * 6 + z * 3, y * 6 - z * 3, 461) > 0.62 ? 0.5 : noise(x * 5, y * 5 + z * 5, 462) > 0.7 ? -0.6 : 0;
    else if (m === ROPE) S.v = ab(((x * 5 + y * 5 + z * 9 + 400) % 1) - 0.5) < 0.16 ? -0.7 : 0.1;
    else if (m === WEED) S.v = (noise(x * 7, y * 7 + z * 5, 463) - 0.5) * 2;
    else if (m === SAIL) S.v = (noise(x * 2 + y * 2, z * 1.2, 464) - 0.5) * 1.6;
  },
};

// --- THE GREAT WRECK ---
const SHIP = { x: 33.9, y: 25.35, z: 0.12, yaw: 0.1, heel: 0.42 };
const BEAM = 2.35, DEEP = 1.9, MAIN = 3.55;
const toShip = frame(SHIP.x, SHIP.y, SHIP.z, SHIP.yaw, SHIP.heel);
/** How broad she is along her length (the bow at -10.4, the stern at 9.4); how high her side goes. */
const broad = (s: number): number => (s < -2 ? BEAM * Math.sqrt(mx(0.0004, 1 - ((-2 - s) / 8.5) ** 2.4)) : s > 4 ? BEAM * (1 - 0.24 * ((s - 4) / 5.4) ** 1.6) : BEAM);
const side = (s: number): number => MAIN + (s > 4.4 ? 1.15 : 0) + (s > 7 ? 0.5 : 0) + 0.02 * (s - 1) * (s - 1) * (s < 0 ? 0.9 : 0.25);
const STERN = 9.35, BREAK = 1.1;
/** How far (across, up) is from her skin at `s`: below 0 within it. */
function skinOf(s: number, u: number, h: number): number {
  const B = broad(s), q = ab(u), rise = s < -5 ? ((-5 - s) / 5.4) ** 2 * 1.9 : s > 6 ? ((s - 6) / 3.4) ** 2 * 0.55 : 0, k = h - rise, c = DEEP;
  if (k < c) { const a = (c - k) / c, b = q / B, l = (mx(0, a) ** 2.3 + b ** 2.3) ** (1 / 2.3); return (l - 1) * mn(B, c) * 0.9; }
  return (q - B * (1 - 0.16 * ((k - c) / 2.4) ** 2)) * 0.95;
}
/** Which strake of her planking a place is of, and how far across it (0 to 1). */
function strake(s: number, u: number, h: number): [number, number] {
  const B = broad(s), q = h < DEEP ? 7.5 * (1 - Math.atan2(mx(0, (DEEP - h) / DEEP), ab(u) / B) / 1.5708) : 7.5 + (h - DEEP) / 0.27, n = Math.floor(q);
  return [n, q - n];
}
/** Whether a plank is there: whole aft of the break, its ends torn; forward of it a few that still hold on. */
function planked(s: number, u: number, h: number): boolean {
  const [n] = strake(s, u, h), far = u < 0 ? 1 : 0, end = BREAK + (h2(n, far, 471) - 0.35) * 2.3 - (n < 5 ? 1.5 - n * 0.25 : 0);
  if (s > end) return !(n > 9 && s < 4.2 && h2(n, Math.floor(s / 1.3), 472) < 0.24) && h2(n, Math.floor(s / 1.9 + n * 0.37), 473) > (n > 3 && n < 12 && s < 5 ? 0.12 : 0.02);
  const m = Math.floor((s + n * 0.77) / 2.6);
  return s > -9 && (n < 3 ? h2(n, m, 474 + far) < 0.72 : n < 6 ? h2(n, m, 474 + far) < 0.3 : h2(n, m, 474 + far) < 0.13);
}
const FRAME = 0.66;
/** How high each of her ribs still stands. */
const ribTop = (n: number, far: boolean): number => { const r = h2(n, far ? 2 : 1, 481); return (r < 0.14 ? 1.5 : r < 0.3 ? 2.6 : 3.4 + r * 1.15) + (far ? 0.2 : 0); };
const PORTS = [2.35, 4.15, 5.95];
const port = (s: number, h: number, g = 0): number => { let d = 9; for (const p of PORTS) d = mn(d, mx(ab(s - p) - 0.27 - g, ab(h - 2.62) - 0.25 - g)); return d; };
/** Her stern's flat: a little raked; four windows in it and what is carved round them. */
const rake = (h: number): number => STERN + (h - 2) * 0.1;
const PANES = [-1.17, -0.4, 0.4, 1.17];
const LIT = 2;
const PANE_Z = 3.6;
const pane = (u: number, h: number, g = 0): number => { let d = 9; for (const p of PANES) d = mn(d, mx(ab(u - p) - 0.24 - g, ab(h - PANE_Z) - 0.36 - g, (ab(u - p) + mx(0, h - PANE_Z)) * 0.75 - 0.4 - g)); return d; };

function wreck(): void {
  const B = [23, 19.4, -0.7, 44.9, 29.6, 7.4];
  // HER SKIN: planks a hand thick; the ports, the windows
  add({
    f: (x, y, z) => {
      const [s, u, h] = toShip(x, y, z), e = skinOf(s, u, h), shell = ab(e + 0.03) - 0.055;
      const cut = mx(shell, s - rake(h), -9.4 - s, h - side(s), -h - 0.05, -port(s, h));
      const flat = mx(ab(s - rake(h)) - 0.06, e, h - side(s) - 0.25 + 0.12 * u * u, -h, -pane(u, h));
      if (cut > 0.16) return mn(cut, flat) * 0.6;
      return mn(planked(s, u, h) ? cut : mx(cut, 0.035), flat) * 0.6;
    }, m: PLANK, box: B, paint: skinPaint,
  });
  // HER RIBS: grown timbers, each its own height, their heads broken; the light comes through between them
  add({
    f: (x, y, z) => {
      const [s, u, h] = toShip(x, y, z), n = Math.round(s / FRAME), e = skinOf(s, u, h);
      if (n < -14 || n > 14) return 0.5;
      const lean = (h2(n, u < 0 ? 5 : 6, 482) - 0.5) * 0.1 * h, a = ab(s - n * FRAME - lean) - 0.105, top = n * FRAME > BREAK + 0.4 ? side(s) : ribTop(n, u < 0);
      return mx(ab(e + 0.2) - 0.125 + 0.018 * h, a, h - top - (s - n * FRAME) * 1.1, -h - 0.1) * 0.62;
    }, m: TIMBER, box: B, paint: (x, y, z) => { const [s, u, h] = toShip(x, y, z), n = Math.round(s / FRAME); S.v = (h2(n, u < 0 ? 1 : 0, 483) - 0.5) * 0.7 + grain(h, s - n * FRAME, n & 7) + (h < 0.9 + 0.3 * noise(n, u, 484) ? -0.5 : 0.25); if (h < 0.7 && noise(s * 3, h * 5, 485) > 0.45) S.m = WEED; },
  });
  // HER KEEL, the stem that goes up from it, the keelson with the steps of her masts
  add({ f: (x, y, z) => { const [s, u, h] = toShip(x, y, z); return mn(mx(ab(u) - 0.17, ab(h + 0.02) - 0.24, s - STERN, -8.6 - s), mx(ab(u) - 0.24, ab(h - 0.34) - 0.13, s - 6, -7.6 - s), mx(ab(u) - 0.16, ab(hy(s + 7.4, (h - 3.4) * 0.94) - 3.15) - 0.24, s + 7.4, h - 5.3 + (s + 10) * 0.5)) * 0.8; }, m: TIMBER, box: [22.4, 20.5, -0.7, 44, 28, 5.8], paint: (x, y, z) => { const [s, u, h] = toShip(x, y, z); S.v = grain(s + h, u + h * 0.3, 3) - 0.1; } });
  // (two deck beams that still span her, a hanging knee under each; decks aft)
  add({ f: (x, y, z) => { const [s, u, h] = toShip(x, y, z); let d = 9; for (const [p, k, long] of [[-4.6, 2.75, 1], [-1.35, 2.85, 0.62], [0.55, 2.8, 1]]) d = mn(d, mx(ab(s - p) - 0.12, ab(h - k - 0.06 * (1 - (u / 2) ** 2) - (long < 1 ? (u + 2) * -0.12 : 0)) - 0.11, long < 1 ? u - 0.7 : ab(u) - 2.2, skinOf(s, u, h) + 0.1)); return mn(d, mx(ab(h - 2.86) - 0.06, skinOf(s, u, h) + 0.05, 1.2 + 0.5 * h2(Math.floor(u * 4), 7, 486) - s, s - STERN), mx(ab(h - 4.62) - 0.05, skinOf(s, u, h) + 0.05, 4.5 - s, s - STERN)) * 0.8; }, m: TIMBER, box: [28, 21, 1.4, 44.4, 28.6, 6.6], paint: (x, y, z) => { const [s, u] = toShip(x, y, z); S.v = grain(u, s, 2) + (ab(((u * 4 + 40) % 1) - 0.5) > 0.42 ? -0.8 : 0); } });
  // WALES and RAIL: three bands along her side, thicker than her planks; the faded red one
  add({ f: (x, y, z) => { const [s, u, h] = toShip(x, y, z), e = skinOf(s, u, h), far = h2(1, u < 0 ? 1 : 0, 487); return mx(ab(e - 0.03) - 0.075, mn(ab(h - 2.16) - 0.09, ab(h - 3.18) - 0.075, ab(h - side(s) + 0.02) - 0.07), BREAK + far - s + (h > 3 ? 1.1 : 0.2), s - rake(h) - 0.03) * 0.62; }, m: TIMBER, box: [33, 20, 1, 44.6, 29.4, 7.2], paint: (x, y, z) => { const [s, , h] = toShip(x, y, z); if (h > 2.95 && h < 3.4) { S.m = PAINT; S.v = noise(s * 2.2, h * 6, 488) > 0.56 ? -1.6 : 1.2; } else S.v = 0.35 + grain(s, h, 5); } });
  // (the lids of her ports, open upward, one hanging by a hinge)
  add({ f: (x, y, z) => { const [s, u, h] = toShip(x, y, z), e = skinOf(s, u, h); let d = 9; PORTS.forEach((p, i) => { const k = i === 1 ? (s - p) * 0.55 : 0; d = mn(d, i === 1 ? mx(ab(s - p) - 0.27, ab(h - 2.2 - k) - 0.24, ab(e - 0.1) - 0.045) : mx(ab(s - p) - 0.28, ab(h - 2.98 - (e - 0.02) * 0.3) - 0.05, ab(e - 0.24) - 0.24)); }); return u < 0 ? 0.5 : d * 0.62; }, m: PAINT, box: [35.5, 25.5, 1.4, 41.5, 30, 5.6], paint: (x, y, z) => { const [s] = toShip(x, y, z); S.v = grain(s * 3, z, 4) + 0.7; } });
  stern();
  rig();
}
function skinPaint(x: number, y: number, z: number, nx: number): void {
  const [s, u, h] = toShip(x, y, z);
  if (s > rake(h) - 0.1 && nx > 0.5) {
    // (the flat of her stern: boards across, darker)
    const n = Math.floor(h / 0.24), f = h / 0.24 - n;
    S.v = (h2(n, 3, 491) - 0.5) * 0.8 + (f < 0.12 ? -1 : 0) + grain(u, h, n & 7) - 0.3;
    if (pane(u, h, 0.1) < 0) { S.m = PAINT; S.v = 1.6; }
    return;
  }
  const [n, f] = strake(s, u, h), long = 2.1 + 0.9 * h2(n, 1, 492), q = s / long + h2(n, 2, 492), k = Math.floor(q), along = (q - k) * long;
  S.v = (h2(n, k, 493) - 0.5) * 1.15 + (f < 0.13 ? -1.3 : f > 0.86 ? 0.5 : 0) + (along < 0.045 ? -1.2 : 0) + grain(s, h + ab(u) * 0.5, n & 7);
  if ((ab(along - 0.13) < 0.026 || ab(along - long + 0.09) < 0.026) && ab(ab(f - 0.5) - 0.24) < 0.09) S.v = -1.6;
  // (below her water line: dark, weed in beards, barnacles in patches)
  const wl = 1.72 + 0.12 * sin(s * 1.7);
  if (h < wl) {
    const w = noise(s * 1.3, h * 2.2, 494) * 0.6 + noise(s * 4.5, h * 3.5, 495) * 0.4;
    S.v -= 0.55;
    if (w > 0.6) { S.m = WEED; S.v = (noise(s * 9, h * 3, 496) - 0.5) * 2.2; } else if (w < 0.3 && h2(Math.floor(s * 11), Math.floor(h * 11), 497) > 0.45) { S.m = SHELL; S.v = -0.6 + 1.5 * h2(Math.floor(s * 11), Math.floor(h * 11), 498); } else S.m = TIMBER, S.v += 0.8;
  } else if (h < wl + 0.1) S.v -= 1;
  // (rust that has run down from her iron)
  for (const p of [...PORTS, 3.25, 7.6]) if (ab(s - p - 0.24) < 0.05 + 0.03 * sin(h * 9) && h < 2.5 && h > 1.75) { S.m = PAINT; S.v = -0.2; }
}
const BAY = 7.35;
const bayPane = (s: number, h: number): number => { let d = 9; for (const k of [-0.78, 0, 0.78]) d = mn(d, mx(ab(s - BAY - k) - 0.31, ab(h - 3.78) - 0.42)); return d; };
/** HER STERN: the frames of four windows, one lamp; a gallery's rail under them; a carved crown; the rudder, hanging. */
function stern(): void {
  const B = [42, 21.5, 0, 45.6, 28.6, 7.4];
  add({ f: (x, y, z) => {
    const [s, u, h] = toShip(x, y, z), e = s - rake(h);
    let d = 9;
    for (const p of PANES) d = mn(d, mx(ab(e) - 0.045, mn(mx(ab(u - p) - 0.025, ab(h - PANE_Z) - 0.36), mx(ab(ab(h - PANE_Z) - 0.13) - 0.022, ab(u - p) - 0.24))));
    d = mn(d, mx(ab(e - 0.1) - 0.11, ab(pane(u, h, 0.05)) - 0.05));
    // (sill and gallery rail: a shelf, stubs of its balusters, a third of the rail gone)
    d = mn(d, mx(ab(e - 0.2) - 0.24, ab(h - 3.02) - 0.07, ab(u) - 1.72), mx(ab(e - 0.38) - 0.045, ab(ab(((u / 0.24 + 40) % 1) - 0.5) - 0) * 0.24 - 0.05, ab(h - 3.2) - 0.16, ab(u) - 1.7), mx(ab(e - 0.38) - 0.07, ab(h - 3.38) - 0.045, -u - 0.5, u - 1.72));
    // (the crown over them, a long bow of carved wood)
    d = mn(d, mx(ab(e - 0.1) - 0.13, ab(h - 4.62 + 0.13 * u * u) - 0.13, ab(u) - 1.75), mx(ab(e - 0.12) - 0.16, ab(h - side(9) - 0.2 + 0.13 * u * u) - 0.1, ab(u) - 1.7));
    return d * 0.85;
  }, m: PAINT, box: B, paint: (x, y, z) => { const [s, u, h] = toShip(x, y, z); void s; const w = noise(u * 3.1, h * 3.1, 501); if (w > 0.6) { S.m = TIMBER; S.v = 0.6; } else S.v = 1.7 + (ab(((u * 3.2 + 40) % 1) - 0.5) < 0.12 && h > 4.4 ? -1.3 : 0); } });
  // (what is seen in the windows: one is lit)
  add({ f: (x, y, z) => { const [s, u, h] = toShip(x, y, z); return mx(ab(s - rake(h) + 0.09) - 0.03, pane(u, h, 0.03)) * 0.85; }, m: LAMP, box: B, paint: (x, y, z) => {
    const [, u, h] = toShip(x, y, z), i = PANES.reduce((b, p, k) => (ab(u - p) < ab(u - PANES[b]) ? k : b), 0);
    if (i === LIT) S.glow = 4.2 + (h - 3.3); else { S.m = ROCK; S.glow = (ab(u - PANES[i]) + h * 2) % 0.5 < 0.1 && i !== 0 ? 4 : 0.6; }
  } });
  // HER QUARTER GALLERY, on the side toward the hall: a little bay of three windows under a lead roof; in the middle one the lamp
  add({ f: (x, y, z) => {
    const [s, u, h] = toShip(x, y, z);
    if (u < 0) return 0.6;
    const e = skinOf(s, u, h), w = bayPane(s, h), body = mx(ab(s - BAY) - 1.24, ab(h - 3.78) - 0.62, e - 0.3, -e - 0.05), roof = mx(ab(s - BAY) - 1.36 + (h - 4.4) * 0.6, ab(h - 4.55) - 0.16, e - 0.42 + (h - 4.4) * 0.9, -e - 0.05), sill = mx(ab(s - BAY) - 1.34 + (3.1 - h) * 0.9, ab(h - 3.04) - 0.14, e - 0.4 + (3.1 - h) * 0.8, -e - 0.05);
    const bars = mx(ab(e - 0.28) - 0.03, w, mn(ab(mn(ab(s - BAY + 0.78), ab(s - BAY), ab(s - BAY - 0.78))) - 0.026, ab(h - 3.66) - 0.026, ab(h - 4.0) - 0.022));
    return mn(mx(body, -mx(w, 0.2 - e)), roof, sill, bars) * 0.62;
  }, m: TIMBER, box: [39.4, 26, 3, 44.2, 29.2, 6.4], paint: (x, y, z) => { const [s, , h] = toShip(x, y, z); if (h < 3.2 || (h > 4.38 && h < 4.5) || bayPane(s, h) < 0.07) { S.m = PAINT; S.v = noise(s * 4, h * 5, 503) > 0.62 ? -1.2 : 1.5; } else S.v = 0.2 + (h > 4.4 ? 0.5 - (ab((((s * 2.4) % 1) + 1) % 1 - 0.5) > 0.4 ? 1.3 : 0) : grain(h, s, 2)); } });
  add({ f: (x, y, z) => { const [s, u, h] = toShip(x, y, z); return u < 0 ? 0.6 : mx(ab(skinOf(s, u, h) - 0.22) - 0.03, bayPane(s, h) - 0.03) * 0.62; }, m: LAMP, box: [39.4, 26, 3, 44.2, 29.2, 6.4], paint: (x, y, z) => {
    const [s, , h] = toShip(x, y, z), i = s < BAY - 0.39 ? 0 : s < BAY + 0.39 ? 1 : 2;
    if (i === 1) { const q = hy((s - BAY) * 1.1, h - 3.7); S.glow = q < 0.12 ? 8 : q < 0.22 ? 7 : q < 0.34 ? 6 : 5; } else if (i === 0) S.glow = (h - 3.4) * 1.1 + 1.4; else { S.m = ROCK; S.glow = s + h * 0.6 > 11 && s + h * 0.6 < 11.12 ? 5 : 0.8; }
  } });
  // (the rudder on its irons, turned hard over, its foot in the sand; a stove's pipe out of her side: somebody lives here)
  const r = frame(SHIP.x + 9.55, SHIP.y + 0.95, 0, SHIP.yaw + 0.5, SHIP.heel);
  add({ f: (x, y, z) => { const [s, u, h] = r(x, y, z); return mx(ab(s - 0.42 + h * 0.05) - 0.44 + h * 0.05, ab(u) - 0.09, h - 2.75, -h - 0.4) * 0.9; }, m: TIMBER, box: [42.6, 23.4, -0.3, 45.4, 28.2, 3.2], paint: (x, y, z) => { const [s, , h] = r(x, y, z); S.v = grain(h, s * 0.8, 6) + (ab(((s * 3.4 + 40) % 1) - 0.5) > 0.42 ? -0.9 : 0.1); if (ab(ab(h - 1.4) - 0.75) < 0.07) { S.m = IRON; S.v = 0.6; } if (h < 0.85 && noise(s * 4, h * 5, 502) > 0.4) S.m = WEED; } });
  add({ f: (x, y, z) => { const [q, u, h] = toShip(x, y, z); return mn(capsule(q, u, h, [8.35, 1.2, 4.6], [8.4, 1.25, 6.15], 0.1, 0.1), capsule(q, u, h, [8.4, 1.25, 6.15], [8.15, 1.6, 6.3], 0.1, 0.1), mx(hy(q - 8.1, h - 6.3) - 0.17, ab(u - 1.62) - 0.05)); }, m: IRON, box: [41.4, 23, 3.8, 43.4, 27.4, 7.4] });
  A.lamp(41.3, 28.5, 3.9, 5, 0.95, { fall: 2.4, dark: true });
}
/** What is left of her masts: the after one leans, a yard across it, a sail in rags; the others broken off short; ropes. */
function rig(): void {
  const foot = [40.3, 25.7, 4.2], head = [41.4, 21.9, 9.0], at = (k: number): number[] => foot.map((v, i) => v + (head[i] - v) * k);
  const timber = (a: number[], b: number[], ra: number, rb: number): void => add({ f: (x, y, z) => capsule(x, y, z, a, b, ra, rb), m: TIMBER, box: [0, 1, 2].map((i) => mn(a[i], b[i]) - ra - 0.05).concat([0, 1, 2].map((i) => mx(a[i], b[i]) + ra + 0.05)), paint: (x, y, z) => { S.v = grain(x + z, y * 1.2, 1) + (ab(((z * 1.1 + 40) % 1) - 0.5) < 0.05 ? -1 : 0.2); } }) as unknown as void;
  timber(foot, head, 0.17, 0.11);
  const y0 = at(0.62), ya = [y0[0] - 2.5, y0[1] + 0.55, y0[2] - 0.75], yb = [y0[0] + 2.1, y0[1] - 0.35, y0[2] + 0.62];
  timber(ya, yb, 0.085, 0.07);
  // THE SAIL: what the storms have left of it, in five strips of unlike length, blown a little out
  add({ f: (x, y, z) => {
    const t = (x - ya[0]) / (yb[0] - ya[0]), top = ya[2] + (yb[2] - ya[2]) * t, down = top - z, n = Math.floor(t * 6.5), long = [1.5, 2.4, 0.9, 2.8, 1.9, 1.1, 0.5][mx(0, mn(6, n))] + 0.35 * noise(t * 23, 1, 511), gap = 0.5 - ab(t * 6.5 - n - 0.5);
    const yy = ya[1] + (yb[1] - ya[1]) * t + 0.3 * sin(mn(1.6, down) * 1.4) + 0.1 * sin(t * 21 + down * 1.6);
    return mx(ab(y - yy) - 0.03, -down, down - long, -t, t - 1, down > 0.3 ? (0.02 + 0.05 * (down - 0.3) * h2(n, 3, 512) * 2 - gap) * 0.6 : -1, -hy((t - 0.55) * 4.6, down - 1.15) + 0.24) * 0.55;
  }, m: SAIL, box: [mn(ya[0], yb[0]), mn(ya[1], yb[1]) - 0.3, ya[2] - 3.2, mx(ya[0], yb[0]), mx(ya[1], yb[1]) + 0.7, yb[2] + 0.1], thin: true, paint: (x, _y, z) => { S.v = (ab(((x * 2.2 + 40) % 1) - 0.5) < 0.07 ? -1 : 0) + (noise(x * 3, z * 3, 513) - 0.5) * 1.2; } });
  // (ropes: from her head to her side; and a washing line from the crown of her stern: long johns, a shirt)
  const rope = (a: number[], b: number[], sag: number, r = 0.032): void => { add({ f: (x, y, z) => { const ux = b[0] - a[0], uy = b[1] - a[1], t = mx(0, mn(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy + 1e-6))); return (hy(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - (b[2] - a[2]) * t + sag * 4 * t * (1 - t)) - r) * 0.7; }, m: ROPE, box: [mn(a[0], b[0]) - 0.1, mn(a[1], b[1]) - 0.1, mn(a[2], b[2]) - sag - 0.1, mx(a[0], b[0]) + 0.1, mx(a[1], b[1]) + 0.1, mx(a[2], b[2]) + 0.1] }); };
  rope(at(0.95), [36.6, 27.2, 4.3], 0.35); rope(at(0.95), [42.9, 27.1, 5.7], 0.2); rope(ya, [35.9, 27.3, 4.2], 0.5);
  timber([31.8, 25.6, 0.2], [32.6, 24.2, 3.3], 0.2, 0.17); timber([36.7, 25.9, 2.6], [37.3, 24.4, 5.9], 0.21, 0.18);
}

// --- the lesser wrecks ---
/** A BOW thrown up on the sand, her stem to the hall; at its head a carved ram, one horn gone. */
function ram(): void {
  const c = frame(49.7, 26.3, -0.15, 2.52, -0.16, 0.12);
  // (along: her stem at +3; across; up)
  const B = (s: number): number => 1.7 * Math.sqrt(mx(0.0009, 1 - ((s + 1) / 4) ** 2)), hull = (s: number, u: number, h: number): number => { const b = B(s) * (0.42 + 0.58 * mn(1, mx(0, h / 2.4)) ** 0.6); return (ab(u) - b) * 0.85; };
  const top = (s: number): number => 2.35 + 0.09 * (s + 2) * (s + 2);
  const bb = [46, 23, -0.4, 53.4, 30, 5];
  add({ f: (x, y, z) => { const [s, u, h] = c(x, y, z), e = hull(s, u, h), n = Math.floor(h / 0.27), end = -1.9 + 1.7 * h2(n, u < 0 ? 1 : 0, 521); return mx(ab(e) - 0.06, h - top(s), -h - 0.3, end - s, s - 2.96, -mx(ab(s - 1.1) - 0.22, ab(h - 1.62) - 0.2)) * 0.6; }, m: PLANK, box: bb, paint: (x, y, z) => {
    const [s, u, h] = c(x, y, z), n = Math.floor(h / 0.27), f = h / 0.27 - n, k = Math.floor(s / 1.7 + h2(n, 3, 522));
    S.v = (h2(n, k, 523) - 0.5) * 1.1 + (f < 0.13 ? -1.3 : 0) + grain(s, h, n & 7) - 0.2; void u;
    if (h > 1.98 && h < 2.3) { S.m = PAINT; S.v = noise(s * 3, h * 5, 524) > 0.55 ? -1.2 : 1.3; } else if (h < 1.05) { S.m = noise(s * 3, h * 4, 525) > 0.52 ? WEED : TIMBER; S.v = (noise(s * 8, h * 4, 526) - 0.5) * 1.8 + 0.4; }
  } });
  add({ f: (x, y, z) => { const [s, u, h] = c(x, y, z), n = Math.round(s / 0.55), e = hull(s, u, h); return mx(ab(e + 0.15) - 0.08, ab(s - n * 0.55) - 0.075, h - top(s) + 0.05 + (s < -1 ? 1.7 * h2(n, u < 0 ? 1 : 0, 527) : 0.05), -h - 0.3, s - 2.6, -3.3 - s) * 0.6; }, m: TIMBER, box: bb, paint: (x, y, z) => { const [s, , h] = c(x, y, z); S.v = grain(h, s, 4); } });
  // (her stem, and the rail that runs up to it; the stump of the bowsprit)
  add({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mn(mx(ab(u) - 0.13, ab(s - 2.95 - 0.05 * h * h * 0.6) - 0.17, h - 3.0, -h - 0.4), mx(ab(hull(s, u, h) - 0.03) - 0.08, ab(h - top(s)) - 0.075, -1.2 - s, s - 3.05), capsule(s, u, h, [1.4, 0, 2.95], [3.4, 0, 3.72], 0.16, 0.14)) * 0.62; }, m: TIMBER, box: bb, paint: (x, y, z) => { const [s, , h] = c(x, y, z); S.v = grain(h, s, 2) + 0.35; } });
  // THE RAM, carved out of one oak: breast and neck out of the stem, a long bowed face, one great horn rolled round on the side toward us; of the other a stump
  const BIG = 1.45, q = (x: number, y: number, z: number): [number, number, number] => { const [s, u, h] = c(x, y, z); return [(s - 3.2) / BIG, u / BIG, (h - 3.0) / BIG]; };
  const HB = [43.4, 26, 0.6, 48.8, 32.4, 5.9];
  const RX = 0.02, RZ = 0.06;
  // (the horn's line: out of the poll, back, down, forward under the ear, up again to its point; how far, how far along it)
  const horn = (s: number, u: number, h: number): [number, number] => {
    let d = 9, at = 0;
    for (let i = 0; i < 24; i++) { const a = 1.45 + i * 0.26, r = 0.47 - i * 0.0085, e = hy(s - RX - cos(a) * r, u + 0.3 + i * 0.011, h - RZ - sin(a) * r) - (0.17 - i * 0.0058); if (e < d) (d = e), (at = i); }
    return [d, at];
  };
  add({ f: (x, y, z) => {
    const [s, u, h] = q(x, y, z);
    const neck = mx(capsule(s, u * 1.15, h, [-0.36, 0, -1.2], [-0.04, 0, -0.05], 0.3, 0.29), -(h + 1.15) * 0.7);
    const skull = capsule(s, u, h, [0.02, 0, 0.18], [0.4, 0, 0.14], 0.27, 0.23), nose = mx(capsule(s, u, h, [0.38, 0, 0.17], [0.93, 0, -0.44], 0.23, 0.165), ab(u) - 0.18), jaw = mx(capsule(s, u, h, [0.34, 0, -0.1], [0.8, 0, -0.56], 0.16, 0.11), ab(u) - 0.14);
    return mn(neck, skull, nose, jaw) * 0.85 * BIG;
  }, m: PLANK, box: HB, paint: (x, y, z) => {
    const [s, u, h] = q(x, y, z);
    S.v = 2.1; // (its near side looks away from the light: lifted, or it is lost before the dark hull behind)
    if (s < 0.1 - h * 0.12 && h < 0.2) { const row = Math.floor(h * 5), k = (((s * 4 + u * 2.4 + (row & 1) * 0.5) % 1) + 1) % 1, f = h * 5 - row; S.v = f < 0.22 || k < 0.2 ? -1.4 : 0.6; if (noise(s * 3 + 5, h * 3, 531) > 0.55) { S.m = PAINT; S.v += 2.4; } }
    // (the eye under its brow; nostril; the line of the mouth)
    if (hy((s - 0.47) * 0.8, h - 0.13) < 0.055) S.v = -5; else if (hy(s - 0.45, h - 0.22) < 0.1 && h > 0.2) S.v = 1.9; else if (hy(s - 0.48, h - 0.06) < 0.09) S.v = -1;
    if (hy(s - 0.98, h + 0.4) < 0.045) S.v = -4; else if (s > 0.6 && ab(h + 0.5 - (0.94 - s) * 0.95) < 0.022) S.v = -3.2;
  } });
  add({ f: (x, y, z) => { const [s, u, h] = q(x, y, z); return mn(horn(s, u, h)[0], mx(capsule(s, u, h, [0.02, 0.18, 0.38], [-0.1, 0.36, 0.68], 0.15, 0.12), h - 0.62 - (s + 0.1) * 0.8)) * 0.8 * BIG; }, m: SHELL, box: HB, paint: (x, y, z) => {
    const [s, u, h] = q(x, y, z), i = horn(s, u, h)[1], a = Math.atan2(h - RZ, s - RX), k = (((a * 3.5) % 1) + 1) % 1;
    S.v = -0.6 - i * 0.05 + (k < 0.16 ? -0.9 : k < 0.3 ? 0.4 : 0);
  } });
}
/** A KEEL along the near left side, low: her floor timbers and what is left of her planks. */
function keel(): void {
  const c = frame(36.6, 53.9, -0.12, -0.05, 0.1);
  add({ f: (x, y, z) => {
    const [s, u, h] = c(x, y, z), n = Math.round(s / 0.62), r = h2(n, u < 0 ? 1 : 0, 541), b = 1.35 * Math.sqrt(mx(0.01, 1 - (ab(s) / 7) ** 2.6)), rise = 0.05 + (ab(u) / b) ** 2.4 * 0.9;
    const keel1 = mx(ab(u) - 0.16, ab(h - 0.1) - 0.2, ab(s) - 6.7), ribs = mx(ab(s - n * 0.62) - 0.085, ab(h - rise) - 0.12, ab(u) - b * (0.62 + 0.62 * r), ab(s) - 6.3);
    const m = Math.floor(ab(u) / 0.29), pl = mx(ab(h - rise + 0.14) - 0.045, ab(ab(u) - m * 0.29 - 0.145) - 0.125, ab(s) - 6.2, h2(m + (u < 0 ? 9 : 0), Math.floor((s + m) / 2.2), 542) < 0.52 ? -1 : 0.05, ab(u) - b);
    return mn(keel1, ribs, pl) * 0.62;
  }, m: TIMBER, box: [29.6, 52.1, -0.4, 43.6, 55.8, 1.75], stand: true, d: 90.4, slice: (x) => mx(0, mn(13, Math.floor(x - 29.6))), paint: (x, y, z) => { const [s, u, h] = c(x, y, z); S.v = grain(s, u * 1.5, 3) + (h2(Math.round(s / 0.62), 1, 543) - 0.5) * 0.7 + 0.2; if (h < 0.24 && noise(s * 3, u * 3, 544) > 0.55) S.m = WEED; } });
}
/** THE FALLEN MAST along the near right side: its top, the trestle, a torn sail under it, ropes. */
function mast(): void {
  const a = [53.1, 36.6, 0.2], b = [52.7, 52.4, 0.13];
  const SL = (_x: number, y: number): number => mx(0, mn(17, Math.floor(y - 35.8)));
  add({ f: (x, y, z) => mn(capsule(x, y, z, a, b, 0.29, 0.19), mx(ab(y - 41.6) - 0.62, ab(x - 53) - 0.62, ab(z - 0.36) - 0.055, -mx(ab(y - 41.6) - 0.2, ab(x - 53) - 0.24)), capsule(x, y, z, [51.75, 46.9, 0.34], [54.5, 45.6, 0.2], 0.1, 0.08)), m: TIMBER, box: [51.6, 36.1, -0.1, 54.7, 52.8, 0.6], stand: true, d: 88.6, slice: SL, paint: (x, y, z) => {
    S.v = grain(y, x + z, 1) + 0.35;
    for (const k of [38.3, 40.2, 44.1, 49.2]) if (ab(y - k) < 0.1) { S.m = k === 40.2 ? ROPE : IRON; S.v = ab(((y * 14) % 1) - 0.5) < 0.2 && S.m === ROPE ? -0.8 : 0.7; }
  } });
  add({ f: (x, y, z) => { const u = (x - 53.6) / 1.45, v = (y - 46.9) / 1.75, r = hy(u, v) + 0.12 * sin(Math.atan2(v, u) * 5 + 1) + 0.07 * sin(Math.atan2(v, u) * 9); const h = 0.07 + 0.13 * mx(0, sin(x * 3.1 + y * 1.2)) + 0.09 * mx(0, sin(y * 3.7 - x)); return mx(z - h * mx(0.3, 1.1 - r), (r - 1) * 0.9, -z - 0.1) * 0.6; }, m: SAIL, box: [51.9, 44.8, -0.05, 55.4, 49.1, 0.4], stand: true, d: 88.5, slice: SL, v: (x, y) => (sin(x * 3.1 + y * 1.2) > 0.55 ? 0.6 : sin(x * 3.1 + y * 1.2) < -0.5 ? -0.9 : -0.2) });
}
const cask = (cx: number, cy: number, yaw: number, r: number, lie: boolean, seed: number, sunk = 0.12): void => {
  const c = frame(cx, cy, lie ? r - sunk : -sunk, yaw), L = r * 1.32;
  add({ f: (x, y, z) => { const [s, u, h] = c(x, y, z), a = lie ? s : h - L, q = lie ? hy(u, h) : hy(s, u), b = r * (1 - 0.2 * (a / L) ** 2); return mx(q - b, ab(a) - L, -(mx(q - b + 0.05, L - 0.06 - ab(a)))) * 0.85; }, m: PLANK, box: [cx - L - 0.1, cy - L - 0.1, -0.2, cx + L + 0.1, cy + L + 0.1, lie ? r * 2 : L * 2], stand: true, d: cx + cy, paint: (x, y, z) => {
    const [s, u, h] = c(x, y, z), a = lie ? s : h - L, an = lie ? Math.atan2(h, u) : Math.atan2(u, s), n = Math.floor(an * 2.6 + 20), f = an * 2.6 + 20 - n;
    if (ab(ab(a) - L * 0.62) < 0.045 || ab(ab(a) - L * 0.93) < 0.045) { S.m = IRON; S.v = 0.4; return; }
    S.v = (h2(n, seed, 551) - 0.5) * 1.2 + (f < 0.13 ? -1.1 : 0.1) + (z < 0.2 ? -0.7 : 0);
  } });
};
/** A gun sunk in the sand to its muzzle: the mouth, its swell, a ring; full of sand and one crab's eyes. */
const gun = (cx: number, cy: number, yaw: number): void => {
  const c = frame(cx, cy, 0.02, yaw, 0, 0.5);
  add({ f: (x, y, z) => { const [s, u, h] = c(x, y, z), q = hy(u, h), r = s > 0.62 ? 0.235 : s > 0.5 ? 0.2 : 0.185 + mx(0, 0.4 - s) * 0.06; return mx(q - r - (ab(s - 0.32) < 0.05 ? 0.035 : 0), ab(s) - 0.86, -mx(q - 0.12, 0.3 - s)) * 0.9; }, m: IRON, box: [cx - 1, cy - 1, -0.2, cx + 1, cy + 1, 0.9], stand: true, d: cx + cy, paint: (x, y, z) => { const [s, u, h] = c(x, y, z); if (hy(u, h) < 0.125 && s > 0.3) { S.m = SAND; S.v = -1.5; } else S.v = (noise(s * 6, u * 6, 561) - 0.5) * 1.6 + (z < 0.14 ? -0.6 : 0.2); } });
};
/** A ROCK the sea has worn: round, wet, two or three grown together; barnacles in a broad band over the water's line, weed that hangs below it, its crown bare and shining. */
export const ROCKS: [number, number, number, number, number][] = [[27.05, 35.2, 0.95, 0.86, 1], [25.85, 36.5, 0.62, 0.5, 2], [25.7, 57.2, 0.78, 0.62, 3]];
const rock = (cx: number, cy: number, r: number, high: number, seed: number): void => {
  const L = [0, 1, 2, 3].map((i) => { const a = h2(i, seed, 571) * 6.28, f = i ? 0.42 + 0.22 * h2(i, seed, 572) : 0; return [cos(a) * r * f, sin(a) * r * f, r * (i ? 0.5 + 0.2 * h2(i, seed, 573) : 0.78), high * (i ? 0.45 + 0.35 * h2(i, seed, 574) : 1)]; });
  add({ f: (x, y, z) => {
    const X = x - cx, Y = y - cy; let d = 9;
    for (const [a, b, q, h] of L) { const e = (Math.sqrt(((X - a) / q) ** 2 + ((Y - b) / q) ** 2 + (z / h) ** 2) - 1) * mn(q, h), k = mx(0, 0.2 - ab(d - e)); d = mn(d, e) - (k * k) / 0.8; }
    return (d + 0.05 * (noise(x * 2.7 + seed, y * 2.7 + z * 2, 575) - 0.5) + 0.025 * (noise(x * 7, y * 7 + z * 6, 576) - 0.5)) * 0.7;
  }, m: ROCK, box: [cx - r * 1.4, cy - r * 1.4, -0.3, cx + r * 1.4, cy + r * 1.4, high * 1.2 + 0.1], d: cx + cy, paint: (x, y, z) => {
    const line = 0.16 + 0.1 * noise(x * 3, y * 3, 577), sx = (x - y) * 32, sy = (x + y) * 16 - z * 39, b = noise(sx / 2.6, sy / 2.4, 578), hang = noise((x - y) * 7, z * 1.4 + seed, 579), g = noise(x * 5, y * 5 + z * 4, 580);
    S.v = -0.9 + (g > 0.64 ? 0.55 : g < 0.32 ? -0.65 : 0);
    if (z < line + 0.2 * hang) { S.m = WEED; S.v = (noise((x - y) * 16, z * 3, 581) - 0.5) * 2.2 - (z < 0.08 ? 1.2 : 0.2); } else if (z < line + high * 0.42 && b > 0.66) { S.m = SHELL; S.v = b > 0.78 ? -0.3 : -2.2; } else if (z > high * 0.62 && noise(sx / 7, sy / 2.2, 583) > 0.72) { S.v = 1.7; S.gloss = 0.6; }
  } });
};
/** Sand heaped against what lies in it. */
const heap = (cx: number, cy: number, rx: number, ry: number, high: number, yaw = 0): void => {
  const c = frame(cx, cy, 0, yaw);
  add({ f: (x, y, z) => { const [s, u] = c(x, y, 0), r = hy((s + 0.5 * rx * (noise(x * 0.8, y * 0.8, 581) - 0.5)) / rx, (u + 0.6 * ry * (noise(x * 0.9, y * 0.9, 582) - 0.5)) / ry); return (z - high * mx(0, 1 - r * r) ** 1.4 + 0.02 * r) * 0.42; }, m: SAND, box: [cx - mx(rx, ry), cy - mx(rx, ry), -0.02, cx + mx(rx, ry), cy + mx(rx, ry), high], v: (x, y) => sandAt(x, y) * 0.9 - 0.35 });
};

/** Older dead, further off: a keel and its ribs, half under the sand. */
const bones = (cx: number, cy: number, yaw: number, long: number, wide: number, high: number, seed: number, heel = 0.2): void => {
  const c = frame(cx, cy, -0.3, yaw, heel), r = hy(long, wide) + high * 0.4;
  add({ f: (x, y, z) => {
    const [s, u, h] = c(x, y, z), n = Math.round(s / 0.8), k = h2(n, u < 0 ? 1 : 0, 611 + seed), B = wide * Math.sqrt(mx(0.01, 1 - (ab(s) / (long * 1.06)) ** 2.4)), t = mx(0, h) / high, b = B * mn(1, (0.12 + t * 1.6) ** 0.55) * (1 - 0.22 * mx(0, t - 0.55));
    return mn(mx(ab(ab(u) - b) - 0.13, ab(s - n * 0.8 - (k - 0.5) * 0.14 * h) - 0.11, h - high * (0.25 + 0.85 * k) - 1.1 * (s - n * 0.8) * (k > 0.5 ? 1 : -1) - 0.1 * sin(ab(u) * 31 + n * 2) - 0.07 * sin(s * 47), -h, ab(s) - long), mx(ab(u) - 0.18, ab(h - 0.05) - 0.22, ab(s) - long)) * 0.62;
  }, m: TIMBER, box: [cx - r, cy - r, -0.3, cx + r, cy + r, high * 1.2 + wide * 0.35], paint: (x, y, z) => { const [s, , h] = c(x, y, z); S.v = grain(h, s, 3) + (h2(Math.round(s / 0.8), 2, 612) - 0.5) * 0.7 + 0.7; if (h > 0.55 + 0.5 * h2(Math.round(s / 0.8), 4, 614)) { S.m = PLANK; S.v -= h > high * 0.8 ? 0 : 0.8; } if (h < 0.5 && noise(s * 3, h * 5, 613) > 0.5) { S.m = WEED; S.v -= 0.8; } } });
};
/** A TANGLE: spars thrown crosswise, a net over them with its corks, loops of rope. */
function tangle(cx: number, cy: number): void {
  const spars: [number[], number[], number][] = [[[-1.9, 0.5, 0.1], [1.5, -0.5, 0.42], 0.1], [[-1.0, -0.8, 0.08], [1.2, 0.8, 0.62], 0.085], [[0.2, -0.7, 0.1], [-0.8, 0.9, 0.36], 0.07], [[1.0, 0.5, 0.05], [2.3, 0.1, 0.22], 0.09]];
  const o = { box: [cx - 2.3, cy - 1.4, -0.1, cx + 2.6, cy + 1.4, 1], stand: true, d: cx + cy + 0.2 };
  add({ f: (x, y, z) => { let d = 9; for (const [a, b, r] of spars) d = mn(d, capsule(x - cx, y - cy, z, a, b, r, r * 0.8)); return d; }, m: TIMBER, ...o, paint: (x, y, z) => { S.v = grain(x + z, y, 2) + 0.3; } });
  const over = (x: number, y: number): number => { const r = hy((x + 0.25) / 1.75, (y + 0.1) / 0.95) + 0.22 * sin(Math.atan2(y, x) * 3 + 0.7) + 0.1 * sin(Math.atan2(y, x) * 7); return r > 1 ? 0 : 0.05 + 0.4 * mx(0, 1 - hy(x / 0.9, y / 0.6) ** 2) + 0.05 * mx(0, sin(x * 5 + y * 3)); };
  add({ f: (x, y, z) => { const X = x - cx, Y = y - cy, h = over(X, Y); if (h < 0.02) return 0.3; const g = 0.27, a = ab((((X + Y) / g) % 1 + 1) % 1 - 0.5), b = ab((((X - Y) / g) % 1 + 1) % 1 - 0.5); return mx(ab(z - h) - 0.03, mn(a, b) * g - 0.026) * 0.5; }, m: ROPE, ...o });
  add({ f: (x, y, z) => { let d = 9; for (let i = 0; i < 5; i++) { const X = [-1.5, -0.7, 0.35, 0.9, -1.1][i], Y = [0.55, 0.85, 0.75, -0.7, -0.65][i]; d = mn(d, mx(ab(x - cx - X) - 0.085, ab(y - cy - Y) - 0.085, ab(z - 0.1) - 0.085)); } for (let i = 0; i < 3; i++) { const X = x - cx - [1.7, -1.6, 0.6][i], Y = y - cy - [0.75, -0.5, 1.0][i], q = hy(X, Y * 1.1); d = mn(d, hy(q - 0.3 - 0.06 * i, z - 0.05) - 0.05); } return d; }, m: PAINT, ...o, paint: (x, y) => { let c = false; for (let i = 0; i < 3; i++) if (ab(hy(x - cx - [1.7, -1.6, 0.6][i], (y - cy - [0.75, -0.5, 1.0][i]) * 1.1) - 0.3 - 0.06 * i) < 0.08) c = true; if (c) { S.m = ROPE; S.v = 0; } else S.v = 1.4; } });
}

/** A seaman's BOOT on its side, its top fallen in; and a BOTTLE, green, corked, half in the sand. */
const boot = (cx: number, cy: number): void => {
  const c = frame(cx, cy, 0.09, 0.7);
  add({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mn(capsule(s, u, h, [-0.3, 0.02, 0.02], [0.08, 0, 0.02], 0.115, 0.095), capsule(s, u, h, [0.1, 0, 0.0], [0.13, 0.22, -0.02], 0.09, 0.07), mx(hy(s + 0.34, h - 0.02) - 0.13, ab(u - 0.02) - 0.12)) * 0.8; }, m: TIMBER, box: [cx - 0.7, cy - 0.7, -0.05, cx + 0.7, cy + 0.7, 0.4], stand: true, d: cx + cy, paint: (x, y, z) => { const [s, u] = c(x, y, z); S.v = s < -0.36 ? -2.6 : ab(s + 0.26) < 0.03 ? 1.2 : u > 0.26 ? 0.8 : noise(s * 9, u * 9, 584) > 0.6 ? 0.5 : -0.4; } });
};
const bottle = (cx: number, cy: number, yaw = 0.4): void => {
  const c = frame(cx, cy, 0.05, yaw, 0, 0.16);
  add({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mn(capsule(s, u, h, [-0.2, 0, 0], [0.04, 0, 0], 0.09, 0.09), capsule(s, u, h, [0.05, 0, 0], [0.27, 0, 0], 0.045, 0.032)) * 0.85; }, m: WEED, box: [cx - 0.5, cy - 0.5, -0.05, cx + 0.5, cy + 0.5, 0.35], stand: true, d: cx + cy, paint: (x, y, z) => { const [s, u, h] = c(x, y, z); if (s > 0.23) { S.m = ROPE; S.v = 0.6; return; } S.v = 0.5 + (h > 0.05 && u < 0.03 ? 2.4 : u > 0.05 ? -0.8 : 0); } });
};
/** Which tiles of the hall are shut, by what lies on them. */
export const SHUT: [number, number, number, number][] = [];

/** The shore's light, colours and skin with nothing stood in it: what a thing of its fight is painted in by itself (shore_things.ts). */
export function bareShore(L: Layout): void { A.setLight(FALL[0], FALL[1], 9.4, -1.2, 9.2); paintColours(); A.begin(L, SKIN); A.seal(); }

/** The part of the shore whose sand is told dot by dot (`bare`). */
const SEEN = { x: 18, y: 12, w: 58, h: 58 };
/** (what more is laid beside the hall, shore_way.ts: how much of it is asked where sand is seen, how far along the coast it goes, its rocks in the surf) */
export type More = { seen: typeof SEEN; rows: number; rocks: number[][]; only?: (x: number, y: number) => boolean; bare?: boolean; fires?: number[][]; movers?: () => Mover[]; more?: Record<string, unknown> };
export const PIECES = { wreck, ram, keel, mast, tangle, bones, heap, cask, gun, rock, boot, bottle };

export function layShore(_name: string, L: Layout, more?: () => void, with_?: More): Laid {
  A.setLight(FALL[0], FALL[1], 9.4, -1.2, 9.2);
  paintColours();
  A.begin(L, SKIN);
  wreck(); ram(); keel(); mast(); tangle(48.7, 53.7);
  bones(55.5, 17.5, 2.2, 6, 2, 2.6, 1); bones(63, 29.5, 1.1, 4.4, 1.6, 1.8, 2, -0.3); bones(47.5, 12.2, 0.3, 4.6, 1.7, 2.9, 3, 0.35); bones(62.5, 44, 2.7, 3.6, 1.4, 1.3, 4);
  heap(36.5, 27.9, 6.4, 1.1, 0.42, 0.1); heap(43.9, 27.6, 1.7, 1.0, 0.36); heap(48.4, 28.5, 1.9, 1.2, 0.34, -0.6); heap(29.5, 26.9, 1.6, 0.8, 0.25);
  cask(46.2, 51.6, 0.5, 0.36, true, 1); cask(47.2, 52.1, 1.2, 0.33, false, 2, 0.3); cask(45.4, 29.0, 2.2, 0.36, true, 3); cask(50.7, 36.4, 0.2, 0.34, false, 4, 0.22);
  gun(50.6, 49.3, 2.7); gun(43.9, 52.4, 3.9);
  for (const q of ROCKS) rock(...q);
  boot(47.9, 45.9); bottle(33.1, 47.0); bottle(50.3, 34.2, 2.2);
  // (the fire baskets of his fight: where chained_fight.gd stands them)
  for (const [a, b] of FIRES) A.lamp(a, b, 1.95, 5.6, 1.1, { fall: 2.6, dark: true });
  more?.();
  A.seal();
  const edge: number[] = [];
  for (let i = 0; i <= (with_?.rows ?? 90) * 8; i++) edge.push(Math.round(shoreAt(i / 8) * 1000) / 1000);
  void oct; void box; void chain;
  // (where the ground's own picture shows sand, and no ship's side, rock or sea: what is drawn into the sand lies there and nowhere else. By rows, eight to a tile: so many not, so many, ...)
  const bare: number[][] = [], G = with_?.seen ?? SEEN, only = with_?.only;
  if (!more || with_?.bare) for (let j = 0; j < G.h * 8; j++) {
    const row: number[] = []; let on = false, n = 0;
    for (let i = 0; i < G.w * 8; i++) {
      const x = G.x + (i + 0.5) / 8, y = G.y + (j + 0.5) / 8, o = inland(x, y) < 0.06 || (only && !only(x, y)) ? null : A.look(Math.floor((x - y) * 32), Math.floor((x + y) * 16), true), is = !!o && o.c > 0 && (o.z < 0.03 || (o.z < 0.45 && o.c < A.rowOf(TIMBER)));
      if (is !== on) row.push(n), (n = 0), (on = is);
      n++;
    }
    row.push(n); bare.push(row);
  }
  return { movers: with_?.movers?.() ?? ([] as Mover[]), more: { ...with_?.more, edge, bare, seen: G, dusk: DUSK, cold: COLD, rows: A.rowsNow(), mid: MID, rocks: [...ROCKS, ...(with_?.rocks ?? [])].map(([x, y, r]) => [x, y, r * 0.9]), ...(with_?.fires ? { fires: with_.fires } : {}) } };
}
export type { Put, F3 };
