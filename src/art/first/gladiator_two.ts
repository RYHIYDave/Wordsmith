// THE GLADIATOR WITH TWO SWORDS, one in each hand (1 January 2027: “their tap and hold in the same spirit”; “a dash on his feet: he blurs from enemy to enemy, cuts each one, stops in a pose as they all drop”).
//   ONE, THE STAB      the right one, upright and high, the left one drawn back.                                          lands at 5 of 13
//   TWO, THE SLASH     the left one, from behind his shoulder through at breast height to his right.                      lands at 8 of 18
//   THREE, THE TURN    on round to his right, the arms folded, his back to them, and both blades come open flat.          lands at 8 of 18
//   FOUR, THE LUNGE    both points driven in side by side, as long as he can be.                                          lands at 8 of 24
//   THE HOLD           low, both blades out: once round at their shins, once at their hips, once at their breasts; both swept back, and ripped up; his arms to the crowd.
//   ENCORE             down like a runner, the blades behind him like wings; gone; a cut for each; and a pose with his back to them.
import { k, mv } from './gladiator_keys';
import type { Key, Move, P } from './gladiator_keys';

const two = (n: number, keys: Key[], more: Partial<Move> = {}): Move => mv(n, keys, { arms: 'two', ...more });
/** His stance with two (gladiator_gait.ts has the same for how he stands). */
const S: P = {};
const T1: P = { px: 3, py: 0, pz: -7, yaw: 14, pitch: 4, roll: 0, twist: 10, bend: 2, side: 0, faceTurn: 0, faceUp: 4, lhx: -5, lhy: 6, lhz: -12, le: 50, lAz: 160, lEl: -44, rhx: 13, rhy: -6, rhz: -7, re: 20, wAz: -8, wEl: 14, rfx: 14, rfy: -6.5, rft: -8, lfx: -9, lfy: 6, lft: 44, lfp: 6, lfz: 0.6, rk: -6, lk: 32 };
const T2: P = { px: 4, py: -1, pz: -8, yaw: -34, pitch: 4, roll: 0, twist: -30, bend: 2, side: 0, faceTurn: 0, faceUp: 4, lhx: 9, lhy: -10, lhz: -2, le: 40, lAz: -130, lEl: 52, rhx: -6, rhy: -7, rhz: -12, re: 50, wAz: -156, wEl: -40, rfx: 16, rfy: -6, rft: 0, lfx: -12, lfy: 5, lft: 56, lfp: 14, lfz: 1.4, rk: -2, lk: 36 };
const T3: P = { px: 2, py: 0, pz: -8, yaw: -30, pitch: 4, roll: 0, twist: -30, bend: 2, side: 0, faceTurn: 0, faceUp: 4, lhx: 10, lhy: -6, lhz: -2, le: 40, lAz: -60, lEl: 66, rhx: -6, rhy: -12, rhz: -8, re: 30, wAz: -140, wEl: 0, rfx: 14, rfy: -6, rft: 0, lfx: -12, lfy: 5, lft: 50, lfp: 14, lfz: 1.4, rk: -2, lk: 30 };
const TAP1 = two(13, [
  k(0, S),
  k(4, { px: -6, py: 0, pz: -6, yaw: -42, pitch: -5, roll: 0, twist: -42, bend: 2, side: 4, faceTurn: 0, faceUp: 4, lhx: 11, lhy: 6, lhz: -8, le: 20, lAz: 14, lEl: 46, rhx: -12, rhy: -7, rhz: -3, re: 20, wAz: 0, wEl: 14, rfx: 4, rfy: -6, rfz: 5, rfp: -16, rft: -12, lfx: -8, lfy: 6, lft: 34, lk: 28, rk: -10 }),
  k(5, { px: 9, py: 0, pz: -6, yaw: 32, pitch: 6, roll: 0, twist: 34, bend: 2, side: -4, faceTurn: 0, faceUp: 4, lhx: -8, lhy: 5, lhz: -12, le: 50, lAz: 164, lEl: -46, rhx: 19, rhy: 1, rhz: 7.4, re: 0, wAz: 0, wEl: 17, rfx: 17, rfy: -7, rft: -6, lfx: -9, lfy: 7, lft: 50, lfp: 34, lfz: 3, rk: -2, lk: 30 }, true),
  k(7, { px: 10, py: 0, pz: -6.5, yaw: 35, pitch: 7, roll: 0, twist: 37, bend: 2, side: -4, faceTurn: 0, faceUp: 4, lhx: -8, lhy: 5, lhz: -12, le: 50, lAz: 166, lEl: -45, rhx: 18.6, rhy: 2, rhz: 7.6, re: 0, wAz: 2, wEl: 19, rfx: 17, rfy: -7, rft: -6, lfx: -9, lfy: 7, lft: 50, lfp: 36, lfz: 3.2, rk: -2, lk: 30 }),
  k(13, T1),
], { hit: 5 });
const TAP2 = two(18, [
  k(0, T1, true),
  // (the left one hangs down his back from the left shoulder; the left foot comes through)
  k(6, { px: -10, py: 1, pz: -8, yaw: 52, pitch: -10, roll: 0, twist: 50, bend: -8, side: -10, faceTurn: 0, faceUp: 4, lhx: -13, lhy: 11, lhz: 6, le: 50, lAz: 182, lEl: -62, rhx: 10, rhy: -6, rhz: -8, re: 20, wAz: -8, wEl: 50, rfx: 10, rfy: -7, rfz: 3, rfp: -12, rft: -10, lfx: -14, lfy: 7, lft: 40, lk: 34, rk: -8 }),
  k(7, { px: -6, py: 1, pz: -8, yaw: 30, pitch: -4, roll: 0, twist: 44, bend: -4, side: -8, faceTurn: 0, faceUp: 4, lhx: -15, lhy: 9, lhz: 11, le: 40, lAz: 172, lEl: 24, rhx: 6, rhy: -8, rhz: -10, re: 30, wAz: -24, wEl: 40, rfx: 14, rfy: -7, rfz: 3, rfp: -16, rft: -8, lfx: -8, lfy: 6, lft: 36, lfp: 16, lfz: 1.4, rk: -10, lk: 24 }, true),
  k(8, { px: 11, py: 0, pz: -9, yaw: -24, pitch: 12, roll: 0, twist: -24, bend: 6, side: 2, faceTurn: 0, faceUp: 2, lhx: 19, lhy: 5, lhz: 3, le: 40, lAz: 14, lEl: 3, rhx: -8, rhy: -5, rhz: -12, re: 50, wAz: -164, wEl: -44, rfx: 23, rfy: -7, rft: -2, lfx: -14, lfy: 5, lft: 50, lfp: 40, lfz: 3.6, rk: -4, lk: 24 }, true),
  k(10, { px: 12, py: -2, pz: -10, yaw: -46, pitch: 10, roll: 0, twist: -50, bend: 6, side: 4, faceTurn: 0, faceUp: 4, lhx: 9, lhy: -16, lhz: 0, le: 30, lAz: -100, lEl: 6, rhx: -9, rhy: -5, rhz: -12, re: 50, wAz: -168, wEl: -42, rfx: 23, rfy: -7, rft: 2, lfx: -14, lfy: 5, lft: 56, lfp: 44, lfz: 4, rk: 0, lk: 28 }, true),
  k(18, T2),
], { hit: 8 });
/** Folded up as he goes round: both fists before his breast, both blades upright over the shoulders. */
const fold = (spin: number, more: P = {}): P => ({ pin: -1, spin, px: 7, py: 1, pz: -7, yaw: 10, pitch: 4, roll: 0, twist: 10, bend: 2, side: 0, faceTurn: 0, faceUp: 0, lhx: 8, lhy: 0, lhz: -5, le: 20, lAz: 150, lEl: 74, rhx: 8, rhy: 0, rhz: -7, re: 20, wAz: -150, wEl: 74, rfx: 14, rfy: -5, rft: -6, rfp: 16, rfz: 1.4, lfx: 0, lfy: 7, lfz: 6, lfp: 30, lft: 20, rk: -10, lk: 14, ...more });
const TAP3 = two(18, [
  k(0, { ...T2, pin: -1 }, true),
  k(2, fold(-130, { faceTurn: -60 }), true),
  k(4, fold(-290, { faceTurn: 60 }), true),
  // (and wound up at the end of it: both blades a long way behind his left shoulder)
  k(6, fold(-330, { faceTurn: 24, px: -9, py: 1, pz: -8, yaw: 46, pitch: -8, twist: 46, bend: -6, side: -8, lhx: -13, lhy: 11, lhz: 6, le: 50, lAz: 182, lEl: -60, rhx: 2, rhy: 16, rhz: -3, re: 20, wAz: 168, wEl: -20 }), true),
  k(7, fold(-344, { faceTurn: 14, px: -7, py: 1, pz: -8, yaw: 36, pitch: -4, twist: 46, bend: -4, side: -8, lhx: -15, lhy: 9, lhz: 11, le: 40, lAz: 172, lEl: 24, rhx: 0, rhy: 17, rhz: 2, re: 20, wAz: 160, wEl: 10 }), true),
  k(8, { pin: -1, spin: -360, px: 13, py: 0, pz: -10, yaw: -14, pitch: 12, roll: 0, twist: -20, bend: 4, side: 0, faceTurn: 0, faceUp: 2, lhx: 19.4, lhy: 4, lhz: 4, le: 20, lAz: 6, lEl: 3, rhx: 16, rhy: -12, rhz: -2, re: 10, wAz: -22, wEl: -6, rfx: 20, rfy: -6, rft: 0, rfp: 0, rfz: 0, lfx: -16, lfy: 6, lft: 44, lfp: 44, lfz: 4, rk: -2, lk: 20 }, true),
  k(10, { spin: -360, px: 12, py: -2, pz: -10, yaw: -40, pitch: 10, roll: 0, twist: -44, bend: 4, side: 2, faceTurn: 0, faceUp: 4, lhx: 10, lhy: -14, lhz: 2, le: 20, lAz: -96, lEl: 8, rhx: -8, rhy: -18, rhz: 0, re: 0, wAz: -140, wEl: 4, rfx: 20, rfy: -6, rft: 4, lfx: -16, lfy: 6, lft: 50, lfp: 46, lfz: 4, rk: 0, lk: 24 }, true),
  k(18, { ...T3, spin: -360 }),
], { hit: 8 });
const TAP4 = two(24, [
  k(0, T3),
  k(7, { px: 2, py: 1, pz: -15, yaw: -16, pitch: -10, roll: 0, twist: -20, bend: 6, side: 4, faceTurn: 0, faceUp: 2, lhx: -6, lhy: 13, lhz: -5, le: 50, lAz: 14, lEl: 56, rhx: -14, rhy: -9, rhz: -1, re: 50, wAz: -14, wEl: 40, lfx: 6, lfy: 7, lft: 34, rfx: 20, rfy: -8, rfz: 7, rfp: -14, rft: -10, lk: 32, rk: -6 }),
  k(8, { px: 25, py: 0, pz: -17, yaw: 14, pitch: 30, roll: 0, twist: -4, bend: 10, side: 0, faceTurn: 0, faceUp: 8, lhx: 19.4, lhy: 6, lhz: -2, le: 10, lAz: 0, lEl: 1, rhx: 19.4, rhy: -6, rhz: -2, re: 10, wAz: 0, wEl: 1, rfx: 41, rfy: -9, rft: -4, lfx: -6, lfy: 9, lft: 60, lfp: 46, lfz: 4.4, rk: 0, lk: 26 }, true),
  k(12, { px: 27, py: 0, pz: -18, yaw: 15, pitch: 31, roll: 0, twist: -4, bend: 11, side: 0, faceTurn: 0, faceUp: 8, lhx: 19.4, lhy: 6, lhz: -2, le: 10, lAz: 0, lEl: 1, rhx: 19.4, rhy: -6, rhz: -2, re: 10, wAz: 0, wEl: 1, rfx: 41, rfy: -9, rft: -4, lfx: -5, lfy: 9, lft: 62, lfp: 50, lfz: 5, rk: 0, lk: 26 }),
  // (and torn apart as he comes up)
  k(18, { px: 9, py: 0, pz: -6, yaw: 10, pitch: -2, roll: 0, twist: -8, bend: -10, side: 0, faceTurn: 0, faceUp: 10, lhx: 6, lhy: 17, lhz: 0, le: 10, lAz: 70, lEl: 20, rhx: 6, rhy: -17, rhz: 0, re: 10, wAz: -70, wEl: 20, rfx: 16, rfy: -8, rfz: 1.5, rfp: -10, rft: -12, lfx: -3, lfy: 7, lft: 40, lfp: 14, lfz: 1, rk: -10, lk: 30 }, true),
  k(24, S),
], { hit: 8 });

