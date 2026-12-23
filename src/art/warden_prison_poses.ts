// THE WARDEN WEARS THE PRISON (art/warden_prison.ts): how he stands and walks, and the great moments of each of his moves.
import { MAUL, wardenJoints } from './warden2_sculpt';
import type { V3 } from './skeleton';
import { add, cross, len, mul, norm, sub } from './skeleton';
import { elbows } from './warden_anew_grips';
import { STONE_HALF } from './warden_prison';
import type { Fx, WpPose } from './warden_prison';
import { D, E, STAND, clamp01, hash, mix, smooth, ways, walkRaw } from './warden2_moves';
import type { Mv } from './warden2_moves';

export type Pv = Mv & Omit<WpPose, keyof Mv | 'haft' | 'strike'>;
/** How low the stone reaches with his hammer so. */
export const lowStone = (q: Pick<Mv, 'th' | 'az' | 'grip' | 'gripR'>): number => {
  const { haft, strike } = ways(q as Mv), [S, A, H] = STONE_HALF, across = Math.abs(haft[0] * strike[1] - haft[1] * strike[0]);
  return q.grip[2] + haft[2] * (MAUL - q.gripR) - S * Math.abs(strike[2]) - A * across - H * Math.abs(haft[2]);
};
const wear = { doorAz: 24, doorHang: E(0, 0.06, -1), barsGone: 0, doorHeld: 1, chunkR: E(-52, 4, 10.4), chunkL: E(-44, 40, 10.4), chunkTurn: 0, blow: E(-0.34, 0.24, 0), look: 0, keyTurn: 0 };
const BODY: Pv = {
  ...STAND, ...wear, openR: 0, openL: 0,
  hip: E(2, 1, -1), lean: 12, hipLean: 4, twist: -13, hipTwist: -5, roll: -9, hipRoll: -3, headUp: -3, headTurn: 2,
  shL: E(1, 6, 1), shR: E(-4, -6, -5), footL: E(9, 24, 7), footR: E(-9, -22, 7), outL: 34, outR: -34, elbowR: E(-0.5, -0.8, -0.3), elbowL: E(-0.5, 1, -0.4),
  two: 0, heat: 0.2, keySwing: E(0, 0, 0),
};
/** His elbows where his forearms are turned no further than a man's (warden_anew_grips.ts). */
function wrists(p: WpPose): WpPose {
  const ps = [p];
  elbows(ps, -1, () => p.thumbR ?? null);
  if (p.two > 0.5) elbows(ps, 1, () => p.thumbL ?? null);
  return ps[0];
}
/** THE CARRYING HOLD: the arm hung straight, `dir` from the shoulder; the stone on the floor behind; the thumb forward. */
export function carried(q: Pv, dir: V3, az = 6, reach = 52.4, up = 0): WpPose {
  const { th: _t, az: _a, ...rest } = q, J0 = wardenJoints({ ...rest, ...ways(q) }), top = J0.arm[-1].top;
  const grip = add(top, mul(norm(dir), reach)), g = 4;
  let th = 180, best = 1e9;
  for (let t = 175; t < 262; t += 0.25) { const d = Math.abs(lowStone({ th: t, az, grip, gripR: g }) - up); if (d < best) { best = d; th = t; } }
  const w = ways({ ...q, th, az });
  return wrists({ ...rest, grip, gripR: g, ...w, thumbR: mul(w.haft, -1) });
}
/** THE STRIKING HOLD: both hands, both thumbs toward the stone; the door left to swing. */
export function struck(q: Pv, gl = 20): WpPose {
  const { th: _t, az: _a, ...rest } = q, w = ways(q), low = lowStone(q);
  let p: WpPose = { ...rest, two: 1, doorHeld: 0, gripL: gl, grip: low < 0 ? E(q.grip[0], q.grip[1], q.grip[2] - low) : q.grip, ...w, thumbR: w.haft, thumbL: w.haft };
  // (a hand's breadth short, the shoulder gives)
  for (let i = 0; i < 5; i++) for (const s of [1, -1] as const) { const A = wardenJoints(p).arm[s], m = sub(A.want, A.fist), k = s > 0 ? 'shL' : 'shR'; if (len(m) > 0.3 && len(m) < 14) p = { ...p, [k]: add(p[k], mul(m, 0.8)) }; }
  return wrists(p);
}
export const PRISON_STAND: WpPose = carried(BODY, E(-0.22, -0.2, -1));
const walk = (f: number): WpPose => {
  const w = walkRaw(f), s = (v: V3, y: number): V3 => E(v[0] * 1.05, y, v[2]);
  return carried({ ...BODY, hip: E(4, w.hip[1], w.hip[2] + 3), lean: 19, hipLean: 7, twist: -15 - 5 * Math.cos((f / 12) * 6.283), roll: -9 + w.roll * 0.4, footL: s(w.footL, 21), footR: s(w.footR, -20), toeL: w.toeL, toeR: w.toeR, doorHang: E(-0.1, 0.06 + 0.05 * Math.sin((f / 12) * 6.283), -1), chunkR: E(-62, 0, 11), chunkL: E(-56, 34, 11), blow: E(-0.56, 0.26, -0.12), wave: f * 0.5 }, E(-0.42, -0.2, -1), 4);
};

