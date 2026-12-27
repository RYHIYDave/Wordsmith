// HOW THE WARRIOR DRAWN LARGE STANDS AND MOVES (art/warrior_first.ts paints him). Lengths are his own, 72 to his crown.
import { WF_BODY } from './warrior_first';
import { standing } from './skeleton';
import type { Bones } from './skeleton';

/** From today's 58 to 72. */
export const K = 72 / 58;
/**
 * THE REAR STANCE (docs/ref/two_handed_stances_from_owner_2026-10-06.jpg): side on, the left shoulder first, both hands low at his right hip, the blade
 * trailing down and back, its point over the floor behind him. A bull about to go: low on a wide stand, his weight on the back leg, the head down behind the
 * great shoulder.
 */
export const WF_REST: Bones = {
  ...standing(WF_BODY),
  px: -1.5, pz: -6.4, yaw: -38, pitch: 6, twist: -24, bend: 9, side: -10, hunch: 8, shrug: 0.2,
  faceTurn: 2, faceUp: -3, faceTilt: 0,
  rhIn: 2, rhx: -6, rhy: -15.5, rhz: 32, re: 6, lhIn: 3, lhx: -8.2, lhy: 0, lhz: 0, le: 10,
  lfx: 24, lfy: 1, lft: 8, lk: 8, rfx: -20, rfy: -3, rft: -58, rk: -44,
  wAz: 172, wEl: -22, wRoll: 0,
};
