// THE WARDEN PAINTED ANEW: HIS GREAT MOMENTS, one pose each (art/warden_anew.ts; his hands: warden_anew_grips.ts): the keys his moves are made on.
import type { WnPose } from './warden_anew';
import { HANG, HEAVE, SET, TAKE, one } from './warden_anew_grips';
import { KEY_MOVES, KEY_POSES } from './warden2_key';
import { WD_STAND } from './warden2_sculpt';
import { E, SWING_BASE, moveOf, walkRaw } from './warden2_moves';
import type { Mv } from './warden2_moves';

const B = SWING_BASE;
const foot = (ball: number, l: number, toe: number, up: number, out: number): [number, number, number] => { const D = Math.PI / 180, t = toe * D, back = -7 * Math.cos(t) + 7 * Math.sin(t); return [ball + back * Math.cos(out * D), l + back * Math.sin(out * D), 7 * Math.sin(t) + 7 * Math.cos(t) + up]; };
const walk = (f: number): Mv => { const w = walkRaw(f); return { ...w, lean: 30, hipLean: 10, twist: -20 - 5 * Math.cos((f / 12) * 6.283), roll: -9 + w.roll * 0.4, shR: HANG.shR, shL: HANG.shL, grip: HANG.grip, gripR: 3, th: HANG.th, az: HANG.az, elbowR: HANG.elbowR }; };

/** THE SWING: hung over his back, every bit of him behind it; and come down, all of him after it. */
const SWING_UP: Mv = { ...B, hip: E(-16, -3, -11), lean: -34, hipLean: -18, twist: -26, hipTwist: -20, roll: -5, headUp: -10, headTurn: 6, jaw: 1, grip: E(-34, -8, 117), th: 219, az: 8, gripR: 5, footL: E(16, 19, 25), toeL: 14, outL: 18, footR: E(-28, -20, 7), outR: -40, shL: E(4, -4, 9), shR: E(-2, 1, 8), elbowL: E(0.2, 1, 0.5), elbowR: E(0.3, -1, 0.5), breath: 2.4, heat: 1, keySwing: E(0.5, 0.2, 0), swing: E(-0.35, 0, 0), swingLow: E(-0.6, 0, 0) };
const SWING_DOWN: Mv = { ...B, hip: E(22, 1, -17), lean: 60, hipLean: 31, twist: 2, hipTwist: 4, roll: 0, headUp: -4, headTurn: 0, jaw: 1, grip: E(64, -5, 37), th: -14, az: 3, gripR: 5, footL: E(42, 16, 7), outL: 8, footR: foot(-30, -17, 48, 0, -16), toeR: 48, outR: -16, shL: E(6, -2, 1), shR: E(6, 2, 1), elbowL: E(-0.5, 0.35, -1), elbowR: E(-0.5, -0.6, -0.6), heat: 1, keySwing: E(0.35, 0.3, 0), swing: E(-0.7, 0.1, 0.55), swingLow: E(-1.15, 0.2, 0.75) };
/** THE LOCKDOWN: out past his right shoulder, on his toes under it; off the floor; and driven in, he on one knee behind it. */
const LOCK_UP: Mv = { ...B, hip: E(-5, 3, 5), lean: -22, hipLean: -10, twist: 2, hipTwist: 0, roll: 7, headUp: -4, jaw: 1, grip: E(-24, -10, 131), th: 350, az: -106, gripR: 5, footL: foot(14, 21, 24, 0, 24), toeL: 24, footR: foot(-1, -21, 24, 0, -26), toeR: 24, shL: E(0, -3, 8), shR: E(0, 1, 9), elbowL: E(-0.4, 1, 0.6), elbowR: E(0.4, -1, 0.05), breath: 2.6, heat: 1, keySwing: E(0.1, 0.4, 0) };
const LOCK_LEAP: Mv = { ...LOCK_UP, hip: E(6, 0, 36), lean: -16, hipLean: -10, headUp: -8, th: 352, grip: E(-9, -8, 164.5), footL: foot(4, 21, 40, 36, 20), footR: foot(-24, -18, 62, 30, -18), toeL: 40, toeR: 62, swing: E(-0.3, 0, -0.5), swingLow: E(-0.4, 0, -0.9) };
const LOCK_DOWN: Mv = { ...B, hip: E(8, 1, -27), lean: 27, hipLean: 12, twist: -20, hipTwist: -4, headUp: 4, headTurn: -9, jaw: 1, th: 270, az: -90, grip: E(52, -26, 74.4), gripR: 5, shL: E(10, -1, -3), shR: E(8, -2, 0), footL: E(24, 24, 7), outL: 24, footR: foot(-30, -18, 66, 0, -14), toeR: 66, outR: -14, elbowL: E(-0.4, 1, -0.1), elbowR: E(-0.4, -1, 0.1), heat: 1, keySwing: E(0.4, -0.3, 0), swing: E(-0.2, 0, 0.8), swingLow: E(-0.6, 0.1, 1.3) };
/** THE IRON: wound back over his right leg till he all but falls; and hurled. */
const at = (name: string, f: number): Mv => ({ ...moveOf(name).raw(f) });
const BOLT_UP: Mv = { ...at('attack', 18), hip: E(-16, -8, -12), lean: -26, hipLean: -13, twist: 60, hipTwist: 30, roll: -13, handL: E(-42, 42, 108), footL: E(17, 25, 25), toeL: 18, swing: E(0.2, 0.3, 0) };
const BOLT_OUT: Mv = { ...at('attack', 21), hip: E(22, 3, -14), lean: 34, hipLean: 18, twist: -48, hipTwist: -28, headUp: 6, jaw: 1, handL: E(84, 22, 86), footL: E(48, 18, 7), footR: foot(-16, -18, 48, 0, -22), toeR: 48, swing: E(-0.7, 0.3, 0.3), swingLow: E(-1.1, 0.5, 0.5) };
const CALL_UP: Mv = { ...at('summon', 25), hip: E(-5, -4, 3), lean: -20, hipLean: -9, handL: E(8, 46, 142), jaw: 1 };
const CALL_TURN: Mv = { ...at('summon', 33), hip: E(18, 1, -16), lean: 36, hipLean: 19, handL: E(70, 42, 76), swing: E(-0.6, 0.1, 0.2), swingLow: E(-0.9, 0.2, 0.3) };
const both = { side: 1, gl: 22 } as const;
const right = { side: 1 } as const;
const lift = KEY_MOVES.find((m) => m.name === 'lift')!, turnM = KEY_MOVES.find((m) => m.name === 'turn')!, rise = KEY_MOVES.find((m) => m.name === 'rise')!, workM = KEY_MOVES.find((m) => m.name === 'work')!;

