// THE BRUTE REDRAWN: HIS MOVES, a moment at a time, for his sculpt (art/brute2_sculpt.ts). Each clip a run of KEY POSES, each the whole
// of him at a moment (what a key does not say, the key before it says), eased from one to the next as the rulebook's Movement asks:
// a big wind-up ending in a HELD pose, trembling with the strain (Monsters 4, “The warning is a pose”), the strike itself in two
// frames, smeared (Movement 9, “Big wind-up, lightning strike”), the blow's weight carried through, a big wind-down. Where he stands
// is kept as the game keeps it: the ground his rampage carries him over is the game's (godot/scripts/monster_moves.gd
// RAMPAGE_CARRIED), so each pose is given where he stood as the move began and drawn back over the floor point under him; his feet
// stay where they were set on the floor (Movement 8), what hangs off him is left behind by his going (Movement 4).
//
// HOW EACH WAS MADE (How art is made 11):
//   HIS RAMPAGE (the game's `attack` list for him: two swings and a leaping slam, 94 frames at 30 a second; his blows land at 0.6 s
//   and 35/30 s, his slam at 71/30 s: monster_moves.gd RAMPAGE). THE REAL ACTION: a man swinging a sledge flat at a post, then back
//   the other way (the forehand and the backhand of a woodsman clearing brush with a heavy hook), then a sledge raised in both hands
//   over the head and brought down onto a stake, here with a leap into it. THE TARGETS: the first two blows at the hero's ribs, the
//   club's head at its fastest and lowest where it crosses his front (at its middle, chest-high to the knight: 30 over the floor,
//   a tile before him); the slam at the floor a tile and a quarter before where he lands (the ring the game marks: RING.ahead), the
//   club's head driven into the stone. THE KEY POSES, named: ready; LIFT (the club off the floor); WIND-UP (cocked behind his right
//   shoulder, his body turned away, his left foot stepped in, held); STRIKE (two frames); FOLLOW-THROUGH (round to his left); STEP;
//   BACKHAND WIND-UP (cocked behind his left shoulder, held); STRIKE; FOLLOW-THROUGH; STEP and RAISE (both hands on the haft, the club
//   up over his head and down his back, his head thrown back in a roar); GATHER (crouched, held, trembling); LEAP (off his toes);
//   TOP (the club brought forward over his head); SLAM (two frames, landing); IMPACT (held); HEAVE (the club wrenched out of the
//   floor); RECOVER. THE HARD LIMITS: every arm the length it is (art/brute2_sculpt.ts inReach), the club fast in his fist and turned
//   only at his wrist, his feet never sliding: measured in tests/brute2.test.ts.

import type { V3 } from './skeleton';
import { add, cross, mul, norm, sub } from './skeleton';
import { BR_STAND, GRIP_ANGLE, TILE3, WRIST_COCK, WRIST_SNAP, carried, clubFrom, clubHead, foreOf, gripOf, trunkOf } from './brute2_sculpt';
import type { BrPose } from './brute2_sculpt';

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** A way turned toward another (unit vectors), the shorter way round. */
function slerp(a: V3, b: V3, k: number): V3 {
  const ua = norm(a);
  const ub = norm(b);
  const c = Math.max(-1, Math.min(1, dot3(ua, ub)));
  const om = Math.acos(c);
  if (om < 1e-3) return norm(lerp3(ua, ub, k));
  if (Math.PI - om < 1e-3) return norm(lerp3(ua, norm(add(ub, [0, 0, 0.3])), k));
  const s0 = Math.sin((1 - k) * om) / Math.sin(om);
  const s1 = Math.sin(k * om) / Math.sin(om);
  return add(mul(ua, s0), mul(ub, s1));
}

export type Ease = 'io' | 'lin' | 'out' | 'in' | 'step';
export interface Key {
  t: number;
  p: Partial<BrPose>;
  e?: Ease;
}
const eased = (e: Ease, k: number): number => {
  const v = clamp01(k);
  if (e === 'lin') return v;
  if (e === 'out') return 1 - (1 - v) * (1 - v) * (1 - v);
  if (e === 'in') return v * v;
  if (e === 'step') return v >= 1 ? 1 : 0;
  return smooth(v);
};

