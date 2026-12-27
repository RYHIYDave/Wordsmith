// THE SWAN GARDENS ANEW: floor 16 (behind places_anew.gd, off), made with the prison's tool (art/solid/world.ts: a solid world, one light, every dot
// found along the eye's line). The map is the game's own; this file says its light, its ground and its hedges; what stands there: garden_things.ts.
// Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and garden_anew.gd.
//   THE LIGHT: the sun comes up BEHIND the garden, low: everything throws its shadow down the hill toward us, hedges are dark planes with a burning edge.
//   THE HOUR GOES BY THE HEIGHT (`HOURS`, `hourAt`): the place is baked once, in full low gold, as it is on the lake; the terraces below it are earlier: blue
//     before dawn with the lamps lit, grey rose, rose. Each hour is one more list of colours; Godot lays them over each other by how far up the hill a dot is.
//   THE TERRACES: the walk is flat, as it was. A terrace's wall fills its row of tiles, and what is seen over it is the next lawn; a stair is a picture that
//     climbs and is walked over (as the old look had both).
//   HER VINES: few and strange below, all over the balustrades at the top (`WILD`: how much, terrace by terrace).
//   BEYOND THE EDGE: the hill falls away, and the city lies below in the mist (garden_deep.ts).
//   THE SIZES are the old look's, against the hero (docs/audit/2026-12-23/scale/THE_SCALE.md).
import * as A from './solid/world';
import { isFloor } from './solid/world';
import type { Layout, Obj, RGB, Skin, Stuff } from './solid/world';
import { h2, noise } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover } from './king_tomb';

