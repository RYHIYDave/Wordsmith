// BORROWED ARMS: HE FIGHTS ON WITH WHAT THE CROWD THREW HIM (the talent behind Showman; the owner: “a perk where you get to keep the weapons for an amount of time and can use them like your normal weapon”). For each of the
// three a stand, a run and four blows, drawn from the first blow to the last without a stop, as his own taps are (gladiator_chain.ts): folded far back, drawn tight, one snap, a big way out, and out of that the next.
//   TRIDENT          (here) both hands on the shaft, level at his right hip, its head toward the foe. Stab from the hip; stab from over the shoulder, down at them; a sweep of the whole shaft from his left to his right;
//                    and from below: in, and up off their feet, held there, tipped off.
//   CHAIN, NET       gladiator_borrowed_flail.ts
// The blows land at 8, 38, 68, 98, as with his sword. His sword hangs in the loop at his hip (with two, the second at the other one). Nothing of his own blows, bones or painting is changed here.
import { GF_BODY as B, GF_REST } from './gladiator_bones';
import { GF_RUN } from './gladiator_gait';
import { hipSword } from './gladiator_hip';
import { betweenBlows, freed } from './gladiator_face';
import { at, k, mv } from './gladiator_keys';
import type { GBones, Key, Move, P } from './gladiator_keys';
import type { GfArms, GfPosed } from './gladiator_bones';
import type { Thing } from './gladiator_arena';
import { ARMS, NUDGE } from './gladiator_borrowed_arms';
import { add, cross, dot, heading, len, mul, norm, solve, sub } from '../skeleton';
import type { Posed, Skeleton, V3 } from '../skeleton';

export const D = Math.PI / 180, TAU = Math.PI * 2;
/** The pictures the blows land in. */
export const HITS = [8, 38, 68, 98] as const;
/** A pose with a shaft in both hands: where on it (from the middle of its grip, toward the head) the right hand has it, and how much further on the left one; 1: the left hand is on it. */
export interface TBones extends GBones { hold: number; gap: number; both: number }
export type Ks = Partial<TBones>;
export const Bd = (px: number, py: number, pz: number, yaw: number, pitch: number, twist: number, bend: number, side: number): Ks => ({ px, py, pz, yaw, pitch, roll: 0, twist, bend, side, faceTurn: 0, faceUp: 4 });
export const L = (lhx: number, lhy: number, lhz: number, le: number): Ks => ({ lhx, lhy, lhz, le }), cL = (lhx: number, lhy: number, lhz: number, le: number): Ks => ({ lhIn: 0, lhx, lhy, lhz, le });
export const fR = (rhx: number, rhy: number, rhz: number, re: number): Ks => ({ rhx, rhy, rhz, re }), cR = (rhx: number, rhy: number, rhz: number, re: number): Ks => ({ rhIn: 0, rhx, rhy, rhz, re });
export const W = (wAz: number, wEl: number): Ks => ({ wAz, wEl }), SH = (sAz: number, sEl: number): Ks => ({ sAz, sEl });
export const RF = (rfx: number, rfy: number, rfz = 0, rfp = 0, rft = 0): Ks => ({ rfx, rfy, rfz, rfp, rft }), LF = (lfx: number, lfy: number, lft = 0, lfp = 0, lfz = 0): Ks => ({ lfx, lfy, lft, lfp, lfz });
export const key = (f: number, p: Ks, through = true): Key => k(f, p as P, through);
export const sq = (v: V3, w: V3, or: V3): V3 => norm(sub(v, mul(w, dot(v, w))), or);

