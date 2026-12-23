// THE WARDEN WEARS THE PRISON (art/warden_prison.ts): how he stands and walks, and the great moments of each of his moves.
import { MAUL, WD_STAND, wardenJoints } from './warden2_sculpt';
import type { V3 } from './skeleton';
import { add, len, mul, norm, sub } from './skeleton';
import { STONE_HALF } from './warden_prison';
import type { WpPose } from './warden_prison';
import { E, STAND, ways, walkRaw } from './warden2_moves';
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
/** THE CARRYING HOLD: the arm hung straight, `dir` from the shoulder; the stone on the floor behind; the thumb forward. */
export function carried(q: Pv, dir: V3, az = 6, reach = 52.4, up = 0): WpPose {
  const { th: _t, az: _a, ...rest } = q, J0 = wardenJoints({ ...rest, ...ways(q) }), top = J0.arm[-1].top;
  const grip = add(top, mul(norm(dir), reach)), g = 4;
  let th = 180, best = 1e9;
  for (let t = 175; t < 262; t += 0.25) { const d = Math.abs(lowStone({ th: t, az, grip, gripR: g }) - up); if (d < best) { best = d; th = t; } }
  const w = ways({ ...q, th, az });
  return { ...rest, grip, gripR: g, ...w, thumbR: mul(w.haft, -1) };
}
/** THE STRIKING HOLD: both hands, both thumbs toward the stone; the door left to swing. */
export function struck(q: Pv, gl = 20): WpPose {
  const { th: _t, az: _a, ...rest } = q, w = ways(q), low = lowStone(q);
  let p: WpPose = { ...rest, two: 1, doorHeld: 0, gripL: gl, grip: low < 0 ? E(q.grip[0], q.grip[1], q.grip[2] - low) : q.grip, ...w, thumbR: w.haft, thumbL: w.haft };
  // (a hand's breadth short, the shoulder gives)
  for (let i = 0; i < 5; i++) for (const s of [1, -1] as const) { const A = wardenJoints(p).arm[s], m = sub(A.want, A.fist), k = s > 0 ? 'shL' : 'shR'; if (len(m) > 0.3 && len(m) < 14) p = { ...p, [k]: add(p[k], mul(m, 0.8)) }; }
  return p;
}
export const PRISON_STAND: WpPose = carried(BODY, E(-0.22, -0.2, -1));
const walk = (f: number): WpPose => {
  const w = walkRaw(f), s = (v: V3, y: number): V3 => E(v[0] * 1.05, y, v[2]);
  return carried({ ...BODY, hip: E(4, w.hip[1], w.hip[2] + 3), lean: 19, hipLean: 7, twist: -15 - 5 * Math.cos((f / 12) * 6.283), roll: -9 + w.roll * 0.4, footL: s(w.footL, 21), footR: s(w.footR, -20), toeL: w.toeL, toeR: w.toeR, doorHang: E(-0.1, 0.06 + 0.05 * Math.sin((f / 12) * 6.283), -1), chunkR: E(-62, 0, 11), chunkL: E(-56, 34, 11), blow: E(-0.56, 0.26, -0.12), wave: f * 0.5 }, E(-0.42, -0.2, -1), 4);
};
export const PRISON_POSES: Record<string, WpPose> = { stand: PRISON_STAND, hot: { ...PRISON_STAND, heat: 1 }, walk: walk(2), walk2: walk(8) };
void WD_STAND;
