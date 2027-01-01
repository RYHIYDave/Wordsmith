// THE ASSASSIN'S BLOWS, DRAWN ANEW (heroesfirst): keys on his new bones, thirty pictures a second. x is the way he faces, y his left, z up; one dot of
// the picture is one length. STILL, THEN SUDDEN: a blow is one picture long; what one sees between two blows is where the last one left him, drawn back for
// the next. His daggers are held point down, out of the bottom of the fist, and every blow is one that such a hold is good for:
//   ONE    the BACK OF THE HAND: his back half turned to them, the right fist at his left shoulder; the whole of him unwinds and the point goes round before him at the throat
//   TWO    THE NAIL: the left comes over from behind his ear and down through the collar bone, all his weight falls after it, till he is folded over his front knee
//   THREE  THROUGH THEM: off all fours, flat over the floor, both edges laid out; he lands beyond, low as a cat, one fist out over the stone, the other blade still high behind him
import { UNITS_PER_TILE } from '../moves3';
import { add, bonesAt, dot, heading, mul, norm, solve, sub } from '../skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from '../skeleton';
import { AF_BODY, AF_REST, flush } from './assassin_bones';
import { creep } from './assassin_ways';
import type { Cape } from './assassin_flow';

export const FR = 1 / 30;
export const TILE = UNITS_PER_TILE;
type P = Partial<Bones>;
/** How far he creeps in one round of `big_walk`, dots: 40% of his pace for eight tenths of a second. */
export const CREPT = 4.6 * 0.4 * 0.8 * TILE;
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
  /** It ends as he stands; it begins as he stands. */
  home?: boolean;
  fromStand?: boolean;
  /** HOW THE DAGGER TURNS IN HIS HAND, round the finger through the ring of the fist: [picture, the right one's angle to the forearm, the left one's], degrees: 0 back along the arm, as he holds it at rest (blade
   *  down), 130 as far ahead of the fist as the wrist and a loosened grip let it. Between two it turns evenly; to which side it stands off the arm the keys say. (Measured: tools/first/assassin_grip.ts.) */
  grip?: readonly (readonly [number, number, number])[];
  /** His blades lie along his forearms all the while, so many degrees off them (right, left): the keys say nothing of them. */
  flush?: readonly [number, number];
  /** How deep he is in his own shadow in each picture, dots: what is under the floor is not seen. 99: gone. */
  sink?: readonly number[];
  /** How he wears his cloak at a moment (assassin_flow.ts). */
  cape?: (t: number) => Cape;
  /** The move he comes out of (its cloak as it hangs), and when. */
  after?: { move: string; t: number };
}
const move = (name: string, frames: number, keys: Key3[], more: Partial<AfMove> = {}): AfMove => ({ name, frames, fps: 30, rest: AF_REST, ...more, keys: smooth(keys, more.rest ?? AF_REST, more.loop) });
const last = (k: Key3[]): P => k[k.length - 1].pose;

