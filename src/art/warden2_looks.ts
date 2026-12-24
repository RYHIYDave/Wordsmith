// THE WARDEN DRAWN ANEW: his stand and three great moments, as stills (23 Dec 2026, the look). The moves are made from these.
import { norm } from './skeleton';
import type { V3 } from './skeleton';
import { WD_STAND } from './warden2_sculpt';
import type { WdPose } from './warden2_sculpt';

const E = (f: number, l: number, u: number): V3 => [f, l, u];
export const WD_LOOKS: Record<string, Partial<WdPose>> = {
  stand: WD_STAND,
  /** THE TOP OF HIS HEAVY BLOW: all of him drawn back like a bow, up off his back heel, the maul far up and behind his horns. */
  top: {
    hip: E(5, 0, 1), lean: -20, hipLean: -9, twist: -10, hipTwist: -14, headUp: -8, headTurn: 0, jaw: 0.7,
    grip: E(-9, -7, 124), haft: norm([-0.62, 0.12, 0.78]), strike: norm([0.78, 0, 0.62]), gripR: 6, gripL: 20, two: 1,
    shL: E(3, -4, 6), shR: E(3, 4, 6), elbowL: E(0.25, 1, 0.5), elbowR: E(0.25, -1, 0.5),
    footL: E(20, 14, 7), outL: 10, footR: E(-17, -14, 8.6), outR: -30, toeR: 14,
    swing: E(-0.12, 0, 0), heat: 0.9,
  },
  /** THE BLOW LANDED: his whole weight gone down after it, the front knee deep, the back leg long; the maul's face in the floor. */
  landed: {
    hip: E(13, 0, -13), lean: 56, hipLean: 26, twist: 0, headUp: -8, headTurn: 0, jaw: 1,
    grip: E(49, -5, 38.5), haft: norm([0.965, 0.06, -0.24]), strike: norm([-0.24, 0, -0.97]), gripR: 6, gripL: 20, two: 1,
    shL: E(3, -2, 1), shR: E(3, 2, 1),
    footL: E(31, 15, 7), outL: 8, footR: E(-31, -14, 11), outR: -22, toeR: 38,
    swing: E(-1.3, 0, 0.9), heat: 1,
  },
  /** THE HEIGHT OF LOCKDOWN: the maul stood on its head by his right side, the ring of keys torn off its spike and thrust up over his horns. */
  lockdown: {
    hip: E(0, -3, 1), lean: -9, hipLean: -2, twist: 8, roll: -13, hipRoll: -3, headUp: 10, headTurn: 0, jaw: 1,
    grip: E(22, -46, 75), haft: E(0, 0, -1), strike: E(1, 0, 0), gripR: 5, gripL: 20, two: 0,
    handL: E(19, 45, 135), keys: 'hand', shL: E(3, -2, 8), elbowL: E(-0.3, 1, -0.2),
    footL: E(6, 19, 7), footR: E(-9, -16, 7), outL: 28, outR: -30,
    swing: E(-0.3, 0, 0.1), heat: 0.95,
  },
};