/** Both blades out to either side as he goes round: `h` 0 at their shins, 1 at their hips, 2 at their breasts. */
const round = (h: number, spin: number, more: P = {}): P => { const a = h / 2; return { pin: 1, spin, px: 0, py: 1, pz: -21 + 13 * a, yaw: 0, pitch: 12 - 6 * a, roll: 0, twist: 0, bend: 16 - 14 * a, side: 0, faceTurn: 24, faceUp: 8, lhx: 2, lhy: 17, lhz: -12 + 12 * a, le: 10, lAz: 108, lEl: -6 + 4 * a, rhx: 4, rhy: -17, rhz: -12 + 12 * a, re: 10, wAz: -72, wEl: -6 + 4 * a, lfx: 3, lfy: 5, lft: 20, lfp: 26, lfz: 2.2, rfx: -8 + 2 * a, rfy: -20 + 10 * a, rft: -50, rfp: 20, rfz: 1 + 3 * a, lk: 30, rk: -56, ...more }; };
const CROWD: P = { px: -1, py: 0, pz: -2, yaw: 6, pitch: -9, roll: 0, twist: -6, bend: -20, side: 0, faceTurn: -12, faceUp: 24, faceTilt: 0, lhx: 2, lhy: 18, lhz: 4, le: 20, lAz: 118, lEl: 40, rhx: 2, rhy: -18, rhz: 8, re: 20, wAz: -66, wEl: 44, lfx: -3, lfy: 9, lft: 40, rfx: 4, rfy: -9, rft: -24, lk: 34, rk: -22 };
const HOLD = two(54, [
  k(0, S),
  // (down; both blades drawn round to his right)
  k(6, round(0, -50, { yaw: -26, twist: -40, lhx: 12, lhy: -2, lhz: -12, lAz: -60, rhx: -12, rhy: -13, rhz: -9, wAz: -160, faceTurn: 46 })),
  k(8, round(0, 20), true), k(9, round(0, 70), true), k(16, round(1, 430), true), k(23, round(2, 790), true),
  // (both blades swept back past his knees)
  k(33, { spin: 1080, px: -16, py: 0, pz: -17, yaw: 0, pitch: 26, twist: 0, bend: 22, side: 0, faceTurn: 0, faceUp: 8, lhx: -17, lhy: 8, lhz: -7, le: 10, lAz: 172, lEl: -4, rhx: -17, rhy: -8, rhz: -7, re: 10, wAz: -172, wEl: -4, rfx: 10, rfy: -9, rft: -10, lfx: -10, lfy: 9, lft: 40, lfp: 24, lfz: 1.8, lk: 34, rk: -10 }),
  k(34, { spin: 1080, px: 4, py: 0, pz: -18, yaw: 0, pitch: 16, twist: 0, bend: 14, side: 0, faceTurn: 0, faceUp: 8, lhx: -4, lhy: 18, lhz: -12, le: 10, lAz: 104, lEl: -2, rhx: -4, rhy: -18, rhz: -12, re: 10, wAz: -104, wEl: -2, rfx: 14, rfy: -9, rft: -10, lfx: -10, lfy: 9, lft: 40, lfp: 30, lfz: 2.4, lk: 34, rk: -10 }, true),
  k(35, { spin: 1080, px: 26, py: 0, pz: -6, yaw: 0, pitch: 2, twist: 0, bend: -8, side: 0, faceTurn: 0, faceUp: 24, lhx: 19, lhy: 5, lhz: 8, le: 10, lAz: 4, lEl: 30, rhx: 19, rhy: -5, rhz: 8, re: 10, wAz: -4, wEl: 30, rfx: 26, rfy: -9, rft: -10, lfx: -8, lfy: 9, lft: 40, lfp: 44, lfz: 4, lk: 34, rk: -10 }, true),
  k(37, { spin: 1080, px: 6, py: 0, pz: 0, yaw: 0, pitch: -8, twist: 0, bend: -20, side: 0, faceTurn: 0, faceUp: 40, lhx: 4, lhy: 12, lhz: 16, le: 10, lAz: 70, lEl: 70, rhx: 4, rhy: -12, rhz: 16, re: 10, wAz: -70, wEl: 70, rfx: 9, rfy: -9, rft: -16, rfp: 20, rfz: 1.6, lfx: -6, lfy: 9, lft: 40, lfp: 40, lfz: 3.6, lk: 34, rk: -16 }, true),
  k(41, { ...CROWD, spin: 1080 }),
  k(54, { ...CROWD, spin: 1080, faceTurn: 14, pz: -1.6 }),
], { hit: 9 });
const HOLD_ON = two(32, [k(0, { ...CROWD, faceTurn: 14, pz: -1.6 }), k(16, { ...CROWD, faceTurn: -20, bend: -22 }), k(32, { ...CROWD, faceTurn: 14, pz: -1.6 })], { loop: true });
const HOLD_END = two(10, [k(0, { ...CROWD, faceTurn: 14, pz: -1.6 }), k(10, S)]);