// ---------------------------------------------------------------------------------------------
// STAB, FOUR (the owner's pick): three cuts, right, left, right in a blink, then both daggers driven in together and ripped apart.
// ONE: his back half turned, the right fist at his left shoulder; all of him unwinds, a long lunge, and the edge goes round before him, level. Wide and flat as a black shape.
const K1: Key3[] = [
  at(0, {}),
  at(5, R(6, -6, 3, 0, 10, 4), L(-25, 9, 0, 14, 40, 34), T(-15, -24, 60, 38, 20, 16, 0, 14), face(0, 0, 0), rf(-5, 21, 2, 178, 6), lf(-12, 10, -18, 172, -16)),
  at(6, R(49, -6, 0, 0, -2, -8), L(-29, 9, 0, 52, 30, 20), T(27, -22, -12, -18, 28, 10, 0, 6), face(0, 0, 0), rf(28, -6, 3, -50, 6), lf(-16, 20, -12, 150, -6)),
  at(7.5, R(49, -6, 0, 0, -2, -8), L(-29, 9, 0, 58, 24, 16), T(30, -25, -46, -38, 26, 10, -6, 6), face(0, 0, 4), rf(2, -30, 6, -138, 10), lf(-8, 25, -6, 138, 2)),
  at(12, R(49, -6, 0, 0, -2, -8), L(-29, 9, 0, 58, 22, 14), T(29, -24.4, -50, -40, 25, 10, -6, 6), face(0, 0, 6), rf(-2, -29, 7, -142, 14), lf(-10, 24, -2, 142, 8)),
];
// TWO: the left foot passes, the left comes down slantwise from behind his ear across their ribs to his own right hip; he is folded over his knee. Low and round.
const K2: Key3[] = [
  at(0, last(K1)),
  at(3, R(0, -6, 0, 0, -8, -12), L(-34, 8, 9, 22, 12, 10), T(-24, -12, -58, -44, -2, -8, -8, 0, 0), face(0, 0, 0), rf(-6, -22, -12, -160, -20), lf(-21, 17, -2, 163, 14, -6)),
  at(4, L(46, 5, 0, 0, 4, 12), R(-4, -6, 0, 52, -14, -10), T(26, -25, 26, 22, 36, 18, 4, 8), face(0, 4, 0), lf(27, -2, -2, 20, -18), rf(-22, -14, -4, -152, 4)),
  at(5.5, L(46, 5, 0, 0, 4, 12), R(-4, -6, 0, 60, -12, -8), T(30, -31, 46, 34, 42, 26, 8, 14), face(0, 8, 0), lf(12, -21, -13, -96, -14), rf(-26, -12, 4, -164, 14)),
  at(10, L(46, 5, 0, 0, 4, 12), R(-4, -6, 0, 60, -12, -8), T(29, -31, 49, 35, 42, 27, 8, 14), face(0, 8, 0), lf(9, -22, -12, -102, -12), rf(-26, -12, 5, -166, 16)),
];
// THREE: he comes up out of it: the right foot passes, the right rips upward from his hip past his mask. Long and steep, from the back heel to the fist.
const K3: Key3[] = [
  at(0, last(K2)),
  at(3, L(-2, 5, 0, 0, 8, 16), R(-32, -6, 8, 30, -14, -14), T(-26, -33, 34, 22, 40, 28, 4, 16), face(0, 6, 0), rf(-23, -10, -9, -166, -4), lf(12, -14, -13, -70, -10)),
  at(4, R(43, -5, 0, 0, -4, -10), L(-6, 5, 0, 50, 22, 14), T(24, -15, 6, 10, 14, 2, 0, 0, 0), face(0, 4, 0), rf(27, 2, 8, 20, 14), lf(-12, 20, -14, 156, -16)),
  at(5.5, R(43, -5, 0, 0, -4, -10), L(-6, 5, 0, 62, 20, 12), T(29, -9, 26, 22, 4, -8, -4, 0, 0), face(0, 10, 0), rf(17, -13, 22, 64, 46), lf(-18, 18, -12, 164, -12)),
  at(10, R(43, -5, 0, 0, -4, -10), L(-6, 5, 0, 62, 20, 12), T(28, -9.6, 29, 23, 4, -8, -4, 0, 0), face(0, 9, 0), rf(11, -18, 22, 72, 46), lf(-19, 18, -11, 166, -10)),
];
// FOUR: both arms far behind him like folded wings, all of him on the back foot; then one straight line from the back heel to the two points, in together; and ripped apart.
const K4: Key3[] = [
  at(0, last(K3)),
  at(6, R(-6, -7, 0, 0, -6, -14), L(-38, 7, 0, 18, 26, 22), T(-38, -30, 4, 0, 2, -10, 0, 0, 0), face(0, 2, 0), rf(-22, -14, 10, -164, 26), lf(-22, 14, 10, 164, 26)),
  at(7, R(48, -6, 0, 0, -4, -8), L(-34, 7, 0, 64, 12, 8), T(26, -27, 0, 0, 44, 8, 0, 4), face(0, 14, 0), rf(25, 6, 2, 2, -2, 26), lf(25, -6, 2, -2, -2, 26)),
  at(8.5, R(48, -6, 0, 0, -4, -8), L(-32, 7, 0, 68, 10, 6), T(29, -28, 0, 0, 46, 9, 0, 6), face(0, 15, 0), rf(23, 6, -1, 2, -6, 26), lf(23, -6, -1, -2, -6, 26)),
  at(11, R(48, -6, 0, 0, -4, -8), L(-32, 7, 0, 60, 12, 8), T(20, -19, 0, 0, 12, -14, 0, 0, 0), face(0, 6, 0), rf(4, -30, 4, -96, 8), lf(4, 30, 4, 96, 8)),
  at(16, R(48, -6, 0, 0, -4, -8), L(-32, 7, 0, 58, 12, 8), T(19, -19.6, 0, 0, 11, -14, 0, 0, 0), face(0, 5, 0), rf(-3, -30, 2, -108, 4), lf(-3, 30, 2, 108, 4)),
];
/** HE STAYS STILL where the cut left him, as long as a slow hand leaves between two blows; then, nobody having asked for more, he goes home into his guard. */
const thenHome = (k: Key3[], stay: number, back = 8): Key3[] => { const e = k[k.length - 1], t = Math.round(e.at / FR); return [...k, at(t + stay, e.pose as P), at(t + stay + back, {}), at(t + stay + back + 2, {})]; };
// ---------------------------------------------------------------------------------------------
// DEATHBLOW: THROUGH THE SHADOW. `hold`: he lets himself fall straight down into his own shadow, no leap, the points of the cloak last. (It darts along the floor: godot/scripts/first/assassin.gd.)
const SINKS: Key3[] = [
  at(0, {}),
  at(1, R(12, -6, 0, 0, -6, -10), L(-16, 7, 0, 20, 24, 20), T(-1, -24, 4, 0, 14, 8, 0, 12), face(0, -6, 0), rf(10, -10, -20, -60, -20), lf(10, 10, -20, 60, -20)),
  at(4, R(10, -6, 0, 0, -6, -10), L(-12, 7, 0, 20, 24, 20), T(0, -20, 0, 0, 4, 2, 0, 6), face(0, -10, 0), rf(4, -8, -25, -80, -20), lf(4, 8, -25, 80, -20)),
];
// `hold_end`: he stands up out of it close behind them, and as he is up the blade is in: the right from under, the left across before their throat. Tall, narrow, quite still; then he draws it out.
const BEHIND: Key3[] = [
  at(0, R(-14, -6, 0, 20, -20, -14), L(10, 5, 0, 0, 2, 8), T(-10, -30, 10, 10, 26, 22, 0, 12), face(0, 0, 0), rf(16, 4, -16, 20, 0), lf(14, 4, -12, -60, -10)),
  at(1, R(-14, -6, 0, 20, -20, -14), L(10, 5, 0, 0, 2, 8), T(-10, -30, 10, 10, 26, 22, 0, 12), face(0, 0, 0), rf(16, 4, -16, 20, 0), lf(14, 4, -12, -60, -10)),
  at(6, R(-17, -6, 0, 24, -20, -14), L(12, 5, 0, 0, 2, 8), T(-16, -24, -44, -32, 16, 14, 0, 8), face(0, 2, 0), rf(-20, -12, -15, -164, -24), lf(18, 6, -7, -60, 0)),
  at(7, R(-22, -6, 0, 56, -12, -8), L(17, 5, 0, 0, 0, 6), T(0, -4, 26, 22, 14, -2, 0, 0, 0), face(0, -8, 0), rf(22, 7, -7, 6, 14), lf(20, -9, -9, -76, 8, -14)),
  at(8.5, R(-22, -6, 0, 60, -12, -8), L(17, 5, 0, 0, 0, 6), T(3, -2, 30, 24, 13, -4, 0, 0, 0), face(0, -10, 0), rf(23, 8, -3, 4, 18), lf(19, -10, -9, -80, 8, -14)),
  at(13, R(-22, -6, 0, 60, -12, -8), L(17, 5, 0, 0, 0, 6), T(3, -2, 30, 24, 13, -4, 0, 0, 0), face(0, -11, 0), rf(23, 8, -2.6, 4, 18), lf(19, -10, -9, -80, 8, -14)),
  at(15, R(-22, -6, 0, 44, -14, -10), L(18, 5, 0, 0, 2, 8), T(-6, -13, -36, -28, 14, 4, 0, 4, 0), face(0, -6, 0), rf(-16, -22, -8, -154, -8), lf(8, 20, -6, 104, 0)),
  at(20, R(-22, -6, 0, 40, -14, -10), L(18, 5, 0, 0, 2, 8), T(-7, -14, -40, -30, 14, 4, 0, 4, 0), face(0, -6, 0), rf(-18, -20, -12, -158, -12), lf(7, 20, -9, 108, -2)),
  at(28, {}), at(30, {}),
];
/** FROM ONE TO THE NEXT (marks to spare): a tenth of a second each. Half out of the shadow, the cut, and back into it: each of the four is the end of one of his stabs. */
const cutOf = (k: Key3[], i: number): Key3[] => { const q = k[i].pose as P; return [at(0, k[i - 1].pose as P), at(1, q), at(3, q)]; };
/** ALL OF THEM PAID: he stands up beyond them, his back to them, tall, both blades low; one turn of the wrists flicks them clean; then down into his guard. */
const FLICK: Key3[] = [
  at(0, R(10, -6, 0, 0, -8, -10), L(-14, 6, 0, 20, 24, 20), T(0, -24, 0, 0, 22, 16, 0, 12), face(0, -4, 0), rf(8, -12, -22, -120, -30), lf(8, 12, -22, 120, -30)),
  at(4, R(8, -5, 0, 0, -10, -8), L(-9, 5, 0, 8, 22, 16), T(0, -5, 4, 0, 2, 2, 0, 6, 0), face(0, -14, 0), rf(10, -12, -22, 150, -20), lf(10, 12, -22, -150, -20)),
  at(6, R(8, -5, 0, 0, -10, -8), L(-9, 5, 0, 8, 22, 16), T(0, -3, 4, 0, -2, -2, 0, 4, 0), face(0, -18, 0), rf(-6, -23, -18, -130, -38), lf(-6, 23, -18, 130, -38)),
  at(13, R(8, -5, 0, 0, -10, -8), L(-9, 5, 0, 8, 22, 16), T(0, -3.4, 4, 0, -2, -2, 0, 4, 0), face(0, -18, 0), rf(-7, -21, -21, -134, -44), lf(-7, 21, -21, 134, -44)),
  at(20, {}), at(21, {}),
];
// ---------------------------------------------------------------------------------------------
// DAGGER STORM: OUT OF THE CLOAK. Held: the cloak is shut all round him, both fists crossed in it, he does not move; the longer, the lower he is wound and the more the hem lifts from the jade within.
const SHUT = (deep: number, more: P = {}): P => ({ ...R(15, -7, 0, 0, -10, -14), ...L(-17, 7, 0, 22, 30, 26), ...T(-2, -17 - 4 * deep, 4, 0, 12 + 7 * deep, 10 + 5 * deep, 0, 14, 0.6), ...face(0, 2, 0), rhIn: 1, rhx: 11, rhy: 11, rhz: -9, re: -10, lhIn: 1, lhx: 13, lhy: -9, lhz: -12, le: -10, ...more });
const held3 = (deep: number, shake: number): Key3[] => [0, 3, 6, 9, 12].map((f) => at(f, SHUT(deep, { pz: -17 - 4 * deep - 0.9 * Math.sin((f / 12) * Math.PI) ** 2, py: shake * [0, 1, 0, -1, 0][f / 3] })));
const WIDE = (x: number, up: number, more: P = {}): P => ({ ...R(21, -9, 0, 0, -14, -14), ...L(-18, 8, 0, 20, 34, 26), ...T(x, -8, 0, 0, 0, -14, 0, 0, 0), ...face(0, 4, 0), rhIn: 1, rhx: 1, rhy: -29, rhz: up, re: 30, lhIn: 1, lhx: 1, lhy: 29, lhz: up, le: 30, ...more });
const THROWN: Key3[] = [
  at(0, SHUT(0.9)), at(3, SHUT(1.5, { px: -6 })),
  at(4, WIDE(5, 11)), at(5.5, WIDE(7, 14, { pz: -6, bend: -18 })), at(10, WIDE(6, 12)), at(15, WIDE(6, 11)),
];
const waitKeys = [0, 4, 8, 12, 16].map((f) => at(f, WIDE(6, 11 + 1.2 * Math.sin((f / 16) * Math.PI * 2), { pz: -8 - 0.6 * Math.sin((f / 16) * Math.PI * 2) })));
const HOMEWARD: Key3[] = [
  at(0, WIDE(6, 11)), at(5, WIDE(3, 13, { pz: -7, bend: -17 })), at(7, WIDE(4, 9, { rhx: 9, lhx: 9, pz: -9, bend: -8 })), at(16, WIDE(3, 8, { rhx: 10, lhx: 10, pz: -10, bend: -6 })),
  at(18, SHUT(1.1)), at(24, SHUT(0.9)), at(33, {}), at(35, {}),
];
// ---------------------------------------------------------------------------------------------
// HE IS STRUCK: no sound of him, no arms in the air; he gives way like a reed and is back. From before, from behind.
const HIT_F: Key3[] = [
  at(0, {}),
  at(1.5, R(18, -7, 3, -8, -8, -12), T(-12, -17, -16, -34, 2, -8, 6, 4), face(-12, -14, 8), rf(4, -17, -10, 0, 0), lf(12, 16, -12, 0, 0)),
  at(4, R(16, -7, 2, 0, -8, -12), T(-14, -20, -18, -30, 12, 2, 8, 12), face(-8, -6, 10), rf(6, -16, -12, 0, 0), lf(12, 14, -16, 0, 0)),
  at(8, T(-5, -18, 2, -14, 20, 14, 2, 16), face(0, 0, 4)), at(12, {}),
];
const HIT_B: Key3[] = [
  at(0, {}),
  at(1.5, T(8, -15, 12, 8, 14, -12, -4, 0), face(6, 18, -8), rf(12, -16, -14, 0, 0), lf(8, 18, -18, 0, 0)),
  at(4, T(9, -22, 14, 4, 34, 18, -6, 16), face(4, 2, -6), rf(18, -12, -18, 0, 0), lf(16, 12, -20, 0, 0)),
  at(8, T(2, -19, 8, -4, 26, 20, -2, 18), face(0, 0, -2)), at(12, {}),
];
/** HE FALLS, fifteen pictures a second: folded over the blow, one knee, one hand that looks for the floor; then forward, flat, the cloak over him. */
const HIPS = B.ankle + B.shank + B.thigh, FLAT: P = { ...L(-52, 4, 0, 0, 16, 10), ...R(-50, -4, 0, 0, -20, -10), lfz: 3, rfz: 3, lfp: 78, rfp: 78, ...T(-8, 7 - HIPS, 4, 4, 86, 2, 0, 0, 0), ...face(62, -4, 0), rhIn: 2, rhx: 46, rhy: -19, rhz: 3, re: 40, lhIn: 2, lhx: 20, lhy: 24, lhz: 3, le: 60 };
const FALLS: Key3[] = [
  at(0, {}),
  at(2, R(14, -7, 2, -6, -8, -12), T(-11, -14, -14, -24, 6, -8, 6, 2), face(-8, 10, 8), rf(4, -17, -10, 0, 0), lf(10, 15, -12, 0, 0)),
  at(10, R(16, -7, 0, 0, -8, -12), T(-7, -18, 4, 8, 26, 26, 0, 20), face(0, -24, -6), rf(8, 6, -20, 0, 0), lf(12, 2, -19, 0, 0)),
  at(20, R(16, -8, 0, 0, -8, -14), L(-26, 8, 0, 62, 20, 10), T(-9, -31, 2, 4, 26, 24, 2, 20), face(0, -30, -4), rf(12, -4, -24, 0, 0), lf(14, 6, -26, 0, 0)),
  at(28, R(14, -8, 0, 0, -8, -14), L(-28, 8, 0, 64, 20, 10), T(-8, -31.5, 2, 4, 32, 26, 4, 20), face(0, -34, -2), rf(13, -6, -24, 0, 0), lf(14, 6, -26, 0, 0)),
  at(36, { ...FLAT, ...L(-44, 6, 0, 0, 18, 10), ...R(-30, -6, 0, 0, -18, -14), lfz: 4, rfz: 2, lfp: 70, rfp: 62, px: -6, pz: 12 - HIPS, pitch: 72, faceTurn: 30 }),
  at(39, FLAT), at(41, { ...FLAT, pz: 8.4 - HIPS }), at(44, FLAT), at(58, FLAT), at(60, FLAT),
];
// ---------------------------------------------------------------------------------------------
// HIS ROLL, thirteen pictures (the game's: free_roll.gd): over the right shoulder, small as a ball, the cloak a black wheel round him; out of it in his own crouch.
type Foot = { own: readonly [number, number, number, number] } | { on: readonly [number, number, number] };
function tumbled(f: number, a: number, hips: readonly [number, number], bend: number, faced: number, l: Foot, r: Foot, hand: V3, free: V3): Key3 {
  const c = Math.cos(a * D), n = Math.sin(a * D), [px, z] = hips;
  const foot = (q: Foot, left: boolean): P => {
    const own = 'own' in q ? q.own : null, on = 'on' in q ? q.on : null, x = own ? px + own[0] * c - own[2] * n : on![0], y = own ? own[1] : on![1], up = own ? z - own[0] * n - own[2] * c - B.ankle : toes(Math.max(0, on![2])), tip = own ? a + own[3] : on![2] + (a > 180 ? 360 : 0), rise = own ? 58 - a : 0;
    return left ? { lfx: x, lfy: y - B.stance, lfz: up, lfp: tip, lft: 4, lk: 4, lkUp: rise } : { rfx: x, rfy: y + B.stance, rfz: up, rfp: tip, rft: -6, rk: -6, rkUp: rise };
  };
  return at(f, { px, py: 0, pz: z - HIPS, yaw: 10, twist: 10, pitch: a, bend, side: 0, roll: 0, hunch: 16, shrug: 1, faceTurn: 0, faceTilt: 0, faceUp: faced }, foot(l, true), foot(r, false), { rhIn: 0, rhx: hand[0], rhy: hand[1], rhz: hand[2], lhIn: 0, lhx: free[0], lhy: free[1], lhz: free[2], re: 10, le: 10 });
}
const SPUN = (q: P): P => ({ ...AF_REST, ...q, pitch: (q.pitch ?? AF_REST.pitch) + 360, faceUp: (q.faceUp ?? 0) - 360, lfp: (q.lfp ?? AF_REST.lfp) + 360, rfp: (q.rfp ?? 0) + 360 });
const ROLLS: Key3[] = [
  at(0, { px: 2, pz: -19, pitch: 30, bend: 24 }),
  tumbled(1.2, 62, [-2, 29], 20, -40, { own: [2, 4, 32, 50] }, { own: [-10, -4, 32, 50] }, [20, 4, -12], [18, -4, -16]),
  tumbled(2.4, 124, [-4, 30], 44, -170, { own: [12, 4, 25, 40] }, { own: [0, -4, 30, 46] }, [17, 6, -12], [15, -5, -14]),
  tumbled(3.6, 190, [5, 27], 56, -262, { own: [16, 4, 14, 20] }, { own: [11, -4, 18, 34] }, [15, 6, -12], [14, -5, -13]),
  tumbled(4.8, 250, [9, 15], 58, -318, { own: [14, 4, 18, 10] }, { own: [16, -4, 14, 20] }, [14, 5, -12], [13, -5, -12]),
  tumbled(6, 300, [6, 13], 50, -350, { own: [4, 5, 25, -6] }, { own: [2, -3, 14, 30] }, [15, 2, -12], [15, -2, -12]),
  tumbled(7.2, 338, [0, 20], 42, -364, { on: [-21, 5, 46] }, { on: [24, -6, 0] }, [18, -6, -12], [18, 6, -16]),
  at(9.4, SPUN({ pz: -22, pitch: 28, bend: 22 })), at(12, SPUN({})),
];
/** Out of the shadow where he comes up (his roll turned, Through Them): on one knee first, and he is in his guard. */
const RISES: Key3[] = [at(0, R(12, -6, 0, 0, -6, -10), L(-16, 7, 0, 20, 24, 20), T(0, -25, 4, 0, 26, 20, 0, 16), face(0, 0, 0), rf(14, -6, -18, 0, 0), lf(14, 8, -22, 0, 0)), at(8, {}), at(9, {})];

