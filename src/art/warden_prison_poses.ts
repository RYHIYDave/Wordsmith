// THE WARDEN WEARS THE PRISON (art/warden_prison.ts): how he stands and walks, and the great moments of each of his moves.
import { MAUL, wardenJoints } from './warden2_sculpt';
import type { V3 } from './skeleton';
import { add, cross, dot, len, mul, norm, sub } from './skeleton';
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
const wear = { doorAz: 26, doorHang: E(0, 0.06, -1), barsGone: 0, doorHeld: 1, chunkR: E(0, 0, 0), chunkL: E(0, 0, 0), chunkTurn: 0, blow: E(-0.1, 0, 0), look: 0, keyTurn: 0, lamp: E(0.02, 0, -1) };
export const BODY: Pv = {
  ...STAND, ...wear, openR: 0, openL: 0,
  hip: E(2, 0, -9), lean: 17, hipLean: 6, twist: 4, hipTwist: 2, roll: 2, hipRoll: 1, headUp: -4, headTurn: 0,
  shL: E(2, 9, 2), shR: E(1, -9, 3), footL: E(9, 24, 7), footR: E(-8, -23, 7), outL: 34, outR: -34, elbowR: E(-0.3, -0.7, -0.8), elbowL: E(-0.5, 1, -0.4),
  two: 0, heat: 0.2, keySwing: E(0, 0, 0),
};
/** His elbows where his forearms are turned no further than a man's (warden_anew_grips.ts). */
function wrists(p: WpPose): WpPose {
  const ps = [p];
  elbows(ps, -1, () => p.thumbR ?? null);
  if (p.two > 0.5) elbows(ps, 1, () => p.thumbL ?? null);
  return ps[0];
}
/** ON HIS SHOULDER: his right fist low before his chest, the beam up over the shoulder, the stone beside his head; the thumb toward it. `more`: how it rocks. */
export function shouldered(q: Pv, at: V3 = E(27, -29, 88), way: V3 = E(-0.8, -0.28, 0.48), raw = false): WpPose {
  const { th: _t, az: _a, ...rest } = q, J = wardenJoints({ ...rest, ...ways(q) }), w = J.chest.way(norm(way)), h = norm(w), out = norm(sub(E(0.2, -1, 0.1), mul(h, dot(E(0.2, -1, 0.1), h))));
  const p: WpPose = { ...rest, grip: J.chest.at(at), gripR: 6, haft: h, strike: mul(out, -1), thumbR: h };
  return raw ? p : wrists(p);
}
/** THE STRIKING HOLD: both hands, both thumbs toward the stone; the door left to swing. */
export function struck(q: Pv, gl = 20, raw = false): WpPose {
  const { th: _t, az: _a, ...rest } = q, w = ways(q), low = lowStone(q);
  let p: WpPose = { ...rest, two: 1, doorHeld: 0, gripL: gl, grip: low < 0 ? E(q.grip[0], q.grip[1], q.grip[2] - low) : q.grip, ...w, thumbR: w.haft, thumbL: w.haft };
  // (a hand's breadth short, the shoulder gives)
  for (let i = 0; i < 5; i++) for (const s of [1, -1] as const) { const A = wardenJoints(p).arm[s], m = sub(A.want, A.fist), k = s > 0 ? 'shL' : 'shR'; if (len(m) > 0.3 && len(m) < 14) p = { ...p, [k]: add(p[k], mul(m, 0.8)) }; }
  return raw ? p : wrists(p);
}
export const PRISON_STAND: WpPose = shouldered(BODY);
const walk = (f: number): WpPose => {
  const w = walkRaw(f), c = Math.sin((f / 12) * 6.283), s = (v: V3, y: number): V3 => E(v[0] * 1.1, y, v[2]);
  return shouldered({ ...BODY, hip: E(4, w.hip[1], w.hip[2] - 4), lean: 21, hipLean: 8, twist: 4 - 7 * Math.cos((f / 12) * 6.283), roll: 2 + 3 * c, footL: s(w.footL, 21), footR: s(w.footR, -20), toeL: w.toeL, toeR: w.toeR, doorHang: E(-0.08, 0.06 + 0.06 * c, -1), blow: E(-0.42, 0.04 * c, 0.02), wave: f * 0.52, lamp: E(-0.32 * c, 0.2 * c, -1) });
};
export const foot = (ball: number, l: number, toe: number, up: number, out: number): V3 => { const t = toe * D, back = -7 * Math.cos(t) + 7 * Math.sin(t); return E(ball + back * Math.cos(out * D), l + back * Math.sin(out * D), 7 * Math.sin(t) + 7 * Math.cos(t) + up); };
/** The stone's near and far edge with the hammer so (what it sweeps). */
export const edgeOf = (p: Pick<WpPose, 'grip' | 'haft' | 'gripR' | 'strike'>): readonly [V3, V3, V3] => [add(p.grip, mul(p.haft, MAUL - 22 - p.gripR)), add(p.grip, mul(p.haft, MAUL + 21 - p.gripR)), cross(p.haft, p.strike)];
/** What the stone sweeps from pose `a` to `b`, `k0` to `k1` of the way. */
const swept = (a: Pv, b: Pv, k0: number, k1: number, n = 22): NonNullable<Fx['sheet']> => Array.from({ length: n + 1 }, (_, i) => edgeOf(struck(mix(a, b, k0 + ((k1 - k0) * i) / n) as Pv)));
const burst = (c: V3, n: number, R: number, up: number, big: number, seed: number): NonNullable<Fx['stones']> => Array.from({ length: n }, (_, i) => { const a = hash(i, 1, seed) * 6.283, r = R * (0.45 + 0.65 * hash(i, 2, seed)); return [E(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 3 + up * hash(i, 3, seed) ** 1.3), big * (0.5 + 0.9 * hash(i, 4, seed) ** 2)] as const; });
export const sparks = (c: V3, dir: V3, n: number, long: number, wide: number, seed: number): NonNullable<Fx['sparks']> => Array.from({ length: n }, (_, i) => { const d = norm(add(norm(dir), E((hash(i, 5, seed) - 0.5) * wide, (hash(i, 6, seed) - 0.5) * wide, hash(i, 7, seed) * wide * 0.6))), s = 4 + 26 * hash(i, 8, seed); return [add(c, mul(d, s)), mul(d, long * (0.5 + hash(i, 9, seed)))] as const; });