const foot = (ball: number, l: number, toe: number, up: number, out: number): V3 => { const t = toe * D, back = -7 * Math.cos(t) + 7 * Math.sin(t); return E(ball + back * Math.cos(out * D), l + back * Math.sin(out * D), 7 * Math.sin(t) + 7 * Math.cos(t) + up); };
/** The stone's near and far edge with the hammer so (what it sweeps). */
const edgeOf = (p: Pick<WpPose, 'grip' | 'haft' | 'gripR' | 'strike'>): readonly [V3, V3, V3] => [add(p.grip, mul(p.haft, MAUL - 22 - p.gripR)), add(p.grip, mul(p.haft, MAUL + 21 - p.gripR)), cross(p.haft, p.strike)];
/** What the stone sweeps from pose `a` to `b`, `k0` to `k1` of the way. */
const swept = (a: Pv, b: Pv, k0: number, k1: number, n = 22): NonNullable<Fx['sheet']> => Array.from({ length: n + 1 }, (_, i) => edgeOf(struck(mix(a, b, k0 + ((k1 - k0) * i) / n) as Pv)));
const burst = (c: V3, n: number, R: number, up: number, big: number, seed: number): NonNullable<Fx['stones']> => Array.from({ length: n }, (_, i) => { const a = hash(i, 1, seed) * 6.283, r = R * (0.45 + 0.65 * hash(i, 2, seed)); return [E(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 3 + up * hash(i, 3, seed) ** 1.3), big * (0.5 + 0.9 * hash(i, 4, seed) ** 2)] as const; });
const sparks = (c: V3, dir: V3, n: number, long: number, wide: number, seed: number): NonNullable<Fx['sparks']> => Array.from({ length: n }, (_, i) => { const d = norm(add(norm(dir), E((hash(i, 5, seed) - 0.5) * wide, (hash(i, 6, seed) - 0.5) * wide, hash(i, 7, seed) * wide * 0.6))), s = 4 + 26 * hash(i, 8, seed); return [add(c, mul(d, s)), mul(d, long * (0.5 + hash(i, 9, seed)))] as const; });