const OWN_WAY: Record<string, V3> = { kneeL: [1, 0.45, 0], kneeR: [1, -0.45, 0], elbowL: [-0.7, 0.6, 0], elbowR: [-0.7, -0.6, 0], club: [-1, 0, 0], palm: [0, 1, 0] };
const DIRS = ['club', 'palm', 'kneeL', 'kneeR', 'elbowL', 'elbowR'] as const;
const POS = ['hip', 'handR', 'handL', 'footL', 'footR', 'swing'] as const;
const HIP_ANGLES = [['hipLean', 'lean', 0.3], ['hipTwist', 'twist', 0.4], ['hipRoll', 'roll', 0.35]] as const;
const NUMS = ['breath', 'lean', 'twist', 'roll', 'headUp', 'headTurn', 'jaw', 'grip', 'twoHand', 'fist', 'toeL', 'toeR', 'eyes', 'turn'] as const;

/** The pose between two whole poses: his fists round in arcs about his shoulders (as an arm swings), his club's way turned. */
export function between(a: BrPose, b: BrPose, k: number): BrPose {
  const q: BrPose = { ...a };
  const Q = q as unknown as Record<string, unknown>;
  const A = a as unknown as Record<string, unknown>;
  const B = b as unknown as Record<string, unknown>;
  for (const n of NUMS) if (A[n] !== undefined || B[n] !== undefined) Q[n] = lerp((A[n] as number) ?? 0, (B[n] as number) ?? 0, k);
  for (const n of POS) Q[n] = lerp3(A[n] as V3, B[n] as V3, k);
  const ta = trunkOf(a);
  const tb = trunkOf(b);
  for (const [n, s] of [['handL', 1], ['handR', -1]] as const) {
    const sa = sub(ta([-1.5, s * 17.5, 48.5]), a.hip);
    const sb = sub(tb([-1.5, s * 17.5, 48.5]), b.hip);
    const va = sub(a[n], sa);
    const vb = sub(b[n], sb);
    const la = Math.hypot(va[0], va[1], va[2]);
    const lb = Math.hypot(vb[0], vb[1], vb[2]);
    if (la < 1 || lb < 1) continue;
    q[n] = add(lerp3(sa, sb, k), mul(slerp(va, vb, k), lerp(la, lb, k)));
  }
  for (const [n, of, share] of HIP_ANGLES) {
    if (A[n] === undefined && B[n] === undefined) continue;
    Q[n] = lerp((A[n] as number | undefined) ?? (A[of] as number) * share, (B[n] as number | undefined) ?? (B[of] as number) * share, k);
  }
  for (const n of DIRS) {
    if (A[n] === undefined && B[n] === undefined) continue;
    Q[n] = slerp((A[n] ?? OWN_WAY[n]) as V3, (B[n] ?? OWN_WAY[n]) as V3, k);
  }
  q.rimless = k >= 1 ? b.rimless : a.rimless;
  q.club = clubBetween(a, b, q, k);
  return q;
}

/** A way `v` turned `deg` degrees about the unit way `u`. */
function turned(v: V3, u: V3, rad: number): V3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return add(add(mul(v, c), mul(cross(u, v), s)), mul(u, dot3(u, v) * (1 - c)));
}
/** How far the club may be from his forearm's line: as far as his wrist cocks it back and snaps it through. */
const reachA = (A: number): number => Math.max(GRIP_ANGLE - WRIST_SNAP + 2, Math.min(GRIP_ANGLE + WRIST_COCK - 2, A));
/**
 * THE CLUB TURNED WITH HIS HAND, never on its own (his words, 11 Dec 2026, of the club that had dragged behind him: “to attack he has to
 * rotate his wrist a full 180 which is just not realistic enough.  It doesn’t work”). Between two poses the club's way is not turned
 * from the one to the other as a thing on its own: it is HELD. His forearm goes where his arm takes it, his hand is carried round with
 * it, turned on it (his forearm's own turn, palm up to palm down) the shorter way from the one pose's to the other's, and the club
 * comes out of his fist at the angle his wrist holds it, cocked or snapped no further than a real wrist goes. Each pose's own club is
 * held so too (one his wrist cannot hold is brought to the nearest it can).
 */
