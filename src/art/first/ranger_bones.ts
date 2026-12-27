// THE RANGER'S BONES AND HIS STAND, 72 to the crown. (STAND-IN of the blows' helper until the figure's own are there: art/first/ranger.ts.)
import { buildOf, standing } from '../skeleton';
import type { Bones, Build } from '../skeleton';
export const FR_BODY: Build = buildOf(72, 1.2, { shoulders: 1.04, chest: 0.96, waist: 0.84, hips: 0.9, legs: 1.05, trunk: 0.97, limbs: 0.9, arms: 1.03, pad: 0.9 });
/** The longbow: half as long as it is, and how far the string stands from the grip; an arrow from its nock to its head. */
export const FR_BOW = { half: 35, brace: 6.5, arrow: 38 } as const;
export const FR_STAND: Bones = {
  ...standing(FR_BODY), px: -3, py: 0, pz: -5.5, yaw: -40, pitch: 5, roll: 0, twist: -14, bend: 6, side: 0, faceTurn: 0, faceUp: 0, faceTilt: 0,
  lfx: 14, lfy: 1, lft: 8, lk: 10, rfx: -13, rfy: -2, rft: -54, rk: -40,
  lhIn: 1, lhx: 18, lhy: 3, lhz: -15, le: 0, rhIn: 1, rhx: 6, rhy: -5, rhz: -18, re: 0, wAz: 6, wEl: -30, wRoll: 26, draw: 0,
};
