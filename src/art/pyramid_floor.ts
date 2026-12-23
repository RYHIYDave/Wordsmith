// THE PYRAMID'S FLOOR: its way down and in, its walls, its ground as numbers. (tools/godot_pyramid_floor.ts bakes it; the look of its
// stone and paint is art/pyramid.ts's.)
//
//   - THE WAY is a list of rectangles (`RECTS`), each with its skin: bare stone first, then paint, then gold; and which way its painted
//     people walk: inward.
//   - THE WALLS CHOOSE FOR THEMSELVES: what lies behind a lane (up the picture) stands TALL and is painted, unless, so tall, it would
//     hide a place where somebody can walk: there it is cut low (`heightOf`). So nobody is ever behind a wall, whatever the way does.
//   - THE GROUND IS A PICTURE OF NUMBERS: what each dot is made of, how light it is of itself, how high it is and which way it faces. The
//     colours and the light of the beam are put to it by a shader (godot/scripts/pyramid_floor.gd), so that a beam that swings lights true.
//   - ITS GROUND IS A PAINTED RIVER: pyramid_river.ts, which also has the light that is there before the beam (shafts, bowls of fire).
//   - THE GOLD ROOM and the door before it are blocks (art/pyramid.ts), met by the same lines of sight.

import { DAIS, GOLDROOM, PAINT, SIGHT, TALL, box, courses, facing, meet, mural, round, stuff, tones, vn } from './pyramid';
import type { Block, Met, Paint, RGB } from './pyramid';
import { RIVER, river } from './pyramid_river';
import type { River } from './pyramid_river';
import { rnd } from './endless_splash';

type Skin = 'bare' | 'paint' | 'rich' | 'gold';
export interface Rect { name: string; x: number; y: number; w: number; h: number; skin: Skin; dir: 1 | -1 }
const R = (name: string, x: number, y: number, x1: number, y1: number, skin: Skin, dir: 1 | -1): Rect => ({ name, x, y, w: x1 - x, h: y1 - y, skin, dir });
/** A RANK that will step down: which pack, and the stretch of wall it stands on. */
export interface Rank { pack: string; wall: 'x' | 'y'; at: number; from: number; to: number; n: number }
export interface Glass { x: number; y: number; outs: [number, number][]; start: number; right: number; turns: boolean }
type Box4 = { x: number; y: number; w: number; h: number };
/** [name, where, how it waits, who, its rank]: `stand`: in sight; `under`: hidden till he is among them; `wall`: painted till he comes by;
 * `rank`: painted, till he has all but gone by the whole of it, then all at once; `guard`: the great guardian by the last door. */
export type Pack = [string, number, number, 'stand' | 'under' | 'wall' | 'rank' | 'guard', Record<string, number>, ('leader' | 'blue')?];
/** A PLACE FOR A ROW OF SEATED KINGS, three or five, their backs to a tall wall, one of whom may wake (the measures are their painter's:
 * docs/audit/2026-12-23/pyramid-monsters/STATUES.md): the wall, the stretch of it, KINGS, each one's middle along it, 3.6 apart, and who sits
 * there; how far off the wall his floor point is (OFF). A throne takes DEEP tiles from the wall; FREE tiles before the thrones have nothing
 * standing on them, and nobody waits where the thrones go (tests/pyramid_floor.test.ts). (SEATS: five places evenly over the row, for three
 * who sit on the first, third and fifth of them.) Nothing is put there yet. */
export type King = 'guardian' | 'brother1' | 'brother2' | 'brother3' | 'empty' | 'fallen' | 'gone';
export interface Row { name: string; wall: 'x' | 'y'; at: number; from: number; to: number; seats: number[]; kings: { along: number; who: King }[]; off: number; deep: number; free: number }
const row = (name: string, wall: 'x' | 'y', at: number, from: number, who: King[]): Row => {
  const n = who.length, long = n === 5 ? 17 : 10, seat = (i: number, of: number, by: number): number => Math.round((from + long / 2 + (i - (of - 1) / 2) * by) * 10) / 10;
  return { name, wall, at, from, to: from + long, seats: [0, 1, 2, 3, 4].map((i) => seat(i, 5, n === 5 ? 3.6 : 1.8)), kings: who.map((w, i) => ({ along: seat(i, n, 3.6), who: w })), off: 1.3, deep: 3, free: 4 };
};
/** Is this where a row's thrones go (deep), or their free floor too? */
export const inRow = (l: Row[], x: number, y: number, all = false): boolean =>
  l.some((s) => { const [a, d] = s.wall === 'y' ? [x, y - s.at] : [y, x - s.at]; return a >= s.from && a < s.to && d >= 0 && d < s.deep + (all ? s.free : 0); });
/** A PAINTING on a wall: which (art/pyramid_walls.ts), how wide (tiles), the wall, where it begins along it. How its heads behave: `look`,
 * each in its own time; `none`, nobody looks; `door`, all have turned to the door he will come out of. */