export function clubBetween(a: BrPose, b: BrPose, q: BrPose, k: number): V3 {
  const fa = foreOf(a);
  const fb = foreOf(b);
  const fq = foreOf(q);
  const ga = gripOf(fa, a.club);
  const gb = gripOf(fb, b.club);
  const pa = carried(ga.p, fa, fb);
  const roll = Math.atan2(dot3(cross(pa, gb.p), fb), dot3(pa, gb.p));
  const pq = turned(carried(ga.p, fa, fq), fq, roll * k);
  return clubFrom(fq, norm(pq), reachA(lerp(ga.A, gb.A, k)));
}
/** How far his hand turns on his forearm between two poses (degrees: the shorter way), for the checks. */
export function rollBetween(a: BrPose, b: BrPose): number {
  const fa = foreOf(a);
  const fb = foreOf(b);
  const pa = carried(gripOf(fa, a.club).p, fa, fb);
  const pb = gripOf(fb, b.club).p;
  return (Math.atan2(dot3(cross(pa, pb), fb), dot3(pa, pb)) * 180) / Math.PI;
}

/** A clip of his: its keys (each the whole of him, built up from those before it), its frames and pace; where he holds, trembling;
 *  its strikes, each from its start to its blow (smeared); how far the game carries him `t` seconds in (his own lengths, forward). */
export interface BrClip {
  long: number;
  frames: number;
  fps: number;
  keys: Key[];
  loop?: boolean;
  holds?: readonly (readonly [number, number])[];
  strikes?: readonly (readonly [number, number])[];
  carry?: (t: number) => number;
}
function whole(keys: readonly Key[], from: BrPose = BR_STAND): { t: number; q: BrPose; e: Ease }[] {
  let q = from;
  return keys.map((k) => {
    q = { ...q, ...k.p };
    return { t: k.t, q, e: k.e ?? 'io' };
  });
}
const WHOLE = new Map<BrClip, { t: number; q: BrPose; e: Ease }[]>();
/** A clip's keys made whole (for the checks). */
export function keysOf(c: BrClip): readonly { t: number; q: BrPose }[] {
  let w = WHOLE.get(c);
  if (!w) {
    w = whole(c.keys);
    WHOLE.set(c, w);
  }
  return w;
}
/** A clip's pose `t` seconds in, where he stood as it began (its keys between). */
export function keyed(c: BrClip, t: number): BrPose {
  let w = WHOLE.get(c);
  if (!w) {
    w = whole(c.keys);
    WHOLE.set(c, w);
  }
  if (t <= w[0].t) return w.length > 1 ? between(w[0].q, w[1].q, 0) : w[0].q;
  for (let i = 1; i < w.length; i++) {
    if (t <= w[i].t) {
      const a = w[i - 1];
      const b = w[i];
      return between(a.q, b.q, eased(b.e, (t - a.t) / Math.max(1e-6, b.t - a.t)));
    }
  }
  return w[w.length - 1].q;
}

/** A pose drawn back over the floor point under him: the ground the game has carried him over taken off where he stands, his feet
 *  with it (they stay on the floor where they were set); his fists go with his hips. */
export function shifted(q: BrPose, by: number): BrPose {
  if (!by) return q;
  return { ...q, hip: [q.hip[0] - by, q.hip[1], q.hip[2]], footL: [q.footL[0] - by, q.footL[1], q.footL[2]], footR: [q.footR[0] - by, q.footR[1], q.footR[2]] };
}

/** HELD WITH THE STRAIN: where a clip holds, he trembles (his hips and his fists by a fraction of a length, frame by frame). */
function trembled(c: BrClip, q: BrPose, t: number): BrPose {
  for (const [a, b] of c.holds ?? []) {
    if (t < a || t > b) continue;
    const f = Math.floor(t * 30);
    const j = (s: number): number => (hash(f, s, 41) - 0.5) * 1.4;
    const shook: BrPose = { ...q, hip: add(q.hip, [j(1), j(2), j(3) * 0.6]), handR: add(q.handR, [j(4), j(5), j(6)]), handL: add(q.handL, [j(7), j(8), j(9)]) };
    // (the club still held as his wrist can hold it, his fist shaken)
    const g = gripOf(foreOf(shook), q.club);
    return { ...shook, club: clubFrom(foreOf(shook), g.p, reachA(g.A)) };
  }
  return q;
}

