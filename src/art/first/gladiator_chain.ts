// THE GLADIATOR'S TAPS, EACH CHAIN ONE MOVEMENT (1 January 2027, of how he moved: “Too jumpy”, “Too stiff”; his four blows stay as he picked them: stab, slash, shield bash, long lunging thrust; with two
// swords four cuts). Drawn from the first blow to the last without a stop and only then cut into the four lists the game plays: what a blow leaves him in is the wind-up of the next.
//   SWORD AND SHIELD   the stab; the point goes up and back over his right shoulder, seen all the way, and drops behind him only as he strikes: the slash; that carries his left shoulder back, and out of it comes the shield; that carries the right
//                      shoulder back: the lunge. His hips go left, left, right, left.
//   TWO SWORDS         twice as quick. The right one in; the left one from behind him through to his right; both together back the other way, side by side; both points driven in. No turn on his heel any more.
// A blow itself is sudden (one or two pictures). Everything else is slow in, slow out, no joint further than a sixth of his height from one picture to the next (tools/first/gladiator_flow.ts measures it).
import { at, k, mv, piece } from './gladiator_keys';
import { betweenBlows, freed } from './gladiator_face';
import type { GBones, Key, Move } from './gladiator_keys';

// (how the keys are said: the body; each hand from its shoulder, `f`: along his own axes, `c`: along his chest's, as a folded arm lies; where a blade or the shield looks; the feet)
type Ks = Partial<GBones>;
const B = (px: number, py: number, pz: number, yaw: number, pitch: number, twist: number, bend: number, side: number): Ks => ({ px, py, pz, yaw, pitch, roll: 0, twist, bend, side, faceTurn: 0, faceUp: 4 });
const L = (lhx: number, lhy: number, lhz: number, le: number): Ks => ({ lhx, lhy, lhz, le }), cL = (lhx: number, lhy: number, lhz: number, le: number): Ks => ({ lhIn: 0, lhx, lhy, lhz, le });
const fR = (rhx: number, rhy: number, rhz: number, re: number): Ks => ({ rhx, rhy, rhz, re }), cR = (rhx: number, rhy: number, rhz: number, re: number): Ks => ({ rhIn: 0, rhx, rhy, rhz, re });
const W = (wAz: number, wEl: number): Ks => ({ wAz, wEl }), lW = (lAz: number, lEl: number): Ks => ({ lAz, lEl }), SH = (sAz: number, sEl: number): Ks => ({ sAz, sEl });
const RF = (rfx: number, rfy: number, rfz = 0, rfp = 0, rft = 0): Ks => ({ rfx, rfy, rfz, rfp, rft }), LF = (lfx: number, lfy: number, lft = 0, lfp = 0, lfz = 0): Ks => ({ lfx, lfy, lft, lfp, lfz });

