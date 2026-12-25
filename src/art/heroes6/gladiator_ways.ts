// THE GLADIATOR'S OTHER TWO WAYS: ONE long sword (the duellist: slow, long, exact) and TWO short ones (the dancer: never still). No shield anywhere. The same man,
// the same painter (gladiator.ts), poses of their own; the shield's lists (gladiator_moves.ts) know nothing of this file. Thirty pictures a second.
import { MOVES, REST, at as atOf } from './gladiator_moves';
import type { GKey, GMove, GP, Guard } from './gladiator_moves';
import type { GBones } from './gladiator';

const k = (f: number, p: GP, through = false): GKey => ({ f, p, through });

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// SWORD AND SHIELD, FORWARD (HELPERS.md 27: head, chest, hands, weapon all go the way he faces). His blows, their times and his look stay: only how he stands and runs, and so where a blow
// begins and ends when it begins or ends in his stance. (gladiator_moves.ts keeps the lists as they were baked.)
/** The shield before his left shoulder, its face the way he looks; the sword's point forward beside it. */
export const REST_SHIELD: GBones = {
  ...REST, yaw: -14, twist: -2, faceTurn: 0,
  lhIn: 1, lhx: 10.5, lhy: -9, lhz: -5, le: -30, sAz: -22, sEl: 6,
  rhIn: 1, rhx: 11.5, rhy: 0.5, rhz: -4.5, re: 0, wAz: 1, wEl: 12, wRoll: 0,
};
const HELD = ['yaw', 'twist', 'faceTurn', 'lhIn', 'lhx', 'lhy', 'lhz', 'le', 'sAz', 'sEl', 'rhIn', 'rhx', 'rhy', 'rhz', 're', 'wAz', 'wEl', 'wRoll'] as const;
const pick = (q: GBones): GP => Object.fromEntries(HELD.map((h) => [h, q[h]])) as GP;
/** A list of his with the new stance wherever a picture of it was the old one; every other picture as it was. */
const forward = (m: GMove): GMove => ({ ...m, rest: REST_SHIELD, keys: m.keys.map((q) => (HELD.some((h) => h in q.p) ? { ...q, p: { ...pick(REST), ...q.p } } : q)) });
const S = REST_SHIELD, L0 = MOVES.stand;
const STAND_F: GMove = { ...L0, rest: S, keys: L0.keys.map((q) => { const d: Record<string, number> = {}; for (const [h, v] of Object.entries(q.p)) d[h] = (S as unknown as Record<string, number>)[h] + ((v as number) - (REST as unknown as Record<string, number>)[h]) * (h === 'faceTurn' ? 0.5 : 1); return { ...q, p: d as GP }; }) };
const RUN_F: GMove = { ...MOVES.run, rest: S, keys: MOVES.run.keys.map((q) => { const c = Math.cos((q.f / MOVES.run.n) * 2 * Math.PI); return { ...q, p: { ...q.p, yaw: -6 - 7 * c, twist: 9 * c, faceTurn: 0, lhIn: 1, lhx: 10.5 - 0.6 * c, lhy: -9, lhz: -5, le: -30, sAz: -22, sEl: 4, rhIn: 1, rhx: 10.5 + 1.4 * c, rhy: 0.5, rhz: -5, re: 0, wAz: 1, wEl: 10 } }; }) };
/** Some of a list's pictures told otherwise: {picture: what is other in it}. */
const mend = (m: GMove, by: Record<number, GP>): GMove => ({ ...m, keys: m.keys.map((q) => (q.f in by ? { ...q, p: { ...q.p, ...by[q.f] } } : q)) });
/** The shield before his left shoulder; the sword's point forward: what every list comes from and goes to. */
const ARM_L: GP = { lhIn: 1, lhx: 10.5, lhy: -8, lhz: -4.5, le: -30, sAz: -20, sEl: 6 }, ARM_R: GP = { rhIn: 1, rhx: 11.5, rhy: 0.5, rhz: -4.5, re: 0, wAz: 1, wEl: 12 };
/** After the first blow, and after the second: all of him forward again, and already on his way into the next. */
const A1: GP = { ...ARM_L, ...ARM_R, yaw: 8, twist: 6, wAz: 12, wEl: 18 }, A2: GP = { ...ARM_L, ...ARM_R, yaw: -22, twist: -8, faceTurn: 0, rhx: 7, rhz: -6, wAz: -6 };
/** The shield is away: the arm held out before him for it. */
const OUT: GP = { ...ARM_R, lhIn: 1, lhx: 15, lhy: 2, lhz: -2, le: 0, yaw: -8, twist: 0 };
const NEXT = ARM_R, GOT: GP = { ...ARM_R, rhx: 10, rhz: -6 };
const F0 = Object.fromEntries(Object.entries(MOVES).map(([k0, m]) => [k0, forward(m)])) as Record<string, GMove>;
const SHIELD0: Record<string, GMove> = { ...F0, rest: { rest: S, keys: [{ f: 0, p: {} }, { f: 1, p: {} }], n: 1 }, stand: STAND_F, run: RUN_F,
  // (the sword goes back round beside him, not through him)
  tap1: ((m: GMove): GMove => ({ ...m, keys: [m.keys[0], { f: 2, p: { ...atOf(m, 2), rhx: 1, rhy: -11, rhz: -6, wAz: -14, wEl: 10 }, through: true }, ...m.keys.slice(1)] }))(mend(F0.tap1, { 4: { rhIn: 2, rhx: -27.6, rhy: -10.5, rhz: 23.8, wAz: -3, wEl: 11 }, 15: A1 })), tap2: mend(F0.tap2, { 0: A1, 4: { wAz: 16, wEl: 28 }, 5: { rhx: -3, rhy: -9, rhz: -11, wAz: -34, wEl: 24 }, 7: { rhx: -7, rhy: -9, rhz: -10, wAz: -62, wEl: 18 }, 16: A2 }), tap3: mend(F0.tap3, { 0: A2 }), tap1_home: mend(F0.tap1_home, { 0: A1 }), tap2_home: mend(F0.tap2_home, { 0: A2 }),
  hold: mend(F0.hold, { 28: ARM_L }), hold_on: mend(F0.hold_on, { 0: ARM_L, 8: ARM_L, 16: ARM_L }), hold_end: mend(F0.hold_end, { 0: ARM_L }),
  roll: mend(F0.roll, { 10: { ...ARM_L, ...NEXT, rhx: 9 }, 11: { ...ARM_L, ...NEXT } }),
  big_go: mend(F0.big_go, { 20: OUT }), big_wait: mend(F0.big_wait, { 0: OUT, 12: { ...OUT, lhz: -1.2 }, 24: OUT }),
  big_end: mend(F0.big_end, { 0: OUT, 3: { ...OUT, lhy: 5 }, 4: { ...OUT, lhy: 5, sAz: 10 }, 6: GOT, 9: { ...ARM_L, ...GOT } }),
  struck_f: mend(F0.struck_f, { 2: { ...ARM_R, rhx: 5, rhz: -7, wAz: -10, wEl: 26 }, 4: { ...ARM_R, rhx: 7, wEl: 22 } }), struck_b: mend(F0.struck_b, { 2: { ...ARM_R, rhx: 13, rhz: -1, wEl: 30 }, 4: { ...ARM_R, rhx: 12 } }),
  run_bare: { ...RUN_F, keys: RUN_F.keys.map((q) => { const c = Math.cos((q.f / RUN_F.n) * 2 * Math.PI); return { ...q, p: { ...q.p, shield: 0, lhx: 9 - 4 * c, lhy: 1, lhz: -11 + Math.abs(c), le: 0 } }; }) },
};

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// ONE SWORD
/** Tall, his sword shoulder a little ahead; the sword hand before his chest, the point forward at eye level, the other hand open, close at his hip. */
export const REST_ONE: GBones = {
  ...REST, shield: 0, two: 0, open: 1,
  px: -1, py: 0, pz: -1.2, yaw: 24, pitch: -2, roll: 0, twist: 10, bend: -4, side: 0, faceTurn: 0, faceUp: 4,
  rhIn: 1, rhx: 12, rhy: 6, rhz: -3.5, re: -6, wAz: 0, wEl: 8, wRoll: 0,
  lhIn: 0, lhx: 3.5, lhy: 1.5, lhz: -14.5, le: 0,
  rfx: 7.5, rfy: 0.5, rft: 2, lfx: -6.5, lfy: 0, lft: 44, rk: 4, lk: 34,
};
const one = (n: number, keys: GKey[], more: Partial<GMove> = {}): GMove => ({ rest: REST_ONE, keys, n, ...more });

