// THE TROLLS' CITY (behind godot/scripts/jungle/troll_city.gd, `--chiefjungle=1`, off): a broad clearing in the jungle, in the middle of a city that trolls built and the forest has eaten;
// the Troll Chieftain has his camp there, at the foot of a stone head of his own kind. Made with the prison's tool (art/solid/world.ts: a solid place, one light, every dot found along
// the eye's line), and round it the jungle as the logging camp paints it (troll_city_jungle.ts, laid behind and round what is built: `dot`).
//   THE LIGHT: high noon. The clearing lies in the sun, shades are short and fall away from the eye, so that faces that look at us are lit; it is dark only between the trunks. The broad
//     warm shafts are Godot's.
//   THE GROUND is quiet under the fight: moss and short grass, light and warm; red-brown earth where he walks; the old city's paving here and there, its stones half sunk.
//   WHAT HIDES NO GROUND lies in the ground's picture, however tall; what he can break or tear out is a piece of its own (`movers`).
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { h2, noise } from './solid/shapes';
import type { Laid, Mover } from './king_tomb';
import { OX, OY, PH, PW, SHRUBS, STREET, open } from './troll_city_jungle';
import * as T from './troll_city_things';
import type { Put } from './troll_city_things';

const { S } = A, { BAMBOO, BARK, BONE, CRIMSON, EARTH, EMBER, FIRE, FLAME, GRASS, HEART, HIDE, LEAF, MOSS, PALM, PAVE, STONE, STRAW, TUSK, ab, fr, hy, mn, mx } = T;
const R9 = (q: string): RGB[] => q.split(' ').map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as RGB);
/** (his seven tones of leaf, as nine) */
const nine = (q: string): RGB[] => { const c = R9(q); return Array.from({ length: 9 }, (_, i) => { const t = (i * 6) / 8, a = Math.floor(t), b = mn(6, a + 1); return [0, 1, 2].map((k) => Math.round(c[a][k] + (c[b][k] - c[a][k]) * (t - a))) as RGB; }); };
const RAMPS: RGB[][] = [];
RAMPS[GRASS] = R9('18262c 26382e 3a5034 566c3a 72883e 8c9e46 a4b252 bcc668 dcdc92');
RAMPS[EARTH] = R9('2c1c28 40262e 583230 744232 90583c a87048 be8a5a d4a676 ecca9e');
RAMPS[PAVE] = R9('2a2c38 3c404a 545a5e 70766e 8a8e7c a2a48a b8b89a cecab0 e6e0ca');
RAMPS[STONE] = R9('1e2036 2c3048 42485c 5c646e 767e7e 90968c a8aa98 c0beaa dcd6c4');
RAMPS[MOSS] = R9('12222a 1a322e 284832 3c6034 547a36 70943a 90ae42 b4c654 dade7e');
RAMPS[TUSK] = R9('36323f 4e4856 6a6268 867e78 a09686 b8ae96 cec4a8 e2dabe f4eed8');
RAMPS[HEART] = R9('0a0c18 0e1220 141a28 1c2430 263038 323e42 44504c 5a6658 768068');
RAMPS[BARK] = R9('1e1828 2e2432 44343a 5e4a42 7a624e 967c5e b09672 cab48e e2d0ae');
RAMPS[LEAF] = R9('0a1828 0e2a34 143e36 1e5634 307230 4c8e32 74aa38 a8c446 e0dc6c');
RAMPS[BAMBOO] = R9('2a2830 403c34 5a5438 78703e 968c48 b0a656 c6be6c dcd48c f0eab4');
RAMPS[PALM] = R9('221e2c 322c34 483e3a 605440 7a6a48 928254 aa9a66 c2b480 dacea2');
RAMPS[BONE] = R9('2a263e 3e3850 585062 746a72 908680 aca292 c8bea6 e0d8be f6f0da');
RAMPS[HIDE] = R9('24182a 362434 4c323a 66443e 825842 9e704c ba8c5e d4ac7c ecd0a8');
RAMPS[FIRE] = R9('602828 8e3e28 be5c2a e28032 f8a446 ffc466 ffde92 fff0c0 fffce8');
RAMPS[STRAW] = nine('341a40 5a2e4a 94584a c0864a e3b254 f9d67c fff2bc');
RAMPS[FLAME] = nine('34143c 5e1e40 9a3438 cc502e e47a38 f49c46 fcc264');
RAMPS[CRIMSON] = nine('2e123e 501840 7c2038 a72c36 cd4c40 e17b40 f2a04e');
RAMPS[EMBER] = R9('3c302c 544232 6c5a3a 847444 a08a4c bca058 d4b466 e8c87e fae0a0');
/** How many rows of colours the jungle has for itself, after these. */
export const JUNGLE_ROWS = 9, OWN_ROWS = RAMPS.length;
export const ownColours = (): RGB[] => RAMPS.flat();

