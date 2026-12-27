// THE BRAWLER'S PLAIN BLOWS, ANEW (his bones: art/first/brawler_bones.ts). WHEN each lands, how long it is, how far the rules carry him and how far it reaches are today's
// (godot/assets/heroes/veteran.json); every picture is new, and each blow comes from where the last one ended:
//   PUNCHES (tap)  one    THE RAM        the left fist from behind his ribs, straight, all of him one line behind it from the heel to the knuckles
//                  two    THE SCOOP      out of that, down to the floor: the right fist scraped up off it and through them to the sky, he after it on his toes
//                  three  THE HAYMAKER   he winds till one sees his back; the left comes right round over the top, he goes over his front foot, the back foot leaves the floor
//   KICKS (hold)   one    THE SCYTHE     the left leg round, level, his body thrown out the other way; it turns him right round, his back to them
//                  two    THE MULE       out of that: the right heel straight back into them, his head down on the other side
//                  three  THE MILL       off the floor, laid out in the air, once right round behind his leg; he comes down on three points
// Along the floor every key is said from where he stood as the blow began (x his way, y to his left, z up); `place` is what the rules have carried him by then.
import { GUARD, L, R, between, bonesOf, carried, pose } from './brawler_pose';
import type { Full, K } from './brawler_pose';
import { posed } from './brawler_bones';
import type { BrPose } from './brawler_bones';
import type { Skeleton, V3 } from '../skeleton';

export const TILE = 32 / Math.sqrt(2 / 3);
const PLACE: Record<string, number[]> = {
  punch1: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.63, 0.64, 0.66, 0.69, 0.72, 0.73, 0.74, 0.75, 0.75],
  punch2: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.56, 0.65, 0.65, 0.65, 0.65, 0.66, 0.68, 0.69, 0.7, 0.71, 0.71, 0.72, 0.73, 0.74, 0.74, 0.75],
  punch3: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.59, 0.67, 0.67, 0.67, 0.68, 0.68, 0.69, 0.69, 0.7, 0.7, 0.7, 0.7, 0.71, 0.72, 0.73, 0.74, 0.74, 0.75, 0.75],
  kick1: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.64, 0.85, 0.92, 0.96, 0.99, ...Array(17).fill(1)] as number[],
  kick2: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.64, 0.85, 0.92, 0.96, 0.99, ...Array(24).fill(1)] as number[],
  kick3: Array(51).fill(0) as number[],
  elbow: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.62, 1.17, 1.25, 1.3, 1.34, 1.36, 1.36, 1.36, 1.32, 1.27, 1.2, 1.13, 1.08, 1.06, 1.05, 1.03, 0.99, 0.95, 0.9, 0.85, 0.82, 0.79, 0.77, 0.77, 0.76, 0.76, 0.76, 0.76, 0.76, 0.75, 0.75, 0.75],
};
/** (the elbow is carried sideways too) */
const ELBOW_Y = [0.49, 0.37, 0.34, 0.28, 0.25, 0.23, 0.18, 0.11, 0.03, -0.04, -0.1, -0.12, -0.14, -0.14, -0.14, -0.14, -0.14, -0.13, -0.12, -0.09, -0.07, -0.04, -0.03, -0.02, -0.02, -0.02, -0.01, -0.01, -0.01];
export interface Blow {
  /** pictures after its end in which he goes home to his guard, seen only if nothing follows */ home: number;
  /** carried to his left, tiles */ side?: readonly number[];
  /** his whole body turned on the floor, at a picture (degrees to his left) */ spin?: readonly (readonly [number, number])[];
  id: string; /** the game's name of it */ was: string; long: number; /** its fast part: from, the hit */ from: number; hit: number; limb: 'fistL' | 'fistR' | 'footL' | 'footR' | 'elbowR'; place: readonly number[]; keys: readonly K[] }
const CARRY = 0.75 * TILE;
/** A pose of one blow's end as the next begins: said from the new place. */
const next = (n: Full, by: number): Full => carried(n, by);
/** The other way about: a pose of a new beginning as the end of what went before. */
const ended = (n: Full, by: number): Full => carried(n, -by);
/** The same pose reached by another way round. */
const turned = (n: Full, deg: number): Full => ({ ...n, yaw: n.yaw + deg, faceTurn: n.faceTurn + deg, lft: n.lft + deg, lk: n.lk + deg, rft: n.rft + deg, rk: n.rk + deg });