// --- ENCORE
/** Down like a runner in his marks, both blades laid back like wings: lower the longer he holds. */
const marks = (n: number, more: P = {}): P => ({ px: [2, 5, 8][n - 1], py: 0, pz: [-9, -14, -19][n - 1], yaw: -12, pitch: [18, 30, 40][n - 1], roll: 0, twist: 4, bend: [8, 12, 16][n - 1], side: 0, faceTurn: 0, faceUp: 6, lhx: [-6, -11, -14][n - 1], lhy: [16, 13, 10][n - 1], lhz: [-4, 1, 6][n - 1], le: 20, lAz: [120, 146, 160][n - 1], lEl: [0, 14, 26][n - 1], rhx: [-6, -11, -14][n - 1], rhy: [-16, -13, -10][n - 1], rhz: [-4, 1, 6][n - 1], re: 20, wAz: [-120, -146, -160][n - 1], wEl: [0, 14, 26][n - 1], rfx: 15, rfy: -6, rft: -4, lfx: -15, lfy: 4, lft: 34, lfp: 34, lfz: 3, rk: -8, lk: 14, ...more });
const ready = (n: number, frames: number, by: number): Move => two(frames, [k(0, marks(n)), k(frames / 2, marks(n, { pz: (marks(n).pz as number) - by, bend: (marks(n).bend as number) + by, lhz: (marks(n).lhz as number) + by, rhz: (marks(n).rhz as number) + by })), k(frames, marks(n))], { loop: true });
/** Gone: one long stride, the breast nearly on the floor, the blades streaming behind him. Right leg before him, or the left. */
const dash = (left: boolean): P => ({ px: 10, py: 0, pz: -14, yaw: left ? -16 : 16, pitch: 44, roll: 0, twist: left ? -6 : 6, bend: 10, side: 0, faceTurn: 0, faceUp: 4, lhx: -17, lhy: 8, lhz: 7, le: 0, lAz: 168, lEl: 14, rhx: -17, rhy: -8, rhz: 7, re: 0, wAz: -168, wEl: 14,
  ...(left ? { lfx: 30, lfy: 4, lfz: 5, lfp: -18, lft: 0, rfx: -20, rfy: -4, rfz: 8, rfp: 66, rft: -10 } : { rfx: 30, rfy: -4, rfz: 5, rfp: -18, rft: 0, lfx: -20, lfy: 4, lfz: 8, lfp: 66, lft: 10 }), lk: 2, rk: -2 });