export interface Painting { s: string; wall: 'x' | 'y'; at: number; from: number; wide: number; mode: 'look' | 'none' | 'door'; up: number }
const WIDTHS: Record<string, number> = { boat: 330, harvest: 330, weighing: 320, music: 310, hunt: 380, envoys: 300, embalmers: 290, building: 390, pharaoh: 320, waiting: 146, gifts: 178, lioness: 172, nightboat: 180, hours: 176 };
export const FIG_UP = 0.62;
const on = (s: string, wall: 'x' | 'y', at: number, from: number, mode: Painting['mode'] = 'look', up = FIG_UP): Painting => ({ s, wall, at, from, wide: WIDTHS[s.split('_')[0]] / 32, mode, up });
export interface Way {
  w: number; h: number;
  /** The way in order; the last hall is put to it by `last`. */
  rects: Rect[];
  /** The last hall's upper corner (its gold room and its door go with it). */
  last: readonly [number, number];
  pits: Box4[];
  ranks: Rank[];
  statues: Row[];
  /** What is painted, besides those who step down: about one to every second screen, none twice; the rest of the wall is bare. */
  paintings: Painting[];
  archers: { at: number; along: number[]; to: number; near: [number, number] };
  mirrors: Glass[];
  plates: Box4[];
  blades: { x: number; y: number; reach: number; phase: number }[];
  stumps: [number, number, number][];
  jars: [number, number][];
  chests: [number, number][];
  packs: Pack[];
  /** The pack that waits where the first mirror's first notch throws the sun: so he learns what the light does. */
  bait: string;
  way: [number, number][];
}
const V = Math.SQRT1_2;
const fixed = (x: number, y: number, out: [number, number]): Glass => ({ x, y, outs: [out], start: 0, right: 0, turns: false });
/** THE LAST HALL, wherever it is: from its upper corner (x, y). */
const lastHall = (x: number, y: number): Rect[] => [R('hall3', x, y, x + 23, y + 20, 'rich', -1), R('pass', x + 9, y - 7, x + 14, y, 'gold', -1)];
const lastStumps = (x: number, y: number): [number, number, number][] => [[x + 7.5, y + 5.5, 0.8], [x + 17.5, y + 6.5, 1.1], [x + 5.5, y + 15.5, 1.2], [x + 17.5, y + 15.5, 0.7]];
const store = (x: number, y: number, w: number, h: number): [number, number][] => {
  const l: [number, number][] = [];
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if ((a < 3 || a > w - 3 || b < 3 || (a > 4 && a < 8 && b > 5 && b < 8)) && rnd(a * 31 + b, 7, 9) < 0.62) l.push([x + a, y + b]);
  return l;
};
export const WAYS: Way[] = [
  {
    w: 126, h: 122, last: [94, 92],
    rects: [
      R('a1', 16, 16, 51, 21, 'bare', 1), R('a2', 46, 16, 51, 37, 'bare', 1), R('a3', 18, 32, 51, 37, 'paint', -1), R('a4', 18, 32, 23, 52, 'paint', 1),
      R('hall1', 14, 48, 34, 66, 'paint', 1), R('b1', 34, 54, 60, 59, 'paint', 1),
      R('hall2', 60, 46, 82, 66, 'paint', 1), R('neck', 78, 37, 82, 46, 'paint', -1), R('store', 74, 25, 87, 37, 'paint', -1),
      R('c1', 69, 66, 74, 89, 'paint', 1), R('c2', 40, 84, 74, 89, 'paint', -1), R('c3', 40, 84, 45, 107, 'rich', 1),
      R('neck2', 33, 95, 40, 99, 'rich', -1), R('tomb', 20, 91, 33, 103, 'rich', -1), R('c4', 40, 102, 94, 107, 'rich', 1), ...lastHall(94, 92),
    ],
    bait: 'hall1b',
    pits: [],
    ranks: [
      { pack: 'rank', wall: 'y', at: 32, from: 24, to: 46, n: 15 }, { pack: 'hall1w', wall: 'x', at: 14, from: 49, to: 65, n: 8 },
      { pack: 'c2w', wall: 'y', at: 84, from: 41, to: 58, n: 8 }, { pack: 'c4w', wall: 'y', at: 102, from: 74, to: 93, n: 11 },
    ],
    statues: [row('hall2', 'y', 46, 61, ['brother3', 'brother1', 'empty', 'guardian', 'brother2']), row('tomb', 'y', 91, 21, ['brother2', 'gone', 'brother3']), row('hall3', 'x', 94, 92, ['fallen', 'brother3', 'brother1'])],
    paintings: [
      on('building_begun', 'y', 16, 33.5), on('boat', 'y', 54, 45.6), on('harvest', 'y', 25, 75.4, 'none'), on('hunt', 'y', 84, 56), on('embalmers', 'x', 20, 92.4), on('pharaoh', 'y', 102, 56.5), on('waiting', 'y', 92, 94.2, 'door'),
    ],
    archers: { at: 69, along: [70.5, 73, 75.5, 78], to: 74, near: [68, 81] },
    mirrors: [
      { x: 26.5, y: 55.2, outs: [[0, 1], [V, V], [1, 0], [-V, V]], start: 0, right: 2, turns: true }, { x: 73.3, y: 55.2, outs: [[1, 0], [V, V], [0, 1], [-V, V]], start: 0, right: 2, turns: true },
      fixed(73.3, 84.9, [-1, 0]), fixed(40.9, 84.9, [0, 1]), fixed(40.9, 102.9, [1, 0]), { x: 105.5, y: 102.9, outs: [[1, 0], [V, V], [-V, -V], [0, -1]], start: 1, right: 3, turns: true },
    ],
    plates: [{ x: 58, y: 102, w: 2, h: 5 }, { x: 63, y: 102, w: 2, h: 5 }, { x: 84, y: 102, w: 2, h: 5 }],
    blades: [{ x: 60.5, y: 86.5, reach: 2.9, phase: 0 }, { x: 55.5, y: 86.5, reach: 2.9, phase: 0.5 }],
    stumps: [[19.5, 53.5, 1.1], [30.5, 52.5, 0.7], [19.5, 61.5, 0.8], [30.5, 62.5, 1.2], [65.5, 53.5, 1.1], [65.5, 61.5, 0.8], [77.5, 61.5, 1.1], ...lastStumps(94, 92)],
    jars: [...store(74, 25, 13, 12), [24, 49], [25, 49], [23, 64], [33, 64], [32, 49], [33, 50], [61, 64], [62, 65], [81, 64], [81, 63], [96, 110], [95, 109], [115, 93], [115, 110], [114, 111], [21, 101], [22, 102], [44, 106], [49, 17]],
    chests: [[21, 99], [80, 26], [32, 65], [81, 47], [115, 96], [113, 76]],
    packs: [
      ['a1', 30, 18.5, 'stand', { mummy: 7 }], ['a1b', 41, 18.5, 'under', { scarab: 14 }], ['a2', 48.5, 28, 'stand', { mummy: 8, guard: 2 }], ['a3', 39, 34.5, 'stand', { mummy: 9, bow: 2 }], ['rank', 34, 34.5, 'rank', { mummy: 15 }], ['a4', 20.5, 43, 'under', { scarab: 16 }],
      ['hall1', 26, 57, 'stand', { mummy: 17 }], ['hall1w', 15, 57, 'wall', { mummy: 8 }], ['hall1b', 32, 60.6, 'stand', { guard: 6, priest: 2 }, 'blue'], ['hall1c', 21.5, 63, 'stand', { mummy: 12 }],
      ['b1', 47, 56.5, 'stand', { mummy: 13, bow: 3 }], ['b1b', 56, 56.5, 'under', { scarab: 18 }], ['hall2', 66, 58, 'stand', { guard: 8, bow: 4 }], ['hall2b', 74, 57.4, 'stand', { mummy: 14, priest: 2 }, 'leader'], ['hall2c', 65, 50.5, 'stand', { mummy: 18, bow: 3 }],
      ['neck', 80, 42, 'stand', { mummy: 9 }], ['store', 80.5, 34, 'under', { scarab: 24 }], ['c1', 71.5, 75, 'stand', { mummy: 11 }], ['c2', 64, 86.5, 'stand', { guard: 6, mummy: 6 }], ['c2w', 49, 86.5, 'wall', { mummy: 8 }], ['c2c', 54, 86.5, 'stand', { guard: 6, priest: 1 }], ['c2b', 48, 86.5, 'stand', { mummy: 8, bow: 3 }],
      ['tombb', 36.5, 97, 'under', { scarab: 16 }], ['tomb', 26, 97, 'stand', { cobra: 9 }], ['c3', 42.5, 96, 'under', { scarab: 20 }], ['c4', 53, 104.5, 'stand', { mummy: 12, guard: 3 }], ['c4b', 71, 104.5, 'stand', { guard: 9, bow: 4 }, 'blue'], ['c4w', 84, 104.5, 'wall', { mummy: 11 }], ['c4c', 88, 105, 'stand', { cobra: 3, mummy: 8 }],
      ['hall3', 104.5, 105.6, 'stand', { mummy: 22, priest: 2 }, 'leader'], ['hall3b', 111, 103, 'stand', { guard: 9, bow: 4 }], ['guardian', 110.5, 94.3, 'guard', { guardian: 1 }],
    ],
    way: [[18.5, 18.5], [48.5, 18.5], [48.5, 34.5], [20.5, 34.5], [20.5, 50], [24.5, 58.5], [36, 57], [58, 57], [66, 57], [75, 58], [80, 53], [80, 34], [80, 50], [75.2, 57.2], [71, 60], [70.8, 68], [70.8, 87], [60, 87], [43, 87.3], [43, 97], [27, 97], [43, 97], [43, 104.8], [92, 105.2], [103, 105.6], [108.6, 105.6], [108.6, 98], [105.5, 93.8], [105.5, 86], [108.5, 82]],
  },
  // THE SECOND: the first hall at once, its store beside it; down along the west walls; the second hall broken by a pit the sun crosses
  {
    w: 118, h: 140, last: [24, 110],
    rects: [
      R('a1', 16, 16, 40, 21, 'bare', 1), R('a2', 35, 16, 40, 36, 'bare', 1), R('hall1', 24, 34, 46, 54, 'paint', 1), R('neck', 46, 46, 53, 50, 'paint', -1), R('store', 53, 41, 66, 53, 'paint', -1),
      R('b1', 28, 54, 33, 77, 'paint', 1), R('b2', 28, 72, 62, 77, 'paint', 1), R('hall2', 62, 63, 87, 86, 'paint', 1), R('c1', 79, 86, 84, 123, 'rich', 1),
      R('neck2', 84, 101, 91, 105, 'rich', -1), R('tomb', 91, 97, 104, 109, 'rich', -1), R('c2', 47, 118, 84, 123, 'rich', -1), ...lastHall(24, 110),
    ],
    bait: 'hall1b',
    pits: [{ x: 69, y: 70, w: 8, h: 8 }],
    ranks: [
      { pack: 'hall1w', wall: 'x', at: 24, from: 37, to: 53, n: 9 }, { pack: 'rank', wall: 'y', at: 72, from: 35, to: 60, n: 16 }, { pack: 'hall2w', wall: 'y', at: 63, from: 63, to: 69.4, n: 12 },
      { pack: 'c1w', wall: 'x', at: 79, from: 108, to: 117, n: 6 }, { pack: 'c2w', wall: 'y', at: 118, from: 48, to: 62, n: 9 }, { pack: 'hall3w', wall: 'x', at: 24, from: 122, to: 129, n: 5 },
    ],
    statues: [row('hall1', 'y', 34, 24, ['brother3', 'brother2', 'gone']), row('hall2', 'y', 63, 70, ['brother1', 'brother3', 'guardian', 'fallen', 'brother2']), row('hall3', 'x', 24, 111, ['brother1', 'empty', 'brother3'])],
    paintings: [
      on('boat_begun', 'y', 16, 26), on('pharaoh', 'x', 28, 62), on('music', 'y', 41, 54.6, 'none'), on('weighing', 'y', 97, 92.4), on('waiting', 'y', 110, 24.2, 'door'),
    ],
    archers: { at: 79, along: [91, 93.5, 96, 98.5], to: 84, near: [88, 101] },
    mirrors: [
      { x: 28.9, y: 50.2, outs: [[1, 0], [V, V], [0, 1], [V, -V]], start: 3, right: 2, turns: true }, fixed(28.9, 72.9, [1, 0]),
      { x: 80.9, y: 72.9, outs: [[1, 0], [0, 1], [V, V], [V, -V]], start: 2, right: 1, turns: true }, fixed(80.9, 118.9, [-1, 0]),
      { x: 35.5, y: 118.9, outs: [[-1, 0], [-V, V], [0, -1], [V, V]], start: 0, right: 2, turns: true },
    ],
    plates: [{ x: 42, y: 72, w: 2, h: 5 }, { x: 66, y: 118, w: 2, h: 5 }, { x: 71, y: 118, w: 2, h: 5 }],
    blades: [{ x: 54.5, y: 74.5, reach: 2.9, phase: 0 }, { x: 57.5, y: 120.5, reach: 2.9, phase: 0.25 }],
    stumps: [[41.5, 38.5, 0.9], [41.5, 50.5, 1.2], [38.5, 51.5, 0.7], [65.5, 66.5, 1.1], [65.5, 82.5, 0.8], [77.5, 82.5, 1.2], ...lastStumps(24, 110)],
    jars: [...store(53, 41, 13, 12), [45, 35], [44, 35], [45, 53], [44, 53], [25, 53], [63, 85], [64, 85], [86, 85], [83, 121], [83, 122], [92, 107], [93, 108], [92, 98], [31, 128], [30, 127], [45, 111], [45, 128], [44, 129]],
    chests: [[102, 99], [59, 42], [44, 36], [85, 84], [45, 126], [43, 94]],
    packs: [
      ['a1', 30, 18.5, 'stand', { mummy: 8 }], ['a2', 37.5, 27, 'under', { scarab: 16 }],
      ['hall1', 32, 50.5, 'stand', { mummy: 20 }], ['hall1w', 25, 44, 'wall', { mummy: 9 }], ['hall1b', 37.6, 50.2, 'stand', { guard: 7, priest: 2 }, 'blue'], ['hall1c', 38, 39.5, 'stand', { mummy: 9, bow: 3 }],
      ['neck', 49.5, 48, 'stand', { mummy: 8 }], ['store', 59, 50, 'under', { scarab: 24 }], ['b1', 30.8, 62, 'stand', { mummy: 11 }], ['b1b', 30.8, 74.5, 'stand', { guard: 6, bow: 3 }], ['b2', 41, 74.5, 'under', { scarab: 18 }], ['rank', 47, 74.5, 'rank', { mummy: 16 }], ['b2b', 55, 75, 'stand', { mummy: 9 }],
      ['hall2', 66, 74, 'stand', { guard: 7, bow: 3 }], ['hall2w', 66, 65, 'wall', { mummy: 12 }], ['hall2b', 82.5, 76, 'stand', { mummy: 15, priest: 2 }, 'leader'], ['hall2c', 71.5, 82, 'stand', { mummy: 21 }], ['hall2d', 82, 67, 'under', { scarab: 18 }],
      ['c1', 81.5, 94, 'stand', { mummy: 11 }], ['tombb', 87.5, 103, 'stand', { guard: 6 }], ['tomb', 97.5, 103, 'stand', { cobra: 10 }], ['c1b', 81.8, 107, 'under', { scarab: 20 }], ['c1w', 81.5, 112, 'wall', { mummy: 6 }],
      ['c2', 74, 120.5, 'stand', { guard: 9, bow: 4 }, 'blue'], ['c2b', 63, 120.5, 'stand', { mummy: 13, priest: 1 }], ['c2w', 55, 120, 'wall', { mummy: 9 }], ['c2c', 51, 120.8, 'stand', { cobra: 3, mummy: 7 }],
      ['hall3', 35, 122, 'stand', { mummy: 16, priest: 2 }, 'leader'], ['hall3w', 25, 126, 'wall', { mummy: 8 }], ['hall3b', 41.5, 122, 'stand', { guard: 9, bow: 4 }], ['guardian', 40.5, 112.3, 'guard', { guardian: 1 }],
    ],
    way: [[18.5, 18.5], [37.5, 18.5], [37.5, 33], [34, 44], [43, 47.8], [56.6, 48], [43, 48], [32.4, 50.6], [31.4, 56], [31.4, 75], [60, 75.2], [66, 77], [66, 81], [74, 81.5], [79.5, 80], [83, 74.6], [82.2, 84], [82.2, 103], [97, 103], [82.2, 103], [82.4, 121], [49, 121.2], [44, 121.6], [37.6, 121.4], [38.6, 116], [35.5, 111.8], [35.5, 104], [38.5, 100]],
  },
  // THE THIRD: a rank in the second corridor, the tomb early, over the first hall; the store late; the longest way of the sun
  {
    w: 124, h: 140, last: [74, 110],
    rects: [
      R('a1', 16, 16, 34, 21, 'bare', 1), R('a2', 29, 16, 34, 44, 'bare', 1), R('a3', 29, 39, 60, 44, 'paint', 1), R('hall1', 60, 33, 83, 53, 'paint', 1), R('neck2', 78, 25, 82, 33, 'paint', -1), R('tomb', 74, 13, 88, 25, 'paint', -1),
      R('b1', 62, 53, 67, 77, 'paint', 1), R('b2', 34, 72, 67, 77, 'paint', -1), R('hall2', 12, 64, 34, 86, 'paint', -1), R('c1', 20, 86, 25, 121, 'rich', 1),
      R('neck', 25, 97, 32, 101, 'rich', -1), R('store', 32, 93, 45, 105, 'rich', -1), R('c2', 20, 116, 74, 121, 'rich', 1), ...lastHall(74, 110),
    ],
    bait: 'hall1b',
    pits: [],
    ranks: [
      { pack: 'rank', wall: 'y', at: 39, from: 35, to: 58, n: 15 }, { pack: 'hall1w', wall: 'y', at: 33, from: 61, to: 66.4, n: 8 }, { pack: 'b2w', wall: 'y', at: 72, from: 36, to: 48, n: 8 },
      { pack: 'hall2w', wall: 'x', at: 12, from: 65, to: 85, n: 12 }, { pack: 'c2w', wall: 'y', at: 116, from: 52, to: 72, n: 13 }, { pack: 'hall3w', wall: 'x', at: 74, from: 110.6, to: 115.6, n: 2 },
    ],
    statues: [row('hall1', 'y', 33, 67, ['brother1', 'fallen', 'brother3']), row('hall2', 'y', 64, 16, ['brother2', 'gone', 'brother3', 'guardian', 'brother1']), row('tomb', 'y', 13, 77, ['brother3', 'brother1', 'empty'])],
    paintings: [
      on('harvest_begun', 'y', 16, 20.5), on('embalmers', 'x', 74, 14.4), on('envoys', 'y', 72, 51), on('weighing', 'y', 93, 33.4, 'none'), on('pharaoh', 'y', 116, 36), on('waiting', 'y', 110, 74.2, 'door'),
    ],
    archers: { at: 20, along: [104.5, 107, 109.5, 112], to: 25, near: [102, 115] },
    mirrors: [
      { x: 62.9, y: 46.6, outs: [[1, 0], [V, V], [V, -V], [0, 1]], start: 0, right: 3, turns: true }, fixed(62.9, 72.9, [-1, 0]),
      { x: 20.9, y: 72.9, outs: [[-1, 0], [V, V], [0, 1], [-V, V]], start: 3, right: 2, turns: true }, fixed(20.9, 116.9, [1, 0]),
      { x: 85.5, y: 116.9, outs: [[1, 0], [V, V], [0, -1], [-V, V]], start: 0, right: 2, turns: true },
    ],
    plates: [{ x: 45, y: 39, w: 2, h: 5 }, { x: 33, y: 116, w: 2, h: 5 }, { x: 38, y: 116, w: 2, h: 5 }],
    blades: [{ x: 57.5, y: 74.5, reach: 2.9, phase: 0 }, { x: 53.5, y: 74.5, reach: 2.9, phase: 0.33 }, { x: 49.5, y: 74.5, reach: 2.9, phase: 0.66 }],
    stumps: [[70.5, 40.5, 1.1], [78.5, 40.5, 0.8], [70.5, 48.5, 0.7], [78.5, 48.5, 1.2], [17.5, 71.5, 1.1], [29.5, 71.5, 0.8], [29.5, 81.5, 1.1], [17.5, 81.5, 0.7], ...lastStumps(74, 110)],
    jars: [...store(32, 93, 13, 12), [82, 34], [82, 52], [81, 52], [61, 52], [75, 14], [76, 14], [87, 14], [75, 24], [13, 85], [14, 85], [33, 65], [33, 85], [24, 120], [95, 111], [95, 128], [94, 129], [76, 129], [75, 128]],
    chests: [[75, 20], [38, 94], [81, 35], [32, 84], [76, 128], [93, 94]],
    packs: [
      ['a1', 28, 18.5, 'stand', { mummy: 7 }], ['a2', 31.5, 29, 'stand', { mummy: 8, bow: 2 }], ['a2b', 31.5, 39, 'under', { scarab: 14 }], ['a3', 44, 41.5, 'stand', { mummy: 10, guard: 2 }], ['rank', 46, 41.5, 'rank', { mummy: 15 }],
      ['hall1', 66, 46.5, 'stand', { mummy: 21 }], ['hall1w', 64, 35, 'wall', { mummy: 8 }], ['hall1b', 68.2, 51.7, 'stand', { guard: 7, priest: 2 }, 'blue'], ['hall1c', 77, 44.5, 'stand', { mummy: 9, bow: 3 }], ['tombb', 80, 29, 'under', { scarab: 14 }], ['tomb', 81, 18.5, 'stand', { cobra: 10 }],
      ['b1', 64.8, 62, 'stand', { mummy: 12 }], ['b2', 61, 74.5, 'stand', { guard: 6, bow: 2 }], ['b2b', 45, 74.6, 'stand', { mummy: 14, priest: 1 }], ['b2w', 42, 74, 'wall', { mummy: 8 }],
      ['hall2', 23.6, 75.2, 'stand', { mummy: 16, priest: 2 }, 'leader'], ['hall2w', 13, 75, 'wall', { mummy: 12 }], ['hall2b', 25.5, 68, 'stand', { guard: 8, bow: 4 }], ['hall2c', 23.5, 82, 'under', { scarab: 20 }],
      ['c1', 22.8, 93, 'stand', { mummy: 10 }], ['neck', 28.5, 99, 'stand', { mummy: 7 }], ['store', 38.5, 100.5, 'under', { scarab: 24 }], ['c1b', 22.8, 108, 'stand', { guard: 8 }],
      ['c2', 35, 118.8, 'stand', { mummy: 12, bow: 3 }], ['c2b', 48, 118.8, 'stand', { guard: 9, bow: 4 }, 'blue'], ['c2c', 58, 118.8, 'under', { scarab: 18 }], ['c2w', 62, 118, 'wall', { mummy: 13 }], ['c2d', 68, 119, 'stand', { cobra: 3, mummy: 8 }],
      ['hall3', 85, 120.4, 'stand', { mummy: 16, priest: 2 }, 'leader'], ['hall3w', 75, 113, 'wall', { mummy: 2 }], ['hall3b', 91.5, 121, 'stand', { guard: 9, bow: 4 }], ['guardian', 90.5, 112.3, 'guard', { guardian: 1 }],
    ],
    way: [[18.5, 18.5], [31.5, 18.5], [31.5, 41.8], [60, 41.8], [67, 43.5], [74.5, 43.5], [80.6, 42], [80.6, 33], [80, 20], [80.6, 33], [80.6, 42], [74.5, 43.5], [65.2, 48.4], [65.4, 54], [65.4, 75], [36, 75.2], [25, 77], [23, 74.8], [23.2, 84], [23.2, 99], [35.6, 99], [23.2, 99], [23.2, 119.2], [72, 119.4], [82, 120], [87.4, 119], [88.4, 116], [88.4, 113], [85.5, 111.8], [85.5, 104], [88.5, 100]],
  },
];
/** Which of the ways is laid: 0, 1 or 2 (the bake sets it). */
export const LAYING = Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.WS_PYRAMID ?? 0);
export const LAY = WAYS[LAYING];
{
  // (no jar in the way in to its store: three tiles clear before the doorway)
  const n = LAY.rects.find((r) => r.name === 'neck')!;
  LAY.jars = LAY.jars.filter(([x, y]) => x < n.x - 3 || y < n.y - 3 || x >= n.x + n.w + 3 || y >= n.y + n.h + 3 || (n.w > n.h ? y < n.y || y >= n.y + n.h : x < n.x || x >= n.x + n.w));
}
export const { w: W, h: H, rects: RECTS, pits: PITS, ranks: RANKS, archers: ARCHERS, mirrors: MIRRORS_ON, plates: PLATES, blades: BLADES, stumps: STUMPS, paintings: PAINTINGS } = LAY;
export const BEAM_UP = 1.5;
/** The gold room's own (0, 0): where his throne stands. */
export const GOLD: readonly [number, number] = [LAY.last[0] + 11.5, LAY.last[1] - 16.5];
const GX = GOLD[0], GY = GOLD[1];
const inGold = (x: number, y: number): boolean => { const a = x - GX, b = y - GY; return a > -6.5 && b > -6.5 && a < 9.5 && b < 9.5; };
export const isPit = (x: number, y: number): boolean => PITS.some((p) => x >= p.x && y >= p.y && x < p.x + p.w && y < p.y + p.h);