const B: Pv = { ...BODY, grip: E(20, -20, 60), th: 270, az: 0, gripR: 5, heat: 1, headUp: 0, jaw: 0 };
/** THE SWING. Heaved out of the drag; hung over his horns, all of him behind it; coming; down, all of him after it. */
const HEAVE: Pv = { ...B, hip: E(-8, -4, -14), lean: 22, hipLean: 9, twist: -56, hipTwist: -27, roll: -8, headTurn: 12, grip: E(-14, -34, 58), th: 200, az: 14, footL: E(16, 24, 7), footR: E(-20, -20, 7), shL: E(12, -6, -4), heat: 0.7, doorAz: 58, doorHang: E(0.34, 0.3, -1), chunkR: E(-58, -8, 10.4), chunkL: E(-40, 44, 10.4) };
const HUNG: Pv = { ...B, hip: E(-15, -3, -9), lean: -30, hipLean: -16, twist: -22, hipTwist: -18, roll: -5, headUp: -8, headTurn: 6, grip: E(-34, -8, 121), th: 214, az: 8, footL: E(20, 24, 27), toeL: 16, outL: 20, footR: E(-30, -23, 7), outR: -42, shL: E(4, -2, 9), shR: E(-2, 0, 8), elbowL: E(0.2, 1, 0.5), elbowR: E(0.3, -1, 0.5), breath: 2.4, doorAz: 74, doorHang: E(-0.55, 0.62, -0.72), chunkR: E(-70, -10, 34), chunkL: E(-62, 48, 26), blow: E(0.12, 0.35, -0.2) };
const FALL: Pv = { ...B, hip: E(12, 0, -8), lean: 21.8, hipLean: 12, twist: -4.7, hipTwist: -4, headUp: -2, grip: E(37.8, 8.4, 104.7), th: 62, az: 5, footL: E(40, 21, 9), footR: foot(-30, -20, 40, 0, -20), toeR: 40, shL: E(6, -2, 6), shR: E(6, 2, 6), elbowL: E(-0.2, 0.9, -0.3), elbowR: E(-0.2, -0.9, -0.3), doorAz: 84, doorHang: E(-0.9, 0.55, 0.06), chunkR: E(-60, -20, 62), chunkL: E(-66, 44, 50), blow: E(-0.7, 0.4, -0.9) };
const DOWN: Pv = { ...B, hip: E(24, 1, -17), lean: 57.1, hipLean: 30, twist: 2.1, hipTwist: 4, roll: 0, headUp: -6, grip: E(61.4, -3.1, 39.2), th: -14, az: 3, footL: E(44, 20, 7), outL: 10, footR: foot(-32, -20, 50, 0, -16), toeR: 50, outR: -16, shL: E(6, -2, 1), shR: E(6, 2, 1), elbowL: E(-0.5, 0.35, -1), elbowR: E(-0.5, -0.6, -0.6), doorAz: 80, doorHang: E(-0.35, 0.8, -0.35), chunkR: E(-6, -52, 40), chunkL: E(-34, 66, 48), blow: E(-0.6, 0.3, -1.0) };
const HIT = E(66 + 59, -3, 0);
/** THE IRONS. His hand on his own door's bars; torn out with one wrench; wound back; hurled. */
const right = (p: WpPose): WpPose => ({ ...p, doorHeld: 0 });
const GRAB: WpPose = { ...carried({ ...BODY, lean: 24, hipLean: 9, twist: -20, headUp: 6, headTurn: 14, heat: 0.5, doorAz: 20, doorHang: E(0.1, 0.02, -1) }, E(-0.2, -0.22, -1), 6), doorHeld: 0, handL: E(43, 34, 70), handLWay: E(0, 0, 1), elbowL: E(0.4, 1, 0.1), look: 0.8 };
const WRENCH: WpPose = right({ ...carried({ ...BODY, hip: E(-6, -3, -4), lean: -16, hipLean: -8, twist: 34, hipTwist: 12, roll: -2, headUp: -4, headTurn: 0, jaw: 1, heat: 1, footL: E(18, 25, 7), footR: E(-16, -23, 7), doorAz: 6, doorHang: E(0.5, 0.18, -1), barsGone: 1, chunkL: E(-46, 44, 16) }, E(-0.1, -0.35, -1), 8), handL: E(6, 58, 104), irons: 1, ironsWay: E(0.35, -0.1, 1), elbowL: E(-0.7, 1, -0.1), fx: { sparks: sparks(E(34, 32, 78), E(-0.4, 0.3, 0.8), 14, 9, 1.4, 21), stones: burst(E(36, 32, 60), 7, 14, 26, 1.8, 22) } });
const WOUND: WpPose = right({ ...carried({ ...BODY, hip: E(-13, -7, -9), lean: -22, hipLean: -11, twist: 50, hipTwist: 26, roll: -11, headUp: -2, headTurn: -4, heat: 1, footL: E(20, 27, 27), toeL: 20, outL: 20, footR: E(-16, -21, 7), doorAz: 10, doorHang: E(0.62, 0.3, -0.9), barsGone: 1, chunkL: E(-54, 40, 22), blow: E(0.1, 0.4, -0.3) }, E(0.05, -0.3, -1), 6), handL: E(-40, 46, 112), irons: 1, ironsWay: E(0.5, 0.05, 1), elbowL: E(-0.5, 1, 0.3) });
const HURLED: WpPose = right({ ...carried({ ...BODY, hip: E(20, 3, -12), lean: 34, hipLean: 18, twist: -46, hipTwist: -26, roll: 0, headUp: 4, heat: 1, footL: E(46, 21, 7), footR: foot(-20, -21, 48, 0, -22), toeR: 48, doorAz: 96, doorHang: E(-0.8, 0.5, -0.5), barsGone: 1, chunkR: E(-66, -6, 30), chunkL: E(-58, 44, 34), blow: E(-0.7, 0.3, -0.7) }, E(-0.7, -0.4, -1), 4), handL: E(80, 20, 88), openL: 1, thumbL: E(0.1, -1, 0.3), elbowL: E(-0.4, 1, -0.2), fx: { irons: Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * 0.2, r = 88 - Math.abs(i - 3) * 3; return [E(36 + Math.cos(a) * r, 14 + Math.sin(a) * r, 62), E(Math.cos(a), Math.sin(a), -0.06)] as const; }) } });
/** THE LOCKDOWN. Up on his toes under it; off the floor; the beam driven in, the stone uppermost no more: he on one knee behind it; and rising by it as the gates stand. */
const UP: Pv = { ...B, hip: E(-5, 3, 5), lean: -20, hipLean: -10, twist: 2, hipTwist: 0, roll: 7, headUp: -4, grip: E(-22, -10, 134), th: 348, az: -106, footL: foot(14, 24, 24, 0, 24), toeL: 24, footR: foot(-1, -24, 24, 0, -26), toeR: 24, shL: E(0, -1, 8), shR: E(0, 0, 9), elbowL: E(-0.4, 1, 0.6), elbowR: E(0.4, -1, 0.05), breath: 2.6, doorAz: 60, doorHang: E(0.05, 0.4, -1), chunkR: E(-50, -20, 14), chunkL: E(-44, 44, 14), blow: E(-0.2, 0.3, 0) };
const LEAP: Pv = { ...UP, hip: E(6, 0, 40), lean: -14, headUp: -8, th: 352, grip: E(-8, -8, 171), footL: foot(6, 26, 40, 40, 20), footR: foot(-26, -20, 62, 34, -18), toeL: 40, toeR: 62, doorAz: 66, doorHang: E(-0.2, 0.75, -0.8), chunkR: E(-44, -16, 22), chunkL: E(-40, 38, 20), blow: E(-0.2, 0.2, 0.25) };
const DRIVEN: Pv = { ...B, hip: E(8, 1, -25), lean: 27, hipLean: 12, twist: -18, hipTwist: -4, headUp: 2, headTurn: -8, th: 270, az: -90, grip: E(54, -20, 78), shL: E(10, -1, -3), shR: E(8, -2, 0), footL: E(26, 26, 7), outL: 24, footR: foot(-32, -20, 66, 0, -14), toeR: 66, outR: -14, elbowL: E(-0.4, 1, -0.1), elbowR: E(-0.4, -1, 0.1), doorAz: 92, doorHang: E(-0.5, 0.75, -0.3), chunkR: E(-40, -34, 58), chunkL: E(-30, 62, 54), blow: E(-0.2, 0.2, -1.3) };
const HOLDS: Pv = { ...DRIVEN, hip: E(2, 0, -12), lean: 16, hipLean: 6, headUp: -8, footR: E(-22, -22, 7), toeR: 0, doorAz: 60, doorHang: E(0, 0.12, -1), chunkR: E(-46, -20, 10.4), chunkL: E(-36, 48, 10.4), blow: E(-0.3, 0.24, -0.2) };
const PIT = E(54, -20, 0);
/** THE CALLING. The great key of his ring in his own door's lock; turned; the door swings open; what comes out from behind it. */
const calls = (o: Partial<Pv>, dir = E(-0.2, -0.22, -1)): WpPose => ({ ...carried({ ...BODY, heat: 0.7, ...o } as Pv, dir, 6), doorHeld: 2 });
// (he has the door before him, its face to himself, as one who stands at a cell)
const SHUT: Partial<Pv> = { doorAz: -62, doorOut: E(21, 4, -2), doorHang: E(0.02, 0.02, -1), elbowL: E(-0.4, 0.1, -1) };
const KEYED = calls({ ...SHUT, lean: 24, hipLean: 9, twist: -14, headUp: 10, headTurn: 14, look: 1 });
const TURNED: WpPose = { ...calls({ ...SHUT, hip: E(0, 0, -7), lean: 30, hipLean: 12, twist: -20, hipTwist: -8, roll: 3, headUp: 12, headTurn: 14, heat: 1, keyTurn: 90, look: 1 }), fx: { sparks: sparks(E(46, 30, 50), E(-0.2, -0.7, 0.8), 12, 8, 1.8, 41) } };
const SWUNG: WpPose = { ...calls({ hip: E(-7, -4, -5), lean: -4, hipLean: -3, twist: 22, hipTwist: 9, roll: -4, headUp: 0, headTurn: 14, heat: 1, doorAz: 58, doorOut: E(22, 0, -4), doorHang: E(0.02, 0.03, -1), footL: E(6, 27, 7), footR: E(-18, -23, 7), chunkL: E(-50, 24, 10.4), blow: E(-0.5, 0.05, -0.4) }, E(-0.1, -0.3, -1)), doorHeld: 1 };
const OUT: WpPose = { ...SWUNG, ...calls({ hip: E(-10, -5, -7), lean: -14, hipLean: -7, twist: 32, hipTwist: 14, roll: -4, headUp: -4, headTurn: 12, heat: 1, doorAz: 66, doorOut: E(24, 0, -4), doorHang: E(0.02, 0.03, -1), footL: E(6, 27, 7), footR: E(-18, -23, 7), chunkL: E(-50, 24, 10.4), blow: E(-0.6, 0.1, -0.5), jaw: 1 }, E(-0.1, -0.3, -1)), doorHeld: 1 };
/** THE LONG DRAG (drawn only). He throws himself forward; the run, the stone screaming behind; it digs in and he turns on it; round, low, all the way. */
const run = (f: number, o: Partial<Pv> = {}): Pv => { const w = walkRaw(f), k = 2.3; return { ...BODY, hip: E(14, 0, -7 + 4 * Math.sin((f / 12) * 6.283)), lean: 38, hipLean: 17, twist: -30, hipTwist: -10, roll: -7, headUp: 10, headTurn: 12, footL: E(w.footL[0] * k + 6, 17, 7 + (w.footL[2] - 7) * 2.6), footR: E(w.footR[0] * k + 2, -16, 7 + (w.footR[2] - 7) * 2.6), toeL: w.toeL * 1.4, toeR: w.toeR * 1.4, heat: 0.8, doorAz: 62, doorHang: E(-0.75, 0.42, -0.8), chunkR: E(-84, 6, 24), chunkL: E(-88, 38, 13), blow: E(-1.05, 0.16, -0.75), ...o }; };
const drags = (q: Pv, seed: number): WpPose => { const p = carried(q, E(-1, -0.3, -0.72), 3), c = add(p.grip, mul(p.haft, MAUL - 4)), at = E(c[0] + 12, c[1], 1.5); return { ...p, fx: { furrow: Array.from({ length: 7 }, (_, i) => E(c[0] + 6 - i * 15, c[1] + (hash(i, 2, seed) - 0.5) * 4, 0.3)), sparks: sparks(at, E(-1, 0, 0.5), 26, 15, 1.1, seed), stones: burst(E(c[0] - 30, c[1], 0), 7, 26, 24, 2.6, seed + 1) } }; };
const PLANT: Pv = { ...B, hip: E(10, 0, -16), lean: 26.2, hipLean: 12, twist: -74.4, hipTwist: -42, roll: -10.1, headTurn: 12, headUp: 6, grip: E(0.5, -36.6, 50.8), th: -13, az: -132, footL: E(44, 14, 7), outL: -10, footR: E(-14, -22, 7), shL: E(12, -8, -6), heat: 1, doorAz: 40, doorHang: E(0.3, 0.5, -0.8), chunkR: E(-50, 24, 30), chunkL: E(-28, 58, 26), blow: E(-0.6, 0.4, -0.6) };
const ROUND: Pv = { ...PLANT, hip: E(10, 4, -13), lean: 6.3, hipLean: 4, twist: 42.5, hipTwist: 28, roll: 14.9, headTurn: 22, headUp: 2, grip: E(35.1, 16.1, 48.2), th: -11, az: 34, footL: E(30, 22, 7), outL: 60, footR: foot(4, -30, 30, 3, 20), toeR: 30, outR: 20, shL: E(2, 4, 0), shR: E(12, 6, -2), doorAz: 120, doorHang: E(-0.65, 0.75, -0.25), chunkR: E(-26, -62, 40), chunkL: E(-58, -34, 34), blow: E(-0.6, -0.7, -0.6) };

