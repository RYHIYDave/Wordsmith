// THE GLADIATOR WITH SWORD AND SHIELD: THRUST, SHOWSTOPPER, DISCUS (1 January 2027: “stab, slash, shield bash to the face, then one long lunging thrust”; “drops low, sweeps the sword all the way round and
// rips it upward, everyone goes up with it; ends with his arms out to the crowd”; “an athlete's wind-up: coils, turns once, lets go; catches the shield behind his back without looking”).
//   ONE, THE STAB      upright, short, high: from behind the shield to the throat.                                              lands at 5 of 13
//   TWO, THE SLASH     the blade from behind his back, over the right shoulder and through at breast height, out to his left.   lands at 8 of 18
//   THREE, THE BASH    off the back foot, the shield's whole face into theirs, his own sword high behind him.             lands at 5 of 16
//   FOUR, THE LUNGE    down on the back leg, and from the toe behind him to the point one line, as long as he can be.            lands at 8 of 24
// His hips go left, left, right, left: each blow is wound up by the one before it, and no two have one shape.
import { k, mv } from './gladiator_keys';
import type { Move, P } from './gladiator_keys';
import { TWO } from './gladiator_two';
import { LIFE } from './gladiator_life';
export { FPS, REST, U, at, poseAt } from './gladiator_keys';
export type { GBones, Key, Move, P } from './gladiator_keys';

/** After the first: up behind the shield, the sword drawn back beside his head. */
const T1: P = { px: 2, py: 0, pz: -6, yaw: 0, pitch: 4, roll: 0, twist: -8, bend: 2, side: 0, faceTurn: 0, faceUp: 4, lhx: 11, lhy: 8, lhz: -4, le: 10, sAz: 30, sEl: 8, rhx: 3, rhy: -13, rhz: 4, re: 20, wAz: -70, wEl: 55, rfx: 11, rfy: -6.5, rft: -8, lfx: -9, lfy: 6, lft: 44, lfp: 6, lfz: 0.6, rk: -6, lk: 32 };
/** After the second: turned open to his left, the sword out there behind his own shield, the left shoulder drawn back. */
const T2: P = { px: 4, py: 2, pz: -8, yaw: 34, pitch: 6, roll: 0, twist: 30, bend: 4, side: 0, faceTurn: 0, faceUp: 4, lhx: -5, lhy: 15, lhz: -3, le: 10, sAz: 70, sEl: 8, rhx: 14, rhy: -3, rhz: -3, re: 20, wAz: 4, wEl: 62, rfx: 12, rfy: -7, rft: 0, lfx: -10, lfy: 6, lft: 50, lfp: 14, lfz: 1.4, rk: 2, lk: 34 };
/** After the third: the right shoulder all the way back. */
const T3: P = { px: 1, py: 0, pz: -8, yaw: -34, pitch: 4, roll: 0, twist: -30, bend: 2, side: 0, faceTurn: 0, faceUp: 4, lhx: 12, lhy: 3, lhz: 0, le: 40, sAz: 14, sEl: 8, rhx: -10, rhy: -13, rhz: 0, re: 10, wAz: -120, wEl: 16, rfx: 12, rfy: -6, rft: -4, lfx: -14, lfy: 4, lft: 56, lfp: 10, lfz: 1, rk: -4, lk: 36 };