/** LOOSE THINGS FOLLOW: what hangs off him left behind by the way his hips have gone in the last tenth of a second. */
function swungBy(c: BrClip, t: number, q: BrPose): BrPose {
  const back = keyed(c, Math.max(0, t - 0.1));
  const now = q.hip;
  const was = sub(back.hip, [c.carry ? c.carry(Math.max(0, t - 0.1)) - c.carry(t) : 0, 0, 0]);
  const v = sub(now, was);
  return { ...q, swing: [-v[0] * 1.6 + q.swing[0], -v[1] * 1.6 + q.swing[1], -v[2] * 1.6 + q.swing[2]] };
}

/** A clip's pose `t` seconds in, as drawn: keyed, trembling where it holds, its loose things swung, drawn back over his floor point. */
export function poseAt(c: BrClip, t: number): BrPose {
  const q = swungBy(c, t, trembled(c, keyed(c, t), t));
  return shifted(q, c.carry ? c.carry(t) : 0);
}

// =================================================================================================
// HIS STAND (the game's `idle`: 12 frames at 8 a second): breathing slow and deep, his shoulders heaving with it, his head turning a
// little as he looks about, his free hand's fingers working; the club lying on the floor behind him, his fist round its haft.

const STAND_LONG = 1.5;
export const BR_IDLE: BrClip = {
  long: STAND_LONG,
  frames: 12,
  fps: 8,
  loop: true,
  keys: [
    { t: 0, p: { breath: 0, headTurn: 0, headUp: 14, fist: 0.35, hip: [0, 0, 0], lean: 18 } },
    { t: 0.5, p: { breath: 1, headTurn: 6, headUp: 16, fist: 0.55, hip: [0, 0, 0.8], lean: 16.5, jaw: 0.15 } },
    { t: 1.0, p: { breath: 0.4, headTurn: -4, headUp: 13, fist: 0.4, hip: [0, 0, 0.3], lean: 17.5, jaw: 0 } },
    { t: 1.5, p: { breath: 0, headTurn: 0, headUp: 14, fist: 0.35, hip: [0, 0, 0], lean: 18 } },
  ],
};

// =================================================================================================
// HIS RAMPAGE (the game's `attack` list: 94 frames at 30 a second)

/** The ground the game carries him over, tiles, by his rampage's moments (monster_moves.gd RAMPAGE_CARRIED: [from, to, a, b, eased]). */
const RAMPAGE_CARRIED: readonly (readonly [number, number, number, number, boolean])[] = [
  [0.7, 0.92, 0.0, 0.45, true],
  [1.27, 1.49, 0.45, 0.9, true],
  [62 / 30, 71 / 30, 0.9, 2.0, false],
];
export function rampageCarry(t: number): number {
  let tiles = 0;
  for (const [a, b, from, to, ease] of RAMPAGE_CARRIED) {
    if (t <= a) break;
    const k = clamp01((t - a) / (b - a));
    tiles = from + (to - from) * (ease ? smooth(k) : k);
  }
  return tiles * TILE3;
}
/** His blows' moments (s): the two swings, the slam (monster_moves.gd RAMPAGE hits; the slam at 71/30). */
export const RAMPAGE_HITS = [0.6, 35 / 30, 71 / 30] as const;
const T1 = RAMPAGE_HITS[0];
const T2 = RAMPAGE_HITS[1];
const T3 = RAMPAGE_HITS[2];
const C1 = rampageCarry(0.92);
const C2 = rampageCarry(1.49);
const C3 = rampageCarry(3.2);
const LFOOT_IN: V3 = [9, 13, 4];