/** ONE: a lunge flat out: back leg, back, arm and blade one line. */
const O_TAP1 = one(20, [
  k(0, {}),
  k(7, { px: -7.5, pz: -4.5, yaw: 22, twist: -22, pitch: -4, rhx: 0, rhy: 1, rhz: -1, re: 0, wAz: 0, wEl: 1, rfx: 5, rfz: 2.4, rfp: -14 }),
  k(8, { px: 13, pz: -11, yaw: 40, twist: 22, pitch: 15, bend: 4, faceUp: 2, rhx: 20.6, rhy: 2.5, rhz: 1.5, re: 0, wAz: 0, wEl: 2, lhx: 0, lhy: 2, lhz: -15, rfx: 22, rfy: 1, rft: 0, lfx: -10, lfy: -1, lft: 62, lfp: 34, lfz: 3.8, lk: 20 }, true),
  k(11, { px: 14, pz: -11.5, yaw: 40, twist: 22, pitch: 16, bend: 4, faceUp: 2, rhx: 20.6, rhy: 2.5, rhz: 1.5, re: 0, wAz: 0, wEl: 2, lhx: 0, lhy: 2, lhz: -15, rfx: 22, rfy: 1, rft: 0, lfx: -10, lfy: -1, lft: 62, lfp: 34, lfz: 3.8, lk: 20 }),
  k(20, {}),
], { hits: [8] });

/** TWO: both hands, from over his left shoulder down through and past. The whole back turns it. */
const O_TAP2 = one(26, [
  k(0, {}),
  k(4, { two: 1, open: 0, px: -3, pz: -3, yaw: 34, twist: 26, rhx: 7, rhy: 11, rhz: 7, wAz: 60, wEl: 70 }),
  k(7, { two: 1, open: 0, px: -13, pz: -4, yaw: 40, twist: 44, pitch: -6, bend: -8, faceTurn: -4, rhx: 5, rhy: 19, rhz: 9, re: -20, wAz: 152, wEl: 38, rfx: 6, rfz: 3, rfp: -10, lfx: -7, lft: 60 }),
  k(9, { two: 1, open: 0, px: 13, pz: -7, yaw: 10, twist: 4, pitch: 15, bend: 8, rhx: 17, rhy: 7, rhz: 0, re: 0, wAz: 16, wEl: 14, rfx: 17, rfy: -2, rft: 0, lfx: -9, lfy: 2, lft: 40, lfp: 30, lfz: 3.4, lk: 16 }, true),
  k(11, { two: 1, open: 0, px: 8, pz: -9, yaw: -12, twist: -18, pitch: 13, bend: 12, faceTurn: 0, rhx: 14, rhy: -1, rhz: -8, re: 0, wAz: -34, wEl: -12, rfx: 17, rfy: -2, rft: -4, lfx: -9, lfy: 2, lft: 34, lfp: 40, lfz: 5, lk: 10 }, true),
  k(15, { two: 1, open: 0, px: 8, pz: -9.5, yaw: -30, twist: -36, pitch: 12, bend: 12, faceTurn: 2, rhx: 5, rhy: -11, rhz: -7, re: 0, wAz: -112, wEl: -4, rfx: 17, rfy: -2, rft: -8, lfx: -9, lfy: 2, lft: 30, lfp: 40, lfz: 5, lk: 6 }),
  k(26, {}),
], { hits: [9] });

