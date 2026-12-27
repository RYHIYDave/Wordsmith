// THE PINEWOOD ANEW: floor 9 and its two lairs (behind places_anew.gd, off), made with the prison's tool (art/solid/world.ts: a solid world, one
// light, every dot found along the eye's line). The map is the game's own; this file says what stands on it and what it is made of (the things
// themselves: pinewood_things.ts). Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and pinewood_anew.gd.
//   THE LIGHT: a high sun. It is laid here whole, as if there were no roof of needles; the roof is Godot's (`COINS`, `region`): a picture of coins of
//     light that swims over ground and figures. So nothing that moves is baked, and no shade lies in the open: the roof is thick by the trees and
//     thins out over the meadows.
//   THREE HOURS IN ONE MAP (`region`): the day; the wolf's glade, where it is night; the trolls' camp, where it is a light, quiet afternoon. Each has its own way of
//     the light here (`aim`), and its own list of colours (`HOURS`), which Godot mixes along the lane.
//   THE WAY: green, then yellow, then grey and violet, by how near the Stag's clearing is (`death`).
//   THE WOOD: what hides no ground lies in the ground's picture, however tall; only a tree that he can be behind stands (`allowed`). Hence few draw calls.
//   THE SIZES are the old look's (docs/audit/2026-12-23/scale/THE_SCALE.md): a pine three times as high as he is, a young one one and a half.
import * as A from './solid/world';
import { isFloor } from './solid/world';
import type { Layout, Obj, RGB, Skin, Stuff } from './solid/world';
import { capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover } from './king_tomb';

