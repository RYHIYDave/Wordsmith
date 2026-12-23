// THE OASIS TOWN AS A FLOOR: in from the desert by a gate, the first street under its cloths, the pool, the bazaar, the square with the
// lamp. Laid out of the same pieces as its pictures (art/oasis.ts) for the same painter; tools/godot_oasis_town.ts bakes it by blocks.
// Measures: tiles, +x right and down on the screen, +y left and down.
//   - THE EYE'S RULE: a house is as tall as it can be without hiding ground anyone walks on; where it cannot, it is the roof of the
//     terrace below, knee high.
//   - WHAT IS PAINTED IN (blocks): the ground, the houses, palms, strings of lamps, what lies along the walls. WHAT IS NOT, but set by
//     the game: the stalls (they are smashed, and burn), the cloth roofs (they sway, burn and fall). The ground keeps their lamps'
//     light and the cloths' shade.

import { World, egg, hex, rnd, rod, vn } from './oasis_trace';
import type { RGB } from './oasis_trace';
import { balcony, brass, cage, cloth, heap, house, hungCarpet, jar, lantern, lived, melon, palm, plain, planks, pole, rolled, spice, stall, string, ware, well } from './oasis_pieces';
import type { Cloth, Hole, House, Laid } from './oasis_pieces';
import { groundOf } from './oasis';

type Rect = readonly [number, number, number, number];
/** THE STALLS: the middle one of its three tiles, which way it is long, what it sells, its cloth's dye. */
export interface Stall { x: number; y: number; along: 'x' | 'y'; k: number; dye: number }
const S = (x: number, y: number, along: 'x' | 'y', k: number, dye: number): Stall => ({ x, y, along, k, dye });
/** THE CLOTHS' OWN PATTERNS, painted once (tools/godot_oasis_town.ts cloth.png): dye, the other dye, seed, how long; the last six for a wide way. */
export const WEAVES: readonly [number, number, number, number][] = [
  [0, 6, 1, 8.9], [1, 3, 2, 8.9], [2, 4, 6, 8.9], [0, 3, 4, 8.9], [1, 6, 5, 8.9], [2, 3, 7, 8.9], [0, 3, 8, 8.9], [5, 1, 9, 8.9], [0, 1, 10, 9.2], [1, 3, 11, 9.2], [2, 4, 12, 9.2], [0, 3, 13, 9.2], [2, 1, 14, 9], [1, 0, 15, 8.8], [0, 6, 16, 7], [2, 3, 17, 7],
  [0, 3, 18, 14.6], [1, 6, 19, 14.6], [2, 3, 20, 14.6], [4, 1, 21, 14.6], [5, 3, 22, 14.6], [6, 1, 23, 14.6],
];
export interface Roof extends Cloth { weave: number }
/** A cloth roof from its far end (on a house, high) to its near one (on poles), of weave `k`. */
const C = (k: number, a: RGB, b: RGB, w: number, sag = 0.52): Roof => ({ a, b, w, sag, weave: k, dye: WEAVES[k][0], to: WEAVES[k][1], seed: WEAVES[k][2] });
const across = (k: number, x: number, y: number, d: number, w: number, l = 8.9): Roof => C(k, [x, y, 3.75], [x + d, y + l, 2.65], w, 0.55);
const down = (k: number, x: number, y: number, d: number, w: number, l = 8.9): Roof => C(k, [x, y, 3.75], [x + l, y + d, 2.65], w, l < 8 ? 0.4 : 0.55);

/** THE PACKS: where, how it waits (`open` in plain sight; `charge`: down the street at him from far off; `under`: up out of a fire), who. */
export type Pack = [number, number, 'open' | 'charge' | 'under', Record<string, number>, ('leader' | 'blue')?];
type XY = readonly [number, number];
export interface Plan {
  w: number; h: number;
  /** where he can walk: x0, y0, x1, y1, and what it is on the small map (1 sand, 2 street, 3 lane, 4 the pool's side, 5 the bazaar, 6 the square) */
  open: readonly (readonly [number, number, number, number, number])[];
  /** the gate: which way it faces, the middle of its way, its front */
  gate: { f: 'x' | 'y'; at: number; front: number };
  /** the desert before it, and the caravan yard's broken walls */
  desert: (x: number, y: number) => boolean; yard: readonly Rect[]; yardPalms: readonly XY[]; caravan: XY;
  pool: { x: number; y: number }; well: XY; lamp: XY; start: XY; way: readonly XY[];
  stalls: readonly Stall[]; cloths: readonly Roof[];
  strings: readonly [RGB, RGB, number, number][]; posts: readonly (readonly [number, number, number])[]; standards: readonly XY[];
  /** lamps strung from over the heap to these; beams over a lane's mouth */
  mast: readonly RGB[]; beams: readonly [RGB, RGB][];
  carpets: readonly (readonly [number, number, number])[]; spilt: readonly (readonly [number, number, number])[]; heaps: readonly XY[];
  chests: readonly XY[]; bazaar: Rect; packs: readonly Pack[]; pigeons: readonly XY[]; ladder: readonly [number, number, 'x' | 'y'];
  /** for the check: a way four tiles wide goes to each; each shut, the other way still goes */
  roll: readonly [string, number, number][]; round: readonly [string, number, number, number, number, number, number][];
}