const TAP1 = mv(13, [
  k(0, {}),
  k(4, { px: -6, py: 0, pz: -6, yaw: -42, pitch: -5, roll: 0, twist: -42, bend: 2, side: 4, faceTurn: 0, faceUp: 4, lhx: 15, lhy: 4, lhz: -3, le: 20, sAz: 8, sEl: 8, rhx: -12, rhy: -7, rhz: -3, re: 20, wAz: 0, wEl: 14, rfx: 4, rfy: -6, rfz: 5, rfp: -16, rft: -12, lfx: -8, lfy: 6, lft: 34, lk: 28, rk: -10 }),
  k(5, { px: 9, py: 0, pz: -6, yaw: 32, pitch: 6, roll: 0, twist: 34, bend: 2, side: -4, faceTurn: 0, faceUp: 4, lhx: -2, lhy: 14, lhz: -6, le: 0, sAz: 82, sEl: 6, rhx: 19, rhy: 1, rhz: 7.4, re: 0, wAz: 0, wEl: 17, rfx: 17, rfy: -7, rft: -6, lfx: -9, lfy: 7, lft: 50, lfp: 34, lfz: 3, rk: -2, lk: 30 }, true),
  k(7, { px: 10, py: 0, pz: -6.5, yaw: 35, pitch: 7, roll: 0, twist: 37, bend: 2, side: -4, faceTurn: 0, faceUp: 4, lhx: -3, lhy: 14, lhz: -6, le: 0, sAz: 86, sEl: 6, rhx: 18.6, rhy: 2, rhz: 7.6, re: 0, wAz: 2, wEl: 19, rfx: 17, rfy: -7, rft: -6, lfx: -9, lfy: 7, lft: 50, lfp: 36, lfz: 3.2, rk: -2, lk: 30 }),
  k(13, { ...T1, rfx: 14 }),
], { hit: 5 });
const T1b: P = { ...T1, rfx: 14 };
const TAP2 = mv(18, [
  k(0, T1b),
  // (wound: the shield arm straight at them, the whole right side behind him, the blade hanging down his back)
  k(6, { px: -11, py: -1, pz: -8, yaw: -52, pitch: -10, roll: 0, twist: -50, bend: -8, side: 10, faceTurn: 0, faceUp: 4, lhx: 19, lhy: 5, lhz: 2, le: 20, sAz: 60, sEl: 10, rhx: -13, rhy: -11, rhz: 5, re: 50, wAz: -182, wEl: -72, rfx: 8, rfy: -6, rfz: 4, rfp: -14, rft: -16, lfx: -12, lfy: 6, lft: 30, lk: 22, rk: -14 }),
  k(7, { px: -10, py: -1, pz: -7, yaw: -36, pitch: -4, roll: 0, twist: -44, bend: -4, side: 8, faceTurn: 0, faceUp: 4, lhx: 14, lhy: 11, lhz: 2, le: 20, sAz: 70, sEl: 10, rhx: -15, rhy: -9, rhz: 11, re: 40, wAz: -172, wEl: 24, rfx: 16, rfy: -7, rfz: 3, rfp: -16, rft: -8, lfx: -12, lfy: 6, lft: 36, lfp: 16, lfz: 1.4, lk: 26, rk: -8 }, true),
  k(8, { px: 17, py: 0, pz: -10, yaw: 26, pitch: 12, roll: 0, twist: 24, bend: 6, side: -2, faceTurn: 0, faceUp: 2, lhx: -4, lhy: 16, lhz: -1, le: 0, sAz: 100, sEl: 8, rhx: 20, rhy: -2, rhz: 2, re: 40, wAz: -6, wEl: 1, rfx: 27, rfy: -8, rft: -2, lfx: -13, lfy: 7, lft: 50, lfp: 40, lfz: 3.6, lk: 30, rk: 2 }, true),
  // (and it drags his shoulders round after it)
  k(10, { px: 18, py: 2, pz: -11, yaw: 46, pitch: 10, roll: 0, twist: 50, bend: 6, side: -4, faceTurn: 0, faceUp: 4, lhx: -11, lhy: 13, lhz: 2, le: 0, sAz: 130, sEl: 8, rhx: 12, rhy: 14, rhz: 5, re: 40, wAz: 88, wEl: 42, rfx: 27, rfy: -8, rft: 4, lfx: -13, lfy: 7, lft: 56, lfp: 44, lfz: 4, lk: 34, rk: 8 }, true),
  k(18, { ...T2, rfx: 20, px: 8 }),
], { hit: 8 });
const T2b: P = { ...T2, rfx: 20, px: 8 };
const TAP3 = mv(16, [
  k(0, T2b),
  // (low, the shield drawn in to his left hip)
  k(4, { px: -6, py: 2, pz: -15, yaw: 46, pitch: 10, roll: 0, twist: 42, bend: 16, side: 0, faceTurn: 0, faceUp: 8, lhx: -10, lhy: 11, lhz: -6, le: 40, sAz: 56, sEl: 14, rhx: 15, rhy: 0, rhz: -3, re: 20, wAz: 0, wEl: 64, rfx: 17, rfy: -7, rft: -4, lfx: -12, lfy: 8, lfz: 1, lfp: 14, lft: 46, lk: 36, rk: -4 }),
  // (up into the face: the forearm across behind it, the left shoulder behind that, one line down to the right heel; the sword far behind him)
  k(5, { px: 21, py: 0, pz: -10, yaw: -30, pitch: 18, roll: 0, twist: -34, bend: 0, side: 4, faceTurn: 0, faceUp: 0, lhx: 13.5, lhy: -11, lhz: 11, le: 84, sAz: 0, sEl: 4, rhx: -16, rhy: -11, rhz: 2, re: 0, wAz: -172, wEl: 12, rfx: 34, rfy: -6, rft: -4, lfx: -7, lfy: 4, lft: 40, lfp: 44, lfz: 4, rk: -4, lk: 14 }, true),
  k(7, { px: 22, py: 0, pz: -10.5, yaw: -36, pitch: 19, roll: 0, twist: -38, bend: 0, side: 4, faceTurn: 0, faceUp: 0, lhx: 13.5, lhy: -11, lhz: 11.6, le: 84, sAz: -4, sEl: 6, rhx: -16.5, rhy: -10.5, rhz: 4, re: 0, wAz: -176, wEl: 18, rfx: 34, rfy: -6, rft: -4, lfx: -7, lfy: 4, lft: 42, lfp: 46, lfz: 4.2, rk: -4, lk: 14 }),
  k(11, { ...T3, px: 14, rfx: 27, rfz: 1.6, rfp: -8, lfx: -9, lfp: 24, lfz: 2 }, true),
  k(16, { ...T3, px: 4, rfx: 18, lfx: -12 }),
], { hit: 5 });
const T3b: P = { ...T3, px: 4, rfx: 18, lfx: -12 };
const TAP4 = mv(24, [
  k(0, T3b),
  // (down on the left leg, the point laid at them, the right knee coming up before him)
  k(7, { px: 4, py: 1, pz: -15, yaw: -50, pitch: -8, roll: 0, twist: -50, bend: 8, side: 12, faceTurn: 0, faceUp: 2, lhx: 17, lhy: 6, lhz: -4, le: 20, sAz: 24, sEl: 10, rhx: -16, rhy: -8, rhz: 2, re: 50, wAz: -4, wEl: 2, lfx: 6, lfy: 7, lft: 34, rfx: 22, rfy: -8, rfz: 7, rfp: -14, rft: -10, lk: 32, rk: -6 }),
  k(8, { px: 25, py: 0, pz: -17, yaw: 46, pitch: 30, roll: 0, twist: 34, bend: 14, side: 0, faceTurn: 0, faceUp: 0, lhx: -14, lhy: 13, lhz: 2, le: 0, sAz: 140, sEl: 10, rhx: 20.4, rhy: 3, rhz: -0.6, re: 0, wAz: 0, wEl: 0, rfx: 41, rfy: -9, rft: -4, lfx: -6, lfy: 9, lft: 60, lfp: 46, lfz: 4.4, rk: 0, lk: 26 }, true),
  k(12, { px: 27, py: 0, pz: -18, yaw: 50, pitch: 31, roll: 0, twist: 38, bend: 15, side: 0, faceTurn: 0, faceUp: 0, lhx: -15, lhy: 12, lhz: 4, le: 0, sAz: 146, sEl: 12, rhx: 20.4, rhy: 3.6, rhz: -0.6, re: 0, wAz: 1, wEl: 0, rfx: 41, rfy: -9, rft: -4, lfx: -5, lfy: 9, lft: 62, lfp: 50, lfz: 5, rk: 0, lk: 26 }),
  // (up off the front foot, a turn of the wrist with the blade: was that all of you?)
  k(18, { px: 9, py: -1, pz: -6, yaw: 14, pitch: 0, roll: 0, twist: 2, bend: -8, side: 0, faceTurn: 0, faceUp: 10, lhx: 2, lhy: 15, lhz: -6, le: 0, sAz: 64, sEl: 8, rhx: 10, rhy: -13, rhz: 0, re: 20, wAz: -30, wEl: 50, rfx: 16, rfy: -8, rfz: 1.5, rfp: -10, rft: -12, lfx: -3, lfy: 7, lft: 40, lfp: 14, lfz: 1, rk: -10, lk: 30 }, true),
  k(24, {}),
], { hit: 8 });
const home = (from: P): Move => mv(8, [k(0, from), k(8, {})]);