const { S } = A;
export type Put = Parameters<typeof A.add>[0];
export const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
export const fr = (v: number): number => v - Math.floor(v);
const smooth = (a: number, b: number, v: number): number => { const t = mn(1, mx(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export const GRASS = 0, SERE = 1, DEAD = 2, EARTH = 3, PINE = 4, PINEY = 5, PINED = 6, BARK = 7, BARKD = 8, WOOD = 9, STONE = 10, MOSS = 11, FERN = 12, RUN = 13, RUND = 14, BONE = 15, HIDE = 16, VIOLET = 17, IRON = 18, FIRE = 19, BRASS = 20, PALE = 21, LITTER = 22, BERRY = 23, HEART = 24, HEARTHLIGHT = 25;
/** Nine tones a stuff: blue and green in the shade, gold in the sun. */
const RAMPS: RGB[][] = [
  /* grass   */ [[18, 32, 48], [24, 46, 60], [32, 62, 70], [44, 80, 74], [62, 98, 72], [86, 118, 70], [112, 138, 72], [142, 160, 80], [190, 194, 112]],
  /* sere    */ [[34, 34, 48], [46, 48, 60], [62, 64, 68], [82, 82, 72], [102, 98, 74], [124, 116, 76], [144, 132, 82], [168, 154, 94], [204, 192, 130]],
  /* dead    */ [[26, 24, 46], [36, 34, 62], [50, 46, 78], [68, 62, 94], [88, 81, 106], [106, 99, 118], [124, 117, 130], [146, 140, 146], [180, 176, 172]],
  /* earth   */ [[30, 26, 46], [42, 36, 58], [58, 48, 66], [78, 62, 70], [98, 76, 72], [120, 92, 74], [144, 112, 82], [170, 136, 98], [204, 174, 132]],
  /* pine    */ [[14, 28, 46], [17, 40, 56], [22, 54, 64], [30, 70, 70], [42, 90, 70], [64, 111, 68], [96, 134, 70], [138, 160, 82], [188, 192, 112]],
  /* pine, yellow */ [[28, 26, 44], [40, 38, 54], [56, 52, 60], [76, 68, 62], [98, 86, 62], [124, 106, 62], [152, 128, 68], [184, 156, 82], [216, 192, 116]],
  /* pine, dead   */ [[24, 22, 42], [34, 31, 56], [46, 42, 70], [62, 56, 84], [80, 73, 96], [100, 92, 110], [122, 114, 126], [150, 143, 146], [186, 181, 176]],
  /* bark    */ [[26, 20, 40], [38, 28, 48], [54, 38, 54], [74, 50, 56], [98, 66, 60], [126, 84, 66], [156, 108, 78], [188, 138, 98], [222, 182, 140]],
  /* bark, dead */ [[28, 26, 48], [40, 38, 64], [56, 53, 82], [76, 72, 100], [98, 93, 114], [122, 116, 130], [148, 142, 148], [176, 171, 170], [208, 204, 198]],
  /* wood    */ [[28, 24, 44], [42, 34, 56], [60, 48, 66], [82, 66, 72], [106, 86, 80], [134, 110, 92], [162, 136, 110], [192, 166, 134], [224, 204, 172]],
  /* stone   */ [[26, 32, 52], [38, 46, 68], [54, 64, 84], [74, 84, 100], [96, 104, 114], [120, 126, 128], [146, 150, 144], [176, 178, 164], [212, 212, 192]],
  /* moss    */ [[18, 30, 44], [26, 44, 54], [36, 60, 60], [50, 78, 60], [68, 98, 58], [92, 120, 58], [122, 144, 64], [156, 170, 80], [198, 204, 116]],
  /* fern    */ [[16, 32, 46], [22, 46, 56], [30, 64, 62], [40, 84, 62], [58, 106, 60], [84, 128, 60], [116, 152, 66], [154, 178, 82], [202, 210, 122]],
  /* running water by its beat: in the sun, in the shade */
  ...['2f6a86 2b6280 285a78 245270 2c6480 3f7e96 74aab4 e6f4e4 9cc6c0', '1c3c58 1a3852 18334c 162e46 1b3a54 26496a 3a6480 6c98a8 345c78'].map((q) => q.split(' ').map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as RGB)),
  /* bone    */ [[42, 38, 62], [62, 56, 80], [88, 80, 98], [116, 106, 114], [144, 134, 128], [172, 162, 146], [200, 190, 166], [224, 216, 190], [246, 240, 218]],
  /* hide    */ [[36, 24, 42], [54, 36, 52], [76, 50, 58], [102, 68, 62], [130, 88, 66], [158, 112, 76], [186, 140, 94], [212, 172, 124], [236, 208, 168]],
  /* violet cloth */ [[24, 16, 48], [36, 23, 68], [50, 32, 90], [66, 44, 112], [84, 58, 134], [104, 76, 154], [128, 100, 172], [160, 134, 192], [200, 180, 216]],
  /* iron    */ [[20, 20, 40], [30, 30, 54], [42, 43, 70], [58, 58, 88], [78, 78, 106], [102, 102, 124], [134, 134, 146], [176, 176, 176], [224, 222, 212]],
  /* fire    */ [[96, 40, 40], [142, 62, 40], [190, 92, 42], [226, 128, 50], [248, 164, 70], [255, 196, 102], [255, 222, 146], [255, 240, 192], [255, 252, 232]],
  /* brass   */ [[44, 30, 40], [66, 46, 46], [94, 66, 50], [124, 90, 52], [156, 118, 58], [186, 146, 68], [212, 176, 88], [236, 208, 124], [252, 238, 180]],
  /* pale (flowers, caps, the moonflower) */ [[50, 54, 84], [70, 76, 106], [94, 102, 128], [122, 130, 148], [150, 158, 166], [178, 184, 182], [204, 208, 196], [226, 228, 212], [246, 246, 232]],
  /* litter: fallen needles */ [[28, 26, 44], [40, 34, 54], [56, 44, 58], [76, 58, 60], [98, 72, 60], [122, 90, 62], [148, 112, 70], [176, 138, 86], [208, 174, 120]],
  /* berry   */ [[20, 20, 46], [28, 28, 62], [38, 38, 80], [50, 52, 98], [66, 70, 116], [86, 92, 136], [112, 120, 156], [148, 156, 182], [196, 202, 212]],
  /* a hollow trunk's inside */ [[14, 12, 28], [18, 15, 36], [24, 19, 44], [32, 24, 50], [42, 30, 54], [56, 40, 56], [76, 54, 60], [100, 74, 68], [132, 104, 88]],
  /* the camp's grass in the light of its fire, brightest by it */ [[60, 48, 44], [84, 66, 50], [108, 90, 58], [128, 118, 68], [146, 136, 78], [164, 152, 88], [196, 164, 98], [224, 184, 114], [246, 212, 144]],
];
/** What the roof of needles makes of a tone: the lit ones fall back to a blue-green shade (needles and fire stay as they are: they are over it). */
const STEADY = [PINE, PINEY, PINED, BARKD, FIRE, RUND, HEARTHLIGHT];
const COOL = (c: RGB): RGB => [c[0] * 0.8, c[1] * 0.96, mn(255, c[2] * 1.06 + 6)];
const mixed = (a: RGB, b: RGB, k: number): RGB => [0, 1, 2].map((q) => Math.round(mx(0, mn(255, a[q] + (b[q] - a[q]) * k)))) as RGB;
const roofed = (m: number, t: number): RGB => {
  const R = RAMPS[m];
  if (STEADY.includes(m)) return R[t];
  if (m === RUN) return RAMPS[RUND][t];
  const u = t <= 3 ? t * 0.86 : 2.6 + (t - 3) * 0.36, i = Math.floor(u);
  const o = COOL(mixed(R[i], R[mn(8, i + 1)], u - i));
  // (the three grasses' shades lie near one another, or the ground is a cloth of patches where one goes over into the next)
  return m === DEAD ? mixed(o, [88, 88, 102], 0.6) : m === SERE ? mixed(o, [64, 80, 78], 0.45) : o;
};
const light = (c: RGB): number => (0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2]) / 255;
/** Night, by the moon: everything goes to blue, its own colour kept by a third; what burns stays. */
const nightly = (m: number, t: number): RGB => {
  const c = RAMPS[m][t];
  if (m === FIRE) return c;
  const l = Math.pow(light(c), 0.9) * 1.02, N: RGB[] = [[13, 16, 42], [30, 38, 76], [56, 70, 112], [92, 110, 150], [146, 164, 194], [214, 224, 232]], u = mn(4.99, l * 5.2), i = Math.floor(u);
  return mixed(mixed(N[i], N[i + 1], u - i), c, 0.16);
};
/** THE TROLLS' CAMP, as the page of its chieftain's fight has it (docs/audit/2026-12-23/chieftain-anew/his_fight_drawn.png): a quiet, light green meadow in a broad calm
 *  light, so that he alone burns on it; bare wood and stone in brown and grey; round it the pines stand dark. */
const MEADOW: RGB[] = [[26, 40, 48], [38, 56, 54], [58, 78, 56], [80, 98, 60], [92, 110, 63], [103, 122, 67], [124, 142, 78], [148, 164, 92], [186, 196, 124]];
const DARKPINE: RGB[] = [[18, 38, 50], [22, 50, 56], [27, 61, 60], [34, 72, 63], [42, 84, 66], [52, 98, 69], [68, 114, 73], [90, 132, 80], [128, 158, 96]];
const TRODDEN: RGB[] = [[40, 32, 44], [54, 42, 50], [72, 56, 54], [92, 72, 58], [110, 88, 62], [128, 104, 70], [146, 122, 80], [164, 142, 94], [196, 178, 124]];
const evening = (m: number, t: number): RGB => {
  const c = RAMPS[m][t];
  if (m === GRASS || m === SERE) return m === GRASS ? MEADOW[t] : mixed(MEADOW[t], c, 0.3);
  if (m === PINE || m === PINEY || m === PINED) return m === PINE ? DARKPINE[t] : mixed(DARKPINE[t], c, 0.3);
  if (m === FERN || m === MOSS) return mixed(DARKPINE[t], MEADOW[t], 0.45);
  if (m === EARTH) return TRODDEN[t];
  if (m === LITTER) return mixed(TRODDEN[t], DARKPINE[t], 0.4);
  return c;
};

// --- the map, and what it means ---
export type Thing9List = Thing9[];
type Thing9 = [string, number, number, number, string];
export type Land9 = { river: number[][]; trails: number[][][]; bridges: { tiles: number[]; alongX: boolean; x: number; y: number; ang: number; len: number; wide: number }[]; areas: { role: string; blob: { x: number; y: number; rx: number; ry: number } }[]; lanes: { pts: number[][]; w: number }[]; holds: any[]; exit: { x: number; y: number }; arrive: { x: number; y: number }; way: number[][] };
/** Where the herd stands: a clearing with the sun on it. */
export const CLEARING = [0, 0];
let L0: Layout, land: Land9, FAR = new Float32Array(0), things: Thing9[] = [];
export let HALL = [0, 0], CAMP = [0, 0, 8, 9, 14], GLADE = [0, 0, 10, 11, 16], YARD = [0, 0];
/** Where the chieftain's fire burns, in the middle of his meadow. */
export let HEARTH = [0, 0];
let riverAt: (x: number, y: number) => number[], trailAt: (x: number, y: number) => number, laneAt: (x: number, y: number) => number;
export const RIVER = 0.62;
function bent(P: number[][]): (x: number, y: number) => number[] {
  const at = [0]; for (let i = 1; i < P.length; i++) at.push(at[i - 1] + hy(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return (x, y) => {
    let d = 1e9, s = 0, w = 0;
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], ux = P[i][0] - ax, uy = P[i][1] - ay, n = hy(ux, uy), t = mn(1, mx(0, ((x - ax) * ux + (y - ay) * uy) / (n * n))), qx = x - ax - ux * t, qy = y - ay - uy * t, e = hy(qx, qy);
      if (e < d) (d = e), (s = at[i - 1] + n * t), (w = Math.sign(ux * qy - uy * qx) * e);
    }
    return [d, w, s];
  };
}
/** How far it is from here to open ground, tiles (0 on it). */
export const far = (x: number, y: number): number => { const i = Math.floor(x), j = Math.floor(y); return i < 0 || j < 0 || i >= A.W || j >= A.H ? 99 : FAR[j * A.W + i]; };
/** How dead the wood is here: 0 green, about a half yellow, 1 grey and violet round the Stag's clearing. */
export function death(x: number, y: number): number {
  const d = hy(x - HALL[0], y - HALL[1]) + (noise(x * 0.1, y * 0.1, 11) - 0.5) * 8;
  return 1 - smooth(11, 46, d);
}
/** (each hour reaches as far as the meadows let it: `[3]` whole, `[4]` gone; and there its wood too has it) */
export const nightAt = (x: number, y: number): number => 1 - smooth(GLADE[3], GLADE[4], hy(x - GLADE[0], y - GLADE[1]));
export const duskAt = (x: number, y: number): number => 1 - smooth(CAMP[3], CAMP[4], hy(x - CAMP[0], y - CAMP[1]));
/** How thick the roof of needles is over a place, 0 none to 1 no coin gets through. */
function roof(x: number, y: number): number {
  // (how far into the open it is: by the wood nearest to it)
  let w = 9;
  for (let r = 1; r <= 8 && w === 9; r++) for (let k = 0; k < 12; k++) { const a = k * 0.5236; if (!isFloor(Math.floor(x + Math.cos(a) * r), Math.floor(y + Math.sin(a) * r)) && riverAt(x + Math.cos(a) * r, y + Math.sin(a) * r)[0] > 2) { w = r; break; } }
  const f = far(x, y), n = (noise(x * 0.21, y * 0.21, 12) - 0.5) * 0.5;
  // (and out in the meadows, where a great crown reaches over: broad soft islands of it, a third of the open ground)
  const isle = smooth(0.5, 0.72, noise(x * 0.135 + 3, y * 0.135, 13)) * 0.66 + n * 0.3;
  let c = f > 0.5 ? mn(0.97, 0.78 + f * 0.05) : mx(0, 0.9 - w * 0.12 + n, isle);
  if (hy(x - HALL[0], y - HALL[1]) < 11) c = f > 0.5 ? 0.8 : mx(0, 0.74 - w * 0.15 + n * 0.5);
  if (CLEARING[0]) c = mn(c, 0.12 + 0.86 * smooth(1.8, 3.4, hy(x - CLEARING[0], y - CLEARING[1])));
  return c * (1 - nightAt(x, y)) * (1 - duskAt(x, y));
}
/** How high a thing may stand here and hide no open ground: `half`, how wide it is to each side, tiles. */
export function allowed(x: number, y: number, half: number): number {
  for (let s = 0.2; s < 6.6; s += 0.4) for (let o = -half; o <= half + 0.01; o += mx(0.4, half / 2)) if (isFloor(Math.floor(x - s + o * 0.707), Math.floor(y - s - o * 0.707))) return s / A.K;
  return 9;
}
let into: Put[] | null = null, grove: [number, number] | null = null;
/** The wood round the wolf's glade is no part of the ground's picture: his fog lies on the ground, and the trees must stand out of it. Some dozen of them
 *  make one piece, sorted behind everybody (they hide no open ground). */
export function inGrove(x: number, y: number, f: () => void): void {
  const a = Math.floor((x - y) / 6) + 100, b = Math.floor((x + y) / 5);
  grove = nightAt(x, y) > 0.35 ? [4e6 + a * 1000 + b, b * 5 - 60] : null;
  f();
  grove = null;
}
export const put = (f: F3, m: Obj['m'], b: number[], stand = true, d = (b[0] + b[1] + b[3] + b[4]) / 2, v?: F3): void => { const o: Put = grove ? { f, m, box: b, stand: true, d: grove[1], id: grove[0], v } : { f, m, box: b, stand, d, v }; if (into) into.push(o); else A.add(o); };
/** What `f` would stand here, not stood but given back: for what moves. */
export function gathered(f: () => void): Put[] { const o: Put[] = []; into = o; f(); into = null; return o; }

// --- trees ---
/** Of what a tree here is. */
export const needles = (x: number, y: number, s: number): number => { const d = death(x, y) + (h2(s, 71) - 0.5) * 0.3; return d < 0.36 ? PINE : d < 0.72 ? PINEY : PINED; };
export const barkOf = (x: number, y: number): number => (death(x, y) > 0.62 ? BARKD : BARK);
/** (the plates of an old pine's bark: long, broken, each lit at its left edge) */
const plates = (an: number, z: number, s: number): number => { const c = Math.floor(an * 1.9 + 20), k = z * 2.6 + h2(c, s) * 3, e = fr(k), f = fr(an * 1.9 + 20); return f < 0.16 ? -1.3 : e < 0.12 ? -1.0 : (h2(c, Math.floor(k), s) - 0.5) * 0.9 + (f > 0.8 ? 0.4 : 0); };
/** A PINE: skirts of boughs hung one over another, each cut in points that hang lower at their tips; `bare` how much of it is trunk alone.
 *  `dim`: how much darker it is, deep in the wood. */
export function pine(X: number, Y: number, h: number, bare: number, s: number, stand: boolean, dim = 0, m = needles(X, Y, s), d = X + Y): void {
  const c = h * (1 - bare), z0 = h * bare, n = mx(3, Math.round(c / 0.46)), R = mn(1.02, (0.26 + c * 0.2)) * (0.88 + 0.24 * h2(s, 1)), a0 = h2(s, 2) * 6, lean = (h2(s, 3) - 0.5) * 0.12, tr = 0.05 + h * 0.021, bm = m === PINED ? BARKD : BARK;
  const T = Array.from({ length: n }, (_, i) => { const lo = z0 + (c * 0.9 * i) / n; return { lo, hi: mn(h, lo + (c / n) * 2.1), r: R * (1 - Math.pow(i / n, 1.25) * 0.86) * (0.86 + 0.28 * h2(i, s, 4)), k: 6 + Math.floor(h2(i, s, 5) * 3) - (i > n * 0.6 ? 2 : 0), o: h2(i, s, 6) * 6, lop: (h2(i, s, 7) - 0.5) * 0.4 }; });
  const f: F3 = (x, y, z) => {
    const a = x - X - lean * z, b = y - Y, q = hy(a, b);
    let e = mx(q - tr * (1.25 - (0.8 * z) / h) - mx(0, 0.22 - z) * 0.5, z - h * 0.64);
    if (z > z0 - 0.4 && q < R + 0.35) {
      const an = Math.atan2(b, a) + a0;
      for (const t of T) {
        if (z < t.lo - 0.35 || z > t.hi + 0.1) continue;
        const u = (z - t.lo) / (t.hi - t.lo), saw = ab(fr((an / 6.2832) * t.k + t.o) - 0.5) * 2, r = t.r * (1 + t.lop * Math.sin(an + t.o)) * (1.02 - mx(0, u)) * (0.68 + 0.36 * saw);
        e = mn(e, mx((q - r) * 0.62, (t.lo - 0.26 * (q / (t.r + 0.05)) * saw - z) * 0.8, z - t.hi));
      }
    }
    return e * 0.86;
  };
  put(f, (x, y, z) => (z < z0 - 0.3 || (z < h * 0.6 && hy(x - X - lean * z, y - Y) < tr * 1.25 - (tr * 0.8 * z) / h + 0.03) ? bm : m), [X - R - 0.14, Y - R - 0.14, 0, X + R + 0.14, Y + R + 0.14, h], stand, d, (x, y, z) => {
    const a = x - X - lean * z, b = y - Y, an = Math.atan2(b, a);
    if (z < z0 - 0.3 || (z < h * 0.6 && hy(a, b) < tr * 1.25)) return plates(an, z, s) + 0.2 - dim * 0.6;
    // (boughs, broad: a lit one, a dark gap; darker toward the trunk)
    const k = fr((an + a0) * 2.1 + z * 0.9 + h2(s, 9)), q = hy(a, b) / R;
    return (k < 0.2 ? -0.75 : k > 0.72 ? 0.5 : 0) + q * 1.0 - 0.1 - dim + (h2(s, 8) - 0.5) * 0.7;
  });
}
/** A dead tree of the Stag's wood: a bare trunk that leans toward (tx, ty), its crown pulled in like a hand, roots that go that way. `hole`: an eye's hollow in it. */
export function clawed(X: number, Y: number, h: number, tx: number, ty: number, s: number, stand: boolean, hole = 0, d = X + Y): void {
  const l = hy(tx - X, ty - Y) || 1, ux = (tx - X) / l, uy = (ty - Y) / l, r = 0.17 + h * 0.036 + (hole ? 0.14 : 0), bow = 0.5 + 0.35 * h2(s, 1), P: number[][] = [];
  const at = (t: number): number[] => [X + ux * bow * t * t * h * 0.32, Y + uy * bow * t * t * h * 0.32, t * h * 0.78];
  for (let i = 0; i < 5; i++) P.push([...at(i / 5), ...at((i + 1) / 5), r * (1 - i * 0.15), r * (1 - (i + 1) * 0.15)]);
  for (let i = 0; i < 4; i++) {
    // (boughs that go out, then up and over toward the clearing)
    const b = at(0.5 + 0.5 * h2(i, s, 2)), side = (i & 1 ? 1 : -1) * (0.35 + 0.65 * h2(i, s, 3)), o = 0.4 + 0.5 * h2(i, s, 4), m = [b[0] - uy * side * o + ux * 0.1, b[1] + ux * side * o + uy * 0.1, b[2] + 0.3 + 0.3 * h2(i, s, 5)], e = [m[0] + ux * (0.45 + 0.4 * h2(i, s, 6)) - uy * side * 0.12, m[1] + uy * (0.45 + 0.4 * h2(i, s, 6)) + ux * side * 0.12, m[2] + 0.28 - 0.35 * h2(i, s, 7)];
    P.push([...b, ...m, r * 0.5, r * 0.36], [...m, ...e, r * 0.36, 0.035], [...m, m[0] - uy * side * 0.4, m[1] + ux * side * 0.4, m[2] + 0.45, r * 0.28, 0.03]);
  }
  for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.75 + (h2(i, s, 8) - 0.5) * 0.4, vx = ux * Math.cos(a) - uy * Math.sin(a), vy = uy * Math.cos(a) + ux * Math.sin(a), q = 0.5 + 0.5 * h2(i, s, 9); P.push([X, Y, 0.22, X + vx * q * 0.6, Y + vy * q * 0.6, 0.06, r * 0.6, r * 0.4], [X + vx * q * 0.6, Y + vy * q * 0.6, 0.06, X + vx * q * 1.2, Y + vy * q * 1.2, -0.02, r * 0.4, 0.03]); }
  const B = [9, 9, 0, -9, -9, 0]; for (const p of P) for (const k of [0, 3]) for (let q = 0; q < 3; q++) { const w = mx(p[6], p[7]) + 0.03; B[q] = k === 0 && p === P[0] ? p[q] - w : mn(B[q], p[k + q] - w); B[3 + q] = k === 0 && p === P[0] ? p[q] + w : mx(B[3 + q], p[k + q] + w); }
  const hz = h * 0.36, hc = at(hz / (h * 0.78)), hollow: F3 = (x, y, z) => { const a = x - hc[0], b = y - hc[1], g = (a - b) * 0.7071, k = (a + b) * 0.7071; return hole ? mx(hy(g / 1.0, (z - hz) / 0.78) - hole, 0.02 - k) : 9; };
  put((x, y, z) => { let e = 9; for (const p of P) e = mn(e, capsule(x, y, z, [p[0], p[1], p[2]], [p[3], p[4], p[5]], p[6], p[7])); return mx(e, -hollow(x, y, z)) * 0.88; }, (x, y, z) => (hollow(x, y, z) < 0.03 ? HEART : BARKD), [B[0], B[1], 0, B[3], B[4], B[5]], stand, d,
    (x, y, z) => (hollow(x, y, z) < 0.03 ? -1.5 : plates(Math.atan2(y - Y, x - X) * 0.8, z * 0.7, s) * 0.8 + 0.25));
}
/** A broad old stump of a trunk, hollow, broken off high: where an eye opens. Where the eye is: [x, y, z]. */
export function hollowTrunk(X: number, Y: number, s: number, stand: boolean): number[] {
  const m = barkOf(X, Y), r = 0.5, h = 2.5 + 0.5 * h2(s, 1), hz = 1.18, F = Math.SQRT1_2;
  put((x, y, z) => {
    const a = x - X, b = y - Y, an = Math.atan2(b, a), q = hy(a, b), g = (a - b) * F, k = (a + b) * F;
    const body = mx(q - r * (1.0 - 0.12 * z / h) - mx(0, 0.5 - z) * 0.5 * (0.45 + 0.55 * ab(Math.sin(an * 2.5 + s))) - 0.035 * Math.sin(an * 7 + z), z - h - 0.55 * ab(fr(an * 0.8 + h2(s, 2)) - 0.5) + 0.25 * k, -(mx(q - r * 0.62, h * 0.72 - z)));
    const rim = mx(ab(hy(g / 1.16, (z - hz) / 0.92) - 0.36) - 0.055, ab(k - r + 0.05) - 0.07);
    let e = mx(mn(body, rim), -mx(hy(g / 1.16, (z - hz) / 0.92) - 0.34, 0.05 - k));
    // (a stub of a bough on each side, broken)
    e = mn(e, capsule(a, b, z, [-r * F * 0.8, r * F * 0.8, h * 0.74], [-0.72, 0.6, h * 0.9], 0.11, 0.06), capsule(a, b, z, [r * F * 0.8, -r * F * 0.8, h * 0.6], [0.62, -0.7, h * 0.83], 0.1, 0.05));
    return e * 0.8;
  }, (x, y, z) => { const a = x - X, b = y - Y, g = (a - b) * F, k = (a + b) * F; return hy(g / 1.16, (z - hz) / 0.92) < 0.345 && k > 0 && k < r - 0.02 ? HEART : hy(a, b) < r * 0.66 && z > h * 0.72 ? HEART : z < 0.5 && noise(x * 3, y * 3, s) > 0.55 && m === BARK ? MOSS : m; },
  [X - 1.0, Y - 1.0, 0, X + 1.0, Y + 1.0, h + 0.3], stand, X + Y, (x, y, z) => { const a = x - X, b = y - Y, g = (a - b) * F, k = (a + b) * F; return hy(g / 1.16, (z - hz) / 0.92) < 0.345 && k > 0 && k < r - 0.02 ? -1.6 : plates(Math.atan2(b, a) * 1.3, z, s); });
  return [X + r * F * 0.86, Y + r * F * 0.86, hz];
}
/** What grows low: `kind` 0 fern, 1 bilberry, 2 a mossy boulder, 3 a stump, 4 toadstools, 5 a fallen bough. */
export function low(kind: number, X: number, Y: number, k: number, s: number, stand: boolean, d = X + Y): void {
  const g = death(X, Y);
  if (kind === 0) {
    const n = 7, m = g > 0.62 ? DEAD : g > 0.36 ? SERE : FERN;
    put((x, y, z) => { const a = x - X, b = y - Y, q = hy(a, b) / k, an = Math.atan2(b, a) + s, w = ab(fr((an / 6.2832) * n) - 0.5) * 2, arch = 0.46 * Math.sin(mn(1, q / 0.62) * 2.5) + 0.05; return mx((z / k - arch * (0.75 + 0.25 * w)) * 0.6, (arch * 0.62 - 0.12 - z / k) * 0.6, q - 0.36 - 0.28 * w, (0.42 - w) * q * 0.4) * k * 0.7; }, m, [X - 0.66 * k, Y - 0.66 * k, 0, X + 0.66 * k, Y + 0.66 * k, 0.56 * k], stand, d,
      (x, y) => { const an = Math.atan2(y - Y, x - X) + s, w = ab(fr((an / 6.2832) * n) - 0.5) * 2; return (w > 0.86 ? 0.9 : 0) + (fr(hy(x - X, y - Y) * 9) < 0.35 ? -0.6 : 0.2); });
  } else if (kind === 1) {
    const m = g > 0.62 ? DEAD : g > 0.36 ? SERE : MOSS, P = Array.from({ length: 5 }, (_, i) => [Math.cos(i * 2.4 + s) * 0.3 * Math.sqrt(i / 4), Math.sin(i * 2.4 + s) * 0.3 * Math.sqrt(i / 4), 0.22 + 0.12 * h2(i, s, 1), 0.26 + 0.2 * h2(i, s, 2)]);
    put((x, y, z) => { let e = 9; for (const q of P) { const a = (x - X) / k - q[0], b = (y - Y) / k - q[1], r = hy(a, b); e = mn(e, (hy(r / q[2], (z / k) / q[3]) - 1) * q[2] + 0.09 * noise(x * 8, y * 8 + z * 7, s)); } return e * k * 0.65; },
      (x, y, z) => (h2(Math.floor((x - y) * 9), Math.floor(z * 11 + (x + y) * 4), s) > 0.9 && g < 0.6 ? BERRY : m), [X - 0.7 * k, Y - 0.7 * k, 0, X + 0.7 * k, Y + 0.7 * k, 0.5 * k], stand, d, (x, y, z) => z * 1.6 - 0.3 + (noise(x * 7, y * 7 + z * 6, 4) - 0.5) * 1.1);
  } else if (kind === 2) {
    const t = h2(s, 1) * 3, c = Math.cos(t), q = Math.sin(t);
    put((x, y, z) => { const a = ((x - X) * c + (y - Y) * q) / k, b = (-(x - X) * q + (y - Y) * c) / k, u = z / k; return mx(ab(a) - 0.46, ab(b) - 0.38, u - 0.52, (ab(a) + ab(b)) * 0.7071 - 0.44, (ab(a) * 0.6 + u) * 0.85 - 0.5, (ab(b) + u * 0.8 + a * 0.2) * 0.78 - 0.46) * k * 0.9; }, (x, y, z) => (z > k * 0.36 && noise(x * 2.4, y * 2.4, s) > 0.36 && g < 0.62 ? MOSS : STONE), [X - 0.62 * k, Y - 0.62 * k, 0, X + 0.62 * k, Y + 0.62 * k, 0.54 * k], stand, d, (x, y) => (noise(x * 2, y * 2, s) - 0.5) * 0.9);
  } else if (kind === 3) {
    put((x, y, z) => { const a = x - X, b = y - Y, an = Math.atan2(b, a), q = hy(a, b); return mx(q - 0.27 * k - mx(0, 0.24 - z) * (0.5 + 0.5 * Math.sin(an * 5 + s)), z - 0.42 * k - 0.1 * (a + b)) * 0.85; }, (x, y, z) => (z > 0.42 * k + 0.1 * (x - X + y - Y) - 0.03 ? WOOD : barkOf(X, Y)), [X - 0.5 * k, Y - 0.5 * k, 0, X + 0.5 * k, Y + 0.5 * k, 0.52 * k], stand, d,
      (x, y, z) => (z > 0.42 * k + 0.1 * (x - X + y - Y) - 0.03 ? (fr(hy(x - X, y - Y) * 11) < 0.3 ? -0.8 : 0.5) : plates(Math.atan2(y - Y, x - X) * 1.4, z, s)));
  } else if (kind === 4) {
    for (let i = 0; i < 5; i++) { const a = X + (h2(i, s, 1) - 0.5) * 0.7, b = Y + (h2(i, s, 2) - 0.5) * 0.7, h = 0.16 + 0.16 * h2(i, s, 3), r = 0.08 + 0.08 * h2(i, s, 4); put((x, y, z) => mn(hy(x - a, y - b) - 0.03 + (z > h ? 9 : 0), mx(hy(hy(x - a, y - b) / r, (z - h) / (r * 0.8)) * r - r, h - 0.01 - z)) * 0.9, (_x, _y, z) => (z > h - 0.02 ? HIDE : PALE), [a - r, b - r, 0, a + r, b + r, h + r], false, a + b, () => 0.6); }
  } else {
    const t = h2(s, 1) * 6.28, l = 0.55 * k, e = [X + Math.cos(t) * l, Y + Math.sin(t) * l, 0.07], b = [X - Math.cos(t) * l, Y - Math.sin(t) * l, 0.05];
    put((x, y, z) => mn(capsule(x, y, z, b, e, 0.07, 0.035), capsule(x, y, z, [X, Y, 0.06], [X + Math.cos(t + 0.9) * l * 0.6, Y + Math.sin(t + 0.9) * l * 0.6, 0.2], 0.035, 0.02)), barkOf(X, Y), [X - l - 0.08, Y - l - 0.08, 0, X + l + 0.08, Y + l + 0.08, 0.25], false, d);
  }
}

