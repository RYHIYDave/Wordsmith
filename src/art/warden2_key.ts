// THE WARDEN'S ENTRANCE, HIS POSES (act1/warden2.gd; art/warden2_sculpt.ts): the great key stood in a lock in the floor before him, both
// fists on its bow, turned with his whole body; then drawn out and laid over his left shoulder, the maul in his right. Pictures: tools/warden2_poses.ts
import type { V3 } from './skeleton';
import { GREAT, WD_STAND } from './warden2_sculpt';
import type { WdPose } from './warden2_sculpt';

const D = Math.PI / 180;
/** The key as it is here: as tall as the hero; how much of its bit is down in the lock; where the lock is before him. */
export const KEY_BIG = 1.5;
export const KEY_IN = 18;
export const LOCK: V3 = [43, 0, 0];
const GOLD = '#ffb238';

/** Both fists on the key's bow, it turned `turn` degrees (0: across him), his hands gone round with it. */
export function atKey(turn: number, more: Partial<WdPose>, light = 1): Partial<WdPose> {
  const z = GREAT * KEY_BIG - KEY_IN;
  const at: V3 = [LOCK[0], LOCK[1], z];
  const y: V3 = [-Math.sin(turn * D), Math.cos(turn * D), 0];
  const R = 8.5 * KEY_BIG;
  const fist = (s: number): V3 => [at[0] + y[0] * R * s, at[1] + y[1] * R * s, at[2] + 1];
  return {
    ...WD_STAND,
    great: 1, greatBig: KEY_BIG, greatWay: [0, 0, -1], greatY: y, keyAt: at, greatHot: 0.35 + 0.35 * light,
    handL: fist(1), handLWay: [0, 0, 1], handR: fist(-1), handRWay: [0, 0, 1], two: 0,
    // (the maul stood on its head by him, out of his way)
    grip: [-14, -50, 74.4], haft: [0, 0, -1], strike: [1, 0, 0], gripR: 5,
    lamps: light > 0 ? [{ at: [LOCK[0] + 4, LOCK[1], 10], color: GOLD, reach: 95, power: 2.1 * light, wrap: 0.75 }] : [],
    ...more,
  };
}

export const KEY_POSES: Record<string, { yaw: number; pose: Partial<WdPose> }> = {
  // (bent over it, his back to whoever comes; the first of the light)
  back: { yaw: 180, pose: atKey(-8, { hip: [-17, 0, -14], lean: 46, hipLean: 20, twist: 0, roll: 0, headUp: -20, headTurn: 0, footL: [-4, 25, 7], footR: [-16, -24, 7], shL: [6, 0, 2], shR: [6, 0, 2], elbowL: [-0.3, 1, 0.1], elbowR: [-0.3, -1, 0.1], heat: 0.35 }, 1.7) },
  // (the turn, all of him in it: his back leg driven straight, his shoulders gone round with the key)
  turn: { yaw: 40, pose: atKey(-34, { hip: [-6, 3, -11], lean: 32, hipLean: 13, twist: -26, hipTwist: -12, roll: 4, headUp: 10, headTurn: -8, jaw: 0.9, grip: [-34, -52, 74.4], keySwing: [-1.3, 0.9, 0.3], footL: [16, 27, 7], footR: [-34, -22, 9], outL: 20, outR: -30, toeR: 26, shL: [8, -2, 3], shR: [7, 2, 3], elbowL: [-0.2, 1, 0.2], elbowR: [-0.5, -1, 0.1], heat: 0.9, swing: [-0.45, 0.1, 0] }, 1.3) },
  // (drawn out and held up in his fist like a mace of office, its bit over his horns; he stands to all his height, the maul in the other)
  risen: { yaw: 6, pose: { ...WD_STAND, hip: [0, 0, 3], lean: 2, hipLean: 0, twist: -4, roll: 0, headUp: -8, headTurn: 0, jaw: 0.35, great: 1, greatBig: KEY_BIG, greatHot: 0.45, greatY: [0, 1, 0], handL: [18, 60, 93], greatWay: [0.04, 0.2, 1], elbowL: [-0.5, 1, -0.7], shL: [2, 0, 3], footL: [2, 22, 7], footR: [-3, -22, 7], heat: 0.95, breath: 1.5 } },
};