const FIRST: Plan = {
  w: 152, h: 112,
  open: [[8, 88, 34, 106, 1], [17, 84, 23, 88, 2], [16, 52, 24, 85, 2], [14, 46, 28, 57, 2], [28, 47, 60, 56, 2], [5, 69, 16, 75, 3], [24, 73, 50, 78, 3], [45, 56, 50, 78, 3], [38, 38, 43, 47, 3], [60, 36, 92, 68, 4], [92, 46, 104, 52, 3], [98, 52, 104, 76, 3], [72, 68, 79, 76, 3], [64, 76, 112, 102, 5], [112, 84, 120, 92, 3], [120, 72, 148, 102, 6]],
  gate: { f: 'y', at: 20, front: 88 }, desert: (x, y) => y >= 88 && x < 40,
  yard: [[7, 88, 8, 95], [7, 98, 8, 107], [8, 106, 17, 107], [21, 106, 35, 107], [34, 88, 35, 97], [34, 100, 35, 106]], yardPalms: [[11.5, 91.5], [31.5, 102.5], [5, 97], [37.5, 93]], caravan: [28, 92.4],
  pool: { x: 76, y: 51 }, well: [84.5, 63.5], lamp: [134, 87], start: [20.5, 96.5],
  way: [[20.5, 96.5], [20, 86], [20, 55], [24, 51.5], [58, 51.5], [64, 59], [76, 62], [88, 58], [92, 49], [101, 49], [101, 74], [99.5, 81], [99.5, 88], [94.6, 88.4], [89, 87.4], [84, 89.6], [87.6, 96.6], [104, 91], [110, 89.6], [113, 88.4], [121, 88], [130, 89.5]],
  stalls: [
    S(17, 79, 'y', 1, 5), S(17, 64, 'y', 0, 0), S(23, 58, 'y', 2, 1), S(33, 48, 'x', 0, 1), S(52, 48, 'x', 4, 2), S(40, 55, 'x', 1, 0), S(66, 37, 'x', 1, 1), S(87, 37, 'x', 2, 0), S(90, 60, 'y', 0, 5),
    S(67, 80, 'x', 0, 0), S(84, 79, 'x', 3, 4), S(94, 79, 'x', 1, 1), S(109, 80, 'x', 2, 2), S(68, 86, 'x', 4, 1), S(73, 86, 'x', 2, 0), S(104, 86, 'x', 0, 5), S(109, 87, 'x', 1, 0),
    S(67, 94, 'x', 3, 2), S(72, 94, 'x', 0, 1), S(78, 95, 'x', 1, 4), S(98, 95, 'x', 2, 0), S(103, 95, 'x', 4, 5), S(109, 96, 'x', 0, 2), S(84, 100, 'x', 2, 1), S(93, 100, 'x', 0, 0), S(65, 99, 'y', 1, 2),
    S(127, 73, 'x', 0, 0), S(140, 73, 'x', 2, 1), S(121, 78, 'y', 4, 2), S(121, 97, 'y', 1, 5)],
  cloths: [
    down(0, 15.8, 80.7, -0.4, 2.8), down(1, 15.8, 71.2, 0.6, 2.4), down(2, 15.8, 65.6, -0.4, 2.9), down(3, 15.8, 60, 0.7, 2.6), across(4, 31, 46.8, 0.6, 2.7), across(5, 37, 46.8, -0.5, 2.9), across(6, 47.6, 46.8, 0.5, 2.7), across(7, 54.5, 46.8, -0.6, 2.8),
    C(8, [66, 75.8, 3.7], [65.4, 85, 2.9], 2.6), C(9, [83, 75.8, 3.8], [83.6, 84.6, 2.9], 2.8), C(10, [91, 75.8, 3.8], [90.4, 84.6, 2.9], 2.6), C(11, [108, 75.8, 3.7], [108.6, 85, 2.9], 2.8), C(12, [70.5, 88.5, 3.1], [70, 97.5, 2.9], 2.7, 0.45), C(13, [106, 89, 3.1], [106.4, 97.8, 2.9], 2.8, 0.45),
    C(14, [97.6, 60, 3.6], [104.6, 60.5, 2.7], 2.6, 0.4), C(15, [97.6, 67, 3.6], [104.6, 66.4, 2.7], 2.5, 0.4)],
  strings: [
    [[80.5, 84.5, 3], [97.5, 84.5, 3], 0.6, 9], [[81.5, 92.5, 3], [96.5, 92.5, 3], 0.6, 8], [[80.5, 84.5, 3], [81.5, 92.5, 3], 0.5, 5], [[97.5, 84.5, 3], [96.5, 92.5, 3], 0.5, 5],
    [[16, 68.6, 3.4], [24.4, 68.2, 2.7], 0.45, 5], [[14, 50, 3.3], [28.5, 57.2, 2.7], 0.6, 8], [[34.3, 46.9, 3.4], [34, 56.4, 2.7], 0.45, 5], [[43.6, 46.9, 3.4], [44, 56.4, 2.7], 0.45, 5], [[51, 46.9, 3.4], [51, 56.4, 2.7], 0.45, 5],
    [[92, 46.2, 3.2], [104.4, 52.4, 2.6], 0.6, 7], [[97.7, 72.6, 3.3], [104.4, 72.8, 2.6], 0.4, 4], [[60.2, 38, 3.2], [71, 36, 3.2], 0.5, 6]],
  posts: [[24.4, 68.2, 2.75], [28.5, 57.2, 2.75], [34, 56.4, 2.75], [44, 56.4, 2.75], [51, 56.4, 2.75], [104.4, 52.4, 2.65], [104.4, 72.8, 2.65], [148.4, 79, 2.9], [126, 102.4, 2.8]],
  standards: [[80.5, 84.5], [97.5, 84.5], [81.5, 92.5], [96.5, 92.5], [88.5, 78.5], [62.5, 66.5], [61.5, 40.5]],
  mast: [[127, 72, 4.1], [141, 72, 4.1], [120, 82, 4], [120, 93, 3.7], [148.4, 79, 2.8], [126, 102.4, 2.7]], beams: [],
  carpets: [[19, 74, 1.45], [21.5, 61, 1.2], [30.5, 52.5, 0.1], [46, 50.5, 0.3], [58, 53, -0.2], [64, 45, 1.3], [72, 63, 0.2], [82, 66, -0.3], [94.5, 49, 0.1], [101, 64, 1.4], [77, 89, 0.5], [92, 90, -0.3], [100, 98, 0.2], [86, 82, 0.1], [115, 87.5, 0.1], [126, 88, 1.5], [136, 76, 0.05], [142, 95, -0.4], [19, 95, 1.4], [10, 72, 0.1], [35, 75.5, 0.05]],
  spilt: [[19, 65.5, 0], [35, 50, 1], [70, 81.5, 0], [105, 88, 3], [74, 96, 1], [128, 75, 0]], heaps: [[124.5, 74.2], [143.6, 73.9]],
  chests: [[5, 71], [40, 38], [49, 76], [89, 44], [63, 60], [103, 54], [108, 100], [66, 97], [146, 99], [90, 77]], bazaar: [64, 76, 112, 102],
  packs: [
    [20.5, 76, 'open', { fire_imp: 9 }], [20.5, 63, 'open', { fire_imp: 8, cursed_guard: 3 }], [8.5, 72, 'open', { snake: 9 }], [20, 51, 'open', { cursed_guard: 9, guard_archer: 4 }, 'leader'], [35, 75.5, 'open', { snake: 14 }], [43, 51.5, 'charge', { camel_raider: 9 }], [40.5, 41.5, 'open', { fire_imp: 8 }],
    [55, 51.5, 'open', { cursed_guard: 9, guard_archer: 5 }], [84, 40, 'open', { vulture: 8 }], [68, 65, 'open', { snake: 10 }], [101, 63, 'charge', { camel_raider: 10 }], [75.5, 74, 'open', { fire_imp: 12 }], [70, 90, 'open', { fire_imp: 15, cursed_guard: 4 }], [88, 88, 'open', { cursed_guard: 13, guard_archer: 6 }, 'leader'],
    [101, 90, 'under', { ember_lizard: 13 }], [86, 96.5, 'under', { ember_lizard: 12 }], [106.5, 91.5, 'open', { fire_imp: 14, vulture: 6 }], [90, 80.5, 'charge', { camel_raider: 11 }], [47.5, 66, 'open', { snake: 12 }], [87, 62, 'open', { fire_imp: 11 }], [77, 98, 'open', { fire_imp: 10, guard_archer: 5 }], [97, 97.5, 'open', { cursed_guard: 9 }],
    [116, 88, 'open', { cursed_guard: 12, guard_archer: 5 }, 'blue']],
  pigeons: [[20, 81], [30, 54], [70, 62], [74, 71], [128, 95]], ladder: [56, 47, 'y'],
  roll: [['the street', 19, 66], ['the side lane', 8, 71], ['the back lane', 36, 73], ['the pool', 70, 60], ['the camel lane', 99, 60], ['the bazaar', 88, 87], ['the square', 128, 88]],
  round: [["the first street's end shut, the back lane goes", 28, 46, 14, 12, 56, 52], ['the back lane shut, the street goes', 26, 72, 18, 7, 56, 52], ["the pool's far side shut, the near goes", 70, 35, 14, 12, 90, 48], ["the pool's near side shut, the far goes", 70, 56, 14, 13, 90, 48], ['the short way to the bazaar shut, the camel lane goes', 71, 68, 9, 8, 88, 87], ['the camel lane shut, the short way goes', 97, 58, 8, 8, 88, 87]],
};