/** THREE: once round on one heel, the blade at the end of both arms; it ends over his shoulder and he looks at the crowd. */
const WHIRL: GP = { two: 1, open: 0, pin: -1, px: 5, pz: -6, yaw: 6, twist: 8, pitch: 3, bend: -4, faceTurn: 0, faceUp: 2, rhx: 17, rhy: 8, rhz: -1.5, re: 0, wAz: 2, wEl: 1, rfx: 4, rfy: 0, rft: 0, rfp: -8, rfz: 0.4, rk: 0, lfx: -9, lfy: 5, lfz: 6, lfp: 40, lft: 30, lk: 26 };
const PROUD: GP = { two: 0, open: 1, spin: -360, px: -1, pz: -0.6, yaw: 14, twist: 0, bend: -12, pitch: -3, faceTurn: 28, faceUp: 16, rhIn: 1, rhx: 9, rhy: 0, rhz: -4, re: 0, wAz: 0, wEl: 80, lhx: 3, lhy: 2, lhz: -14.5, le: 0, rfx: 7, lfx: -5 };
const O_TAP3 = one(34, [
  k(0, {}),
  // (his body goes first, round on his right heel, and the blade is left behind it; then it comes, all the way round, in two pictures)
  k(4, { ...WHIRL, spin: 14, px: -4, pz: -7, yaw: 40, twist: 36, rhx: 5, rhy: 18, rhz: 2, wAz: 118, wEl: 14, lfz: 3, lfp: 10 }),
  k(7, { ...WHIRL, spin: -58, px: -12, pitch: -3, pz: -9, yaw: 30, twist: 43, faceTurn: 38, rhx: 0, rhy: 19, rhz: 2, wAz: 143, wEl: 14, lfz: 3 }),
  k(8, { ...WHIRL, spin: -64, px: -14, pitch: -4, pz: -9, yaw: 30, twist: 44, faceTurn: 40, rhx: 0, rhy: 19, rhz: 2, wAz: 146, wEl: 14, lfz: 3 }),
  k(9, { ...WHIRL, spin: -200, px: 4 }, true),
  k(10, { ...WHIRL, spin: -350, px: 17, pitch: 16 }, true),
  k(13, { ...WHIRL, spin: -366, px: 8, yaw: -10, twist: -16, rhx: 13, rhy: -7, rhz: 0, wAz: -48, wEl: 6, lfz: 3, lfp: 20 }, true),
  k(16, { ...WHIRL, spin: -368, px: 4, yaw: -22, twist: -26, rhx: 6, rhy: -13, rhz: 3, wAz: -84, wEl: 22, lfz: 0, lfp: 0, pin: 0 }, true),
  k(23, PROUD), k(28, PROUD),
  k(34, { spin: -360 }),
], { hits: [10] });

/** HOLD, THE FINISH: he lowers his head and the crest flares; */
const O_HOLD = one(43, [
  k(0, {}),
  // (the point at them along his eyes, both hands at his cheek, his head down; and only then back over the shoulder)
  k(5, { px: -5, pz: -10, yaw: 6, twist: -10, pitch: 18, bend: 12, faceTurn: 0, faceUp: -20, two: 1, open: 0, rhx: 9, rhy: 3, rhz: 5, re: -30, wAz: 1, wEl: -2, wRoll: 90, rfx: 11, rfy: 0, lfx: -11, lfy: 0, lft: 40, lfp: 20, lfz: 2 }),
  k(9, { px: -12, pz: -10, yaw: 58, twist: 26, pitch: 17, bend: 14, faceTurn: 0, faceUp: -26, two: 1, open: 0, rhx: -4, rhy: -5, rhz: 4, re: -30, wAz: -158, wEl: 22, wRoll: 70, rfx: 11, rfy: 0, lfx: -11, lfy: 0, lft: 60, lfp: 20, lfz: 2 }),
  // he is through them: one long stride, one cut
  k(10, { two: 1, open: 0, px: 0, pz: -9, yaw: 24, twist: 2, pitch: 18, bend: 8, faceUp: -4, rhx: 6, rhy: -15, rhz: 1, re: 0, wAz: -86, wEl: 6, rfx: 18, rfz: 5, lfx: -12, lfz: 5, lfp: 40, lft: 30, lk: 20 }, true),
  k(11, { two: 1, open: 0, px: 20, pz: -9, oz: 1, yaw: -4, twist: -14, pitch: 24, bend: 6, faceUp: 4, rhx: 19, rhy: 1, rhz: -3, re: 0, wAz: -2, wEl: 0, rfx: 24, rfz: 3, rfp: -10, rft: 0, lfx: -13, lfz: 10, lfp: 68, lft: 14, lk: 6 }, true),
  k(16, { two: 0, open: 1, px: 10, pz: -9, yaw: -34, twist: -34, pitch: 14, bend: 4, faceTurn: 0, faceUp: 0, rhx: 3, rhy: -19, rhz: -1, re: 0, wAz: -106, wEl: -2, lhIn: 0, lhx: 6, lhy: 9, lhz: -7, le: -20, rfx: 20, rft: -6, lfx: -9, lfp: 44, lfz: 6, lft: 20, lk: 8 }, true),
  // he stands behind them, his back turned, the blade held out
  k(21, { ...(O_STILL()) }), k(29, { ...(O_STILL()) }),
  // the flick
  k(32, { ...(O_STILL()), wAz: -6, wEl: -30, rhx: 14, rhy: 1, rhz: -8, twist: -18 }, true), k(43, { ...(O_STILL()), wAz: -6, wEl: -30, rhx: 14, rhy: 1, rhz: -8, twist: -18 }),
], { hits: [11] });
function O_STILL(): GP { return { two: 0, open: 1, px: 1, pz: -1, yaw: -18, twist: -14, pitch: -1, bend: -6, faceTurn: 6, faceUp: -10, rhIn: 1, rhx: 18, rhy: 3, rhz: -1, re: 60, wAz: 0, wEl: -3, wRoll: 0, lhIn: 0, lhx: 3, lhy: 2, lhz: -14.5, le: 35, rfx: 8, rfy: -1, rft: -30, lfx: -5, lfy: 1, lft: 30, lk: 20, rk: -14 }; }

/** SWIPE AND HOLD, THE LONG CUT: the blade back over his right shoulder in both hands; each step deeper, his back more turned. */
const COIL = (n: 1 | 2 | 3): GP => ({ two: 1, open: 0, px: [0, -1, -3, -5][n], pz: [0, -3, -7, -11][n], yaw: [0, -24, -34, -44][n], twist: [0, -30, -38, -46][n], pitch: [0, -2, 0, 4][n], bend: [0, -4, 0, 4][n], faceTurn: 0, faceUp: 0,
  rhIn: 1, rhx: [0, 1, -1, -3][n], rhy: [0, -1, -4, -6][n], rhz: [0, 5, 6, 7][n], re: [0, -30, -30, -30][n], wAz: [0, -140, -146, -152][n], wEl: [0, 52, 40, 30][n], lfx: [0, 7, 10, 13][n], lfy: 2, lft: 6, lk: 6, rfx: [0, -6, -9, -11][n], rfy: -2, rft: -70, rk: -54, wRoll: 70 });