const BIG_IN = two(8, [k(0, S), k(8, marks(1))]);
const BIG_GO = two(6, [k(0, marks(3)), k(2, dash(false), true), k(6, { ...dash(false), pz: -15 })]);
/** THE FIRST CUT: the right one, from behind him across their bellies to his left, in full stride. */
const CUT_A = two(8, [
  k(0, dash(true), true),
  k(2, { ...dash(true), pitch: 30, yaw: -34, twist: -40, rhx: -12, rhy: -15, rhz: 3, wAz: -150, wEl: 4, lhx: 4, lhy: 16, lhz: 0, lAz: 100, lEl: 20 }, true),
  k(3, { px: 13, py: 0, pz: -14, yaw: 20, pitch: 30, roll: 0, twist: 26, bend: 10, side: 0, faceTurn: 0, faceUp: 4, lhx: -12, lhy: 15, lhz: 3, le: 0, lAz: 150, lEl: 16, rhx: 18, rhy: -6, rhz: -3, re: 10, wAz: -10, wEl: -2, lfx: 28, lfy: 5, lft: 4, rfx: -18, rfy: -4, rfz: 6, rfp: 56, rft: -14, lk: 6, rk: -4 }, true),
  k(5, { px: 15, py: 0, pz: -13, yaw: 42, pitch: 26, roll: 0, twist: 50, bend: 8, side: 0, faceTurn: 0, faceUp: 4, lhx: -15, lhy: 12, lhz: 5, le: 0, lAz: 164, lEl: 20, rhx: 6, rhy: 16, rhz: 0, re: 10, wAz: 130, wEl: 8, lfx: 24, lfy: 5, lft: 10, rfx: -14, rfy: -5, rfz: 8, rfp: 60, rft: -10, lk: 10, rk: 0 }, true),
  k(8, dash(false), true),
], { hit: 3 });
/** THE SECOND: the left one, the other way. */
const CUT_B = two(8, [
  k(0, dash(false), true),
  k(2, { ...dash(false), pitch: 30, yaw: 34, twist: 40, lhx: -12, lhy: 15, lhz: 3, lAz: 150, lEl: 4, rhx: 4, rhy: -16, rhz: 0, wAz: -100, wEl: 20 }, true),
  k(3, { px: 13, py: 0, pz: -12, yaw: -20, pitch: 26, roll: 0, twist: -26, bend: 8, side: 0, faceTurn: 0, faceUp: 4, rhx: -12, rhy: -15, rhz: 3, re: 0, wAz: -150, wEl: 16, lhx: 18, lhy: 6, lhz: 3, le: 10, lAz: 10, lEl: 8, rfx: 28, rfy: -5, rft: -4, lfx: -18, lfy: 4, lfz: 6, lfp: 56, lft: 14, lk: 4, rk: -6 }, true),
  k(5, { px: 15, py: 0, pz: -12, yaw: -42, pitch: 22, roll: 0, twist: -50, bend: 6, side: 0, faceTurn: 0, faceUp: 4, rhx: -15, rhy: -12, rhz: 5, re: 0, wAz: -164, wEl: 20, lhx: 6, lhy: -16, lhz: 6, le: 10, lAz: -130, lEl: 20, rfx: 24, rfy: -5, rft: -10, lfx: -14, lfy: 5, lfz: 8, lfp: 60, lft: 10, lk: 0, rk: -10 }, true),
  k(8, dash(true), true),
], { hit: 3 });
/** THE THIRD: both, crossed before him and torn open as he goes through. */
const CUT_C = two(8, [
  k(0, dash(true), true),
  k(2, { ...dash(true), pitch: 34, bend: 20, pz: -17, lhx: 12, lhy: -10, lhz: -4, le: 20, lAz: -70, lEl: 20, rhx: 12, rhy: 9, rhz: -6, re: 20, wAz: 70, wEl: 14 }, true),
  k(3, { px: 13, py: 0, pz: -12, yaw: 0, pitch: 20, roll: 0, twist: 0, bend: 0, side: 0, faceTurn: 0, faceUp: 6, lhx: 14, lhy: 13, lhz: 2, le: 10, lAz: 30, lEl: 4, rhx: 14, rhy: -13, rhz: 0, re: 10, wAz: -30, wEl: 0, lfx: 28, lfy: 5, lft: 4, rfx: -18, rfy: -4, rfz: 6, rfp: 56, rft: -14, lk: 6, rk: -4 }, true),
  k(5, { px: 14, py: 0, pz: -11, yaw: 0, pitch: 14, roll: 0, twist: 0, bend: -10, side: 0, faceTurn: 0, faceUp: 8, lhx: -9, lhy: 17, lhz: 4, le: 10, lAz: 124, lEl: 12, rhx: -9, rhy: -17, rhz: 2, re: 10, wAz: -124, wEl: 10, lfx: 24, lfy: 5, lft: 6, rfx: -14, rfy: -5, rfz: 8, rfp: 60, rft: -10, lk: 8, rk: -2 }, true),
  k(8, dash(false), true),
], { hit: 3 });
/** HE STOPS, his back to them: the front foot ploughs in, both blades flung wide; he comes up, slowly, head high; they fall. */
const STOP: P = { px: -5, py: 0, pz: -16, yaw: 30, pitch: -2, roll: 0, twist: 24, bend: 6, side: -6, faceTurn: 0, faceUp: 2, lhx: -8, lhy: 17, lhz: 4, le: 10, lAz: 130, lEl: 26, rhx: 12, rhy: -14, rhz: -8, re: 10, wAz: -50, wEl: -12, rfx: 20, rfy: -8, rft: -4, lfx: -15, lfy: 8, lft: 50, lfp: 20, lfz: 2, lk: 40, rk: -6 };
const POSE: P = { px: 0, py: -1.5, pz: -4, yaw: 20, pitch: -6, roll: 3, twist: -26, bend: -14, side: -8, faceTurn: -20, faceUp: 16, lhx: 3, lhy: 16, lhz: -11, le: 0, lAz: 62, lEl: -24, rhx: 4, rhy: -11, rhz: 1, re: 50, wAz: -170, wEl: 32, lfx: -6, lfy: 9, lft: 42, rfx: 7, rfy: -8, rft: -14, lk: 36, rk: -14 };
const BIG_END = two(26, [k(0, dash(false), true), k(3, STOP, true), k(8, { ...STOP, px: -3, pz: -15, pitch: -4 }), k(15, POSE), k(21, { ...POSE, faceTurn: -24, bend: -16 }), k(26, S)]);

const home = (from: P): Move => two(8, [k(0, from), k(8, S)]);
export const TWO: Record<string, Move> = {
  two_tap1: TAP1, two_tap2: TAP2, two_tap3: TAP3, two_tap4: TAP4, two_tap1_home: home(T1), two_tap2_home: home(T2), two_tap3_home: home(T3), two_hold: HOLD, two_hold_on: HOLD_ON, two_hold_end: HOLD_END,
  two_big_in: BIG_IN, two_big_1: ready(1, 24, 1.2), two_big_2: ready(2, 20, 0.9), two_big_3: ready(3, 6, 0.6), two_big_go: BIG_GO, two_cut_a: CUT_A, two_cut_b: CUT_B, two_cut_c: CUT_C, two_big_end: BIG_END,
};