// --- the ground ---
/** The river, running by its colours alone: a dot says at which of nine beats it is, and Godot moves the colours on. */
function running(d: number, w: number, s: number, px: number, py: number): void {
  const sun = A.sees(px, py, 0, 0, 0, 1), band = Math.floor(w / 0.12 + 40 + 0.9 * Math.sin(s * 0.7) + 0.5 * Math.sin(s * 1.9 + 1)), own = h2(band, 3, 91), slow = noise(s * 0.35, band * 3.1, 92) * 0.8;
  S.m = sun ? RUN : RUND;
  S.glow = Math.floor(fr(own + slow + (s - 0.5 * ab(w)) / 4.2) * 9);
}
let bridgeOf = new Uint8Array(0);
function floorSkin(px: number, py: number, i: number, j: number): void {
  const R = riverAt(px, py), f = far(px, py), open = isFloor(i, j);
  if (R[0] < RIVER) { running(R[0], R[1], R[2], px, py); return; }
  const g = death(px, py), n1 = noise(px * 0.24, py * 0.24, 25), n2 = noise(px * 0.7, py * 0.7, 26);
  if (R[0] < RIVER + 0.32) {
    // (its bank: wet earth and stones the water has rounded, then grass that hangs over)
    const e = R[0] - RIVER, n = noise(px * 2.6, py * 2.6, 23);
    if (e < 0.1 + n * 0.16) { const c = Math.floor(R[2] / 0.34), st = h2(c, R[1] > 0 ? 1 : 2, 24); S.m = st > 0.6 ? STONE : EARTH; S.v = (st > 0.6 ? 0.2 : -1.1) - (fr(R[2] / 0.34) < 0.16 ? 0.9 : 0); return; }
  }
  if (hy(px - YARD[0], py - YARD[1]) < 4.2 + n2 && open && py < YARD[1] + 3) {
    // (the stockade's yard, trodden bare: earth, a few flat stones let into it)
    const row = Math.floor(py / 0.5), u = px / 0.72 + (row & 1) * 0.5, k = Math.floor(u);
    if (h2(k, row, 28) > 0.62) { S.m = STONE; S.v = (h2(k, row, 29) - 0.5) * 0.8 - 0.6 - (fr(u) < 0.09 || fr(py / 0.5) < 0.12 ? 1.1 : 0); } else { S.m = EARTH; S.v = (n2 - 0.5) * 1.1 - 0.5; }
    return;
  }
  // under the trees: needles, and moss in soft patches; where it is all dead, ash and needles
  const wood = f > 0 && !(CLEARING[0] && hy(px - CLEARING[0], py - CLEARING[1]) < 2.3 + n2) ? mn(1, f / 1.6) : 0, rim = smooth(0.34, 0.62, wood + (n2 - 0.5) * 0.6);
  if (rim > 0.5) {
    S.m = g > 0.72 ? DEAD : n1 > 0.56 && g < 0.4 ? MOSS : LITTER;
    S.v = (n2 - 0.5) * 1.4 - 0.3 - mn(1.6, mx(0, f - 2.5) * 0.35) + (h2(Math.floor((px - py) * 7), Math.floor((px + py) * 9), 27) > 0.93 ? 0.7 : 0);
    return;
  }
  // the way: earth, trodden, broad and frayed, gone here and there
  const t = mn(trailAt(px, py), laneAt(px, py)) + (noise(px * 1.1, py * 1.1, 31) - 0.5) * 0.7;
  const camp = duskAt(px, py) > 0.5;
  // (over the camp's meadow it is gone but for a stretch here and there)
  if (t < (camp ? 0.3 : 0.55) && noise(px * 0.33, py * 0.33, 32) > (camp ? 0.5 : 0.24)) {
    const eve = duskAt(px, py) > 0.3; S.m = g > 0.62 ? DEAD : EARTH; S.v = (g > 0.62 ? -1.1 : eve ? -0.3 : -0.55) + (n2 - 0.5) * 0.6 + (S.m !== EARTH ? 0 : (t > 0.42 ? -0.5 : 0) + (h2(Math.floor(px * 5), Math.floor(py * 5), 33) > 0.95 ? 0.8 : 0));
    if (g > 0.6) S.v -= 0.3;
    return;
  }
  // THE GRASS: broad soft shapes, a tone apart; here and there a tuft, three dots wide
  // (one kind of grass goes over into the next in tongues and islands)
  const mix = (n2 - 0.5) * 0.2 + (noise(px * 1.9, py * 1.9, 38) - 0.5) * 0.1;
  S.m = g + mix > 0.72 ? DEAD : g + mix > 0.34 && !camp ? SERE : GRASS;
  const big = n1 + (noise(px * 0.95, py * 0.95, 34) - 0.5) * 0.18;
  S.v = -0.75 + (big > 0.66 ? 0.85 : big > 0.44 ? 0 : -0.85);
  if (camp) {
    // (THE CAMP'S MEADOW: quiet. Broad light, two tones that lie near each other; a little bare earth, in rags; a few flecks of a flower)
    const d = hy(px - HEARTH[0], py - HEARTH[1]) + (noise(px * 0.9, py * 0.9, 41) - 0.5) * 1.1 + (noise(px * 3.1, py * 3.1, 44) - 0.5) * 0.35, rag = noise(px * 1.1 + 7, py * 0.8, 42) + (noise(px * 3.4, py * 3.4, 45) - 0.5) * 0.12;
    // (its light on the grass, in three hard steps, torn)
    if (d < 2.9) { S.m = HEARTHLIGHT; S.v = d < 1.35 ? -0.45 : d < 2.1 ? -1.45 : -2.45; return; }
    if (rag > 0.9) { S.m = EARTH; S.v = -0.3; return; }
    // (lightest in the middle; toward the wood it falls off by a tone, in broad rags)
    S.v = -0.45 + (big > 0.6 ? 0.7 : 0) - (hy(px - HEARTH[0], py - HEARTH[1]) + (n2 - 0.5) * 3 > 6.4 ? 0.9 : 0);
    if (h2(Math.floor((px - py) * 16), Math.floor((px + py) * 16), 43) > 0.9965) { S.m = PALE; S.v = -0.6; return; }
  }
  // (a tuft: four blades that lean from one root, lit on their left, a little shade on their right; more of them where two shapes meet)
  const X = (px - py) * 32, Y = (px + py) * 16, cx = Math.floor(X / 18), cy = Math.floor(Y / 12), q = h2(cx, cy, 35), hall = camp || hy(px - HALL[0], py - HALL[1]) < 9;
  if (q > (hall ? 0.985 : ab(big - 0.55) < 0.13 ? 0.78 : 0.93)) {
    const u = X - cx * 18 - 5 - 7 * h2(cx, cy, 36), v = Y - cy * 12 - 9;
    for (let b = 0; b < 4; b++) { const e = u - (b - 1.5) * 2 - (b - 1.5) * -v * 0.34, tall = 5 + 3 * h2(cx + b, cy, 37); if (v <= 0 && v > -tall && ab(e) < 1.0) { S.v += camp ? 0.7 : b < 2 ? 1.25 : 0.55; return; } }
    if (v > -2 && v < 2 && u > 0 && u < 8 && !camp) S.v -= 1.0;
  }
}
function stoneSkin(): void { /* (no walls here) */ }
/** The way of the light: a high sun; the moon over the glade; over the camp a sun as high as it goes: short shades, none that lies across the fight. */
const SUN: [number, number] = [0.62, -0.46], MOONWAY: [number, number] = [1.0, 0.2], LOW: [number, number] = [0.42, -0.3]; // (pinewood_anew.gd has the same three)
const aim = (x: number, y: number): [number, number] | null => (nightAt(x, y) > 0.5 ? MOONWAY : duskAt(x, y) > 0.5 ? LOW : null);
const SKIN: Skin = { water: RUN, mist: RUND, floor: floorSkin, stone: stoneSkin, worked: [EARTH, EARTH], other: () => {}, ripple: () => 0, sky: () => 4, crisp: true, fine: true, aim };
export const stuffs = (): Stuff[] => RAMPS.map((tones, m) => ({ tones, warm: false, steady: STEADY.includes(m) }));