export const BR_RAMPAGE: BrClip = {
  long: 93 / 30,
  frames: 94,
  fps: 30,
  holds: [[0.42, 0.53], [1.0, 1.1], [1.93, 2.06]],
  strikes: [[0.53, T1], [1.1, T2], [2.29, T3]],
  carry: rampageCarry,
  keys: [
    // READY
    { t: 0, p: {} },
    // LIFT: the club up off his shoulder and drawn back; his left foot lifted to step in
    { t: 0.16, p: { twist: -22, lean: 13, handR: [6, -19, 50], club: norm([-0.8, 0.12, 0.58]), headUp: 16, footL: [5, 12.5, 9], jaw: 0.3 } },
    // WIND-UP: cocked behind his right shoulder, his body turned away, his left foot stepped in, his left hand out before him; held
    { t: 0.42, p: { twist: -50, hipTwist: -22, lean: 8, roll: -5, hip: [-1, 1, -3], handR: [-7, -17, 44], club: norm([-0.54, 0.437, 0.719]), handL: [17, 13, 32], fist: 0.8, headTurn: 24, headUp: 18, jaw: 0.5, footL: LFOOT_IN } },
    { t: 0.53, p: { twist: -55, hipTwist: -25, roll: -6, handR: [-8, -16, 45], hip: [-1.4, 1, -3.6] } },
    // STRIKE: two frames, flat across his front, the club's head at the hero's ribs as it crosses
    { t: T1, e: 'lin', p: { twist: 36, hipTwist: 20, lean: 22, roll: 3, hip: [3, 0, -4.5], handR: [18, -12, 32], club: norm([0.636, 0.758, 0.139]), handL: [-2, 21, 28], headTurn: -8, jaw: 1, fist: 0.9 } },
    // FOLLOW-THROUGH: round to his left, his weight carried over his left foot
    { t: 0.72, e: 'out', p: { twist: 62, hipTwist: 30, lean: 26, roll: 6, hip: [4.5, 1.5, -5], handR: [7, 20, 26], club: norm([-0.204, 0.96, -0.191]), headTurn: -14, jaw: 0.6 } },
    // STEP: his right foot brought through, past his left
    { t: 0.81, p: { footR: [8, -11, 11], toeR: 0.4, hip: [10, 0.5, -1.5], twist: 55, lean: 22, club: norm([-0.103, 0.976, -0.191]) } },
    { t: 0.92, p: { footR: [C1 - 2, -11, 4], toeR: 0, hip: [C1, 0, -3], twist: 48, club: norm([-0.052, 0.989, -0.139]) } },
    // BACKHAND WIND-UP: the club cocked high behind his left shoulder, his right fist across him; held
    { t: 1.0, p: { twist: 58, hipTwist: 24, lean: 9, roll: 5, hip: [C1 - 1, -1, -3.5], handR: [-3, 15, 45], club: norm([0.224, 0.837, 0.5]), handL: [13, -8, 30], headTurn: -24, headUp: 18, jaw: 0.5 } },
    { t: 1.1, p: { twist: 62, hipTwist: 26, roll: 6, handR: [-4, 15, 46], hip: [C1 - 1.4, -1, -4] } },
    // STRIKE: back the other way across his front
    { t: T2, e: 'lin', p: { twist: -36, hipTwist: -20, lean: 22, roll: -3, hip: [C1 + 3, 0, -4.5], handR: [20, 2, 30], club: norm([0.853, -0.492, 0.174]), handL: [-1, 20, 28], headTurn: 8, jaw: 1 } },
    // FOLLOW-THROUGH: round to his right
    { t: 1.27, e: 'out', p: { twist: -60, hipTwist: -28, lean: 24, hip: [C1 + 4, -1, -5], handR: [5, -22, 25], club: norm([-0.32, -0.92, -0.2]), headTurn: 14, jaw: 0.6 } },
    // STEP AND RAISE: his left foot stepped through as both his hands go to the haft and the club comes up over his head
    { t: 1.38, p: { footL: [LFOOT_IN[0] + 13, 12.5, 11], toeL: 0.4, hip: [(C1 + C2) / 2, 0, -1], twist: -20, lean: 10, handR: [6, -6, 56], club: norm([0.291, 0.031, 0.956]), twoHand: 0.5, handL: [10, 2, 46], headTurn: 4, jaw: 0.4 } },
    // (his head thrown back in a roar, the club held high over his head, cocked back)
    { t: 1.52, p: { footL: [C2 + 4, 12.5, 4], toeL: 0, hip: [C2, 0, -2], twist: 0, lean: -10, handR: [-1, -1, 68], club: norm([-0.55, 0.05, 0.83]), twoHand: 1, headTurn: 0, headUp: 34, jaw: 1, fist: 1 } },
    { t: 1.66, p: { lean: -13, headUp: 38, hip: [C2, 0, -1.5], footR: [C2 - 9, -11.5, 9], toeR: 0.3 } },
    // (his right foot brought up under him, ready to spring)
    { t: 1.8, p: { footR: [C2 - 3, -11.5, 4], toeR: 0, hip: [C2 + 0.5, 0, -5], lean: 4, headUp: 30 } },
    // GATHER: crouched for the leap, held, trembling
    { t: 1.93, p: { hip: [C2 + 1, 0, -9.5], lean: 14, headUp: 22, jaw: 0.7, handR: [-4, -1, 64], club: norm([-0.72, 0.05, 0.69]) } },
    { t: 2.06, p: { hip: [C2 + 1.5, 0, -10], lean: 16, toeL: 0.3, toeR: 0.3 } },
    // LEAP: off his toes, his legs tucked under him
    { t: 2.15, p: { hip: [C2 + 14, 0, 12], footL: [C2 + 16, 12, 15], footR: [C2 + 12, -11, 14], toeL: 0.8, toeR: 0.8, lean: 0, headUp: 22, handR: [-2, -1, 70], club: norm([-0.45, 0.02, 0.89]), kneeL: [1, 0.3, 0.2], kneeR: [1, -0.3, 0.2] } },
    // TOP: the club brought forward over his head; his legs reaching for the floor
    { t: 2.29, p: { hip: [C2 + 30, 0, 9], footL: [C2 + 33, 12, 9], footR: [C2 + 29, -11, 9], toeL: 0.2, toeR: 0.2, lean: 12, headUp: 16, handR: [12, -1, 66], club: norm([0.62, 0, 0.78]) } },
    // SLAM: two frames, landing; the club's head driven into the floor a tile and a quarter before him
    { t: T3, e: 'lin', p: { hip: [C3, 0, -10], footL: [C3 + 2, 12, 4], footR: [C3 - 3, -11.5, 4], toeL: 0, toeR: 0, lean: 42, headUp: 0, jaw: 1, handR: [32, -1, 20], club: norm([0.84, 0, -0.55]), kneeL: [1, 0.45, 0], kneeR: [1, -0.45, 0] } },
    // IMPACT: held, his weight settling into it
    { t: 2.5, e: 'out', p: { hip: [C3, 0, -11.5], lean: 44, headUp: 4, handR: [31, -1, 18.5] } },
    // HEAVE: the club wrenched out of the floor, swung round to his right side
    { t: 2.72, p: { hip: [C3, 0, -5], lean: 24, headUp: 10, jaw: 0.4, handR: [21, -6, 36], club: norm([0.94, -0.05, 0.34]), twoHand: 0.6, handL: [16, 8, 30] } },
    // RECOVER: the club swung up over him and laid back over his shoulder
    { t: 2.92, p: { hip: [C3, 0, -1], lean: 18, twoHand: 0, handR: [12, -15, 57], club: norm([-0.35, -0.12, 0.93]), handL: [8, 19, -5], fist: 0.4, jaw: 0.1, headUp: 14 } },
    { t: 93 / 30, p: { hip: [C3, 0, 0], lean: 18, handR: BR_STAND.handR, club: BR_STAND.club, handL: BR_STAND.handL, jaw: 0, fist: BR_STAND.fist } },
  ],
};

/** The middle of his club's head at a clip's moment, as drawn (for its smear and its blow). */
export function clubHeadAt(c: BrClip, t: number): V3 {
  return clubHead(poseAt(c, t));
}

export const BR_CLIPS: Record<string, BrClip> = { idle: BR_IDLE, attack: BR_RAMPAGE };
