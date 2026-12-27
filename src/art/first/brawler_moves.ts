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
const PLACE = {
  punch1: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.63, 0.64, 0.66, 0.69, 0.72, 0.73, 0.74, 0.75, 0.75],
  punch2: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.56, 0.65, 0.65, 0.65, 0.65, 0.66, 0.68, 0.69, 0.7, 0.71, 0.71, 0.72, 0.73, 0.74, 0.74, 0.75],
  punch3: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.59, 0.67, 0.67, 0.67, 0.68, 0.68, 0.69, 0.69, 0.7, 0.7, 0.7, 0.7, 0.71, 0.72, 0.73, 0.74, 0.74, 0.75, 0.75],
} as const;
export interface Blow { id: string; /** the game's name of it */ was: string; long: number; /** its fast part: from, the hit */ from: number; hit: number; limb: 'fistL' | 'fistR' | 'footL' | 'footR'; place: readonly number[]; keys: readonly K[] }
const CARRY = 0.75 * TILE;
/** A pose of one blow's end as the next begins: said from the new place. */
const next = (n: Full, by: number): Full => carried(n, by);
/** The other way about: a pose of a new beginning as the end of what went before. */
const ended = (n: Full, by: number): Full => carried(n, -by);

// ------------------------------------------------------------------------------------------------------------------------------ PUNCH ONE: THE RAM
const P1_END = pose({ px: 2, py: -1, pz: -12, yaw: -12, twist: -26, pitch: 10, bend: 20, side: 10, hunch: 16, faceTurn: 0, ...L(-9, 15, 0, 34, 10, 14), ...R(5, -14, 0, 0, -30, -30), rRoll: -30 }, { L: [13, -1, 2], eL: [0, 0.5, -1], R: [1, -5, -11], eR: [-1, -0.5, -0.4], chest: true });
const ramW: Full = pose({ px: -10, py: 1, pz: -14.5, yaw: 50, twist: 38, pitch: -4, bend: 12, side: 6, hunch: 14, shrug: 0.4, faceTurn: 0, faceUp: 0, ...L(-9, 16.5, 0, 0, 52, 46), ...R(9, -11, 7, 0, -8, -6), lRoll: 30, rRoll: 60 }, { L: [-5, 5, 0], eL: [-1, 0.2, 0.1], R: [24, 5, 2], eR: [0, -0.6, -1], chest: true });
const ramS: Full = pose({ px: 25, py: -2, pz: -16, yaw: -38, twist: -44, pitch: 20, bend: 14, side: -2, hunch: 8, shrug: 0, faceTurn: 0, faceUp: 6, ...L(-9, 12, 0, 62, 6, 4), ...R(35, -9, 0, 0, -6, -6), lRoll: 90, lBig: 1.3 }, { L: [80, -2, 42], eL: [0, 0.8, -0.6], R: [-6, -8, -2], eR: [-1, -0.5, 0.2], chest: 'R' });
const punch1: Blow = {
  id: 'punch1', was: 'jab', long: 28, from: 11, hit: 12, limb: 'fistL', place: PLACE.punch1,
  keys: [
    { f: 0, q: GUARD },
    { f: 4, q: pose({ px: -5, pz: -11, yaw: 36, twist: 26, pitch: 6, bend: 16, side: 4, ...L(-8, 16.5, 0, 6, 48, 44), ...R(7, -13, 3, 10, -10, -14), lRoll: 14, rRoll: 40 }, { L: [2, 5, -3], eL: [-1, 0.4, -0.4], R: [19, 3, 3], eR: [0, -0.5, -1], chest: true }) },
    { f: 9, q: ramW },
    { f: 11, q: pose({ px: -12, pz: -15.5, yaw: 54, twist: 42, pitch: -7, ...R(10, -11, 9, 0, -8, -6) }, { L: [-7, 5, 1], chest: true }, ramW) },
    { f: 12, q: ramS },
    { f: 14, q: pose({ px: 28, pz: -17, yaw: -42, twist: -47, pitch: 23, lBig: 1.1 }, { L: [84, -4, 40] }, ramS) },
    { f: 18, q: pose({ px: 27, pz: -15, yaw: -36, twist: -40, pitch: 16, lBig: 1, ...L(-4, 12, 1, 58, 6, 6) }, { L: [19, -3, 0], eL: [0, 0.6, -1], R: [-2, -8, -8], eR: [-1, -0.5, 0], chest: true }, ramS) },
    { f: 23, q: pose({ px: 29, pz: -11, yaw: -22, twist: -30, pitch: 10, bend: 16, side: 6, hunch: 14, lRoll: 20, rRoll: -10, ...L(12, 13, 3, 40, 8, 10), ...R(35, -11, 0, 0, -20, -18) }, { L: [13, 0, 3], eL: [0, 0.5, -1], R: [0, -6, -10], eR: [-1, -0.5, -0.3], chest: true }) },
    { f: 28, q: ended(P1_END, CARRY) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ PUNCH TWO: THE SCOOP
const P2_END = pose({ px: 0, py: 0, pz: -10, yaw: 40, twist: 34, pitch: 4, bend: 10, side: -2, hunch: 12, faceTurn: 0, ...L(-9, 15, 0, 16, 56, 50), ...R(6, -13, 0, 8, -10, -12), lRoll: 20, rRoll: 40 }, { L: [-1, 8, -2], eL: [-1, 0.5, 0], R: [17, 2, 3], eR: [0, -0.5, -1], chest: true });
const scoopW: Full = pose({ px: -5, py: -4, pz: -21, yaw: -44, twist: -40, pitch: 12, bend: 30, side: 20, hunch: 18, shrug: 0.4, faceTurn: 2, faceUp: 18, ...L(-6, 15, 0, 30, -10, 4), ...R(4, -14, 0, 0, -44, -46), rRoll: -80, lRoll: 10 }, { R: [-26, -24, 11], eR: [-1, -0.6, 0.4], L: [12, 1, 6], eL: [0.2, 0.5, -1], chest: 'L' });
const scoopS: Full = pose({ px: 25, py: 0, pz: -4, yaw: 26, twist: 26, pitch: 0, bend: -2, side: -8, hunch: 4, shrug: 0, faceTurn: 0, faceUp: 14, ...L(2, 13, 0, 56, 24, 20), ...R(30, -8, 0, 30, 6, 4), rRoll: -90, rBig: 1.3, lRoll: 0 }, { R: [58, 2, 58], eR: [0.4, -0.4, -1], L: [-6, 9, -8], eL: [-1, 0.5, -0.2], chest: 'L' });
const scoopT: Full = pose({ px: 25, pz: 5, yaw: 40, twist: 38, pitch: -8, bend: -20, side: -14, faceUp: 40, ...L(8, 12, 1, 66, 30, 24), ...R(31, -7, 1.5, 54, 14, 10), rBig: 1.2 }, { R: [38, 4, 99], eR: [1, -0.6, 0], L: [-9, 9, -13], eL: [-1, 0.6, 0], chest: 'L' }, scoopS);
const punch2: Blow = {
  id: 'punch2', was: 'cross', long: 28, from: 12, hit: 14, limb: 'fistR', place: PLACE.punch2,
  keys: [
    { f: 0, q: P1_END },
    { f: 5, q: pose({ px: -1, py: -3, pz: -17, yaw: -34, twist: -36, pitch: 12, bend: 28, side: 16, hunch: 18, faceTurn: 2, faceUp: 10, ...L(-8, 15, 0, 34, 0, 8), ...R(4.5, -14, 0, 0, -36, -38), rRoll: -60 }, { R: [-14, -26, 18], eR: [-1, -0.6, 0], L: [12, 0, 5], eL: [0.1, 0.5, -1], chest: 'L' }) },
    { f: 10, q: scoopW },
    { f: 12, q: pose({ px: -6, pz: -23, yaw: -48, twist: -43, side: 22 }, { R: [-30, -22, 12] }, scoopW) },
    // (off the floor with it: hips first, the fist a hand's breadth over the stones)
    { f: 13, q: pose({ px: 13, py: -2, pz: -16, yaw: -6, twist: -20, pitch: 12, bend: 18, side: 8, hunch: 10, faceUp: 8, ...L(-2, 14, 0, 44, 6, 10), ...R(26, -9, 2, 0, -10, -10), rRoll: -90, rBig: 1.15 }, { R: [22, -18, 14], eR: [-0.4, -0.8, 0], L: [2, 8, -2], eL: [-1, 0.6, -0.4], chest: 'L' }) },
    { f: 14, q: scoopS },
    { f: 15, q: scoopT },
    { f: 18, q: pose({ px: 26, pz: 6, yaw: 44, twist: 42, bend: -22, rBig: 1.05 }, { R: [32, 8, 101] }, scoopT) },
    { f: 22, q: pose({ px: 28, py: 0, pz: -5, yaw: 44, twist: 38, pitch: 0, bend: 0, side: -6, hunch: 8, faceUp: 6, ...L(17, 14, 2, 36, 44, 36), ...R(34, -11, 0, 14, 0, -4), rRoll: -20 }, { R: [16, 2, 14], eR: [0.4, -0.7, -0.6], L: [-3, 9, -7], eL: [-1, 0.5, -0.2], chest: true }) },
    { f: 28, q: ended(P2_END, CARRY) },
  ],
};
// ------------------------------------------------------------------------------------------------------------------------------ PUNCH THREE: THE HAYMAKER
const hayW: Full = pose({ px: -13, py: 3, pz: -11, yaw: 68, twist: 52, pitch: -8, bend: 4, side: -10, roll: -4, hunch: 6, shrug: 0, faceTurn: 0, faceUp: 4, ...L(-12, 15, 0, 0, 70, 60), ...R(6, -6, 17, 20, 10, 10, 24), lRoll: 60, rRoll: 60 }, { L: [-46, 22, 60], eL: [-0.4, 0.4, 1], R: [21, 8, 4], eR: [0, -0.6, -1], chest: 'R' });
const hayS: Full = pose({ px: 27, py: -2, pz: -17, yaw: -46, twist: -40, pitch: 26, bend: 24, side: 6, hunch: 12, shrug: 0, faceTurn: 0, faceUp: 6, ...L(-15, 10, 21, 74, 0, 0, -40), ...R(36, -10, 0, 0, -14, -16), lRoll: 90, lBig: 1.5 }, { L: [72, 4, 40], eL: [0, 1, 0.5], R: [-9, -9, 0], eR: [-1, -0.6, 0.4], chest: 'R' });
const punch3: Blow = {
  id: 'punch3', was: 'hook', long: 32, from: 13, hit: 15, limb: 'fistL', place: PLACE.punch3,
  keys: [
    { f: 0, q: P2_END },
    { f: 5, q: pose({ px: -7, py: 2, pz: -13, yaw: 56, twist: 44, pitch: 2, bend: 10, side: -2, hunch: 10, ...L(-10, 15, 0, 6, 64, 56), ...R(7, -10, 4, 20, 0, 0, 10), lRoll: 40, rRoll: 50 }, { L: [-26, 30, 34], eL: [-1, 0.5, 0], R: [19, 5, 3], eR: [0, -0.6, -1], chest: 'R' }) },
    { f: 10, q: hayW },
    { f: 13, q: pose({ px: -15, pz: -12, yaw: 72, twist: 56, bend: 2, ...R(8, -6, 19, 14, 10, 10, 26) }, { L: [-51, 14, 62] }, hayW) },
    // (the foot comes down, the hips are round already, the fist still wide out behind)
    { f: 14, q: pose({ px: 12, py: 0, pz: -13, yaw: 6, twist: 28, pitch: 12, bend: 14, side: 0, hunch: 8, faceTurn: 0, faceUp: 4, ...L(-12, 14, 2, 50, 40, 30), ...R(33, -10, 3, 0, -6, -6), lRoll: 80, rRoll: 40, lBig: 1.2 }, { L: [10, 50, 62], eL: [-0.4, 0.6, 1], R: [4, -8, 2], eR: [-1, -0.7, 0], chest: 'R' }) },
    { f: 15, q: hayS },
    { f: 16, q: pose({ px: 30, pz: -19, yaw: -72, twist: -46, bend: 28, lBig: 1.25, ...L(-10, 8, 25, 74, -30, -20, -40) }, { L: [60, -28, 32] }, hayS) },
    // (it takes him with it: the back foot comes round past the other and has to catch him)
    { f: 18, q: pose({ px: 31, py: -6, pz: -20, yaw: -96, twist: -46, bend: 30, lBig: 1.05, ...L(12, 2, 22, 50, -50, -40, 0) }, { L: [36, -40, 26], eL: [0, 1, 0.4] }, hayS) },
    { f: 21, q: pose({ px: 34, py: -9, pz: -21, yaw: -104, twist: -40, pitch: 16, bend: 30, side: 2, hunch: 14, faceTurn: 0, faceUp: 4, lBig: 1, ...L(48, -4, 0, 0, -44, -30), ...R(35, -14, 0, 24, -80, -70), lRoll: 60 }, { L: [32, -38, 24], eL: [0, 1, 0], R: [-3, -9, -6], eR: [-1, -0.6, 0], chest: 'R' }) },
    { f: 25, q: pose({ px: 35, py: -4, pz: -14, yaw: -62, twist: -22, pitch: 12, bend: 24, side: 2, hunch: 16, faceTurn: 0, ...L(44, 4, 4, 20, -10, 4), ...R(34.5, -15, 0, 20, -46, -48), lRoll: 30 }, { L: [12, 0, 0], eL: [0, 0.6, -1], R: [8, -2, 0], eR: [-0.2, -0.7, -1], chest: true }) },
    { f: 32, q: ended(GUARD, CARRY) },
  ],
};
void next;
export const BLOWS: Record<string, Blow> = { punch1, punch2, punch3 };
/** Him at a picture of a blow (whole or not), as the game sees him: from the place the rules have him at. */
export function at(b: Blow, f: number): { q: BrPose & { lBig: number; rBig: number }; s: Skeleton; place: number } {
  const i = Math.max(0, Math.min(b.long, Math.floor(f))), j = Math.min(b.long, i + 1), place = (b.place[i] + (b.place[j] - b.place[i]) * (f - i)) * TILE, q = bonesOf(carried(between(b.keys, f), place));
  return { q, s: posed(q), place };
}
export type { V3 };
