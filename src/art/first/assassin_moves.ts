// THE ASSASSIN'S BLOWS, DRAWN ANEW (heroesfirst): keys on his new bones, thirty pictures a second. x is the way he faces, y his left, z up; one dot of
// the picture is one length. STILL, THEN SUDDEN: a blow is one picture long; what one sees between two blows is where the last one left him, drawn back for
// the next. His daggers are held point down, out of the bottom of the fist, and every blow is one that such a hold is good for:
//   ONE    the BACK OF THE HAND: his back half turned to them, the right fist at his left shoulder; the whole of him unwinds and the point goes round before him at the throat
//   TWO    THE NAIL: the left comes over from behind his ear and down through the collar bone, all his weight falls after it, till he is folded over his front knee
//   THREE  THROUGH THEM: off all fours, flat over the floor, both edges laid out; he lands beyond, low as a cat, one fist out over the stone, the other blade still high behind him
import { UNITS_PER_TILE } from '../moves3';
import { add, bonesAt, cross, dot, elbowFor, heading, mul, norm, solve, sub } from '../skeleton';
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
/** A key he flows through (`flow`): his hips are there first, then his chest, his shoulders' hands a little after it: so many pictures before and after. */
interface Flow extends Key3 { flow?: number }
const LEAD: Partial<Record<(typeof FIELDS)[number], number>> = { px: -1, py: -1, pz: -1, yaw: -1, pitch: -0.7, twist: -0.45, bend: -0.45, side: -0.45, hunch: -0.45, lhx: 0.3, lhy: 0.3, lhz: 0.3, rhx: 0.3, rhy: 0.3, rhz: 0.3, wAz: 0.5, wEl: 0.5, pAz: 0.5, pEl: 0.5 };
/** One curve through every key, never past one. `going`: how fast each thing goes as it begins (a second). */
export function smooth(keys: readonly Flow[], rest: Bones, round = false, going?: Record<string, number>): Key3[] {
  const Q = keys.map((k) => {
    const q = { ...rest, ...k.pose } as Bones, s = solve(B, q as Posed), a = sub(s.handR, s.shoulderR), c = sub(s.handL, s.shoulderL);
    return { ...q, rhIn: 1 as const, rhx: a[0], rhy: a[1], rhz: a[2], lhIn: 1 as const, lhx: c[0], lhy: c[1], lhz: c[2] } as Bones & Record<string, number>;
  });
  const n = Q.length, tan: Record<string, number[]> = {}, whens: Record<string, number[]> = {};
  for (const f of FIELDS) {
    const when = (whens[f] = keys.map((k) => k.at + (k.flow ?? 0) * (LEAD[f] ?? 0) * FR)), y = Q.map((p) => (p[f] as number) ?? 0), d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, when[i + 1] - when[i]));
    const ends = round ? (d[0] * d[n - 2] <= 0 ? 0 : (d[0] + d[n - 2]) / 2) : 0;
    const m = y.map((_, i) => (i === 0 && going ? going[f] : i === 0 || i === n - 1 ? ends : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
      if (i === 0 && going) { const k = Math.abs(d[0]) * 3; if (m[1] * d[0] < 0) m[1] = 0; else if (Math.abs(m[1]) > k) m[1] = Math.sign(m[1]) * k; continue; }
      if (Math.abs(d[i]) < 1e-9) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], r = a * a + b * b;
      if (r > 9) { const u = 3 / Math.sqrt(r); m[i] = u * a * d[i]; m[i + 1] = u * b * d[i]; }
    }
    tan[f] = m;
  }
  const end = keys[n - 1].at, N = Math.round(end * 120);
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = (i / N) * end;
    let near = 0;
    while (near < n - 2 && t >= keys[near + 1].at) near++;
    const q = { ...Q[near] } as Bones & Record<string, number>;
    for (const f of FIELDS) {
      const when = whens[f];
      let j = 0;
      while (j < n - 2 && t >= when[j + 1]) j++;
      const h = when[j + 1] - when[j], u = Math.max(0, Math.min(1, (t - when[j]) / h)), u2 = u * u, u3 = u2 * u;
      q[f] = (2 * u3 - 3 * u2 + 1) * ((Q[j][f] as number) ?? 0) + (u3 - 2 * u2 + u) * h * tan[f][j] + (-2 * u3 + 3 * u2) * ((Q[j + 1][f] as number) ?? 0) + (u3 - u2) * h * tan[f][j + 1];
    }
    return { at: t, pose: q, ease: 'lin' } as Key3;
  });
}
/** NO ELBOW JUMPS: where a hand goes past his shoulder the elbow would turn over from one picture to the next; here each goes the way its own pictures before and after have it, round and even, but for the
 *  strikes (`cuts`: the pictures a strike ends in), which part it. */
