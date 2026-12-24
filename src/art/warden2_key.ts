// THE WARDEN'S ENTRANCE, HIS POSES (act1/warden2.gd; art/warden2_sculpt.ts): the great key stood in a lock in the floor before him, both
// fists on its bow, turned with his whole body; then drawn out and laid over his left shoulder, the maul in his right. Pictures: tools/warden2_poses.ts
import type { V3 } from './skeleton';
import { GREAT, WD_STAND } from './warden2_sculpt';
import type { WdPose } from './warden2_sculpt';
import { SWING_BASE, keyed, made, moveOf } from './warden2_moves';
import type { Key, Mv, WdMove } from './warden2_moves';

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

// =================================================================================================
// THE SAME, MOVING (tools/bake_warden2_entrance.ts). The key's own turn is told in `greatTurn` (degrees from across him); his fists go round with it.
const E = (f: number, l: number, u: number): V3 => [f, l, u];
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** His fists on the bow, the key in its lock, for what the keys say of the rest of him. */
function onKey(q: Mv, light: number): Mv {
  const k = atKey(q.greatTurn ?? 0, {}, light);
  return { ...q, great: 1, greatBig: KEY_BIG, greatWay: k.greatWay as V3, greatY: k.greatY, keyAt: k.keyAt, greatHot: k.greatHot as number, handL: k.handL as V3, handLWay: k.handLWay, handR: k.handR, handRWay: k.handRWay, two: 0, lamps: k.lamps };
}
const AT_KEY: Mv = { ...SWING_BASE, grip: E(-14, -50, 74.4), th: 270, az: 0, gripR: 5 };

/** THE TURN, 24 pictures a second: he sets himself; it does not want to go (his shoulders take it, his back rises, a foot slides); on the
 *  40th it gives, all at once, and he goes round with it and hangs on it. */
export const TURN_N = 52;
export const TURN_GIVES = 40;
const T0: Partial<Mv> = { hip: E(-9, 0, -20), lean: 40, hipLean: 17, twist: 6, hipTwist: 2, roll: -2, headUp: 0, headTurn: 0, headTilt: 0, jaw: 0, grip: E(-34, -52, 74.4), keySwing: E(-1.3, 0.9, 0.3), footL: E(16, 27, 7), footR: E(-28, -22, 9), outL: 20, outR: -30, toeR: 22, shL: E(7, 0, 1), shR: E(7, 0, 1), elbowL: E(-0.2, 1, 0.2), elbowR: E(-0.5, -1, 0.1), heat: 0.5, greatTurn: 8 };
const turnRaw0 = keyed([
  [0, T0, 'lin'],
  // (his weight down into his legs)
  [6, { hip: E(-10, 1, -25), lean: 45, headUp: -8, greatTurn: 7, breath: 1.5, shL: E(8, 0, 5), shR: E(8, 0, 5) }, 'io'],
  // (and against it: his back comes up, his head goes down between his shoulders; the key a hair)
  [16, { hip: E(-7, 2, -15), lean: 38, hipLean: 13, twist: -4, hipTwist: -4, roll: 3, headUp: -4, jaw: 0.5, greatTurn: 3, footR: E(-32, -22, 9), toeR: 26, shL: E(9, -1, 8), shR: E(9, 1, 8), heat: 0.7, breath: 2.4 }, 'io'],
  // (his foot slides; he gets under it again)
  [21, { hip: E(-9, 2, -20), lean: 42, footR: E(-37, -23, 9), toeR: 30, greatTurn: 2, jaw: 0.3, headUp: -10 }, 'out'],
  [34, { hip: E(-4, 3, -9), lean: 33, hipLean: 9, twist: -11, hipTwist: -8, roll: 6, headUp: 9, jaw: 1, greatTurn: -7, shL: E(10, -2, 9), shR: E(10, 2, 9), heat: 0.95, breath: 3 }, 'io'],
  [TURN_GIVES - 1, { hip: E(-4, 3, -8), twist: -13, greatTurn: -9, headUp: 11 }, 'lin'],
  // (it gives)
  [TURN_GIVES, { hip: E(-7, 4, -13), lean: 31, twist: -22, hipTwist: -13, roll: 3, greatTurn: -30, headUp: 8, elbowR: E(-0.3, -1, -0.3) }, 'lin'],
  [TURN_GIVES + 1, { hip: E(-11, 6, -18), lean: 32, twist: -31, hipTwist: -17, roll: 1, greatTurn: -52, headUp: 2, shL: E(7, 0, 0), shR: E(8, 0, -1), keySwing: E(-1.1, 1.3, 0.3), elbowR: E(-0.3, -1, -0.8), swing: E(-0.4, 0.5, 0) }, 'lin'],
  [TURN_GIVES + 4, { hip: E(-12, 6, -20), lean: 34, twist: -33, greatTurn: -56, headUp: 0, jaw: 0.6 }, 'out'],
  [TURN_N - 1, { hip: E(-12, 6, -18), lean: 33, twist: -32, greatTurn: -55, headUp: 4, jaw: 0.3, breath: 0.6, swing: E(0, 0, 0) }, 'io'],
], AT_KEY);
const turnRaw = (f: number): Mv => {
  const q = turnRaw0(f);
  const strain = f > 9 && f < TURN_GIVES ? clamp01((f - 9) / 20) : 0;
  const j = strain * (Math.round(f) % 2 ? 0.8 : -0.8);
  const light = f < TURN_GIVES ? 0.8 + 0.55 * clamp01(f / 36) + 0.12 * Math.sin(f * 1.7) : 1.9 - 0.5 * clamp01((f - TURN_GIVES) / 10);
  return onKey({ ...q, hip: [q.hip[0], q.hip[1] + j, q.hip[2] + j * 0.4], greatTurn: (q.greatTurn ?? 0) + j * 0.6 }, light);
};

