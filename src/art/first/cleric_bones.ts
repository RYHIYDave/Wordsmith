// (until HERO CLERIC, FIGURE has pushed hers: a build of the new size to pose the blows on. Goes when src/art/first/cleric.ts is there.)
import { buildOf, standing } from '../skeleton';
import type { Bones, Build } from '../skeleton';
export const ROUGH: Build = buildOf(71, 1.04, { shoulders: 1.2, chest: 1.1, waist: 1.0, hips: 1.12, depth: 1.1, limbs: 1.12, legs: 1.05, arms: 1.05, pad: 1.6 });
export const REST: Bones = { ...standing(ROUGH), pz: -3, yaw: -14, twist: 6, bend: 3, faceTurn: -2, faceUp: 1, lfx: 9, lfy: 5, lft: 16, lk: 14, rfx: -9, rfy: -5, rft: -42, rk: -34, side: -1, rhIn: 1, rhx: 8, rhy: -7, rhz: -13, re: 0, lhIn: 1, lhx: 17, lhy: 2, lhz: -11, le: 6 } as Bones;