/** The hall's name as the corner of the screen has it. */
export const NAME = 'The Trolls\u2019 Seat';
/** The middle of the clearing, where his fire burns (tiles of its map); how wide the map is. */
export const MID = 46, WIDE = 88;
/** A place told in the picture's dots from the middle, as tiles. */
export const at = (sx: number, sy: number): [number, number] => [MID + (sx / 32 + sy / 16) / 2, MID + (sy / 16 - sx / 32) / 2];
const FIRST = { x: MID + 0.4, y: MID + 17.5 };

// ---------------------------------------------------------------------------------------------------------------------------------------- what stands where
type Hard = [number, number, number];
type Stood = { still: Put[]; hard: Hard[]; camps: { n: string; at: number[]; up: Put[]; down: Put[] }[]; pulls: { at: number[]; up: Put[] }[]; fire: number[] };
let stood: Stood | null = null;
/** Where he lies when nobody is there, at the foot of the great head. */
export const LIES = at(104, -146);
function standing(): Stood {
  if (stood) return stood;
  const still: Put[] = [], hard: Hard[] = [], camps: Stood['camps'] = [], pulls: Stood['pulls'] = [];
  const P = (sx: number, sy: number, f: (x: number, y: number) => void): void => { const [x, y] = at(sx, sy); f(x, y); };
  const hold = (x: number, y: number, r: number): void => { hard.push([x, y, r]); };
  // THE GREAT HEAD, and the two that have sunk
  P(-34, -262, (x, y) => { const h = T.head(x, y, -0.16, 1, 0.1, 0.03, -0.02, 11, 1); still.push(...h.puts); hold(x, y, 2.0); });
  P(-398, -84, (x, y) => { const h = T.head(x, y, 0.5, 0.42, 1.2, -0.34, 0.1, 23, 0.9, { broken: -1, crack: -1, horns: false, lids: -0.2 }); still.push(...h.puts); hold(x, y, 0.85); });
  P(432, 56, (x, y) => { const h = T.head(x, y, -0.62, 0.4, 1.65, 0.42, -0.16, 31, 0.9, { broken: 1, crack: 1, horns: false, ears: 0, lids: -0.24 }); still.push(...h.puts); hold(x, y, 0.8); });
  // what else is left of the city: a gateway behind on the left, a wall on the right, columns, drums, blocks
  P(-318, -218, (x, y) => still.push(T.gateway(x, y, -Math.PI / 4 + 0.2, 41, [1.6, 3.0], 2.7)));
  P(392, -196, (x, y) => still.push(T.gateway(x, y, -Math.PI / 4 - 0.24, 57, [2.4, 1.2], 2.3)));
  for (const [sx, sy, r, h, s] of [[-152, -196, 0.42, 2.5, 3], [92, -232, 0.42, 1.55, 4], [292, -176, 0.44, 3.1, 5], [-262, -146, 0.44, 1.2, 6], [-446, 34, 0.42, 1.9, 7], [452, -58, 0.42, 2.3, 8], [-300, 172, 0.4, 0.46, 9], [286, 178, 0.4, 0.4, 10], [-118, 262, 0.42, 0.66, 12], [-196, 214, 0.4, 0.5, 13]] as const) P(sx, sy, (x, y) => { still.push(T.column(x, y, r, h, s, false)); hold(x, y, r * 0.9); });
  for (const [sx, sy, t, n, s] of [[-392, 116, 0.5, 3, 21], [356, 128, 2.4, 2, 22], [36, -214, 0.9, 1, 23]] as const) P(sx, sy, (x, y) => { still.push(T.drums(x, y, t, 0.38, n, s, false)); for (let i = 0; i < n; i++) hold(x + Math.cos(t) * (i - (n - 1) / 2) * 0.74, y + Math.sin(t) * (i - (n - 1) / 2) * 0.74, 0.36); });
  for (const [sx, sy, k, s] of [[-108, -204, 1, 31], [30, -196, 0.7, 32], [-420, -20, 1, 33], [470, 96, 1, 34], [-330, -120, 0.8, 35], [350, -140, 0.9, 36], [120, 236, 0.9, 37], [-520, 210, 1.1, 38]] as const) P(sx, sy, (x, y) => still.push(T.rubble(x, y, k, s)));
  // HIS CAMP: huts, a hide, bones; the fire
  P(-452, -62, (x, y) => { still.push(...T.hut(x, y, -Math.PI / 4 + 0.35 + Math.PI / 4, 51, 1.0)); hold(x, y, 1.3); });
  P(372, -122, (x, y) => { still.push(...T.hut(x, y, -0.3, 52, 1.06)); hold(x, y, 1.4); });
  P(-330, -92, (x, y) => still.push(...T.boneHeap(x, y, 61)));
  P(300, -128, (x, y) => still.push(...T.hideRack(x, y, -Math.PI / 4 + 0.16, 62)));
  for (const [sx, sy, s] of [[-118, 46, 71], [188, -60, 72], [250, 96, 73], [-60, -122, 74]] as const) P(sx, sy, (x, y) => still.push(T.bones(x, y, s)));
  still.push(...T.hearth(MID, MID));
  // what goes down under him
  for (const [i, [sx, sy, t]] of ([[-292, 66, 0.9], [-214, 146, 1.45], [318, 24, 2.2], [214, 156, 0.2], [-300, -40, 0.4], [252, -106, -0.7]] as const).entries()) P(sx, sy, (x, y) => camps.push({ n: 'barricade', at: [x, y], up: T.barricade(x, y, t, 80 + i), down: T.splinters(x, y, t, 80 + i) }));
  // what he tears out
  for (const [i, [sx, sy, h]] of ([[-226, -178, 3.8], [226, -178, 3.9], [-392, 22, 3.5], [398, -44, 3.6]] as const).entries()) P(sx, sy, (x, y) => { pulls.push({ at: [x, y], up: T.youngTree(x, y, h, 90 + i) }); hold(x, y, 0.42); });
  return (stood = { still, hard, camps, pulls, fire: [MID, MID] });
}