// --- the roof's coins ---
/** A picture that closes on itself: how bright the light through the needles is, coins and flakes heaped together; where it is above how thick the roof is, the sun falls. */
export const CW = 640, CH = 320;
let COIN: Uint8Array | null = null;
export function coins(x: number, y: number): number {
  if (!COIN) {
    COIN = new Uint8Array(CW * CH);
    for (let n = 0; n < 1250; n++) {
      // (big ones few, small ones round them; wider than high, as they lie on the ground; their edge bitten by needles)
      const cl = n % 6, a = Math.floor(n / 6), cx = h2(a, 1, 51) * CW + (cl ? (h2(n, 2, 51) - 0.5) * 60 : 0), cy = h2(a, 3, 51) * CH + (cl ? (h2(n, 4, 51) - 0.5) * 32 : 0), r = cl ? 3.5 + 5.5 * h2(n, 5, 51) : 9 + 10 * Math.pow(h2(n, 5, 51), 1.6), k = 0.78 + 0.22 * h2(n, 6, 51);
      for (let j = Math.floor(cy - r * 0.6 - 1); j <= cy + r * 0.6 + 1; j++) for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
        const u = (i - cx) / r, v = (j - cy) / (r * 0.52), an = Math.atan2(v, u), d = hy(u, v) * (1 + 0.07 * Math.sin(an * 3 + n) + 0.04 * Math.sin(an * 5 + n * 2)), at = (((j % CH) + CH) % CH) * CW + (((i % CW) + CW) % CW);
        const f = mx(0, 1 - d * d) * k;
        if (f * 255 > COIN[at]) COIN[at] = f * 255;
      }
    }
  }
  return COIN[y * CW + x];
}
export const HOURS = { roofed, nightly, evening };
/** The rows of colours Godot needs besides the day's: under the roof, by night, in the evening. */
export const hours = (): Record<string, RGB[]> => Object.fromEntries(Object.entries(HOURS).map(([k, f]) => { const o: RGB[] = [[0, 0, 0]]; RAMPS.forEach((_, m) => { for (let t = 0; t < 9; t++) o[A.rowOf(m) + t] = f(m, t); }); return [k, o]; }));