const throws = (p: WpPose, fx: Fx): WpPose => ({ ...p, fx });
/** Every moment by its name; the four of each move in their order (`PRISON_MOVES`). */
export const PRISON_POSES: Record<string, WpPose> = {
  stand: PRISON_STAND, walk: walk(2), walk2: walk(8),
  swing1: struck(HEAVE, 22), swing2: struck(HUNG), swing3: throws(struck(FALL, 20.2), { sheet: swept(HUNG, FALL, 0.25, 1) }), swing4: throws(struck(DOWN, 24.2), { sheet: swept(FALL, DOWN, 0, 0.9), cracks: [[HIT, 46]], stones: burst(HIT, 13, 40, 44, 4.2, 3), sparks: sparks(E(HIT[0], HIT[1], 6), E(0, 0, 1), 12, 10, 2.6, 4) }),
  irons1: GRAB, irons2: WRENCH, irons3: WOUND, irons4: HURLED,
  lock1: struck(UP), lock2: struck(LEAP), lock3: throws(struck(DRIVEN, 24), { cracks: [[PIT, 60]], stones: burst(PIT, 14, 44, 40, 4, 7), sparks: sparks(E(54, -20, 5), E(0, 0, 1), 14, 11, 2.8, 8) }), lock4: throws(struck(HOLDS, 24), { cracks: [[PIT, 60]] }),
  call1: KEYED, call2: TURNED, call3: SWUNG, call4: OUT,
  drag1: drags(run(2, { hip: E(8, 0, -12), lean: 44 }), 51), drag2: drags(run(8), 61), drag3: throws(struck(PLANT, 14.4), { sparks: sparks(E(-54, -72, 3), E(-0.6, -0.8, 0.5), 16, 13, 1.5, 71), stones: burst(E(-52, -74, 0), 8, 22, 26, 3, 72) }), drag4: throws(struck(ROUND, 22.1), { sheet: swept(PLANT, ROUND, 0.12, 1, 34), stones: burst(E(80, 40, 0), 8, 30, 20, 3, 74) }),
};
void clamp01; void smooth;