const O_BIG = [1, 2, 3].map((n) => one(2, [k(0, COIL(n as 1)), k(2, COIL(n as 1))], { loop: false }));
/** Let go: one flat cut from his right to his left, a half circle before him. */
const O_GO = one(30, [
  k(0, COIL(3)),
  // (one last pull back, everything he has, and it comes)
  k(6, { ...COIL(3), px: -10, pz: -13, yaw: -54, twist: -52, pitch: -8, rhx: -10, rhy: 0, rhz: 1, wAz: -194, wEl: -6, wRoll: 90 }),
  k(7, { ...COIL(3), wRoll: 90, px: 2, pz: -11, yaw: -20, twist: -26, rhx: 4, rhy: -14, rhz: 0, re: 0, wAz: -98, wEl: 6, lfx: 15 }, true),
  k(8, { ...COIL(3), wRoll: 90, px: 10, pz: -10, yaw: 6, twist: 4, pitch: 14, bend: 6, rhx: 18, rhy: 7, rhz: -4, re: 0, wAz: 0, wEl: 0, lfx: 17, lfy: 3, lft: 4, rfx: -11, rfp: 30, rfz: 3, rft: -40, rk: -20 }, true),
  k(11, { ...COIL(3), wRoll: 90, px: 11, pz: -10, yaw: 26, twist: 26, pitch: 11, bend: 6, faceTurn: 14, rhx: 12, rhy: 16, rhz: -3, re: 0, wAz: 58, wEl: 1, lfx: 17, lfy: 3, lft: 10, rfx: -11, rfp: 46, rfz: 6, rft: -20, rk: -6 }, true),
  k(15, { ...COIL(3), wRoll: 90, px: 9, pz: -9, yaw: 46, twist: 46, pitch: 7, bend: 4, faceTurn: 30, rhx: 1, rhy: 20, rhz: 0, re: 0, wAz: 118, wEl: 8, lfx: 17, lfy: 3, lft: 14, rfx: -11, rfp: 46, rfz: 6, rft: -10, rk: 0 }),
  k(30, {}),
], { hits: [8] });

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// TWO SWORDS
/** Low on the balls of his feet, his weight on the one and then on the other; both points forward, his hands before his hips, his elbows close. */
export const REST_TWO: GBones = {
  ...REST, shield: 0, lAz: -4, lEl: 16, lGone: 0,
  px: 1.5, py: 2.2, pz: -6, yaw: -12, pitch: 8, roll: 0, twist: 8, bend: 6, side: -3, faceTurn: 2, faceUp: 4,
  rhIn: 1, rhx: 12, rhy: 1, rhz: -10.5, re: 0, wAz: 4, wEl: 12, wRoll: 0,
  lhIn: 1, lhx: 15.5, lhy: -1, lhz: -6.5, le: 0,
  lfx: 8.5, lfy: 5, lft: 16, rfx: -7.5, rfy: -5, rft: -40, rfp: 26, rfz: 2.8, lk: 18, rk: -34,
};
const two = (n: number, keys: GKey[], more: Partial<GMove> = {}): GMove => ({ rest: REST_TWO, keys, n, ...more });

/** Between the first and the second: the blades crossed before him, both points still forward. */
const CROSSED: GP = { px: 7, pz: -9, yaw: 0, twist: 0, pitch: 14, bend: 14, rhx: 13, rhy: 6, rhz: -7, wAz: 26, wEl: 24, lhx: 13, lhy: -6, lhz: -4, lAz: -26, lEl: 10, lfx: 13 };
/** ONE: right, left, in one breath, from outside in; the blades cross before him. */
const T_TAP1 = two(14, [
  k(0, {}),
  k(4, { px: -19, pz: -6, lfz: 2.4, lfp: -14, yaw: -26, twist: -32, pitch: -4, bend: -8, rhx: -10, rhy: -13, rhz: 4, re: -10, wAz: -158, wEl: 34, lhx: 0, lhy: 14, lhz: 3, le: -10, lAz: 92, lEl: 54, lfx: 9, rfx: -8 }),
  k(5, { px: 15, pz: -8.5, yaw: 10, twist: 14, pitch: 14, bend: 8, faceUp: 2, rhIn: 1, rhx: 20, rhy: 4, rhz: 0, re: 0, wAz: 6, wEl: 14, lhIn: 1, lhx: 3, lhy: 14, lhz: 7, lAz: 90, lEl: 48, lfx: 18, lfy: 2, lft: 4, rfx: -9, rfp: 44, rfz: 5.4, rft: -20 }, true),
  k(6, { px: 12, pz: -9, yaw: 0, twist: 0, pitch: 16, bend: 10, faceUp: 2, rhIn: 1, rhx: 17, rhy: 8, rhz: -4, re: 0, wAz: 22, wEl: 34, lhIn: 1, lhx: 18, lhy: -3, lhz: 6, le: 0, lAz: -10, lEl: -8, lfx: 18, lfy: 2, lft: 4, rfx: -9, rfp: 44, rfz: 5.4, rft: -20 }, true),
  k(8, { px: 12, pz: -9, yaw: 0, twist: 0, pitch: 16, bend: 10, faceUp: 2, rhIn: 1, rhx: 13, rhy: 15, rhz: -7, re: 0, wAz: 84, wEl: 34, lhIn: 1, lhx: 16, lhy: -9, lhz: 5, le: 0, lAz: -34, lEl: -26, lfx: 18, lfy: 2, lft: 4, rfx: -9, rfp: 40, rfz: 5, rft: -20 }, true),
  k(14, { ...CROSSED }),
], { hits: [5, 6] });
/** TWO: torn open: both backhanded, the chest out, one arm high and one low. */
const T_TAP2 = two(16, [
  k(0, { ...CROSSED }),
  k(4, { px: -1, pz: -13, yaw: 6, twist: 14, pitch: 18, bend: 24, rhx: 4, rhy: 4, rhz: -9, wAz: 105, wEl: -4, lhx: 3, lhy: -3, lhz: -9.5, lAz: -94, lEl: 10, lfx: 11, lfz: 2.4, lfp: -14 }),
  k(5, { px: 11, pz: -4, yaw: -2, twist: -2, pitch: 6, bend: -12, faceUp: 10, rhIn: 1, rhx: 18.6, rhy: -3, rhz: 9, re: 0, wAz: -6, wEl: 36, lhIn: 1, lhx: 18, lhy: 4, lhz: -4, le: 0, lAz: 14, lEl: -6, lfx: 16, lfy: 2, lfp: 0, rfx: -9, rfp: 50, rfz: 7 }, true),
  k(8, { px: 11, pz: -3.5, yaw: -10, twist: -14, pitch: -2, bend: -22, faceUp: 14, rhIn: 1, rhx: 11, rhy: -10, rhz: 13, re: 0, wAz: -56, wEl: 40, lhIn: 1, lhx: 12, lhy: 11, lhz: -9, le: 0, lAz: 56, lEl: -18, lfx: 16, lfy: 2, rfx: -9, rfp: 50, rfz: 7 }, true),
  k(16, {}),
], { hits: [5] });
/** THREE: a leap with one turn in the air, the blades at two heights. */
const AIR: GP = { px: 6, pz: -3, pitch: 12, bend: -4, yaw: 6, twist: 14, side: 6, faceUp: 2, rhIn: 0, rhx: 7, rhy: -18, rhz: 9, re: 0, wAz: -58, wEl: 26, lhIn: 0, lhx: 7, lhy: 17, lhz: -9, le: 0, lAz: 62, lEl: -12, lfx: 9, lfy: 1, lfz: 10, lfp: 24, lft: 4, lk: 10, rfx: -11, rfy: -3, rfz: 12, rfp: 74, rft: -24, rk: -20 };
const T_TAP3 = two(22, [
  k(0, {}),
  k(6, { px: -12, pz: -16, yaw: -28, twist: -38, pitch: 16, bend: 14, rhx: -8, rhy: -12, rhz: -4, wAz: -140, wEl: 22, lhx: 13, lhy: -4, lhz: 1, lAz: -22, lEl: 36, rfp: 10, rfz: 1 }),
  k(7, { ...AIR, spin: 100, oz: 12, px: 2, rhx: 6, rhy: -18, wAz: -80, wEl: 10 }, true),
  k(8, { ...AIR, spin: 328, faceTurn: 24, oz: 16, px: 17, rhy: -5, rhx: 18, wAz: 14, wEl: 12 }, true),
  k(11, { ...AIR, spin: 366, oz: 9, px: 8, rhx: 14, rhy: 0, rhz: 2, wAz: 34, wEl: 8 }, true),
  k(14, { spin: 372, oz: 0, px: 6, pz: -15, pitch: 16, bend: 10, yaw: 10, twist: 22, rhx: 12, rhy: 8, rhz: -6, wAz: 70, wEl: 6, lhx: -6, lhy: 15, lhz: 0, lAz: 130, lEl: 10, lfx: 12, rfx: -9 }, true),
  k(22, { spin: 360 }),
], { hits: [8] });