export function eased(keys: Key3[], rest: Bones, cuts: readonly number[] = [], wide = 2.6): Key3[] {
  const n = keys.length - 1, Q = keys.map((k) => ({ ...rest, ...k.pose }) as Bones), S = Q.map((q) => solve(B, q as Posed)), passes = Math.round(2 * (wide * 4) ** 2);
  // (between two keys it is parted where a strike goes)
  const parted = keys.map((k, i) => i > 0 && cuts.some((c) => k.at > (c - 1) * FR + 1e-6 && k.at < c * FR + 1e-6));
  // (told as an angle round the line from the shoulder to the hand, from a mark that is carried along with that line)
  const turnsFor = (left: boolean): number[] => {
    const E = S.map((s) => sub(left ? s.elbowL : s.elbowR, left ? s.shoulderL : s.shoulderR)), A = S.map((s) => norm(sub(left ? s.handL : s.handR, left ? s.shoulderL : s.shoulderR), [0, 0, -1]));
    const flat = (v: V3, a: V3): V3 => sub(v, mul(a, dot(v, a))), U: V3[] = [];
    let u = norm(flat(E[0], A[0]), [0, 0, -1]), had = 0;
    let F = E.map((e, i) => { u = norm(flat(u, A[i]), [0, 0, -1]); U.push(u); const f = Math.atan2(dot(cross(u, e), A[i]), dot(u, e)); had = i ? f - 2 * Math.PI * Math.round((f - had) / (2 * Math.PI)) : f; return had; });
    for (let r = 0; r < passes; r++) F = F.map((e, i) => (i === 0 || i === n ? e : ((parted[i] ? e : F[i - 1]) + 2 * e + (parted[i + 1] ? e : F[i + 1])) / 4));
    let near = left ? Q[0].le : Q[0].re;
    return Q.map((q, i) => (near = elbowFor(B, q as Posed, left, add(mul(U[i], Math.cos(F[i])), mul(cross(A[i], U[i]), Math.sin(F[i]))), near)));
  };
  const l = turnsFor(true), r = turnsFor(false);
  return keys.map((k, i) => ({ ...k, pose: { ...k.pose, le: l[i], re: r[i] } }));
}
const JOINTS = ['pelvis', 'neck', 'head', 'elbowL', 'elbowR', 'handL', 'handR', 'kneeL', 'kneeR', 'heelL', 'heelR', 'toeL', 'toeR'] as const;
/** EVEN: between two strikes the same way is gone in the same time, but so told that what is fastest in him goes evenly: slow out of the one, one speed, slow into the other (`soft`: over how many pictures).
 *  `parts`: [from, to] in pictures. */