/** Another dress for the same map (autumn_wood.ts): its colours, by the same numbers; how its ground is worked; its light. Not told: the pinewood's own. */
export type Dress = { ramps: RGB[][]; steady: number[]; skin: Skin; light: [number, number, number, number, number] };
/** The map laid and asked: what `pinewood_things.ts` needs before it stands anything. */
export function ground(layout: Layout, T: { things: Thing9[]; land: Land9 }, as?: Dress): void {
  if (as) A.setLight(...as.light); else A.setLight(SUN[0], SUN[1], 5.6, -0.6, 5.2);
  A.colours(as ? as.ramps.map((tones, m) => ({ tones, warm: false, steady: as.steady.includes(m) })) : stuffs(), (as?.ramps ?? RAMPS)[FIRE], (c) => c);
  L0 = layout; land = T.land; things = T.things;
  const of = (role: string): { x: number; y: number; rx: number; ry: number } => land.areas.find((a) => a.role === role)!.blob;
  const h = of('boss'), c = of('lair'), g = of('side'), y = of('yard');
  HALL = [h.x, h.y]; CAMP = [c.x, c.y, mx(c.rx, c.ry)]; GLADE = [g.x, g.y, mx(g.rx, g.ry)]; YARD = [y.x, y.y];
  { const f = things.find((t) => t[0] === "the trolls' fire"); HEARTH = f ? [f[1], f[2]] : [c.x, c.y]; }
  riverAt = bent(land.river);
  const tr = land.trails.map(bent), la = land.lanes.map((l) => ({ f: bent(l.pts), w: l.w }));
  trailAt = (x, y0) => mn(...tr.map((f) => f(x, y0)[0]));
  laneAt = (x, y0) => mn(...la.map((l) => l.f(x, y0)[0] + 0.15));
  for (const Q of [CAMP, GLADE]) {
    let open = 99;
    for (let j = 0; j < layout.h; j++) for (let i = 0; i < layout.w; i++) { const e = hy(i + 0.5 - Q[0], j + 0.5 - Q[1]); if (layout.tiles[j * layout.w + i] === 1 && e > Q[2] + 4 && e < open && laneAt(i + 0.5, j + 0.5) > 3) open = e; }
    Q[4] = mn(Q[2] + 15, open + 1); Q[3] = mx(Q[2] + 1, mn(Q[2] + 10, Q[4] - 5));
  }
  const { w, h: hh } = layout, tiles = layout.tiles.slice(), inside = land.holds[0].inside;
  // (a stronghold's own hall has its own look, and is not of this place)
  for (let j = inside.y - 6; j < inside.y + inside.h + 10; j++) for (let i = inside.x - 6; i < inside.x + inside.w + 8; i++) if (i >= 0 && j >= 0 && i < w && j < hh) tiles[j * w + i] = 0;
  const seen = new Uint8Array(w * hh);
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) if (tiles[j * w + i] === 1 && (tiles[j * w + i + 1] !== 1 || tiles[j * w + i - 1] !== 1 || tiles[(j + 1) * w + i] !== 1 || tiles[(j - 1) * w + i] !== 1)) for (let b = -24; b <= 24; b++) for (let a = -24; a <= 24; a++) if (ab(a - b) <= 23 && a + b >= -24 && a + b <= 32) { const x = i + a, q = j + b; if (x > 0 && q > 0 && x < w && q < hh) seen[q * w + x] = 1; }
  for (let k = 0; k < w * hh; k++) if (tiles[k] !== 1) tiles[k] = seen[k] ? 2 : 0;
  A.begin({ ...layout, tiles, cut: layout.cut.map(() => 0), height: null as any, stair: null as any }, as?.skin ?? SKIN, 0, undefined, () => [0, true]);
  FAR = new Float32Array(A.W * A.H).fill(30);
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) if (A.kindAt(i, j)) { let d = isFloor(i, j) ? 0 : 30; for (let r = 1; r < 26 && d > r - 1; r++) for (let k = -r; k <= r; k++) for (const [a, b] of [[k, -r], [k, r], [-r, k], [r, k]]) if (isFloor(i + a, j + b)) d = mn(d, hy(mx(0, ab(a) - 0.5), mx(0, ab(b) - 0.5))); FAR[j * A.W + i] = d; }
  bridgeOf = new Uint8Array(A.W * A.H);
  for (const b of land.bridges) for (const t of b.tiles) bridgeOf[Math.floor(t / w) * A.W + (t % w)] = 1;
}
export const onBridge = (i: number, j: number): boolean => bridgeOf[j * A.W + i] === 1;
export const riverNear = (x: number, y: number): number[] => riverAt(x, y);
export const wayNear = (x: number, y: number): number => mn(trailAt(x, y), laneAt(x, y));
export const theLand = (): Land9 => land;
export const theLayout = (): Layout => L0;
export const theThings = (): Thing9[] => things;
/** What Godot is told of each tile: how thick the roof is, how dead, how much night, how much evening. */
export function regions(): string {
  const a = new Uint8Array(A.W * A.H * 4);
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) { const x = i + 0.5, y = j + 0.5, k = (j * A.W + i) * 4; if (!A.kindAt(i, j)) continue; a[k] = roof(x, y) * 255; a[k + 1] = death(x, y) * 255; a[k + 2] = nightAt(x, y) * 255; a[k + 3] = duskAt(x, y) * 255; }
  let o = '';
  for (let k = 0; k < a.length; k += 8192) o += String.fromCharCode(...a.subarray(k, k + 8192));
  return btoa(o);
}
export { oct };
export type { Laid, Mover };