const owner = new Int16Array(W * H).fill(-1);
RECTS.forEach((r, i) => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (owner[y * W + x] < 0) owner[y * W + x] = i; });
const goldTile = (x: number, y: number): boolean => {
  const a = x + 0.5 - GX, b = y + 0.5 - GY;
  return inGold(x + 0.5, y + 0.5) && a + b > -4.2 && !((a + b) * Math.SQRT1_2 < 2.3 && Math.abs(a - b) * Math.SQRT1_2 < 2.9);
};
/** Open ground: floor, or the pit in it. */
export const isOpen = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H && (owner[y * W + x] >= 0 || goldTile(x, y));
export const isFloor = (x: number, y: number): boolean => isOpen(x, y) && !isPit(x, y);
export const rectAt = (x: number, y: number): Rect | null => { const i = x < 0 || y < 0 || x >= W || y >= H ? -1 : owner[y * W + x]; return i < 0 ? null : RECTS[i]; };

const LOW = 0.42;
/** The door's own front: blocks among what stands, so that it can turn clear; no wall of the ground's there. */
export const FRONT = { x0: LAY.last[0] + 5, x1: LAY.last[0] + 18, y: LAY.last[1], door: [LAY.last[0] + 9, LAY.last[0] + 14] as const, high: 5.4, lintel: 3.3 } as const;
const heights = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  let h = 0;
  if (!isOpen(x, y) && !inGold(x + 0.5, y + 0.5)) {
    h = LOW;
    const behind = isOpen(x + 1, y) || isOpen(x, y + 1) || isOpen(x + 1, y + 1);
    if (behind && !(y >= FRONT.y - 8 && y < FRONT.y && x >= FRONT.x0 && x < FRONT.x1) && !(x + 1 > GX - 7.5 && x < GX + 10 && y > GY - 8 && y < GY + 9)) {
      // (standing this tall it covers what is up to TALL x SIGHT tiles behind it, along the line of sight)
      let hides = false;
      for (let k = 0; k <= TALL * SIGHT + 0.6 && !hides; k += 0.5) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (isOpen(Math.floor(x + a * 0.98 - k), Math.floor(y + b * 0.98 - k))) hides = true;
      if (!hides) h = TALL;
    }
  }
  heights[y * W + x] = h;
}
export const heightOf = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? LOW : heights[y * W + x]);
/** How far each tile is from floor, tiles. */
const away = new Float32Array(W * H).fill(99);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isOpen(x, y) || inGold(x + 0.5, y + 0.5)) for (let b = -9; b <= 9; b++) for (let a = -9; a <= 9; a++) {
  const i = (y + b) * W + x + a;
  if (x + a >= 0 && x + a < W && y + b >= 0 && y + b < H) away[i] = Math.min(away[i], Math.hypot(Math.max(0, Math.abs(a) - 0.5), Math.max(0, Math.abs(b) - 0.5)));
}
export const awayAt = (x: number, y: number): number => {
  const u = Math.max(0, Math.min(W - 1.01, x - 0.5)), v = Math.max(0, Math.min(H - 1.01, y - 0.5));
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * W + i;
  return (away[o] * (1 - a) + away[o + 1] * a) * (1 - b) + (away[o + W] * (1 - a) + away[o + W + 1] * a) * b;
};