/** HOLD, THE FINISH: one sword up, high; three turns under it with the other; caught without looking, and both torn out wide. */
const UNDER: GP = { lGone: 1, open: 1, pin: 1, px: 3, pz: -11, yaw: 4, twist: 14, pitch: 12, bend: 8, faceTurn: 0, faceUp: 6, rhIn: 0, rhx: 9, rhy: -16, rhz: -1, re: 0, wAz: -42, wEl: 2, lhx: 4, lhy: 11, lhz: 12, le: -20, lfx: 5, lfy: 1, lfp: 14, lfz: 1.3, lft: 0, rfx: -10, rfy: -8, rfz: 7, rfp: 36, rft: -40, rk: -34 };
const T_HOLD = two(54, [
  k(0, {}),
  k(4, { px: -1, pz: -13, yaw: 14, twist: 14, pitch: 10, bend: 12, lhx: 7, lhy: 9, lhz: -12, lAz: 20, lEl: -6 }),
  k(7, { lGone: 0, open: 0, px: 2, pz: -0.5, oz: 1, yaw: 6, twist: 16, pitch: -5, bend: -16, faceTurn: 6, faceUp: 44, lhIn: 1, lhx: 5, lhy: 3, lhz: 20, le: 0, lAz: 0, lEl: 88, rhx: 11, rhy: 0, rhz: -9, wAz: -4, wEl: 4, lfp: 30, lfz: 3, rfp: 40, rfz: 4.5 }, true),
  k(9, { lGone: 1, open: 1, px: 2, pz: -0.5, oz: 2, yaw: 6, twist: 16, pitch: -5, bend: -16, faceTurn: 6, faceUp: 46, lhIn: 1, lhx: 5, lhy: 3, lhz: 20, le: 0, rhx: 11, rhy: 0, rhz: -9, wAz: -4, wEl: 4, lfp: 34, lfz: 3.6, rfp: 44, rfz: 5 }),
  k(16, { ...UNDER, pin: 0, spin: -34, px: -15, pitch: 2, pz: -13, yaw: -36, twist: -46, rhx: -17, rhy: -7, rhz: 8, wAz: -178, wEl: 16, rfz: 0, rfp: 0, lfz: 0, lfp: 0 }),
  k(17, { ...UNDER, pin: 1, spin: -12, px: 2, yaw: -14, twist: -16, rhx: -1, rhy: -20, rhz: 1, wAz: -92, wEl: 6 }, true),
  k(18, { ...UNDER, pin: 1, spin: 20, px: 18, pitch: 18, rhx: 19, rhy: -6, wAz: -18 }, true),
  k(21, { ...UNDER, spin: 168, px: 4, rhx: 9, rhy: -15 }, true),
  k(38, { ...UNDER, pin: 1, spin: 1046 }, true),
  k(40, { lGone: 1, open: 1, spin: 1080, px: 2, pz: -6, yaw: 0, twist: 4, bend: 0, pitch: 4, faceTurn: -40, faceUp: 8, lhIn: 1, lhx: 6, lhy: 4, lhz: 19, rhx: 12, rhy: 4, rhz: -4, wAz: 60, wEl: 20 }, true),
  k(41, { lGone: 0, open: 0, spin: 1080, px: 2, pz: -8, yaw: 0, twist: 4, bend: 8, pitch: 8, faceTurn: -40, faceUp: 6, lhIn: 1, lhx: 11, lhy: -1, lhz: 8, le: 30, lAz: -60, lEl: 40, rhx: 12, rhy: 6, rhz: -4, wAz: 80, wEl: 20 }, true),
  k(44, { ...(T_WIDE()) }, true), k(48, { ...(T_WIDE()) }), k(54, { spin: 1080 }),
], { hits: [18, 44] });
function T_WIDE(): GP { return { lGone: 0, open: 0, spin: 1080, px: 3, pz: -5, yaw: 0, twist: 0, pitch: 4, bend: -12, faceTurn: 0, faceUp: 10, rhIn: 1, rhx: 17, rhy: -4.5, rhz: 7, re: 60, wAz: -27, wEl: 26, lhIn: 1, lhx: 17, lhy: 4.5, lhz: -2, le: 40, lAz: 27, lEl: 2, lfx: 12, lfy: 5, lft: 12, rfx: -10, rfy: -4, rfp: 20, rfz: 2, rft: -50 }; }