/** THE BAZAAR FIRST: in from the lower right, a short street, the great fight; the pool to breathe at; the square beyond it. */
const MARKET_FIRST: Plan = {
  w: 150, h: 118,
  open: [[126, 84, 144, 104, 1], [122, 91, 126, 97, 2], [98, 89, 122, 98, 2], [54, 80, 98, 108, 5], [60, 64, 66, 80, 3], [84, 64, 90, 80, 3], [54, 55, 108, 64, 2], [102, 64, 108, 89, 3], [46, 90, 54, 96, 3], [40, 72, 46, 96, 3], [18, 42, 54, 72, 4], [31, 34, 38, 42, 3], [18, 4, 46, 34, 6]],
  gate: { f: 'x', at: 94, front: 126 }, desert: (x, y) => x >= 126 && y > 76,
  yard: [[126, 83, 135, 84], [138, 83, 145, 84], [144, 84, 145, 92], [144, 96, 145, 105], [126, 104, 134, 105], [137, 104, 145, 105]], yardPalms: [[129.5, 86.5], [141.5, 101.5], [147.5, 90], [131, 108]], caravan: [131, 101],
  pool: { x: 36, y: 57 }, well: [22.5, 68.5], lamp: [32, 19], start: [136, 94],
  way: [[136, 94], [124, 94], [100, 94], [93, 95], [78, 98], [66, 98.4], [62.6, 90], [62.6, 62], [57, 59.5], [50, 62], [46, 67], [36, 67.6], [27, 67.6], [23, 62], [23, 48], [34.5, 46], [34.5, 36], [33, 25]],
  stalls: [
    S(110, 90, 'x', 1, 5), S(118, 90, 'x', 0, 0), S(104, 97, 'x', 2, 1), S(72, 56, 'x', 0, 1), S(96, 56, 'x', 4, 2), S(80, 63, 'x', 1, 0), S(19, 47, 'y', 1, 1), S(47, 43, 'x', 2, 0), S(51, 70, 'x', 0, 5),
    S(56, 81, 'x', 0, 0), S(70, 81, 'x', 3, 4), S(75, 81, 'x', 1, 1), S(80, 81, 'x', 2, 2), S(95, 82, 'x', 0, 5), S(56, 88, 'x', 2, 0), S(71, 89, 'x', 4, 1), S(77, 89, 'x', 0, 2), S(56, 101, 'x', 1, 0), S(62, 106, 'x', 0, 0), S(68, 105, 'x', 3, 2), S(74, 106, 'x', 1, 4), S(80, 105, 'x', 2, 1), S(86, 106, 'x', 4, 5), S(92, 105, 'x', 0, 1), S(96, 102, 'y', 1, 2), S(87, 98, 'x', 2, 0),
    S(24, 5, 'x', 0, 0), S(39, 5, 'x', 2, 1), S(19, 12, 'y', 4, 2), S(19, 28, 'y', 1, 5)],
  cloths: [
    across(4, 104.5, 88.8, 0.5, 2.7), across(5, 112.6, 88.8, -0.5, 2.9), across(6, 69, 54.8, 0.5, 2.7), across(7, 76.5, 54.8, -0.6, 2.8), across(0, 93, 54.8, 0.4, 2.7), across(1, 99.8, 54.8, -0.4, 2.6),
    C(8, [72.6, 79.8, 3.7], [72, 87.4, 2.9], 2.6), C(9, [78, 79.8, 3.8], [78.6, 87.4, 2.9], 2.8), C(11, [94.4, 79.8, 3.7], [94, 87.6, 2.9], 2.8), C(12, [70.5, 94.5, 3.1], [70, 103, 2.9], 2.7, 0.45), C(13, [83, 94, 3.1], [83.4, 102.6, 2.9], 2.8, 0.45),
    C(14, [59.6, 70, 3.6], [66.6, 70.5, 2.7], 2.6, 0.4), C(15, [83.6, 72, 3.6], [90.6, 71.4, 2.7], 2.5, 0.4), C(3, [101.6, 71, 3.6], [108.6, 71.5, 2.7], 2.6, 0.4), C(2, [101.6, 79.5, 3.6], [108.6, 79, 2.7], 2.6, 0.4), C(10, [39.6, 82, 3.6], [46.6, 82.4, 2.7], 2.6, 0.4)],
  strings: [
    [[66.5, 92.5, 3], [89.5, 92.5, 3], 0.7, 11], [[66.5, 92.5, 3], [66.5, 102.5, 3], 0.5, 5], [[89.5, 92.5, 3], [89.5, 102.5, 3], 0.5, 5], [[57.5, 95.5, 3], [66.5, 92.5, 3], 0.4, 4],
    [[108.5, 88.9, 3.4], [108.4, 98.4, 2.7], 0.45, 5], [[86, 54.9, 3.4], [86.4, 64.4, 2.7], 0.45, 5], [[58.5, 54.9, 3.4], [57.6, 64.4, 2.7], 0.45, 5], [[104.5, 54.9, 3.4], [108.4, 62, 2.7], 0.45, 4], [[39.7, 90.5, 3.3], [46.4, 89.8, 2.6], 0.4, 4], [[18.2, 44, 3.2], [28, 42, 3.2], 0.5, 6], [[30.8, 38, 3.2], [38.5, 38.6, 2.6], 0.4, 4]],
  posts: [[108.4, 98.4, 2.75], [86.4, 64.4, 2.75], [57.6, 64.4, 2.75], [108.4, 62, 2.75], [46.4, 89.8, 2.65], [38.5, 38.6, 2.65], [46.4, 10, 2.9], [26, 34.4, 2.8], [42, 34.4, 2.8]],
  standards: [[66.5, 92.5], [89.5, 92.5], [66.5, 102.5], [89.5, 102.5], [57.5, 95.5], [51.5, 44.5], [20.5, 60.5]],
  mast: [[25, 4, 4.1], [39, 4, 4.1], [18, 13, 4], [18, 25, 3.7], [46.4, 10, 2.8], [26, 34.4, 2.7], [42, 34.4, 2.7]], beams: [],
  carpets: [[112, 93, 0.1], [103, 94, 0.2], [94, 95, 0.4], [76, 94, -0.3], [62, 98, 0.5], [84, 88, 0.1], [92, 101, 0.2], [63, 74, 1.45], [87, 70, 1.5], [70, 59.5, 0.1], [90, 60, -0.2], [105, 76, 1.45], [43, 86, 1.5], [50, 93, 0.1], [48, 60, 1.2], [28, 68, 0.2], [24, 50, 1.3], [34.5, 38, 1.5], [25, 20, 1.4], [38, 28, 0.1], [40, 9, 0.05], [135, 90, 0.4]],
  spilt: [[108, 92, 0], [72, 84, 1], [59, 91, 0], [86, 102, 3], [66, 100, 1], [26, 8, 0]], heaps: [[21.5, 6.2], [43.6, 5.9]],
  chests: [[56, 97], [96, 87], [65, 77], [107, 66], [40, 93], [20, 70], [52, 45], [44, 31], [20, 32], [100, 55]], bazaar: [54, 80, 98, 108],
  packs: [
    [110, 94, 'open', { fire_imp: 10 }], [101.5, 92, 'open', { fire_imp: 8, cursed_guard: 4 }], [90, 95, 'open', { cursed_guard: 9, guard_archer: 5 }], [76, 95.5, 'open', { fire_imp: 14, cursed_guard: 4 }, 'leader'], [84, 91, 'under', { ember_lizard: 12 }], [70, 100, 'under', { ember_lizard: 12 }], [60, 95, 'charge', { camel_raider: 11 }],
    [78, 102, 'open', { cursed_guard: 9, guard_archer: 5 }], [92, 98.6, 'open', { snake: 10 }], [105, 76, 'open', { snake: 13 }], [87, 72, 'open', { fire_imp: 11 }], [63, 72, 'open', { fire_imp: 12 }], [96, 60, 'charge', { camel_raider: 10 }], [68, 60, 'open', { cursed_guard: 10, guard_archer: 5 }, 'leader'], [80, 59.5, 'open', { snake: 12 }],
    [43, 82, 'open', { snake: 12 }], [50, 58, 'open', { fire_imp: 11 }], [30, 68.6, 'open', { vulture: 8 }], [23, 52, 'open', { cursed_guard: 10, guard_archer: 4 }], [47, 47, 'open', { fire_imp: 10 }], [34.5, 38, 'open', { cursed_guard: 11, guard_archer: 4 }, 'blue']],
  pigeons: [[115, 95], [74, 59], [30, 66], [43, 76], [38, 27]], ladder: [65, 55, 'y'],
  roll: [['the first street', 108, 93], ['the bazaar', 76, 97], ['the lane north', 62, 70], ['the side lane', 104, 76], ['the long street', 84, 59], ['the west lane', 42, 84], ['the pool', 48, 64], ['the square', 28, 26]],
  round: [["the first street's end shut, the side lane goes", 98, 88, 3.4, 12, 74, 60], ['the side lane shut, the bazaar goes', 101, 70, 8, 8, 74, 60], ['the lane north shut, another goes', 59, 70, 8, 6, 57, 60], ['the long street shut by the pool, the west lane goes', 53, 54, 5, 11, 36, 68], ['the west lane shut, the street goes', 39, 80, 8, 6, 36, 68], ["the pool's left shut, the right goes", 17, 50, 10, 14, 34, 38], ["the pool's right shut, the left goes", 45, 50, 10, 14, 34, 38]],
};