// ---------------------------------------------------------------------------------------------------------------------------
// ITS WALLS, as runs of painted face; the piers that part them; who walks along them

export interface Run { wall: 'x' | 'y'; at: number; from: number; to: number; rect: Rect }
export const RUNS: Run[] = [];
{
  const add = (wall: 'x' | 'y', at: number, list: [number, Rect][]): void => {
    let s: [number, Rect] | null = null, was = -9;
    const end = (): void => { if (s && was + 1 - s[0] >= 3) RUNS.push({ wall, at, from: s[0], to: was + 1, rect: s[1] }); s = null; };
    for (const e of list) { if (s && (e[0] !== was + 1 || e[1] !== s[1])) end(); s ??= e; was = e[0]; }
    end();
  };
  for (let y = 1; y < H; y++) add('y', y, Array.from({ length: W }, (_, x) => x).filter((x) => rectAt(x, y) && !isFloor(x, y - 1) && heightOf(x, y - 1) === TALL).map((x) => [x, rectAt(x, y)!]));
  for (let x = 1; x < W; x++) add('x', x, Array.from({ length: H }, (_, y) => y).filter((y) => rectAt(x, y) && !isFloor(x - 1, y) && heightOf(x - 1, y) === TALL).map((y) => [y, rectAt(x, y)!]));
}
/** (a pier stands at each end of a wall, and every thirteen tiles, but never before a painting) */
export const PIERS: { wall: 'x' | 'y'; at: number; along: number }[] = RUNS.flatMap((r) => {
  const n = Math.max(1, Math.round((r.to - r.from) / 13));
  return Array.from({ length: n + 1 }, (_, i) => ({ wall: r.wall, at: r.at, along: i === 0 ? r.from + 0.45 : i === n ? r.to - 0.45 : r.from + ((r.to - r.from) * i) / n }));
}).filter((p) => !PAINTINGS.some((q) => q.wall === p.wall && q.at === p.at && p.along > q.from - 0.5 && p.along < q.from + q.wide + 0.5) && !(p.wall === 'x' && p.at === ARCHERS.at && ARCHERS.along.some((v) => Math.abs(v - p.along) < 1.4)));
/** Those who are alive: the guards who step down, `guard0` to `guard15`, no two alike in one rank; the archers `bow0` to `bow3`. */
export interface Figure { k: string; wall: 'x' | 'y'; along: number; at: number; dir: 1 | -1; pack: string; up: number }
export const FIGURES_ON: Figure[] = [];
{
  let first = 0;
  for (const r of RUNS) {
    const piers = PIERS.filter((p) => p.wall === r.wall && p.at === r.at).map((p) => p.along);
    for (const k of RANKS.filter((v) => v.wall === r.wall && v.at === r.at && v.from < r.to && v.to > r.from)) {
      let a = Math.max(r.from + 1.7, k.from), n = 0;
      while (n < k.n && a < r.to - 1.4 && a <= k.to) {
        const pier = piers.find((p) => Math.abs(p - a) < 1.15);
        if (pier !== undefined) { a = pier + 1.16; continue; }
        // (sixteen of them, taken seven apart, so that neighbours are never near kin; each rank begins with another)
        FIGURES_ON.push({ k: `guard${(first + n * 7) % 16}`, wall: r.wall, along: a, at: r.at, dir: r.rect.dir, pack: k.pack, up: FIG_UP });
        n++; a += 1.24;
      }
      // (a rank is as many as its stretch has room for)
      if (((k.n = n), n < 1)) throw new Error(`rank ${k.pack}: no room`);
      first += 5;
    }
    if (r.wall === 'x' && r.at === ARCHERS.at) ARCHERS.along.forEach((v, i) => { if (v > r.from && v < r.to) FIGURES_ON.push({ k: `bow${i}`, wall: r.wall, along: v, at: r.at, dir: -1, pack: 'archers', up: FIG_UP }); });
  }
  // THE GOLD ROOM'S, a low one and a high one a side, all turned to the throne
  const G = (s: string, wall: 'x' | 'y', up: number): Painting => ({ ...on(s, wall, wall === 'y' ? GY - 6.5 : GX - 6.5, (wall === 'y' ? GX : GY) + 2.3, 'door'), up });
  PAINTINGS.push(G('gifts', 'y', FIG_UP), G('hours', 'y', 3.36), G('lioness', 'x', FIG_UP), G('nightboat', 'x', 3.36));
}
/** WHERE THERE IS PLASTER on the walls: the stretches that are painted, and how. (Behind the seated kings there is none: bare stone.) */
export interface Patch { wall: 'x' | 'y'; at: number; from: number; to: number; how: 'full' | 'begun' }
export const PATCHES: Patch[] = [
  ...PAINTINGS.filter((p) => p.at !== GY - 6.5 && p.at !== GX - 6.5).map((p): Patch => ({ wall: p.wall, at: p.at, from: p.from - 0.5, to: p.from + p.wide + 0.5, how: p.s.endsWith('_begun') ? 'begun' : 'full' })),
  ...[...RANKS.map((k) => k.pack), 'archers'].map((name): Patch => {
    const l = FIGURES_ON.filter((f) => f.pack === name), a = l.map((f) => f.along);
    return { wall: l[0].wall, at: l[0].at, from: Math.min(...a) - 1, to: Math.max(...a) + 1, how: 'full' };
  }),
];
for (const p of PATCHES) for (const r of RUNS) if (r.wall === p.wall && r.at === p.at && p.from < r.to && p.to > r.from) { if (p.from - r.from < 1.4) p.from = r.from - 1; if (r.to - p.to < 1.4) p.to = r.to + 1; }

