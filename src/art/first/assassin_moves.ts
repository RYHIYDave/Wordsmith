// THE ASSASSIN'S BLOWS, DRAWN ANEW (heroesfirst): keys on his new bones, thirty pictures a second. x is the way he faces, y his left, z up; one dot of
// the picture is one length. STILL, THEN SUDDEN: a blow is one picture long; what one sees between two blows is where the last one left him, drawn back for
// the next. His daggers are held point down, out of the bottom of the fist, and every blow is one that such a hold is good for:
//   ONE    the BACK OF THE HAND: his back half turned to them, the right fist at his left shoulder; the whole of him unwinds and the point goes round before him at the throat
//   TWO    THE NAIL: the left comes over from behind his ear and down through the collar bone, all his weight falls after it, till he is folded over his front knee
//   THREE  THROUGH THEM: off all fours, flat over the floor, both edges laid out; he lands beyond, low as a cat, one fist out over the stone, the other blade still high behind him
import { UNITS_PER_TILE } from '../moves3';
import { add, bonesAt, dot, heading, mul, norm, solve, sub } from '../skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from '../skeleton';
import { AF_BODY, AF_REST } from './assassin_bones';

export const FR = 1 / 30;
export const TILE = UNITS_PER_TILE;
type P = Partial<Bones>;
const B = AF_BODY, D = Math.PI / 180;
const toes = (deg: number): number => B.ball * Math.sin(deg * D) + B.ankle * Math.cos(deg * D) - B.ankle;
/** Left foot, right foot: where it stands (from under him), up, on its toes so far, turned, its knee. */
const L = (x: number, y = 0, z = 0, p = 0, turn = 8, knee = 6): P => ({ lfx: x, lfy: y, lfz: z + (p > 0 ? toes(p) : 0), lfp: p, lft: turn, lk: knee });
const R = (x: number, y = 0, z = 0, p = 0, turn = -30, knee = -16): P => ({ rfx: x, rfy: y, rfz: z + (p > 0 ? toes(p) : 0), rfp: p, rft: turn, rk: knee });
/** Right hand, left hand, from its shoulder, by the way he faces: forward, to his left, up; the way its blade points; the elbow. */
const rf = (x: number, y: number, z: number, az: number, el: number, re = 0): P => ({ rhIn: 1, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, re });
const lf = (x: number, y: number, z: number, az: number, el: number, le = 0): P => ({ lhIn: 1, lhx: x, lhy: y, lhz: z, pAz: az, pEl: el, le });
/** His hips forward and up; hips turned to his left, chest further; tipped forward, bent; laid to his right; the top of his back curled. */
const T = (px: number, pz: number, yaw: number, twist: number, pitch: number, bend: number, side = 0, hunch = 8, shrug = 0.3): P => ({ px, pz, py: 0, yaw, twist, pitch, bend, side, hunch, shrug });
const face = (turn = 0, up = 0, tilt = 0): P => ({ faceTurn: turn, faceUp: up, faceTilt: tilt });
const at = (f: number, ...p: P[]): Key3 => ({ at: f * FR, pose: Object.assign({}, ...p) as P });