/** THE COVERED BAZAAR: the pool first; then a bazaar one long street under a dozen cloths in a row; the square at its end. */
const COVERED: Plan = {
  w: 166, h: 122,
  open: [[126, 98, 152, 116, 1], [136, 94, 142, 98, 2], [134, 70, 143, 95, 2], [120, 38, 152, 70, 4], [58, 44, 120, 53, 2], [112, 60, 120, 66, 3], [106, 60, 112, 84, 3], [50, 74, 106, 88, 5], [88, 53, 95, 74, 3], [58, 53, 64, 74, 3], [42, 78, 50, 84, 3], [14, 66, 42, 96, 6]],
  gate: { f: 'y', at: 139, front: 98 }, desert: (x, y) => y >= 98 && x > 118,
  yard: [[125, 98, 126, 106], [125, 109, 126, 117], [126, 116, 135, 117], [139, 116, 153, 117], [152, 98, 153, 107], [152, 110, 153, 116]], yardPalms: [[129.5, 101.5], [149.5, 112.5], [122.5, 105], [156, 103]], caravan: [147, 102.4],
  pool: { x: 136, y: 54 }, well: [149, 63.5], lamp: [28, 81], start: [139.5, 106.5],
  way: [[139.5, 106.5], [139, 95], [138.6, 72], [138, 64], [125, 63], [109, 63], [109, 79], [103, 80.6], [84, 81.6], [66, 80.4], [50, 81], [42, 81], [34, 83.5]],
  stalls: [
    S(135, 90, 'y', 1, 5), S(135, 76, 'y', 0, 0), S(142, 83, 'y', 2, 1), S(126, 39, 'x', 1, 1), S(146, 39, 'x', 2, 0), S(151, 57, 'y', 0, 5), S(108, 45, 'x', 0, 1), S(80, 45, 'x', 4, 2), S(72, 52, 'x', 1, 0),
    S(53, 75, 'x', 0, 0), S(67, 75, 'x', 3, 4), S(72, 75, 'x', 1, 1), S(77, 75, 'x', 2, 2), S(82, 75, 'x', 0, 5), S(98, 75, 'x', 4, 1), S(103, 75, 'x', 2, 0),
    S(54, 87, 'x', 1, 0), S(60, 87, 'x', 0, 2), S(66, 87, 'x', 4, 1), S(72, 87, 'x', 2, 1), S(78, 87, 'x', 0, 1), S(84, 87, 'x', 3, 2), S(90, 87, 'x', 1, 4), S(96, 87, 'x', 0, 0), S(102, 87, 'x', 4, 5),
    S(20, 67, 'x', 0, 0), S(35, 67, 'x', 2, 1), S(15, 74, 'y', 4, 2), S(15, 90, 'y', 1, 5)],
  cloths: [
    down(0, 133.8, 85.6, -0.4, 2.8, 9.6), down(1, 133.8, 78.4, 0.5, 2.5, 9.6), across(6, 66.5, 43.8, 0.5, 2.7), across(7, 75, 43.8, -0.6, 2.8), across(4, 101.5, 43.8, 0.6, 2.7), across(5, 112, 43.8, -0.5, 2.9), C(14, [105.6, 69.4, 3.6], [112.6, 69.8, 2.7], 2.6, 0.4), C(15, [87.6, 60, 3.6], [95.6, 60.4, 2.7], 2.6, 0.4), C(3, [57.6, 62, 3.6], [64.6, 62.4, 2.7], 2.6, 0.4),
    ...Array.from({ length: 12 }, (_, i): Roof => C(16 + (i % 6), [53.4 + i * 4.4, 73.8, 3.95], [53.4 + i * 4.4 + (i % 2 ? 0.3 : -0.3), 88.4, 2.85], 3.05, 0.78))],
  strings: [
    ...[2, 5, 8, 10].map((i): [RGB, RGB, number, number] => [[55.6 + i * 4.4, 73.9, 3.3], [55.6 + i * 4.4, 88.5, 2.6], 0.42, 8]),
    [[134, 82, 3.4], [143.4, 81.6, 2.7], 0.45, 5], [[70.6, 43.9, 3.4], [71, 53.4, 2.7], 0.45, 5], [[85, 43.9, 3.4], [84.6, 53.4, 2.7], 0.45, 5], [[106.8, 43.9, 3.4], [106.6, 53.4, 2.7], 0.45, 5], [[105.7, 64, 3.3], [112.4, 64, 2.6], 0.4, 4], [[120.2, 40, 3.2], [131, 38, 3.2], 0.5, 6], [[41.8, 77.9, 3.3], [50.2, 84.4, 2.6], 0.5, 5]],
  posts: [[143.4, 81.6, 2.75], [71, 53.4, 2.75], [84.6, 53.4, 2.75], [106.6, 53.4, 2.75], [50.2, 84.4, 2.65], [42.4, 72, 2.9], [20, 96.4, 2.8], [36, 96.4, 2.8], [64.4, 88.5, 2.7], [77.6, 88.5, 2.7], [90.8, 88.5, 2.7], [99.6, 88.5, 2.7]],
  standards: [[122.5, 68.5], [121.5, 42.5]],
  mast: [[21, 66, 4.1], [35, 66, 4.1], [14, 75, 4], [14, 88, 3.7], [42.4, 72, 2.8], [20, 96.4, 2.7], [36, 96.4, 2.7]], beams: [[[57.8, 73.7, 3.95], [64.2, 73.7, 3.95]], [[87.8, 73.7, 3.95], [95.2, 73.7, 3.95]]],
  carpets: [[138, 88, 1.45], [139, 74, 1.4], [124, 50, 1.3], [131, 66, 0.2], [147, 67, -0.3], [112, 49, 0.1], [94, 48, -0.2], [70, 48.5, 0.2], [109, 74, 1.45], [116, 63, 0.1], [91, 66, 1.5], [61, 64, 1.5], [100, 81, 0.1], [88, 80, 0.3], [74, 82, -0.1], [58, 80, 0.2], [46, 81, 0.1], [20, 82, 1.5], [34, 90, -0.3], [34, 71, 0.05], [138, 105, 1.4]],
  spilt: [[137, 78, 0], [108, 47.5, 1], [69, 78, 0], [80, 84, 3], [98, 78, 1], [22, 70, 0]], heaps: [[17.5, 68.2], [39.6, 67.9]],
  chests: [[150, 40], [121, 57], [110, 60], [88, 54], [58, 55], [118, 52], [104, 85], [51, 86], [40, 94], [16, 94]], bazaar: [50, 74, 106, 88],
  packs: [
    [138.6, 85, 'open', { fire_imp: 10 }], [138.6, 74.5, 'open', { fire_imp: 8, cursed_guard: 4 }], [126, 65, 'open', { snake: 11 }], [146, 45, 'open', { vulture: 8 }], [124, 47, 'open', { fire_imp: 11 }], [112, 48.5, 'charge', { camel_raider: 9 }], [98, 48.5, 'open', { cursed_guard: 10, guard_archer: 4 }], [76, 48.5, 'open', { snake: 13 }], [61.5, 49, 'open', { fire_imp: 12 }],
    [91.5, 64, 'open', { fire_imp: 11 }], [61, 65, 'open', { cursed_guard: 9 }], [109, 66, 'open', { fire_imp: 10 }], [109, 80, 'open', { cursed_guard: 10, guard_archer: 4 }], [101, 81, 'open', { fire_imp: 14, cursed_guard: 4 }, 'leader'], [92, 81, 'under', { ember_lizard: 13 }], [83, 81.5, 'open', { cursed_guard: 12, guard_archer: 6 }], [74, 81, 'under', { ember_lizard: 13 }],
    [66, 81, 'charge', { camel_raider: 11 }], [56, 81, 'open', { cursed_guard: 9, guard_archer: 6 }, 'leader'], [87, 83, 'open', { vulture: 6 }], [46, 81, 'open', { cursed_guard: 11, guard_archer: 4 }, 'blue']],
  pigeons: [[139, 91], [130, 64.6], [104, 50], [91, 58], [34, 76]], ladder: [90, 44, 'y'],
  roll: [['the street', 138, 82], ['the pool', 126, 63], ['the back lane', 108, 74], ['the long street', 90, 48], ['the lane down', 91, 64], ['the covered bazaar', 78, 80], ['the square', 36, 82]],
  round: [["the pool's near side shut, the far goes", 126, 59.5, 7, 11, 100, 48], ["the pool's far side shut, the near goes", 130, 37, 14, 11, 100, 48], ['the back lane shut, the long street goes', 105, 66, 8, 6, 70, 81], ['the long street shut, the back lane goes', 98, 43, 6, 11, 70, 81], ['the bazaar shut at its middle, the lanes go round', 70, 73, 8, 16, 53, 81]],
};

export const PLANS: readonly Plan[] = [FIRST, MARKET_FIRST, COVERED];
/** Which laying this is: WS_TOWN=<n>, as WS_DUNES is the dunes'. */
export const LAYING = Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.WS_TOWN ?? 0);
export const PLAN = PLANS[LAYING];
export const TOWN = { w: PLAN.w, h: PLAN.h };
const OPEN = PLAN.open;
export const STALLS = PLAN.stalls;
export const CLOTHS = PLAN.cloths;
export const POOL = { ...PLAN.pool, a: 8.6, b: 5.6 };