// ---------------------------------------------------------------------------------------------------------------------------
// WHAT EACH DOT IS

/** The colours there are: a dot's stuff is its number here. */
export const STUFF: string[] = [
  PAINT.plaster, PAINT.white, PAINT.line, PAINT.lapis, PAINT.ochre, PAINT.green, PAINT.gold, '#d9a860', '#a88358', '#b08a5c', '#8a4a22', '#f4bc4a', '#dc9a34', '#7c6058', '#8a6a58', '#c8a26a', '#d6a765', '#7a5a48', '#b8906a', '#a27c5c', '#3a3f8c', '#2e2f70', '#c88034',
  RIVER.deep, RIVER.light, RIVER.stone, RIVER.reed, RIVER.leaf, RIVER.earth, RIVER.bark,
];
const VOID = 31;
/** The colours' nine tones, a row each (32 rows; the last the dark beyond everything). */
/** THE HALF LIGHT IN HERE IS BLUE AND VIOLET, and what the sun lies on is gold: a colour as it is under each of nine lights. (The two waters
 * have their own: lapis, never cyan; near one another in the half light, so that a fight on them is calm; where the beam lies on them the lines burn gold.) */
const LIGHTS: readonly (readonly [number, number, number])[] = [[0.13, 0.14, 0.30], [0.2, 0.2, 0.42], [0.3, 0.29, 0.55], [0.44, 0.42, 0.7], [0.68, 0.64, 0.84], [1, 0.97, 0.94]];
const HAZE: readonly number[] = [0.34, 0.28, 0.22, 0.16, 0.08, 0];
const rgbOf = (c: string): RGB => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as unknown as RGB;
/** (stone and sand lose their brown first: how much more of the blue there is in their shade) */
const COLD: Record<string, number> = { '#b08a5c': 2.1, '#a88358': 2.1, '#7c6058': 2.6, '#8a6a58': 2.4, '#d6a765': 1.5, '#c8a26a': 1.8, '#7a5a48': 2.2, '#b8906a': 2, '#a27c5c': 2, '#8a4a22': 1.3, '#9a4a30': 1.3 };
const under = (c: string): RGB[] => {
  const b = rgbOf(c), to = (a: RGB, w: RGB, k: number): RGB => a.map((v, i) => Math.round(Math.min(255, v + (w[i] - v) * k))) as unknown as RGB;
  return [...LIGHTS.map((l, i) => to(b.map((v, j) => v * l[j]) as unknown as RGB, c === '#7c6058' ? [30, 30, 70] : [58, 54, 124], Math.min(0.9, HAZE[i] * (COLD[c] ?? 1)))), to(b, [255, 214, 130], 0.34), to(b, [255, 230, 160], 0.62), to(b, [255, 246, 212], 0.86)];
};
const WATERS: Record<string, string[]> = {
  [RIVER.deep]: ['#151942', '#1a205a', '#1e2971', '#243688', '#2c43a0', '#2d4bb2', '#3658c8', '#4068e0', '#7492f4'],
  [RIVER.light]: ['#1b1f4d', '#222a68', '#2b3785', '#3648a2', '#445abd', '#6078dc', '#d8a45c', '#ffcb5e', '#ffefb4'],
};
export const NIGHT = '#1b1b42';
export const TONES: RGB[][] = Array.from({ length: 32 }, (_, i) => (i >= STUFF.length ? Array(9).fill(rgbOf(NIGHT)) : WATERS[STUFF[i]] ? WATERS[STUFF[i]].map(rgbOf) : under(STUFF[i])));
export type Dot = readonly [stuff: number, light: number, high: number, faces: 0 | 1 | 2 | 3];
const nothing: Dot = [VOID, 0, 0, 0];
const dot = (c: string, v: number, z: number, f: 0 | 1 | 2 | 3): Dot => {
  const i = STUFF.indexOf(c);
  if (i < 0) throw new Error(`no stuff ${c}`);
  return [i, Math.max(0, Math.min(8, v)), z, f];
};
const DIM: Record<Skin, number> = { bare: 2.6, paint: 2.5, rich: 2.5, gold: 2.4 };