/** SWIPE AND HOLD, OVER THEIR HEADS: he sinks deeper and deeper on the leg he will leap from, both points on the first of them. */
const SINK = (n: 1 | 2 | 3): GP => ({ px: [0, 1, 1, 0][n], py: 1, pz: [0, -8, -13, -18][n], yaw: [0, -8, -12, -14][n], twist: [0, -4, -6, -6][n], pitch: [0, 16, 24, 32][n], bend: [0, 8, 12, 14][n], faceTurn: 0, faceUp: [0, 6, 8, 12][n],
  rhIn: 1, rhx: [0, 9, 7, 5][n], rhy: 1, rhz: [0, -11, -9, -7][n], re: 0, wAz: 3, wEl: [0, 8, 12, 16][n], lhIn: 1, lhx: [0, 14, 15, 16][n], lhy: -1, lhz: [0, -8, -7, -6][n], le: 50, lAz: -3, lEl: [0, 12, 16, 20][n],
  lfx: [0, 8, 10, 12][n], lfy: 3, lft: 6, lk: 14, rfx: [0, -8, -10, -11][n], rfy: -4, rfp: [0, 26, 36, 46][n], rfz: [0, 2.8, 4, 5.4][n], rk: -20 });
/** (he breathes and rocks on that leg, quicker as he sinks: never still) */
const rock = (n: 1 | 2 | 3, frames: number): GMove => { const q = SINK(n); return two(frames, Array.from({ length: frames + 1 }, (_, i) => { const c = Math.sin((i / frames) * 2 * Math.PI), d = Math.cos((i / frames) * 2 * Math.PI); return { f: i, through: true, p: { ...q, pz: (q.pz as number) - 0.9 * c, px: (q.px as number) + 1.1 * d, rhx: (q.rhx as number) - 0.8 * d, lhx: (q.lhx as number) + 0.6 * d, wEl: (q.wEl as number) + 2.5 * c, lEl: (q.lEl as number) - 2.5 * c } }; }), { loop: true }); };
const T_BIG = [rock(1, 20), rock(2, 16), rock(3, 12)];
const T_BIG_IN = two(8, [k(0, {}), k(8, { ...SINK(1), px: (SINK(1).px as number) + 1.1, rhx: (SINK(1).rhx as number) - 0.8, lhx: (SINK(1).lhx as number) + 0.6 })]);

/** HE STANDS, never still: his weight goes over from the one foot to the other and back, his points stay on them. */
const TR = REST_TWO, T_STAND = two(48, [
  k(0, {}), k(12, { py: 0, pz: TR.pz + 1.1, rhz: TR.rhz + 0.7, lhz: TR.lhz + 0.7 }), k(24, { py: -2.6, pz: TR.pz - 0.4, side: 3, twist: TR.twist - 4 }), k(36, { py: 0, pz: TR.pz + 1.1, rhz: TR.rhz + 0.7, lhz: TR.lhz + 0.7 }), k(48, {}),
], { loop: true });
/** A HABIT: one blade once round in his fingers beside him, then the other; and both points are back on them. */
const T_FLOURISH = two(40, [
  k(0, {}), k(5, { rhx: 9, rhy: -5, rhz: -9, wEl: 40, faceUp: 8, bend: 0 }), k(10, { rhx: 9, rhy: -5.3, rhz: -9, wEl: -140, faceUp: 10, bend: -2 }, true), k(15, { rhx: 11, rhy: -3, rhz: -10, wEl: -340, faceUp: 10, bend: -2 }),
  k(19, { wEl: -348, lhx: 9, lhy: 5, lhz: -8, lEl: 44, faceUp: 10, bend: -2 }), k(24, { wEl: -348, lhx: 9, lhy: 5.3, lhz: -8, lEl: -136, faceUp: 10 }, true), k(29, { wEl: -348, lhx: 13, lhy: 2, lhz: -8, lEl: -338, faceUp: 8 }), k(40, { wEl: -348, lEl: -344 }),
]);
/** HE RUNS low and long, leaning into it, both points forward and quiet. */
const T_RUN: GMove = { ...RUN_F, rest: REST_TWO, keys: RUN_F.keys.map((q) => { const c = Math.cos((q.f / RUN_F.n) * 2 * Math.PI), o = q.p; return { ...q, p: { px: 3, py: 0, pz: (o.pz as number) - 2.2, yaw: -8 * c, pitch: 17, twist: 11 * c, bend: 3, side: 0, faceTurn: 0, faceUp: 4, lfx: o.lfx, lfy: -1.2, lfz: o.lfz, lfp: o.lfp, lft: 2, rfx: o.rfx, rfy: 1.2, rfz: o.rfz, rfp: o.rfp, rft: -4, lk: 2, rk: -2,
  rhIn: 1, rhx: 11 + 2 * c, rhy: 1, rhz: -10, re: 0, wAz: 2, wEl: 6, lhIn: 1, lhx: 13 - 2 * c, lhy: -1, lhz: -7, le: 0, lAz: -2, lEl: 9 } }; }) };