// --- SWORD AND SHIELD: the blows land at 8, 38, 68, 98
const S_HITS = [8, 38, 68, 98] as const;
const S_KEYS: Key[] = [
  k(0, {}),
  // ONE, THE STAB. Folded: the fist at his hip, the elbow far behind him, the shield before his chin
  k(4, { ...B(-4.6, 0, -6, -24, -4, -24, 1, 3), ...L(12.6, 7, -5, 12), ...SH(24, 8), ...fR(0, -11.6, -11.8, 8), ...W(-10, 52), ...RF(4.5, -6.6, 2.8, -9, -12), ...LF(-7.4, 7, 36), lk: 30, rk: -12 }, true),
  k(6, { ...B(-9, 0, -8, -44, -6, -40, 2, 5), ...L(13.6, 3, 0, 20), ...SH(11, 8), ...fR(-4.4, -10.4, -5.6, 10), ...W(-5, 16), ...RF(4.4, -5.4, 5.6, -17, -12), ...LF(-8.6, 6, 34), lk: 28, rk: -10 }, true),
  k(7, { ...B(-11, 0, -9, -47, -7, -43, 2, 6), ...L(14, 2.4, 0.6, 22), ...SH(8, 8), ...fR(-6, -9.8, -4.8, 10), ...W(-3, 6), ...RF(4.6, -5.4, 6.4, -18, -12), ...LF(-9, 6, 34), lk: 28, rk: -10 }),
  k(8, { ...B(13, 0, -8, 34, 8, 36, 3, -4), ...L(-4, 14.6, -5, 0), ...SH(90, 6), ...fR(19.6, 1, 5.6, 0), ...W(0, 12), ...RF(22, -7, 0, 0, -6), ...LF(-9, 7, 50, 38, 3.4), rk: -2, lk: 30 }, true),
  k(9, { ...B(16, 0, -9.6, 42, 12, 40, 5, -4), ...L(-5, 14, -4, 0), ...SH(96, 6), ...fR(20, 1, 3.4, 0), ...W(-4, 7), ...RF(22, -7, 0, 0, -6), ...LF(-7.6, 7, 50, 40, 3.6), rk: -2, lk: 30 }, true),
  // (torn out to his right; the elbow folds, and the blade lies low behind his hip: there he rests, over the front knee)
  k(12, { ...B(17, 0, -10.6, 27, 15, 20, 7, 0), ...L(1, 15, -3, 10), ...SH(78, 8), ...fR(12.6, -4.6, -3, 0), ...W(-10, 2), ...RF(22, -7, 0, 0, -5), ...LF(-4.6, 7, 48, 34, 3), rk: -1, lk: 31 }, true),
  k(15.6, { ...B(16.4, -0.3, -11.6, 9, 14, -11, 7, 4), ...L(11, 9, -2, 20), ...SH(44, 8), ...fR(2, -12, -10.4, 0), ...W(-14, -10), ...RF(22, -7, 0, 0, -5), ...LF(-2.6, 7.2, 45, 25, 2.2), rk: -3, lk: 32 }, true),
  k(20.5, { ...B(14.6, -0.4, -12.2, 2, 13, -18, 7, 5), ...L(12.4, 8, -2.4, 20), ...SH(40, 8), ...fR(-1, -13, -10.6, 0), ...W(-14, -13), ...RF(22, -7, 0, 0, -6), ...LF(-2.2, 7.2, 44, 22, 2), rk: -4, lk: 32 }, true),
  // TWO, THE SLASH. Folded: the fist at his ear, the elbow bent hard, the blade hanging down behind his back, the left shoulder and the shield toward them; drawn tight, and still
  k(30, { ...B(-12, -0.8, -9.2, -44, -9, -47, -6, 11), ...L(14.4, 5, 2.4, 20), ...SH(40, 10), ...cR(0, 1, 10, 40), ...W(-10, 240), ...RF(9, -6, 5, -16, -15), ...LF(-12, 6, 30), lk: 22, rk: -14 }, true),
  k(36, { ...B(-13, -1, -10.4, -48, -11, -50, -8, 12), ...L(15, 4, 3, 20), ...SH(34, 10), ...cR(-1, 1.4, 10.4, 40), ...W(-10, 249), ...RF(9, -6, 6.4, -18, -16), ...LF(-12, 6, 30), lk: 22, rk: -14 }),
  k(36.002, { ...B(-13, -1, -10.4, -48, -11, -50, -8, 12), ...L(15, 4, 3, 20), ...SH(34, 10), ...cR(-1, 1.4, 10.4, 40), ...W(-190, -69), ...RF(9, -6, 6.4, -18, -16), ...LF(-12, 6, 30), lk: 22, rk: -14 }),
  k(37, { ...B(-13.4, -1, -8.6, -22, -4, -58, -4, 8), ...L(10, 12, 2, 10), ...SH(70, 10), ...cR(-6, -10, 8, 30), ...W(-182, 44), ...RF(20, -7, 4, -16, -8), ...LF(-12, 6, 38, 18, 1.6), lk: 26, rk: -8 }, true),
  k(38, { ...B(25, 0, -11, 32, 14, 30, 7, -2), ...L(-6, 16, 0, 0), ...SH(104, 8), ...fR(20.4, 2, 0, 40), ...W(4, -5), ...RF(34, -8, 0, 0, -2), ...LF(-12, 7, 50, 42, 3.8), lk: 30, rk: 2 }, true),
  k(39, { ...B(26.8, 1, -13, 44, 17, 42, 11, -3), ...L(-9, 14, 0, 10), ...SH(112, 8), ...fR(12, 13, -5, 40), ...W(92, -16), ...RF(34, -8, 0, 0, 1), ...LF(-11, 7, 54, 44, 4), lk: 32, rk: 5 }, true),
  // (round him: the elbow folds, the fist at his left ribs, the blade behind his hip; there he rests, far down)
  k(42, { ...B(28.4, 2, -15, 45, 18, 38, 13, -4), ...cL(2, 12, -5, 20), ...SH(122, 8), ...fR(8, 14, -5.4, 30), ...W(148, -15), ...RF(34, -8, 0, 0, 3), ...LF(-8, 7, 56, 42, 3.8), lk: 34, rk: 8 }, true),
  k(45, { ...B(28.8, 2.8, -16.4, 42, 17, 30, 14, -4), ...cL(5, 11, -4.4, 30), ...SH(126, 8), ...fR(5, 12.6, -4.4, 30), ...W(172, -10), ...RF(34, -8, 0, 0, 4), ...LF(-5, 7.4, 55, 34, 3.1), lk: 35, rk: 8 }, true),
  k(50.5, { ...B(26.8, 3, -17.4, 41, 15, 28, 13, -4), ...cL(6, 10.4, -4, 30), ...SH(126, 8), ...fR(4.4, 12.6, -4, 30), ...W(178, -7), ...RF(34, -8, 0, 0, 4), ...LF(-3.6, 7.6, 54, 28, 2.6), lk: 36, rk: 7 }, true),
  // THREE, THE SHIELD. Folded: the shield drawn in to his left shoulder, the elbow far behind, the right shoulder toward them, all his weight on the left leg
  k(60, { ...B(-11.6, 2.1, -14, 44, -4, 36, 6, -5), ...cL(4.2, 7.8, -0.5, 30), ...SH(131, 8), ...fR(13, 0, -9, 10), ...W(12, -14), ...RF(14, -7, 5.6, -16, -3), ...LF(-12, 8, 46), lk: 36, rk: -3 }, true),
  k(66, { ...B(-12.4, 2, -15.4, 47, -4, 38, 7, -5), ...cL(4, 8, -0.4, 30), ...SH(132, 8), ...fR(12, -1, -8.6, 10), ...W(6, -16), ...RF(14, -7, 7, -18, -4), ...LF(-12, 8, 46), lk: 37, rk: -4 }),
  k(67, { ...B(-12, 1.4, -14, 33, 1, 48, 7, -4), ...cL(3.8, 8.6, 0.4, 30), ...SH(126, 8), ...fR(5, -12, -8, 10), ...W(-36, -8), ...RF(24, -7, 5, -14, -4), ...LF(-11, 7, 44, 16, 1.4), lk: 28, rk: -4 }, true),
  k(68, { ...B(25, 0, -11, -32, 19, -34, 2, 4), ...L(14.4, -10, 10.6, 84), ...SH(0, 4), ...fR(-9, -13, -8, 0), ...W(-136, -4), ...RF(38, -6, 0, 0, -4), ...LF(-5, 4, 40, 46, 4.2), rk: -4, lk: 14 }, true),
  k(69, { ...B(28.4, 0, -12.4, -42, 22, -42, 5, 4), ...L(13, -12.4, 8.6, 80), ...SH(-14, 5), ...fR(-10, -12, -9, 0), ...W(-146, -8), ...RF(38, -6, 0, 0, -4), ...LF(-2, 4, 41, 48, 4.5), rk: -4, lk: 14 }, true),
  // (on past them; the elbow folds, the shield comes home before his chest, the sword hangs at his hip)
  k(72, { ...B(30, 0, -14, -48, 21, -42, 8, 5), ...L(11, -10, 2, 60), ...SH(-20, 7), ...fR(-8, -13, -9, 0), ...W(-150, -18), ...RF(38, -6, 0, 0, -4), ...LF(2, 4.6, 42, 42, 3.8), rk: -4, lk: 17 }, true),
  k(74.5, { ...B(29.4, 0, -15, -50, 19, -43, 9, 6), ...L(10.4, -8.4, 0.6, 50), ...SH(-16, 8), ...fR(-8, -13, -9.4, 0), ...W(-146, -22), ...RF(38, -6, 0, 0, -4), ...LF(4, 5, 42, 34, 3.1), rk: -4, lk: 19 }, true),
  k(80.5, { ...B(27, 0, -16, -50, 17, -43, 9, 6), ...L(10.4, -7.6, 0.4, 50), ...SH(-12, 8), ...fR(-8, -13, -9.4, 0), ...W(-162, -25), ...RF(38, -6, 0, 0, -4), ...LF(5, 5.4, 42, 28, 2.6), rk: -4, lk: 21 }, true),
  // FOUR, THE LONG THRUST. Folded as for the first, but far down on the left leg, the right knee up, every joint drawn in
  k(90, { ...B(-7.6, 0.9, -18, -49, -9, -43, 4, 10), ...L(14.6, 2, 4, 30), ...SH(16, 12), ...fR(-6, -10.2, -5.4, 10), ...W(-5, 4), ...RF(18, -5.4, 9, -17, -10), ...LF(1.6, 7, 35), lk: 31, rk: -2 }, true),
  k(96, { ...B(-8.6, 1, -20, -54, -11, -47, 7, 12), ...L(15, 2, 5, 30), ...SH(14, 12), ...fR(-6.6, -9.8, -4.6, 10), ...W(-4, 2), ...RF(18, -5.4, 10.4, -18, -10), ...LF(1.6, 7, 34), lk: 32, rk: -2 }),
  k(97, { ...B(-7.6, 1, -18, -38, -2, -56, 8, 10), ...L(12, 6, 8, 20), ...SH(50, 10), ...fR(-7, -9.8, -4.6, 10), ...W(-3, 1), ...RF(32, -6.6, 7, -14, -8), ...LF(0, 7.6, 42, 16, 1.5), lk: 30, rk: -3 }, true),
  k(98, { ...B(31.4, 0, -18, 46, 31, 35, 14, 0), ...L(-14, 13, 3, 0), ...SH(140, 10), ...fR(20.4, 3, -0.6, 0), ...W(0, -1), ...RF(47, -9, 0, 0, -4), ...LF(-2, 9, 60, 46, 4.4), rk: 0, lk: 26 }, true),
  k(99, { ...B(34, 0, -19.4, 51, 33, 39, 16, 0), ...L(-15, 12, 4, 0), ...SH(144, 12), ...fR(20.6, 3.4, -1, 0), ...W(0, -2), ...RF(47, -9, 0, 0, -4), ...LF(1, 9, 62, 50, 5), rk: 0, lk: 26 }, true),
  k(104, { ...B(35.4, 0, -20, 50, 33, 37, 16, 0), ...L(-14.4, 12.6, 3, 0), ...SH(142, 11), ...fR(20, 2, -0.6, 0), ...W(-2, 0), ...RF(47, -9, 0, 0, -4), ...LF(6, 9, 60, 44, 4.2), rk: 0, lk: 27 }, true),
  // (up off the front foot; the elbow folds, the blade goes up over his shoulder, down and round once: was that all of you?)
  k(111.6, { ...B(23, -0.4, -11, 30, 12, 4, 3, 0), ...L(-6, 15, -3, 0), ...SH(108, 10), ...fR(6, -12, 2, 20), ...W(-16, 96), ...RF(37, -8.8, 2, -10, -6), ...LF(6, 8.6, 52, 20, 1.8), rk: -4, lk: 30 }, true),
  k(117, { ...B(10, -1, -6, 16, -2, -18, -7, 2), ...L(1, 15.4, -8, -4), ...SH(74, 8), ...fR(-1, -16, -2, 10), ...W(-18, 206), ...RF(20, -8.6, 2.6, -10, -11), ...LF(-1, 8.4, 44, 6, 0.5), rk: -10, lk: 31 }, true),
  k(122.5, { ...B(3, -1.6, -4.2, 12, -4, -22, -10, -4), ...L(3.4, 15, -14, -14), ...SH(56, 7), ...fR(4, -14, -15, -4), ...W(-16, 296), ...RF(8, -8.8, 0.8, -4, -14), ...LF(-4, 9, 40), rk: -14, lk: 32 }, true),
  k(130, { wEl: 340 }, true),
];
/** (wound up, his chest is turned no further than keeps the shoulder out of his face: gladiator_face.ts) */
export const CHAIN_S: Move = freed(mv(130, S_KEYS, { order: S_HITS }), at, betweenBlows(S_HITS));