const goldBlocks: Block[] = GOLDROOM.blocks.filter((b) => !b.free && b.mat !== 'mass' && !(b.mat === 'goldwall' && !b.u));
goldBlocks.push(box('goldwall', -8, -6.5, -9, 9.5, 0, 7.3, { face: 0 }), box('goldwall', -9, 9.5, -8, -6.5, 0, 7.3, { face: 1 }));
/** What stands in the lanes and belongs to the ground: the piers, the stairs he comes down. */
const extra: Block[] = [
  ...PIERS.map((p) => (p.wall === 'y' ? box('frame', p.along - 0.45, p.along + 0.45, p.at, p.at + 0.26, 0, TALL) : box('frame', p.at, p.at + 0.26, p.along - 0.45, p.along + 0.45, 0, TALL))),
  ...Array.from({ length: 9 }, (_, i) => box('stone', 9, 16.4 - i * 0.42, 16, 21, 0, 0.26 * (i + 1))),
];
const bins = new Map<number, Block[]>();
for (const b of extra) {
  // (each kept by the floor it can cover: its own and what its height hides, up the picture)
  for (let y = Math.floor(b.c[1] - b.r - 6); y <= b.c[1] + b.r + 1; y++) for (let x = Math.floor(b.c[0] - b.r - 6); x <= b.c[0] + b.r + 1; x++) {
    const k = y * 512 + x;
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k)!.push(b);
  }
}
const none: Block[] = [];
/** THE RIVER ITSELF, and the lamps. */
export const FLOW: River = river({ W, H, rects: RECTS, floor: isFloor, runs: RUNS, piers: PIERS, mirrors: MIRRORS_ON, statues: LAY.statues, way: LAY.way, traps: [...PLATES.map((p) => [p.x + p.w / 2, p.y + p.h / 2] as const), ...BLADES.map((b) => [b.x, b.y] as const)] });

export function dotAt(px: number, py: number): Dot {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  // THE GOLD ROOM first: its walls are higher than the rest
  let best: Met = { b: null, x: X, y: Y, z: 0, n: [0, 0, 1], pl: -1 };
  let gold = false;
  if (X > GX - 18 && X < GX + 10 && Y > GY - 18 && Y < GY + 10) {
    const m = meet(X - GX, Y - GY, goldBlocks);
    if (m.b) (best = m), (gold = true);
  }
  const m2 = meet(X, Y, bins.get(Math.floor(Y) * 512 + Math.floor(X)) ?? none);
  if (m2.b && m2.z > best.z) (best = m2), (gold = false);
  // THE TILES, from the top down
  let z = TALL;
  let tx = Math.floor(X + z * SIGHT), ty = Math.floor(Y + z * SIGHT);
  let from: 0 | 1 | 2 = 0;
  for (let i = 0; i < 40; i++) {
    const h = heightOf(tx, ty);
    if (h >= z && z > best.z) return wallDot(X, Y, z, tx, ty, from);
    const zx = (tx - X) / SIGHT, zy = (ty - Y) / SIGHT;
    const next = Math.max(zx, zy, 0);
    if (h > next && h > best.z) return wallDot(X, Y, h, tx, ty, 0);
    if (next <= 0 || next <= best.z) break;
    if (zx > zy) tx--, (from = 2);
    else ty--, (from = 1);
    z = next;
  }
  if (best.b) return blockDot(best, gold);
  return floorDot(X, Y, px, py);
}
function blockDot(m: Met, gold: boolean): Dot {
  const { n, z, b } = m;
  const f = n[2] > 0.5 ? 0 : b!.u && Math.abs(n[0] - n[1]) < 0.2 ? 3 : Math.abs(n[1]) > Math.abs(n[0]) ? 1 : 2;
  if (gold && (b!.mat === 'goldwall') && n[2] > 0.9) return massDot(m.x + GX, m.y + GY, z);
  if (b!.face !== undefined && Math.abs(n[b!.face]) < 0.5) return dot('#7c6058', 0.9 - z * 0.12 + (courses(m.x + m.y, z, 0.6, 1.4, 94).joint ? -0.6 : 0), z, 0);
  const [c, k] = stuff(m);
  const foot = z < 0.35 && f ? -0.7 * (1 - z / 0.35) : 0;
  const up = gold ? Math.max(0, (z - 4.8) / 2.5) * 1.1 : Math.max(0, (z - 3.2) / 1.4) * 1.0;
  return dot(c, DIM[gold ? 'gold' : 'paint'] + (f === 1 ? 0.55 : f === 2 ? -0.3 : 0.3) + k + foot - up + (gold ? 0 : FLOW.lamp(m.x, m.y, z, f === 3 ? 0 : f)), z, f);
}
function massDot(x: number, y: number, z: number): Dot {
  const far = awayAt(x, y);
  if (far > 8.2) return nothing;
  const row = Math.floor(y / 1.25);
  const q = x / 1.9 + rnd(row, 2, 81), i = Math.floor(q);
  const j = Math.min((q - i) * 1.9, (y / 1.25 - row) * 1.25) * 32;
  const v = 1.75 - far * 0.21 + (z < 1 && far < 0.3 ? 0.9 : 0) + (j < 1.3 ? -0.8 : (rnd(row, i, 82) - 0.5) * 0.4) - (z > 1 ? 0.5 : 0);
  return v < 0.12 ? nothing : dot('#7c6058', v, z, 0);
}
/** A WALL OF THE LANES: painted plaster where something is painted, its edge broken off all round; else the stone that was under it, blocks
 * of it, black with the smoke of lamps here and there, a rag of plaster still on it. */