/** Its map: what is open, what one can walk on. */
export function cityMap(): { w: number; h: number; tiles: number[]; walk: number[]; start: typeof FIRST; lies: number[] } {
  const w = WIDE, tiles: number[] = [], walk: number[] = [], H = standing();
  const own = new Set(H.camps.map((c) => Math.floor(c.at[1]) * w + Math.floor(c.at[0])));
  own.add(Math.floor(H.fire[1]) * w + Math.floor(H.fire[0]));
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
    const x = i + 0.5, y = j + 0.5, o = open(x - MID, y - MID), X = (x - y) * 32, Y = (x + y - 2 * MID) * 16, free = o > 0.35;
    tiles.push(free ? 1 : ab(X) < OX + 40 && Y > -OY - 40 && Y < PH - OY + 40 ? 2 : 0);
    walk.push(free && !own.has(j * w + i) && !H.hard.some(([a, b, r]) => hy(mx(0, ab(a - x) - 0.5), mx(0, ab(b - y) - 0.5)) < r * 0.72) ? 1 : 0);
  }
  return { w, h: w, tiles, walk, start: FIRST, lies: LIES };
}

// ---------------------------------------------------------------------------------------------------------------------------------------- the ground
/** Where he goes about: from the street to the fire, from there to the head's foot, to and fro along his things. */
const WAYS: number[][][] = [[[0.4, 21], [0.3, 12], [-0.3, 6.5], [0.6, 1.4]], [[-0.6, -0.9], [-2.4, -3.4], [-4.2, -6.0]], [[1.2, -0.6], [3.6, -4.4], [5.4, -6.6]], [[-4.0, 5.6], [-1.6, 3.6], [0.4, 1.6]]];
const off = (x: number, y: number): number => { let d = 9; for (const L of WAYS) for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], ux = L[i][0] - ax, uy = L[i][1] - ay, t = mn(1, mx(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy))); d = mn(d, hy(x - ax - ux * t, y - ay - uy * t)); } return d; };
/** How near a place is to a shrub, or to where he lies: their leaves lie there. */
const underLeaf = (sx: number, sy: number): number => { let b = 0; for (const [x, y] of SHRUBS) b = mx(b, 1 - hy(sx - x, (sy - y - 26) * 1.7) / 150); return mx(b, 1.05 - hy(sx - 104, (sy + 130) * 1.8) / 170); };
function floorSkin(px: number, py: number): void {
  const x = px - MID, y = py - MID, o = open(x, y), r = hy(x, y), sx = (x - y) * 32, sy = (x + y) * 16;
  const n1 = noise(px * 0.24, py * 0.24, 25), n2 = noise(px * 0.7, py * 0.7, 26), n3 = noise(px * 1.9, py * 1.9, 38), rag = (n2 - 0.5) * 0.9 + (n3 - 0.5) * 0.45;
  S.m = GRASS;
  // THE LEAVES THAT HAVE FALLEN: his and the shrubs'
  { const cx = Math.floor(sx / 13), cy = Math.floor(sy / 8), q = h2(cx, cy, 91), near = underLeaf(sx, sy); if (o > 0 && q > 0.993 - 0.2 * near * near - 0.012 * mx(0, near)) { const u = sx - cx * 13 - 3 - 6 * h2(cx, cy, 92), v = sy - cy * 8 - 2 - 3 * h2(cx, cy, 93), way = h2(cx, cy, 94) > 0.5 ? 1 : -1, a = u * 0.8 + v * way * 1.1, b = v * 0.9 - u * way * 0.55; if (hy(a / 3.6, b / 1.7) < 1) { const c = h2(cx, cy, 95); S.m = c > 0.62 ? STRAW : c > 0.24 ? FLAME : CRIMSON; S.v = b < -0.2 ? 0.7 : -0.5; return; } } }
  // (the fire's light on the ground, in three torn steps)
  const hot = r + (noise(px * 0.9, py * 0.9, 41) - 0.5) * 1.0 + (noise(px * 3.1, py * 3.1, 44) - 0.5) * 0.35;
  if (hot < 2.3) { S.m = EMBER; S.v = hot < 1.1 ? -0.3 : hot < 1.7 ? -1.3 : -2.3; return; }
  // THE OLD PAVING: up to the head and down the street it lies closer; else a few stones here and there, sunk, moss round each
  const road = mx(0, 1 - ab(y > 5 ? x - 0.35 * Math.sin(y * 0.45) : (x - y) * 0.7 - 0.5) / 1.7) * (y > 5 || x + y < -7 ? 1 : 0.35), old = noise(px * 0.3 + 9, py * 0.3 + 2, 61) + 0.34 * road + (n2 - 0.5) * 0.16;
  if (old > 0.69 && o > -0.4) {
    const row = Math.floor(py / 0.56), u = px / 0.74 + (row & 1) * 0.5 + 0.2 * h2(row, 3, 62), k = Math.floor(u), a = (fr(u) - 0.5) * 0.74, b = (fr(py / 0.56) - 0.5) * 0.56, have = h2(k, row, 63);
    if (have > 0.4 - (old - 0.69) * 1.6) {
      const rim = mx(ab(a) - 0.32 + 0.05 * h2(k, row, 64), ab(b) - 0.235 + 0.04 * h2(k, row, 65)) + (noise(px * 5, py * 5, 66) - 0.5) * 0.11;
      if (rim < -0.02) { S.m = PAVE; S.v = -0.75 + (h2(k, row, 67) - 0.5) * 0.9 + (noise(px * 2.6, py * 2.6, 68) > 0.7 ? -0.5 : 0) + (ab(a * (h2(k, row, 69) - 0.5) * 3 + b) < 0.012 && h2(k, row, 70) > 0.7 ? -1.2 : 0); return; }
      if (rim < 0.055) { S.m = MOSS; S.v = -0.6 + (b < 0 ? -0.8 : 0.4); return; }
    }
  }
  // the red earth where he walks, broad and frayed, gone here and there
  const way = off(x, y) + rag * 0.9;
  if (way < (y > 7 ? 0.95 : 0.5) && noise(px * 0.33, py * 0.33, 32) > (y > 7 ? 0.2 : 0.36)) { S.m = EARTH; S.v = -0.65 + (n2 - 0.5) * 0.7 + (way > 0.36 && y < 7 ? -0.4 : 0) + (h2(Math.floor(px * 5), Math.floor(py * 5), 33) > 0.95 ? 0.7 : 0); return; }
  // MOSS AND GRASS: broad soft shapes that lie near one another; at the edge deeper, in rags
  const big = n1 + (n3 - 0.5) * 0.2, edge = o + rag;
  if (edge < 0.55) { S.m = MOSS; S.v = -1.2 + (big > 0.55 ? 0.5 : 0) - (edge < 0 ? 0.9 : 0); return; }
  S.v = -0.8 + (big > 0.6 ? 0.75 : 0) - (edge < 1.5 ? 0.6 : 0);
  if (noise(px * 0.5 + 4, py * 0.5, 45) + (n3 - 0.5) * 0.2 > 0.76) { S.m = MOSS; S.v = -0.55; }
  // (a tuft: four blades that lean from one root)
  const X = sx + 4000, Y = sy + 4000, cx = Math.floor(X / 18), cy = Math.floor(Y / 12), q = h2(cx, cy, 35);
  if (q > (edge < 1.8 ? 0.86 : 0.972)) { const u = X - cx * 18 - 5 - 7 * h2(cx, cy, 36), v = Y - cy * 12 - 9; for (let b = 0; b < 4; b++) { const e = u - (b - 1.5) * 2 - (b - 1.5) * -v * 0.34, tall = 5 + 3 * h2(cx + b, cy, 37); if (v <= 0 && v > -tall && ab(e) < 1) { S.v += b < 2 ? 0.95 : -0.5; return; } } }
}
/** The way of the light over the floor for each unit it falls: high noon; to the right, and a little away from the eye. */
export const SUN: [number, number] = [0.16, -0.5];
const SKIN: Skin = { water: PAVE, mist: HEART, floor: floorSkin, stone: () => {}, worked: [EARTH, EARTH], other: () => {}, ripple: () => 0, sky: () => 4, crisp: true, fine: true };

