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
  px: -2, pz: -8.6, yaw: -36, pitch: 7, twist: -22, bend: 9, side: -5, hunch: 7, shrug: 0,
  faceTurn: 2, faceUp: 1, faceTilt: 0,
  rhIn: 2, rhx: -7, rhy: -15.5, rhz: 30.5, re: 6, lhIn: 3, lhx: -8.2, lhy: 0, lhz: 0, le: 10,
  lfx: 27, lfy: 1, lft: 8, lk: 10, rfx: -25, rfy: -2, rft: -52, rk: -40,
  wAz: 172, wEl: -22, wRoll: 0,
};