export const POSES: Record<string, Partial<WnPose>> = {
  stand: { ...WD_STAND, ...pick(TAKE[0]) },
  drag: one(walk(2), { side: -1 }), drag2: one(walk(8), { side: -1 }),
  lean: SET[33],
  swingUp: one(SWING_UP, both), swingDown: one(SWING_DOWN, both),
  lockUp: one(LOCK_UP, both), lockLeap: one(LOCK_LEAP, both), lockDown: one(LOCK_DOWN, { side: 1, gl: 24 }),
  boltUp: one(BOLT_UP, right), boltOut: { ...one(BOLT_OUT, right), openL: 1, thumbL: E(0.3, -1, 0.2) }, callUp: one(CALL_UP, right), callTurn: one(CALL_TURN, right),
  die: one(at('die', 9), right),
  key: turnM.at(34), keyGives: turnM.at(44), lift: lift.at(10), risen: rise.at(14), work: workM.at(3),
  ...Object.fromEntries(TAKE.map((p, i) => [`take${i}`, p])), ...Object.fromEntries(SET.map((p, i) => [`set${i}`, p])), ...Object.fromEntries(HEAVE.map((p, i) => [`heave${i}`, p])),
};
function pick(p: WnPose): Partial<WnPose> { return { elbowR: p.elbowR, thumbR: p.thumbR }; }
void KEY_POSES;
