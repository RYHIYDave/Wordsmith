// HOW THE RANGER DRAWN LARGE STANDS AND RUNS (his bones: art/first/ranger_bones.ts; his painter: art/first/ranger.ts).
// THE GUARD (his picks of 8 October 2026: crouched as low as he runs, the bow out before him, an arrow on the string): ONE LONG LEANING LINE from the ball of
// his back foot through the straight back leg and the trunk to the brim of his hat; the front knee bent over its own foot, both knees the way their feet
// point (the owner: “He’s not a gunfighter why is he so bow legged”); hips one way and shoulders the other; the longbow stands clear before him, leaning as
// he leans; the arrow goes where he looks.
import { RF_BODY, fullDraw, nocked } from './ranger_bones';
import type { Bones, V3 } from './ranger_bones';
import { standing } from '../skeleton';

const S0 = standing(RF_BODY);
/** The guard's body, before his hands are on the bow (what a drawn pose of his is built on). */
export const RF_LOW: Bones = {
  ...S0, px: 4, py: 1.5, pz: -7.2, yaw: -34, pitch: 11, twist: -16, bend: 12, side: 0, faceTurn: 0, faceUp: 0, faceTilt: 3,
  lfx: 16, lfy: 2, lft: 6, lk: 4, rfx: -19, rfy: -5, rfz: 1.6, rfp: 20, rft: -16, rk: -12,
};
export const RF_GUARD: Bones = nocked(RF_LOW, { nock: [3, -9, -9.5], pull: 0.66, az: 3, el: -14, cant: 3, elbow: [-0.6, -0.8, 0.15] });
/** AT FULL DRAW out of the guard: his back opened, the string at the corner of his mouth (an example for the blows: art/first/ranger_moves.ts makes its own). */
export const RF_DRAWN: Bones = fullDraw({ ...RF_LOW, px: 1, yaw: -46, twist: -28, pitch: 4, bend: 2, side: -1, faceTilt: 2 }, 0, 0);
/** IN TOWN: upright, at his ease, his weight on one leg, the bow slung on his back (`stow`), one hand on his belt. */
export const RF_TOWN: Bones = {
  ...S0, px: 0, py: -1.8, pz: -0.6, yaw: -16, roll: -5, twist: 8, side: 7, bend: -2, faceTurn: 6, faceUp: 3, faceTilt: -4,
  lfx: 7, lfy: 4, lft: 24, lk: 26, rfx: -2, rfy: 0, rft: -14, rk: -8,
  lhIn: 0, lhx: 3, lhy: 3.5, lhz: -26, le: 4, rhIn: 0, rhx: 2, rhy: 2.4, rhz: -18.5, re: -50, stow: 1,
};

/** The air he stands in, in his own ways, at a time: into his face, a gust every 2.4 seconds (his breath's round), so that a stand's pictures close. */
export const breeze = (t: number, k = 1): V3 => [-(74 + 18 * Math.sin(t * 2.618) + 7 * Math.sin(t * 7.854 + 1)) * k, (4 + 9 * Math.sin(t * 2.618 + 2)) * k, (5 + 4 * Math.sin(t * 5.236)) * k];