// --- TWO SWORDS: 8, 24, 40, 56
const T_HITS = [8, 24, 40, 56] as const;
const T_KEYS: Key[] = [
  k(0, {}),
  // ONE, THE STAB, folded as with the shield; the left blade before him
  k(4, { ...B(-4.6, 0, -6, -24, -4, -24, 1, 3), ...L(10, 9, -9, 8), ...lW(40, 20), ...fR(0, -11.6, -11.8, 8), ...W(-10, 52), ...RF(4.5, -6.6, 2.8, -9, -12), ...LF(-7.4, 7, 36), lk: 30, rk: -12 }, true),
  k(6, { ...B(-9, 0, -8, -44, -6, -36, 2, 5), ...L(14, 6, -5, 0), ...lW(20, 30), ...fR(-4.4, -10.4, -5.6, 10), ...W(-5, 16), ...RF(4.4, -5.4, 5.6, -17, -12), ...LF(-8.6, 6, 34), lk: 28, rk: -10 }, true),
  k(7, { ...B(-11, 0, -9, -47, -7, -38, 2, 6), ...L(14.6, 5.6, -4.4, 0), ...lW(16, 34), ...fR(-6, -9.8, -4.8, 10), ...W(-3, 6), ...RF(4.6, -5.4, 6.4, -18, -12), ...LF(-9, 6, 34), lk: 28, rk: -10 }),
  k(8, { ...B(13, 0, -8, 34, 8, 36, 3, -4), ...L(-4, 14, -9, 20), ...lW(112, -18), ...fR(19.6, 1, 5.6, 0), ...W(0, 12), ...RF(22, -7, 0, 0, -6), ...LF(-9, 7, 50, 38, 3.4), rk: -2, lk: 30 }, true),
  k(9, { ...B(16, 0, -9.6, 42, 12, 40, 5, -4), ...L(-6, 13, -10, 20), ...lW(136, -24), ...fR(20, 1, 3.4, 0), ...W(-3, 7), ...RF(22, -7, 0, 0, -6), ...LF(-7.6, 7, 50, 40, 3.6), rk: -2, lk: 30 }, true),
  // (both elbows fold: the right fist home to his belt, the left blade low behind him; there he rests)
  k(12, { ...B(17, 0.4, -11, 45, 14, 42, 8, -4), ...cL(5, 10, -11, 0), ...lW(162, -24), ...fR(14, 0, -7, 10), ...W(8, -8), ...RF(22, -7, 0, 0, -5), ...LF(-5, 7, 49, 34, 3), rk: -2, lk: 31 }, true),
  k(14, { ...B(15, 0.6, -11.8, 46, 12, 43, 7, -5), ...cL(5, 11, -9.6, 0), ...lW(160, -14), ...fR(13.4, -1, -8.4, 10), ...W(7, -12), ...RF(22, -7, 0, 0, -6), ...LF(-4.4, 7, 47, 26, 2.3), rk: -4, lk: 32 }, true),
  k(17, { ...B(1, 0.8, -8.6, 46, 2, 44, 1, -8), ...cL(3, 8, 0, 20), ...lW(166, -26), ...fR(13.4, -2, -8.4, 10), ...W(3, -11), ...RF(16, -7, 3.4, -11, -8), ...LF(-10, 7, 43, 8, 0.8), rk: -6, lk: 33 }, true),
  // TWO, THE LEFT SLASH. Folded: the left fist at his ear, its blade hanging down behind his back, the right shoulder toward them
  k(20, { ...B(-10, 1, -8.4, 47, -9, 46, -6, -11), ...cL(0, -1, 10, 40), ...lW(178, -60), ...fR(13.4, -2, -8, 10), ...W(1, -10), ...RF(10.6, -7, 5.4, -17, -10), ...LF(-13.4, 7, 40), lk: 34, rk: -8 }, true),
  k(22, { ...B(-12.6, 1, -10.4, 50, -11, 49, -8, -12), ...cL(-1, -1.4, 10.4, 40), ...lW(182, -70), ...fR(13, -2.6, -7.6, 10), ...W(0, -11), ...RF(10.8, -7, 6.4, -18, -10), ...LF(-14, 7, 40), lk: 34, rk: -8 }),
  k(23, { ...B(-13, 1, -8.4, 24, -4, 56, -4, -8), ...cL(-6, 10, 8, 30), ...lW(182, 48), ...fR(9, -9, -8, 10), ...W(-26, -4), ...RF(19, -7, 4, -16, -8), ...LF(-13, 6, 40, 18, 1.6), rk: -10, lk: 26 }, true),
  k(24, { ...B(23.4, 0, -10.4, -30, 13, -30, 6, 2), ...L(20, -1, 1, 40), ...lW(-6, -3), ...fR(1, -14, -8, 20), ...W(-78, -8), ...RF(33, -7, 0, 0, -2), ...LF(-13, 5, 50, 42, 3.8), rk: -4, lk: 24 }, true),
  k(25, { ...B(24.8, -1, -12, -42, 16, -41, 9, 3), ...L(13, -12.6, -3, 40), ...lW(-88, -14), ...fR(-5, -13, -9, 20), ...W(-128, -14), ...RF(33, -7, 0, 0, 0), ...LF(-12, 5, 53, 43, 3.9), rk: -2, lk: 26 }, true),
  // (round him: the left fist folds to his right ribs, both blades low behind his right hip, side by side)
  k(28, { ...B(25.4, -2, -13.8, -48, 16, -45, 11, 4), ...L(6.6, -13.4, -7, 20), ...lW(-126, -10), ...cR(5, -10, -11, 0), ...W(-134, -18), ...RF(33, -7, 0, 0, 1), ...LF(-8, 5, 54, 36, 3.2), rk: 0, lk: 28 }, true),
  k(30, { ...B(22.0, -2, -13.8, -49, 13, -46, 10, 4), ...L(4, -12.6, -7.6, 20), ...lW(-130, -10), ...cR(5, -11, -9.4, 0), ...W(-138, -18), ...RF(33, -7, 0, 0, 1), ...LF(-7, 5, 53, 28, 2.6), rk: -2, lk: 28 }, true),
  k(33, { ...B(3, -1.6, -9, -47, 1, -47, 2, 8), ...L(3, -12.4, -9, 20), ...lW(-152, -12), ...cR(3, -8, 0, 20), ...W(-158, -30), ...RF(18, -6.6, 3.4, -11, -8), ...LF(-10, 5.6, 42, 8, 0.8), rk: -8, lk: 24 }, true),
  // THREE, BOTH BACK THE OTHER WAY. Folded: the right fist at his ear, the left before his right shoulder, one blade down his back, one down his side
  k(36, { ...B(-12, -1.2, -8.6, -46, -9, -46, -6, 11), ...L(-1, -12, -10, 20), ...lW(-170, -14), ...cR(0, 1, 10, 40), ...W(-178, -62), ...RF(10, -6.4, 5.4, -17, -13), ...LF(-12, 6, 35), lk: 22, rk: -14 }, true),
  k(38, { ...B(-15, -1, -10.4, -50, -11, -48, -8, 12), ...L(-2, -12, -9.6, 20), ...lW(-172, -18), ...cR(-1, 1.4, 10.4, 40), ...W(-182, -71), ...RF(10, -6.4, 6.4, -18, -14), ...LF(-12, 6, 34), lk: 22, rk: -14 }),
  k(39, { ...B(-16, -1, -8.4, -26, -4, -56, -4, 8), ...L(3, -12, -8, 20), ...lW(-166, -4), ...cR(-6, -10, 8, 30), ...W(-182, 50), ...RF(20, -7, 4, -16, -8), ...LF(-12, 6, 38, 18, 1.6), lk: 26, rk: -8 }, true),
  k(40, { ...B(32, 0, -13, 30, 15, 28, 7, 0), ...L(14, 14, -2, 10), ...lW(28, -5), ...fR(20.4, 2, 1, 30), ...W(3, -5), ...RF(42, -8, 0, 0, -2), ...LF(-12, 7, 50, 42, 3.8), lk: 30, rk: 2 }, true),
  k(41, { ...B(33.0, 1, -14.6, 44, 17, 42, 10, -2), ...L(1, 17, -5, 10), ...lW(108, -12), ...fR(12, 13, -4, 40), ...W(90, -14), ...RF(42, -8, 0, 0, 1), ...LF(-10, 7, 54, 44, 4), lk: 32, rk: 5 }, true),
  k(42.2, { ...B(33.0, 2, -15.6, 42, 16, 34, 12, -3), ...L(-4, 14, -8, 10), ...lW(166, -13), ...fR(10.4, 9, -5.6, 16), ...W(166, -11), ...RF(42, -8, 0, 0, 2), ...LF(-5, 7, 55, 34, 3.1), lk: 34, rk: 6 }, true),
  k(44.9, { ...B(28, 2, -14.6, 36, 12, 30, 9, -3), ...L(-5, 13, -8.6, 10), ...lW(156, -8), ...fR(9, 4, -7, 16), ...W(132, -4), ...RF(41, -8, 0.6, -2, 1), ...LF(-4, 7, 54, 28, 2.6), lk: 34, rk: 5 }, true),
  k(49.3, { ...B(12, 1.4, -11.4, 14, 2, 10, 5, -1), ...L(-5, 11, -9, 10), ...lW(66, 6), ...fR(5, -5.6, -8, 14), ...W(40, 8), ...RF(29, -8, 4.4, -10, -4), ...LF(0, 7, 46, 12, 1.1), lk: 33, rk: 0 }, true),
  // FOUR, BOTH POINTS. Folded: both fists at his hips, both elbows far behind him, far down on the left leg, the right knee up
  k(53.2, { ...B(-4, 1, -16, -4, -10, -4, 4, 1), ...L(-5, 9, -8.6, 10), ...lW(5, 5), ...fR(-4, -8.4, -8.6, 10), ...W(-5, 5), ...RF(19, -8, 8.6, -17, -8), ...LF(3, 7, 37), lk: 33, rk: -4 }, true),
  k(54.4, { ...B(-7, 1, -19.6, -6, -12, -6, 5, 1), ...L(-7, 8.6, -8, 10), ...lW(3, 3), ...fR(-7, -8.6, -8, 10), ...W(-3, 3), ...RF(19, -8, 10, -18, -8), ...LF(3, 7, 36), lk: 33, rk: -4 }),
  k(55, { ...B(-7, 1, -16, -2, 4, -4, 7, 0), ...L(-9.4, 8, -7.6, 10), ...lW(2, 2), ...fR(-9.4, -8, -7.6, 10), ...W(-2, 2), ...RF(32, -8, 7, -14, -6), ...LF(1, 7.6, 46, 18, 1.7), lk: 30, rk: -2 }, true),
  k(56, { ...B(32.4, 0, -18, 10, 31, -2, 11, 0), ...L(19.8, 6, -2, 10), ...lW(0, 0), ...fR(19.8, -6, -2, 10), ...W(0, 0), ...RF(47, -9, 0, 0, -4), ...LF(-2, 9, 60, 46, 4.4), faceUp: 8, rk: 0, lk: 26 }, true),
  k(57, { ...B(35, 0, -19.4, 11, 33, -2, 13, 0), ...L(19.8, 6.4, -2, 10), ...lW(1, -1), ...fR(19.8, -6.4, -2, 10), ...W(-1, -1), ...RF(47, -9, 0, 0, -4), ...LF(1, 9, 62, 50, 5), faceUp: 8, rk: 0, lk: 26 }, true),
  k(62, { ...B(35.4, 0, -19.6, 11, 32, -3, 12, 0), ...L(19, 8, -1, 10), ...lW(6, 3), ...fR(19, -8, -1, 10), ...W(-6, 3), ...RF(47, -9, 0, 0, -4), ...LF(5, 9, 60, 44, 4.2), faceUp: 8, rk: 0, lk: 27 }, true),
  // (up; both elbows fold, the blades go up over his shoulders, down and round once at his sides)
  k(68, { ...B(20, -0.2, -10.6, 9, 9, -6, -1, 0), ...L(6, 13.4, 2, 20), ...lW(20, 96), ...fR(6, -13.4, 2, 20), ...W(-18, 96), ...RF(33, -8.8, 3, -12, -6), ...LF(4, 8.8, 52, 16, 1.5), faceUp: 10, rk: -6, lk: 30 }, true),
  k(74, { ...B(7, -0.8, -5.4, 12, -3, -12, -8, -2), ...L(-1, 16, -2, 10), ...lW(30, 206), ...fR(-1, -16, -2, 10), ...W(-18, 206), ...RF(14, -8.8, 2, -8, -13), ...LF(-3, 9, 42, 4, 0.3), faceUp: 11, rk: -12, lk: 31 }, true),
  k(79.5, { ...B(1.4, -1.6, -4.2, 14, -4, -20, -9, -6), ...L(3, 14.6, -15, -12), ...lW(64, 296), ...fR(5, -14, -15, -8), ...W(-16, 296), ...RF(6, -9, 0.4, -2, -15), ...LF(-4.4, 9.4, 39), faceUp: 9, rk: -15, lk: 32 }, true),
  k(85, { wEl: 340, lEl: 344 }),
];
export const CHAIN_T: Move = freed(mv(85, T_KEYS, { order: T_HITS, arms: 'two' }), at, betweenBlows(T_HITS));