/** HIS ARMS TO THE CROWD, as the last of SHOWSTOPPER leaves him. */
const CROWD: P = { px: -1, py: -1, pz: -2, yaw: 8, pitch: -10, roll: 2, twist: -10, bend: -25, side: 0, faceTurn: -8, faceUp: 30, faceTilt: 0, lhx: -2, lhy: 19.4, lhz: 7, le: 10, sAz: 20, sEl: 10, rhx: -1, rhy: -20, rhz: 2, re: 10, wAz: -88, wEl: 14, lfx: -4, lfy: 12, lft: 44, rfx: 4, rfy: -12, rft: -24, lk: 34, rk: -22 };
/** Down on his feet: the left knee deep under him, the right leg long, the blade a hand above the floor at the whole length of his arm. */
const low = (spin: number, more: P = {}): P => ({ pin: 1, spin, px: 1, py: 5, pz: -14.5, yaw: -8, pitch: 26, roll: 4, twist: -6, bend: 26, side: 12, faceTurn: 20, faceUp: 8, lhx: 2, lhy: 17, lhz: 2, le: 20, sAz: 80, sEl: 20, rhx: 8, rhy: -14, rhz: -12.5, re: 20, wAz: -62, wEl: -4, lfx: 4, lfy: 6, lft: 30, lfp: 14, lfz: 1, rfx: -3, rfy: -19, rft: -44, lk: 44, rk: -50, ...more });
const HOLD = mv(30, [
  k(0, {}),
  k(4, { ...low(-34), yaw: -36, twist: -44, lhx: 14, lhy: 10, lhz: 0, sAz: 50, rhx: -8, rhy: -16, rhz: -10, wAz: -136, wEl: -6, faceTurn: 34 }),
  k(5, low(10), true),
  k(8, low(325), true),
  // (and up: from the floor before him to the sky, and all of him goes after it)
  k(9, { spin: 360, px: 4, py: 0, pz: -10, yaw: 10, pitch: 4, twist: 10, bend: -4, side: 4, faceTurn: 0, faceUp: 20, lhx: -4, lhy: 16, lhz: -4, le: 10, sAz: 90, sEl: 20, rhx: 17, rhy: -4, rhz: 6, re: 20, wAz: -4, wEl: 34, lfx: 8, lfy: 7, lft: 20, lfp: 10, lfz: 0.6, rfx: -6, rfy: -9, rft: -40, rfp: 30, rfz: 2, lk: 20, rk: -30 }, true),
  k(12, { spin: 360, px: 2, py: 0, pz: 0, yaw: 16, pitch: -8, twist: 14, bend: -18, side: -2, faceTurn: 0, faceUp: 40, lhx: -8, lhy: 17, lhz: -6, le: 0, sAz: 110, sEl: 10, rhx: 5, rhy: -4, rhz: 19.5, re: 10, wAz: 176, wEl: 74, lfx: 4, lfy: 7, lft: 24, lfp: 30, lfz: 2.6, rfx: -3, rfy: -9, rft: -30, rfp: 36, rfz: 3, lk: 24, rk: -26 }, true),
  k(15, { spin: 360, px: 0, py: 0, pz: -1, yaw: 14, pitch: -9, twist: 2, bend: -22, side: 0, faceTurn: -4, faceUp: 36, lhx: -3, lhy: 19, lhz: 0, le: 10, sAz: 84, sEl: 20, rhx: 1, rhy: -8, rhz: 18, re: 10, wAz: -130, wEl: 80, lfx: 0, lfy: 8, lft: 34, lfp: 10, lfz: 0.6, rfx: 1, rfy: -9, rft: -26, rfp: 12, rfz: 0.6, lk: 30, rk: -24 }),
  // (flung wide, a hair too far; and there he stands for a beat)
  k(17, { ...CROWD, spin: 360, bend: -28, lhz: 6, rhz: 5 }, true), k(20, { ...CROWD, spin: 360 }),
  k(30, { ...CROWD, spin: 360, faceTurn: 14, pz: -1.6 }),
], { hit: 9 });
const HOLD_ON = mv(32, [k(0, { ...CROWD, faceTurn: 14, pz: -1.6 }), k(16, { ...CROWD, faceTurn: -20, bend: -22 }), k(32, { ...CROWD, faceTurn: 14, pz: -1.6 })], { loop: true });
const HOLD_END = mv(10, [k(0, { ...CROWD, faceTurn: 14, pz: -1.6 }), k(10, {})]);

