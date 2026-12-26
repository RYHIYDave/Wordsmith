// THE GROUNDS OF THE OLD PRISON, round the town's hall (town_anew.ts): a castle in the snow at night, as one looks down on it from the hall's edges. On the hall's
// own level, behind it, the upper yard: the road from the gate to the stable, trodden, with ruts; a path to the well; a cart left standing, a woodpile, a dead
// tree with the caravan's lanterns in it. Before it, a storey lower, the lower ward along the outer wall, a brazier and two of the caravan's people at it. Round
// all of it the curtain wall with its towers, then the rock, then the valley (town_deep.ts). Made with the kit all three towns share (yard_kit.ts).
import { barrel, brazier, cart, crags, crate, deadTree, fence, fir, groundAt, house, icicles, lanternAt, layGrounds, rubble, stair, tower, useLand, wall, warming, well, woodpile } from './yard_kit';
import type { Alive, Land } from './yard_kit';

/** The curtain wall's inner square; how deep the lower ward lies under the hall. */
const X0 = -10, Y0 = -10, X1 = 30, Y1 = 28, LOWER = -2.2;
/** Where the fire burns that two of the caravan's people stand at. */
export const WARM = { x: 9.6, y: 24.2, z: LOWER + 0.78 };
const lower = (x: number, y: number): boolean => (x > 22.5 && y > 1.6) || (y > 20.5 && x > 1.2);
const LAND: Land = {
  broken: 1,
  h: (x, y) => (x < X0 - 0.5 || y < Y0 - 0.5 || x > X1 + 0.5 || y > Y1 + 0.5 ? -9 : lower(x, y) ? LOWER : 0),
  paths: [
    // (from the gate to the stable, with ruts; to the well; round behind the hall to the dead tree)
    { p: [[14.4, 5], [14.4, 0.5], [15.2, -2.6], [18, -4.2], [21.5, -3.2], [24.6, -2.6]], wide: 0.62, ruts: true },
    { p: [[14.4, 0.6], [12.6, -1.4], [10.6, -2.4]], wide: 0.34 }, { p: [[10, -2.6], [6, -2.2], [2.6, -0.4], [-1.6, 3], [-3.4, 8], [-4, 14], [-4.6, 19.6]], wide: 0.26, steps: 3 },
    { p: [[-4, 14.2], [-6.4, 13.4]], wide: 0.1, steps: 5 }, { p: [[17.6, -4.6], [16, -7.2], [13.2, -8.4]], wide: 0.1, steps: 7 },
    // (the lower ward: from the stair in the corner along the wall to the fire)
    { p: [[25.2, 5], [25.6, 10], [26.2, 16], [25.2, 22.6], [20, 24.6], [13, 24.6], [10.6, 24.8]], wide: 0.3, steps: 9 }, { p: [[26.4, 13], [28.4, 12.8]], wide: 0.1, steps: 11 }, { p: [[8.4, 24.6], [4.4, 24], [2.6, 22.6]], wide: 0.12, steps: 13 },
  ],
  banks: [
    { x0: X0 - 1, y0: Y0 - 1, x1: X0, y1: Y1 + 1, r: 1.6, h: 0.65 }, { x0: X0 - 1, y0: Y0 - 1, x1: X1 + 1, y1: Y0, r: 1.6, h: 0.65 }, { x0: X1, y0: Y0, x1: X1 + 1, y1: Y1, r: 1.5, h: 0.6 }, { x0: X0, y0: Y1, x1: X1, y1: Y1 + 1, r: 1.4, h: 0.6 },
    { x0: 2, y0: 5, x1: 23, y1: 21, r: 1.5, h: 0.62 }, { x0: 22, y0: 0.9, x1: 30, y1: 1.7, r: 1.2, h: 0.5 }, { x0: 0.6, y0: 21, x1: 1.3, y1: 28, r: 1.2, h: 0.5 },
    { x0: 22.4, y0: -8.2, x1: 27.6, y1: -4.6, r: 1, h: 0.4 }, { x0: -2.4, y0: -4.6, x1: 2, y1: -1.6, r: 1, h: 0.4 },
  ],
  paved: (x, y) => (lower(x, y) ? 0.62 : Math.max(0, 1 - Math.hypot(x - 14.5, (y + 2) * 1.1) / 9)),
};
/** How high the yard's snow lies against the hall. */
export function yardAt(x: number, y: number): number { useLand(LAND); return groundAt(x, y); }
export function townGrounds(): Alive {
  return layGrounds(LAND, [[2, 8, -3, 6, 21, 3.2], [5, 5, -3, 23, 6, 3.2], [9, 3, -1, 13, 6, 3.2], [15, 2, -1, 19, 6, 3.2], [2, 20, -3, 23, 21, 0.3], [22, 5, -3, 23, 21, 0.3], [6, 6, -3, 22, 20, -0.02]], () => {
    // THE CURTAIN WALL and its towers
    wall(X0 - 1, Y0 - 1, X0, Y1 + 1, -9, 2.1, 'x-'); wall(X0, Y0 - 1, X1 + 1, Y0, -9, 2.1, 'y-');
    wall(X1, 1.7, X1 + 1, Y1 + 1, -9, -0.75, 'x+'); wall(1.3, Y1, X1, Y1 + 1, -9, -0.75, 'y+'); wall(X1, Y0, X1 + 1, 1.7, -9, 0.5, 'x+'); wall(X0, Y1, 1.3, Y1 + 1, -9, 0.5, 'y+');
    tower(X0 - 0.4, 8, 1.35, -9, 4.6, ['x']); tower(12, Y0 - 0.4, 1.45, -9, 5, ['y']); tower(X0 - 0.4, 22, 1.2, -9, 3.9, [], true); tower(25, Y0 - 0.4, 1.2, -9, 4.1);
    tower(X1 + 0.4, 12, 1.4, -9, 1.7, ['y']); tower(9, Y1 + 0.4, 1.35, -9, 1.6, ['x']); tower(X1 + 0.5, Y1 + 0.5, 1.7, -9, 1.2, []);
    crags(X1 + 1, Y0, 'y', 38, -1.9); crags(X0, Y1 + 1, 'x', 40, -1.9);
    // (where the upper yard ends: a wall of dressed stone, a stair down in its corner)
    wall(22.4, 0.9, X1, 1.7, -3, 0.06, 'y+', false); wall(0.5, 21, 1.3, Y1, -3, 0.06, 'x+', false);
    wall(0.5, 20.2, 2.05, 21, -3, 0.06, 'y+', false); wall(21.7, 0.9, 22.5, 5, -3, 0.06, 'x+', false); stair(24.2, 2.1, 'x', 0.9, 3, 2.1); icicles(23.4, 1.76, 29.6, 1.76, -0.16, 0.5); icicles(1.36, 21.4, 1.36, 27.6, -0.16, 0.5);
    stair(X0 + 0.55, 19.4, 'y-', 1, 3.6, 2.0);
    // THE UPPER YARD
    house(25, -6.4, 2.5, 1.7, 1.5, 'x', { open: true }); house(-0.2, -3.1, 2, 1.4, 1.5, 'x', { chimney: [-1.1, -0.5], lit: true }); house(6.4, -8, 1.8, 1.3, 1.4, 'x', { chimney: [0.9, -0.4] });
    well(9.6, -3.1); cart(19.6, -6.6); woodpile(-6.6, 12.2, 'y'); deadTree(-6.2, 18.4, 3, 1.35); fir(-8, 3.6, 1.1); fir(3.4, -8.4, 0.9); fir(-8.2, 26, 1.2);
    barrel(23, -4.1); barrel(23.6, -3.8); crate(27.2, -4.1, 0.34); lanternAt(24.9, -4.3, 1.35, 0.14); rubble(29, -8, 1.1); rubble(-8.6, 14.6, 0.8, 6);
    // (the yard's fence, under the snow to its shoulders)
    fence(17.4, -1.5, 22.3, 0.1);
    // THE LOWER WARD
    brazier(WARM.x, WARM.y); warming(8.5, 24.7, -0.5, 1.5, 'hood'); warming(10.2, 23.1, 2.2, 1.62, 'fur');
    barrel(12.4, 22.2); crate(13.2, 22.3, 0.36); crate(13.1, 22.9, 0.27); fir(27.8, 24.2, 1.05); fir(28.4, 6.4, 0.95); fir(4.4, 26.6, 0.8); fir(17.4, 26.8, 0.7);
    woodpile(24.4, 14.2, 'y'); rubble(21, 23.4, 1, 8); rubble(28.4, 18.6, 0.9, 7); barrel(24, 19.2); stair(X1 - 0.55, 22.6, 'y-', 0.9, 2.6, 1.35);
  });
}
