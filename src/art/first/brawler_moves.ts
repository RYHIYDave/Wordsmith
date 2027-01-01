// THE BRAWLER'S BLOWS, MUAY THAI (1 Jan 2027; the owner's pick: “Muay Thai would be very cool IF it looked sick”; how such a fighter moves: docs/audit/2026-12-26/heroes-first/brawler/
// MUAY_THAI.md). Real technique, each blow out of the end of the one before it, both feet or one on the floor at every moment: no leap, nothing driven into the floor.
//   TAP, four     THE SPEAR          the left straight, one line from the heel to the knuckles
//                 THE RISING ELBOW   out of a crouch the right elbow up through them, he up on his toes
//                 THE FALLING ELBOW  the left hung high behind his ear, then slashed down, all his weight on it
//                 THE SPINNING ELBOW it has thrown him round: his back for a split second, then the right elbow
//   HOLD, three   THE LOW KICK       the left shin chopped through a thigh
//                 THE ROUNDHOUSE     the right shin, the hip turned right over
//                 THE TAIL           on round the same way: back shown, the left heel at head height; the band all the way round him
//   IN THEIR PLACE by a talent: THE UPPERCUT, THE SIDE KICK, THE KNEE.  SWIPE AND HOLD: brawler_big.ts.
// Along the floor every key is said from where he stood as the blow began (x his way, y to his left, z up); `place` is what the rules have carried him by then.
import { GUARD, L, R, between, bonesOf, carried, pose } from './brawler_pose';
import type { Full, K } from './brawler_pose';
import { loose } from './brawler_bones';
import { trued } from './brawler_feet';
import type { Held } from './brawler_feet';
import type { BrPose } from './brawler_bones';
import type { Skeleton, V3 } from '../skeleton';

export const TILE = 32 / Math.sqrt(2 / 3);
const PLACE: Record<string, number[]> = {
  punch1: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.63, 0.64, 0.66, 0.69, 0.72, 0.73, 0.74, 0.75, 0.75],
  punch2: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.56, 0.65, 0.65, 0.65, 0.65, 0.66, 0.68, 0.69, 0.7, 0.71, 0.71, 0.72, 0.73, 0.74, 0.74, 0.75],
  punch3: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.59, 0.67, 0.67, 0.67, 0.68, 0.68, 0.69, 0.69, 0.7, 0.7, 0.7, 0.7, 0.71, 0.72, 0.73, 0.74, 0.74, 0.75, 0.75],
  kick1: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.64, 0.85, 0.92, 0.96, 0.99, ...Array(17).fill(1)] as number[],
  kick2: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.64, 0.85, 0.92, 0.96, 0.99, ...Array(24).fill(1)] as number[],
};
export interface Blow {
  /** pictures after its end in which he goes home to his guard, seen only if nothing follows */ home: number;
  /** carried to his left, tiles */ side?: readonly number[];
  /** his whole body turned on the floor, at a picture (degrees to his left) */ spin?: readonly (readonly [number, number])[];
  /** he himself tipped over forward, at a picture (degrees); about what middle; how much of the way down to the floor he is laid (by picture, or always) */ tip?: readonly (readonly [number, number])[]; mid?: V3; low?: boolean; /** a round: what else moves in it, by the picture */ loop?: (n: Full, f: number) => Full; rest?: readonly (readonly [number, number])[];
  /** how the foot he kicks with stands off its shin (brawler_feet.ts) */ held?: Held;
  id: string; /** the game's name of it */ was: string; long: number; /** its fast part: from, the hit */ from: number; hit: number; limb: 'fistL' | 'fistR' | 'footL' | 'footR' | 'elbowL' | 'elbowR' | 'kneeL'; place: readonly number[]; keys: readonly K[] }
const CARRY = 0.75 * TILE;
/** The other way about: a pose of a new beginning as the end of what went before. */
const ended = (n: Full, by: number): Full => carried(n, -by);
/** The same pose reached by another way round. */
const turned = (n: Full, deg: number): Full => ({ ...n, yaw: n.yaw + deg, faceTurn: n.faceTurn + deg, lft: n.lft + deg, lk: n.lk + deg, rft: n.rft + deg, rk: n.rk + deg });