const step3 = (k: number): number => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); }, over = (t: number, a: number, b: number): number => step3((t / FR - a) / (b - a));
export const MOVES: Record<string, AfMove> = {
  tap1: move('tap1', 27, thenHome(K1, 4), { grip: [[0, 10, 20], [5, 100, 108], [6, 118, 126], [16, 116, 130], [24, 10, 20], [26, 10, 20]], hit: 6, home: true, fromStand: true, swept: [['r', 6, 7]] }),
  tap2: move('tap2', 25, thenHome(K2, 4), { grip: [[0, 116, 130], [3, 128, 126], [5, 130, 126], [7, 130, 114], [14, 130, 114], [22, 10, 20], [24, 10, 20]], hit: 4, home: true, swept: [['l', 4, 5]], after: { move: 'tap1', t: 12 * FR } }),
  tap3: move('tap3', 25, thenHome(K3, 4), { grip: [[0, 130, 114], [3, 130, 126], [5, 130, 128], [8, 118, 128], [14, 118, 128], [22, 10, 20], [24, 10, 20]], hit: 4, home: true, swept: [['r', 4, 4], ['r', 5, 5]], after: { move: 'tap2', t: 10 * FR } }),
  tap4: move('tap4', 35, thenHome(K4, 6, 10), { grip: [[0, 118, 128], [6, 130, 130], [22, 130, 130], [32, 10, 20], [34, 10, 20]], hit: 7, home: true, swept: [['r', 7, 7], ['l', 7, 7], ['r', 9, 11], ['l', 9, 11]], after: { move: 'tap3', t: 10 * FR } }),
  hold: move('hold', 4, SINKS, { grip: [[0, 10, 20], [3, 14, 20]], hit: 3, fromStand: true, sink: [0, 24, 52, 99], cape: (t) => ({ air: [-0.25, 0, 0.55 * over(t, 0, 2)], floats: 1.4 }) }),
  hold_end: move('hold_end', 31, BEHIND, { grip: [[0, 14, 20], [4, 14, 20], [5, 58, 62], [6, 102, 104], [7, 130, 130], [13, 130, 130], [15, 130, 104], [20, 130, 102], [28, 10, 20], [30, 10, 20]], hit: 7, home: true, sink: [99, 99, 99, 99, 50, 38, 20], swept: [['r', 14, 15]], cape: (t) => ({ air: [-0.5, 0, over(t, 3, 5) * 0.2 - 0.5 * over(t, 7, 9)] }) }),
  step_low: move('step_low', 3, cutOf(K1, 3), { hit: 1, sink: [26, 0, 30], swept: [['r', 1, 1]] }),
  step_over: move('step_over', 3, cutOf(K2, 3), { hit: 1, sink: [26, 0, 30], swept: [['l', 1, 1]] }),
  step_round: move('step_round', 3, cutOf(K3, 3), { hit: 1, sink: [30, 0, 36], swept: [['r', 1, 1]] }),
  step_up: move('step_up', 3, cutOf(K4, 4), { hit: 1, sink: [26, 0, 30], swept: [['r', 1, 1], ['l', 1, 1]] }),
  flick: move('flick', 22, FLICK, { grip: [[0, 128, 128], [1.5, 124, 124], [6, 14, 18], [20, 10, 20], [21, 10, 20]], hit: 6, home: true, sink: [30, 12] }),
  big_in: move('big_in', 24, [at(0, {}), at(5, SHUT(0.6)), at(7, SHUT(0.1)), at(15, SHUT(0)), at(23, SHUT(0))], { flush: [14, 14], fromStand: true, cape: (t) => ({ wrap: over(t, 1, 5), long: 1.12 - 0.1 * over(t, 2, 6), floats: 1 - 0.7 * over(t, 4, 9) }) }),
  big_1: move('big_1', 12, held3(0, 0), { loop: true, flush: [14, 14], cape: () => ({ wrap: 1, long: 1.02, floats: 0.3 }) }),
  big_2: move('big_2', 12, held3(0.45, 0), { loop: true, flush: [14, 14], cape: () => ({ wrap: 0.93, long: 1.0, floats: 1.2, lift: 0.3 }) }),
  big_3: move('big_3', 12, held3(0.9, 0.5), { loop: true, flush: [14, 14], cape: () => ({ wrap: 0.86, long: 1.0, floats: 2, lift: 0.75 }) }),
  big_walk: move('big_walk', 24, Array.from({ length: 13 }, (_, i) => at(i * 2, SHUT(0.4, { ...creep(i / 12, CREPT), pz: -19 - 0.8 * Math.cos((i / 6) * Math.PI * 2), yaw: -4 * Math.cos((i / 12) * Math.PI * 2) }))), { loop: true, flush: [14, 14], cape: () => ({ wrap: 0.95, long: 1.0, floats: 1.2, lift: 0.3 }) }),
  big_go: move('big_go', 16, THROWN, { hit: 4, flush: [26, 26], cape: (t) => ({ wrap: 0.86 * (1 - over(t, 3, 3.6)), lift: 0.75 * (1 - over(t, 3, 4)), open: over(t, 3, 4), long: 1.05 }) }),
  big_wait: move('big_wait', 16, waitKeys, { loop: true, flush: [26, 26], cape: () => ({ open: 1, long: 1.05 }) }),
  big_end: move('big_end', 36, HOMEWARD, { hit: 7, home: true, flush: [22, 22], cape: (t) => ({ open: 1 - over(t, 15.5, 17.5), wrap: over(t, 16, 18) * (1 - over(t, 25, 33)), long: 1.05 }) }),
  struck_f: move('struck_f', 13, HIT_F, { flush: [20, 20], home: true, fromStand: true }),
  struck_b: move('struck_b', 13, HIT_B, { flush: [20, 20], home: true, fromStand: true }),
  fall: move('fall', 31, FALLS, { flush: [14, 14], fps: 15, fromStand: true, cape: () => ({ air: [-0.12, 0, 0], long: 1.1, floats: 0.2 }) }),
  roll: move('roll', 13, ROLLS, { flush: [12, 12], home: true, fromStand: true, gone: (t) => t * 170, cape: () => ({ long: 0.95, floats: 0.3 }) }),
  rise: move('rise', 10, RISES, { flush: [14, 14], home: true, sink: [60, 42, 24, 10, 2] }),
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
/** A blade `deg` off the forearm that ends in the fist (`arm`: from elbow to fist), to the side it stands off it. */
const turned = (w: V3, arm: V3, deg: number): V3 => { const off = norm(sub(w, mul(arm, dot(w, arm))), [0, 0, -1]); return add(mul(arm, -Math.cos(deg * D)), mul(off, Math.sin(deg * D))); };
const told = (w: V3): [number, number] => [Math.atan2(w[1], w[0]) / D, Math.asin(Math.max(-1, Math.min(1, w[2]))) / D];
const KEPT = new Map<string, { s: Skeleton; q: Posed }>();
export function posed(m: AfMove, t: number): { s: Skeleton; q: Posed } {
  const key = `${m.name}|${Math.round(t * 480)}`;
  let r = KEPT.get(key);
  if (!r) {
    const q = bonesAt(m.keys, m.rest, t), s = solve(B, q);
    if (m.flush) { const r = flush(q, false, m.flush[0]), l = flush(q, true, m.flush[1]); q.wAz = r.az; q.wEl = r.el; q.pAz = l.az; q.pEl = l.el; }
    else [q.wAz, q.wEl] = told(held(heading(q.wAz, q.wEl), norm(sub(s.handR, s.elbowR))));
    if (!m.flush) [q.pAz, q.pEl] = told(held(heading(q.pAz, q.pEl), norm(sub(s.handL, s.elbowL))));
    if (m.grip) {
      const G = m.grip, f = t * 30;
      let i = 0;
      while (i < G.length - 2 && f >= G[i + 1][0]) i++;
      const u = Math.max(0, Math.min(1, (f - G[i][0]) / (G[i + 1][0] - G[i][0])));
      [q.wAz, q.wEl] = told(turned(heading(q.wAz, q.wEl), norm(sub(s.handR, s.elbowR)), G[i][1] + (G[i + 1][1] - G[i][1]) * u));
      [q.pAz, q.pEl] = told(turned(heading(q.pAz, q.pEl), norm(sub(s.handL, s.elbowL)), G[i][2] + (G[i + 1][2] - G[i][2]) * u));
    }
    KEPT.set(key, (r = { q, s }));
  }
  return r;
}