// ---------------------------------------------------------------------------------------------------------------------------------------- the jungle laid round it
/** The jungle's picture in the place's own colours: a dot's number, how near it is (troll_city_jungle.ts), and its own list of colours. */
export type Jungle = { c: Uint8Array; near: Float32Array; rows: RGB[][] };
/** THE JUNGLE'S OWN COLOURS, chosen from all it is painted with: the commonest, and the rest to the nearest. */
export function numbered(rgb: Uint8ClampedArray, near: Float32Array): Jungle {
  const own = ownColours(), n = new Map<number, number>();
  for (let i = 0; i < PW * PH; i++) if (rgb[i * 4 + 3]) { const v = (rgb[i * 4] >> 1 << 16) | (rgb[i * 4 + 1] >> 1 << 8) | (rgb[i * 4 + 2] >> 1); n.set(v, (n.get(v) ?? 0) + 1); }
  const all = [...n].map(([v, k]): [number, number, number, number] => [((v >> 16) & 255) * 2 + 1, ((v >> 8) & 255) * 2 + 1, (v & 255) * 2 + 1, k]).sort((a, b) => b[3] - a[3]), top = all.slice(0, 6000), N = JUNGLE_ROWS * 9;
  const far = (a: ArrayLike<number>, b: ArrayLike<number>): number => 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2;
  // (his leaves' colours are there already: what is near one of those asks for none of its own)
  const want = top.filter((q) => own.slice(STRAW * 9, STRAW * 9 + 27).every((c) => far(c, q) > 500)), C: number[][] = [];
  let gap = 2400;
  while (C.length < N && gap > 3) { for (const q of want) if (C.length < N && C.every((c) => far(c, q) > gap)) C.push([q[0], q[1], q[2]]); gap *= 0.62; }
  while (C.length < N) C.push([8, 14, 28]);
  for (let t = 0; t < 7; t++) {
    const s = C.map(() => [0, 0, 0, 0]);
    for (const q of want) { let b = 0, m = 1e9; for (let i = 0; i < N; i++) { const e = far(C[i], q); if (e < m) (m = e), (b = i); } const w = Math.sqrt(q[3]); s[b][0] += q[0] * w; s[b][1] += q[1] * w; s[b][2] += q[2] * w; s[b][3] += w; }
    s.forEach((v, i) => { if (v[3]) C[i] = [v[0] / v[3], v[1] / v[3], v[2] / v[3]]; });
  }
  C.sort((a, b) => a[0] * 0.3 + a[1] * 0.55 + a[2] * 0.15 - b[0] * 0.3 - b[1] * 0.55 - b[2] * 0.15);
  const P = [...own, ...C], to = new Map<number, number>(), c = new Uint8Array(PW * PH), first = OWN_ROWS * 9, leaves = STRAW * 9;
  for (let i = 0; i < PW * PH; i++) {
    if (!rgb[i * 4 + 3]) continue;
    const v = (rgb[i * 4] >> 1 << 16) | (rgb[i * 4 + 1] >> 1 << 8) | (rgb[i * 4 + 2] >> 1);
    let k = to.get(v);
    if (k === undefined) { let m = 1e9; k = 0; const q = [((v >> 16) & 255) * 2 + 1, ((v >> 8) & 255) * 2 + 1, (v & 255) * 2 + 1]; for (let j = leaves; j < P.length; j++) { if (j >= leaves + 27 && j < first) continue; const e = far(P[j], q); if (e < m) (m = e), (k = j); } to.set(v, k); }
    c[i] = k + 1;
  }
  return { c, near, rows: Array.from({ length: JUNGLE_ROWS }, (_, i) => C.slice(i * 9, i * 9 + 9).map((q) => q.map(Math.round) as RGB)) };
}
let jungle: Jungle | null = null;
const none: A.Dot = { c: 0, stand: false, id: 0, d: 0, tag: 0, z: 0 };
/** A dot of the place: what is built, or the jungle before or behind it. */
export function dot(X: number, Y: number, ground: boolean): A.Dot {
  const sx = X, sy = Y - 2 * MID * 16, i = sx + OX, j = sy + OY, k = i >= 0 && j >= 0 && i < PW && j < PH ? j * PW + i : -1, c = k >= 0 ? jungle!.c[k] : 0;
  // (deep in it there is nothing else)
  if (c && open((sx / 32 + sy / 16) / 2, (sy / 16 - sx / 32) / 2) < -6 && !built(sx, sy)) { none.c = c; none.stand = false; none.id = 0; none.d = 0; none.tag = 0; none.z = 0; return none; }
  const o = A.look(X, Y, ground);
  if (!c) return o;
  const floor = o.id <= A.W * A.H, foot = o.d * 16 - 2 * MID * 16 + OY, key = !o.c ? -1e9 : floor ? (open((sx / 32 + sy / 16) / 2, (sy / 16 - sx / 32) / 2) > 0.1 ? 1.5 * j + 3 : 1.5 * j - 30) : 1.5 * foot + 0.5 * mx(0, foot - j);
  if (jungle!.near[k] > key || (floor && open((sx / 32 + sy / 16) / 2, (sy / 16 - sx / 32) / 2) < -0.6)) { o.c = c; o.stand = false; o.id = 0; o.d = 0; }
  return o;
}
let boxes: number[][] = [];
const built = (sx: number, sy: number): boolean => boxes.some((b) => sx > b[0] && sx < b[2] && sy > b[1] && sy < b[3]);