const open = new Uint8Array(TOWN.w * TOWN.h);
for (const [x0, y0, x1, y1, k] of OPEN) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) open[y * TOWN.w + x] ||= k;
export const areaAt = (x: number, y: number): number => (x < 0 || y < 0 || x >= TOWN.w || y >= TOWN.h ? 0 : open[Math.floor(y) * TOWN.w + Math.floor(x)]);
/** Tiles something stands on. */
export const shut = new Set<number>();
const stand = (x: number, y: number): void => { shut.add(Math.floor(y) * TOWN.w + Math.floor(x)); };
for (let y = 0; y < TOWN.h; y++) for (let x = 0; x < TOWN.w; x++) if (Math.pow(Math.abs((x + 0.5 - POOL.x) / POOL.a), 3.2) + Math.pow(Math.abs((y + 0.5 - POOL.y) / POOL.b), 3.2) < 1) stand(x, y);
export const underStall = (s: Stall): [number, number][] => [-1, 0, 1].map((i) => (s.along === 'x' ? [s.x + i, s.y] : [s.x, s.y + i]));
/** The kinds a stall is painted in, in every laying: what it sells, which way, its dye. */
const EVERY = PLANS.flatMap((p) => p.stalls);
export const LOOKS: readonly Stall[] = EVERY.filter((s, i) => EVERY.findIndex((q) => q.k === s.k && q.along === s.along && q.dye === s.dye) === i);
export const lookOf = (s: Stall): number => LOOKS.findIndex((q) => q.k === s.k && q.along === s.along && q.dye === s.dye);

/** WHAT LIVES THERE, found as the town is built: a cat on a roof (where it sits, the way it runs, how far), washing on a line. */
export const LIFE: { cats: number[][]; wash: number[][] } = { cats: [], wash: [] };
const DESERT = PLAN.desert;
/** The houses: what is not open, cut into rectangles; each as tall as the eye's rule lets it be. */
export function rects(): { r: Rect; h: number }[] {
  const { w, h } = TOWN, used = new Uint8Array(w * h), out: { r: Rect; h: number }[] = [];
  const near = (x: number, y: number, r: number): boolean => { for (let j = Math.max(0, y - r); j <= Math.min(h - 1, y + r); j += 1) for (let i = Math.max(0, x - r); i <= Math.min(w - 1, x + r); i += 1) if (open[j * w + i]) return true; return false; };
  const free = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && !open[y * w + x] && !used[y * w + x] && !DESERT(x, y);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!free(x, y) || !near(x, y, 13)) continue;
    const mw = 5 + Math.floor(rnd(x, y, 91) * 4), mh = 5 + Math.floor(rnd(x, y, 92) * 4);
    let a = 1;
    while (a < mw + 2 && free(x + a, y)) a++;
    // (no sliver left beside it)
    if (a > mw && a < mw + 2) a = mw - 1; else a = Math.min(a, mw);
    let b = 1;
    const row = (q: number): boolean => { for (let i = 0; i < a; i++) if (!free(x + i, y + q)) return false; return true; };
    while (b < mh && row(b)) b++;
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) used[(y + j) * w + x + i] = 1;
    let tall = 0;
    for (const t of [5.2, 4.5, 3.8]) {
      let hides = false;
      for (let q = 0.5; q <= t * 1.2249 && !hides; q += 0.5) for (let j = 0; j < b && !hides; j++) for (let i = 0; i < a; i++) if (areaAt(x + i + 0.5 - q, y + j + 0.5 - q)) { hides = true; break; }
      if (!hides) { tall = t; break; }
    }
    out.push({ r: [x, y, x + a, y + b], h: tall ? tall - 0.5 * rnd(x, y, 93) : 0.5 + 0.35 * rnd(x, y, 94) });
  }
  return out;
}

const holesOf = (r: Rect, h: number, seed: number): Hole[] => {
  const out: Hole[] = [], n = h > 4.1 ? 2 : 1;
  for (const f of ['y', 'x'] as const) {
    const [a0, a1] = f === 'y' ? [r[0], r[2]] : [r[1], r[3]];
    if (a1 - a0 < 2) continue;
    const c = Math.max(1, Math.floor((a1 - a0) / 1.9)), step = (a1 - a0) / c, door = Math.floor(rnd(seed, 1) * c);
    for (let i = 0; i < c; i++) {
      const at = a0 + (i + 0.5) * step, lies = f === 'y' ? areaAt(at, r[3] + 0.5) : areaAt(r[2] + 0.5, at);
      if (lies && i === door) out.push({ f, at, z: 0, w: 1.15, h: 2.05, k: 'door' });
      else if (rnd(seed, i, 5) < 0.75) out.push({ f, at, z: 1.0, w: 0.72, h: 1.15, k: rnd(seed, i, 6) < 0.72 ? 'win' : 'dark' });
      if (n > 1 && rnd(seed, i, 7) < 0.7) out.push({ f, at, z: 2.6, w: 0.72, h: 1.1, k: rnd(seed, i, 8) < 0.7 ? 'win' : 'dark' });
    }
  }
  return out;
};