const { S } = A;
export type Put = Parameters<typeof A.add>[0];
export const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
export const fr = (v: number): number => v - Math.floor(v);
export const smooth = (a: number, b: number, v: number): number => { const t = mn(1, mx(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export const LAWN = 0, GRAVEL = 1, MARBLE = 2, YEW = 3, LEAF = 4, NETTLE = 5, VINE = 6, WATER = 7, ROSE = 8, EARTH = 9, WOOD = 10, IRON = 11, GILT = 12, WHITE = 13, CLOTH = 14, LEAD = 15, FIRE = 16, FAR = 17, GLINT = 18;
/** Nine tones a stuff, as they are on the lake: blue and violet in the shade, gold where the sun is. */
const RAMPS: RGB[][] = [
  /* lawn    */ [[20, 32, 52], [27, 45, 65], [37, 60, 76], [51, 77, 84], [68, 95, 86], [90, 111, 92], [116, 131, 97], [152, 157, 102], [206, 197, 130]],
  /* gravel  */ [[38, 36, 68], [52, 50, 86], [70, 67, 104], [93, 87, 118], [118, 107, 124], [143, 127, 128], [170, 150, 132], [204, 180, 144], [240, 216, 172]],
  /* marble  */ [[48, 48, 86], [66, 66, 108], [90, 90, 130], [118, 114, 146], [150, 141, 158], [182, 169, 168], [214, 199, 182], [238, 224, 198], [255, 247, 226]],
  /* yew     */ [[18, 26, 46], [23, 37, 58], [30, 50, 68], [38, 62, 72], [50, 78, 70], [74, 99, 68], [112, 126, 68], [172, 162, 80], [244, 208, 122]],
  /* leaf    */ [[22, 32, 52], [29, 46, 64], [39, 62, 72], [54, 82, 72], [76, 106, 68], [104, 130, 68], [140, 154, 74], [184, 184, 90], [230, 216, 134]],
  /* nettle  */ [[28, 32, 54], [36, 48, 66], [48, 68, 72], [62, 90, 70], [86, 116, 70], [116, 142, 76], [152, 168, 90], [192, 196, 114], [230, 226, 164]],
  /* vine    */ [[26, 18, 42], [38, 26, 52], [54, 36, 60], [70, 50, 62], [86, 70, 60], [104, 92, 62], [132, 118, 70], [172, 152, 88], [222, 198, 128]],
  /* water   */ [[18, 28, 56], [25, 40, 70], [34, 54, 86], [46, 70, 100], [64, 88, 114], [92, 110, 126], [136, 138, 134], [204, 180, 142], [255, 230, 166]],
  /* rose    */ [[52, 22, 50], [76, 30, 60], [106, 42, 66], [136, 56, 70], [166, 76, 76], [194, 102, 88], [220, 138, 108], [240, 180, 140], [252, 220, 186]],
  /* earth   */ [[32, 26, 52], [44, 36, 66], [60, 48, 76], [80, 64, 82], [102, 80, 84], [126, 100, 88], [154, 124, 96], [184, 152, 112], [218, 190, 144]],
  /* wood    */ [[30, 24, 50], [44, 34, 62], [62, 46, 70], [84, 62, 74], [110, 82, 78], [142, 108, 86], [176, 140, 104], [210, 178, 136], [240, 216, 180]],
  /* iron    */ [[20, 24, 48], [30, 36, 62], [42, 50, 76], [58, 66, 90], [78, 86, 104], [106, 110, 120], [144, 142, 140], [192, 182, 164], [240, 226, 196]],
  /* gilt    */ [[46, 32, 50], [68, 48, 58], [96, 70, 62], [128, 94, 62], [160, 122, 66], [192, 152, 76], [220, 184, 96], [242, 214, 134], [255, 242, 190]],
  /* white   */ [[84, 88, 130], [108, 112, 152], [136, 138, 174], [164, 164, 190], [192, 188, 204], [218, 212, 216], [238, 230, 222], [250, 244, 232], [255, 253, 246]],
  /* cloth   */ [[40, 18, 48], [58, 24, 58], [80, 32, 66], [104, 40, 70], [130, 52, 72], [156, 70, 78], [184, 98, 92], [214, 138, 116], [242, 188, 154]],
  /* lead    */ [[34, 40, 70], [46, 54, 86], [62, 72, 104], [82, 92, 120], [106, 114, 136], [134, 136, 146], [166, 160, 154], [204, 190, 166], [242, 224, 188]],
  /* fire    */ [[96, 44, 44], [142, 66, 44], [190, 96, 44], [226, 132, 52], [248, 168, 72], [255, 200, 104], [255, 224, 146], [255, 240, 192], [255, 252, 232]],
  /* the city: its first tones the mist, its last the roofs the sun is on */ [[176, 156, 158], [162, 144, 154], [146, 132, 152], [130, 119, 148], [114, 106, 142], [98, 93, 134], [82, 80, 124], [204, 172, 146], [236, 202, 154]],
  /* the sun on water, by its beat */ [[34, 54, 86], [30, 48, 80], [34, 54, 86], [40, 62, 92], [64, 86, 110], [150, 140, 128], [255, 230, 166], [196, 168, 134], [60, 82, 106]],
];
/** Lamps burn on the lower terraces: these have the rows for it. */
const WARM = [LAWN, GRAVEL, MARBLE, YEW];
const mixed = (a: number[], b: number[], k: number): RGB => [0, 1, 2].map((q) => Math.round(mx(0, mn(255, a[q] + (b[q] - a[q]) * k)))) as RGB;
const light = (c: number[]): number => (0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2]) / 255;
/** AN HOUR out of the lake's gold: every tone by how light it is laid on the hour's own ladder, a part of its own colour kept. */
const ladder = (c: RGB, L: number[][], keep: number, low: number, gain: number, bend: number): RGB => {
  const u = mn(L.length - 1.01, (low + gain * Math.pow(light(c), bend)) * (L.length - 1)), i = Math.floor(u), n = mixed(L[i], L[i + 1], u - i), own = c.map((v) => v * (light(n) / mx(0.04, light(c))));
  return mixed(n, own, keep);
};
const BLUE = [[12, 16, 42], [22, 32, 68], [36, 52, 94], [58, 80, 124], [88, 114, 154], [128, 152, 186], [178, 198, 216]];
const GREY = [[20, 22, 50], [36, 42, 80], [60, 68, 110], [94, 100, 138], [138, 136, 162], [186, 176, 188], [232, 218, 218]];
const DAWN = [[30, 24, 58], [50, 40, 86], [82, 62, 110], [126, 92, 122], [182, 128, 136], [232, 174, 156], [255, 220, 192]];
export const HOURS: ((c: RGB, m: number) => RGB)[] = [
  (c, m) => (m === FIRE ? c : m === FAR ? ladder(c, BLUE, 0.2, 0.06, 0.78, 1.1) : ladder(c, BLUE, 0.38, 0.05, 1.3, 0.86)),
  (c, m) => (m === FIRE ? c : m === FAR ? ladder(c, GREY, 0.2, 0.02, 0.98, 1.05) : ladder(c, GREY, 0.45, 0.04, 1.08, 0.88)),
  (c, m) => (m === FIRE ? c : ladder(c, DAWN, 0.52, 0.02, 1.1, 0.92)),
  (c) => c,
];
/** The place's list of colours at each hour but the last. */
export function hours(): RGB[][] {
  return [0, 1, 2].map((h) => {
    const o: RGB[] = [[0, 0, 0]], T = RAMPS[FIRE];
    RAMPS.forEach((R, m) => { for (let w = 0; w < (WARM.includes(m) ? 3 : 1); w++) for (let t = 0; t < 9; t++) { const k = [0, 0.3, 0.76][w], b = R[4], g = (b[0] + b[1] + b[2]) / 330; o[A.rowOf(m, w) + t] = mixed(HOURS[h](R[t], m), T[t].map((v) => mn(255, v * (0.75 + 0.25 * g))), k); } });
    return o;
  });
}

// --- the map, and what it means ---
export type Thing16 = [string, number, number, number, string];
export type Rect = [number, number, number, number];
export type Garden = { terraces: { r: Rect; role: string }[]; walls: { y: number; x0: number; x1: number; tx: number; more: number[] }[]; roses: Rect[]; nettles: Rect[]; walks: Rect[]; paved: Rect[]; rounds: [number, number, number][]; lake: Rect; pavilion: { x: number; y: number }; fountains: { x: number; y: number }[]; royals: { x: number; y: number }; party: { x: number; y: number }; sides: { r: Rect; role: string }[] };
export let G: Garden;
export let WALLS: { y: number; x0: number; x1: number; tx: number; more: number[] }[] = [];
/** How much of her vines each terrace wall wears, from the gate up. */
export const WILD = [0.05, 0.2, 0.55, 0.95];
/** The hour at each terrace, from the gate up (0 blue, 1 grey rose, 2 rose, 3 gold), and over how many tiles it goes over on the stair. */
export const HOUR = [0, 1, 1.7, 2.35, 3];
export function hourAt(y: number): number {
  let h = HOUR[0];
  WALLS.forEach((w, i) => { h += (HOUR[i + 1] - HOUR[i]) * smooth(-2.4, 2.4, w.y + 0.5 - y); });
  return h;
}
/** How wild it has grown at a place, 0 to 1. */
export const wildAt = (y: number): number => mn(1, 0.08 + 0.92 * Math.pow(hourAt(y) / 3, 1.4));
/** The first terrace's own water, past the hedge by the gate, where the eleven sit; her lawn. */
export const POND: Rect = [5, 100, 15, 107];
export const ARENA = [66.5, 36, 10, 8.5];
export const WILDHEDGE = 9, NICHE = 10;
export const NONE = 0, EDGE = 1, LOW = 2, HEDGE = 3, MAZE = 4, WOODS = 5, LAKE = 6, TERRACE = 7;
export const BENCHES = [30, 31, 35, 36, 41, 42];
let LU = new Uint8Array(0);
export const luAt = (i: number, j: number): number => (i < 0 || j < 0 || i >= A.W || j >= A.H ? 0 : LU[j * A.W + i]);
const inside = (r: Rect, x: number, y: number): boolean => x >= r[0] && y >= r[1] && x < r[2] && y < r[3];
/** The wall row y belongs to at x (its number), or -1. */
export const wallOf = (i: number, j: number): number => WALLS.findIndex((w) => w.y === j && i >= w.x0 && i <= w.x1);

/** How high a thing may stand here and hide no open ground: `half`, how wide it is to each side, tiles. */
export function allowed(x: number, y: number, half: number): number {
  for (let s = 0.2; s < 6.6; s += 0.4) for (let o = -half; o <= half + 0.01; o += mx(0.4, half / 2)) if (isFloor(Math.floor(x - s + o * 0.707), Math.floor(y - s - o * 0.707))) return s / A.K;
  return 9;
}
export const put = (f: F3, m: Obj['m'], b: number[], stand = true, d = (b[0] + b[1] + b[3] + b[4]) / 2, v?: F3): void => { const o: Put = one ? { f, m, box: b, stand, d: one[1], id: one[0], v } : { f, m, box: b, stand, d, v }; if (into) into.push(o); else A.add(o); };
let into: Put[] | null = null, one: [number, number] | null = null, ones = 0;
/** All that `f` stands is one piece, sorted at `d`. */
export function together(d: number, f: () => void): void { const was = one; one ??= [5e6 + ones++, d]; f(); one = was; }
/** What `f` would stand here, not stood but given back: for what moves. */
export function gathered(f: () => void): Put[] { const o: Put[] = [], was = into; into = o; f(); into = was; return o; }

/** What each tile past the open ground is. */
function lie(L: Layout, tiles: number[]): void {
  const { w, h } = L, T = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < w && j < h && L.tiles[j * w + i] === 1;
  const maze = G.terraces.find((t) => t.role === 'maze')!.r;
  LU = new Uint8Array((w + 12) * (h + 12));
  for (let j = 0; j < h + 12; j++) for (let i = 0; i < w + 12; i++) {
    const c = j * (w + 12) + i;
    if (T(i, j)) continue;
    let u = NONE;
    if (inside(G.lake, i, j) || inside(POND, i, j)) u = LAKE;
    else if (inside(maze, i, j)) u = MAZE;
    else if (j < 15 && j >= 12 && i > 12 && i < 80) u = TERRACE;
    else {
      let d = 9, front = 99, back = 99;
      for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) if (T(i + a, j + b)) { const e = mx(ab(a), ab(b)); d = mn(d, e); }
      for (let k = 1; k <= 9; k++) { if (front === 99 && (T(i + k, j + k) || T(i + k - 1, j + k) || T(i + k, j + k - 1))) front = k; if (back === 99 && (T(i - k, j - k) || T(i - k + 1, j - k) || T(i - k, j - k + 1))) back = k; }
      if (d === 1) u = back === 1 ? (front <= 2 ? LOW : EDGE) : HEDGE;
      else if (d <= 6 && back > 3) u = front < 99 ? WOODS : d <= 2 ? WOODS : NONE;
      else if (d <= 3 && front < 9) u = LOW;
      // (round the first water: a green)
      if (i > 2 && i < 16 && j > 97 && j < 109 && u !== EDGE && u !== LOW) u = i === 15 ? NONE + 8 : WOODS;
    }
    // (her lawn's rim over the city: a hedge nobody has clipped, stone benches let into it)
    if (i >= 78 && i <= 80 && j >= 28 && j <= 45) u = i === 80 ? EDGE : i === 78 && BENCHES.includes(j) ? NICHE : WILDHEDGE;
    LU[c] = u;
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!T(i, j)) tiles[j * w + i] = LU[j * (w + 12) + i] ? 2 : 0;
}
/** How high each hedge stands: what hides nobody a man's height and more, what he may be behind to his breast. */
function high(k: number, i: number, j: number): [number, boolean] {
  const u = luAt(i, j);
  if (u === HEDGE) return [k <= 1 ? 0.55 : mn(1.55, mx(0.55, (k - 0.2) / A.K)), false];
  if (u === MAZE) return [k <= 1 ? 0.98 : 1.18, false];
  if (u === LOW) return [0.5, false];
  if (u === WILDHEDGE) return [i === 78 ? 0.5 : 0.82, false];
  if (u === TERRACE) return [j === 14 ? 1.45 : 0, j !== 14];
  return [0, true];
}

// --- the ground ---
const walk = (x: number, y: number): number => { let d = 9; for (const r of G.walks) { const e = mx(r[0] - x, x - r[2], r[1] - y, y - r[3]); if (e < d) d = e; } return d; };
const stairs = (w: { tx: number; more: number[] }): number[] => [w.tx, ...w.more];
/** Whether a place is a flight's landing: what lies on the wall's row in its gap. */
export const flights = (): { tx: number; y: number; n: number }[] => WALLS.flatMap((w, n) => stairs(w).map((tx) => ({ tx, y: w.y, n })));
function still(px: number, py: number, r: Rect): void {
  // THE WATER: a dark mass that gives back what stands over it; on the lake the sun's road lies on it, in a few long flakes
  const X = (px - py) * 32, Y = (px + py) * 16, edge = mn(px - r[0], r[2] - px, py - r[1], r[3] - py);
  S.m = WATER;
  const swell = noise(X * 0.012, Y * 0.05, 31), h = hourAt(py);
  S.lit = (swell > 0.62 ? 3.9 : swell > 0.42 ? 3.0 : 2.1) + 0.9 * smooth(3, 0, edge);
  S.v = -0.9;
  // (what stands over it hangs in it upside down, broken by the breath of the water: here and there a row of it is gone)
  S.mirror = h2(Math.floor(Y / 3), Math.floor(X / 46 + h2(Math.floor(Y / 3), 3, 38) * 4), 39) < 0.2 ? 0 : 0.86;
  if (edge < 0.1) { S.lit = 0.6; S.v = -2; S.mirror = 0; return; }
  // (flakes: a few, wide and flat, thick where the sun's road runs)
  const road = r === G.lake ? mx(0, 1 - ab(X - (G.pavilion.x - G.pavilion.y) * 32 + 250 + (Y - 1200) * 0.5) / 210) : 0, lone = noise(X * 0.006, Y * 0.02, 33);
  const row = Math.floor(Y / 5), u = X / (26 + 22 * h2(row, 1, 34)) + h2(row, 2, 34) * 9 + 0.6 * Math.sin(Y * 0.09), n = Math.floor(u), on = h2(n, row, 35);
  if (h > 1.5 && Y - row * 5 < 2 && on > 1 - 0.5 * road - (lone > 0.68 ? 0.12 : 0.015) && ab(fr(u) - 0.5) < 0.12 + 0.3 * h2(n, row, 36)) { S.m = GLINT; S.glow = Math.floor(fr(h2(n, row, 37) + X * 0.002) * 9); }
}
/** WHAT HAS FALLEN ON THE GRASS, drawn in the ground itself: feathers (a curved white blade, its quill bare at one end) and rose petals. */
type Fallen = { x: number; y: number; t: number; l: number; bend: number; rose: boolean };
let FALLEN = new Map<number, Fallen[]>();
export function fallen(x: number, y: number, s: number, big = 1, rose = false): void {
  const q: Fallen = { x, y, t: h2(s, 1) * 6.28, l: rose ? 0.075 : (0.15 + 0.09 * h2(s, 2)) * big, bend: (h2(s, 3) - 0.5) * 2.6 / big, rose };
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const c = Math.floor(y + b * 0.4) * 512 + Math.floor(x + a * 0.4), L = FALLEN.get(c); if (!L) FALLEN.set(c, [q]); else if (!L.includes(q)) L.push(q); }
}
function lying(px: number, py: number): boolean {
  for (const q of FALLEN.get(Math.floor(py) * 512 + Math.floor(px)) ?? []) {
    const c = Math.cos(q.t), s = Math.sin(q.t), a = px - q.x, b = py - q.y, u = (a * c + b * s) / q.l, w = b * c - a * s - q.bend * q.l * q.l * (u * u - 0.3);
    if (q.rose) { if (hy(u, w / q.l * 1.5) < 1) { S.m = ROSE; S.v = 0.6; return true; } continue; }
    if (u < -1.35 || u > 1) continue;
    const wide = u < -0.75 ? 0.014 : 0.066 * mn(1, q.l / 0.18) * Math.pow(mx(0, 1 - Math.pow(ab(u - 0.05) / 0.95, 2)), 0.6);
    if (w < wide && w > -wide * 0.62) { S.m = WHITE; S.v = w > wide * 0.35 ? -0.1 : ab(w) < 0.016 ? -1.5 : -0.75; return true; }
    // (its own small shade under its near side)
    if (w >= wide && w < wide + 0.03 && u > -0.7) { S.m = LAWN; S.lit = 3.2; S.v = -1; return true; }
  }
  return false;
}
function floorSkin(px: number, py: number, i: number, j: number): void {
  const u = luAt(i, j), open = isFloor(i, j), wild = wildAt(py);
  if (u === LAKE) { still(px, py, inside(POND, i, j) ? POND : G.lake); return; }
  if (FALLEN.size && lying(px, py)) return;
  const n1 = noise(px * 0.2, py * 0.2, 11), n2 = noise(px * 0.8, py * 0.8, 12), n3 = noise(px * 2.6, py * 2.6, 13);
  const X = (px - py) * 32, Y = (px + py) * 16;
  // beds
  for (const r of G.roses) if (inside(r, px, py)) { S.m = EARTH; S.v = -1 + (n3 - 0.5); return; }
  for (const r of G.nettles) if (inside([r[0] - 0.12, r[1] - 0.12, r[2] + 0.12, r[3] + 0.12], px + (n3 - 0.5) * 0.3, py + (n2 - 0.5) * 0.3)) { S.m = EARTH; S.v = -1.6 + (n3 - 0.5); return; }
  // the walks: raked gravel, its rim ragged where the grass comes in, more of it up the hill
  const g = walk(px, py) + (n2 - 0.5) * (0.35 + 0.9 * wild) + (n3 - 0.5) * 0.18, paved = G.rounds.some((q) => hy(px - q[0], py - q[1]) < q[2] + 0.35) || (wallOf(i, j) >= 0);
  const hall = hy((px - ARENA[0]) / ARENA[2], (py - ARENA[1]) / ARENA[3]);
  const isle = noise(px * 0.55 + 7, py * 0.55, 14);
  if (open && paved) {
    // (flags: rows half a tile deep, two lengths, joints that meet in a T)
    const row = Math.floor(py * 2), q = px * 2 + (row & 1) * 0.5 + (row % 3) * 0.25, long = h2(Math.floor(q / 2), row, 15) < 0.4 ? 2 : 1, k = Math.floor(q / long), e = fr(q / long) * long, f = fr(py * 2), r = h2(k, row, 16);
    S.m = GRAVEL; S.v = 0.15 + (r > 0.9 ? 0.5 : r < 0.12 ? -0.55 : (r - 0.5) * 0.2);
    if (e < 0.09 || f < 0.1) { S.v -= 0.85; if (h2(k, row, 17) < 0.12 + 0.4 * wild) { S.m = LAWN; S.v = -0.7; } }
    return;
  }
  if (open && g < 0 && !(hall < 1.12 && isle > 0.34 + 0.25 * hall)) {
    S.m = GRAVEL; S.v = -0.45 + (n1 - 0.5) * 0.7 + (g > -0.16 ? -0.55 : 0);
    // (a pebble here and there, two dots wide, and an old rake's sweep in the middle of the walk)
    const c = h2(Math.floor(X / 3), Math.floor(Y / 2), 18);
    if (c > 0.975) S.v += 0.8; else if (c < 0.02) S.v -= 0.7;
    return;
  }
  if (!open && u === WOODS) { S.m = EARTH; S.v = -1 + (n2 - 0.5); if (n1 > 0.42 || i < 16) { S.m = LAWN; S.v = -0.8 + (n2 - 0.5) * 1.2; } return; }
  // THE LAWNS: two broad tones, soft edged; higher up grown out, with tufts that lean
  S.m = LAWN;
  const big = n1 + (n2 - 0.5) * 0.22;
  S.v = -0.55 + (big > 0.6 ? 0.5 : big > 0.4 ? 0 : -0.5);
  // (her lawn: short and pale where she walks, long, dark and wild toward its rim, with seed heads and nettles in it)
  const rim = hall < 1.9 && open && py < 45 ? smooth(0.86, 1.02, hall + (n2 - 0.5) * 0.3 + (n1 - 0.5) * 0.3) * smooth(1.9, 1.5, hall) : 0;
  if (hall < 1.25) S.v = -0.38 + (big > 0.58 ? 0.42 : big > 0.42 ? 0 : -0.42);
  if (rim > 0.5) {
    S.v = -1.2;
    // (great tufts, each of eight blades that part from one root, their tips over; dark at the root, pale at the tip; one in nine is nettle, one in twelve in seed)
    for (let row = 1; row >= 0; row--) {
      const gy = Math.floor(Y / 13) + row, gx = Math.floor((X + (gy & 1) * 14) / 28), q = h2(gx, gy, 62);
      // (they stand in drifts, with short dark grass between)
      const cx = gx * 28 - (gy & 1) * 14 + 14, cy = gy * 13, drift = noise((cx / 32 + cy / 16) * 0.3, (cy / 16 - cx / 32) * 0.3, 67);
      if (q < (drift > 0.6 ? 0.25 : drift > 0.47 ? 0.72 : 0.95)) continue;
      const u = X + (gy & 1) * 14 - gx * 28 - 9 - 10 * h2(gx, gy, 63), v = gy * 13 + 8 * h2(gx, gy, 64) - Y, tall = 9 + 13 * Math.pow(h2(gx, gy, 65), 1.4) + (drift > 0.6 ? 2 : -2);
      if (v < 0 || v > tall) continue;
      for (let k = 0; k < 8; k++) {
        const t = (k - 3.5) / 3.5, high = tall * (1 - 0.45 * t * t) * (0.75 + 0.25 * h2(gx * 8 + k, gy, 66)), e = u - t * 2.5 - t * 9 * Math.pow(v / tall, 1.7);
        if (v < high && ab(e) < (v < high * 0.6 ? 1.25 : 0.8)) {
          if (q > 0.965 && v > high - 3) { S.m = WHITE; S.v = -1.2; } else { if (q > 0.86 && q < 0.93) S.m = NETTLE; S.v = v < 3 ? -1.7 : v > high * 0.62 ? (q > 0.86 ? -0.1 : 0.4) : (k & 1) ? -0.4 : -0.85; }
          return;
        }
      }
    }
    return;
  }
  if (open && g < 0.14) S.v -= 0.4;
  const cx = Math.floor(X / 20), cy = Math.floor(Y / 13), q = h2(cx, cy, 21), meet = ab(big - 0.6) < 0.05 || ab(big - 0.4) < 0.05;
  if (q > 1 - (hall < 0.95 ? 0.03 : 0.05 + 0.3 * wild * (meet ? 1.6 : 0.6))) {
    const a = X - cx * 20 - 1 - 12 * h2(cx, cy, 22), b = Y - cy * 13 - 7 - 5 * h2(cx, cy, 24);
    for (let k = 0; k < 4; k++) { const e = a - (k - 1.5) * 2 - (k - 1.5) * -b * 0.36, tall = 5 + 3 * h2(cx + k, cy, 23); if (b <= 0 && b > -tall && ab(e) < 1) { S.v += k < 2 ? 1.0 : 0.45; return; } }
    if (b > -2 && b < 2 && a > 0 && a < 8) S.v -= 0.9;
  }
}
/** THE YEW: clipped, nearly solid: a plane with a soft tooth. Its edge toward the sun burns, a dot or two wide; high up the hill it has gone ragged. */
function stoneSkin(px: number, py: number, pz: number, _u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what !== 2) {
    // (dressed marble in courses, for whatever stands of it; and the hill's own wall, going down)
    if (what === 1) { S.m = MARBLE; }
    const c = Math.floor(pz / 0.27), side = nz < 0.6, along = ab(nx) > ab(ny) ? py : px, q = along / 0.72 + (c & 1) * 0.5, k = Math.floor(q);
    if (side) { const r = h2(k, c, 41); S.v += (r > 0.88 ? 0.4 : r < 0.14 ? -0.45 : 0) - (fr(q) < 0.045 || fr(pz / 0.27) < 0.11 ? 0.85 : 0); }
    return;
  }
  const i = Math.floor(px - nx * 0.06), j = Math.floor(py - ny * 0.06), h = A.wallHeight(i, j), u = luAt(i, j);
  if (u === TERRACE) { S.m = MARBLE; const c = Math.floor(pz / 0.27), q = px / 0.72 + (c & 1) * 0.5; if (nz < 0.6) S.v = -0.1 - (fr(q) < 0.045 || fr(pz / 0.27) < 0.11 ? 0.85 : 0) + (h2(Math.floor(q), c, 42) < 0.14 ? -0.45 : 0); return; }
  const X = (px - py) * 32, Y = (px + py) * 16 - pz * A.ZPX, wild = wildAt(py);
  S.m = YEW;
  // (sprigs: short flat strokes, few, a tone apart; a slow light and dark over them)
  const s = h2(Math.floor(X / 5 + Math.floor(Y / 3) * 0.5), Math.floor(Y / 3), 43), slow = noise(X * 0.02, Y * 0.03, 44);
  S.v = (slow - 0.5) * 1.1 + (s > 0.86 ? 0.55 : s < 0.12 ? -0.5 : 0);
  const top = h - pz;
  if (nz < 0.6) {
    S.v += 0.25 - smooth(0.25, 0, pz) * 0.6;
    if (top < 0.085 + 0.03 * n4(X)) S.lit = -1, (S.v += 2.6 + wild);
    // (nettles have come up along its foot)
    if (wild > 0.4 && pz < 0.3 * wild * noise(X * 0.05, 3, 45) + 0.12 * h2(Math.floor(X / 4), 5, 46)) { S.m = NETTLE; S.v = 0.3 + (s > 0.6 ? 0.7 : -0.3); }
  } else S.v = 0.35 + (slow - 0.5) * 0.7 + (s > 0.84 ? 0.4 : s < 0.1 ? -0.4 : 0);
}
const n4 = (X: number): number => h2(Math.floor(X / 3), 7, 47);
/** The top of a hedge: flat, clipped; where nobody has clipped it for long it has put out shoots. */
function head(c: number, x: number, y: number, z: number, p: number, h: number): number {
  if (p > 0.5 || h <= 0) return h <= 0 ? 9 : p;
  const i = c % A.W, j = Math.floor(c / A.W), on = (a: number, b: number): number => (A.wallHeight(i + a, j + b) === h ? 0.3 : 0);
  // (one hedge, not a row of tiles: where the next tile is as high there is no side)
  p = mx(i - x - on(-1, 0), x - i - 1 - on(1, 0), j - y - on(0, -1), y - j - 1 - on(0, 1));
  if (luAt(i, j) === TERRACE) return mx(p, z - h);
  const w = wildAt(j + 0.5), X = (x - y) * 32, shoot = w > 0.3 ? 0.34 * w * mx(0, h2(Math.floor(X / 6), Math.floor((x + y) * 2.4), 48) - 0.55) * (noise(x * 0.5, y * 0.5, 49) > 0.5 ? 1 : 0.25) : 0;
  return mx(p, z - h - shoot) * (shoot > 0 ? 0.6 : 0.95);
}
/** The hill's own wall goes down into the mist, paler step by step. */
const foot = (k: number, x: number, y: number, _z: number, nx: number): number => { const e = k + (noise(x * 0.7, y * 0.7, 51) - 0.5) * 0.12; return e > 0.98 ? -1 : e > 0.76 ? 0 : e > 0.52 ? 2 : e > 0.3 ? (nx > 0.5 ? 4 : 5) : 9; };
/** The sun, low, behind the garden and a little to the right of the way up. */
export const SUN: [number, number] = [0.45, 1.95]; // (garden_anew.gd FALL)
const SKIN: Skin = { water: WATER, mist: FAR, floor: floorSkin, stone: stoneSkin, worked: [YEW, MARBLE], other: () => {}, ripple: () => 0, sky: () => 4, head, foot, within: (_x, y, z) => y - z * 0.4 < 100.9, clean: true, crisp: true, fine: true, fineRim: true, deepMirror: true };
export const stuffs = (): Stuff[] => RAMPS.map((tones, m) => ({ tones, warm: WARM.includes(m), steady: m === FIRE }));

/** The map laid and asked: what garden_things.ts needs before it stands anything. */
export function ground(layout: Layout, T: { land: { garden: Garden } }): void {
  A.setLight(SUN[0], SUN[1], 5.4, -2.6, 5.0);
  A.colours(stuffs(), RAMPS[FIRE], (c) => c);
  G = T.land.garden;
  WALLS = [...G.walls].sort((a, b) => b.y - a.y);
  const tiles = layout.tiles.slice();
  FALLEN = new Map(); ones = 0;
  lie(layout, tiles);
  A.begin({ ...layout, tiles, cut: layout.cut.map(() => 0), height: null as any, stair: null as any }, SKIN, 0, undefined, high);
}
export type { Laid, Mover };
