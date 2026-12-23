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
export const ridgeOf = (u: number): number => wayY(u) - (228 - 140 * Math.max(...VIEWS.map((c) => gauss(u, c, c === VIEWS[4] ? 900 : 620)))) + 9 * (vn(u / 46, 1, 5) - 0.5) + 5 * Math.sin(u / 60);
export const bankOf = (u: number): number => wayY(u) + 205 + 52 * Math.sin(u / 1150 + 2) + 90 * gauss(u, LONG - 500, 800) + 12 * (vn(u / 60, 2, 5) - 0.5);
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
  { u: 620, v: 6, n: 4, ranks: 3 }, { u: 1080, v: 66, n: 5, ranks: 4 }, { u: 1500, v: -52, n: 6, ranks: 4, shout: 'CHARGE' }, { u: 2050, v: 40, n: 6, ranks: 4 },
  { u: 2560, v: 20, n: 6, ranks: 4 }, { u: 3000, v: 60, n: 6, ranks: 4, shout: 'SHOOT' }, { u: 3420, v: -90, n: 6, ranks: 4 }, { u: 3860, v: 30, n: 6, ranks: 4, shout: 'HALT' },
  { u: 4330, v: -60, n: 6, ranks: 4 }, { u: 4720, v: 74, n: 6, ranks: 4, shout: 'CHARGE' }, { u: 5160, v: 30, n: 6, ranks: 4 }, { u: 5640, v: 50, n: 6, ranks: 4, shout: 'SHOOT' },
  { u: 6040, v: -76, n: 7, ranks: 4 }, { u: 6500, v: 34, n: 7, ranks: 4, shout: 'CHARGE' }, { u: 6960, v: -50, n: 6, ranks: 4 }, { u: 7350, v: 60, n: 6, ranks: 4, shout: 'HALT' },
  { u: 7760, v: 26, n: 7, ranks: 4 }, { u: 8240, v: 44, n: 7, ranks: 4, shout: 'SHOOT' }, { u: 8660, v: -70, n: 7, ranks: 4 }, { u: 9080, v: 10, n: 7, ranks: 4, shout: 'CHARGE' }, { u: 9480, v: -10, n: 5, ranks: 4 },
];
/** THE ARROWS' SWARMS: over where, how many. */
export const SWARMS: readonly { u: number; v: number; n: number }[] = [
  { u: 420, v: -10, n: 40 }, { u: 1760, v: 30, n: 34 }, { u: 3080, v: 0, n: 40 }, { u: 4060, v: -20, n: 30 }, { u: 5000, v: 40, n: 34 }, { u: 5760, v: -10, n: 40 }, { u: 7100, v: 10, n: 34 }, { u: 8330, v: 0, n: 40 }, { u: 9300, v: 20, n: 34 },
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
export const BROOKS: readonly { u: number; lean: number; w: number }[] = [{ u: 2360, lean: 0.9, w: 46 }, { u: 6220, lean: -0.7, w: 54 }];
export function pools(): { x: number; y: number; rx: number; ry: number }[] {
  const out: { x: number; y: number; rx: number; ry: number }[] = [];
  for (const b of BROOKS) for (let k = -5; k <= 5; k++) { const v = k * 42, u = b.u + v * b.lean + 26 * Math.sin(k * 1.4); out.push({ x: SX + u, y: wayY(b.u) + v, rx: b.w * (1 + 0.3 * hash(k, b.u, 1)), ry: 32 }); }
  for (const [u, v] of [[1330, 20], [5150, 110], [8560, 100], [9900, 60]] as const) out.push({ x: SX + u, y: wayY(u) + v, rx: 96, ry: 26 });
  return out;
}
export const BOSS = { u: LONG - 480, v: 30 } as const;