// ------------------------------------------------------------------------------------------------------------------------------ PUNCH ONE: THE RAM
const P1_END = pose({ px: 2, py: -1, pz: -11, yaw: -10, twist: -22, pitch: 10, bend: 18, side: 6, hunch: 16, faceTurn: 0, ...L(-9, 15, 0, 34, 10, 14), ...R(5, -14, 0, 0, -30, -30), rRoll: 10 }, { L: [13, -1, 2], eL: [0, 0.5, -1], R: [9, 0, 0], eR: [0, -0.6, -1], chest: true });
const ramW: Full = pose({ px: -15, py: 1, pz: -14, yaw: 54, twist: 40, pitch: -12, bend: 6, side: 8, hunch: 12, shrug: 0.4, faceTurn: 0, faceUp: 0, ...L(-9, 16.5, 0, 0, 52, 46), ...R(10, -11, 10, 0, -8, -6, 10), lRoll: 30, rRoll: 60 }, { L: [-9, 5, 3], eL: [-1, 0.2, 0.3], R: [24, 5, 3], eR: [0, -0.6, -1], chest: true });
const ramS: Full = pose({ px: 38, py: -2, pz: -18, yaw: -42, twist: -46, pitch: 24, bend: 16, side: -2, hunch: 8, shrug: 0, faceTurn: 0, faceUp: 8, ...L(3, 11, 0, 66, 6, 4), ...R(49, -9, 0, 0, -6, -6), lRoll: 90, lBig: 1.3 }, { L: [112, -2, 40], eL: [0, 0.8, -0.6], R: [1, -5, -11], eR: [-1, -0.5, 0.1], chest: 'R' });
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
    { f: 14, q: pose({ px: 42, pz: -19, yaw: -46, twist: -49, pitch: 27, lBig: 1.1 }, { L: [116, -5, 38] }, ramS) },
    { f: 19, q: pose({ px: 38, pz: -16, yaw: -38, twist: -40, pitch: 18, lBig: 1, ...L(6, 11, 1, 58, 6, 6) }, { L: [19, -3, 0], eL: [0, 0.6, -1], R: [1, -6, -11], eR: [-1, -0.5, 0], chest: true }, ramS) },
    { f: 24, q: pose({ px: 32, pz: -11, yaw: -20, twist: -28, pitch: 10, bend: 16, side: 4, hunch: 14, lRoll: 20, rRoll: 0, ...L(15, 13, 3, 40, 8, 10), ...R(41, -12, 1.5, 6, -20, -18) }, { L: [13, 0, 3], eL: [0, 0.5, -1], R: [6, -2, -5], eR: [-0.5, -0.6, -1], chest: true }) },
    { f: 28, q: ended(P1_END, CARRY) },
    { f: 33, q: ended(pose({ pz: -9.4, yaw: 4, twist: -4, ...L(-7, 16, 2, 30, 26, 28), ...R(5, -15, 0, 6, -18, -24) }), CARRY) },
    { f: 37, q: ended(GUARD, CARRY) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ PUNCH TWO: THE SCOOP
const P2_END = pose({ px: 0, py: 0, pz: -10, yaw: 40, twist: 34, pitch: 4, bend: 10, side: -2, hunch: 12, faceTurn: 0, ...L(-9, 15, 0, 16, 56, 50), ...R(6, -13, 0, 8, -10, -12), lRoll: 20, rRoll: 40 }, { L: [-1, 8, -2], eL: [-1, 0.5, 0], R: [17, 2, 3], eR: [0, -0.5, -1], chest: true });
const scoopW: Full = pose({ px: -19, py: -4, pz: -21, yaw: -48, twist: -42, pitch: 8, bend: 28, side: 18, hunch: 18, shrug: 0.4, faceTurn: 2, faceUp: 14, ...L(-6, 15, 0, 30, -10, 4), ...R(3, -14, 0, 0, -48, -50), rRoll: -40, lRoll: 10 }, { R: [-47, -26, 20], eR: [-1, -0.6, 0.4], L: [14, 1, 6], eL: [0.2, 0.5, -1], chest: 'L' });
const scoopS: Full = pose({ px: 41, py: 0, pz: 0, yaw: 30, twist: 30, pitch: 0, bend: -8, side: -10, hunch: 4, shrug: 0, faceTurn: 0, faceUp: 20, ...L(12, 13, 0, 64, 24, 20), ...R(45, -8, 0, 36, 6, 4), rRoll: -90, rBig: 1.35, lRoll: 0 }, { R: [70, 2, 78], eR: [0.6, -0.4, -1], L: [-6, 9, -8], eL: [-1, 0.5, -0.2], chest: 'L' });
const scoopT: Full = pose({ px: 44, pz: 9, yaw: 42, twist: 38, pitch: -8, bend: -20, side: -14, faceUp: 40, ...L(18, 12, 3, 68, 30, 24), ...R(46, -7, 4, 62, 14, 10), rBig: 1.2 }, { R: [58, 4, 102], eR: [1, -0.6, 0], L: [-9, 9, -13], eL: [-1, 0.6, 0], chest: 'L' }, scoopS);
const punch2: Blow = {
  id: 'punch2', home: 9, was: 'cross', long: 28, from: 12, hit: 14, limb: 'fistR', place: PLACE.punch2,
  keys: [
    { f: 0, q: P1_END },
    // (the right arm let go: down before him, past his knee, back and up behind: a bell rope)
    { f: 4, q: pose({ px: 0, py: -2, pz: -14, yaw: -16, twist: -24, pitch: 14, bend: 28, side: 10, hunch: 18, faceTurn: 2, faceUp: 6, ...L(-8, 15, 0, 34, 4, 10), ...R(5, -14, 0, 0, -32, -34), rRoll: -20 }, { R: [22, -24, 22], eR: [0, -0.8, 0], L: [12, 0, 5], eL: [0.1, 0.5, -1], chest: 'L' }) },
    { f: 7, q: pose({ px: -4, py: -3, pz: -18, yaw: -32, twist: -34, pitch: 12, bend: 30, side: 16, hunch: 18, faceTurn: 2, faceUp: 10, ...L(-8, 15, 0, 34, -2, 8), ...R(4, -14, 0, 0, -38, -40), rRoll: -50 }, { R: [-14, -28, 10], eR: [-1, -0.6, 0.2], L: [13, 0, 6], eL: [0.1, 0.5, -1], chest: 'L' }) },
    { f: 10, q: scoopW },
    { f: 12, q: pose({ px: -26, pz: -24, yaw: -52, twist: -45, side: 20 }, { R: [-57, -22, 27] }, scoopW) },
    // (off the floor with it: hips first, the fist a hand's breadth over the stones)
    { f: 13, q: pose({ px: 16, py: -2, pz: -17, yaw: -8, twist: -20, pitch: 12, bend: 18, side: 10, hunch: 10, faceUp: 8, ...L(0, 14, 0, 46, 6, 10), ...R(42, -9, 2, 0, -10, -10), rRoll: -90, rBig: 1.15 }, { R: [20, -22, 9], eR: [-0.4, -0.8, 0], L: [2, 8, -2], eL: [-1, 0.6, -0.4], chest: 'L' }) },
    { f: 14, q: scoopS },
    { f: 15, q: scoopT },
    { f: 18, q: pose({ px: 42, pz: 7, yaw: 45, twist: 41, bend: -23, rBig: 1.05 }, { R: [50, 8, 104] }, scoopT) },
    { f: 23, q: pose({ px: 36, py: 0, pz: -4, yaw: 44, twist: 38, pitch: 0, bend: 0, side: -6, hunch: 8, faceUp: 6, ...L(20, 14, 2, 36, 44, 36), ...R(42, -11, 0, 20, 0, -4), rRoll: -20 }, { R: [16, 2, 16], eR: [0.4, -0.7, -0.6], L: [-3, 9, -7], eL: [-1, 0.5, -0.2], chest: true }) },
    { f: 28, q: ended(P2_END, CARRY) },
    { f: 33, q: ended(pose({ pz: -9.6, yaw: 28, twist: 20, ...L(-7, 16, 1.5, 22, 46, 42), ...R(5, -15.5, 0, 10, -12, -20) }), CARRY) },
    { f: 37, q: ended(GUARD, CARRY) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ PUNCH THREE: THE HAYMAKER
const hayW: Full = pose({ px: -13, py: 3, pz: -11, yaw: 68, twist: 52, pitch: -8, bend: 4, side: -10, roll: -4, hunch: 6, shrug: 0, faceTurn: 0, faceUp: 4, ...L(-12, 15, 0, 0, 70, 60), ...R(6, -6, 17, 20, 10, 10, 24), lRoll: 60, rRoll: 60 }, { L: [-50, -6, 50], eL: [-0.3, 0.8, 0.6], R: [21, 8, 4], eR: [0, -0.6, -1], chest: 'R' });
const hayS: Full = pose({ px: 34, py: -2, pz: -17, yaw: -46, twist: -40, pitch: 26, bend: 24, side: 6, hunch: 12, shrug: 0, faceTurn: 0, faceUp: 6, ...L(-8, 10, 21, 74, 0, 0, -40), ...R(43, -10, 0, 0, -14, -16), lRoll: 90, lBig: 1.65 }, { L: [100, 0, 40], eL: [0, 1, 0.5], R: [-20, -20, 6], eR: [-1, -0.4, -0.6], chest: 'R' });
const punch3: Blow = {
  id: 'punch3', home: 0, was: 'hook', long: 32, from: 13, hit: 15, limb: 'fistL', place: PLACE.punch3,
  keys: [
    { f: 0, q: P2_END },
    { f: 5, q: pose({ px: -7, py: 2, pz: -13, yaw: 56, twist: 44, pitch: 2, bend: 10, side: -2, hunch: 10, ...L(-10, 15, 0, 6, 64, 56), ...R(7, -10, 4, 20, 0, 0, 10), lRoll: 40, rRoll: 50 }, { L: [-34, 16, 34], eL: [-1, 0.6, 0.2], R: [19, 5, 3], eR: [0, -0.6, -1], chest: 'R' }) },
    { f: 10, q: hayW },
    { f: 13, q: pose({ px: -15, pz: -12, yaw: 72, twist: 56, bend: 2, ...R(8, -6, 19, 14, 10, 10, 26) }, { L: [-56, -12, 52] }, hayW) },
    // (the foot comes down, the hips are round already, the fist still wide out behind)
    { f: 14, q: pose({ px: 14, py: 0, pz: -13, yaw: 6, twist: 28, pitch: 12, bend: 14, side: 0, hunch: 8, faceTurn: 0, faceUp: 4, ...L(-12, 14, 2, 50, 40, 30), ...R(38, -10, 3, 0, -6, -6), lRoll: 80, rRoll: 40, lBig: 1.2 }, { L: [10, 50, 62], eL: [-0.4, 0.6, 1], R: [4, -8, 2], eR: [-1, -0.7, 0], chest: 'R' }) },
    { f: 15, q: hayS },
    { f: 16, q: pose({ px: 37, pz: -19, yaw: -72, twist: -46, bend: 28, lBig: 1.25, ...L(-3, 8, 25, 74, -30, -20, -40) }, { L: [82, -40, 30] }, hayS) },
    // (it takes him with it: the back foot comes round past the other and has to catch him)
    { f: 18, q: pose({ px: 38, py: -6, pz: -20, yaw: -96, twist: -46, bend: 30, lBig: 1.05, ...L(18, 2, 22, 50, -50, -40, 0) }, { L: [50, -56, 24], eL: [0, 1, 0.4], R: [-10, -16, 0], chest: 'R' }, hayS) },
    { f: 21, q: pose({ px: 40, py: -9, pz: -21, yaw: -104, twist: -40, pitch: 16, bend: 30, side: 2, hunch: 14, faceTurn: 0, faceUp: 4, lBig: 1, ...L(54, -4, 0, 0, -44, -30), ...R(42, -14, 0, 24, -80, -70), lRoll: 60 }, { L: [32, -38, 24], eL: [0, 1, 0], R: [-3, -9, -6], eR: [-1, -0.6, 0], chest: 'R' }) },
    { f: 25, q: pose({ px: 37, py: -4, pz: -14, yaw: -62, twist: -22, pitch: 12, bend: 24, side: 2, hunch: 16, faceTurn: 0, ...L(44, 4, 4, 20, -10, 4), ...R(39, -15, 1, 20, -46, -48), lRoll: 30 }, { L: [12, 0, 0], eL: [0, 0.6, -1], R: [8, -2, 0], eR: [-0.2, -0.7, -1], chest: true }) },
    { f: 32, q: ended(GUARD, CARRY) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ KICK ONE: THE SCYTHE
const FAR = TILE;
/** His back to them, crouched, looking at them over his right shoulder. */
const K1_END = pose({ px: -10, py: 0, pz: -13, yaw: -166, twist: -14, pitch: -10, bend: -14, side: 0, hunch: 14, faceTurn: -258, faceUp: 0, ...L(-18, -13, 0, 12, -186, -176), ...R(-4, 14, 0, 26, -170, -176), rRoll: 20, lRoll: 20 }, { L: [13, -2, 0], eL: [0, 0.6, -1], R: [11, 2, 2], eR: [0, -0.6, -1], chest: true });
const scytheS: Full = pose({ px: 22, py: -4, pz: -3, yaw: -78, twist: 26, pitch: -30, bend: -10, roll: 6, side: 0, hunch: 6, shrug: 0, faceTurn: 0, faceUp: 4, ...L(74, 1, 47, 30, -88, -50, 60), ...R(26, -9, 0, 30, -112, -96), lRoll: 30, rRoll: 10 }, { L: [-14, 22, -2], eL: [-0.6, 0.6, -1], R: [12, 5, 4], eR: [0, -0.4, -1], chest: true });
const kick1: Blow = {
  id: 'kick1', home: 13, was: 'roundkick', long: 36, from: 14, hit: 16, limb: 'footL', place: PLACE.kick1,
  keys: [
    { f: 0, q: GUARD },
    // (the left foot is thrown forward and swept back again behind him, as a scythe is)
    { f: 5, q: pose({ px: -1, py: 0, pz: -9, yaw: 14, twist: 0, pitch: 6, bend: 16, side: 2, ...L(14, 14, 5, 10, 20, 24, 20), ...R(5, -14, 0, 12, -20, -20) }, { L: [6, 4, 0], eL: [-0.4, 0.8, -0.6], R: [18, 4, 4], eR: [0, -0.5, -1], chest: true }) },
    // (wound to his left, the right foot reaching out and turned, both fists thrown up the other way)
    { f: 10, q: pose({ px: -2, py: 0, pz: -13.5, yaw: 42, twist: 27, pitch: 8, bend: 14, side: 12, hunch: 12, faceTurn: 0, faceUp: 2, ...L(-19, 19, 1, 48, 36, 30), ...R(16, -9, 4, 0, -50, -40), rRoll: 40 }, { L: [-10, 12, 0], eL: [-1, 0.6, 0], R: [22, 6, 6], eR: [0, -0.6, -1], chest: true }) },
    { f: 13, q: pose({ px: 0, py: 0, pz: -15, yaw: 48, twist: 34, pitch: 10, bend: 14, side: 14, hunch: 12, faceTurn: 0, faceUp: 2, ...L(-30, 21, 1, 66, 30, 26), ...R(21, -9, 2, 0, -60, -50), rRoll: 40 }, { L: [-13, 13, 1], eL: [-1, 0.6, 0], R: [22, 7, 6], eR: [0, -0.6, -1], chest: true }) },
    { f: 14, q: pose({ px: 8, py: -2, pz: -11, yaw: 18, twist: 14, pitch: 0, bend: 6, side: 8, hunch: 10, faceTurn: 0, faceUp: 2, ...L(-30, 23, 2.5, 70, 26, 22, 0), ...R(26, -9, 0, 0, -74, -60) }, { L: [2, 14, 6], eL: [-1, 0.6, 0], R: [18, 2, 5], eR: [0, -0.6, -1], chest: true }) },
    { f: 15, q: pose({ px: 14, py: -3, pz: -6, yaw: -30, twist: 14, pitch: -16, bend: -2, roll: 4, side: 2, hunch: 8, faceTurn: 0, faceUp: 4, ...L(22, 52, 32, 50, -30, 20, 40), ...R(26, -9, 0, 16, -92, -78) }, { L: [-6, 20, 4], eL: [-0.8, 0.8, -0.4], R: [14, 4, 5], eR: [0, -0.5, -1], chest: true }) },
    { f: 16, q: scytheS },
    { f: 17, q: pose({ px: 24, yaw: -98, twist: 22, pitch: -32, faceTurn: -8, ...L(72, -20, 47, 34, -108, -70, 56), ...R(27, -9, 0, 34, -126, -110) }, {}, scytheS) },
    { f: 18, q: pose({ px: 24, yaw: -118, twist: 14, pitch: -30, faceTurn: -40, ...L(62, -36, 43, 36, -132, -90, 50), ...R(27, -9, 0, 34, -140, -124) }, {}, scytheS) },
    { f: 20, q: pose({ px: 20, py: -5, pz: -6, yaw: -148, twist: 2, pitch: -16, bend: -8, roll: 0, hunch: 8, faceTurn: -150, faceUp: 2, ...L(38, -44, 28, 44, -170, -136, 20), ...R(26, -8, 0, 34, -162, -146) }, { L: [4, 16, -4], eL: [-0.6, 0.7, -0.6], R: [12, 2, 2], eR: [0, -0.6, -1], chest: true }) },
    { f: 23, q: pose({ px: 18, py: -6, pz: -13, yaw: -166, twist: -8, pitch: -12, bend: -14, hunch: 14, faceTurn: -240, faceUp: 0, ...L(12, -26, 0, 20, -190, -176), ...R(27, -6, 0, 30, -170, -168) }, { L: [12, 4, -3], eL: [0, 0.7, -1], R: [10, 2, 1], eR: [0, -0.6, -1], chest: true }) },
    { f: 30, q: pose({ px: -10 + 38, pz: -14, ...L(19, -16, 1, 16, -188, -176), ...R(33, 11, 2, 26, -170, -176) }, {}, K1_END) },
    { f: 36, q: ended(K1_END, FAR) },
    // (nothing follows: he comes the rest of the way round, a step and a step, his fists up)
    { f: 41, q: ended(pose({ px: -3, pz: -10, yaw: -262, twist: -10, pitch: 0, bend: 4, hunch: 16, faceTurn: -346, faceUp: 0, ...L(-6, 4, 5, 30, -270, -256), ...R(1, -4, 0, 24, -290, -280), lRoll: 12, rRoll: 20 }, { L: [12, 0, 2], eL: [0, 0.6, -1], R: [13, 0, 1], eR: [0, -0.7, -1], chest: true }), FAR) },
    { f: 45, q: ended(pose({ pz: -9.5, yaw: 6 - 360, twist: 4, faceTurn: -364, ...L(-7, 14, 1, 24, 30 - 360, 30 - 360), ...R(4, -14, 3, 16, -20 - 360, -26 - 360) }), FAR) },
    { f: 49, q: ended(turned(GUARD, -360), FAR) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ KICK TWO: THE MULE
const T = 360;
/** Round again and facing them, wound to his left, both arms back: he is about to go up. */
const K2_END = pose({ px: 0, py: 0, pz: -14, yaw: 40, twist: 22, pitch: 10, bend: 22, side: 2, hunch: 16, faceTurn: 0, faceUp: 4, ...L(-8, 16, 0, 22, 44, 42), ...R(8, -13, 0, 16, -4, -8), lRoll: 20, rRoll: 20 }, { L: [4, 8, -8], eL: [-1, 0.6, 0], R: [16, 4, -2], eR: [0, -0.6, -1], chest: true });
const muleW: Full = pose({ px: -16, py: -2, pz: -9, yaw: -176, twist: -10, pitch: -6, bend: -30, side: 0, hunch: 18, faceTurn: -262, faceUp: 0, ...L(-12, -9, 0, 0, -186, -170), ...R(-34, 5, 26, 50, -178, -178, 40), lRoll: 20, rRoll: 20 }, { L: [12, -3, 0], eL: [0, 0.6, -1], R: [12, 2, 1], eR: [0, -0.7, -1], chest: true });
const muleS: Full = pose({ px: 40, py: -2, pz: -3, yaw: -190, twist: 0, pitch: -54, bend: -34, side: 0, hunch: 2, shrug: 0, faceTurn: -262, faceUp: -10, ...L(34, -6, 0, 24, -200, -186), ...R(88, 2, 42, 84, -180, -180, 0), lRoll: 60, rRoll: 60 }, { L: [16, 12, -16], eL: [0, 1, 0], R: [-4, -16, -10], eR: [-0.4, -0.8, 0.5], chest: true });
const kick2: Blow = {
  id: 'kick2', home: 9, was: 'push', long: 44, from: 15, hit: 17, limb: 'footR', place: PLACE.kick2,
  keys: [
    { f: 0, q: K1_END },
    // (the right foot feels back for them, then the knee is hauled up to his chest)
    { f: 5, q: pose({ px: -8, pz: -13, yaw: -172, twist: -16, pitch: -8, bend: -16, hunch: 18, ...L(-16, -11, 0, 0, -186, -174), ...R(12, 13, 2, 50, -176, -180) }, {}, K1_END) },
    { f: 11, q: muleW },
    { f: 15, q: pose({ px: -19, pz: -11, bend: -34, ...R(-39, 5, 30, 50, -178, -178, 48), ...L(-11, -9, 0, 0, -186, -170) }, {}, muleW) },
    // (he hops back into them on the left foot, the heel already going)
    { f: 16, q: pose({ px: 16, py: -2, pz: -4, yaw: -184, twist: -6, pitch: -34, bend: -34, hunch: 8, faceTurn: -262, ...L(20, -7, 4, 10, -194, -180), ...R(12, 4, 32, 70, -180, -180, 30) }, { L: [14, 4, -8], eL: [0, 0.9, -0.4], R: [6, -8, -6], eR: [-0.4, -0.8, 0], chest: true }, muleW) },
    { f: 17, q: muleS },
    { f: 18, q: pose({ px: 46, pitch: -58, ...R(95, 2, 43, 84, -180, -180, 0) }, {}, muleS) },
    { f: 20, q: pose({ px: 46, pz: -4, pitch: -56, ...R(92, 3, 43, 84, -180, -180, 0) }, {}, muleS) },
    { f: 25, q: pose({ px: 38, py: -1, pz: -9, yaw: -206, twist: -12, pitch: -24, bend: -18, hunch: 12, faceTurn: -290, faceUp: 0, ...L(34, -6, 0, 10, -214, -200), ...R(58, 5, 20, 50, -206, -200, 20), lRoll: 20, rRoll: 20 }, { L: [13, 2, -2], eL: [0, 0.7, -1], R: [10, 0, 0], eR: [0, -0.7, -1], chest: true }) },
    { f: 30, q: pose({ px: 39, py: 0, pz: -14, yaw: -262, twist: -16, pitch: -4, bend: 4, hunch: 16, faceTurn: -345, faceUp: 0, ...L(31, 2, 1, 24, -268, -250), ...R(52, -4, 0, 10, -300, -290), lRoll: 20, rRoll: 20 }, { L: [13, 0, 1], eL: [0, 0.7, -1], R: [12, 0, 1], eR: [0, -0.7, -1], chest: true }) },
    { f: 37, q: pose({ px: 38, pz: -12, yaw: 28 - T, twist: 10, bend: 18, ...L(31, 13, 3, 30, 20 - T, 24 - T), ...R(49, -12, 0.6, 8, -20 - T, -20 - T) }, {}, turned(K2_END, -T)) },
    { f: 44, q: ended(turned(K2_END, -T), FAR) },
    { f: 49, q: ended(turned(pose({ pz: -10, yaw: 30, twist: 18, ...L(-7, 16, 1.5, 22, 42, 40), ...R(6, -15, 0, 12, -10, -18) }), -T), FAR) },
    { f: 53, q: ended(turned(GUARD, -T), FAR) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ KICK THREE: THE MILL
const millS: Full = pose({ px: 17, py: 0, pz: 32, yaw: -84, twist: 18, pitch: -52, bend: -14, roll: 0, side: 0, hunch: 4, shrug: 0, faceTurn: 4, faceUp: 20, ...L(82, 0, 77, 34, -90, -60, 60), ...R(6, -8, 47, 60, -90, -40, 10), lRoll: 30, rRoll: 30 }, { L: [-10, 26, 2], eL: [-0.4, 0.4, -1], R: [2, -24, 14], eR: [-0.6, -0.4, -1], chest: true });
const land: Full = pose({ px: 2, py: 0, pz: -23, yaw: 24, twist: 24, pitch: 22, bend: 34, side: 8, hunch: 18, shrug: 0.4, faceTurn: 0, faceUp: 14, ...L(-14, 19, 0, 34, 50, 46), ...R(11, -13, 0, 0, -10, -16), rRoll: -20 }, { R: [27, -10, 6], eR: [0, -1, 0.4], L: [-20, 40, 46], eL: [-0.6, 0.6, 0.6] });
const kick3: Blow = {
  id: 'kick3', home: 0, was: 'spinkick', long: 50, from: 14, hit: 16, limb: 'footL', place: PLACE.kick3,
  spin: [[0, 0], [16, 0], [17, -62], [19, -168], [22, -262], [26, -335], [29, -360], [50, -360]],
  keys: [
    { f: 0, q: K2_END },
    // (the left leg swung out before him and right back behind: a bell's clapper; he goes up off the other)
    { f: 5, q: pose({ px: -4, pz: -10, yaw: 10, twist: 0, pitch: 0, bend: 16, side: 2, hunch: 16, faceUp: 8, ...L(24, 12, 16, 10, 14, 16, 40), ...R(6, -11, 0, 0, -10, -14) }, { L: [2, 12, -6], eL: [-1, 0.6, -0.2], R: [12, 0, -4], eR: [0, -0.8, -0.8], chest: true }, K2_END) },
    { f: 9, q: pose({ px: 0, pz: -17, yaw: 40, twist: 34, pitch: 14, bend: 28, side: 6, hunch: 18, faceUp: 10, ...L(-18, 17, 3, 40, 40, 40), ...R(9, -12, 0, 4, -6, -10) }, { L: [-14, 10, -8], eL: [-1, 0.6, 0.3], R: [10, 16, -12], eR: [0, -0.8, -0.4], chest: true }, K2_END) },
    { f: 12, q: pose({ px: 1, pz: -23, yaw: 52, twist: 44, pitch: 18, bend: 34, side: 8, hunch: 18, faceUp: 14, ...L(-33, 18, 4, 66, 40, 40), ...R(9, -12, 0, 12, -6, -10) }, { L: [-19, 9, -4], eL: [-1, 0.5, 0.4], R: [6, 20, -12], eR: [0, -0.8, -0.4], chest: true }, K2_END) },
    { f: 14, q: pose({ px: 3, pz: -1, yaw: 14, twist: 8, pitch: 4, bend: 8, side: 0, hunch: 8, faceUp: 6, ...L(-32, 26, 14, 66, 20, 24), ...R(9, -12, 0, 62, -14, -14) }, { L: [6, 22, 10], eL: [-0.4, 0.5, -1], R: [4, -20, 6], eR: [-0.4, -0.6, -1], chest: true }) },
    { f: 15, q: pose({ px: 7, pz: 15, yaw: -14, twist: 10, pitch: -20, bend: -4, hunch: 6, faceUp: 14, ...L(-12, 46, 32, 60, -10, 20, 10), ...R(4, -9, 18, 66, -50, -20, 20) }, { L: [-2, 26, 8], eL: [-0.4, 0.4, -1], R: [4, -23, 10], eR: [-0.6, -0.4, -1], chest: true }) },
    { f: 16, q: millS },
    { f: 20, q: pose({ pz: 35, pitch: -54, faceTurn: -10, ...L(78, -2, 78, 34, -92, -62, 60) }, {}, millS) },
    { f: 24, q: pose({ px: 11, pz: 28, yaw: -60, twist: 20, pitch: -24, bend: 4, hunch: 10, faceTurn: -4, faceUp: 4, ...L(40, 8, 44, 40, -60, -30, 40), ...R(10, -9, 34, 50, -50, -20, 30) }, { L: [-4, 24, 8], eL: [-0.4, 0.4, -1], R: [6, -20, 10], eR: [-0.4, -0.6, -1], chest: true }) },
    { f: 28, q: pose({ px: 4, pz: 1, yaw: 0, twist: 14, pitch: 8, bend: 18, hunch: 14, faceTurn: 0, faceUp: 6, ...L(-8, 18, 6, 40, 40, 36), ...R(10, -13, 5, 20, -10, -14) }, { L: [-2, 24, 14], eL: [-0.4, 0.6, -0.4], R: [14, -8, 0], eR: [0, -1, -0.4], chest: true }) },
    { f: 30, q: land },
    { f: 35, q: pose({ pz: -24, bend: 36 }, {}, land) },
    { f: 42, q: pose({ px: 1, pz: -14, yaw: 24, twist: 18, pitch: 14, bend: 22, hunch: 18, faceUp: 2, ...L(-8, 17, 1.5, 24, 42, 40), ...R(7, -15, 0, 8, -12, -20) }, { L: [6, 6, -2], eL: [-0.6, 0.7, -0.6], R: [15, 0, -4], eR: [0, -0.7, -1], chest: true }) },
    { f: 50, q: GUARD },
  ],
};
// ------------------------------------------------------------------------------------------------ A PUNCH STRAIGHT AFTER A KICK: THE SPINNING ELBOW
const elbowW: Full = pose({ px: -17, py: -1, pz: -18, yaw: -140, twist: 14, pitch: -14, bend: -26, side: 0, hunch: 18, faceTurn: -262, faceUp: 0, ...L(-20, -14, 0, 0, -176, -166), ...R(-6, 14, 0, 30, -160, -166), lRoll: 20, rRoll: 30 }, { L: [12, -4, -2], eL: [0, 0.6, -1], R: [10, 8, 0], eR: [0.2, -1, -0.2], chest: true });
const elbowS: Full = pose({ px: 60, py: -2, pz: -13, yaw: -244, twist: -32, pitch: 12, bend: 6, roll: 0, side: 6, hunch: 6, shrug: 0, faceTurn: -352, faceUp: 4, ...L(24, 10, 0, 58, -300, -290), ...R(70, -6, 0, 0, -330, -320), rRoll: 90, lRoll: 40, rBig: 1.15 }, { R: [6, 13, 2], eR: [-0.1, -1, 0.15], L: [13, -11, -1], eL: [0.3, 1, -0.2], chest: true });
const elbow: Blow = {
  id: 'elbow', home: 9, was: 'elbow', long: 50, from: 18, hit: 20, limb: 'elbowR', place: PLACE.elbow, side: ELBOW_Y,
  keys: [
    { f: 0, q: K1_END },
    { f: 8, q: pose({ px: -14, pz: -15, yaw: -150, twist: 4 }, {}, elbowW) },
    { f: 14, q: elbowW },
    { f: 18, q: pose({ px: -19, pz: -19.5, yaw: -136, twist: 18 }, {}, elbowW) },
    { f: 19, q: pose({ px: 24, py: -2, pz: -14, yaw: -196, twist: -4, pitch: 4, bend: -4, side: 2, hunch: 12, faceTurn: -320, ...L(0, -4, 0, 40, -230, -220), ...R(48, 2, 5, 0, -270, -260), rRoll: 60 }, { R: [6, 11, 0], eR: [0, -1, 0.1], L: [12, -8, -2], eL: [0.2, 0.9, -0.4], chest: true }) },
    { f: 20, q: elbowS },
    { f: 22, q: pose({ px: 66, pz: -14, yaw: -262, twist: -40, rBig: 1, ...L(26, 10, 1, 62, -306, -296) }, {}, elbowS) },
    { f: 28, q: pose({ px: 63, pz: -14, yaw: -268, twist: -42, pitch: 10, rBig: 1, ...L(28, 12, 0, 56, -306, -296) }, {}, elbowS) },
    { f: 36, q: pose({ px: 44, pz: -11, yaw: -300, twist: -10, pitch: 6, bend: 12, hunch: 14, faceTurn: -360, faceUp: 0, ...L(24, 14, 0, 34, -314, -310), ...R(50, -10, 3, 10, -350, -346), lRoll: 20, rRoll: 40, rBig: 1 }, { L: [4, 6, -2], eL: [-0.6, 0.7, -0.6], R: [15, 2, 3], eR: [0, -0.6, -1], chest: true }) },
    { f: 50, q: ended(turned(P2_END, -360), CARRY) },
    { f: 55, q: ended(turned(pose({ pz: -9.6, yaw: 28, twist: 20, ...L(-7, 16, 1.5, 22, 46, 42), ...R(5, -15.5, 0, 10, -12, -20) }), -360), CARRY) },
    { f: 59, q: ended(turned(GUARD, -360), CARRY) },
  ],
};
void next;
export const BLOWS: Record<string, Blow> = { punch1, punch2, punch3, kick1, kick2, kick3, elbow };
/** Out of his guard, round over his left foot, till his back is to them. */
const turnIn = (b: Blow): K[] => [
  { f: 0, q: GUARD },
  { f: 3, q: pose({ px: -4, pz: -10, yaw: -78, twist: -14, pitch: 2, bend: 6, hunch: 16, faceTurn: -20, faceUp: 0, ...L(-3, 2, 6, 20, -70, -60), ...R(4, -9, 0, 30, -92, -92), rRoll: 14, lRoll: 16 }, { L: [13, -1, 1], eL: [0, 0.5, -1], R: [13, 1, 1], eR: [0, -0.6, -1], chest: true }) },
  { f: 5, q: pose({ px: -7, pz: -12, yaw: -132, twist: -18, faceTurn: -186, ...L(-13, -9, 1, 6, -146, -136), ...R(4, 6, 1, 40, -142, -146) }, {}, K1_END) },
  { f: 7, q: between(b.keys, 7) },
];
/** THE WAY INTO A BLOW from another than the one it is drawn from: its first pictures done again. His back kick after a punch: he turns to it over his left foot. */
export const LEADS: Record<string, { of: Blow; n: number; keys: readonly K[] }> = {
  push_from_jab: { of: kick2, n: 7, keys: [
    { f: 0, q: P1_END },
    { f: 3, q: pose({ px: -4, pz: -10, yaw: -88, twist: -24, pitch: 0, bend: 2, hunch: 16, faceTurn: -30, faceUp: 0, ...L(-4, 0, 6, 20, -80, -70), ...R(3, -8, 0, 30, -100, -100), rRoll: 14, lRoll: 16 }, { L: [13, -1, 1], eL: [0, 0.5, -1], R: [10, 1, 1], eR: [0, -0.6, -1], chest: true }) },
    { f: 5, q: pose({ px: -7, pz: -12, yaw: -136, twist: -20, faceTurn: -190, ...L(-13, -9, 1, 6, -150, -140), ...R(4, 6, 1, 40, -146, -150) }, {}, K1_END) },
    { f: 7, q: between(kick2.keys, 7) },
  ] },
  push_from_stand: { of: kick2, n: 7, keys: turnIn(kick2) },
  elbow_from_stand: { of: elbow, n: 7, keys: turnIn(elbow) },
};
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
  const place = of(b.place), side = of(b.side), q = bonesOf(carried(between(keys, f), place, side));
  return { q, s: spun(posed(q), spinAt(b, f)), place, side };
}
export type { V3 };