// --- DISCUS. The shield lies in his left hand by its rim; he coils to his left, deeper the longer he holds; goes once round to his right, and lets go.
const coil = (n: number, more: P = {}): P => ({ disc: 1, px: -4 - n, py: 2, pz: [-8, -13, -18][n - 1], yaw: [28, 40, 52][n - 1], pitch: [6, 12, 18][n - 1], roll: 0, twist: [34, 44, 52][n - 1], bend: [6, 12, 18][n - 1], side: -4, faceTurn: 0, faceUp: 4,
  lhx: [-11, -15, -16.5][n - 1], lhy: [15, 12, 10][n - 1], lhz: [-6, -2, 3][n - 1], le: 0, sAz: 200, sEl: 70, rhx: [14, 15, 13][n - 1], rhy: [0, 5, 10][n - 1], rhz: [-4, -7, -10][n - 1], re: 20, wAz: [-20, 4, 30][n - 1], wEl: [16, 10, 0][n - 1], lfx: -12, lfy: 9, lft: 56, rfx: 12, rfy: -9, rft: -2, lk: 44, rk: 6, ...more });
const swing = (n: number, frames: number, by: number): Move => mv(frames, [k(0, coil(n)), k(frames / 2, coil(n, { pz: (coil(n).pz as number) + 1.4, twist: (coil(n).twist as number) - by, lhz: (coil(n).lhz as number) - 1 - by * 0.1, rfp: 6 * (4 - n), rfz: 0.5 * (4 - n) })), k(frames, coil(n))], { loop: true });
const BIG_IN = mv(8, [k(0, {}), k(4, { disc: 0.6, px: 3, pz: -5, yaw: -10, twist: -18, bend: 0, lhx: 15, lhy: 3, lhz: -4, le: 0, sAz: 100, sEl: 60, rhx: 2, rhy: -13, rhz: -10, wAz: -60, wEl: 0, lfx: -6, rfx: 8 }), k(8, coil(1))]);
const BIG_GO = mv(20, [
  k(0, coil(3)),
  // (the turn: on the ball of his right foot, the disc dragged a long way behind)
  k(1, { ...coil(3), pin: -1, spin: -20, twist: 56, rfp: 10, rfz: 1 }, true),
  k(3, { ...coil(3), pin: -1, spin: -152, px: 4, pz: -16, yaw: 40, twist: 50, faceTurn: 40, lfz: 5, lfp: 30, lhx: -15, lhy: 13, lhz: 1 }, true),
  k(5, { ...coil(3), pin: -1, spin: -290, px: 8, pz: -12, yaw: 30, twist: 48, faceTurn: -60, lfx: -4, lfz: 7, lfp: 24, rfp: 20, rfz: 2, lhx: -13, lhy: 15, lhz: 1 }, true),
  k(6, { ...coil(3), spin: -350, px: 12, pz: -10, yaw: -8, twist: 22, pitch: 6, bend: 2, faceTurn: -30, lfx: 10, lfz: 4, lfp: -10, lft: 20, rfx: -2, rfp: 30, rfz: 3, lhx: -10, lhy: 17, lhz: 2 }, true),
  // (let go: hips, chest, arm, one after the other, off the back toe)
  k(7, { spin: -360, disc: 1, shield: 1, px: 15, py: 0, pz: -8, yaw: -34, pitch: 12, twist: -24, bend: -6, side: -8, faceTurn: 0, faceUp: 8, lhx: 19, lhy: 5, lhz: 7, le: 0, sAz: 100, sEl: 76, rhx: -11, rhy: -14, rhz: -4, re: 0, wAz: -150, wEl: -14, rfx: 22, rfy: -7, rft: -4, rk: -6, lfx: -16, lfy: 4, lft: 36, lfp: 50, lfz: 5, lk: 12 }, true),
  k(9, { spin: -366, shield: 0, px: 17, py: -1, pz: -9, yaw: -56, pitch: 16, twist: -46, bend: 2, side: -6, faceTurn: 0, faceUp: 8, lhx: 12, lhy: -15, lhz: -4, le: 20, rhx: -13, rhy: -12, rhz: 1, re: 0, wAz: -170, wEl: 12, rfx: 22, rfy: -7, rft: 0, rk: -2, lfx: -16, lfy: 4, lft: 50, lfp: 54, lfz: 6, lk: 18 }, true),
  k(20, { spin: -360, shield: 0, ...BAREP() }),
], { hit: 7 });
/** While it is away: one fist on his hip, the sword over his shoulder; he has no doubt that it comes back. */
function BAREP(): P { return { shield: 0, px: 0, py: -2.4, pz: -3, yaw: 12, pitch: -4, roll: 4, twist: -18, bend: -10, side: -6, faceTurn: -14, faceUp: 12, lhx: 1, lhy: 6, lhz: -14.5, le: 64, rhx: 5, rhy: -8, rhz: -4, re: 30, wAz: -165, wEl: 46, lfx: -4, lfy: 7.5, lft: 38, rfx: 4, rfy: -6.5, rft: -16, lk: 32, rk: -16 }; }
const STAND_BARE = mv(48, [k(0, BAREP()), k(24, { ...BAREP(), pz: -2.4, bend: -12, faceTurn: 16, wEl: 50 }), k(48, BAREP())], { loop: true });
/** THE CATCH: the arm behind the small of his back; his face to the crowd on the other side. */
const CATCH: P = { px: 1, py: -1, pz: -7, yaw: 6, pitch: 6, roll: 2, twist: 30, bend: -12, side: -10, faceTurn: -34, faceUp: 18, lhx: -14, lhy: 0, lhz: -12.5, le: -20, sAz: 110, sEl: 20, rhx: 6, rhy: -16, rhz: 6, re: 20, wAz: -60, wEl: 46, lfx: -8, lfy: 9, lft: 46, lfp: 10, lfz: 1, lk: 40, rfx: 9, rfy: -8, rft: -14, rk: -12 };
const BIG_END = mv(18, [
  k(0, BAREP()), k(3, { ...CATCH, shield: 0, pz: -4 }), k(4, { ...CATCH, disc: 0.8, shield: 1 }, true), k(6, { ...CATCH, disc: 0.8, px: 5, pz: -9, pitch: 8, bend: -6, rhz: 7 }), k(11, { ...CATCH, disc: 0.8, pz: -5, faceTurn: -44, faceUp: 22 }), k(18, {}),
], { hit: 4 });

export const SHIELDED: Record<string, Move> = {
  tap1: TAP1, tap2: TAP2, tap3: TAP3, tap4: TAP4, tap1_home: home(T1b), tap2_home: home(T2b), tap3_home: home(T3b), hold: HOLD, hold_on: HOLD_ON, hold_end: HOLD_END,
  big_in: BIG_IN, big_1: swing(1, 24, 26), big_2: swing(2, 20, 16), big_3: swing(3, 6, 3), big_go: BIG_GO, stand_bare: STAND_BARE, big_end: BIG_END,
};
/** Everything of his, by name; with two swords `two_...`. */
export const MOVES: Record<string, Move> = { ...SHIELDED, ...TWO, ...LIFE };