const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'wAz', 'wEl', 'pAz', 'pEl', 'out', 'pt', 'hunch', 'shrug'] as const;
/** One curve through every key, never past one. */
export function smooth(keys: readonly Key3[], rest: Bones, round = false): Key3[] {
  const Q = keys.map((k) => {
    const q = { ...rest, ...k.pose } as Bones, s = solve(B, q as Posed), a = sub(s.handR, s.shoulderR), c = sub(s.handL, s.shoulderL);
    return { ...q, rhIn: 1 as const, rhx: a[0], rhy: a[1], rhz: a[2], lhIn: 1 as const, lhx: c[0], lhy: c[1], lhz: c[2] } as Bones & Record<string, number>;
  });
  const when = keys.map((k) => k.at), n = Q.length, tan: Record<string, number[]> = {};
  for (const f of FIELDS) {
    const y = Q.map((p) => (p[f] as number) ?? 0), d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, when[i + 1] - when[i]));
    const ends = round ? (d[0] * d[n - 2] <= 0 ? 0 : (d[0] + d[n - 2]) / 2) : 0;
    const m = y.map((_, i) => (i === 0 || i === n - 1 ? ends : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], r = a * a + b * b;
      if (r > 9) { const u = 3 / Math.sqrt(r); m[i] = u * a * d[i]; m[i + 1] = u * b * d[i]; }
    }
    tan[f] = m;
  }
  const end = when[n - 1], N = Math.round(end * 120);
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = (i / N) * end;
    let j = 0;
    while (j < n - 2 && t >= when[j + 1]) j++;
    const h = when[j + 1] - when[j], u = (t - when[j]) / h, u2 = u * u, u3 = u2 * u, q = { ...Q[j] } as Bones & Record<string, number>;
    for (const f of FIELDS) q[f] = (2 * u3 - 3 * u2 + 1) * ((Q[j][f] as number) ?? 0) + (u3 - 2 * u2 + u) * h * tan[f][j] + (-2 * u3 + 3 * u2) * ((Q[j + 1][f] as number) ?? 0) + (u3 - u2) * h * tan[f][j + 1];
    return { at: t, pose: q, ease: 'lin' } as Key3;
  });
}
export interface AfMove {
  name: string;
  frames: number;
  fps: number;
  loop?: boolean;
  /** The picture in which the blow lands. */
  hit?: number;
  keys: Key3[];
  rest: Bones;
  /** How far the game has carried him (dots) at a moment, for his cloak. */
  gone?: (t: number) => number;
  /** When his blades cut the air: which, from which picture to which. */
  swept?: readonly (readonly ['r' | 'l', number, number])[];
  /** It ends as he stands. */
  home?: boolean;
  /** The move he comes out of (its cloak as it hangs), and when. */
  after?: { move: string; t: number };
}
const move = (name: string, frames: number, keys: Key3[], more: Partial<AfMove> = {}): AfMove => ({ name, frames, fps: 30, rest: AF_REST, ...more, keys: smooth(keys, more.rest ?? AF_REST, more.loop) });
const last = (k: Key3[]): P => k[k.length - 1].pose;