function onWall(wall: 'x' | 'y', at: number, along: number, a: number, z: number): Paint {
  let best = -99, how: Patch['how'] = 'full';
  for (const p of PATCHES) if (p.wall === wall && p.at === at) { const d = Math.min(along - p.from, p.to - along); if (d > best) (best = d), (how = p.how); }
  const rag = 1.1 * (vn(a * 1.3, z * 1.3, 161) - 0.5) + 0.5 * (vn(a * 4, z * 4, 162) - 0.5);
  const d = best + rag;
  if (d > 0) {
    if (d < 0.05) return [PAINT.line, -0.6];
    if (d < 0.11) return [PAINT.white, 0.6];
    if (how !== 'begun') return mural(a, z, TALL);
    // (smoothed and white, its borders only ruled in red)
    const w = 0.22 * (vn(a * 2.2, z * 2.2, 67) - 0.5);
    if ([0.5, 0.6, TALL - 1.02, TALL - 0.4].some((q) => Math.abs(z - q) < 0.02) || (z < 0.5 && Math.abs(((a * 32) % 24 + 24) % 24) < 1)) return [PAINT.ochre, w - 0.2];
    return z > TALL - 0.25 ? ['#b08a5c', courses(a, z, 0.4, 1.6, 68).joint ? -1.5 : 0] : [PAINT.plaster, w];
  }
  // (what fell lies open: courses of stone)
  const c = courses(a, z, 0.75, 1.9, 163);
  const old = vn(a * 0.5 + 3, z * 0.8, 164) + 0.35 * (vn(a * 3.5, z * 3.5, 165) - 0.5);
  // (fewer and smaller the nearer they are to what still holds)
  const need = 0.86 + 0.5 * Math.max(0, Math.min(1, (best + 3.4) / 2.4));
  if (old > need) return old < need + 0.015 ? [PAINT.line, -0.7] : [PAINT.plaster, -0.5 + 0.3 * (vn(a * 5, z * 5, 166) - 0.5)];
  // (soot: a tongue of it up the wall, over where a lamp stood)
  const lamp = Math.floor(a / 6.5), la = (lamp + 0.2 + 0.6 * rnd(lamp, at, 167)) * 6.5;
  const soot = rnd(lamp, at, 168) < 0.55 && z > 1 ? Math.max(0, 1 - Math.abs(a - la) / (0.25 + (z - 1) * 0.33)) * Math.min(1, (z - 1) * 1.2) * (0.7 + 0.5 * vn(a * 3, z * 2, 169)) : 0;
  return [rnd(Math.floor(z / 0.75), Math.floor(a / 3), 170) < 0.25 ? '#a88358' : '#b08a5c', (c.joint ? -1.4 : c.edge ? 0.45 : c.k * 0.8 + 0.2 * (vn(a * 3, z * 3, 171) - 0.5)) - soot * 1.5];
}
function wallDot(X: number, Y: number, z: number, tx: number, ty: number, from: 0 | 1 | 2): Dot {
  const x = X + z * SIGHT, y = Y + z * SIGHT;
  if (from === 0) return massDot(x, y, z);
  const h = heightOf(tx, ty);
  if (h < 1) return awayAt(x, y) > 1.4 ? massDot(x, y, z) : dot('#8a6a58', 1.4 + (from === 1 ? 0.3 : -0.2), z, 0);
  // (`from`: 1, its face down and left; 2, its face down and right)
  const r = from === 1 ? rectAt(tx, ty + 1) : rectAt(tx + 1, ty);
  if (!r) return dot('#7c6058', 0.9 - z * 0.12 + (courses(from === 1 ? x : -y, z, 0.6, 1.4, 94).joint ? -0.6 : 0), z, 0);
  const a = from === 1 ? x : -y;
  let p: Paint;
  const wall = from === 1 ? 'y' : 'x', at = from === 1 ? ty + 1 : tx + 1, along = from === 1 ? x : y;
  if (r.skin === 'bare' && !PATCHES.some((q) => q.wall === wall && q.at === at && along > q.from - 0.9 && along < q.to + 0.9)) {
    // BARE STONE, and the lines the painters had begun to snap on it
    const c = courses(a, z, 0.75, 1.9, 131);
    p = ['#b08a5c', c.joint ? -1.5 : c.edge ? 0.5 : c.k * 0.9 + 0.12 * (vn(a * 3, z * 3, 132) - 0.5)];
    if (!c.joint && (Math.abs(z - 0.6) < 0.025 || Math.abs(z - 3.45) < 0.025) && vn(a * 0.7, z, 133) > 0.35) p = [PAINT.ochre, -0.2];
  } else {
    p = onWall(wall, at, along, a, z);
    // (deeper in, the rags of plaster left between them are gilded; never under those who are painted: they would drown in it)
    if (r.skin !== 'paint' && p[0] === PAINT.plaster && !PATCHES.some((q) => q.wall === wall && q.at === at && along > q.from - 0.7 && along < q.to + 0.7)) p = ['#dc9a34', p[1] + 0.6];
  }
  const foot = z < 0.35 ? -0.8 * (1 - z / 0.35) : 0;
  const s = FLOW.slot(wall, at, along, z);
  if (s) return s === 1 ? dot(PAINT.white, 8, 0, 0) : dot('#b08a5c', DIM[r.skin] + 1.6, z, from);
  return dot(p[0], DIM[r.skin] + (from === 1 ? 0.55 : -0.3) + p[1] + foot - Math.max(0, (z - 3.2) / 1.4) * 0.8 + FLOW.lamp(x, y, z, from), z, from);
}
/** THE PIT: the line of sight goes on down past the floor, to the far side's face, courses of stone falling into the dark. */
function pitDot(x: number, y: number): Dot {
  const p = PITS.find((q) => x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h)!;
  const dx = (x - p.x) / SIGHT, dy = (y - p.y) / SIGHT;
  const down = Math.min(dx, dy);
  const f = dy < dx ? 1 : 2;
  if (down > 5) return nothing;
  const along = f === 1 ? x - down * SIGHT : -(y - down * SIGHT);
  const c = courses(along, 40 - down, 0.75, 1.9, 151);
  if (down < 0.12) return dot('#b8906a', 3.4, 0, 0);
  const v = (f === 1 ? 2.6 : 1.8) - down * 0.62 + (c.joint ? -0.9 : c.k * 0.5);
  return v < 0.1 ? nothing : dot(down < 0.5 ? PAINT.ochre : '#b08a5c', v, 0, f);
}
function floorDot(x: number, y: number, px: number, py: number): Dot {
  if (isPit(x, y)) return pitDot(x, y);
  const tx = Math.floor(x), ty = Math.floor(y);
  const r = rectAt(tx, ty);
  const gold = !r || r.skin === 'gold';
  if (!r && !inGold(x, y)) return massDot(x, y, 0);
  // (the shade at the foot of what stands: every tall wall behind it)
  const nearWall = Math.min(isFloor(tx, ty - 1) || (gold && !r) ? 1 : y - ty, isFloor(tx - 1, ty) || (gold && !r) ? 1 : x - tx);
  const base = DIM[gold ? 'gold' : r!.skin] + 0.2 - (gold && nearWall < 0.22 ? 0.7 * (1 - nearWall / 0.22) : 0);
  if (gold) {
    const X = x - GX, Y = y - GY, w = 1.55;
    const fx = Math.abs(X / w - Math.round(X / w)) * w * 32, fy = Math.abs(Y / w - Math.round(Y / w)) * w * 32;
    const d = Math.hypot(X - 3.1, Y - 3.1);
    const ray = Math.abs(((Math.atan2(Y - 3.1, X - 3.1) / Math.PI) * 12 + 48) % 2 - 1);
    const inlay = !r && d < 2.6 ? Math.abs(d - 2.5) < 0.07 || Math.abs(d - 2.3) < 0.03 || Math.abs(d - 1.1) < 0.06 || d < 0.75 || (d > 1.2 && d < 1.2 + ray && ray > 0.35) : Math.min(fx, fy) < 1.15;
    if (inlay) return dot(PAINT.gold, base + 0.3 + 0.5 * (vn(X * 5, Y * 5, 95) - 0.5), 0, 0);
    // (polished: every fourth dot of it shows what stands behind it, upside down)
    if (!r && (px & 1) === 0 && (py & 1) === 0) {
      const back = Math.min(x - (GX - 6.5), y - (GY - 6.5));
      if (back < 3.2) return dot('#dc9a34', base - 0.5 - back * 0.45, 0, 0);
    }
    return dot((Math.floor(X / w + 0.5) + Math.floor(Y / w + 0.5)) & 1 ? '#3a3f8c' : '#2e2f70', base - 0.4 + 0.3 * (vn(X * 3, Y * 3, 96) - 0.5), 0, 0);
  }
  // THE TRAPS SHOW IN THE FLOOR: plates, red-rimmed, each with its holes; the long slot under a blade
  for (const q of PLATES) if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) {
    const u = x - tx, v = y - ty, e = Math.min(u, v, 1 - u, 1 - v) * 32;
    if (e < 1.4) return dot(PAINT.line, base - 1.2, 0, 0);
    if (e < 4) return dot(PAINT.ochre, base + 0.4, 0, 0);
    if ([[0.3, 0.3], [0.7, 0.3], [0.5, 0.5], [0.3, 0.7], [0.7, 0.7]].some(([a, b]) => Math.hypot(u - a, v - b) < 0.075)) return dot(PAINT.line, base - 1.7, 0, 0);
    return dot('#c8a26a', base + 0.1 + 0.3 * (vn(x * 4, y * 4, 141) - 0.5), 0, 0);
  }
  for (const q of BLADES) if (Math.abs(x - q.x) < 0.32 && Math.abs(y - q.y) < q.reach) {
    const e = Math.abs(x - q.x);
    if (e < 0.09) return dot(PAINT.line, base - 1.8, 0, 0);
    if (e < 0.14) return dot('#c8a26a', base + 0.9, 0, 0);
    return dot((Math.floor(y * 2.5) & 1) === 0 ? PAINT.ochre : '#c8a26a', base + 0.1, 0, 0);
  }
  // (the pit's rim: a worn painted kerb round it)
  for (const p of PITS) {
    const e = Math.max(p.x - x, x - p.x - p.w, p.y - y, y - p.y - p.h);
    if (e < 0.36) return e < 0.05 || e > 0.31 ? dot(PAINT.line, base - 1, 0, 0) : dot(Math.floor((x + y) * 1.6) & 1 ? PAINT.ochre : '#c8a26a', base + 0.3 + 0.4 * (vn(x * 4, y * 4, 142) - 0.5), 0, 0);
  }
  const [c, k] = FLOW.at(x, y);
  return dot(c, base + 0.35 + k + FLOW.lamp(x, y, 0, 0), 0, 0);
}