export function even(keys: Key3[], rest: Bones, parts: readonly (readonly [number, number, number?])[], soft = 1.6): Key3[] {
  const out = [...keys.filter((k) => !parts.some(([a, b]) => k.at > a * FR + 1e-6 && k.at < b * FR - 1e-6))];
  for (const [a, b, own] of parts) {
    const N = Math.round((b - a) * 4), S = Array.from({ length: N + 1 }, (_, i) => solve(B, bonesAt(keys, rest, (a + i / 4) * FR))), way = [0];
    for (let i = 1; i <= N; i++) way.push(way[i - 1] + Math.max(...JOINTS.map((j) => { const d = sub(S[i][j] as V3, S[i - 1][j] as V3); return Math.hypot(d[0], d[1], d[2]); })) + 0.02);
    // (how far he is at each moment: speed up over `soft`, even, and down again)
    const s = Math.min(own ?? soft, (b - a) / 2), v = 1 / (b - a - s), far = (f: number): number => (f < s ? (v * f * f) / (2 * s) : f > b - a - s ? 1 - (v * (b - a - f) ** 2) / (2 * s) : v * (f - s / 2));
    for (let i = 1; i < (b - a) * 4; i++) {
      const want = far(i / 4) * way[N]; let j = 0;
      while (j < N - 1 && way[j + 1] < want) j++;
      const u = (want - way[j]) / (way[j + 1] - way[j]);
      const q = bonesAt(keys, rest, (a + (j + u) / 4) * FR), el = (left: boolean): V3 => { const s = S[j], z = S[j + 1], p = sub(left ? s.elbowL : s.elbowR, left ? s.shoulderL : s.shoulderR), o = sub(left ? z.elbowL : z.elbowR, left ? z.shoulderL : z.shoulderR); return add(mul(p, 1 - u), mul(o, u)); };
      out.push({ at: (a + i / 4) * FR, pose: { ...q, le: elbowFor(B, q, true, el(true), q.le), re: elbowFor(B, q, false, el(false), q.re) } as unknown as P, ease: 'lin' } as Key3);
    }
  }
  return out.sort((x, y) => x.at - y.at);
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
const move = (name: string, frames: number, keys: Flow[], more: Partial<AfMove> & { cuts?: readonly number[] } = {}): AfMove => { const k = smooth(keys, AF_REST, more.loop); return { name, frames, fps: 30, rest: AF_REST, ...more, keys: more.loop || !more.cuts ? k : eased(k, AF_REST, more.cuts) }; };
const evened = (m: AfMove, parts: readonly (readonly [number, number, number?])[]): AfMove => ({ ...m, keys: even(m.keys, AF_REST, parts) });
const last = (k: Key3[]): P => k[k.length - 1].pose;

// ---------------------------------------------------------------------------------------------
// STAB, FOUR (the owner's pick): three cuts, right, left, right in a blink, then both daggers driven in together and ripped apart.
// STILL, THEN SUDDEN: the cut itself is one picture. Into it and out of it he FLOWS: the four are one curve (`COMBO`, in pictures from the first touch, a hit at 5, 14, 23 and 37), so that out of each he pours
// straight into the wind-up of the next; the lists of the game are pieces of it, and where nobody asks for more he flows home instead.
// ONE: his back half turned, the right fist at his left shoulder; all of him unwinds, a long lunge, and the edge goes round before him, level. Wide and flat as a black shape.
const W1: P = Object.assign({}, R(8, -6, 1, 0, 8, 4), L(-25, 9, 0, 16, 40, 34), T(-14, -21, 46, 29, 20, 16, 0, 14), face(0, 0, 0), rf(2, 20, 2, 178, 6), lf(8, 14, -17, 172, -16));
const H1: P = Object.assign({}, R(49, -6, 0, 0, -2, -8), L(-29, 9, 0, 52, 30, 20), T(34, -22, -12, -18, 28, 10, 0, 6), face(0, 0, 0), rf(31, -1, 2, -14, 2), lf(-12, 21, -12, 150, -6));
const E1: P = Object.assign({}, R(49, -6, 0, 0, -2, -8), L(-29, 9, 0, 58, 24, 16), T(30, -25, -46, -38, 26, 10, -6, 6), face(0, 0, 4), rf(2, -30, 6, -138, 10), lf(-8, 25, -6, 138, 2));
// TWO: the left foot passes, the left comes down slantwise from behind his ear across their ribs to his own right hip; he is folded over his knee. Low and round.
const W2: P = Object.assign({}, R(11, -6, 0, 0, -8, -12), L(-31, 8, 0, 44, 20, 14), T(-2, -18, -38, -28, 9, 0, -6, 3, 0), face(0, 0, 0), rf(9, -27, -4, -150, -14), lf(-16, 21, -1, 163, 12, -3));
const H2: P = Object.assign({}, L(46, 5, 0, 0, 4, 12), R(-4, -6, 0, 52, -14, -10), T(26, -25, 26, 22, 36, 18, 4, 8), face(0, 4, 0), lf(27, -2, -2, 20, -18), rf(-22, -14, -4, -152, 4));
const E2: P = Object.assign({}, L(46, 5, 0, 0, 4, 12), R(-4, -6, 0, 60, -12, -8), T(30, -31, 46, 34, 42, 26, 8, 14), face(0, 8, 0), lf(12, -21, -13, -96, -14), rf(-26, -12, 4, -164, 14));
// THREE: he comes up out of it: the right foot passes, the right rips upward from his hip and ends high before him, the blade clear of his head. Long and steep, from the back heel to the fist.
const W3: P = Object.assign({}, L(4, 5, 0, 0, 8, 16), R(-22, -6, 0, 44, -14, -12), T(-6, -33, 38, 27, 40, 28, 4, 16), face(0, 6, 0), rf(-25, -11, -3, -166, -4), lf(12, -14, -13, -70, -10));
const H3: P = Object.assign({}, R(43, -5, 0, 0, -4, -10), L(-6, 5, 0, 50, 22, 14), T(24, -15, 6, 10, 14, 2, 0, 0, 0), face(0, 4, 0), rf(27, 2, 8, 20, 14), lf(-12, 20, -14, 156, -16));
const E3: P = Object.assign({}, R(43, -5, 0, 0, -4, -10), L(-6, 5, 0, 62, 20, 12), T(29, -9, 14, 14, 4, -8, -4, 0, 0), face(0, 10, 0), rf(21, -20, 12, -58, 30), lf(-10, 21, -19, 150, -24));
// FOUR: first a breath: he sinks lower than in any of them, and both blades turn over and lie back along his arms. Then both arms far behind him like folded wings, all of him on the back foot; then one straight
// line from the back heel to the two points, in together; and ripped apart.
const B4: P = Object.assign({}, R(14, -7, 0, 0, -6, -16), L(-26, 7, 0, 30, 26, 22), T(-4, -34, 8, 8, 17, 12, 0, 12), face(0, -2, 0), rf(4, -22, -17, -100, 45), lf(-3, 22, -20, 110, 20));
const W4: P = Object.assign({}, R(-2, -7, 0, 0, -6, -14), L(-36, 7, 0, 22, 26, 22), T(-27, -31, 4, 0, 8, -4, 0, 0, 0), face(0, 2, 0), rf(-14, -22, -16, -140, -12), lf(-13, 23, -17, 138, -14));
const H4: P = Object.assign({}, R(48, -6, 0, 0, -4, -8), L(-34, 7, 0, 64, 12, 8), T(26, -27, 0, 0, 44, 8, 0, 4), face(0, 14, 0), rf(25, 6, 2, 2, -2, 26), lf(25, -6, 2, -2, -2, 26));
const E4: P = Object.assign({}, R(48, -6, 0, 0, -4, -8), L(-32, 7, 0, 68, 10, 6), T(29, -28, 0, 0, 46, 9, 0, 6), face(0, 15, 0), rf(23, 6, -1, 2, -6, 26), lf(23, -6, -1, -2, -6, 26));
const A4: P = Object.assign({}, R(48, -6, 0, 0, -4, -8), L(-32, 7, 0, 60, 12, 8), T(20, -19, 0, 0, 12, -14, 0, 0, 0), face(0, 6, 0), rf(4, -30, 4, -96, 8), lf(4, 30, 4, 96, 8));
const S4: P = Object.assign({}, R(46, -6, 0, 0, -4, -8), L(-31, 7, 0, 52, 14, 10), T(14, -23, 0, 0, 18, -6, 0, 4, 0), face(0, 3, 0), rf(-5, -28, -6, -116, -6), lf(-5, 28, -6, 116, -6));
/** A pose with its hands told from its shoulders. */
function standingHands(q: Bones): Bones { const s = solve(B, q as Posed), a = sub(s.handR, s.shoulderR), c = sub(s.handL, s.shoulderL); return { ...q, rhIn: 1, rhx: a[0], rhy: a[1], rhz: a[2], lhIn: 1, lhx: c[0], lhy: c[1], lhz: c[2] }; }
/** So much of the way from one pose to another, the hands told from their shoulders. */
const mixed = (a: P, b: P, u: number): P => { const o: Record<string, number> = { rhIn: 1, lhIn: 1 }, x = standingHands({ ...AF_REST, ...a } as Bones) as unknown as Record<string, unknown>, y = standingHands({ ...AF_REST, ...b } as Bones) as unknown as Record<string, unknown>; for (const f of FIELDS) o[f] = (Number(x[f] ?? 0)) * (1 - u) + Number(y[f] ?? 0) * u; return o as P; };
const by = (f: number, pose: P, flow = 0): Flow => ({ at: f * FR, pose, flow });
/** Where each of the four begins in the one curve, where it hits. */
export const COMBO = { from: [0, 11, 20, 31], hits: [5, 14, 23, 37], ends: 62 } as const;
const WHOLE_: Flow[] = [by(0, {}), by(4, W1, 0.3), by(5, H1), by(6.4, mixed(H1, E1, 0.2)), by(13, W2, 0.35), by(14, mixed(H2, E2, 0.5)), by(16, E2), by(22, W3, 0.35), by(23, mixed(H3, E3, 0.45)), by(25, E3), by(31, B4, 0.6), by(36, W4, 0.1), by(37, H4), by(38.6, E4), by(41, A4), by(46, S4, 1), by(62, {})];
/** A foot that is drawn back is lifted: which, from which picture to which, how high. */
const LIFTS: readonly (readonly ['l' | 'r', number, number, number])[] = [['r', 7, 12.5, 4], ['l', 16, 20.5, 4], ['r', 17.5, 21.5, 2], ['l', 25, 29, 3], ['r', 27, 35, 4], ['r', 46, 60, 3], ['l', 50, 62, 2]];
const lifted = (k: Key3[], from = 0): Key3[] => k.map((q) => { const f = q.at / FR + from, p = { ...q.pose } as P; for (const [w, a, b, h] of LIFTS) if (f > a && f < b) { const z = h * Math.sin((Math.PI * (f - a)) / (b - a)) ** 2; if (w === 'r') p.rfz = (p.rfz ?? 0) + z; else p.lfz = (p.lfz ?? 0) + z; } return { ...q, pose: p }; });
const ONE = even(eased(lifted(smooth(WHOLE_, AF_REST)), AF_REST, [5, 14, 23, 37, 40, 41]), AF_REST, [[0, 4, 0.5], [5, 13, 0.5], [14, 22], [23, 36, 0.6], [41, 62]], 0.9);
/** The pieces: from picture `a` to `b` of it, its first picture at 0. */
const cut = (a: number, b: number): Key3[] => ONE.slice(Math.round(a * 4), Math.round(b * 4) + 1).map((k) => ({ ...k, at: k.at - a * FR }));
/** Nobody asked for the next: as fast as he was going he sinks on a little into where he was headed, and from there home into his guard, without a stop. */
function homeFrom(k: number, toward: P): { keys: Key3[]; frames: number } {
  const a = COMBO.from[k], b = COMBO.from[k + 1], had = cut(a, b), q = had[had.length - 1].pose as Record<string, number>, w = had[had.length - 2].pose as Record<string, number>, going: Record<string, number> = {};
  for (const f of FIELDS) going[f] = ((q[f] ?? 0) - (w[f] ?? 0)) * 120;
  const g = standingHands(AF_REST), rest = { ...AF_REST, ...g }, on = smooth([at(0, q as P), { at: 6 * FR, pose: mixed(toward, {}, 0.6) }, at(15.4, rest)], AF_REST, false, going);
  return { keys: [...had.slice(0, -1), ...eased(on, AF_REST, [], 6).map((z) => ({ ...z, at: z.at + (b - a) * FR }))], frames: b - a + 16 };
}
/** HOW THE BLADES TURN IN HIS HANDS all along it: [picture, right, left] (`grip` below). */
const TURNS: readonly (readonly [number, number, number])[] = [[0, 10, 20], [4, 112, 120], [5, 118, 126], [9, 118, 130], [13, 128, 126], [14, 130, 126], [16, 130, 114], [22, 130, 126], [23, 130, 128], [25, 118, 128], [29, 80, 80], [31.5, 80, 80], [35.5, 130, 130], [47, 130, 130], [59, 10, 20], [62, 10, 20]];
const between = (G: readonly (readonly [number, number, number])[], f: number): [number, number] => { let i = 0; while (i < G.length - 2 && f >= G[i + 1][0]) i++; const u = Math.max(0, Math.min(1, (f - G[i][0]) / (G[i + 1][0] - G[i][0]))); return [G[i][1] + (G[i + 1][1] - G[i][1]) * u, G[i][2] + (G[i + 1][2] - G[i][2]) * u]; };
const turnsOf = (k: number, frames: number): [number, number, number][] => { const a = COMBO.from[k], b = COMBO.from[k + 1] ?? COMBO.ends, e = between(TURNS, b), n = frames - 1 - (b - a); return Array.from({ length: frames }, (_, i) => { if (i <= b - a) { const [r, l] = between(TURNS, a + i); return [i, r, l]; } const u = Math.min(1, (i - (b - a)) / Math.max(1, n - 1)), s = u * u * (3 - 2 * u); return [i, e[0] + (10 - e[0]) * s, e[1] + (20 - e[1]) * s]; }); };
/** One of the four as the game shows it: its piece of the curve, and home. */
const stab = (k: number, toward: P, more: Partial<AfMove>): AfMove => {
  const h = k < 3 ? homeFrom(k, toward) : { keys: cut(COMBO.from[3], COMBO.ends), frames: COMBO.ends - COMBO.from[3] + 1 };
  return { name: `tap${k + 1}`, fps: 30, rest: AF_REST, home: true, hit: COMBO.hits[k] - COMBO.from[k], grip: turnsOf(k, h.frames), ...(k ? { after: { move: `tap${k}`, t: (COMBO.from[k] - COMBO.from[k - 1]) * FR } } : { fromStand: true }), ...h, ...more };
};
/** HE TAPS AGAIN SO LATE THAT HE STANDS IN HIS GUARD: the wind-up of the second, the third, the fourth out of there. */
const late = (k: number, w: P, u: number): AfMove => { const n = COMBO.hits[k] - COMBO.from[k], [r, l] = between(TURNS, COMBO.hits[k] - 1), m = move(`in${k + 1}`, n, [at(0, {}), at(n - 1, mixed({}, w, u))], { fromStand: true, grip: [[0, 10, 20], [n - 1, 10 + (r - 10) * u, 20 + (l - 20) * u]] }); return { ...m, keys: even(eased(m.keys, AF_REST, [], 4), AF_REST, [[0, n - 1]], 0.5) }; };
// ---------------------------------------------------------------------------------------------
// DEATHBLOW: THROUGH THE SHADOW. `hold`: he lets himself fall straight down into his own shadow, no leap, the points of the cloak last. (It darts along the floor: godot/scripts/first/assassin.gd.)
const SINKS: Key3[] = [
  at(0, {}),
  at(1, R(12, -6, 0, 0, -6, -10), L(-16, 7, 0, 20, 24, 20), T(-1, -24, 4, 0, 14, 8, 0, 12), face(0, -6, 0), rf(10, -10, -20, -60, -20), lf(10, 10, -20, 60, -20)),
  at(4, R(10, -6, 0, 0, -6, -10), L(-12, 7, 0, 20, 24, 20), T(0, -20, 0, 0, 4, 2, 0, 6), face(0, -10, 0), rf(4, -8, -25, -80, -20), lf(4, 8, -25, 80, -20)),
];
// `hold_end`: he stands up out of it close behind them, and as he is up the blade is in: the right from under, the left across before their throat. Tall, narrow, quite still; then he draws it out.
const BEHIND: Flow[] = [
  at(0, R(-14, -6, 0, 20, -20, -14), L(10, 5, 0, 0, 2, 8), T(-10, -30, 10, 10, 26, 22, 0, 12), face(0, 0, 0), rf(16, 4, -16, 20, 0), lf(14, 4, -12, -60, -10)),
  at(1, R(-14, -6, 0, 20, -20, -14), L(10, 5, 0, 0, 2, 8), T(-10, -30, 10, 10, 26, 22, 0, 12), face(0, 0, 0), rf(16, 4, -16, 20, 0), lf(14, 4, -12, -60, -10)),
  at(6, R(-17, -6, 0, 24, -20, -14), L(12, 5, 0, 0, 2, 8), T(-16, -24, -44, -32, 16, 14, 0, 8), face(0, 2, 0), rf(-20, -12, -15, -164, -24), lf(18, 6, -7, -60, 0)),
  at(7, R(-22, -6, 0, 56, -12, -8), L(17, 5, 0, 0, 0, 6), T(0, -4, 26, 22, 14, -2, 0, 0, 0), face(0, -8, 0), rf(23, -4, -7, -4, 14), lf(19, 4, -18, 20, -20, -14)),
  at(8.5, R(-22, -6, 0, 60, -12, -8), L(17, 5, 0, 0, 0, 6), T(3, -2, 30, 24, 13, -4, 0, 0, 0), face(0, -10, 0), rf(24, -4, -3, -6, 16), lf(19, 4, -18, 20, -20, -14)),
  // (he leans on it, and gives in his knee, as long as it is in; then draws it out, round his own side, and goes home on the same way)
  at(13.4, R(-22, -6, 0, 60, -12, -8), L(17, 5, 0, 0, 0, 6), T(6, -6.5, 22, 15, 19, 2, 0, 3, 0), face(0, -7, 0), rf(21, -5, -7, -8, 10), lf(19, 4, -18, 20, -20, -14)),
  { ...at(19, R(-22, -6, 0, 44, -14, -10), L(18, 5, 0, 0, 2, 8), T(-5, -13, -30, -24, 14, 4, 0, 4, 0), face(0, -6, 0), rf(-2, -24, -18, -110, -30), lf(8, 19, -6, 104, 0)), flow: 1 },
  { ...at(21.6, R(-18, -6, 0, 32, -12, -12), L(6, 6, 0, 4, 8, 14), T(-7, -16, -32, -24, 16, 8, 0, 8, 0.2), face(0, -5, 0), rf(-2, -22, -20, -140, -35), lf(6, 20, -19, 108, -30)), flow: 0.6 },
  at(30, {}),
];
/** FROM ONE TO THE NEXT (marks to spare): a tenth of a second each. Half out of the shadow, the cut, and back into it: each of the four is the end of one of his stabs. */
const cutOf = (from: P, to: P, on: P): Key3[] => [at(0, from), at(1, to), at(3, mixed(to, on, 0.3))];
/** ALL OF THEM PAID: he stands up beyond them, his back to them, tall, both blades low; one turn of the wrists flicks them clean; then down into his guard. */
const FLICK: Key3[] = [
  at(0, R(10, -6, 0, 0, -8, -10), L(-14, 6, 0, 20, 24, 20), T(0, -24, 0, 0, 22, 16, 0, 12), face(0, -4, 0), rf(8, -12, -22, -120, -30), lf(8, 12, -22, 120, -30)),
  at(4, R(8, -5, 0, 0, -10, -8), L(-9, 5, 0, 8, 22, 16), T(0, -5, 4, 0, 2, 2, 0, 6, 0), face(0, -14, 0), rf(10, -12, -22, 150, -20), lf(10, 12, -22, -150, -20)),
  at(6, R(8, -5, 0, 0, -10, -8), L(-9, 5, 0, 8, 22, 16), T(0, -3, 4, 0, -2, -2, 0, 4, 0), face(0, -18, 0), rf(-6, -23, -18, -130, -38), lf(-6, 23, -18, 130, -38)),
  at(12.5, R(8, -5, 0, 0, -10, -8), L(-9, 5, 0, 8, 22, 16), T(0, -6.5, 4, 0, 4, 3, 0, 7, 0), face(0, -10, 0), rf(-2, -20, -22, -134, -44), lf(-2, 20, -22, 134, -44)),
  at(20, {}), at(21, {}),
];
// ---------------------------------------------------------------------------------------------
// DAGGER STORM: OUT OF THE CLOAK. Held: the cloak is shut all round him, both fists crossed in it, he does not move; the longer, the lower he is wound and the more the hem lifts from the jade within.
const SHUT = (deep: number, more: P = {}): P => ({ ...R(15, -7, 0, 0, -10, -14), ...L(-17, 7, 0, 22, 30, 26), ...T(-2, -17 - 4 * deep, 4, 0, 12 + 7 * deep, 10 + 5 * deep, 0, 14, 0.6), ...face(0, 2, 0), rhIn: 1, rhx: 11, rhy: 11, rhz: -9, re: -10, lhIn: 1, lhx: 13, lhy: -9, lhz: -12, le: -10, ...more });
const held3 = (deep: number, shake: number): Key3[] => [0, 3, 6, 9, 12].map((f) => at(f, SHUT(deep, { pz: -17 - 4 * deep - 0.9 * Math.sin((f / 12) * Math.PI) ** 2, py: shake * [0, 1, 0, -1, 0][f / 3] })));
const WIDE = (x: number, up: number, more: P = {}): P => ({ ...R(21, -9, 0, 0, -14, -14), ...L(-18, 8, 0, 20, 34, 26), ...T(x, -8, 0, 0, 0, -14, 0, 0, 0), ...face(0, 4, 0), rhIn: 1, rhx: 1, rhy: -29, rhz: up, re: 30, lhIn: 1, lhx: 1, lhy: 29, lhz: up, le: 30, ...more });
// THE BODY DOES THE WORK: coiled in the cloak; then hips and shoulder go through and the arms swing after them, forward and out; and while the daggers are out he sinks and draws back, the cloak billows and falls.
const arms = (rx: number, ry: number, rz: number, lx: number, ly: number, lz: number): P => ({ rhx: rx, rhy: -ry, rhz: rz, lhx: lx, lhy: ly, lhz: lz });
const DRAWN = WIDE(-4, 0, { pz: -19, yaw: 8, twist: 8, pitch: 15, bend: 4, hunch: 6, faceUp: -4, ...arms(0, 28, 1, 5, 28, 4) });
const THROWN: Flow[] = [
  at(0, SHUT(0.9)), at(3, SHUT(1.5, { px: -8, yaw: 16, twist: 11, pz: -25 })),
  at(4, WIDE(9, 8, { pz: -12, yaw: -12, twist: -16, pitch: 16, bend: -2, ...arms(21, 20, 5, 12, 25, 3) })),
  { ...at(7.4, WIDE(13, 13, { pz: -7, yaw: -8, twist: -6, pitch: 5, bend: -18, ...arms(2, 29, 11, -3, 29, 11) })), flow: 0.5 },
  { ...at(11, WIDE(5, 9, { pz: -12, yaw: 2, twist: 2, pitch: 6, bend: -10, ...arms(-5, 28, 8, -3, 28, 9) })), flow: 0.6 },
  at(16, DRAWN),
];
// (he keeps the line taut: his weight goes from one foot to the other)
const waitKeys: Key3[] = [
  at(0, DRAWN), at(5, WIDE(-7, 0, { pz: -22, yaw: 13, twist: 13, pitch: 17, bend: 7, hunch: 8, faceUp: -4, ...arms(4, 28, -3, 0, 28, 8) })),
  at(11, WIDE(-1, 0, { pz: -17, yaw: 3, twist: 2, pitch: 12, bend: 1, hunch: 4, faceUp: -2, ...arms(-3, 28, 5, 8, 27, 0) })), at(16, DRAWN),
];
// They come home: he gathers, and tears them loose with both arms; each that comes is caught by the cloth, which gives where it lands, and he with it; with the last he whips it shut.
const HOMEWARD: Flow[] = [
  at(0, DRAWN), at(4, WIDE(-6, 0, { pz: -23, yaw: 10, twist: 10, pitch: 22, bend: 9, hunch: 10, ...arms(12, 25, -2, 14, 25, 0) })),
  at(7, WIDE(1, 0, { pz: -12, yaw: 0, twist: -2, pitch: 2, bend: -14, ...arms(-5, 28, 9, -5, 28, 9) })),
  at(10, WIDE(2, 0, { pz: -13, yaw: -3, twist: -4, pitch: 5, bend: -8, ...arms(3, 29, 6, 4, 29, 6) })),
  at(12.4, WIDE(-3, 0, { pz: -16, yaw: 9, twist: 9, pitch: 10, bend: -2, ...arms(6, 28, 6, -4, 28, 3) })),
  at(15.4, WIDE(-4, 0, { pz: -16.5, yaw: -9, twist: -9, pitch: 11, bend: 0, ...arms(-4, 28, 2, 7, 28, 6) })),
  at(18.4, WIDE(-6, 0, { pz: -18, yaw: 9, twist: 8, pitch: 13, bend: 2, ...arms(8, 27, 5, -2, 28, 1) })),
  at(21.4, WIDE(-7, 0, { pz: -19, yaw: -6, twist: -7, pitch: 15, bend: 4, ...arms(-1, 28, 1, 12, 25, 4) })),
  at(26.4, SHUT(1.35, { px: -5 })), at(29, SHUT(0.9)), at(35, {}),
];
/** One even curve through so many points [picture, how much]. */
const along = (t: number, P: readonly (readonly [number, number])[]): number => { const f = t / FR; if (f <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (f <= P[i][0]) { const u = (f - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u * u * (3 - 2 * u); } return P[P.length - 1][1]; };
/** A dagger that flies into the cloth in picture `f`: it gives at once and swings back after. */
const gives = (t: number, f: number): number => { const a = t / FR - f; return a < 0 ? 0 : a < 1.2 ? a / 1.2 : Math.exp(-(a - 1.2) / 2.2) * Math.cos((a - 1.2) * 0.9); };
const CAUGHT: readonly (readonly [number, number, number])[] = [[11.2, 0.62, 0.45], [14.2, -0.6, 0.5], [17.2, 0.5, 0.6], [20.2, -0.55, 0.4], [22.2, 0.15, 0.5]];

// ---------------------------------------------------------------------------------------------
// HE IS STRUCK: no sound of him, no arms in the air; he gives way like a reed and is back. From before, from behind.
const HIT_F: Key3[] = [
  at(0, {}),
  at(3, R(20, -7, 2, -6, -8, -12), T(-10, -18, -8, -22, 8, -2, 5, 8), face(-10, -10, 7), lf(14, 15, -12, 0, 0), { rhIn: 2, rhx: 20, rhy: -10, rhz: 32, re: -10 }),
  at(6.5, R(19, -7, 1, 0, -8, -12), T(-12, -20.5, -9, -20, 14, 6, 6, 13), face(-7, -4, 8), lf(14, 14, -15, 0, 0), { rhIn: 2, rhx: 19, rhy: -10, rhz: 29, re: -10 }),
  at(12, {}),
];
const HIT_B: Key3[] = [
  at(0, {}),
  at(3, T(7, -17, 10, 0, 20, -2, -3, 6), face(5, 12, -6), lf(12, 16, -18, 0, 0), { rhIn: 2, rhx: 34, rhy: -8, rhz: 33, re: -10 }),
  at(6.5, T(8, -21, 10, 0, 32, 16, -5, 16), face(3, 2, -5), lf(14, 13, -20, 0, 0), { rhIn: 2, rhx: 35, rhy: -8, rhz: 26, re: -10 }),
  at(12, {}),
];
/** HE FALLS: folded over the blow, one knee, one hand that looks for the floor; then forward, flat, the cloak over him. */
const HIPS = B.ankle + B.shank + B.thigh, FLAT: P = { ...L(-52, 4, 0, 0, 16, 10), ...R(-50, -4, 0, 0, -20, -10), lfz: 3, rfz: 3, lfp: 78, rfp: 78, ...T(-8, 7 - HIPS, 4, 4, 86, 2, 0, 0, 0), ...face(62, -4, 0), rhIn: 2, rhx: 46, rhy: -19, rhz: 3, re: 40, lhIn: 2, lhx: 20, lhy: 24, lhz: 3, le: 60 };
const FALLS: Key3[] = [
  at(0, {}),
  at(4.5, R(16, -7, 2, -6, -8, -12), T(-10, -16, -8, -18, 12, 0, 5, 8), face(-8, 2, 7), rf(13, -11, -8, 0, 0), lf(15, 14, -11, 0, 0)),
  at(12, R(16, -7, 0, 0, -8, -12), T(-7, -18, 4, 8, 26, 26, 0, 20), face(0, -24, -6), rf(8, 6, -20, 0, 0), lf(12, 2, -19, 0, 0)),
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
  tap1: stab(0, W2, { swept: [['r', 5, 6]] }),
  tap2: stab(1, W3, { swept: [['l', 3, 4]] }),
  tap3: stab(2, B4, { swept: [['r', 3, 4]] }),
  tap4: stab(3, {}, { swept: [['r', 6, 6], ['l', 6, 6], ['r', 9, 10], ['l', 9, 10]] }),
  in2: late(1, W2, 0.36), in3: late(2, W3, 0.33), in4: late(3, W4, 0.52),
  hold: move('hold', 4, SINKS, { grip: [[0, 10, 20], [3, 14, 20]], hit: 3, fromStand: true, sink: [0, 24, 52, 99], cape: (t) => ({ air: [-0.25, 0, 0.55 * over(t, 0, 2)], floats: 1.4 }) }),
  hold_end: evened(move('hold_end', 31, BEHIND, { grip: [[0, 14, 20], [4, 14, 20], [5, 58, 62], [6, 102, 104], [7, 130, 130], [13, 130, 130], [17, 128, 104], [20, 120, 96], [29, 10, 20], [30, 10, 20]], hit: 7, home: true, cuts: [7, 15], sink: [99, 99, 99, 99, 50, 38, 20], cape: (t) => ({ air: [-0.5, 0, over(t, 3, 5) * 0.2 - 0.5 * over(t, 7, 9)] }) }), [[16, 30, 1.2]]),
  step_low: move('step_low', 3, cutOf(H1, E1, W2), { hit: 1, sink: [26, 0, 30], swept: [['r', 1, 1]] }),
  step_over: move('step_over', 3, cutOf(H2, E2, W3), { hit: 1, sink: [26, 0, 30], swept: [['l', 1, 1]] }),
  step_round: move('step_round', 3, cutOf(H3, E3, B4), { hit: 1, sink: [30, 0, 36], swept: [['r', 1, 1]] }),
  step_up: move('step_up', 3, cutOf(E4, A4, S4), { hit: 1, sink: [26, 0, 30], swept: [['r', 1, 1], ['l', 1, 1]] }),
  flick: move('flick', 22, FLICK, { grip: [[0, 128, 128], [1.5, 124, 124], [6, 14, 18], [20, 10, 20], [21, 10, 20]], hit: 6, home: true, sink: [30, 12] }),
  big_in: move('big_in', 24, [at(0, {}), at(5, SHUT(0.6)), at(8, SHUT(0.15)), at(13, SHUT(0.02, { pz: -15.2, hunch: 11 })), at(17.6, SHUT(0.14, { pz: -19.4, hunch: 16 })), at(23, SHUT(0))], { flush: [14, 14], fromStand: true, cape: (t) => ({ wrap: over(t, 1, 5), long: 1.12 - 0.1 * over(t, 2, 6), floats: 1 - 0.35 * over(t, 4, 9) }) }),
  big_1: move('big_1', 12, held3(0, 0), { loop: true, flush: [14, 14], cape: () => ({ wrap: 1, long: 1.02, floats: 0.65 }) }),
  big_2: move('big_2', 12, held3(0.45, 0), { loop: true, flush: [14, 14], cape: () => ({ wrap: 0.93, long: 1.0, floats: 1.2, lift: 0.3 }) }),
  big_3: move('big_3', 12, held3(0.9, 0.5), { loop: true, flush: [14, 14], cape: () => ({ wrap: 0.86, long: 1.0, floats: 2, lift: 0.75 }) }),
  big_walk: move('big_walk', 24, Array.from({ length: 13 }, (_, i) => at(i * 2, SHUT(0.4, { ...creep(i / 12, CREPT), pz: -19 - 0.8 * Math.cos((i / 6) * Math.PI * 2), yaw: -4 * Math.cos((i / 12) * Math.PI * 2) }))), { loop: true, flush: [14, 14], cape: () => ({ wrap: 0.95, long: 1.0, floats: 1.2, lift: 0.3 }) }),
  big_go: move('big_go', 16, THROWN, { hit: 4, cuts: [4], flush: [26, 26], cape: (t) => ({ wrap: 0.86 * (1 - over(t, 3, 3.6)), lift: 0.75 * (1 - over(t, 3, 4)), open: over(t, 3, 4), long: 1.05, swing: along(t, [[3, -0.3], [4, 0.1], [6.5, 1], [10, 0.25], [13, -0.3], [17, 0]]) }) }),
  big_wait: move('big_wait', 16, waitKeys, { loop: true, flush: [26, 26], cape: (t) => ({ open: 1, long: 1.05, swing: -0.16 * Math.sin((t / FR / 16) * Math.PI * 2) }) }),
  big_end: evened(move('big_end', 36, HOMEWARD, { cuts: [], hit: 7, home: true, flush: [22, 22], cape: (t) => ({ open: 1 - over(t, 21.5, 26), wrap: over(t, 22.5, 26.5) * (1 - over(t, 28.5, 34.5)), long: 1.05, swing: along(t, [[0, 0], [4, -0.3], [8, 0.65], [11, 0.1], [21, 0.1], [25, -0.5], [28, 0]]), caught: CAUGHT.map(([f, x, y]) => [x, y, gives(t, f)] as const) }) }), [[3, 8, 0.8], [21, 29, 1]]),
  struck_f: move('struck_f', 13, HIT_F, { cuts: [], flush: [20, 20], home: true, fromStand: true }),
  struck_b: move('struck_b', 13, HIT_B, { cuts: [], flush: [20, 20], home: true, fromStand: true }),
  fall: move('fall', 61, FALLS, { cuts: [], flush: [14, 14], fromStand: true, cape: () => ({ air: [-0.12, 0, 0], long: 1.1, floats: 0.2 }) }),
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