// ---------------------------------------------------------------------------------------------
// ONE, THE BACK OF THE HAND. (Out of his guard: right foot before, the right fist at his breast already.)
const K1: Key3[] = [
  at(0, {}),
  // his right shoulder comes round to them, the fist at his own left shoulder, the blade lying back over it; all of him on the back foot
  at(5, R(12, -6, 4, 0, 10, 4), L(-24, 9, 0, 16, 40, 34), T(-15, -23, 58, 36, 20, 16, 0, 14), face(0, 0, 0), rf(-4, 21, 1, 176, 4), lf(-12, 8, -18, 172, -16)),
  // THE BLOW: the right foot is down a long way before him, and the point goes round
  at(6, R(47, -6, 0, 0, -2, -8), L(-27, 9, 0, 50, 30, 20), T(26, -21, -10, -16, 28, 10, 0, 6), face(0, 0, 0), rf(28, -5, 3, -52, 6), lf(-10, 20, -14, 142, -14)),
  at(7.5, R(47, -6, 0, 0, -2, -8), L(-27, 9, 0, 56, 24, 16), T(28, -24, -44, -36, 26, 10, -6, 6), face(0, 0, 4), rf(3, -30, 7, -136, 12), lf(4, 24, -10, 118, -10)),
  at(12, R(47, -6, 0, 0, -2, -8), L(-27, 9, 0, 56, 22, 14), T(26, -23, -50, -38, 24, 10, -6, 6), face(0, 0, 6), rf(-2, -29, 8, -142, 16), lf(8, 22, -5, 122, 8)),
  // (and up goes the left, behind his ear, all of him drawn back and up after it)
  at(15, R(20, -6, 5, 0, -4, -10), L(-26, 9, 0, 40, 20, 14), T(4, -14, -50, -34, 8, 0, -4, 0, 0), face(0, 0, 4), rf(2, -26, -4, -146, -6), lf(2, 16, 14, 134, 30)),
  at(19, R(-1, -6, 0, 0, -10, -14), L(-27, 9, 0, 20, 14, 10), T(-13, -8, -50, -32, -4, -6, -4, 0, 0), face(0, 0, 4), rf(1, -23, -13, -160, -24), lf(-10, 12, 19, 152, 40)),
  at(24, R(-1, -6, 0, 0, -10, -14), L(-27, 9, 0, 20, 14, 10), T(-14, -8.6, -52, -33, -4, -6, -4, 0, 0), face(0, 0, 4), rf(1, -23, -13, -160, -24), lf(-11, 12, 19, 154, 40)),
];
// TWO, THE NAIL.
const K2: Key3[] = [
  at(0, last(K1)),
  at(3, R(-1, -6, 0, 26, -10, -12), L(2, 7, 10, 20, 10, 8), T(-5, -1, -62, -38, -10, -14, -6, 0, 0), face(0, 0, 0), rf(3, -22, -12, -160, -26), lf(-16, 10, 22, 172, 28)),
  // THE BLOW: over his head and down through the collar bone, the whole of him after it; the left foot has passed
  at(4, L(49, 5, 0, 0, 4, 12), R(-3, -6, 0, 54, -14, -10), T(26, -20, 30, 24, 36, 18, 4, 6), face(0, 4, 0), lf(26, -3, -8, 8, -46), rf(-20, -17, -2, -150, 6)),
  at(5.5, L(49, 5, 0, 0, 4, 12), R(-3, -6, 0, 62, -12, -8), T(31, -26, 40, 30, 44, 26, 6, 10), face(0, 8, 0), lf(20, -12, -15, -84, -25), rf(-25, -14, 8, -164, 22)),
  at(10, L(49, 5, 0, 0, 4, 12), R(-3, -6, 0, 62, -12, -8), T(30, -26, 42, 30, 44, 27, 6, 10), face(0, 8, 0), lf(17, -14, -14, -92, -22), rf(-25, -14, 9, -166, 24)),
  // (and gathers there, as low as he goes, both fists together under the mask, the blades out before him like an insect's jaws; never crossed)
  at(13, L(36, 5, 4, 0, 6, 14), R(-6, -6, 0, 50, -18, -14), T(12, -30, 24, 14, 40, 26, 2, 14), face(0, 6, 0), lf(16, -8, -11, -20, -6), rf(8, -4, -10, -60, 4)),
  at(17, L(22, 6, 0, 0, 8, 18), R(-20, -6, 0, 42, -14, -10), T(-9, -31, 8, 4, 38, 22, 0, 14), face(0, 6, 0), lf(21, -3, -8, 26, -6, -40), rf(24, 4, -11, -30, -2, 40)),
  at(22, L(22, 6, 0, 0, 8, 18), R(-20, -6, 0, 44, -14, -10), T(-11, -32, 9, 4, 38, 22, 0, 14), face(0, 6, 0), lf(21, -3, -8, 26, -6, -40), rf(24, 4, -11, -30, -2, 40)),
];
// THREE, THROUGH THEM.
const K3: Key3[] = [
  at(0, last(K2)),
  // (both arms are flung back)
  at(5, L(18, 6, 0, 24, 8, 16), R(-19, -6, 2, 52, -14, -10), T(-16, -33, 14, 6, 46, 26, 0, 16), face(0, 8, 0), lf(-19, 14, 12, 160, 58), rf(-21, -14, 12, -160, 58)),
  // THE BLOW: he is flat in the air, in the middle of them, both edges out before him
  at(6, R(42, -5, 12, 4, -4, -10), L(-42, 4, 20, 74, 6, 6), T(24, -14, -26, -24, 66, 10, 0, 6), face(0, 24, 0), lf(27, -6, 1, -40, 8), rf(5, -27, -1, -20, 6)),
  // he lands
  at(8, R(38, 2, 0, 0, 2, -12), L(-29, -2, 0, 14, 66, 46), T(6, -28, 40, 10, 36, 18, 0, 8), face(0, 0, -4), rf(23, -14, -12, -84, 2), lf(-12, 21, 13, 140, 28)),
  at(10, R(38, 2, 0, 0, 2, -12), L(-31, -2, 0, 0, 80, 54), T(2, -32, 58, 14, 32, 18, 0, 8), face(0, 0, -6), rf(21, -17, -12, -88, 4), lf(-16, 9, 23, 160, 38)),
  at(17, R(38, 2, 0, 0, 2, -12), L(-31, -2, 0, 0, 80, 54), T(1, -31.4, 58, 14, 31, 18, 0, 8), face(0, 0, -9), rf(21, -17, -12, -88, 4), lf(-16.4, 9, 22.6, 160, 36)),
  at(24, R(24, -5, 0, 0, -4, -13), L(-27, 7, 0, 20, 44, 38), T(0, -21, 24, 0, 24, 18, 0, 14, 0.5), face(0, 0, -4), rf(20, -8, -8, -80, -6), lf(4, 14, -6, 170, 0)),
  at(29, {}), at(31, {}),
];
/** HE WAITS THERE, drawn back for the next, as long as a slow hand leaves between two blows; then, nobody having asked for more, he goes home into his guard. */
const thenHome = (k: Key3[], stay: number): Key3[] => { const e = k[k.length - 1], t = Math.round(e.at / FR); return [...k, at(t + stay, e.pose as P), at(t + stay + 7, {}), at(t + stay + 9, {})]; };
export const MOVES: Record<string, AfMove> = {
  tap1: move('tap1', 37, thenHome(K1, 3), { hit: 6, home: true, swept: [['r', 6, 7]] }),
  tap2: move('tap2', 35, thenHome(K2, 3), { hit: 4, home: true, swept: [['l', 4, 5]], after: { move: 'tap1', t: 24 * FR } }),
  tap3: move('tap3', 32, K3, { hit: 6, home: true, swept: [['r', 6, 6], ['l', 6, 6], ['l', 7, 8]], after: { move: 'tap2', t: 22 * FR } }),
};
/** A WRIST THAT HOLDS A DAGGER POINT DOWN: the blade comes out under the little finger and lies back along the forearm; bent as far as a wrist goes, and let a little loose in the
 *  fingers, it still stands off the line of the arm by so many degrees. A pose that asks for more has it turned back to there, in the plane it lies in. */
export const WRIST = 50;
function held(w: V3, arm: V3): V3 {
  const c = dot(w, arm), most = Math.cos(WRIST * D);
  if (c <= most) return w;
  const off = norm(sub(w, mul(arm, c)), [0, 0, -1]);
  return add(mul(arm, most), mul(off, Math.sin(WRIST * D)));
}
const told = (w: V3): [number, number] => [Math.atan2(w[1], w[0]) / D, Math.asin(Math.max(-1, Math.min(1, w[2]))) / D];
const KEPT = new Map<string, { s: Skeleton; q: Posed }>();
export function posed(m: AfMove, t: number): { s: Skeleton; q: Posed } {
  const key = `${m.name}|${Math.round(t * 480)}`;
  let r = KEPT.get(key);
  if (!r) {
    const q = bonesAt(m.keys, m.rest, t), s = solve(B, q);
    [q.wAz, q.wEl] = told(held(heading(q.wAz, q.wEl), norm(sub(s.handR, s.elbowR))));
    [q.pAz, q.pEl] = told(held(heading(q.pAz, q.pEl), norm(sub(s.handL, s.elbowL))));
    KEPT.set(key, (r = { q, s }));
  }
  return r;
}