/** Degrees of `v`, as `heading` has them. */
const azOf = (v: V3): number => Math.atan2(v[1], v[0]) / D, elOf = (v: V3): number => Math.asin(Math.max(-1, Math.min(1, v[2]))) / D;
const ARM = B.upperArm + B.foreArm;
/** THE LEFT HAND TO THE SHAFT: wherever the right one and the shaft are, the left closes round it `gap` further on, or as near to that as its arm is long; the shield lies along the shaft, outside the arm. */
export function onShaft(q0: TBones, list = '', f = 0): TBones {
  // (his elbows, as they were found: tools/first/gladiator_borrowed_arms.ts; a hand that lets go has its elbow as the keys say)
  const A = ARMS[list], n = A?.re.length ?? 1, i = Math.max(0, Math.min(Math.floor(f), n - 1)), j = list.endsWith('stand') ? (i + 1) % n : Math.min(n - 1, i + 1), u = f - i, of = (v: number[]): number => { const b = v[j] + 360 * Math.round((v[i] - v[j]) / 360); return v[i] + (b - v[i]) * u; }, q = A ? { ...q0, re: of(A.re), le: q0.le + (((of(A.le) - q0.le + 540) % 360 + 360) % 360 - 180) * q0.both } : q0;
  if (q0.both <= 0.001) return q;
  const s = solve(B, q as Posed), way = s.point, a = s.shoulderL, d0 = sub(s.handR, a), along = dot(d0, way), near = len(sub(d0, mul(way, along))), most = ARM * 0.985, room = near < most ? Math.sqrt(most * most - near * near) : 0;
  const g = Math.max(-along - room, Math.min(-along + room, q.gap)), t = add(s.handR, mul(way, g)), d = sub(t, a), w = q.both, c: V3 = [0, 1, 2].map((i) => dot(d, s.chest[i])) as unknown as V3, have: V3 = q.lhIn ? [0, 1, 2].map((i) => dot(sub(s.handL, a), s.chest[i])) as unknown as V3 : [q.lhx, q.lhy, q.lhz];
  const out = { ...q, lhIn: 0 as const, lhx: have[0] + (c[0] - have[0]) * w, lhy: have[1] + (c[1] - have[1]) * w, lhz: have[2] + (c[2] - have[2]) * w, gap: g }, z = solve(B, out as unknown as Posed), fd = norm(sub(z.handL, z.elbowL));
  // (the shield's face: square to arm and shaft, outward)
  const hint = norm(add(add(mul(z.chest[1], 1), mul(way, 0.25)), [0, 0, 0.15])), n0 = cross(fd, way), m = norm(mul(n0, A ? A.face[Math.round(f) % n] : dot(n0, hint) >= 0 ? 1 : -1), hint);
  const own = heading(q.sAz, q.sEl), look = norm(add(mul(m, w), mul(own, 1 - w)));
  out.sAz = azOf(look); out.sEl = elOf(look);
  return out as TBones;
}
/** His second sword at the other hip: as the first, seen in a mirror. */
function otherHip(s: Skeleton, drag: V3): GfPosed['swords'][number] {
  const y = (v: V3): V3 => [v[0], -v[1], v[2]], r = (m: readonly V3[]): never => [y(m[0]), mul(y(m[1]), -1), y(m[2])] as never, t = { ...s, pelvis: y(s.pelvis), hips: r(s.hips), hipL: y(s.hipR), hipR: y(s.hipL), kneeL: y(s.kneeR), kneeR: y(s.kneeL), ankleL: y(s.ankleR), ankleR: y(s.ankleL) } as Skeleton, w = hipSword(t, y(drag));
  return { ...w, hand: 'L', fist: y(w.fist), way: y(w.way), edge: y(w.edge), guard: y(w.guard), tip: y(w.tip) };
}
/** His own swords at his hips, a little behind him as he goes. (`hip2`: the second of two: painted by whoever paints the first, tools/first/gladiator_borrowed_him.ts) */
export type Borrowing = GfPosed & { hip2?: GfPosed['swords'][number] };
export function hung(p: GfPosed, before: GfPosed, two: boolean): Partial<Borrowing> {
  const drag = mul(sub(p.s.pelvis, before.s.pelvis), 0.5);
  return { swords: [], hip: hipSword(p.s, drag), ...(two ? { hip2: otherHip(p.s, drag) } : {}) };
}
/** A loop or a chain of his with one of the three, in both his ways. */
export const ways = (name: string, make: (arms: GfArms) => Move): Record<string, Move> => ({ [name]: make('shield'), [`two_${name}`]: make('two') });