/** The city laid. */
export function layCity(layout: Layout, J: Jungle): Laid {
  jungle = J;
  A.setLight(SUN[0], SUN[1], 6.2, -0.6, 5.8);
  A.colours([...RAMPS, ...J.rows].map((tones, m): Stuff => ({ tones, steady: m === FIRE || m >= OWN_ROWS })), RAMPS[FIRE], (c) => c);
  A.begin({ ...layout, cut: layout.tiles.map(() => 0), height: null as any, stair: null as any }, SKIN, 0, undefined, () => [0, true]);
  const Q = standing();
  Q.still.forEach((p) => A.add(p));
  boxes = Q.still.map(({ box: b }) => [(b[0] - b[4]) * 32, (b[0] + b[1] - 2 * MID) * 16 - b[5] * A.ZPX, (b[3] - b[1]) * 32, (b[3] + b[4] - 2 * MID) * 16]);
  A.lamp(MID, MID, 0.24, 1.4, 1);
  A.seal();
  const movers: Mover[] = [], M = (kind: string, i: number, p: number[], steps: (Put[] | null)[]): void => { movers.push({ kind, i, x: p[0], y: p[1], steps } as Mover); };
  Q.camps.forEach((c, i) => M('camp', i, c.at, [c.up, c.down]));
  Q.pulls.forEach((c, i) => M('pull', i, c.at, [c.up]));
  return { movers, more: { fire: Q.fire, camps: Q.camps.map((c) => [c.n, ...c.at]), pulls: Q.pulls.map((c) => c.at), camp: [MID, MID, 9, 10, 14], sun: SUN, lies: LIES, street: STREET.end, pick: [GRASS, MOSS, EARTH].map((m) => A.rowOf(m)) } } as unknown as Laid;
}
void [BAMBOO, BARK, BONE, HIDE, LEAF, PALM, STONE, TUSK];