/** (the blows' own body; his hands on the beam as measured: tools/warden_prison_measure.ts) */
export const B: Pv = { ...BODY, hip: E(2, 1, -1), lean: 12, twist: -13, roll: 0, grip: E(20, -20, 60), th: 270, az: 0, gripR: 5, heat: 1, headUp: 0, jaw: 0 };
/** THE SLAM. From the shoulder up over his horns, all of him behind it; coming; down, all of him after it. */
export const HUNG: Pv = { ...B, hip: E(-15, -3, -9), lean: -30, hipLean: -16, twist: -22, hipTwist: -18, roll: -5, headUp: -8, headTurn: 6, grip: E(-34, -8, 121), th: 214, az: 8, footL: E(20, 24, 27), toeL: 16, outL: 20, footR: E(-30, -23, 7), outR: -42, shL: E(4, -2, 9), shR: E(-2, 0, 8), elbowL: E(0.2, 1, 0.5), elbowR: E(0.3, -1, 0.5), breath: 2.4, doorAz: 74, doorHang: E(-0.4, 0.62, -0.8), blow: E(0.3, 0.1, 0.05), lamp: E(-0.75, 0.3, -0.7) };
export const FALL: Pv = { ...B, hip: E(12, 0, -8), lean: 21.8, hipLean: 12, twist: -4.7, hipTwist: -4, roll: -9, hipRoll: -3, headUp: -2, grip: E(37.8, 8.4, 104.7), th: 62, az: 5, footL: E(40, 21, 9), footR: foot(-30, -20, 40, 0, -20), toeR: 40, shL: E(6, -2, 6), shR: E(6, 2, 6), elbowL: E(-0.2, 0.9, -0.3), elbowR: E(-0.2, -0.9, -0.3), doorAz: 84, doorHang: E(-0.8, 0.6, -0.1), blow: E(-0.9, 0.1, 0.45), wave: 1, lamp: E(-1, 0.2, 0.1) };
export const DOWN: Pv = { ...B, hip: E(24, 1, -17), lean: 57.1, hipLean: 30, twist: 2.1, hipTwist: 4, roll: 0, headUp: -6, grip: E(61.4, -3.1, 39.2), th: -14, az: 3, footL: E(44, 20, 7), outL: 10, footR: foot(-32, -20, 50, 0, -16), toeR: 50, outR: -16, shL: E(6, -2, 1), shR: E(6, 2, 1), elbowL: E(-0.5, 0.35, -1), elbowR: E(-0.5, -0.6, -0.6), doorAz: 84, doorHang: E(-0.35, 0.8, -0.35), blow: E(-0.95, 0, 0.85), wave: 2.4, lamp: E(0.3, 0.5, 0.75) };
export const HIT = E(125, -3, 0);
export const PLANT: Pv = { ...B, hip: E(10, 0, -16), lean: 26.2, hipLean: 12, twist: -74.4, hipTwist: -42, roll: -10.1, headTurn: 12, headUp: 6, grip: E(0.5, -36.6, 50.8), th: -13, az: -132, footL: E(44, 14, 7), outL: -10, footR: E(-14, -22, 7), shL: E(12, -8, -6), doorAz: 40, doorHang: E(0.3, 0.5, -0.8), blow: E(-0.2, 0.5, 0.1), lamp: E(0.5, 0.5, -0.7) };
export const ROUND: Pv = { ...PLANT, hip: E(10, 4, -13), lean: 6.3, hipLean: 4, twist: 42.5, hipTwist: 28, roll: 14.9, headTurn: 22, headUp: 2, grip: E(35.1, 16.1, 48.2), th: -11, az: 34, footL: E(30, 22, 7), outL: 60, footR: foot(4, -30, 30, 3, 20), toeR: 30, outR: 20, shL: E(2, 4, 0), shR: E(12, 6, -2), doorAz: 120, doorHang: E(-0.65, 0.75, -0.25), blow: E(-0.45, -0.9, 0.5), wave: 1.6, lamp: E(-0.5, -0.8, 0.1) };
/** THE GATE. The stone driven into the floor before him, he up on his feet over it and his face to the roof. */
export const CALLS: Pv = { ...B, hip: E(0, 1, -15), lean: 6, hipLean: 4, twist: -14, hipTwist: -4, headUp: 32, headTurn: -6, jaw: 1, th: 270, az: -90, grip: E(52, -20, 78), shL: E(10, -1, -3), shR: E(8, -2, 0), footL: E(22, 26, 7), outL: 24, footR: E(-22, -24, 7), elbowL: E(-0.4, 1, -0.1), elbowR: E(-0.4, -1, 0.1), doorAz: 70, doorHang: E(-0.1, 0.5, -0.9), blow: E(-0.5, 0.2, 0.35), wave: 1, lamp: E(0.2, 0.6, 0.2) };
/** ... and his own wall come down on him: flat on his face, the hammer out of reach of his weight, his lantern thrown over. */
export const PINNED: Pv = { ...B, hip: E(-26, 0, -39), lean: 80, hipLean: 74, twist: 12, hipTwist: 6, roll: 6, headUp: 24, headTurn: 24, jaw: 1, heat: 0.2, grip: E(30, -26, 24), th: -4, az: -14, gripR: 6, footL: E(-74, 24, 12), footR: E(-70, -20, 14), toeL: 60, toeR: 70, outL: 20, outR: -20, shL: E(6, 4, 2), shR: E(6, -4, 2), elbowL: E(0, 1, 0.5), elbowR: E(-0.2, -1, 0.5), doorAz: 90, doorHang: E(-0.3, 1, -0.12), blow: E(-0.7, 0, 0.6), lamp: E(0.6, 0.5, -0.5) };
const SH = (q: Partial<Pv>, at?: V3, way?: V3): WpPose => shouldered({ ...BODY, heat: 0.4, ...q } as Pv, at, way);
/** HE LETS THE PRISONERS OUT: the door swung round before him, its face to himself; the great key in his fist, drawn back and beaten on it. */
const BEATS: WpPose = { ...SH({ hip: E(0, 0, -12), lean: 20, hipLean: 8, twist: 14, headUp: 4, headTurn: 8, jaw: 1, doorAz: -58, doorOut: E(23, 6, -2), blow: E(-0.3, 0, 0.1), wave: 1, lamp: E(0.5, 0.2, -0.6) }), doorHeld: 0, handL: E(20, 21, 74), handLWay: E(0.9, 0.35, 0.3), thumbL: E(0.9, 0.35, 0.3), elbowL: E(-0.5, 0.3, -1), bigKey: E(0.95, 0.5, 0.2), fx: { sparks: sparks(E(47, 34, 80), E(-0.4, -0.8, 0.6), 16, 9, 1.8, 41) } };
/** HE CHAINS YOU TO A BLOCK: the shackle flung, his arm after it. */
const flung = (o: Partial<Pv>): WpPose => ({ ...SH({ hip: E(20, 3, -15), lean: 32, hipLean: 17, twist: -44, hipTwist: -24, roll: 0, headUp: 6, jaw: 1, footL: E(46, 21, 7), footR: foot(-20, -21, 48, 0, -22), toeR: 48, doorAz: 98, doorHang: E(-0.7, 0.6, -0.5), blow: E(-0.85, 0, 0.5), wave: 1.4, lamp: E(-0.8, 0.3, -0.2), ...o }), doorHeld: 0, handL: E(80, 20, 84), openL: 1, thumbL: E(0.1, -1, 0.3), elbowL: E(-0.4, 1, -0.2) });
const FAR = 3.7 * 39.19;
const FLUNG: WpPose = { ...flung({}), fx: { chains: [[E(34, 62, 12), E(66, 44, 66), 4], [E(66, 44, 66), E(FAR - 4, 8, 5), 3]], block: E(24, 74, 12), sparks: sparks(E(FAR - 6, 6, 5), E(-0.4, 0, 1), 8, 7, 1.8, 91) } };
const IRONS: WpPose = { ...flung({ barsGone: 1, heat: 1 }), fx: { irons: Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * 0.2, k = 104 - Math.abs(i - 3) * 4; return [E(30 + Math.cos(a) * k, 14 + Math.sin(a) * k, 58), E(Math.cos(a), Math.sin(a), -0.08)] as const; }) } };
/** HIS END. Arms out of the cell behind him, more and more; his hammer gone from his hand; in. */
const arm = (n: number, seed: number, to: (i: number) => V3): NonNullable<Fx['arms']> => Array.from({ length: n }, (_, i) => [E(-74 - 6 * hash(i, 1, seed), (hash(i, 2, seed) - 0.5) * 34, 14 + 70 * hash(i, 3, seed)), to(i)] as const);
/** The same arms as they come, `t` seconds on: one after another out of the dark, shut on him, drawn in with him. */
export const armsTo = (t: number): NonNullable<Fx['arms']> => arm(24, 5, (i) => E(4 + 26 * hash(i, 4, 8), (hash(i, 5, 8) < 0.6 ? -1 : 1) * (18 + 22 * hash(i, 6, 8)), 24 + 86 * hash(i, 7, 8))).map(([p, q], i) => { const k = clamp01((t - 0.05 - 0.036 * i) / 0.16), back = clamp01((t - 1.45) / 0.8); return [p, E(p[0] + (q[0] - p[0]) * k * (1 - 0.6 * back) + 1, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k)] as const; }).filter(([p, q]) => len(sub(q, p)) > 6);
const lost = (q: Partial<Pv>): WpPose => { const p = SH(q); return { ...p, noHammer: 1, doorHeld: 0 }; };
const SEIZED: WpPose = { ...lost({ hip: E(-10, 0, -8), lean: -20, hipLean: -10, twist: 10, headUp: 14, headTurn: -14, jaw: 1, footL: E(26, 24, 9), toeL: 0, footR: E(6, -25, 14), heat: 0, doorAz: 60, doorHang: E(0.1, 0.7, -0.8), blow: E(-0.35, 0, 0.1), lamp: E(0.6, 0.4, -0.6) }), handR: E(42, -44, 92), openR: 1, thumbR: E(0, 1, 0.4), handL: E(48, 40, 94), openL: 1, thumbL: E(0, -1, 0.4), fx: { arms: arm(22, 5, (i) => E(4 + 26 * hash(i, 4, 8), (hash(i, 5, 8) < 0.6 ? -1 : 1) * (20 + 26 * hash(i, 6, 8)), 24 + 90 * hash(i, 7, 8))) } };
const INSIDE_: WpPose = { ...lost({ hip: E(-34, 0, -20), lean: 30, hipLean: 26, twist: -8, headUp: 4, headTurn: 0, jaw: 1, footL: E(6, 18, 9), footR: E(-2, -18, 9), heat: 0, doorAz: 78, doorHang: E(0.2, 0.3, -1), blow: E(-0.2, 0, 0), lampGone: 1 }), handR: E(40, -26, 52), openR: 1, thumbR: E(0, 1, 0.2), handL: E(38, 26, 50), openL: 1, thumbL: E(0, -1, 0.2), fx: { arms: arm(22, 15, (i) => E(-6 + 22 * hash(i, 4, 18), (hash(i, 5, 18) - 0.5) * 56, 16 + 76 * hash(i, 7, 18))) } };