// --- THE TRIDENT -----------------------------------------------------------------------------------------------------------------------------------------------
export const tine = 53;
const trident: NonNullable<Move['also']> = (p, f, m) => {
  const q = p.q as TBones, way = p.s.point, shaft: Thing = { what: 'trident', at: add(p.s.handR, mul(way, -q.hold)), way, flat: sq(q.wRoll ? add(mul([0, 1, 0], Math.cos(q.wRoll * D)), mul([0, 0, 1], Math.sin(q.wRoll * D))) : [0, 1, 0], way, [0, 0, 1]) }, was = at(m, m.loop ? f - 2 : Math.max(0, f - 2));
  return { ...p, arena: [shaft], ...hung(p, { ...p, s: solve(B, was as Posed) } as GfPosed, m.arms === 'two'), grips: { R: way, ...(q.both > 0.6 ? { L: way } : {}) } };
};
const T_STAND: TBones = { ...GF_REST, pin: 0, hold: -25, gap: 31, both: 1, px: -1, py: -0.6, pz: -5.8, yaw: -12, pitch: 0, roll: 0, twist: -10, bend: 0, side: -8, faceTurn: 0, faceUp: 15, faceTilt: 0, lfx: 10, lfy: 8, lft: 14, lk: 16, rfx: -10, rfy: -8, rft: -44, rk: -36,
  rhIn: 1, rhx: -7.4, rhy: 1.8, rhz: -10.7, re: 20, wAz: 0, wEl: 2, wRoll: 0, le: 24, lhIn: 0, lhx: 12, lhy: -8, lhz: -14 };