/** The whole town, for the painter. */
export function town(): World {
  const W = new World();
  const seeds = (x: number, y: number): number => x * 7 + y * 131;
  const BANDS = ['#4a5a9c', '#8c3c44', '#3c6c64', '#4a5a9c'];
  let hung = 0;
  for (const { r, h } of rects()) {
    const [x0, y0, x1, y1] = r, sd = seeds(x0, y0) % 9973, big = x1 - x0 > 4 && y1 - y0 > 4;
    const dome: [number, number, number, string] | undefined = big && rnd(sd, 21) < 0.2 ? [(x0 + x1) / 2, (y0 + y1) / 2, 1.55 + 0.3 * rnd(sd, 22), rnd(sd, 23) < 0.6 ? '#3a6c94' : '#a8483c'] : undefined;
    const D = (rnd(sd, 24) - 0.5) * 0.35;
    house(W, { x0, y0, x1: x1 - (h > 3 && areaAt(x1 + 0.5, (y0 + y1) / 2) ? Math.max(0, D) : 0), y1: y1 - (h > 3 && areaAt((x0 + x1) / 2, y1 + 0.5) ? Math.max(0, -D) : 0), h, tint: Math.floor(rnd(sd, 25) * 5), seed: sd, band: BANDS[Math.floor(rnd(sd, 26) * 4)], holes: h > 3 ? holesOf(r, h, sd) : [], dome: h > 3 || rnd(sd, 27) < 0.35 ? dome : undefined });
    if (!dome && big) lived(W, x0 + 0.3, y0 + 0.3, x1 - 0.3, y1 - 0.3, h, sd % 97, h < 1, sd);
    // (a low roof by the streets: washing across one, a cat on the wall of the next)
    if (!dome && big && h < 1 && nearOpen(x0, y0, x1, y1)) {
      const n = LIFE.cats.length + LIFE.wash.length;
      if (n % 2 === 0 && LIFE.wash.length < 7) {
        const y = y1 - 1.3, z = h + 1.75;
        W.next(); W.add([x0 + 0.4, y - 0.06, h, x0 + 0.52, y + 0.06, z], (X, Y, Z) => rod(X, Y, Z, x0 + 0.46, y, h, x0 + 0.46, y, z, 0.05), plain(hex('#7a5238'))); W.add([x1 - 0.52, y - 0.06, h, x1 - 0.4, y + 0.06, z], (X, Y, Z) => rod(X, Y, Z, x1 - 0.46, y, h, x1 - 0.46, y, z, 0.05), plain(hex('#7a5238')));
        W.add([x0 + 0.4, y - 0.03, z - 0.1, x1 - 0.4, y + 0.03, z], (X, Y, Z) => rod(X, Y, Z, x0 + 0.46, y, z - 0.05, x1 - 0.46, y, z - 0.05, 0.018), plain(hex('#b89868')));
        LIFE.wash.push([x0 + 0.7, y, x1 - 0.7, y, z - 0.05]);
      } else if (n % 2 && LIFE.cats.length < 7) LIFE.cats.push([x1 - 0.9, y0 + 0.75, h, 0, -(x1 - x0 - 1.9)]);
    }
    if (h > 3) {
      if (areaAt((x0 + x1) / 2, y1 + 0.5) && x1 - x0 > 3) {
        const m = (x0 + x1) / 2;
        if (h > 4.4 && rnd(sd, 31) < 0.55) balcony(W, m, y1 - 0.02, 2.4, 1.9, 1.3);
        else if (rnd(sd, 32) < 0.45) hungCarpet(W, 'y', x1 - 0.8, y1, 0.6, 2.8, 1.15, hung++);
        wallLamp(W, x0 + 0.7, y1 + 0.45, sd);
      }
      if (areaAt(x1 + 0.5, (y0 + y1) / 2) && y1 - y0 > 3) {
        if (rnd(sd, 33) < 0.55) hungCarpet(W, 'x', y0 + 0.9, x1, 0.6, 2.8, 1.15, hung++);
        wallLamp(W, x1 + 0.45, y1 - 0.8, sd + 3);
      }
    }
  }
  gate(W);
  const P = PLAN;
  // THE CARAVAN YARD before the gate: its broken wall
  for (const [x0, y0, x1, y1] of P.yard) house(W, { x0, y0, x1, y1, h: 0.55 + 0.2 * rnd(x0, y0), tint: 1, seed: x0 + y0 });
  P.yardPalms.forEach(([x, y], i) => { palm(W, x, y, 4 + 0.3 * rnd(i, 2), 0.8 * (rnd(i, 3) - 0.3), 0.8 * (rnd(i, 4) - 0.4), 11 + i); stand(x, y); });
  // (what a caravan left standing)
  const [vx, vy] = P.caravan;
  rolled(W, vx, vy, 0, 0.3, 1.9, 0.24, 3); rolled(W, vx + 0.1, vy + 0.5, 0, 0.25, 1.8, 0.23, 6); rolled(W, vx + 0.05, vy + 0.25, 0.42, 0.28, 1.8, 0.22, 9); jar(W, vx + 2.2, vy, 0.6, 0); jar(W, vx + 2.9, vy + 0.6, 0.45, 2); cage(W, vx + 1.6, vy + 1.4, 0, 0.45); lantern(W, vx + 1.0, vy + 1.6, 0.32, 1.2, 1.1, 5);
  for (const [i, j] of [[-1, 0], [0, 0], [2, 0], [2, 1], [1, 1]]) stand(vx + i, vy + j);
  // THE POOL
  const { x: qx, y: qy } = P.pool;
  for (const [x, y, h, a, b, s] of [[10.5, -3.5, 4.6, 0.9, 0.5, 1], [10.5, 4.5, 3.9, 1.0, -0.5, 2], [-10.5, 2.5, 4.3, -0.5, 0.9, 3], [-5.5, -8.5, 4.4, -0.6, -0.3, 4], [5.5, -8.5, 4.8, 0.7, -0.4, 5], [-9.5, 13.5, 4.1, 0.6, 0.6, 6], [13.5, 14.5, 4.2, -0.5, 0.6, 7]]) { palm(W, qx + x, qy + y, h, a, b, s); stand(qx + x, qy + y); }
  W.moon = [2.4, 9.2]; W.pond = [qx - qy - 3.8, -(qx + qy) - 9];
  well(W, ...P.well); for (const [i, j] of [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]]) stand(P.well[0] + i, P.well[1] + j);
  for (const [x, y, s] of [[-5.5, 7.5, 1], [3.5, 7.5, 2], [10.5, 0.5, 3], [-9.5, -3.5, 4], [12.5, -5.5, 5]]) standard(W, qx + x, qy + y, s);
  P.standards.forEach(([x, y], i) => standard(W, x, y, 6 + i));
  P.strings.forEach(([a, b, g, n], i) => string(W, a, b, g, n, 200 + i, i < 4 ? 0.42 : 0.62));
  W.next();
  for (const [x, y, h] of P.posts) { pole(W, x, y, h); if (areaAt(x, y)) stand(x, y); }
  for (const [a, b] of P.beams) W.next().add([a[0] - 0.1, a[1] - 0.1, a[2] - 0.1, b[0] + 0.1, b[1] + 0.1, b[2] + 0.1], (X, Y, Z) => rod(X, Y, Z, ...a, ...b, 0.08), plain(hex('#7a5238')));
  // THE SQUARE: the heap of brass, on it the lamp (his); every string of lights starts over it
  const [cx, cy] = P.lamp;
  heap(W, cx, cy, 2.05, 0.95, 7, 30); dullLamp(W, cx, cy);
  for (let j = -2; j < 2; j++) for (let i = -2; i < 2; i++) if (Math.hypot(i + 0.5, j + 0.5) < 2) stand(cx + i, cy + j);
  P.mast.forEach((e, i) => string(W, [cx, cy, 5.1], e, 0.9, 8, 90 + i, 0.6));
  P.heaps.forEach(([x, y], i) => { heap(W, x, y, 0.8, 0.5, 3 + i * 2, 8); stand(x, y); });
  // the cloths' poles (they themselves, and the shade they throw, are the game's: when one burns its shade goes with it)
  for (const c of CLOTHS) {
    const [a, b] = [c.a, c.b], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    W.next();
    for (const s of [-1, 1]) {
      const px = b[0] - uy * s * (c.w / 2 - 0.1), py = b[1] + ux * s * (c.w / 2 - 0.1);
      pole(W, px, py, b[2]); if (areaAt(px, py)) stand(px, py);
      if (a[2] < 3.3) { const kx = a[0] - uy * s * (c.w / 2 - 0.1), ky = a[1] + ux * s * (c.w / 2 - 0.1); pole(W, kx, ky, a[2]); stand(kx, ky); }
    }
  }
  // (and so are the stalls, and their lamps' light on the ground)
  for (const s of STALLS) for (const [x, y] of underStall(s)) stand(x, y);
  // THE LAMP BOY'S LADDER, left standing under a lamp, his oil can by it
  { const [lx, ly] = P.ladder, x = lx + 0.5, y = ly;
    W.next();
    for (const s of [-0.24, 0.24]) W.add([x + s - 0.06, y - 0.05, 0, x + s + 0.06, y + 0.95, 2.95], (X, Y, Z) => rod(X, Y, Z, x + s, y + 0.86, 0, x + s, y + 0.06, 2.9, 0.045), plain(hex('#a87850'), 4));
    for (let i = 1; i < 9; i++) { const t = i / 9; W.add([x - 0.3, y - 0.05, 2.9 * t - 0.05, x + 0.3, y + 0.95, 2.9 * t + 0.05], (X, Y, Z) => rod(X, Y, Z, x - 0.25, y + 0.86 - 0.8 * t, 2.9 * t, x + 0.25, y + 0.86 - 0.8 * t, 2.9 * t, 0.032), plain(hex('#a87850'), 5)); }
    ware(W, 1, x + 0.62, y + 0.75, 0, 0.3, 2.5); stand(lx, ly); stand(lx + 1, ly);
  }
  along(W);
  const laid: Laid[] = [], spilt: number[][] = [];
  P.carpets.forEach(([x, y, a], i) => laid.push({ x, y, a, w: 3 + rnd(i, 1), h: 1.6 + 0.4 * rnd(i, 2), seed: i * 3 + 2 }));
  P.spilt.forEach(([x, y, c], i) => spilt.push([x, y, 0.8, c, Math.cos(i), Math.sin(i)]));
  W.ground = floorOf(laid, spilt);
  return W;
}