/** AT HIS WORK, from the side the turn is seen from, bent over the key, his head down (he does not look up as the hero comes in): he leans
 *  his weight on it, it gives nothing, he lets off, and again. Goes round, and goes over into the turn. */
export const WORK_N = 20;
const W0: Partial<Mv> = { ...T0, headUp: -5, breath: 0 };
const workRaw0 = keyed([
  [0, W0, 'lin'],
  [6, { hip: E(-9.5, 1, -23), lean: 43, twist: 0, roll: 1, headUp: -8, greatTurn: 4, shL: E(8, 0, 5), shR: E(8, 0, 5), breath: 1.6, heat: 0.6 }, 'io'],
  [10, { hip: E(-9, 1, -22), twist: -2, greatTurn: 3, breath: 1.8 }, 'lin'],
  [14, { hip: E(-9.5, 0, -19), lean: 39, twist: 7, roll: -2, headUp: -5, greatTurn: 9, shL: E(6, 0, 0), shR: E(6, 0, 0), breath: 0, heat: 0.5 }, 'io'],
  [20, W0, 'io'],
], AT_KEY);
const workRaw = (f: number): Mv => { const q = workRaw0(f); const s = f > 5 && f < 11 ? (Math.round(f) % 2 ? 0.5 : -0.5) : 0; return onKey({ ...q, hip: [q.hip[0], q.hip[1] + s, q.hip[2]] }, 0.9); };

/** HE LIFTS HIS HEAD, the last door fallen, 24 pictures a second: hung on the turned key as the turn left him, his head down; then it comes up,
 *  slow and then all at once, and he looks down the whole hall at the hero. */