/** IN TOWN: as the other walks there, his swords crossed on his back. */
const inTown = (m: GMove): GMove => ({ ...m, rest: REST_TWO, keys: m.keys.map((q) => ({ ...q, p: { ...PLAIN2, ...q.p } })) });
const PLAIN2: GP = { ...pick(REST), shield: 0, px: 0, py: 0, side: 0, roll: 0, lfz: 0, rfz: 0, lfp: 0, rfp: 0 };
const BALL2: GP = { rhIn: 0, rhx: 9, rhy: 3, rhz: -9, wAz: -8, wEl: -64, lhIn: 0, lhx: 9, lhy: -3, lhz: -9, le: 0, lAz: 8, lEl: -64 };
/** THE ROLL without a shield: over his shoulder, the blades close along his shins; up with both points on them. */
const T_ROLL = two(13, MOVES.roll.keys.map((q) => (q.f === 0 || q.f === 13 ? q : q.f >= 10 ? { ...q, p: { ...q.p, rhIn: 1, rhx: 11, rhy: 1, rhz: -8, wAz: 4, wEl: 8, lhIn: 1, lhx: 14, lhy: -1, lhz: -6, le: 0, lAz: -4, lEl: 12 } } : { ...q, p: { ...PLAIN2, ...q.p, ...BALL2, ...(q.f === 2 ? { wEl: 118, lEl: 122, rhx: 4, lhx: 4, rhz: -4, lhz: -4 } : {}) } })));
const HURT = (m: GMove, f: Record<number, GP>): GMove => two(m.n, m.keys.map((q) => (q.f in f ? { ...q, p: { ...PLAIN2, ...q.p, ...f[q.f] } } : { ...q, p: {} })));
const T_STRUCK_F = HURT(MOVES.struck_f, { 2: { rhIn: 1, rhx: 7, rhy: 0, rhz: -9, wAz: -12, wEl: 24, lhIn: 1, lhx: 8, lhy: 1, lhz: -5, le: 0, lAz: 14, lEl: 34 }, 4: { rhIn: 1, rhx: 9, rhy: 0, rhz: -9, wAz: -6, wEl: 18, lhIn: 1, lhx: 11, lhy: 0, lhz: -6, le: 0, lAz: 6, lEl: 26 } });
const T_STRUCK_B = HURT(MOVES.struck_b, { 2: { rhIn: 1, rhx: 13, rhy: -3, rhz: -2, wAz: -14, wEl: 30, lhIn: 1, lhx: 14, lhy: 3, lhz: 1, le: 0, lAz: 14, lEl: 34 }, 4: { rhIn: 1, rhx: 12, rhy: -1, rhz: -7, wAz: -8, wEl: 18, lhIn: 1, lhx: 14, lhy: 1, lhz: -4, le: 0, lAz: 6, lEl: 20 } });
/** HIS FALL is the same man's: the knee, the helm, the finger up; both swords laid down, and no shield under his head. */
const T_FALL = two(MOVES.fall.n, MOVES.fall.keys.map((q) => (q.f === 0 ? q : { ...q, p: { ...PLAIN2, ...q.p, laidShield: 0, lAz: 6, lEl: -4 } })));
/** On the way (the heads are about 50 dots up): up the first one's chest; a foot on a shoulder and a cut down to each side; over to the next in a stretched leap; home with a turn. */
const T_UP = two(7, [
  k(0, SINK(3), true),
  k(6, { px: 8, pz: 1, oz: 12, pitch: 10, bend: -6, yaw: -10, twist: -16, faceUp: -6, rhIn: 0, rhx: 9, rhy: -4, rhz: 15, re: 0, wAz: -8, wEl: 52, lhIn: 0, lhx: 15, lhy: 5, lhz: 4, lAz: 12, lEl: 30, lfx: 16, lfy: 1, lfz: 16, lfp: -34, lft: 0, lk: 8, rfx: -10, rfy: -2, rfz: 0, rfp: 70, rft: -10, rk: -8 }, true),
]);
const T_CUT = two(9, [
  k(0, { px: 0, pz: -2, pitch: 4, bend: -14, yaw: 0, twist: 0, faceUp: -20, rhIn: 1, rhx: 3, rhy: -4, rhz: 19, re: 0, wAz: -170, wEl: 60, lhIn: 1, lhx: 3, lhy: 4, lhz: 19, le: 0, lAz: 170, lEl: 60, lfx: 2, lfy: -1, lfz: 0, lft: 0, rfx: -9, rfy: -3, rfz: 13, rfp: 60, rft: -20, lk: 14 }),
  k(3, { px: -4, pz: 1.5, pitch: -6, bend: -26, yaw: 0, twist: 0, faceUp: -10, rhIn: 1, rhx: -2, rhy: -5, rhz: 20, re: 0, wAz: -174, wEl: 22, lhIn: 1, lhx: -2, lhy: 5, lhz: 20, le: 0, lAz: 174, lEl: 22, lfx: 2, lfy: -1, lfz: 0, lft: 0, rfx: -10, rfy: -3, rfz: 15, rfp: 66, rft: -20, lk: 14 }, true),
  k(5, { px: 6, pz: -7, pitch: 24, bend: 20, yaw: 0, twist: 0, faceUp: -22, rhIn: 1, rhx: 16, rhy: -5, rhz: -9, re: 0, wAz: -20, wEl: -34, lhIn: 1, lhx: 18, lhy: 5, lhz: -5, le: 0, lAz: 20, lEl: -22, lfx: 3, lfy: -1, lfz: 0, lft: 0, rfx: -13, rfy: -3, rfz: 13, rfp: 74, rft: -20, lk: 14 }, true),
  k(8, { px: 5, pz: -10, pitch: 28, bend: 24, yaw: 0, twist: 0, faceUp: -30, rhIn: 1, rhx: 11, rhy: -5, rhz: -14, re: 0, wAz: -34, wEl: -50, lhIn: 1, lhx: 13, lhy: 5, lhz: -12, le: 0, lAz: 34, lEl: -44, lfx: 3, lfy: -1, lfz: 0, lft: 0, rfx: -12, rfy: -3, rfz: 12, rfp: 70, rft: -20, lk: 14 }),
]);
const T_LEAP = two(9, [
  k(0, { px: 0, pz: -6, pitch: 20, bend: 10, rhx: 8, rhy: 0, rhz: -9, wAz: 0, wEl: 0, lhx: 10, lhy: 0, lhz: -8, lAz: 0, lEl: 6 }),
  k(5, { px: 4, pz: 0, oz: 4, pitch: 26, bend: -10, yaw: 0, twist: 8, side: 4, faceUp: -4, rhIn: 1, rhx: 19, rhy: 1, rhz: 5, re: 0, wAz: 2, wEl: 14, lhIn: 1, lhx: 12, lhy: 3, lhz: -7, le: 0, lAz: 6, lEl: -4, lfx: 17, lfy: 1, lfz: 9, lfp: -4, lft: 0, lk: 4, rfx: -20, rfy: -2, rfz: 9, rfp: 84, rft: -8, rk: -4 }, true),
  k(8, { px: 4, pz: 0, oz: 4, pitch: 26, bend: -10, faceUp: -4, lfx: 17, lfz: 9, rfx: -20, rfz: 9, rfp: 84 }),
]);
const LANDED: GP = { spin: 360, px: 0, pz: -17, yaw: -12, twist: -4, pitch: 28, bend: 4, faceTurn: 0, faceUp: 14, rhIn: 1, rhx: 17, rhy: -3, rhz: 2, re: -60, wAz: -14, wEl: 16, lhIn: 1, lhx: 15, lhy: 3, lhz: -8, le: 40, lAz: 14, lEl: 2, lfx: 15, lfy: 5, lft: 14, rfx: -12, rfy: -6, rfp: 40, rfz: 4, rft: -40, rk: -30 };
const T_HOME = two(12, [
  k(0, { ...AIR, spin: 120, oz: 14 }, true), k(4, { ...AIR, spin: 300, oz: 7 }, true),
  k(6, { ...LANDED }, true), k(11, { ...LANDED, pz: -16 }),
]);