/** The ground: sand before the gate, worn flags in the town, the square's rose. */
function floorOf(laid: Laid[], spilt: number[][]): World['ground'] {
  const inTown = groundOf({ laid, spilt, pool: POOL, rose: { x: PLAN.lamp[0], y: PLAN.lamp[1], r: 5.6 } }), out = groundOf({ laid, sand: 1 }), edge = groundOf({ laid, sand: 0.2 });
  // (past the last houses, the desert)
  const lies = (x: number, y: number): boolean => { for (let j = -16; j <= 16; j += 4) for (let i = -16; i <= 16; i += 4) if (areaAt(x + i, y + j) > 1) return true; return false; };
  const g = PLAN.gate, at = (x: number, y: number): number => (g.f === 'y' ? y : x) - g.front;
  return (o, x, y, z, a, b, c) => (DESERT(x, y) ? (at(x, y) > 1 ? out : edge) : at(x, y) > -4 && Math.abs((g.f === 'y' ? x : y) - g.at) < 16 ? edge : lies(x, y) && x > -1 && y > -1 && x < TOWN.w + 1 && y < TOWN.h + 1 ? inTown : out)(o, x, y, z, a, b, c);
}
function wallLamp(W: World, x: number, y: number, s: number): void { lantern(W, x, y, 1.95, 1.15, 1.05, s); }
function standard(W: World, x: number, y: number, s: number): void {
  W.next(); pole(W, x, y, 3.05);
  W.add([x - 0.06, y - 0.02, 1.9, x + 0.4, y + 0.04, 2.05], (X, Y, Z) => Math.max(Math.abs(Z - 1.97) - 0.03, Math.abs(Y - y) - 0.03, x - X, X - x - 0.36), brass);
  lantern(W, x + 0.34, y, 1.6, 1.15, 1.15, s); stand(x, y);
}
/** THE GATE: two towers, a great arch between them; the way in goes under it. It faces +y or +x. */
function gate(W: World): void {
  const { f, at, front } = PLAN.gate, Y = f === 'y';
  // (laid along the wall `a` from its middle, `d` back from its front)
  const part = (a0: number, a1: number, d0: number, d1: number, H: Omit<House, 'x0' | 'y0' | 'x1' | 'y1'>): void => house(W, Y ? { x0: at + a0, x1: at + a1, y0: front + d0, y1: front + d1, ...H } : { y0: at + a0, y1: at + a1, x0: front + d0, x1: front + d1, ...H });
  part(-15, -6, -3, 0, { h: 3.6, tint: 0, seed: 901 }); part(6, Y ? 20 : 12, -3, 0, { h: 3.6, tint: 0, seed: 902 });
  part(-3.4, 3.4, -2.6, -0.4, { h: 5.4, tint: 4, seed: 903, band: '#8c3c44', holes: [{ f, at, z: 0, w: 5.0, h: 4.3, k: 'through' }] });
  for (const [a, s] of [[-4.7, 904], [4.7, 905]] as const) part(a - 1.4, a + 1.4, -3.2, 0.3, { h: 6.0, tint: 0, seed: s, holes: [{ f, at: at + a, z: 3.4, w: 0.72, h: 1.2, k: 'win' }], dome: Y ? [at + a, front - 1.5, 1.15, '#3a6c94'] : [front - 1.5, at + a, 1.15, '#3a6c94'] });
  const lamp = (a: number, d: number, z: number, s: number, l: number, n: number): void => (Y ? lantern(W, at + a, front + d, z, s, l, n) : lantern(W, front + d, at + a, z, s, l, n));
  lamp(0, -0.1, 3.3, 1.7, 1.3, 5); lamp(-4.7, 0.8, 1.95, 1.15, 1.05, 7); lamp(4.7, 0.8, 1.95, 1.15, 1.05, 9);
  const block = (a: number, d: number): void => (Y ? stand(at + a, front + d) : stand(front + d, at + a));
  for (let d = -3; d < 0; d++) { block(-3, d); block(2, d); }
  for (let d = -4; d < 0; d++) { block(-4, d); block(3, d); }
}
const nearOpen = (x0: number, y0: number, x1: number, y1: number): boolean => { for (let y = y0 - 2; y < y1 + 2; y++) for (let x = x0 - 2; x < x1 + 2; x++) if (areaAt(x, y) > 1) return true; return false; };
export function dullLamp(W: World, cx: number, cy: number): void {
  W.next();
  const lx = cx + 0.05, ly = cy + 0.05, lz = 0.98, G = 1.6, dull = hex('#a8a490');
  W.add([lx - 1.05, ly - 1.05, lz - 0.1, lx + 1.05, ly + 1.05, lz + 0.9], (px, py, pz) => {
    const a = ((px - lx) * 0.707 - (py - ly) * 0.707) / G, b = ((px - lx) * 0.707 + (py - ly) * 0.707) / G, c = (pz - lz) / G, t = Math.max(0, Math.min(1, (-a - 0.15) / 0.42));
    return Math.min(Math.hypot(Math.hypot(a, b * 1.15) * 0.62, (c - 0.2) * 1.15) - 0.17, Math.hypot(a, b, (c - 0.02) * 3) * 0.6 - 0.09, Math.hypot(a + 0.15 + 0.42 * t, b, c - 0.2 - 0.2 * t * t) - 0.075 + 0.03 * t, Math.hypot(Math.hypot(a - 0.32, c - 0.24) - 0.13, b) - 0.03, Math.hypot(a, b, c - 0.42) - 0.05) * 1.1;
  }, (o, x, y, z) => { o.c = rnd(Math.floor(x * 14), Math.floor((y + z) * 14), 4) < 0.35 ? [dull[0] * 0.68, dull[1] * 0.68, dull[2] * 0.68] : dull; o.lift = 0.1; });
}
/** WHAT LIES ALONG THE WALLS, on the far side of the streets: jars, spice, melons, carpets rolled up, cages. */
function along(W: World): void {
  const taken = (x: number, y: number): boolean => shut.has(y * TOWN.w + x) || STALLS.some((s) => underStall(s).some(([a, b]) => Math.abs(a - x) < 2 && Math.abs(b - y) < 2));
  for (let y = 2; y < TOWN.h - 2; y++) for (let x = 2; x < TOWN.w - 2; x++) {
    if (!areaAt(x, y) || areaAt(x, y) === 1 || areaAt(x, y) === 3 || Math.hypot((PLAN.gate.f === 'y' ? x : y) - PLAN.gate.at, (PLAN.gate.f === 'y' ? y : x) - PLAN.gate.front) < 7) continue;
    const far = !areaAt(x, y - 1), left = !areaAt(x - 1, y);
    if (far === left || taken(x, y) || taken(x + 1, y) || taken(x, y + 1)) continue;
    // (never in a way's mouth: the wall goes on both sides of it)
    if (far ? areaAt(x - 1, y - 1) || areaAt(x + 1, y - 1) : areaAt(x - 1, y - 1) || areaAt(x - 1, y + 1)) continue;
    const q = rnd(x, y, 61);
    if (q > 0.2) continue;
    const s = x + y * 3, cx = x + 0.5, cy = y + 0.45;
    if (q < 0.055) { jar(W, cx - 0.1, cy, 0.52, s); jar(W, cx + 0.42, cy + 0.2, 0.36, s + 1); }
    else if (q < 0.1) spice(W, cx, cy, 0, 0.45, s);
    else if (q < 0.13) { melon(W, cx - 0.2, cy, 0, 0.27, s); melon(W, cx + 0.3, cy + 0.1, 0, 0.25, s + 1); melon(W, cx, cy + 0.4, 0, 0.26, s + 2); }
    else if (q < 0.165) { rolled(W, cx, cy, 0, far ? 0.05 : 1.6, 1.0, 0.2, s); rolled(W, cx, cy, 0.34, far ? 0.05 : 1.6, 0.95, 0.18, s + 5); }
    else cage(W, cx, cy, 0, 0.4);
    stand(x, y);
  }
}

// ---------------------------------------------------------------------------------------------------------------------------
// A STALL BY ITSELF, laid round (0, 0), as the game sets it down: 0 whole, 1 smashed, 2 burnt out