export const LIFT_N = 12;
const L0 = turnRaw0(TURN_N - 1);
const liftRaw0 = keyed([
  [0, { ...L0, headUp: -14, jaw: 0 }, 'lin'],
  [3, { headUp: -17, hip: E(-12, 6, -19) }, 'io'],
  [8, { headUp: 26, hip: E(-11, 5, -14), lean: 27, twist: -26, shL: E(5, 0, 2), shR: E(5, 0, 2), heat: 1, jaw: 0.15 }, 'io'],
  [LIFT_N - 1, { headUp: 24, breath: 1 }, 'out'],
], L0);
const liftRaw = (f: number): Mv => onKey(liftRaw0(f), 1.1);
/** (the same, the hero down the hall at the other side of the screen: his head comes round to them as it comes up) */
const liftSide = (f: number): Mv => { const q = liftRaw0(f); const k = clamp01((f - 3) / 5); const s = k * k * (3 - 2 * k); return onKey({ ...q, headTurn: (q.headTurn ?? 0) - 72 * s }, 1.1); };

/** HE STANDS OVER THE HERO, 30 pictures a second: the key swung up out of the dark into his raised fist (0 to 9); held, breathing (10 to 21, gone
 *  round, slower); then put back on its ring the way he takes it off for his call (his `summon`), and he stands as his fight has him. */
export const RISE_N = 52;
export const RISE_HELD: readonly [number, number] = [10, 22];
const R = KEY_POSES.risen.pose;
const callAt = moveOf('summon');
const UP: Partial<Mv> = { ...SWING_BASE, hip: R.hip as V3, lean: 2, hipLean: 0, twist: -4, hipTwist: 0, roll: 0, hipRoll: 0, headUp: -8, headTurn: 0, headTilt: 0, jaw: 0.35, great: 1, greatBig: KEY_BIG, greatHot: 0.45, handL: R.handL as V3, greatWay: R.greatWay as V3, elbowL: R.elbowL as V3, shL: R.shL as V3, footL: R.footL as V3, footR: R.footR as V3, heat: 0.95, breath: 0.6 };
const riseRaw0 = keyed([
  [0, { ...UP, hip: E(-1, -2, -9), lean: 14, hipLean: 4, twist: 14, headUp: -14, handL: E(20, 50, 66), greatWay: E(0.5, 0.35, 0.85), shL: E(3, 0, 0), jaw: 0, heat: 0.5 }, 'lin'],
  [6, { ...UP, hip: E(1, 1, 5), lean: -3, twist: -8, headUp: -5, handL: E(17, 60, 97), jaw: 0.6 }, 'out'],
  [10, UP, 'io'],
  [16, { breath: 2.4, headUp: -7, handL: E(18, 60, 94) }, 'io'],
  [22, UP, 'io'],
], SWING_BASE);
/** (from there into his call's own twentieth picture, the key at its highest, its length turned from the eye as it goes; and that call backward) */
const RISE_TURNS = 28;
const lerpMv = (a: Mv, b: Mv, k: number): Mv => keyed([[0, a, 'lin'], [1, b, 'lin']], a)(k);
const riseRaw = (f: number): Mv => {
  if (f <= RISE_HELD[1]) return riseRaw0(f);
  if (f <= RISE_TURNS) { const k = (f - RISE_HELD[1]) / (RISE_TURNS - RISE_HELD[1]); return { ...lerpMv(UP as Mv, callAt.raw(20), k * k * (3 - 2 * k)), greatY: undefined, greatBig: KEY_BIG + (1 - KEY_BIG) * k }; }
  const q = callAt.raw(20 - (20 * (f - RISE_TURNS)) / (RISE_N - 1 - RISE_TURNS));
  return { ...q, greatBig: 1 };
};

export const KEY_MOVES: readonly WdMove[] = [
  made('work', WORK_N, 10, workRaw, true, 0),
  made('turn', TURN_N, 24, turnRaw, false, 0),
  made('lift', LIFT_N, 24, liftRaw, false, 0),
  made('liftL', LIFT_N, 24, liftSide, false, 0),
  made('rise', RISE_N, 30, riseRaw, false, 0),
];