export const ONE: Record<string, GMove> = { rest: one(1, [k(0, {}), k(1, {})]), tap1: O_TAP1, tap2: O_TAP2, tap3: O_TAP3, hold: O_HOLD, big_1: O_BIG[0], big_2: O_BIG[1], big_3: O_BIG[2], big_go: O_GO };

const TWO0: Record<string, GMove> = { rest: two(1, [k(0, {}), k(1, {})]), tap1: T_TAP1, tap2: T_TAP2, tap3: T_TAP3, hold: T_HOLD, big_1: T_BIG[0], big_2: T_BIG[1], big_3: T_BIG[2], up: T_UP, cut: T_CUT, leap: T_LEAP, home: T_HOME,
  stand: T_STAND, stand2: T_FLOURISH, run: T_RUN, town_stand: inTown(MOVES.town_stand), town_walk: inTown(MOVES.town_walk), tap1_home: two(8, [k(0, { ...CROSSED }), k(8, {})]), roll: T_ROLL, big_in: T_BIG_IN, struck_f: T_STRUCK_F, struck_b: T_STRUCK_B, fall: T_FALL };

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// THE GUARD, where he is in it (gladiator_moves.ts GUARD): all of a stand, a run, a blow he takes; the first and the last pictures of whatever he does; between them the blow is its own.
/** From the guard till picture `a`, out of it by `b`; on his way back from `c`, in it again from `d`. */
const ease = (u: number): number => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const span = (a: number, b: number, c = 1e9, d = 1e9 + 1): ((f: number) => number) => (f) => (f <= a ? 1 : f < b ? 1 - ease((f - a) / (b - a)) : f <= c ? 0 : f < d ? ease((f - c) / (d - c)) : 1);
const always = (): number => 1;
const held = (all: Record<string, GMove>, how: Record<string, (f: number) => Guard>): Record<string, GMove> => Object.fromEntries(Object.entries(all).map(([k0, m]) => [k0, how[k0] ? { ...m, guard: how[k0] } : m]));
/** (the two quick cuts of two swords, which land in the fifth picture: how much of the guard is left in the second, the third, the fourth) */
const off = (two2: number, three: number, four: number, five: number, c: number, d: number) => (f: number): number => { const t = [1, 1, two2, three, four, five], i = Math.floor(f); return f < 5 ? t[i] + (t[i + 1] - t[i]) * (f - i) : f <= c ? 0 : f < d ? ease((f - c) / (d - c)) : 1; };
const inR = (g: (f: number) => number) => (f: number): Guard => ({ r: g(f) }), inBoth = (g: (f: number) => number, l = g) => (f: number): Guard => ({ r: g(f), l: l(f) });
/** (a blow of two swords, wound up from its first picture: the fists go back along his hips while they are still in the guard) */
const coiled = (g: (f: number) => number, till = 3, way = 1) => (f: number): Guard => ({ r: g(f), l: g(f), back: f <= till + 1 ? way * Math.min(1, f / till) : 0 });
const stride = (n: number, two = false) => (f: number): Guard => ({ r: 1, steady: true, ...(two ? { l: 1 } : {}), sway: 1.2 * Math.cos((f / n) * 2 * Math.PI) });
export const SHIELD: Record<string, GMove> = held(SHIELD0, {
  rest: inR(always), stand: () => ({ r: 1, steady: true }), cheer: inR(span(3, 9, 42, 50)), beat: inR(span(3, 7, 25, 32)), run: stride(16), run_bare: stride(16), big_wait: () => ({ r: 1, steady: true }), struck_f: inR(always), struck_b: inR(always),
  tap1: (f) => ({ r: span(3, 4, 7, 12)(f), back: f < 5 ? Math.min(1, f / 3) : 0, stab: true }), tap2: inR(span(3, 5, 7, 12)), tap3: (f) => ({ r: span(3, 6, 13, 19)(f), back: f < 6 ? 0.95 * Math.min(1, f / 2) : 0 }), tap1_home: inR(always), tap2_home: inR(always), hold: inR(span(3, 7)), hold_end: inR(span(-2, -1, 0, 7)), roll: inR(always),
  big_in: inR(span(3, 8)), big_go: inR(span(-2, -1, 9, 17)), big_end: inR(always), fall: inR(span(0, 7)),
});
export const TWO: Record<string, GMove> = held(TWO0, {
  rest: inBoth(always), stand: () => ({ r: 1, l: 1, steady: true }), stand2: inBoth(span(3, 5, 29, 36), span(3, 19, 29, 36)), run: stride(16, true), struck_f: inBoth(always), struck_b: inBoth(always),
  tap1: coiled(off(0.94, 0.33, 0, 0, 7, 11), 2), tap2: coiled(off(0.96, 0.2, 0, 0, 8, 13), 2, -1), tap3: coiled(span(3, 6, 14, 19)), tap1_home: inBoth(always), hold: inBoth(span(3, 7, 45, 51)), roll: inBoth(always), big_in: inBoth(span(3, 8)), home: inBoth(span(-2, -1, 6, 9)), fall: inBoth(span(0, 7)),
});
