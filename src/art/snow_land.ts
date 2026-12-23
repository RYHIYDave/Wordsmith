// THE BATTLE THAT STOPPED AS A FLOOR: where everything is. All of it in picture pixels as the game's screen has them (a tile 64 x 32: X to
// the right, Y down), from numbers alone; tools/godot_snow_battle.ts bakes it.
//   THE WAY runs to the right and climbs (as the army charges); over it, up the screen, a low RIDGE of snow, and past that only the
//   backdrop; under it a drifted BANK. Between them 12 to 22 tiles of open snow.
import { hash } from './snow_kit';
import { vn } from './snow_battle';

/** Where the way begins, tiles; how long it is, picture pixels across. */
export const FROM = { x: 16, y: 262 } as const;
export const LONG = 10400;
export const GRID = { w: 128, h: 284 } as const;
export const SX = (FROM.x - FROM.y) * 32;
export const SY = (FROM.x + FROM.y) * 16;
export const toTile = (X: number, Y: number): [number, number] => [(X / 32 + Y / 16) / 2, (Y / 16 - X / 32) / 2];
/** How far the way climbs for every pixel it goes across. */
export const RISE = -0.2;
const gauss = (u: number, c: number, s: number): number => Math.exp(-(((u - c) / s) ** 2));
/** The way's middle at `u` pixels along (Y, in the picture). */
export const wayY = (u: number): number => SY + RISE * u + 72 * Math.sin((u / 2600) * 2 * Math.PI) + 9 * Math.sin(u / 340 + 1.3);
/** WHERE THE LAND OPENS and the mountain stands over the ridge: at the start, three times on the way, and over the last field. */
export const VIEWS = [0, 2600, 5200, 7800, LONG - 100] as const;
/** THE NARROW PLACE: a drift from the ridge and one from the bank leave a street between them, where the shield wall stands across the way. */
export const NARROW = { u: 4120, half: 150 } as const;
const pinch = (u: number): number => gauss(u, NARROW.u, NARROW.half);
export const ridgeOf = (u: number): number => wayY(u) - (228 - 118 * pinch(u) - 140 * Math.max(...VIEWS.map((c) => gauss(u, c, c === VIEWS[4] ? 900 : 620)))) + 9 * (vn(u / 46, 1, 5) - 0.5) + 5 * Math.sin(u / 60);
export const bankOf = (u: number): number => wayY(u) + 205 - 82 * pinch(u) + 52 * Math.sin(u / 1150 + 2) + 90 * gauss(u, LONG - 500, 800) + 12 * (vn(u / 60, 2, 5) - 0.5);
/** Is a place of the picture open snow? `r` pixels in from its edges. */
export function open(X: number, Y: number, r = 0): boolean {
  const u = X - SX;
  return u > 40 + r && u < LONG - 40 - r && Y > ridgeOf(u) + 13 + r * 0.5 && Y < bankOf(u) - 4 - r * 0.5;
}
export const at = (u: number, v = 0): [number, number] => [SX + u, wayY(u) + v];