export function stallAlone(s: Stall, state: 0 | 1 | 2): World {
  const W = new World(), X = s.along === 'x', seed = 60 + s.k * 5 + s.dye;
  const at = (a: number, b: number): [number, number] => (X ? [a, b] : [b, a]);
  if (state === 0) stall(W, 0, 0, s.along, 2.8, s.k, seed, s.dye);
  else {
    W.next();
    const P = (a: number, b: number, h: number, a1: number, b1: number): void => { const [x, y] = at(a, b), [x1, y1] = at(a1, b1); pole(W, x, y, h, x1, y1); };
    P(-1.2, -0.4, 1.5, -1.9, -0.9); P(1.2, 0.3, 0.7, 2.0, 0.9); P(1.1, -0.5, 0.15, 2.1, -0.9);
    if (state === 1) {
      const [ax, ay] = at(-1.5, -0.7), [bx, by] = at(1.1, 0.5);
      cloth(W, { a: [ax, ay, 1.25], b: [bx, by, 0.12], w: 1.5, sag: -0.1, seed: seed * 2 + 1, dye: s.dye, to: 3, roof: false });
      planks(W, 0, 0.2, 12, 3.6, seed);
      for (let i = 0; i < 5; i++) { const [x, y] = at(-1.2 + i * 0.62, 0.7 + 0.35 * rnd(i, seed)); if (s.k === 1) melon(W, x, y, 0, 0.21, i * 3 + seed, i % 2 === 1); else if (s.k === 2) ware(W, i, x, y, 0.1, 0.33, i, 1.2); else if (s.k === 3) cage(W, x, y, 0, 0.26); else if (s.k === 4) rolled(W, x, y, 0, i, 0.9, 0.17, i + seed); else if (i < 2) spice(W, x, y, 0, 0.3, i + seed, false); }
      { const [x, y] = at(1.5, 1.0), n = W.solids.length; W.next(); lantern(W, x, y, 0.2, 1.3, 0, seed); const q = W.solids[n], m = q.m; q.m = (o, ...a) => { m(o, ...a); if (o.e) { o.e = null; o.c = [0.3, 0.24, 0.3]; } }; W.glows = []; }
    } else { planks(W, 0, 0, 13, 3.6, seed); for (let i = 0; i < 4; i++) { const [x, y] = at(-1.4 + i * 0.95, 0.9 - 0.5 * (i % 2)); if (s.k === 1) melon(W, x, y, 0, 0.2, i + seed); else if (s.k === 4) rolled(W, x, y, 0, i, 0.9, 0.16, i); else ware(W, i + 1, x, y, 0.1, 0.32, i, 1.2); } for (const q of W.solids) { const m = q.m; q.m = (o, ...a) => { m(o, ...a); o.e = null; o.metal = false; o.fire = 0; o.c = rnd(Math.floor(a[0] * 9), Math.floor(a[2] * 9 + a[1] * 9)) < 0.2 ? [0.42, 0.2, 0.16] : [0.2, 0.15, 0.2]; }; } W.lamps = []; }
  }
  const k = [[0, 1, 5], [1, 4, 6], [5, 1, 6], [4, 6, 1], [3, 0, 2]][s.k];
  // (what of it lies on the ground: spice in a splash, or a burnt patch; magenta: nothing, the town's own ground shows)
  W.ground = (o, x, y) => {
    o.c = [1, 0, 1];
    // (soot, torn at its rim and thrown out in tongues)
    if (state === 2) {
      const an = Math.atan2(y - 0.2, x), r = Math.hypot(x, y - 0.2) + 0.55 * (vn(x * 1.7, y * 1.7, seed) - 0.5) - 0.75 * Math.max(0, vn(an * 3.2 + 9, 1, seed + 1) - 0.5) + 0.25 * (rnd(Math.floor(x * 9), Math.floor(y * 9), 3) - 0.5);
      if (r < 2.15) o.c = r < 1.15 ? [0.15, 0.115, 0.18] : r < 1.7 ? [0.23, 0.18, 0.26] : rnd(Math.floor(x * 13), Math.floor(y * 13), 4) < 0.6 ? [0.3, 0.25, 0.36] : o.c;
      if (r < 1.9 && rnd(Math.floor(x * 11), Math.floor(y * 11), 8) < 0.03) o.c = [0.62, 0.58, 0.62];
    } else if (state === 1) for (let i = 0; i < 3; i++) {
      const [cx, cy] = at(-1.2 + i * 1.2, 0.35 + 0.35 * i), q = Math.hypot(x - cx, y - cy) / (1.15 - 0.12 * i) + 0.8 * (vn(x * 3, y * 3, i + seed) - 0.5);
      if (q < 0.72 || (q < 1.5 && rnd(Math.floor(x * 14), Math.floor(y * 14), 9) > q * 0.72)) o.c = SPICES[k[i]];
    }
  };
  return W;
}
const SPICES = ['#e0442a', '#ffc020', '#5048d0', '#a01c44', '#7c9c30', '#ff8418', '#f4ece0'].map(hex);

// ---------------------------------------------------------------------------------------------------------------------------
// WHAT LIVES THERE, each a small picture by itself: turned to one of four ways (0 +x, 1 +y, 2 -x, 3 -y)

const turnedTo = (way: number, x: number, y: number): [number, number] => (way === 0 ? [x, y] : way === 1 ? [y, -x] : way === 2 ? [-x, -y] : [-y, x]);
/** A ginger cat: `pose` 0 sitting (two pictures: its tail), 1 running (four). */
export function cat(pose: 0 | 1, f: number, way: number): World {
  const W = new World(), run = pose === 1, t = (f / 4) * Math.PI * 2, st = run ? Math.sin(t) : 0, up = run ? 0.05 + 0.05 * Math.abs(Math.cos(t)) : 0;
  W.lamp(0.9, 1.1, 1.3, 5, 1.05);
  W.add([-1, -1, 0, 1, 1, 1], (X, Y, z) => {
    const [x, y] = turnedTo(way, X, Y), h = z - up;
    const body = run ? egg(x, y, h - 0.25, 0.3 + 0.04 * st, 0.1, 0.105) : egg(x + 0.02 + 0.35 * (h - 0.2), y, h - 0.21, 0.15, 0.125, 0.23);
    const hx = run ? 0.36 : 0.06, hz = run ? 0.34 : 0.5;
    const head = egg(x - hx, y, h - hz, 0.105, 0.1, 0.095);
    const ear = Math.min(...[-1, 1].map((s) => rod(x, y, h, hx - 0.02, s * 0.06, hz + 0.06, hx - 0.03, s * 0.08, hz + 0.16, 0.035, 0.008)));
    const tail = run ? Math.min(rod(x, y, h, -0.28, 0, 0.28, -0.5, 0.03 * st, 0.4 + 0.06 * st, 0.035, 0.03), rod(x, y, h, -0.5, 0.03 * st, 0.4 + 0.06 * st, -0.68, 0, 0.42 - 0.08 * st, 0.03, 0.018)) : Math.min(rod(x, y, z, -0.14, 0.03, 0.05, -0.22, 0.17, 0.035, 0.035), rod(x, y, z, -0.22, 0.17, 0.035, 0.0, 0.27, f ? 0.12 : 0.04, 0.033, 0.02));
    let legs = 9;
    if (run) for (const [bx, s, ph] of [[0.22, 0.06, 0], [0.22, -0.06, 0.5], [-0.2, 0.06, 2.6], [-0.2, -0.06, 3.1]]) { const q = Math.sin(t + ph) * 0.2; legs = Math.min(legs, rod(x, y, z, bx, s, 0.24 + up, bx + q, s, 0.03 + 0.07 * Math.max(0, Math.cos(t + ph)), 0.042, 0.026)); }
    else for (const s of [-0.05, 0.05]) legs = Math.min(legs, rod(x, y, z, 0.1, s, 0.24, 0.15, s, 0.02, 0.04, 0.034));
    return Math.min(body, head, ear, tail, legs) * 0.85;
  }, (o, X, Y, z) => { const [x, y] = turnedTo(way, X, Y); o.lift = 0.2; o.c = Math.floor((x + (run ? 0 : z)) * 13 + 40) % 3 === 0 ? hex('#a85a24') : hex('#f09a48'); if (z < 0.09 || (x > (run ? 0.42 : 0.13) && z > 0.25 && Math.abs(y) < 0.05 && z < (run ? 0.42 : 0.5))) o.c = hex('#f4e4cc'); });
  return W;
}
/** A white dove: `pose` 0 pecking (two pictures), 1 on the wing (four). */
export function dove(pose: 0 | 1, f: number, way: number): World {
  const W = new World(), fly = pose === 1, flap = [0.9, 0.2, -0.55, 0.2][f], z0 = fly ? 0.1 : 0.12;
  W.lamp(0.9, 1.1, 1.3, 5, 0.62);
  W.add([-0.7, -0.7, 0, 0.7, 0.7, 0.9], (X, Y, Z) => {
    const [x, y] = turnedTo(way, X, Y), z = Z - z0, dip = !fly && f === 1;
    const d = Math.min(egg(x, y, z, 0.17, 0.085, 0.085), dip ? egg(x - 0.17, y, z + 0.05, 0.055, 0.05, 0.05) : egg(x - 0.14, y, z - 0.1, 0.055, 0.05, 0.05), rod(x, y, z, -0.14, 0, 0, -0.3, 0, -0.02, 0.05, 0.035));
    if (!fly) return Math.min(d, rod(x, y, Z, 0, 0.03, 0.08, 0, 0.03, 0.01, 0.014), rod(x, y, Z, 0, -0.03, 0.08, 0, -0.03, 0.01, 0.014)) * 0.85;
    const s = Math.abs(y), wing = Math.max(Math.abs(z - 0.03 - s * flap) * 0.75 - 0.02, s - 0.42, Math.abs(x + 0.03 + s * 0.22) - 0.12 * (1 - s * 1.2));
    return Math.min(d, wing) * 0.7;
  }, (o, X, Y, Z) => { const [x] = turnedTo(way, X, Y); o.two = true; o.lift = 0.25; o.c = x < -0.2 || (fly && Math.hypot(X, Y) > 0.36) ? hex('#a8a8c0') : x > 0.17 && Z < z0 + 0.12 ? hex('#e8a060') : hex('#f4f0f4'); });
  return W;
}