// ------------------------------------------------------------------------------------------------------------------------------ TAP ONE: THE SPEAR
const P1_END = pose({ px: 2, py: -1, pz: -11, yaw: -10, twist: -22, pitch: 10, bend: 18, side: 6, hunch: 16, faceTurn: 0, ...L(-9, 15, 0, 34, 10, 14), ...R(5, -14, 0, 0, -30, -30), rRoll: 10 }, { L: [13, -1, 4], eL: [0, 0.5, -1], R: [6, 1, 3], eR: [-0.2, -0.7, -1], chest: true });
const ramW: Full = pose({ px: -15, py: 1, pz: -14, yaw: 54, twist: 40, pitch: -12, bend: 6, side: 8, hunch: 12, shrug: 0.4, faceTurn: 0, faceUp: 0, ...L(-9, 16.5, 0, 0, 52, 46), ...R(10, -11, 10, 0, -8, -6, 10), lRoll: 30, rRoll: 60 }, { L: [-9, 5, 3], eL: [-1, 0.2, 0.3], R: [24, 5, 3], eR: [0, -0.6, -1], chest: true });
const ramS: Full = pose({ px: 38, py: -2, pz: -14, yaw: -42, twist: -46, pitch: 18, bend: 10, side: -2, hunch: 6, shrug: 0, faceTurn: 0, faceUp: 4, ...L(3, 11, 0, 66, 6, 4), ...R(49, -9, 0, 0, -6, -6), lRoll: 90, rRoll: 0, lBig: 1.3 }, { L: [112, -2, 56], eL: [0, 0.8, -0.6], R: [7, 2, 3], eR: [-0.5, -0.9, -0.3], chest: 'R' });
const punch1: Blow = {
  id: 'punch1', home: 9, was: 'jab', long: 28, from: 11, hit: 12, limb: 'fistL', place: PLACE.punch1,
  keys: [
    { f: 0, q: GUARD },
    // (the fist drops off his jaw, down past the hip and round behind him)
    { f: 3, q: pose({ px: -2, pz: -11, yaw: 30, twist: 20, pitch: 8, bend: 18, side: 2, ...L(-7, 16.5, 0, 10, 46, 42), ...R(6, -14, 1, 14, -12, -16), lRoll: 10, rRoll: 40 }, { L: [9, 8, -10], eL: [-0.8, 0.7, -0.4], R: [19, 3, 2], eR: [0, -0.5, -1], chest: true }) },
    { f: 6, q: pose({ px: -9, pz: -13.5, yaw: 44, twist: 32, pitch: 0, bend: 14, side: 6, ...L(-9, 16.5, 0, 2, 50, 45), ...R(8, -12, 5, 6, -10, -10, 6), lRoll: 20, rRoll: 50 }, { L: [-9, 6, -15], eL: [-1, 0.5, -0.2], R: [22, 4, 2], eR: [0, -0.6, -1], chest: true }) },
    { f: 9, q: ramW },
    { f: 11, q: pose({ px: -18, pz: -15, yaw: 58, twist: 44, pitch: -15, ...R(11, -11, 13, 0, -8, -6, 12) }, { L: [-12, 5, 5], chest: true }, ramW) },
    { f: 12, q: ramS },
    { f: 14, q: pose({ px: 42, pz: -15, yaw: -46, twist: -49, pitch: 20, lBig: 1.1 }, { L: [116, -5, 55] }, ramS) },
    { f: 19, q: pose({ px: 38, pz: -13, yaw: -38, twist: -40, pitch: 15, lBig: 1, ...L(6, 11, 1, 58, 6, 6) }, { L: [19, -3, 0], eL: [0, 0.6, -1], R: [6, 1, 3], eR: [-0.4, -0.8, -0.6], chest: true }, ramS) },
    { f: 24, q: pose({ px: 32, pz: -11, yaw: -20, twist: -28, pitch: 10, bend: 16, side: 4, hunch: 14, lRoll: 20, rRoll: 0, ...L(15, 13, 3, 40, 8, 10), ...R(41, -12, 1.5, 6, -20, -18) }, { L: [13, 0, 4], eL: [0, 0.5, -1], R: [7, 0, 3], eR: [-0.3, -0.6, -1], chest: true }) },
    { f: 28, q: ended(P1_END, CARRY) },
    { f: 33, q: ended(pose({ pz: -9.4, yaw: 4, twist: -4, ...L(-7, 16, 2, 30, 26, 28), ...R(5, -15, 0, 6, -18, -24) }), CARRY) },
    { f: 37, q: ended(GUARD, CARRY) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ TAP TWO: THE RISING ELBOW
/** Wound to his left, tall already, the left hand on its way up. */
const P2_END = pose({ px: -1, py: 1, pz: -8, yaw: 38, twist: 34, pitch: 0, bend: 4, side: -2, hunch: 12, faceTurn: 0, faceUp: 4, ...L(-9, 15, 0, 14, 56, 50), ...R(6, -13, 0, 8, -10, -12), lRoll: 20, rRoll: 20 }, { L: [1, 6, 9], eL: [-0.6, 1, 0], R: [16, 3, 3], eR: [0, -0.5, -1], chest: true });
/** (down on his heels, the right elbow behind his ribs, the left hand out over his brow) */
const riseW: Full = pose({ px: -13, py: -4, pz: -25, yaw: -46, twist: -40, pitch: 16, bend: 30, side: 10, hunch: 16, shrug: 0.3, faceTurn: 0, faceUp: 12, ...L(-8, 14, 0, 40, -4, 10), ...R(4, -14, 0, 0, -46, -44), rRoll: -30, lRoll: 20 }, { R: [-7, -2, -9], eR: [-1, -0.2, 0.3], L: [17, -2, 7], eL: [0.1, 0.7, -0.6], chest: true });
/** (all of him one spring let go: from the toes of the back foot to the point of the elbow) */
const riseS: Full = pose({ px: 47, py: -1, pz: 4, yaw: 40, twist: 30, pitch: 8, bend: -12, side: -14, hunch: 0, shrug: 0, faceTurn: 4, faceUp: 8, ...L(14, 12, 0, 70, 12, 12), ...R(50, -8, 0, 44, 10, 8), rRoll: -40, lRoll: 20 }, { uR: [0.66, -0.16, 0.76], fR: [-0.93, -0.16, 0.2], L: [-3, 7, -13], eL: [-1, 0.6, 0.1], chest: true });
const punch2: Blow = {
  id: 'punch2', home: 9, was: 'cross', long: 28, from: 12, hit: 14, limb: 'elbowR', place: PLACE.punch2,
  keys: [
    { f: 0, q: P1_END },
    { f: 4, q: pose({ px: -3, py: -2, pz: -16, yaw: -24, twist: -30, pitch: 14, bend: 26, side: 8, hunch: 18, faceTurn: 0, faceUp: 8, ...L(-8, 15, 0, 36, 4, 12), ...R(5, -14, 0, 0, -36, -36) }, { R: [2, -3, -8], eR: [-1, -0.4, -0.2], L: [15, -1, 6], eL: [0.1, 0.6, -0.8], chest: true }) },
    { f: 9, q: riseW },
    { f: 12, q: pose({ px: -17, pz: -28, yaw: -52, twist: -44, bend: 33, side: 12 }, { R: [-8, -2, -8], chest: true }, riseW) },
    { f: 13, q: pose({ px: 20, py: -2, pz: -16, yaw: -4, twist: -4, pitch: 12, bend: 12, side: 2, hunch: 8, faceTurn: 0, faceUp: 8, ...L(4, 13, 0, 50, 8, 10), ...R(46, -9, 2, 0, -8, -8), rRoll: -40 }, { R: [-3, -2, 0], eR: [0.1, -1, -0.5], L: [9, 3, -2], eL: [-0.8, 0.8, -0.4], chest: true }) },
    { f: 14, q: riseS },
    { f: 15, q: pose({ px: 51, pz: 8, yaw: 46, twist: 38, pitch: 4, bend: -20, faceUp: 14, ...L(18, 12, 1, 74, 16, 14), ...R(51, -8, 1, 56, 14, 10) }, { uR: [0.5, -0.14, 0.9], fR: [-0.95, -0.12, 0.05] }, riseS) },
    { f: 18, q: pose({ px: 50, pz: 7, yaw: 48, twist: 38, pitch: 3, bend: -19, faceUp: 12, ...L(18, 12, 1, 72, 18, 16), ...R(51, -8, 1, 52, 14, 10) }, { uR: [0.46, -0.14, 0.92], fR: [-0.95, -0.12, 0] }, riseS) },
    { f: 23, q: pose({ px: 38, py: 0, pz: -3, yaw: 46, twist: 38, pitch: -2, bend: -4, side: -6, hunch: 8, faceUp: 4, ...L(21, 14, 2, 36, 44, 36), ...R(40, -11, 0, 20, 0, -4), rRoll: 0 }, { R: [10, 0, 7], eR: [0.4, -0.8, -0.2], L: [-2, 8, 0], eL: [-0.8, 0.8, -0.2], chest: true }) },
    { f: 28, q: ended(P2_END, CARRY) },
    { f: 33, q: ended(pose({ pz: -9.6, yaw: 28, twist: 20, ...L(-7, 16, 1.5, 22, 46, 42), ...R(5, -15.5, 0, 10, -12, -20) }), CARRY) },
    { f: 37, q: ended(GUARD, CARRY) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ TAP THREE: THE FALLING ELBOW
/** Thrown round to his right by it, the left foot already before the right. */
const P3_END = pose({ px: 2, py: 0, pz: -15, yaw: -66, twist: -34, pitch: 4, bend: 18, side: 2, hunch: 18, faceTurn: -18, faceUp: 2, ...L(8, 4, 0, 10, -60, -50), ...R(-1, -14, 0, 20, -60, -60), lRoll: 20, rRoll: 20 }, { L: [11, -4, 1], eL: [0.2, 0.8, -0.8], R: [9, 2, 3], eR: [-0.2, -0.8, -0.8], chest: true });
/** (he hangs at the top: the left elbow over his head, the chest wide open, on the back foot) */
const fallW: Full = pose({ px: -12, py: 4, pz: 0, yaw: 56, twist: 46, pitch: -10, bend: -18, side: -18, hunch: 2, shrug: 0.4, faceTurn: 0, faceUp: 2, ...L(-11, 15, 0, 18, 66, 56), ...R(9, -8, 13, 24, 0, 0, 26), lRoll: 30, rRoll: 40 }, { L: [-9, 3, 13], eL: [0.1, 0.7, 1], R: [23, 5, 0], eR: [0, -0.6, -1], chest: true });
/** (and drops: shoulder over the front knee, the elbow's point first) */
const fallS: Full = pose({ px: 42, py: -2, pz: -13, yaw: -42, twist: -30, pitch: 14, bend: 14, side: -4, hunch: 6, shrug: 0, faceTurn: 0, faceUp: 4, ...L(0, 10, 2, 74, 0, 0, -10), ...R(48, -10, 0, 0, -12, -14), lRoll: 0, rRoll: 20 }, { uL: [0.97, 0.1, -0.12], fL: [-0.55, -0.45, 0.7], R: [-10, -6, -9], eR: [-1, -0.5, 0.3], chest: true });
const punch3: Blow = {
  id: 'punch3', home: 9, was: 'hook', long: 32, from: 13, hit: 15, limb: 'elbowL', place: PLACE.punch3,
  keys: [
    { f: 0, q: P2_END },
    { f: 5, q: pose({ px: -7, py: 3, pz: -5, yaw: 50, twist: 42, pitch: -4, bend: -6, side: -10, hunch: 6, faceUp: 2, ...L(-10, 15, 0, 12, 62, 54), ...R(8, -10, 5, 20, 0, 0, 14), lRoll: 30, rRoll: 30 }, { L: [-7, 4, 12], eL: [-0.4, 1, 0.5], R: [20, 4, 2], eR: [0, -0.6, -1], chest: true }) },
    { f: 10, q: fallW },
    { f: 13, q: pose({ px: -14, pz: 2, yaw: 60, twist: 50, bend: -21, ...L(-11, 15, 0, 26, 68, 58), ...R(10, -8, 16, 20, 0, 0, 30) }, { L: [-10, 3, 13], chest: true }, fallW) },
    { f: 14, q: pose({ px: 16, py: 0, pz: -9, yaw: 10, twist: 14, pitch: 12, bend: 4, side: -6, hunch: 6, faceUp: 4, ...L(-8, 13, 2, 54, 40, 30), ...R(42, -10, 3, 0, -6, -6) }, { L: [-6, 1, 13], eL: [0.8, 0.5, 0.8], R: [8, -4, -2], eR: [-0.8, -0.7, -0.3], chest: true }, fallW) },
    { f: 15, q: fallS },
    { f: 16, q: pose({ px: 44, pz: -16, yaw: -50, twist: -34, pitch: 16, bend: 18, ...L(3, 9, 2, 76, -6, -4, -10) }, { uL: [0.93, 0.05, -0.3], fL: [-0.5, -0.5, 0.7] }, fallS) },
    { f: 19, q: pose({ px: 44, pz: -17, yaw: -54, twist: -36, pitch: 15, bend: 19, ...L(6, 8, 2, 70, -14, -10, -6) }, { uL: [0.9, 0.02, -0.38], fL: [-0.5, -0.5, 0.7] }, fallS) },
    { f: 25, q: pose({ px: 36, py: -1, pz: -19, yaw: -66, twist: -40, pitch: 14, bend: 26, side: 0, hunch: 18, faceTurn: -8, faceUp: 4, ...L(26, 6, 5, 40, -40, -30), ...R(34, -13, 0, 14, -40, -40) }, { L: [10, -5, 0], eL: [0.3, 0.8, -0.8], R: [6, 0, 1], eR: [-0.4, -0.8, -0.6], chest: true }) },
    { f: 32, q: ended(P3_END, CARRY) },
    { f: 37, q: ended(pose({ pz: -11, yaw: -22, twist: -8, ...L(-3, 11, 4, 24, 0, 6), ...R(4, -15, 0, 14, -30, -34) }), CARRY) },
    { f: 41, q: ended(GUARD, CARRY) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ TAP FOUR: THE SPINNING ELBOW
/** His back to them, low, both arms wrapped round him, looking for them over his right shoulder. */
const spinW: Full = pose({ px: 11, py: 1, pz: -20, yaw: -150, twist: 28, pitch: 4, bend: 20, side: 0, hunch: 18, faceTurn: -208, faceUp: 0, ...L(18, -6, 0, 4, -168, -160), ...R(-2, 12, 0, 34, -146, -150), lRoll: 20, rRoll: 30 }, { L: [13, -7, 0], eL: [0.3, 0.8, -0.6], R: [11, 11, -1], eR: [0.5, -0.8, -0.3], chest: true });
/** (round: the line of his shoulders a spear, the point of the elbow its head; the left fist flung out behind) */
const spinS: Full = pose({ px: 54, py: -2, pz: -11, yaw: -250, twist: -26, pitch: -4, bend: -10, roll: 0, side: 0, hunch: 0, shrug: 0, faceTurn: -350, faceUp: 2, ...L(20, 2, 0, 62, -300, -290), ...R(70, -7, 0, 0, -338, -330), rRoll: 90, lRoll: 40 }, { uR: [0.98, -0.06, 0.2], fR: [-0.6, 0.45, -0.65], uL: [-0.75, 0.25, -0.6], fL: [-0.8, 0.3, 0.1] });
const elbow: Blow = {
  id: 'elbow', home: 9, was: 'elbow', long: 50, from: 18, hit: 20, limb: 'elbowR', place: [...Array(19).fill(0), 0.45, 0.72, ...Array(30).fill(0.75)] as number[],
  keys: [
    { f: 0, q: P3_END },
    // (the left foot goes across before him, he turns over it, the head last: his eyes stay on them as long as they can)
    { f: 5, q: pose({ px: 6, py: 0, pz: -15, yaw: -94, twist: -28, pitch: 4, bend: 18, hunch: 18, faceTurn: -50, faceUp: 0, ...L(17, -5, 2, 4, -110, -96), ...R(-1, -8, 0, 30, -80, -84) }, { L: [12, -5, 1], eL: [0.2, 0.8, -0.8], R: [9, 4, 1], eR: [0, -0.9, -0.6], chest: true }, P3_END) },
    { f: 10, q: pose({ px: 10, pz: -18, yaw: -136, twist: -6, faceTurn: -150, ...R(-3, 8, 3, 36, -130, -136) }, {}, spinW) },
    { f: 14, q: spinW },
    { f: 18, q: pose({ px: -3, pz: -25, yaw: -144, twist: 42, pitch: 10, bend: 26 }, {}, spinW) },
    { f: 19, q: pose({ px: 30, py: -1, pz: -19, yaw: -204, twist: 2, pitch: 4, bend: 8, side: 8, hunch: 10, faceTurn: -310, faceUp: 2, ...L(19, -3, 0, 34, -230, -222), ...R(42, 4, 5, 0, -270, -262), rRoll: 60 }, { R: [6, 12, -1], eR: [0, -1, 0], L: [3, 15, -8], eL: [0, 0.8, 0.2], chest: true }) },
    { f: 20, q: spinS },
    { f: 22, q: pose({ px: 52, pz: -17, yaw: -268, twist: -38, ...L(22, 3, 0, 62, -302, -292) }, {}, spinS) },
    { f: 27, q: pose({ px: 50, pz: -17, yaw: -272, twist: -38, ...L(22, 3, 0, 58, -302, -292) }, {}, spinS) },
    { f: 37, q: pose({ px: 39, pz: -13, yaw: -306, twist: -6, pitch: 4, bend: 12, side: 6, hunch: 14, faceTurn: -358, faceUp: 4, ...L(22, 13, 4, 34, -314, -310), ...R(46, -11, 2, 10, -346, -342), lRoll: 20, rRoll: 40 }, { L: [5, 8, -3], eL: [-0.5, 0.8, -0.6], R: [16, 2, 3], eR: [0, -0.7, -1], chest: true }) },
    { f: 46, q: ended(turned(pose({ pz: -10, yaw: 30, twist: 18, ...L(-6, 17, 1, 22, 46, 42), ...R(6, -16, 0, 12, -12, -18) }), -360), CARRY) },
    { f: 50, q: ended(turned(pose({ pz: -9, yaw: 26, twist: 16, ...L(-3, 19, 0.5, 22, 42, 38) }), -360), CARRY) },
    { f: 59, q: ended(turned(GUARD, -360), CARRY) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ HOLD ONE: THE LOW KICK
const FAR = TILE;
/** The leg has gone through and stands before him: the other way about now, the right hip loaded. */
const K1_END = pose({ px: -1, py: 0, pz: -12, yaw: -36, twist: -18, pitch: 8, bend: 16, side: -2, hunch: 18, faceTurn: 0, faceUp: 6, ...L(9, 13, 0, 8, 8, 8), ...R(-12, -16, 0, 34, -38, -34), lRoll: 30, rRoll: 20 }, { L: [18, -2, 3], eL: [0, 0.5, -1], R: [9, 2, 3], eR: [0, -0.6, -1], chest: true });
const lowW: Full = pose({ px: 5, py: -6, pz: -17, yaw: 44, twist: 32, pitch: 12, bend: 20, side: 14, hunch: 14, faceTurn: 0, faceUp: 4, ...L(-24, 18, 0, 56, 30, 26), ...R(20, -14, 3, 0, -50, -40), lRoll: 20, rRoll: 40 }, { L: [-3, 10, 3], eL: [-0.8, 0.9, -0.2], R: [23, 5, 5], eR: [0, -0.6, -1], chest: true });
/** (folded over the hip, off the line to his right; the shin comes DOWN into the thigh) */
const lowS: Full = pose({ px: 31, py: -12, pz: -8, yaw: -76, twist: 46, pitch: 2, bend: 16, roll: 8, side: -4, hunch: 4, shrug: 0, faceTurn: 20, faceUp: 0, ...L(76, 2, 22, 30, -66, -30, 30), ...R(35, -13, 0, 34, -120, -104), lRoll: 30, rRoll: 10 }, { uL: [-0.6, 0.55, -0.35], fL: [-0.75, 0.4, 0.2], R: [8, 1, 1], eR: [0.1, -0.7, -0.9], chest: true });
const kick1: Blow = {
  id: 'kick1', held: { L: [[14, 19, 136]] }, home: 13, was: 'roundkick', long: 36, from: 14, hit: 16, limb: 'footL', place: PLACE.kick1,
  keys: [
    { f: 0, q: GUARD },
    { f: 5, q: pose({ px: 1, py: -2, pz: -13, yaw: 28, twist: 18, pitch: 10, bend: 16, side: 6, ...L(13, 19, 5, 20, 30, 30, 10), ...R(9, -18, 0, 10, -34, -30) }, { L: [6, 6, 3], eL: [-0.4, 0.8, -0.6], R: [19, 4, 4], eR: [0, -0.5, -1], chest: true }) },
    { f: 10, q: lowW },
    { f: 13, q: pose({ px: -19, pz: -23, yaw: 54, twist: 42, pitch: -14, bend: 8, side: 10, ...L(-39, 19, 0, 68, 30, 26), ...R(25, -14, 0, 0, -62, -50) }, { L: [-7, 11, 4], chest: 'L' }, lowW) },
    { f: 14, q: pose({ px: -13, py: -7, pz: -21, yaw: 42, twist: 36, pitch: -8, bend: 10, side: 4, hunch: 12, ...L(-37, 21, 3, 70, 20, 20, 0), ...R(28, -14, 3, 8, -70, -60) }, { L: [2, 16, 3], eL: [-0.8, 0.8, 0.2], R: [16, 3, 5], eR: [0, -0.6, -1], chest: true }, lowW) },
    { f: 15, q: pose({ px: 22, py: -10, pz: -10, yaw: -32, twist: 14, pitch: -10, bend: 14, roll: 8, side: -8, hunch: 12, ...L(32, 38, 33, 50, -26, 10, 36), ...R(35, -13, 0, 20, -104, -86) }, { L: [-12, 20, -2], eL: [-0.6, 0.6, 0.6], R: [12, 4, 5], eR: [0, -0.7, -1], chest: true }, lowS) },
    { f: 16, q: lowS },
    { f: 17, q: pose({ px: 33, yaw: -94, twist: 46, ...L(74, -13, 15, 38, -80, -46, 24), ...R(35, -13, 0, 38, -132, -116) }, {}, lowS) },
    { f: 19, q: pose({ px: 35, yaw: -98, twist: 0, pitch: -6, side: -10, ...L(62, -24, 8, 34, -92, -60, 10), ...R(35, -13, 0, 36, -132, -118) }, { L: [-8, 16, -12], eL: [-0.7, 0.5, 0.4], chest: 'L' }, lowS) },
    { f: 25, q: pose({ px: 34, py: -7, pz: -14, yaw: -72, twist: -8, pitch: 4, bend: 16, roll: 2, side: -4, hunch: 16, ...L(53, -4, 3, 10, -40, -28), ...R(35, -14, 0, 36, -92, -84) }, { L: [10, 2, 0], eL: [-0.2, 0.8, -0.7], R: [9, 3, 4], eR: [0, -0.7, -1], chest: true }, K1_END) },
    { f: 30, q: pose({ px: 37, py: -3, pz: -13.5, yaw: -50, twist: -16, ...L(49, 9, 0, 6, -6, 0), ...R(28, -15, 0, 36, -60, -54) }, {}, K1_END) },
    { f: 36, q: ended(K1_END, FAR) },
    // (nothing follows: the left foot goes home behind him)
    { f: 42, q: ended(pose({ pz: -11, yaw: -2, twist: -2, ...L(2, 19, 6, 24, 22, 22), ...R(-1, -18, 2, 20, -20, -24) }), FAR) },
    { f: 49, q: ended(GUARD, FAR) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ HOLD TWO: THE ROUNDHOUSE
/** Turned past them, the right foot put down across before him: three parts of his back shown. */
const K2_END = pose({ px: 2, py: 2, pz: -15, yaw: 118, twist: 18, pitch: 6, bend: 18, side: 2, hunch: 18, faceTurn: 62, faceUp: 2, ...R(13, 4, 0, 0, 104, 104), ...L(-10, -4, 0, 30, 130, 126), lRoll: 20, rRoll: 20 }, { L: [11, 1, 2], eL: [0, 0.8, -0.8], R: [12, 3, 1], eR: [0, -0.7, -1], chest: true });
/** (the right leg far back, the left foot turned out, the right arm stretched at them like a sight) */
const roundW: Full = pose({ px: 2, py: 2, pz: -17, yaw: -58, twist: -36, pitch: 8, bend: 12, side: 2, hunch: 10, faceTurn: 0, faceUp: 4, ...L(24, 15, 0, 0, 62, 44), ...R(-35, -9, 0, 60, -30, -24), lRoll: 60, rRoll: 20 }, { L: [13, 24, 1], eL: [0, 0.6, -1], R: [-6, -12, -2], eR: [-1, -0.6, 0.1], chest: true });
/** (the hip turned right over: the knee looks across, the shin level at their ribs; the right arm flung down behind; he leans away from it) */
const roundS: Full = pose({ px: 36, py: 4, pz: 2, yaw: 86, twist: -16, pitch: -26, bend: -8, roll: -12, side: 0, hunch: 4, shrug: 0, faceTurn: 2, faceUp: 2, ...R(76, -3, 55, 36, 70, 50, 70), ...L(33, 11, 0, 44, 168, 130), rRoll: 20, lRoll: 10 }, { R: [-17, -19, -12], eR: [-0.4, -0.4, 1], L: [11, -3, 6], eL: [0.2, 0.8, -0.7], chest: true });
const kick2: Blow = {
  id: 'kick2', held: { R: [[15, 20, 138]] }, home: 9, was: 'push', long: 44, from: 15, hit: 17, limb: 'footR', place: PLACE.kick2,
  keys: [
    { f: 0, q: K1_END },
    { f: 6, q: pose({ px: 1, py: 1, pz: -14, yaw: -52, twist: -30, pitch: 6, bend: 12, hunch: 14, ...L(12, 15, 0, 4, 20, 18), ...R(3, -18, 7, 30, -36, -30, 8) }, { L: [16, 12, 2], eL: [0, 0.7, -0.8], R: [3, -4, 1], eR: [-0.6, -0.8, -0.4], chest: true }, K1_END) },
    { f: 11, q: roundW },
    { f: 15, q: pose({ px: 3, pz: -19, yaw: -68, twist: -45, ...R(-46, -7, 0, 70, -30, -24), ...L(33, 11, 0, 0, 84, 64) }, { R: [-8, -9, 3], chest: 'R' }, roundW) },
    { f: 16, q: pose({ px: 24, py: 3, pz: -7, yaw: 4, twist: 2, pitch: -8, bend: 0, roll: -4, side: 0, hunch: 6, faceTurn: 0, ...R(22, -42, 34, 54, 30, -20, 30), ...L(33, 11, 0, 22, 124, 96) }, { R: [-3, -20, -3], eR: [-0.6, -0.8, 0.2], L: [13, 0, 4], eL: [0.1, 0.8, -0.6], chest: true }, roundS) },
    { f: 17, q: roundS },
    { f: 18, q: pose({ px: 37, yaw: 112, twist: -12, pitch: -27, faceTurn: 24, ...R(71, 24, 51, 38, 104, 80, 66), ...L(33, 11, 0, 46, 182, 150) }, {}, roundS) },
    { f: 20, q: pose({ px: 37, yaw: 124, twist: -2, pitch: -22, faceTurn: 46, ...R(60, 38, 41, 40, 126, 106, 50), ...L(33, 11, 0, 46, 190, 160) }, { R: [-13, -18, -13], chest: 'R' }, roundS) },
    { f: 26, q: pose({ px: 40, py: 4, pz: -10, yaw: 124, twist: 12, pitch: -4, bend: 8, roll: -2, hunch: 12, faceTurn: 60, ...R(54, 22, 9, 18, 116, 110, 16), ...L(32, 7, 0, 40, 170, 150) }, { L: [11, 0, 3], eL: [0, 0.8, -0.8], R: [2, -9, -8], eR: [-0.7, -0.7, -0.2], chest: true }, K2_END) },
    { f: 32, q: pose({ px: 41, py: 3, pz: -14, yaw: 120, ...R(52, 7, 0, 0, 106, 106), ...L(31, 2, 0, 36, 146, 136) }, {}, K2_END) },
    { f: 44, q: ended(K2_END, FAR) },
    // (nothing follows: the right foot draws back, he squares up to them)
    { f: 49, q: ended(pose({ pz: -11, yaw: 66, twist: 16, faceTurn: 10, ...L(-5, 14, 3, 26, 84, 78), ...R(11, -10, 3, 14, 40, 36) }), FAR) },
    { f: 53, q: ended(GUARD, FAR) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ HOLD THREE: THE TAIL
/** (bent low over the right knee, his back to them, his eyes on them over the LEFT shoulder now, both fists in) */
const tailW: Full = pose({ px: 37, py: 3, pz: -27, yaw: 188, twist: -6, pitch: 20, bend: 34, side: 0, hunch: 20, faceTurn: 262, faceUp: 4, ...R(47, 5, 0, 8, 196, 190), ...L(-10, 26, 0, 66, 174, 174), lRoll: 20, rRoll: 20 }, { L: [9, -9, -2], eL: [0.3, 1, -0.2], R: [11, 12, 0], eR: [0.5, -0.9, 0], chest: true });
/** (the heel at head height; he himself hangs down on the other side, arms flung wide: a wheel with one spoke too long) */
const tailS: Full = pose({ px: 56, py: 2, pz: 2, yaw: 262, twist: 46, pitch: -34, bend: -8, roll: 0, side: 0, hunch: 4, shrug: 0, faceTurn: 368, faceUp: 0, ...L(98, 2, 60, -6, 280, 270, 30), ...R(47, 5, 0, 36, 262, 262), lRoll: 30, rRoll: 30 }, { uL: [0.35, 0.35, -0.85], fL: [0.7, 0.2, -0.5], uR: [-0.8, -0.45, 0.25], fR: [-0.55, -0.4, 0.6] });
const kick3: Blow = {
  id: 'kick3', held: { L: [[14, 20, 88]] }, home: 0, was: 'spinkick', long: 50, from: 14, hit: 16, limb: 'footL',
  place: [...Array(9).fill(0), 0.1, 0.25, 0.4, 0.55, 0.68, 0.78, 0.86, 0.94, ...Array(34).fill(1)] as number[],
  keys: [
    { f: 0, q: K2_END },
    // (on round over the right foot that steps in to them; the head whips from the one shoulder to the other)
    { f: 4, q: pose({ px: 20, py: 3, pz: -9, yaw: 140, twist: 20, bend: 20, faceTurn: 96, ...R(30, 5, 6, 4, 132, 126), ...L(33, -14, 27, 50, 146, 140, 60) }, {}, K2_END) },
    { f: 7, q: pose({ px: 43, py: 3, pz: -18, yaw: 168, twist: 12, pitch: 12, bend: 24, faceTurn: 232, ...R(47, 5, 0, 2, 170, 164), ...L(30, 14, 22, 50, 172, 176, 40) }, {}, tailW) },
    { f: 11, q: tailW },
    { f: 14, q: pose({ px: 31, pz: -32, yaw: 192, twist: -14, bend: 38, pitch: 22, ...R(47, 5, 0, 14, 204, 198), ...L(-20, 30, 0, 74, 178, 178) }, {}, tailW) },
    { f: 15, q: pose({ px: 46, py: 3, pz: -8, yaw: 232, twist: 26, pitch: -16, bend: -6, hunch: 8, faceTurn: 322, ...L(28, -36, 36, 10, 240, 230, 10), ...R(47, 5, 2, 28, 236, 234) }, { L: [2, 20, 4], eL: [-0.4, 0.8, 0.2], R: [10, -16, 2], eR: [0, -0.9, 0], chest: true }, tailS) },
    { f: 16, q: tailS },
    { f: 17, q: pose({ px: 55, yaw: 296, twist: 34, faceTurn: 356, ...L(82, 30, 60, -4, 320, 306, 30), ...R(47, 5, 0, 40, 288, 288) }, {}, tailS) },
    { f: 18, q: pose({ px: 54, yaw: 322, twist: 20, pitch: -30, bend: -22, faceTurn: 364, ...L(58, 44, 54, 4, 352, 336, 30), ...R(47, 5, 0, 40, 314, 312) }, {}, tailS) },
    { f: 20, q: pose({ px: 50, pz: -1, yaw: 352, twist: -4, pitch: -16, bend: -2, hunch: 8, faceTurn: 364, ...L(23, 40, 34, 30, 384, 372, 10), ...R(47, 5 - 4, 0, 34, 338, 336) }, { L: [-10, 20, 4], eL: [-0.8, 0.4, 0.4], R: [12, -18, 2], eR: [0, -0.8, 0.2], chest: true }, tailS) },
    { f: 24, q: pose({ px: 37, py: 1, pz: -15, yaw: 378, twist: 8, pitch: 10, bend: 22, roll: 4, side: 6, hunch: 16, faceTurn: 360, faceUp: 6, ...L(20, 23, 0, 30, 406, 402), ...R(42, -5, 0, 10, 348, 346) }, { L: [-4, 14, 4], eL: [-0.6, 0.9, 0], R: [16, -6, 0], eR: [0, -1, -0.5], chest: true }) },
    { f: 29, q: pose({ px: 34, py: 0, pz: -19, yaw: 388, twist: 16, pitch: 12, bend: 24, side: 6, hunch: 18, faceTurn: 360, faceUp: 8, ...L(22, 23, 0, 22, 404, 400), ...R(44, -12, 0, 4, 348, 344) }, { L: [4, 7, 2], eL: [-0.4, 0.9, -0.5], R: [18, 1, 1], eR: [0, -0.7, -1], chest: true }) },
    { f: 40, q: ended(turned(pose({ pz: -11 }), 360), TILE) },
    { f: 50, q: ended(turned(GUARD, 360), TILE) },
  ],
};
// ------------------------------------------------------------------------------------------------------ IN THE LAST BLOW'S PLACE, BY A TALENT
/** THE UPPERCUT: the falling elbow has left him bent low; the right fist is scraped up off the floor and through them, he after it on his toes. */
const AWAY = 1.25 * TILE - 24;
const upW: Full = pose({ px: -6, py: -3, pz: -25, yaw: -56, twist: -42, pitch: 14, bend: 32, side: 16, hunch: 18, shrug: 0.4, faceTurn: 2, faceUp: 14, ...L(8, 8, 0, 20, -30, -10), ...R(-8, -16, 0, 20, -58, -54), rRoll: -40, lRoll: 10 }, { uR: [-0.75, -0.5, -0.4], fR: [-0.85, -0.25, 0.1], L: [15, 1, 6], eL: [0.2, 0.5, -1], chest: 'L' });
const upS: Full = ended(pose({ px: 41, py: 0, pz: 3, yaw: 34, twist: 30, pitch: 0, bend: -10, side: -12, hunch: 2, shrug: 0, faceTurn: 2, faceUp: 20, ...L(12, 13, 0, 66, 24, 20), ...R(45, -8, 0, 40, 6, 4), rRoll: -90, rBig: 1.35, lRoll: 0 }, { uR: [0.9, 0, 0.25], fR: [0.25, 0.06, 1], L: [-5, 8, -12], eL: [-1, 0.5, 0], chest: 'L' }), AWAY);
const upT: Full = pose({ pz: 9, yaw: 44, twist: 38, bend: -20, side: -16, faceUp: 34, ...L(16 + AWAY, 12, 2, 72, 30, 24), ...R(46 + AWAY, -7, 1, 60, 14, 10), rBig: 1.15 }, { uR: [0.45, 0, 0.9], fR: [-0.05, 0.08, 1], L: [-8, 9, -13], eL: [-1, 0.6, 0], chest: 'L' }, upS);
const uppercut: Blow = {
  id: 'uppercut', home: 9, was: 'uppercut', long: 46, from: 13, hit: 15, limb: 'fistR', place: [...Array(13).fill(0), 0.5, 0.95, 1.25, 1.34, 1.42, 1.5, 1.57, 1.63, 1.68, 1.72, 1.74, ...Array(23).fill(1.75)] as number[],
  keys: [
    { f: 0, q: P3_END },
    { f: 5, q: pose({ px: -2, py: -2, pz: -21, yaw: -58, twist: -40, pitch: 12, bend: 28, side: 12, faceTurn: -6, faceUp: 8, ...L(8, 7, 0, 14, -44, -28), ...R(-6, -15, 0, 20, -60, -56), rRoll: -20 }, { uR: [-0.5, -0.6, -0.6], fR: [-0.2, -0.4, -0.9], L: [14, 0, 4], eL: [0.2, 0.6, -1], chest: 'L' }, P3_END) },
    { f: 10, q: upW },
    { f: 13, q: pose({ px: 10, pz: -24, yaw: -44, twist: -40, ...L(10, 9, 0, 40, -10, 0), ...R(16, -14, 7, 20, -40, -30, 10) }, { uR: [-0.5, -0.5, -0.7], fR: [-0.5, -0.3, -0.8] }, upW) },
    { f: 14, q: ended(pose({ px: 20, py: -2, pz: -17, yaw: -8, twist: -18, pitch: 12, bend: 16, side: 8, hunch: 10, faceUp: 8, ...L(4, 14, 0, 50, 6, 10), ...R(43, -9, 1, 0, -10, -10), rRoll: -90, rBig: 1.15 }, { uR: [0.2, -0.5, -0.85], fR: [0.9, 0.1, -0.5], L: [3, 8, 0], eL: [-1, 0.6, -0.4], chest: 'L' }), AWAY) },
    { f: 15, q: upS },
    { f: 16, q: upT },
    { f: 21, q: pose({ px: 42 + AWAY, pz: 8, bend: -18, rBig: 1 }, {}, upT) },
    { f: 29, q: ended(pose({ px: 36 - 12, py: 0, pz: -4, yaw: 42, twist: 34, pitch: 0, bend: 0, side: -6, hunch: 8, faceUp: 6, ...L(20 - 18, 14, 2, 36, 44, 36), ...R(42 - 20, -11, 0, 20, 0, -4), rRoll: -20 }, { R: [16, 2, 16], eR: [0.4, -0.7, -0.6], L: [-3, 9, -3], eL: [-1, 0.5, -0.2], chest: true }), AWAY + 14) },
    { f: 46, q: ended(pose({ pz: -9.4, yaw: 24, twist: 16 }), 1.75 * TILE) },
    { f: 55, q: ended(GUARD, 1.75 * TILE) },
  ],
};
/** THE SIDE KICK: storming in over the right foot, his back shown in passing, the left knee hauled up to his chest; then the heel goes out like a ram, he behind it in one line. */
const sideAt = 1.85 * TILE;
const sideW: Full = pose({ px: 50, py: 2, pz: -10, yaw: 236, twist: 10, pitch: -8, bend: 10, side: 0, hunch: 16, faceTurn: 318, faceUp: 2, ...R(50, 4, 0, 10, 232, 228), ...L(58, 4, 28, 10, 262, 268, 50), lRoll: 20, rRoll: 20 }, { L: [9, 2, -2], eL: [0, 1, -0.5], R: [10, 4, 2], eR: [0, -0.7, -1], chest: true });
const sideS: Full = pose({ px: 66, py: 1, pz: -2, yaw: 268, twist: 44, pitch: -32, bend: 2, side: 0, hunch: 6, shrug: 0, faceTurn: 376, faceUp: 4, ...R(54, 4, 0, 26, 196, 212), ...L(108, 2, 42, 0, 284, 276, 20), lRoll: 30, rRoll: 20 }, { uL: [0.3, 0.3, -0.85], fL: [0.75, 0.1, -0.1], R: [9, 2, 2], eR: [0, -0.8, -0.8], chest: 'R' });
const sidekick: Blow = {
  id: 'sidekick', held: { L: [[16, 20, 80]] }, home: 8, was: 'spinkickClose', long: 52, from: 14, hit: 16, limb: 'footL', place: [0, 0.05, 0.12, 0.2, 0.3, 0.42, 0.55, 0.7, 0.84, 0.96, 1.06, 1.14, 1.2, 1.26, 1.32, 1.55, 1.85, 1.9, 1.93, 1.96, 1.98, ...Array(32).fill(2)] as number[],
  keys: [
    { f: 0, q: K2_END },
    { f: 4, q: pose({ px: 20, py: 2, pz: -12, yaw: 142, faceTurn: 82, ...R(20, 4, 0, 30, 120, 116), ...L(22, 0, 9, 30, 150, 146) }, {}, K2_END) },
    { f: 7, q: pose({ px: 36, py: 2, pz: -15, yaw: 180, twist: 20, pitch: 12, bend: 20, faceTurn: 250, ...R(44, 4, 6, 20, 180, 172), ...L(28, 2, 0, 24, 180, 176) }, {}, K2_END) },
    { f: 11, q: sideW },
    { f: 14, q: pose({ px: 47, pz: -12, yaw: 240, bend: 15, ...L(46, 4, 33, 10, 262, 268, 58), ...R(50, 4, 0, 14, 228, 226) }, {}, sideW) },
    { f: 15, q: pose({ px: 60, py: 2, pz: -5, yaw: 256, twist: 12, pitch: -24, bend: -4, hunch: 10, faceTurn: 344, ...R(54, 4, 0, 20, 210, 220), ...L(80, 4, 36, 4, 274, 272, 40) }, { L: [6, 8, -8], eL: [-0.2, 1, -0.3], chest: 'L' }, sideS) },
    { f: 16, q: sideS },
    { f: 17, q: pose({ px: 69, pitch: -39, ...L(112, 2, 42, 0, 284, 276, 20) }, {}, sideS) },
    { f: 21, q: pose({ px: 68, pitch: -37, ...L(111, 2, 42, 0, 284, 276, 20) }, {}, sideS) },
    { f: 28, q: pose({ px: 72, py: 2, pz: -9, yaw: 290, twist: 10, pitch: -6, bend: 10, hunch: 14, faceTurn: 360, ...R(56, 2, 0, 30, 262, 262), ...L(92, 8, 6, 4, 316, 312, 20) }, { L: [14, 2, 2], eL: [0, 0.8, -0.8], chest: 'L' }, sideS) },
    { f: 34, q: pose({ px: 76, py: 1, pz: -13, yaw: 322, twist: 4, pitch: 6, bend: 16, hunch: 16, faceTurn: 360, ...R(66, -14, 3, 30, 310, 312), ...L(90, 10, 0, 4, 344, 344) }, { L: [17, 0, 3], eL: [0, 0.6, -1], chest: 'L' }, sideS) },
    { f: 42, q: ended(turned(pose({ px: 0, pz: -11, yaw: 4, twist: 0, ...L(4, 18, 5, 24, 20, 24), ...R(6, -18, 0, 16, -22, -26) }), 360), 2 * TILE) },
    { f: 52, q: ended(turned(pose({ pz: -9 }), 360), 2 * TILE) },
    { f: 60, q: ended(turned(GUARD, 360), 2 * TILE) },
  ],
};
/** THE KNEE: both hands take hold of them high up, and are torn down as the left knee goes up between them; on the toes of the one foot, leant back from it. */
const kneeW: Full = pose({ px: 8, py: 2, pz: -19, yaw: 40, twist: 8, pitch: 10, bend: 10, side: 0, hunch: 12, shrug: 0.6, faceTurn: 0, faceUp: 6, ...R(14, -12, 0, 0, -12, -12), ...L(-26, 14, 0, 58, 22, 18), lRoll: 60, rRoll: 60, lOpen: 0.35, rOpen: 0.35 }, { uL: [0.75, 0.6, -0.2], fL: [0.9, -0.1, 0.05], uR: [0.8, -0.5, 0.1], fR: [0.85, 0.15, 0.4] });
const kneeS: Full = pose({ px: 53, py: -3, pz: 5, yaw: -24, twist: 6, pitch: -24, bend: -6, side: 0, hunch: 4, shrug: 0, faceTurn: 0, faceUp: -6, ...R(45, -7, 0, 54, -22, -16), ...L(67, 3, 34, 74, -4, -2, 48), lRoll: 0, rRoll: 0 }, { uL: [-0.5, 0.45, -0.75], fL: [0.75, 0.25, -0.35], uR: [-0.6, -0.45, -0.7], fR: [0.7, -0.2, -0.4] });
const knee: Blow = {
  id: 'knee', held: { L: [[18, 25, 122]] }, home: 0, was: 'knee', long: 58, from: 19, hit: 21, limb: 'kneeL', place: [...Array(18).fill(0), 0.1, 0.55, 0.95, 1.2, 1.3, 1.37, 1.42, 1.46, 1.48, ...Array(32).fill(1.5)] as number[],
  keys: [
    { f: 0, q: K2_END },
    { f: 6, q: pose({ px: -1, py: 2, pz: -15, yaw: 78, twist: 12, pitch: 8, bend: 16, faceTurn: 12, ...R(12, -6, 3, 10, 40, 38), ...L(-6, 12, 3, 40, 60, 60) }, { L: [9, 4, 6], eL: [0, 0.9, -0.5], R: [14, 0, 4], eR: [0, -0.8, -0.8], chest: true }, K2_END) },
    { f: 13, q: kneeW },
    { f: 18, q: pose({ px: -4, pz: -22, yaw: 46, pitch: 14, bend: 12, faceUp: 10, lOpen: 0, rOpen: 0, ...L(-42, 14, 0, 72, 22, 18) }, {}, kneeW) },
    { f: 20, q: pose({ px: 36, py: 0, pz: -7, yaw: 10, twist: 4, pitch: 2, bend: 8, hunch: 8, faceUp: 0, ...R(45, -7, 0, 16, -16, -12), ...L(20, 12, 22, 78, 8, 8, -10) }, { L: [14, 6, -3], eL: [0, 0.9, -0.4], R: [14, -6, -3], eR: [0, -0.9, -0.4], chest: true }, kneeS) },
    { f: 21, q: kneeS },
    { f: 22, q: pose({ px: 57, pz: 8, pitch: -28, ...R(45, -7, 0, 62, -22, -16), ...L(72, 3, 39, 78, -4, -2, 54) }, {}, kneeS) },
    { f: 27, q: pose({ px: 56, pz: 7, pitch: -26, ...R(45, -7, 0, 60, -22, -16), ...L(71, 3, 37, 78, -4, -2, 52) }, {}, kneeS) },
    { f: 35, q: pose({ px: 57, py: -1, pz: -10, yaw: -10, twist: -6, pitch: 4, bend: 14, hunch: 16, faceUp: 4, ...R(45, -14, 0, 30, -26, -24), ...L(72, 12, 2, 6, 6, 8) }, { L: [17, -1, 3], eL: [0, 0.6, -1], R: [9, 2, 2], eR: [0, -0.7, -1], chest: true }, kneeS) },
    { f: 46, q: ended(pose({ pz: -11, yaw: 8, twist: 2, ...L(4, 20, 3, 22, 26, 28), ...R(4, -18, 2, 18, -20, -24) }), 1.5 * TILE) },
    { f: 58, q: ended(GUARD, 1.5 * TILE) },
  ],
};
// --------------------------------------------------------------------------------------------------------------------------- SWIPE AND HOLD
/** FIST FLURRY: sunk deep behind it, a punch every eighth of a second, high, low, high, the hips turning under each: four of them a round. */
const flP = (left: boolean, high: number): Full => pose({ px: 11, py: 0, pz: -18, yaw: left ? -20 : 32, twist: left ? -36 : 34, pitch: 18, bend: 16, side: 0, hunch: 10, shrug: 0, faceTurn: 0, faceUp: 10, ...L(-17, 15, 0, left ? 60 : 46, 22, 16), ...R(23, -14, 0, 0, -14, -14), lRoll: left ? 90 : 20, rRoll: left ? 20 : 90, lBig: left ? 1.25 : 1, rBig: left ? 1 : 1.25 },
  left ? { uL: [0.97, -0.1, high], fL: [1, -0.1, high], R: [2, -5, 0], eR: [-1, -0.7, -0.3], chest: 'R' } : { uR: [0.97, 0.1, high], fR: [1, 0.1, high], L: [2, 5, 0], eL: [-1, 0.7, -0.3], chest: 'L' });
const FL = 15, PUSH = TILE / 30;
/** His feet under it: he pushes on a tile a second, so each ball stays where it is on the floor and is set on again in its turn. */
const shuffled = (n: Full, f: number): Full => {
  const foot = (at0: number): [number, number] => { const u = ((((f - at0) % FL) + FL) % FL) / FL, d = 0.72, span = PUSH * FL; return u < d ? [span * (d / 2 - u) , 0] : [span * (-d / 2 + d * ((u - d) / (1 - d)) ** 0.8), 3.2 * Math.sin((Math.PI * (u - d)) / (1 - d))]; };
  const [rx, rz] = foot(0), [lx, lz] = foot(7.5);
  return { ...n, rfx: n.rfx + rx, rfz: n.rfz + rz, lfx: n.lfx + lx, lfz: n.lfz + lz };
};
const still: readonly number[] = Array(80).fill(0);
const beat: [number, Full][] = [[0, flP(true, 0.22)], [3.75, flP(false, -0.1)], [7.5, flP(true, -0.16)], [11.25, flP(false, 0.26)], [15, flP(true, 0.22)]];
const flurry: Blow = { id: 'flurry', home: 0, was: 'big_on', long: FL, from: 0, hit: 0, limb: 'fistL', place: still, loop: shuffled, keys: beat.flatMap(([f, q]) => (f < FL ? [{ f, q }, { f: f + 1.2, q }] : [{ f, q }])) };
/** ITS END: everything stops, the last fist out; he sinks under it; the uppercut. */
const stop = flP(true, 0.12), toFloor = (n: Full): Full => n;
const flurryEnd: Blow = {
  id: 'flurryEnd', home: 0, was: 'big_end', long: 42, from: 12, hit: 13, limb: 'fistR', place: still,
  keys: [
    { f: 0, q: stop }, { f: 5, q: stop },
    { f: 10, q: pose({ px: 2, py: -4, pz: -27, yaw: -44, twist: -44, pitch: 14, bend: 34, side: 16, hunch: 18, faceUp: 14, ...L(-15, 15, 0, 46, 0, 8), ...R(17, -15, 0, 0, -34, -36), rRoll: -40, lBig: 1 }, { uR: [-0.75, -0.5, -0.4], fR: [-0.8, -0.2, -0.3], L: [14, 1, 8], eL: [0.2, 0.6, -1], chest: 'L' }, stop) },
    { f: 11, q: pose({ px: 0, py: -4, pz: -28, yaw: -47, twist: -45, pitch: 14, bend: 36, side: 17, hunch: 18, faceUp: 14, ...L(-15, 15, 0, 48, 0, 8), ...R(17, -15, 0, 0, -36, -38), rRoll: -40, lBig: 1 }, { uR: [-0.8, -0.5, -0.3], fR: [-0.85, -0.2, -0.1], L: [14, 1, 8], eL: [0.2, 0.6, -1], chest: 'L' }, stop) },
    { f: 12, q: pose({ px: 10, py: -3, pz: -22, yaw: -18, twist: -26, pitch: 14, bend: 22, side: 10, ...L(-12, 15, 0, 54, 4, 10), ...R(24, -12, 1, 0, -14, -14), rRoll: -80, rBig: 1.15 }, { uR: [0.1, -0.5, -0.85], fR: [0.85, 0.1, -0.6], L: [3, 8, 0], eL: [-1, 0.6, -0.4], chest: 'L' }, stop) },
    { f: 13, q: toFloor(carried(upS, AWAY + 5)) }, { f: 14, q: carried(upT, AWAY + 5) },
    { f: 21, q: pose({ px: 35, pz: 7, rBig: 1 }, {}, carried(upT, AWAY + 5)) },
    { f: 29, q: pose({ px: 15, pz: -5, yaw: 38, twist: 28, bend: 4, side: -4, hunch: 10, faceUp: 6, ...L(4, 15, 2, 34, 44, 38), ...R(24, -12, 0, 16, 0, -6) }, { R: [16, 2, 13], eR: [0.4, -0.7, -0.6], L: [0, 8, 0], eL: [-0.8, 0.8, -0.3], chest: true }) },
    { f: 42, q: GUARD },
  ],
};
/** KICK FLURRY: on the left foot, the right one never down: low, in the ribs, at the head; five a second, three a round. */
const kfK = (z: number, lean: number): Full => carried(pose({ px: 2, py: 5, pz: 0, yaw: 84, twist: -22, pitch: -lean, bend: -6, roll: -8, side: 0, hunch: 6, shrug: 0, faceTurn: 2, faceUp: 2, ...R(z > 60 ? 33 : z < 30 ? 36 : 41, -3, z, 36, 66, 46, z > 50 ? 70 : 30), ...L(-2, 11, 0, 42, 160, 126), rRoll: 20, lRoll: 10 }, { uR: [-0.6, -0.6, -0.1], fR: [-0.5, -0.5, -0.5], L: [11, -2, 4], eL: [0.2, 0.8, -0.7], chest: 'L' }), -9);
const kfC: Full = carried(pose({ px: 2, py: 5, pz: -3, yaw: 52, twist: -18, pitch: -12, bend: 2, hunch: 8, faceTurn: 0, faceUp: 2, ...R(4, -26, 30, 50, 40, 6, 34), ...L(-2, 11, 0, 34, 146, 112), rRoll: 20, lRoll: 10 }, { R: [4, -12, -6], eR: [-0.6, -0.8, 0], L: [13, -1, 4], eL: [0.1, 0.8, -0.7], chest: true }), -9);
const kicks: Blow = { id: 'kicks', held: { R: [[0, 18, 132]] }, home: 0, was: 'kicks_on', long: 18, from: 0, hit: 2, limb: 'footR', place: still, keys: [{ f: 0, q: kfC }, { f: 2, q: kfK(22, 14) }, { f: 3, q: kfK(22, 14) }, { f: 6, q: kfC }, { f: 8, q: kfK(46, 24) }, { f: 9, q: kfK(46, 24) }, { f: 12, q: kfC }, { f: 14, q: kfK(68, 38) }, { f: 15, q: kfK(68, 38) }, { f: 18, q: kfC }] };
/** ITS END: the same leg straight up beside his ear, he on his toes; then the heel falls, his hip and his fists with it, and stops IN them, at the collarbone: nothing reaches the floor. */
const axeW: Full = pose({ px: 2, py: 3, pz: 5, yaw: 24, twist: -10, pitch: -24, bend: -4, side: -8, hunch: 0, shrug: 0, faceTurn: 0, faceUp: 0, ...R(13, -8, 77, 20, 0, 0, 86), ...L(-1, 9, 0, 54, 60, 40), lRoll: 20, rRoll: 20 }, { uR: [-0.5, -0.85, 0.1], fR: [0, -0.6, 0.8], uL: [-0.3, 0.9, 0.1], fL: [0.3, 0.5, 0.8] });
const axeS: Full = pose({ px: 13, py: 2, pz: -6, yaw: 14, twist: -6, pitch: 4, bend: 24, side: 0, hunch: 14, faceTurn: 0, faceUp: 6, ...R(51, -5, 42, -14, 0, 0, 50), ...L(-4, 10, 0, 40, 40, 30), lRoll: 40, rRoll: 40 }, { uR: [-0.5, -0.7, -0.2], fR: [0.6, -0.3, -0.5], uL: [-0.4, 0.75, -0.2], fL: [0.7, 0.2, -0.4] });
const axe: Blow = {
  id: 'axe', held: { R: [[5, 12, 84]] }, home: 0, was: 'kicks_end', long: 38, from: 8, hit: 9, limb: 'footR', place: still,
  keys: [
    { f: 0, q: kfC }, { f: 3, q: pose({ px: 3, py: 4, pz: 0, yaw: 34, twist: -14, pitch: -12, bend: 4, ...R(28, -12, 40, 20, 14, 4, 60), ...L(-2, 10, 0, 44, 90, 66) }, { R: [2, -16, 2], eR: [-0.5, -0.8, 0.2], L: [6, 14, 4], eL: [-0.3, 1, 0], chest: true }, axeW) },
    { f: 6, q: axeW }, { f: 8, q: pose({ pz: 7, pitch: -27, ...R(9, -8, 80, 16, 0, 0, 88), ...L(-1, 9, 0, 58, 60, 40) }, {}, axeW) },
    { f: 9, q: axeS }, { f: 10, q: pose({ pz: -12, bend: 32, ...R(51, -5, 37, -12, 0, 0, 46) }, {}, axeS) }, { f: 15, q: pose({ pz: -12, bend: 30, ...R(51, -5, 37, -10, 0, 0, 46) }, {}, axeS) },
    { f: 22, q: pose({ px: 14, py: 0, pz: -14, yaw: 12, twist: 0, pitch: 10, bend: 20, hunch: 18, ...R(32, -12, 0, 0, -6, -8), ...L(-3, 15, 0, 40, 30, 28) }, { L: [10, 4, 2], eL: [0, 0.7, -0.9], R: [16, 2, 2], eR: [0, -0.6, -1], chest: true }) },
    { f: 38, q: GUARD },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ WHAT BEFALLS HIM
/** THE ROLL: over the shoulder, a ball, up again on both feet. `tip`: he himself tipped over forward, at a picture (degrees), and how high the middle of the ball is. */
const ball: Full = pose({ px: 0, py: 0, pz: -14, yaw: 6, twist: 0, pitch: 30, bend: 50, side: 6, hunch: 34, shrug: 0.9, faceTurn: 0, faceUp: -30, ...L(8, 9, 10, 30, 10, 10, 40), ...R(10, -8, 12, 30, -8, -8, 40) }, { L: [14, -2, -12], eL: [0, 0.9, -0.5], R: [14, 2, -12], eR: [0, -0.9, -0.5], chest: true });
const roll: Blow = {
  id: 'roll', home: 0, was: 'roll', long: 17, from: 0, hit: 0, limb: 'fistR', place: still, tip: [[0, 0], [1, 24], [8, 300], [10, 348], [11, 360], [17, 360]], mid: [0, 0, 21], low: true,
  keys: [
    { f: 0, q: pose({ px: 4, pz: -16, yaw: 14, pitch: 24, bend: 36, hunch: 28, faceUp: 0, ...L(-10, 12, 0, 50, 20, 20), ...R(14, -10, 0, 20, -10, -10) }, { L: [18, 0, -12], eL: [0, 0.9, -0.4], R: [20, 2, -14], eR: [0, -0.9, -0.4], chest: true }) },
    { f: 2, q: ball }, { f: 9, q: ball },
    { f: 11, q: pose({ px: 3, pz: -22, yaw: 12, pitch: 18, bend: 30, hunch: 24, faceUp: 6, ...L(-9, 16, 0, 44, 30, 30), ...R(11, -14, 0, 12, -12, -16) }, { L: [12, 4, 0], eL: [0, 0.8, -0.8], R: [16, 0, -2], eR: [0, -0.8, -0.8], chest: true }) },
    { f: 17, q: GUARD },
  ],
};
const struckF: Blow = {
  id: 'struckF', home: 0, was: 'struck_f', long: 14, from: 0, hit: 2, limb: 'fistR', place: still,
  keys: [
    { f: 0, q: GUARD },
    { f: 2, q: pose({ px: -8, pz: -13, yaw: 34, twist: 18, pitch: -14, bend: -12, side: -6, hunch: 6, faceTurn: 24, faceUp: 26, faceTilt: -12, ...L(-6, 20, 0, 6, 46, 40), ...R(8, -18, 3, 0, -14, -16) }, { L: [6, 14, -4], eL: [-0.5, 0.9, -0.5], R: [8, -12, -6], eR: [-0.4, -0.9, -0.4], chest: true }) },
    { f: 5, q: pose({ px: -10, pz: -16, yaw: 28, twist: 14, pitch: -4, bend: 14, side: 0, hunch: 18, faceTurn: 8, faceUp: 4, ...L(-12, 20, 0, 2, 46, 40), ...R(7, -17, 0, 6, -14, -18) }, { L: [10, 4, -2], eL: [-0.3, 0.9, -0.7], R: [13, -2, -2], eR: [-0.2, -0.8, -0.8], chest: true }) },
    { f: 14, q: GUARD },
  ],
};
const struckB: Blow = {
  id: 'struckB', home: 0, was: 'struck_b', long: 14, from: 0, hit: 2, limb: 'fistR', place: still,
  keys: [
    { f: 0, q: GUARD },
    { f: 2, q: pose({ px: 9, pz: -13, yaw: 10, twist: -4, pitch: 20, bend: -24, side: 4, hunch: 0, faceTurn: -4, faceUp: 34, ...L(-4, 18, 0, 50, 30, 30), ...R(16, -16, 3, 0, -10, -12) }, { L: [-4, 18, 0], eL: [-0.8, 0.8, 0], R: [-2, -18, 2], eR: [-0.8, -0.8, 0], chest: true }) },
    { f: 5, q: pose({ px: 11, pz: -18, yaw: 12, twist: 2, pitch: 22, bend: 20, hunch: 18, faceUp: 4, ...L(-3, 18, 0, 46, 32, 30), ...R(19, -15, 0, 2, -10, -14) }, { L: [8, 8, -6], eL: [-0.3, 0.9, -0.7], R: [14, -4, -6], eR: [-0.2, -0.8, -0.8], chest: true }) },
    { f: 14, q: GUARD },
  ],
};
/** THE FALL: struck upright on his toes, the knees go, he drops on his back like a felled tree and lies flat, arms flung out. */
const flat: Full = pose({ px: 0, py: 0, pz: -1, yaw: 0, twist: 4, pitch: 0, bend: -2, side: 4, hunch: 0, shrug: 0, faceTurn: 26, faceUp: 4, ...L(2, 15, 1, 0, 34, 28), ...R(9, -10, 4, 10, -30, -30), lOpen: 0.5, rOpen: 0.3 }, { uL: [-0.1, 0.9, 0.3], fL: [0.1, 0.8, 0.55], uR: [-0.1, -0.85, -0.4], fR: [0.25, -0.7, -0.6] });
/** THE JUMP (a talent's roll): down into his knees, up tucked, down on both feet. */
const jump: Blow = {
  id: 'jump', home: 0, was: 'dodge', long: 40, from: 0, hit: 25, limb: 'fistR', place: still,
  keys: [
    { f: 0, q: GUARD },
    { f: 9, q: pose({ px: 2, pz: -23, yaw: 14, twist: 8, pitch: 18, bend: 28, hunch: 18, ...L(-5, 18, 0, 24, 34, 34), ...R(9, -17, 0, 10, -12, -16) }, { L: [-4, 10, -14], eL: [-1, 0.5, 0.2], R: [0, -8, -14], eR: [-1, -0.5, 0.2], chest: true }) },
    { f: 13, q: pose({ px: 2, pz: 6, yaw: 12, twist: 4, pitch: 2, bend: -4, hunch: 8, ...L(-8, 12, 6, 74, 20, 20), ...R(4, -12, 8, 70, -12, -12) }, { L: [10, 8, 10], eL: [0, 1, -0.3], R: [14, -6, 12], eR: [0, -1, -0.3], chest: true }) },
    { f: 18, q: pose({ px: 2, pz: 26, yaw: 12, twist: 6, pitch: 16, bend: 24, hunch: 16, ...L(-3, 12, 32, 40, 20, 16, 30), ...R(10, -11, 36, 30, -10, -8, 40) }, { L: [8, 10, 2], eL: [-0.4, 1, 0], R: [14, -8, 2], eR: [-0.2, -1, 0], chest: true }) },
    { f: 23, q: pose({ px: 2, pz: 8, yaw: 16, twist: 8, pitch: 10, bend: 14, hunch: 14, ...L(-3, 17, 9, 24, 30, 28), ...R(9, -16, 9, 16, -12, -14) }, { L: [6, 12, 6], eL: [-0.4, 1, 0], R: [12, -10, 6], eR: [-0.2, -1, 0], chest: true }) },
    { f: 25, q: pose({ px: 2, pz: -24, yaw: 20, twist: 10, pitch: 18, bend: 30, hunch: 20, ...L(-3, 20, 0, 20, 38, 36), ...R(10, -18, 0, 8, -14, -18) }, { L: [8, 8, -6], eL: [-0.4, 0.9, -0.3], R: [14, -6, -6], eR: [-0.2, -0.9, -0.3], chest: true }) },
    { f: 40, q: GUARD },
  ],
};
/** GATHERED for the flurry: he sinks into it, both fists drawn back to his ribs. */
const gather: Blow = {
  id: 'gather', home: 0, was: 'big_in', long: 13, from: 0, hit: 0, limb: 'fistL', place: still,
  keys: [{ f: 0, q: GUARD }, { f: 7, q: pose({ px: -6, pz: -17, yaw: 34, twist: 20, pitch: 4, bend: 16, hunch: 16, ...L(-12, 16, 0, 30, 34, 30), ...R(14, -14, 0, 0, -14, -14) }, { L: [-7, 6, -7], eL: [-1, 0.5, 0.1], R: [0, -4, -9], eR: [-1, -0.5, 0.1], chest: true }) }, { f: 13, q: flP(true, 0.22) }],
};
const fall: Blow = {
  id: 'fall', home: 0, was: 'fall', long: 40, from: 0, hit: 0, limb: 'fistR', place: still, tip: [[0, 0], [9, 0], [13, -22], [20, -84], [22, -90], [24, -85], [27, -90], [40, -90]], mid: [0, 0, 0], rest: [[0, 0], [9, 0], [20, 1], [40, 1]],
  keys: [
    { f: 0, q: GUARD },
    { f: 3, q: pose({ px: -6, pz: -6, yaw: 30, twist: 16, pitch: -10, bend: -18, hunch: 0, faceTurn: 24, faceUp: 30, ...L(-6, 18, 0, 20, 40, 36), ...R(8, -14, 0, 20, -14, -14), rOpen: 0.4, lOpen: 0.4 }, { L: [-2, 16, 6], eL: [-0.6, 0.9, 0], R: [2, -14, 8], eR: [-0.6, -0.9, 0], chest: true }) },
    { f: 9, q: pose({ px: -6, pz: -14, yaw: 18, twist: 6, pitch: -4, bend: 6, hunch: 10, faceTurn: 10, faceUp: -8, faceTilt: 10, ...L(-4, 17, 0, 20, 30, 30), ...R(8, -14, 0, 10, -14, -18), rOpen: 0.3, lOpen: 0.5 }, { L: [0, 10, -20], eL: [-0.5, 0.9, 0], R: [4, -8, -20], eR: [-0.5, -0.9, 0], chest: true }) },
    { f: 20, q: flat }, { f: 40, q: flat },
  ],
};
export const BLOWS: Record<string, Blow> = { punch1, punch2, punch3, elbow, kick1, kick2, kick3, uppercut, sidekick, knee, flurry, flurryEnd, kicks, axe, gather, jump, roll, struckF, struckB, fall };
/** THE WAY INTO A BLOW from elsewhere than the end of the one it is drawn from: its first pictures done again, `n` of them. A blow drawn from his guard comes out of his guard; every other out of it too (Finisher throws
 *  a last blow again, a talent makes a blow a row's first), and out of each that a mixed row can put before it. */
const LEAD = 8;
const lead = (b: Blow, from: Full, deg = 0): { of: Blow; n: number; keys: readonly K[] } => ({ of: b, n: LEAD, keys: [{ f: 0, q: turned(from, deg) }, { f: LEAD, q: between(b.keys, LEAD) }] });
export const LEADS: Record<string, { of: Blow; n: number; keys: readonly K[] }> = {
  cross_from_stand: lead(punch2, GUARD), hook_from_stand: lead(punch3, GUARD), elbow_from_stand: lead(elbow, GUARD), push_from_stand: lead(kick2, GUARD), spinkick_from_stand: lead(kick3, GUARD),
  uppercut_from_stand: lead(uppercut, GUARD), side_from_stand: lead(sidekick, GUARD), knee_from_stand: lead(knee, GUARD),
  // (tap, hold; hold, tap; tap, tap, hold; hold, hold, tap)
  push_from_jab: lead(kick2, P1_END), elbow_from_roundkick: lead(elbow, K1_END), spinkick_from_cross: lead(kick3, P2_END), side_from_cross: lead(sidekick, P2_END), knee_from_cross: lead(knee, P2_END), elbow_from_push: lead(elbow, K2_END),
};
/** What each is drawn out of, and the way in from others; '' from his guard. */
export const WAYS: Record<string, Record<string, string>> = {
  cross: { after: 'jab', '': 'cross_from_stand' }, hook: { after: 'cross', '': 'hook_from_stand' }, elbow: { after: 'hook', roundkick: 'elbow_from_roundkick', push: 'elbow_from_push', '': 'elbow_from_stand' },
  push: { after: 'roundkick', jab: 'push_from_jab', '': 'push_from_stand' }, spinkick: { after: 'push', cross: 'spinkick_from_cross', '': 'spinkick_from_stand' },
  uppercut: { after: 'hook', '': 'uppercut_from_stand' }, spinkickClose: { after: 'push', cross: 'side_from_cross', '': 'side_from_stand' }, knee: { after: 'push', cross: 'knee_from_cross', '': 'knee_from_stand' },
};
/** A number of a list of [picture, number]. */
function told(K0: readonly (readonly [number, number])[], f: number): number {
  let i = 0;
  while (i < K0.length - 2 && f > K0[i + 1][0]) i++;
  const u = Math.max(0, Math.min(1, (f - K0[i][0]) / (K0[i + 1][0] - K0[i][0])));
  return K0[i][1] + (K0[i + 1][1] - K0[i][1]) * u;
}
/** All of him tipped over forward by so many degrees about the line across him through `m`; then let down till he just lies on the floor, `low` of the way. */
function tipped(s: Skeleton, deg: number, m: V3, low: number): Skeleton {
  if (!deg && !low) return s;
  const a = (deg * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a), t = (v: V3): V3 => [v[0] * c + v[2] * n, v[1], -v[0] * n + v[2] * c], all = Object.entries(s).filter(([k, v]) => Array.isArray(v) && !Array.isArray((v as unknown[])[0]) && !k.startsWith('pole') && k !== 'point' && k !== 'across').map(([k, v]) => [k, v as V3] as const);
  const thick: Record<string, number> = { shoulderL: 6, shoulderR: 6, back: 8.8, ribs: 7.5, neck: 6, pelvis: 8, head: 7.2, kneeL: 6, kneeR: 6, heelL: 1.8, heelR: 1.8, toeL: 2, toeR: 2, elbowL: 4, elbowR: 4, handL: 4.6, handR: 4.6 };
  const p = (v: V3): V3 => { const d = t([v[0] - m[0], v[1], v[2] - m[2]]); return [d[0] + m[0], d[1], d[2] + m[2]]; };
  const floor = Math.min(...all.filter(([k]) => thick[k]).map(([k, v]) => p(v)[2] - thick[k])), dz = -floor * low, out: Record<string, unknown> = {}, q = (v: V3): V3 => { const w = p(v); return [w[0], w[1], w[2] + dz]; };
  for (const [k, v] of Object.entries(s)) out[k] = !Array.isArray(v) ? v : Array.isArray(v[0]) ? v.map((x) => t(x as V3)) : k.startsWith('pole') ? v : k === 'point' || k === 'across' ? t(v as unknown as V3) : q(v as unknown as V3);
  return out as unknown as Skeleton;
}
/** All of him turned on the floor about his own hips. */
export function spun(s: Skeleton, deg: number): Skeleton {
  if (!(deg % 360)) return s;
  const a = (deg * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a), t = (v: V3): V3 => [v[0] * c - v[1] * n, v[0] * n + v[1] * c, v[2]], h = s.pelvis, p = (v: V3): V3 => { const d = t([v[0] - h[0], v[1] - h[1], v[2]]); return [d[0] + h[0], d[1] + h[1], d[2]]; }, out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) out[k] = !Array.isArray(v) ? v : Array.isArray(v[0]) ? v.map((x) => t(x as V3)) : k === 'poleL' || k === 'poleR' ? v : k === 'point' || k === 'across' ? t(v as unknown as V3) : p(v as unknown as V3);
  return out as unknown as Skeleton;
}
export function spinAt(b: Blow, f: number): number {
  const K0 = b.spin;
  if (!K0) return 0;
  let i = 0;
  while (i < K0.length - 2 && f > K0[i + 1][0]) i++;
  const u = Math.max(0, Math.min(1, (f - K0[i][0]) / (K0[i + 1][0] - K0[i][0])));
  return K0[i][1] + (K0[i + 1][1] - K0[i][1]) * u;
}
/** Him at a picture of a blow (whole or not), as the game sees him: from the place the rules have him at; `keys`: another way in. */
export function at(b: Blow, f: number, keys = b.keys): { q: BrPose & { lBig: number; rBig: number }; s: Skeleton; place: number; side: number } {
  const i = Math.max(0, Math.min(b.long, Math.floor(f))), j = Math.min(b.long, i + 1), u = Math.max(0, Math.min(1, f - i)), of = (p?: readonly number[]): number => (p ? ((p[i] ?? 0) + ((p[j] ?? 0) - (p[i] ?? 0)) * u) * TILE : 0);
  const place = of(b.place), side = of(b.side), n = between(keys, f), q = bonesOf(carried(b.loop ? b.loop(n, f) : n, place, side));
  const s = spun(loose(q), spinAt(b, f));
  return { q, s: trued(b.tip ? tipped(s, told(b.tip, f), b.mid ?? [0, 0, 0], b.low ? 1 : b.rest ? told(b.rest, f) : 0) : s, b.held, f), place, side };
}
export type { V3 };