const standT = (i: number): TBones => { const a = (i / 96) * TAU, b = 0.5 - 0.5 * Math.cos(a * 2), w = Math.sin(a), R = T_STAND; return { ...R, px: R.px + 0.9 * w, pz: R.pz + 0.6 * b, side: R.side - 1.2 * w, bend: R.bend - 2 * b, twist: R.twist + 1.5 * w, faceUp: R.faceUp + 1.2 * b, faceTilt: 3 * w, rhz: R.rhz + 0.7 * b, rhx: R.rhx + 0.5 * w, wEl: R.wEl + 1.6 * Math.sin(a + 0.7) }; };
/** He runs with it in the right hand alone, by its middle, level, low at his side. */
const runT = (i: number): TBones => { const u = i / GF_RUN.n, c = Math.cos(u * TAU), q = GF_RUN.at(i); return { ...q, pin: 0, hold: 3, gap: 0, both: 0, yaw: -10 * c, twist: 20 * c, rhIn: 1, rhx: -1 + 4.5 * c, rhy: -4.4, rhz: -17.5 + 0.8 * Math.cos(2 * u * TAU), re: 14, wAz: 0, wEl: 3 + 2 * c, wRoll: 0 } as TBones; };
const K_T: Key[] = [
  key(0, {}, false),
  // ONE, THE STAB FROM THE HIP. Folded: the chest full to his right, the rear hand far behind his hip, all of him on the back leg
  key(4, { ...Bd(-8, -0.6, -7, -36, -4, -34, 1, 5), ...fR(-7.4, -8, -9, 30), ...W(0, 3), hold: -25, gap: 42, ...LF(4, 7, 20, -8, 1.6), ...RF(-9, -6, 0, 0, -50), lk: 12, rk: -40 }),
  key(6, { ...Bd(-12, -0.6, -9, -46, -6, -42, 2, 6), ...fR(-9.6, -4.6, -8.4, 34), ...W(0, 2), hold: -25, gap: 44, ...LF(5, 6.4, 14, -14, 3), ...RF(-9, -6, 0, 0, -54), lk: 8, rk: -44 }),
  key(7, { ...Bd(-13, -0.6, -9.6, -48, -7, -44, 2, 6), ...fR(-10.2, -4.6, -9.2, 34), ...W(0, 1), hold: -25, gap: 40, ...LF(6, 6.4, 12, -15, 3.6), ...RF(-9, -6, 0, 0, -54), lk: 6, rk: -44 }),
  key(8, { ...Bd(18, 0, -10, 4, 13, -20, 6, -3), ...fR(18, 0, -5, 10), ...W(0, 4), hold: -25, gap: 12, ...LF(27, 6, 6), ...RF(-9, -7, 3.2, 38, -34), lk: 8, rk: -14 }),
  key(9, { ...Bd(21, 0, -11, 8, 15, -19, 7, -3), ...fR(18.6, 0.4, -4.6, 10), ...W(0, 4), hold: -25, gap: 10, ...LF(27, 6, 6), ...RF(-8, -7, 3.6, 42, -34), lk: 8, rk: -12 }),
  key(12, { ...Bd(22, 0, -12, 4, 14, -24, 8, -2), ...fR(13, -2, -6, 16), ...W(0, 3), hold: -25, gap: 17, ...LF(27, 6, 6), ...RF(-5, -7, 3, 34, -34), lk: 8, rk: -12 }),
  // (torn out; he lets them look at him over it)
  key(16, { ...Bd(19, 0, -12, -12, 9, -32, 6, 2), ...fR(-2, -6, -11, 26), ...W(0, 2), hold: -25, gap: 30, ...LF(27, 6, 8), ...RF(-3, -7, 2, 22, -38), faceUp: 7, lk: 8, rk: -18 }),
  key(21, { ...Bd(15, 0, -9.6, -24, 3, -36, 0, 5), ...fR(-7, -6, -6, 28), ...W(0, 3), hold: -25, gap: 31, ...LF(27, 6.4, 10), ...RF(-2, -7, 1, 10, -42), faceUp: 9, lk: 8, rk: -24 }),
  // TWO, THE STAB FROM OVER THE SHOULDER. Folded: both hands high, the rear one behind his crest, the tines already down at them
  key(30, { ...Bd(-2, -0.4, -7.6, -42, -8, -38, -6, 9), ...fR(-6.6, -6.4, 8, 50), ...W(0, -7), hold: -25, gap: 34, ...LF(11, 6, 12, -16, 4.4), ...RF(-9, -7, 0, 0, -50), lk: 6, rk: -36 }),
  key(36, { ...Bd(-6.6, -0.4, -8.4, -48, -11, -42, -8, 11), ...fR(-11, -6.6, 11, 52), ...W(0, -11), hold: -25, gap: 37, ...LF(11, 6, 10, -18, 6), ...RF(-9, -7, 0, 0, -54), lk: 4, rk: -38 }, false),
  key(37, { ...Bd(-1, -0.2, -7.4, -34, 2, -44, -4, 7), ...fR(-8.6, -6, 12, 50), ...W(0, -13), hold: -25, gap: 33, ...LF(21, 6, 8, -12, 4), ...RF(-9, -7, 1.4, 16, -46), lk: 4, rk: -28 }),
  key(38, { ...Bd(28, 0, -14, 10, 27, -14, 13, -4), ...fR(17.6, 2.4, -2.4, 30), ...W(0, -17), hold: -25, gap: 11, ...LF(38, 6, 4), ...RF(-7, -7, 4, 46, -30), lk: 6, rk: -8 }),
  key(39, { ...Bd(31, 0, -15.4, 14, 29, -12, 15, -4), ...fR(17.6, 3, -4, 28), ...W(0, -18), hold: -25, gap: 9, ...LF(38, 6, 4), ...RF(-5, -7, 4.4, 50, -28), lk: 6, rk: -6 }),
  key(43, { ...Bd(31.6, 0, -16, 16, 25, -2, 14, -3), ...fR(12, 2, -7, 24), ...W(4, -14), hold: -25, gap: 14, ...LF(38, 6, 6), ...RF(0, -7, 4, 42, -26), lk: 8, rk: -6 }),
  // (out of them, and round to his left: both fists to his left ribs, the head of it low behind him)
  key(46.5, { ...Bd(29.6, 0.3, -15, 25, 19, 8, 12, -3), ...cR(16, 2, -6, 20), ...W(34, -6), hold: -25, gap: 15, ...LF(38, 6, 12), ...RF(4, -7, 3.2, 32, -18), lk: 14, rk: -2 }),
  key(50, { ...Bd(24, 0.6, -14, 34, 14, 20, 9, -4), ...cR(10, 6, -6, 20), ...W(66, 4), hold: -25, gap: 15, ...LF(35, 7, 22), ...RF(6, -7, 2.4, 22, -12), lk: 20, rk: 2 }),
  key(55, { ...Bd(12, 1, -12.4, 41, 5, 31, 5, -6), ...cR(12, 7.4, -5, 20), ...W(97, 9), hold: -25, gap: 16, ...LF(20, 8, 36, -10, 2), ...RF(10, -7, 1, 6, -4), lk: 28, rk: 2 }),
  // THREE, THE SWEEP. Folded: the chest full to his left, both fists at his left shoulder, the whole shaft out behind him
  key(60, { ...Bd(0, 1.4, -11, 46, -2, 38, 2, -8), ...cR(9, 7.6, -1, 20), ...W(130, 14), hold: -26, gap: 15, ...LF(5, 8, 46), ...RF(12, -7, 4, -14, 0), lk: 34, rk: 2 }),
  key(66, { ...Bd(-1.4, 1.6, -12.4, 50, -4, 42, 3, -9), ...cR(8.4, 8.4, 0, 20), ...W(142, 16), hold: -26, gap: 15, ...LF(3, 8, 48), ...RF(12, -7, 6, -17, 0), lk: 36, rk: 2 }, false),
  key(67, { ...Bd(2, 1.4, -11.6, 30, 3, 50, 5, -6), ...cR(11, 7, 1, 20), ...W(122, 9), hold: -26, gap: 14, ...LF(3, 8, 48, 12, 1), ...RF(22, -7, 4, -12, -2), lk: 32, rk: 0 }),
  key(68, { ...Bd(26, 0, -13, -18, 15, -14, 8, 2), ...fR(17, 4, -6, 20), ...W(5, 0), hold: -27, gap: 12, ...cL(7, 10, -1, 0), ...SH(8, 8), ...LF(4, 6, 50, 40, 3.6), ...RF(38, -8, 0, 0, -6), lk: 24, rk: -6 }),
  key(69, { ...Bd(30, -1, -15, -40, 17, -38, 11, 4), ...fR(7, -8, -9, 20), ...W(-102, -4), hold: -27, gap: 12, both: 0.5, ...cL(7, 10, -1, 0), ...SH(8, 8), ...LF(6, 5, 52, 44, 4), ...RF(38, -8, 0, 0, -4), lk: 20, rk: -6 }),
  // (the head of it is past his back: the left hand lets go, and draws the shield to his side till he has it before him again)
  key(72, { ...Bd(31, -1.6, -16.6, -47, 16, -42, 12, 5), ...fR(4, -8, -9.6, 20), ...W(-136, -4), hold: -27, gap: 11, both: 0, ...cL(7, 10, -1, 0), ...SH(8, 8), ...LF(10, 5, 53, 36, 3.2), ...RF(38, -8, 0, 0, -4), lk: 20, rk: -4 }),
  key(77, { ...Bd(28, -1.8, -17, -50, 13, -43, 11, 6), ...fR(3, -8, -8.6, 24), ...W(-140, -6), hold: -27, gap: 10, both: 0, ...cL(7, 10, -1, 0), ...SH(8, 8), ...LF(13, 6, 50, 26, 2.3), ...RF(37, -8, 0, 0, -6), faceUp: 8, lk: 22, rk: -6 }),
  key(83, { ...Bd(18, -1.4, -16.6, -50, 9, -42, 8, 8), ...cR(8, 7, -10, 24), ...W(-78, -15), hold: -25, gap: 10, both: 0, ...cL(7, 10, -1, 0), ...SH(8, 8), ...LF(19, 6, 30, -4, 2), ...RF(19, -8, 3, -4, -28), faceUp: 7, lk: 16, rk: -22 }),
  // FOUR, FROM BELOW. Folded: down on the back leg, the rear hand up behind his shoulder, the tines at the floor before his foot
  key(90, { ...Bd(4, -0.8, -17, -47, 2, -41, 6, 10), ...fR(-10, -5.4, -1, 40), ...W(-3, -20), hold: -25, gap: 33, both: 0, ...cL(9, 9, -2, 0), ...SH(20, 8), ...LF(24, 6, 12), ...RF(-2, -7, 0, 0, -52), lk: 10, rk: -40 }),
  key(96, { ...Bd(0, -0.8, -19.6, -51, 1, -44, 8, 12), ...fR(-11.4, -5, 1, 42), ...W(0, -23), hold: -25, gap: 36, ...cL(9, 9, -2, 0), ...SH(20, 8), ...LF(24, 6, 10), ...RF(-2, -7, 0, 0, -54), lk: 8, rk: -42 }, false),
  key(97, { ...Bd(7, -0.6, -20, -36, 6, -42, 9, 8), ...fR(-5, -5.6, -7, 30), ...W(0, -16), hold: -25, gap: 31, ...LF(24, 6, 10), ...RF(-2, -7, 2, 22, -46), lk: 8, rk: -28 }),
  key(98, { ...Bd(35, 0, -16, -2, 16, -24, 5, 0), ...fR(13, -3, -13, 10), ...W(0, 7), hold: -25, gap: 17, ...LF(43, 6, 6), ...RF(2, -7, 4.6, 50, -30), lk: 6, rk: -8 }),
  // (and up: the rear hand stays low, the left one is the other end of the seesaw, his whole back goes with it)
  key(99, { ...Bd(37, 0, -11, -4, 6, -16, -2, 0), ...fR(8.6, -4, -15, 6), ...W(0, 28), hold: -25, gap: 24, ...LF(43, 6, 8), ...RF(7, -7, 4.6, 48, -32), lk: 8, rk: -10 }),
  key(102, { ...Bd(35, 0, -4.6, -10, -6, -8, -12, -4), ...fR(2.4, -4.6, -10, 4), ...W(0, 62), hold: -25, gap: 28, ...LF(43, 6, 12), ...RF(18, -7, 3, 24, -36), faceUp: 16, lk: 10, rk: -18 }),
  key(106, { ...Bd(32.6, 0, -2.6, -12, -10, -7, -16, -4), ...fR(2.2, -5, -4, 4), ...W(0, 77), hold: -25, gap: 29, ...LF(43, 6, 14), ...RF(21, -7.4, 0, 0, -40), faceUp: 22, lk: 12, rk: -24 }),
  key(112, { ...Bd(31.6, 0, -3.4, -13, -10, -7, -15, -4), ...fR(2, -5, -4.6, 4), ...W(0, 75), hold: -25, gap: 29, ...LF(42, 6.4, 14), ...RF(21, -7.6, 0, 0, -41), faceUp: 22, lk: 12, rk: -26 }),
  // (tipped off; he looks to the rows, and has it level again)
  key(117, { ...Bd(32, -0.2, -7, -17, 0, -13, -5, -5), ...fR(-4.6, -3, -14, 14), ...W(0, 14), hold: -25, gap: 29, ...LF(42, 7, 14), ...RF(22, -7.6, 1.6, -6, -42), faceUp: 12, lk: 13, rk: -30 }),
  key(130, {}, false),
];
/** Each key's small corrections, found with the elbows, so that nothing goes through anything. */
export const nudged = (name: string, keys: readonly Key[]): Key[] => keys.map((e, i) => { const d = NUDGE[name]?.[i]; return d ? { ...e, p: Object.fromEntries(Object.entries(e.p).map(([n, v]) => [n, (v as number) + (d[n] ?? 0)])) as P } : e; });
export const tridentChain = (keys: readonly Key[], arms: GfArms = 'shield'): Move => { const m = mv(130, [...keys], { rest: T_STAND as GBones, order: HITS }), b = freed(m, at, betweenBlows(HITS, 3)); return { ...m, arms, bones: (f) => onShaft(at(b, f) as TBones, 'trident_chain', f), also: trident }; };
export const T_KEYS = K_T;
export const TRIDENT_MOVES: Record<string, Move> = {
  ...ways('trident_stand', (arms) => ({ keys: [], rest: T_STAND as GBones, n: 96, loop: true, arms, bones: (f) => onShaft(standT(f), 'trident_stand', ((f % 96) + 96) % 96), also: trident })),
  ...ways('trident_run', (arms) => ({ keys: [], rest: T_STAND as GBones, n: GF_RUN.n, loop: true, arms, stride: 1, bones: (f) => runT(f), also: trident })),
  ...ways('trident_chain', (arms) => tridentChain(nudged('trident_chain', K_T), arms)),
};