/** THE DOOR OF THE GOLD ROOM'S FRONT: `leaf`, the two halves of the door itself; else what stands round it, the sun's disc over it. */
export function frontDot(px: number, py: number, leaf: 0 | 1 | 2): { d: Dot; at: number } | null {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  const { x0, x1, y, door, high, lintel } = FRONT;
  const mid = (door[0] + door[1]) / 2;
  const bs = leaf ? [box('gold', leaf === 1 ? door[0] : mid, leaf === 1 ? mid : door[1], y - 0.62, y - 0.38, 0, lintel)] : [box('goldwall', x0, door[0], y - 1, y, 0, high), box('goldwall', door[1], x1, y - 1, y, 0, high), box('goldwall', door[0], door[1], y - 1, y, lintel, high)];
  const m = meet(X, Y, bs);
  if (!m.b) return null;
  const f = m.n[2] > 0.5 ? 0 : Math.abs(m.n[1]) > 0.5 ? 1 : 2;
  const { x, z } = m;
  const at = Math.floor(x) + 0.5 + y;
  if (f === 0) return { d: massDot(x, m.y, z), at };
  const v = 2.45 + (f === 1 ? 0.55 : -0.5);
  if (f === 2) return { d: dot('#8a4a22', v - 0.4, z, 2), at };
  if (leaf) {
    // (its two halves: rows of round bosses, a bar of blue, the sun cut in two by the gap)
    const s = Math.hypot(x - mid, z - 1.9);
    const gap = Math.abs(x - mid) * 32;
    if (gap < 1.2) return { d: dot(PAINT.line, v - 1.6, z, 1), at };
    if (s < 0.75) return { d: dot(PAINT.ochre, v + 0.2, z, 1), at };
    if (s < 0.86) return { d: dot(PAINT.line, v, z, 1), at };
    if (Math.abs(z - 0.35) < 0.12 || Math.abs(z - 3.05) < 0.1) return { d: dot(PAINT.lapis, v, z, 1), at };
    const bu = ((x * 2.5) % 1 + 1) % 1 - 0.5, bz = ((z * 2.5) % 1) - 0.5;
    const e = Math.hypot(bu, bz);
    return { d: dot(PAINT.gold, v + (e < 0.2 ? 0.9 : e < 0.28 ? -1.1 : 0.1), z, 1), at };
  }
  const s = Math.hypot(x - mid, (z - 4.35) * 1.0);
  if (s < 0.62) return { d: dot(PAINT.white, v - 0.6, z, 1), at };
  if (s < 0.74) return { d: dot(PAINT.line, v, z, 1), at };
  if (s < 0.95) return { d: dot(PAINT.gold, v + 0.8, z, 1), at };
  if (s < 1.02) return { d: dot(PAINT.line, v, z, 1), at };
  // (wings of the four colours to either side of it)
  const wx = Math.abs(x - mid), wing = 4.4 + 0.35 * Math.sin(wx * 1.1);
  if (wx < 3.4 && Math.abs(z - wing) < 0.42 - wx * 0.07) return { d: dot([PAINT.lapis, PAINT.gold, PAINT.ochre, PAINT.gold][Math.floor(wx * 5) % 4], v + 0.2, z, 1), at };
  const edge = Math.min(Math.abs(x - door[0]), Math.abs(x - door[1]));
  if (edge < 0.42 && z < lintel + 0.4) return { d: dot(Math.floor(z * 2.6) % 2 ? PAINT.lapis : PAINT.ochre, v, z, 1), at };
  if (z > lintel && z < lintel + 0.34) return { d: dot(PAINT.lapis, v, z, 1), at };
  const [c, k] = stuff(m);
  return { d: dot(c, v + k * 0.8, z, 1), at };
}
/** What stands free and hides little: a stump of a painted column. */
export const stumpBlock = (x: number, y: number, h: number): Block[] => [round('gold', x, y, 0.62, 0.62, 0, 0.18), round('gold', x, y, 0.5, 0.47, 0.18, h)];
export { DAIS, TALL, facing };
export function blocksDot(px: number, py: number, bs: Block[]): Dot | null {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const m = meet((a + b) / 2, (b - a) / 2, bs);
  if (!m.b) return null;
  const f = m.n[2] > 0.5 ? 0 : Math.abs(m.n[1]) > Math.abs(m.n[0]) ? 1 : 2;
  const [c, k] = stuff(m);
  return dot(c, 2.4 + 0.9 * (m.n[1] - m.n[0]) * 0.7 + (f ? 0 : 0.5) + k, m.z, f);
}

/** The disc over the door, blazing: what of the front's face is lit gold (or null). `x`, `z`: where on that face. */
export const discAt = (x: number, z: number): readonly number[] | null => {
  const mid = (FRONT.door[0] + FRONT.door[1]) / 2;
  const a = x - mid, b = z - 4.35, s = Math.hypot(a, b);
  if (s < 0.5) return [255, 253, 236];
  if (s < 0.68) return [255, 236, 150];
  if (s < 0.95) return [255, 206, 84];
  if (s < 1.02) return [120, 54, 30];
  // (its wings take fire from it)
  const wx = Math.abs(a), wing = 4.4 + 0.35 * Math.sin(wx * 1.1);
  if (wx < 3.4 && Math.abs(z - wing) < 0.42 - wx * 0.07) return Math.floor(wx * 5) % 2 ? [255, 214, 110] : [240, 150, 52];
  return null;
};