/** THE PACKS: how far along, how far under the way (up is less), how many to a rank, ranks; and the shout its officer froze in. */
export type Order = 'CHARGE' | 'SHOOT' | 'HALT';
export interface Pack { u: number; v: number; n: number; ranks: number; shout?: Order }
export const PACKS: readonly Pack[] = [
  { u: 620, v: 6, n: 4, ranks: 3 }, { u: 1060, v: 66, n: 4, ranks: 3 }, { u: 1480, v: -52, n: 6, ranks: 4, shout: 'CHARGE' }, { u: 1960, v: 70, n: 3, ranks: 3 },
  { u: 2720, v: 30, n: 5, ranks: 3 }, { u: 3120, v: 40, n: 5, ranks: 3, shout: 'SHOOT' }, { u: 3700, v: 20, n: 5, ranks: 3, shout: 'HALT' },
  { u: 4460, v: -40, n: 5, ranks: 3 }, { u: 4840, v: 84, n: 5, ranks: 3, shout: 'CHARGE' }, { u: 5660, v: 60, n: 6, ranks: 3, shout: 'SHOOT' },
  { u: 6060, v: -76, n: 5, ranks: 3 }, { u: 6480, v: 60, n: 5, ranks: 3 }, { u: 7340, v: 40, n: 6, ranks: 3, shout: 'HALT' },
  { u: 7800, v: 96, n: 4, ranks: 3 }, { u: 8160, v: 50, n: 6, ranks: 3, shout: 'SHOOT' }, { u: 8560, v: -96, n: 5, ranks: 2 }, { u: 9080, v: 70, n: 6, ranks: 3, shout: 'CHARGE' }, { u: 9480, v: -10, n: 5, ranks: 4 },
];
/** THE FIVE OTHERS, one after another as the way teaches them: alone each at first, then two kinds together, then all of them once. */
export type Folk = 'half' | 'xbow' | 'wall' | 'high' | 'engine';
export const FOLK: readonly { k: Folk; u: number; v: number }[] = [
  // (sliding down the frozen brook at him)
  { k: 'half', u: 2330, v: -64 }, { k: 'half', u: 2450, v: 46 },
  // (behind a rank of spears)
  { k: 'xbow', u: 3370, v: -66 }, { k: 'xbow', u: 3400, v: 26 }, { k: 'xbow', u: 3350, v: 104 },
  { k: 'wall', u: NARROW.u + 20, v: 10 },
  // (up out of the second brook's bank)
  { k: 'high', u: 5290, v: 0 },
  // (on the rise under the ridge)
  { k: 'engine', u: 7010, v: -118 },
  // (two kinds together: the wall before, the crossbows behind it; and those who slide, about the horse)
  { k: 'wall', u: 7640, v: 0 }, { k: 'xbow', u: 7800, v: -50 }, { k: 'xbow', u: 7800, v: 60 },
  { k: 'high', u: 8400, v: 70 }, { k: 'half', u: 8330, v: -70 },
  // (all of them, strung out along the way)
  { k: 'half', u: 8680, v: 60 }, { k: 'wall', u: 8790, v: -30 }, { k: 'xbow', u: 9000, v: 116 }, { k: 'xbow', u: 8880, v: -120 }, { k: 'high', u: 8990, v: 20 }, { k: 'engine', u: 9110, v: -120 },
];
/** THE ARROWS' SWARMS: over where, how many. */
export const SWARMS: readonly { u: number; v: number; n: number }[] = [
  { u: 420, v: -10, n: 40 }, { u: 1760, v: 30, n: 34 }, { u: 3080, v: 0, n: 40 }, { u: 4060, v: -20, n: 30 }, { u: 4900, v: 40, n: 34 }, { u: 5760, v: -10, n: 40 }, { u: 7100, v: 10, n: 34 }, { u: 8330, v: 0, n: 40 }, { u: 9300, v: 20, n: 34 },
];
/** What lies on the snow: [what, along, under the way]. */
export const THINGS: readonly (readonly ['cart' | 'cart2' | 'fallen' | 'fallen2' | 'gallop' | 'rearing' | 'standard' | 'standard2', number, number])[] = [
  ['fallen', 250, 118], ['cart', 860, -120], ['standard', 1660, 130], ['gallop', 1840, -110], ['cart2', 2300, 130], ['rearing', 2790, -40], ['standard2', 3260, -40], ['fallen2', 3640, 120], ['cart', 4120, 116], ['gallop', 4560, 20],
  ['standard', 4900, -70], ['fallen', 5420, -96], ['rearing', 5890, 110], ['cart2', 6270, 126], ['standard2', 6760, -130], ['fallen2', 7180, -110], ['gallop', 7560, -36], ['cart', 8010, 124], ['standard', 8480, -30], ['rearing', 8900, 96], ['fallen', 9420, 120], ['standard2', 9700, -70],
];
const CHEST_AT: readonly (readonly [number, number])[] = [[980, 150], [2180, -140], [3500, 150], [4480, 140], [5560, 150], [6880, 130], [8120, -130], [9500, 140]];
/** (as near the edge as the snow is open) */
export const CHESTS: readonly (readonly [number, number])[] = CHEST_AT.map(([u, v]) => { let k = v; while (!open(...at(u, k), 26)) k *= 0.95; return [u, k]; });
/** THE BROOK, frozen: it comes down from the ridge and goes under the bank, twice. */
export const BROOKS: readonly { u: number; lean: number; w: number }[] = [{ u: 2360, lean: 0.9, w: 46 }, { u: 5180, lean: -0.7, w: 54 }];
export function pools(): { x: number; y: number; rx: number; ry: number }[] {
  const out: { x: number; y: number; rx: number; ry: number }[] = [];
  for (const b of BROOKS) for (let k = -5; k <= 5; k++) { const v = k * 42, u = b.u + v * b.lean + 26 * Math.sin(k * 1.4); out.push({ x: SX + u, y: wayY(b.u) + v, rx: b.w * (1 + 0.3 * hash(k, b.u, 1)), ry: 32 }); }
  for (const [u, v] of [[1330, 20], [6280, 110], [8560, 100], [9900, 60]] as const) out.push({ x: SX + u, y: wayY(u) + v, rx: 96, ry: 26 });
  return out;
}
export const BOSS = { u: LONG - 480, v: 30 } as const;