/** THE FOUR LISTS OF EACH, as the game plays them: the wind-up's last eight pictures, the blow, and on into the next one's wind-up. */
const cut = (m: Move, hits: readonly number[], name: string): Record<string, Move> => Object.fromEntries(hits.map((h, i) => [`${name}${i + 1}`, piece(m, h - 8, i + 1 < hits.length ? hits[i + 1] - 8 : m.n, h)]));
/** Where he rests after the blow before (twelve pictures on, six with two swords; 0: none before it): there its wind-up begins. */
export const BEFORE: Record<string, readonly [chain: Move, from: number, hit: number, to: number]> = Object.fromEntries([[CHAIN_S, S_HITS, 'tap', 12], [CHAIN_T, T_HITS, 'two_tap', 6]].flatMap(([m, hs, n, rest]) => (hs as readonly number[]).map((h, i, a) => [`${n as string}${i + 1}`, [m as Move, i ? a[i - 1] + (rest as number) : 0, h, i + 1 < a.length ? a[i + 1] - 8 : (m as Move).n]])));
export const TAPS: Record<string, Move> = { chain: CHAIN_S, two_chain: CHAIN_T, ...cut(CHAIN_S, S_HITS, 'tap'), ...cut(CHAIN_T, T_HITS, 'two_tap') };