const throws = (p: WpPose, fx: Fx): WpPose => ({ ...p, fx });
export const PRISON_POSES: Record<string, WpPose> = {
  stand: PRISON_STAND, walk: walk(2), walk2: walk(8),
  slam1: struck(HUNG), slam2: throws(struck(FALL, 20.2), { sheet: swept(HUNG, FALL, 0.25, 1) }), slam3: throws(struck(DOWN, 24.2), { sheet: swept(FALL, DOWN, 0, 0.9), cracks: [[HIT, 46]], stones: burst(HIT, 13, 40, 44, 4.2, 3), sparks: sparks(E(HIT[0], HIT[1], 6), E(0, 0, 1), 12, 10, 2.6, 4) }), side: throws(struck(ROUND, 22.1), { sheet: swept(PLANT, ROUND, 0.12, 1, 34) }),
  gate1: throws(struck(CALLS, 24), { cracks: [[E(52, -20, 0), 52]], stones: burst(E(52, -20, 0), 8, 34, 26, 3, 7) }), pinned: { ...struck(PINNED, 18), two: 0, handL: E(34, 46, 9), openL: 1, thumbL: E(0.2, -1, 0.2), elbowL: E(0, 1, 0.3) },
  beats: BEATS, flung: FLUNG, chain: throws(struck(DOWN, 24.2), { sheet: swept(FALL, DOWN, 0, 0.9), cracks: [[HIT, 46]], stones: burst(HIT, 7, 40, 34, 3.4, 3), links: Array.from({ length: 7 }, (_, i) => E(118 + 46 * (hash(i, 1, 6) - 0.5), 60 * (hash(i, 2, 6) - 0.5), 14 + 40 * hash(i, 3, 6))), sparks: sparks(E(HIT[0], HIT[1], 6), E(0, 0, 1), 18, 12, 2.8, 14) }),
  irons: IRONS, seized: SEIZED, inside: INSIDE_,
};
