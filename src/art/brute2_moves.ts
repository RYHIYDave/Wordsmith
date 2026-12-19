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
import { BR_STAND, elbowHint, CHIEF_K, GUARD_K, GRIP0, GRIP_ANGLE, TILE3, WRIST_COCK, WRIST_SNAP, carried, clubFrom, clubHead, clubOf, foreOf, gripOf, jointsOf, trunkOf } from './brute2_sculpt';
import type { BrPose } from './brute2_sculpt';
import { guardSwingKeys } from './guardian_swing_keys';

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
const NUMS = ['breath', 'lean', 'twist', 'roll', 'headUp', 'headTurn', 'jaw', 'grip', 'twoHand', 'fist', 'toeL', 'toeR', 'eyes', 'turn', 'fall', 'fallAt'] as const;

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
  if (a.dropped || b.dropped) {
    // (the club let go: falling from where it was in his hand to where it lies)
    const from = a.dropped ?? { end: clubOfPose(a).end, dir: clubOfPose(a).dir };
    const to = b.dropped ?? from;
    q.dropped = { end: lerp3(from.end, to.end, k), dir: slerp(from.dir, to.dir, k) };
    return q;
  }
  q.club = clubBetween(a, b, q, k);
  return q;
}
const clubOfPose = (q: BrPose): { end: V3; dir: V3 } => {
  const c = clubOf(q);
  return { end: c.end, dir: c.dir };
};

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
  /** A clip worked out a moment at a time (his walk, his run), not keyed: its pose `t` seconds in, about his floor point. */
  fn?: (t: number) => BrPose;
  /** Moments where his feet may slide on the floor (his skid as his rush pulls up). */
  skids?: readonly (readonly [number, number])[];
  /** When its slam lands (its club's head driven into the floor), seconds in. */
  slam?: number;
  /** A last mend of each pose as it comes out (the red troll's feet and legs: his toes kept on the floor, his legs no longer than a
   *  leg). */
  fix?: (q: BrPose) => BrPose;
  /** The brutes' leader's (art/brute2_sculpt.ts BrPose.chief). */
  chief?: boolean;
  /** The red troll's (art/brute2_sculpt.ts BrPose.guard). */
  guard?: boolean;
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
/** The club still held as his wrist can hold it, his fist where a pose has put it. */
function held(q: BrPose): BrPose {
  if (q.dropped) return q;
  const f = foreOf(q);
  const g = gripOf(f, q.club);
  return { ...q, club: clubFrom(f, g.p, reachA(g.A)) };
}
export function poseAt(c: BrClip, t: number): BrPose {
  const who = (q: BrPose): BrPose => (c.guard ? { ...q, guard: true } : c.chief ? { ...q, chief: true } : q);
  const fix = c.fix ?? ((q: BrPose): BrPose => q);
  if (c.fn) return fix(held(who(c.fn(t))));
  const q = swungBy(c, t, trembled(c, keyed(c, t), t));
  return fix(who(shifted(q, c.carry ? c.carry(t) : 0)));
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
  slam: RAMPAGE_HITS[2],
  keys: [
    // READY
    { t: 0, p: {} },
    // LIFT: the club up off his shoulder and drawn back; his left foot lifted to step in
    { t: 0.16, p: { twist: -22, lean: 13, handR: [6, -19, 50], club: norm([-0.8, 0.12, 0.58]), headUp: 16, footL: [5, 12.5, 9], jaw: 0.3 } },
    // WIND-UP: cocked behind his right shoulder, his body turned away, his left foot stepped in, his left hand out before him; held
    { t: 0.42, p: { twist: -50, hipTwist: -22, lean: 8, roll: -5, hip: [-1, 1, -3], handR: [-6, -22, 48], club: norm([-0.54, 0.437, 0.719]), handL: [17, 13, 32], fist: 0.8, headTurn: 24, headUp: 18, jaw: 0.5, footL: LFOOT_IN } },
    { t: 0.53, p: { twist: -55, hipTwist: -25, roll: -6, handR: [-7, -21, 49], hip: [-1.4, 1, -3.6] } },
    // STRIKE: two frames, flat across his front, the club's head at the hero's ribs as it crosses
    { t: T1, e: 'lin', p: { twist: 36, hipTwist: 20, lean: 22, roll: 3, hip: [3, 0, -4.5], handR: [18, -12, 32], club: norm([0.636, 0.758, 0.139]), handL: [-2, 21, 28], headTurn: -8, jaw: 1, fist: 0.9 } },
    // FOLLOW-THROUGH: round to his left, his weight carried over his left foot
    { t: 0.72, e: 'out', p: { twist: 62, hipTwist: 30, lean: 26, roll: 6, hip: [4.5, 1.5, -5], handR: [16, 16, 28], club: norm([0.0, 0.921, -0.391]), headTurn: -14, jaw: 0.6 } },
    // STEP: his right foot brought through, past his left
    { t: 0.81, p: { footR: [8, -11, 11], toeR: 0.4, hip: [10, 0.5, -1.5], twist: 55, lean: 22, club: norm([0.254, 0.948, -0.191]) } },
    { t: 0.92, p: { footR: [C1 - 2, -11, 4], toeR: 0, hip: [C1, 0, -3], twist: 48, club: norm([0.208, 0.978, -0.035]) } },
    // BACKHAND WIND-UP: the club cocked high behind his left shoulder, his right fist across him; held
    { t: 1.0, p: { twist: 58, hipTwist: 24, lean: 9, roll: 5, hip: [C1 - 1, -1, -3.5], handR: [23, 6, 46], club: norm([0.224, 0.837, 0.5]), handL: [13, -8, 30], headTurn: -24, headUp: 18, jaw: 0.5 } },
    { t: 1.1, p: { twist: 62, hipTwist: 26, roll: 6, handR: [22, 7, 47], hip: [C1 - 1.4, -1, -4] } },
    // STRIKE: back the other way across his front
    { t: T2, e: 'lin', p: { twist: -36, hipTwist: -20, lean: 22, roll: -3, hip: [C1 + 3, 0, -4.5], handR: [20, 2, 30], club: norm([0.853, -0.492, 0.174]), handL: [-1, 20, 28], headTurn: 8, jaw: 1 } },
    // FOLLOW-THROUGH: round to his right
    { t: 1.27, e: 'out', p: { twist: -60, hipTwist: -28, lean: 24, hip: [C1 + 4, -1, -5], handR: [5, -22, 25], club: norm([-0.32, -0.92, -0.2]), headTurn: 14, jaw: 0.6 } },
    // (the club swung up out of the follow-through at his right side, its end kept out from him)
    { t: 1.32, p: { handR: [23, -22, 46], club: norm([0.35, -0.3, 0.88]), twist: -40, lean: 16 } },
    // STEP AND RAISE: his left foot stepped through as both his hands go to the haft and the club comes up over his head
    { t: 1.41, p: { footL: [LFOOT_IN[0] + 13, 12.5, 11], toeL: 0.4, hip: [(C1 + C2) / 2, 0, -1], twist: -20, lean: 10, handR: [21, -8, 60], club: norm([0.74, 0.198, 0.643]), twoHand: 0.5, grip: 11.5, handL: [10, 2, 46], headTurn: 4, jaw: 0.4 } },
    // (his head thrown back in a roar, the club held high over his head, cocked back)
    { t: 1.52, p: { footL: [C2 + 4, 12.5, 4], toeL: 0, hip: [C2, 0, -2], twist: 0, lean: -10, handR: [2, -1, 76], club: norm([-0.4, 0.05, 0.92]), twoHand: 1, headTurn: 0, headUp: 34, jaw: 1, fist: 1 } },
    { t: 1.66, p: { lean: -13, headUp: 38, hip: [C2, 0, -1.5], footR: [C2 - 9, -11.5, 9], toeR: 0.3 } },
    // (his right foot brought up under him, ready to spring)
    { t: 1.8, p: { footR: [C2 - 3, -11.5, 4], toeR: 0, hip: [C2 + 0.5, 0, -5], lean: 4, headUp: 30 } },
    // GATHER: crouched for the leap, held, trembling
    { t: 1.93, p: { hip: [C2 + 1, 0, -9.5], lean: 14, headUp: 22, jaw: 0.7, handR: [-2, -1, 74], club: norm([-0.55, 0.05, 0.83]) } },
    { t: 2.06, p: { hip: [C2 + 1.5, 0, -10], lean: 16, toeL: 0.3, toeR: 0.3 } },
    // LEAP: off his toes, his legs tucked under him
    { t: 2.15, p: { hip: [C2 + 14, 0, 12], footL: [C2 + 16, 12, 15], footR: [C2 + 12, -11, 14], toeL: 0.8, toeR: 0.8, lean: 0, headUp: 22, handR: [2, -1, 78], club: norm([-0.3, 0.02, 0.95]), kneeL: [1, 0.3, 0.2], kneeR: [1, -0.3, 0.2] } },
    // TOP: the club brought forward over his head; his legs reaching for the floor
    { t: 2.29, p: { hip: [C2 + 30, 0, 9], footL: [C2 + 33, 12, 9], footR: [C2 + 29, -11, 9], toeL: 0.2, toeR: 0.2, lean: 12, headUp: 16, handR: [16, -1, 72], club: norm([0.62, 0, 0.78]) } },
    // SLAM: two frames, landing; the club's head driven into the floor a tile and a quarter before him
    { t: T3, e: 'lin', p: { hip: [C3, 0, -10], footL: [C3 + 2, 12, 4], footR: [C3 - 3, -11.5, 4], toeL: 0, toeR: 0, lean: 42, headUp: 0, jaw: 1, handR: [32, -1, 20], club: norm([0.84, 0, -0.55]), kneeL: [1, 0.45, 0], kneeR: [1, -0.45, 0] } },
    // IMPACT: held, his weight settling into it
    { t: 2.5, e: 'out', p: { hip: [C3, 0, -11.5], lean: 44, headUp: 4, handR: [31, -1, 18.5] } },
    // HEAVE: the club wrenched out of the floor, swung round to his right side
    { t: 2.72, p: { hip: [C3, 0, -5], lean: 24, headUp: 10, jaw: 0.4, handR: [30, -6, 38], club: norm([0.94, -0.05, 0.34]), twoHand: 0.6, handL: [16, 8, 30] } },
    // RECOVER: the club swung up over him and laid back over his shoulder
    { t: 2.92, p: { hip: [C3, 0, -1], lean: 18, twoHand: 0, grip: GRIP0, handR: [13, -20, 57], club: norm([-0.35, -0.12, 0.93]), handL: [8, 19, -5], fist: 0.4, jaw: 0.1, headUp: 14 } },
    { t: 93 / 30, p: { hip: [C3, 0, 0], lean: 18, handR: BR_STAND.handR, club: BR_STAND.club, handL: BR_STAND.handL, jaw: 0, fist: BR_STAND.fist } },
  ],
};

/** The middle of his club's head at a clip's moment, as drawn (for its smear and its blow). */
export function clubHeadAt(c: BrClip, t: number): V3 {
  return clubHead(poseAt(c, t));
}

// =================================================================================================
// HIS WALK (the game's `walk`: 12 frames at 20 a second, round and round). THE REAL ACTION: a heavy man walking with a load on his
// shoulder, his weight thrown from foot to foot: each foot set down flat and loaded (his hips dropping onto it, his body rolled over
// it), his free arm swinging against his stride, his shoulders turned against his hips, his head held level and forward, looking for
// something to hit. THE HARD LIMITS: each foot planted is carried back under him at exactly the pace the game walks him (defs.ts
// speed 2.2 tiles a second), so it stays where it was set on the floor; the club held on his shoulder, his fist before it.

const WALK_V = 2.2 * TILE3;
const WALK_T = 0.6;
const STEP = (WALK_V * WALK_T) / 2;
/** A foot through its round (`p` 0 to 1: on the floor the first half, carried back under him; lifted and brought through the second). */
function footRound(p: number, l: number, high: number, reach: number, stance: number): { at: V3; toe: number } {
  const q = ((p % 1) + 1) % 1;
  if (q < stance) {
    const k = q / stance;
    return { at: [reach / 2 - reach * k + 1, l, 4], toe: k > 0.8 ? (k - 0.8) * 2 : 0 };
  }
  const k = (q - stance) / (1 - stance);
  const e = smooth(k);
  return { at: [-reach / 2 + reach * e + 1 - Math.sin(Math.PI * k) * reach * 0.12, l, 4 + Math.pow(Math.sin(Math.PI * k), 0.8) * high], toe: k < 0.25 ? 0.4 * (1 - k / 0.25) : 0 };
}
function walkPose(t: number, T = WALK_T, step = STEP): BrPose {
  const ph = (((t / T) % 1) + 1) % 1;
  const R = footRound(ph, -11.5, 7, step, 0.5);
  const Lf = footRound(ph + 0.5, 12, 7, step, 0.5);
  const right = ph < 0.5;
  const k2 = (ph % 0.5) / 0.5;
  const c2 = Math.cos(2 * Math.PI * ph);
  const sideways = (right ? -1 : 1) * Math.sin(Math.PI * k2);
  return {
    ...BR_STAND,
    breath: 0.5 + 0.5 * Math.sin(2 * Math.PI * ph * 2),
    hip: [2, sideways * 2.2, -1.6 * Math.cos(2 * Math.PI * k2) - 0.8],
    lean: 20,
    roll: sideways * 5,
    twist: -4 * c2,
    hipTwist: 9 * c2,
    headUp: 15 + 2 * Math.cos(4 * Math.PI * ph),
    headTurn: 3 * c2,
    footR: R.at,
    footL: Lf.at,
    toeR: R.toe,
    toeL: Lf.toe,
    handR: [BR_STAND.handR[0] + 1, BR_STAND.handR[1], BR_STAND.handR[2] + 0.8 * Math.cos(4 * Math.PI * ph)],
    handL: [9 + 9 * c2, 18 - 1.5 * c2, -5 + 4 * Math.abs(c2)],
    fist: 0.4,
    swing: [-5 - 1.5 * Math.cos(4 * Math.PI * ph), -sideways * 2, 0],
  };
}
export const BR_WALK: BrClip = { long: WALK_T, frames: 12, fps: 20, loop: true, keys: [{ t: 0, p: {} }], fn: (t) => walkPose(t), carry: (t) => WALK_V * t };

// =================================================================================================
// HIS BULL RUSH. THE REAL ACTION: a bull pawing the ground before it charges (its head down, a forefoot scraping back), then a
// rugby forward's charge with the shoulder down, the club still on his shoulder, his free arm pumping; then a sprinter pulling up
// hard, his feet thrust out before him, skidding, his body thrown back over them. THE TIMES are the game's (monster_moves.gd
// bruteRampage "charge": its wind-up 1.0 s; his run 11 tiles a second, round every six frames; his stop 1.0 s, carrying him 1.2 tiles
// on, most of it in the first 0.4 s: RUSH, rush_stop_travel).

const BULL: Partial<BrPose> = { lean: 40, headUp: 32, jaw: 0.7, hip: [2, 0, -6] };
export const BR_CHARGE_WIND: BrClip = {
  long: 1.0,
  frames: 31,
  fps: 30,
  holds: [[0.82, 1.0]],
  keys: [
    { t: 0, p: {} },
    // (down, his head lowered, his left arm before him)
    { t: 0.2, p: { lean: 32, headUp: 30, jaw: 0.5, hip: [1, 0, -5], handL: [16, 15, 8], fist: 0.9 } },
    // (his right foot scraping back: lifted, set back, lifted again)
    { t: 0.32, p: { footR: [-6, -11.5, 9], toeR: 0.5 } },
    { t: 0.42, e: 'in', p: { footR: [-13, -11.5, 4], toeR: 0.3 } },
    { t: 0.55, p: { footR: [-6, -11.5, 8], toeR: 0.5, hip: [1.5, 0, -6] } },
    { t: 0.66, e: 'in', p: { footR: [-14, -11.5, 4], toeR: 0.4 } },
    // (a roar, his head up and back)
    { t: 0.8, p: { headUp: 40, jaw: 1, lean: 30, hip: [0, 0, -5] } },
    // (set to go: his shoulder down, held)
    { t: 0.9, p: { ...BULL, handL: [12, 16, 14] } },
    { t: 1.0, p: { ...BULL, hip: [2.5, 0, -6.5], toeR: 0.8 } },
  ],
};
const RUN_V = 11 * TILE3;
const RUN_T = 0.2;
function runPose(t: number, V = RUN_V): BrPose {
  const ph = (((t / RUN_T) % 1) + 1) % 1;
  const reach = V * RUN_T * 0.17;
  const R = footRound(ph, -10.5, 13, reach, 0.17);
  const Lf = footRound(ph + 0.5, 11, 13, reach, 0.17);
  const c = Math.cos(2 * Math.PI * ph);
  const fly = Math.abs(Math.sin(2 * Math.PI * ph));
  return {
    ...BR_STAND,
    ...BULL,
    hip: [4, 0, -3 + fly * 4],
    lean: 42,
    twist: -6 * c,
    hipTwist: 10 * c,
    headUp: 34,
    jaw: 0.8,
    footR: R.at,
    footL: Lf.at,
    toeR: R.toe + 0.3,
    toeL: Lf.toe + 0.3,
    kneeL: [1, 0.3, 0.1],
    kneeR: [1, -0.3, 0.1],
    handR: [BR_STAND.handR[0] + 2, BR_STAND.handR[1], BR_STAND.handR[2] - 1],
    handL: [12 + 14 * c, 17, 10 + 8 * Math.abs(c)],
    fist: 1,
    swing: [-12, 0, fly * 2],
  };
}
export const BR_CHARGE: BrClip = { long: RUN_T, frames: 6, fps: 30, loop: true, keys: [{ t: 0, p: {} }], fn: runPose, carry: (t) => RUN_V * t };
/** His stop, `STOP_FAR` his own lengths on (the red troll's the same ground over his own, bigger lengths). */
function chargeStop(STOP_FAR: number): BrClip {
const stopCarry = (t: number): number => STOP_FAR * (1 - Math.pow(1 - Math.min(1, t / 0.4), (11 * 0.4) / 1.2));
return {
  long: 1.0,
  frames: 31,
  fps: 30,
  carry: stopCarry,
  skids: [[0, 0.42]],
  keys: [
    // (his feet thrust out before him, skidding, his body thrown back over them)
    { t: 0, p: { ...BULL, footL: [10, 12, 4], footR: [2, -11, 4], toeL: 0, toeR: 0 } },
    { t: 0.12, e: 'out', p: { lean: -6, hip: [stopCarry(0.12) - 4, 0, -8], headUp: 16, jaw: 0.9, footL: [stopCarry(0.12) + 12, 12, 4], footR: [stopCarry(0.12) + 2, -11, 4], handL: [14, 20, 18], fist: 0.3, kneeL: [1, 0.45, 0], kneeR: [1, -0.45, 0] } },
    { t: 0.42, e: 'out', p: { lean: -2, hip: [STOP_FAR - 6, 0, -7], footL: [STOP_FAR + 12, 12, 4], footR: [STOP_FAR + 2, -11, 4] } },
    // (pulled up: his weight come over his feet, a step to stand square, a snort)
    { t: 0.62, p: { lean: 22, hip: [STOP_FAR + 3, 0, -2], headUp: 18, jaw: 0.4, handL: [10, 19, -2] } },
    { t: 0.76, p: { footR: [STOP_FAR + 1, -11.5, 9], toeR: 0.3 } },
    { t: 0.86, p: { footR: [STOP_FAR - 3, -11.5, 4], toeR: 0, footL: [STOP_FAR + 12, 12, 4] } },
    { t: 0.93, p: { footL: [STOP_FAR + 7, 12, 9], toeL: 0.3 } },
    { t: 1.0, p: { lean: 18, hip: [STOP_FAR, 0, 0], headUp: 14, jaw: 0, handL: BR_STAND.handL, fist: BR_STAND.fist, footL: [STOP_FAR + 2, 12, 4], toeL: 0 } },
  ],
};
}
export const BR_CHARGE_STOP: BrClip = chargeStop(1.2 * TILE3);

// =================================================================================================
// HIS DEATH (the game's `die`: 22 frames at 20 a second, held on its last). Big things die heavy (Hits 5), and never on his knees
// (his words, 12 Nov 2026: “Remember we’re trying to stay away from “falling to their knees””). THE REAL ACTION: a felled tree, or a
// big man knocked out on his feet: struck, he rocks back, the club slides off his shoulder and falls behind him; his knees give a
// little, not to the floor; he sways forward and goes over stiff, face down, the whole of him at once, bouncing once on his gut; the
// fire goes out of his eyes.

export const BR_DIE: BrClip = {
  long: 21 / 20,
  frames: 22,
  fps: 20,
  keys: [
    { t: 0, p: {} },
    // (struck: rocked back, a bellow, his free hand to his chest)
    { t: 0.12, p: { lean: 4, headUp: 34, jaw: 1, hip: [-2, 0, -0.5], handL: [12, 9, 38], fist: 0.6, handR: [13, -17, 53] } },
    // (the club let go, sliding back off his shoulder)
    { t: 0.2, p: { dropped: { end: [26, -18, 50], dir: norm([-0.93, -0.12, -0.2]) }, handR: [8, -20, 30], lean: 8, headUp: 20, jaw: 0.6 } },
    { t: 0.42, e: 'in', p: { dropped: { end: [-2, -23, 2.6], dir: norm([-0.9, -0.42, 0.02]) }, hip: [0, 0, -4], lean: 18, headUp: 2, jaw: 0.3, handL: [10, 18, 4], handR: [4, -20, 2], eyes: 0.8 } },
    // (sways forward and goes over, stiff, face down: the whole of him at once, about his toes)
    { t: 0.5, p: { fall: 4, fallAt: 10, lean: 16 } },
    { t: 0.8, e: 'in', p: { fall: 84, lean: 10, headUp: 20, handL: [16, 20, 10], handR: [12, -20, 10], eyes: 0.4 } },
    // (bounced once on his gut, settled)
    { t: 0.88, e: 'out', p: { fall: 78 } },
    { t: 0.96, e: 'in', p: { fall: 85, eyes: 0.1 } },
    { t: 21 / 20, p: { fall: 85, eyes: 0, rimless: true } },
  ],
};

// =================================================================================================
// THE BRUTES' LEADER (figure `chieftain`: a pack's leader on floors 3 and 4; defs.ts, his blow a fifth slower and heavier than his
// trolls'). His stand, his walk and his death are theirs, at his size and his own pace (1.6 tiles a second; his lengths a size up,
// CHIEF_K, so the ground under him goes by at his pace over his own size). His blow, the game's `attack` (43 frames at 30 a second,
// struck at 31/30 s: defs.ts windup 1.03): THE REAL ACTION, a woodsman's overhead blow with a maul onto a stump, two-handed: the club
// lifted off his shoulder in both hands and up over his head, cocked back, held with a roar (the warning), brought over and down,
// its head driven into the floor before him; the weight of it carried down into his knees; the club heaved out and laid back on his
// shoulder.

const CH_WALK_V = (1.6 * TILE3) / CHIEF_K;
const CH_WALK_T = 0.8;
const CH_SLAM = 31 / 30;
export const CH_ATTACK: BrClip = {
  long: 42 / 30,
  frames: 43,
  fps: 30,
  holds: [[0.5, 0.86]],
  strikes: [[0.96, CH_SLAM]],
  slam: CH_SLAM,
  chief: true,
  keys: [
    { t: 0, p: {} },
    // (lifted off his shoulder in both hands)
    { t: 0.2, p: { twist: -10, lean: 10, handR: [13, -10, 62], club: norm([0.291, 0.031, 0.956]), twoHand: 0.6, grip: 11.5, handL: [10, 2, 48], headUp: 18, jaw: 0.3 } },
    // (up over his head and cocked back, his head thrown back in a roar; held)
    { t: 0.42, p: { twist: 0, lean: -10, hip: [0, 0, -2], handR: [2, -1, 76], club: norm([-0.4, 0.05, 0.92]), twoHand: 1, headUp: 34, jaw: 1, fist: 1 } },
    { t: 0.62, p: { lean: -13, headUp: 38, hip: [0, 0, -3] } },
    { t: 0.86, p: { lean: -8, headUp: 26, jaw: 0.8, hip: [0, 0, -4], handR: [-2, -1, 74], club: norm([-0.55, 0.05, 0.83]) } },
    // (brought over his head)
    { t: 0.96, p: { lean: 12, headUp: 16, handR: [16, -1, 72], club: norm([0.62, 0, 0.78]) } },
    // SLAM: two frames: the club's head driven into the floor before him, his weight down into his knees
    { t: CH_SLAM, e: 'lin', p: { hip: [3, 0, -9], lean: 40, headUp: 2, jaw: 1, handR: [30, -1, 20], club: norm([0.84, 0, -0.55]) } },
    { t: 1.1, e: 'out', p: { hip: [3, 0, -10], lean: 42, handR: [29.5, -1, 19] } },
    // (heaved out, swung up and back onto his shoulder)
    { t: 1.19, p: { hip: [2, 0, -4], lean: 24, headUp: 10, jaw: 0.4, handR: [30, -6, 38], club: norm([0.94, -0.05, 0.34]), twoHand: 0.6, handL: [16, 8, 30] } },
    { t: 1.29, p: { hip: [1, 0, -1], lean: 18, twoHand: 0, grip: GRIP0, handR: [13, -20, 57], club: norm([-0.35, -0.12, 0.93]), handL: [8, 19, -5], fist: 0.4, jaw: 0.1, headUp: 14 } },
    { t: 42 / 30, p: { hip: [0, 0, 0], lean: 18, handR: BR_STAND.handR, club: BR_STAND.club, handL: BR_STAND.handL, fist: BR_STAND.fist, jaw: 0 } },
  ],
};
export const CH_CLIPS: Record<string, BrClip> = {
  idle: { ...BR_IDLE, chief: true },
  walk: { long: CH_WALK_T, frames: 16, fps: 20, loop: true, keys: [{ t: 0, p: {} }], fn: (t) => walkPose(t, CH_WALK_T, (CH_WALK_V * CH_WALK_T) / 2), carry: (t) => CH_WALK_V * t, chief: true },
  attack: CH_ATTACK,
  die: { ...BR_DIE, chief: true },
  // (his old pictures' second blow, which the game no longer plays: his blow again)
  swing: CH_ATTACK,
};

export const BR_CLIPS: Record<string, BrClip> = { idle: BR_IDLE, walk: BR_WALK, attack: BR_RAMPAGE, die: BR_DIE, chargeWind: BR_CHARGE_WIND, charge: BR_CHARGE, chargeStop: BR_CHARGE_STOP };

// =================================================================================================
// THE RED TROLL (figure `guardian`: a lair's champion on floors 1 to 10; monster_moves.gd "guardian"): the same beast a third bigger
// (GUARD_K), in iron, red. His stand and his walk at the rulebook's rates from the start (the slow-loops plan of 15 Dec: standing 10
// pictures a second, a monster's walk 16), so he does not stutter; his blows on the game's own moments: his SWING (wind-up 0.6 s,
// recovery 0.55 s), his SLAM (0.85 s, 0.3 s), his CHARGE's wind-up (0.9 s), its run and its stop; his death the green troll's, at
// his size. His rules and his blows' moments do not change, only his pictures.

const GD_WALK_V = (2.2 * TILE3) / GUARD_K;
const GD_WALK_T = 0.75;
/** His slam lands on frame 25 of its list (the game's: monster_moves.gd "guardian" slam windup 0.85 s, shown on frame 25). */
const GD_SLAM = 25 / 30;
/** A clip's keys at new moments: each `from` moment taken to its `to` (lists of the same length), between them in step. */
function retimed(keys: readonly Key[], from: readonly number[], to: readonly number[]): Key[] {
  const map = (t: number): number => {
    for (let i = 1; i < from.length; i++) if (t <= from[i] + 1e-9) return to[i - 1] + ((t - from[i - 1]) / (from[i] - from[i - 1])) * (to[i] - to[i - 1]);
    return to[to.length - 1];
  };
  return keys.map((k) => ({ ...k, t: map(k.t) }));
}
/** HIS SLAM (the game's `attack`, 35 frames at 30 a second, landing at 0.85 s: monster_moves.gd "guardian" slam): the brutes' leader's
 *  woodsman's overhead blow, at his own moments: up in both hands, cocked back over his head with a roar, held (the warning), brought
 *  over and down, its head driven into the floor dead ahead of him; heaved out and laid back on his shoulder by 1.15 s. */
/** A foot rocked onto its toes by `toe` (0 to 1, 50 degrees at 1): its ankle raised and moved forward so that its toes stay where they
 *  stood with the foot flat and its ankle at `a0` (the main chat's `onToes`, 19 Dec 2026: else the toes go under the floor). */
const onToes = (a0: V3, toe: number): V3 => {
  const p = toe * 50 * (Math.PI / 180);
  return [a0[0] + 15.04 * (1 - Math.cos(p)) + 0.2 * Math.sin(p), a0[1], 3.8 + 15.04 * Math.sin(p) + 0.2 * Math.cos(p)];
};
const toes = (t: number): Partial<BrPose> => ({ toeL: t, toeR: t, footL: onToes(BR_STAND.footL, t), footR: onToes(BR_STAND.footR, t) });
const GD_SLAM_RAW: BrClip = {
  long: 34 / 30,
  frames: 35,
  fps: 30,
  holds: [[0.37, 0.767]],
  strikes: [[0.767, GD_SLAM]],
  slam: GD_SLAM,
  guard: true,
  // (THE ATTACK STANDARD, the card of 6551f6414 and the main chat's brief of 19 Dec 2026: the club hoisted up before him in both
  // hands and over his head, and cocked back behind it, he up on his toes, arched back, roaring, held and straining till the last;
  // then down in two frames, its head driven onto the floor dead ahead of him, where it lies crushed into the stone five frames and
  // more with his weight on it, his head up and his eyes on what he struck; then heaved free over the last frames and laid back on
  // his shoulder)
  keys: [
    { t: 0, p: {} },
    // (the club's head tipped off his shoulder out at his right side, wide of his head from behind)
    { t: 1 / 30, p: { handR: [17, -23, 53], club: norm([-0.55, -0.75, 0.35]) } },
    // (hoisted up at his right side, both hands going to the haft, its head wide of his face)
    { t: 0.1, p: { twist: -6, lean: 10, handR: [16, -30, 54], club: norm([0.3, -0.8, 0.5]), twoHand: 0, grip: 9, handL: [10, 16, 20], headUp: 8, jaw: 0.3 } },
    // (up his right side, outside his shoulder, his left hand coming up his left side, outside his shoulder, to the haft behind his
    // head: both hands on it only once the club is over his middle line, where both his arms reach it; held as the brutes hold theirs, the right fist a hand and a half up the haft)
    { t: 0.167, p: { twist: -3, lean: 6, handR: [14, -28, 60], club: norm([0.1, -0.4, 0.91]), twoHand: 0.15, grip: 11.5, headUp: 4, jaw: 0.45, handL: [11, -15.99, 32.67] } },
    { t: 0.2, p: { twist: 0, lean: 2, hip: [-1, 0, 2], handR: [6, -20, 68], club: norm([-0.1, -0.25, 0.96]), twoHand: 0.3, handL: [9.41, -11.47, 35.26], headUp: 2, jaw: 0.6 } },
    { t: 0.25, p: { lean: -6, hip: [-1.5, 0, 4], handR: [-6, -12, 71], club: norm([-0.35, -0.12, 0.93]), twoHand: 0.5, handL: [-1.1, -10.32, 57.99], elbowL: [-0.5, 1, 0.9] } },
    // (cocked back above and behind the crown of his head, both fists on his middle line, elbows up and wide, up on his toes; his head
    // DOWN and forward, glaring from under his raised arms at the one he will strike)
    { t: 0.3, p: { lean: -14, hip: [-2, 0, 7], ...toes(0.4), handR: [-15, -5, 71], club: norm([-0.5, -0.04, 0.86]), twoHand: 0.7, handL: [-9.98, -4.6, 62.36], headUp: -2, jaw: 0.9, fist: 1, elbowL: [-0.5, 1, 0.9] } },
    { t: 0.333, p: { lean: -20, hip: [-2.5, 0, 8.5], handR: [-19.5, -2, 70.5], club: norm([-0.56, 0, 0.83]), twoHand: 0.9, handL: [-14.75, -2, 63.45], elbowL: [-0.5, 1, 0.9] } },
    { t: 0.37, p: { lean: -26, hip: [-3, 0, 10.3], ...toes(0.6), handR: [-21.5, 0, 68.5], club: norm([-0.6, 0, 0.8]), twoHand: 1, headUp: -6, jaw: 1, elbowL: [-0.5, 1, 0.9] } },
    // (HELD, straining: he trembles, the club cocked behind his head)
    { t: 0.52, p: { lean: -27, headUp: -5, hip: [-3.3, 0, 10.7], handR: [-22, 0.4, 68.9], elbowL: [-0.5, 1, 0.9] } },
    { t: 0.6, p: { lean: -26, headUp: -7, hip: [-3, 0, 10.1], handR: [-21.3, -0.4, 68.2], elbowL: [-0.5, 1, 0.9] } },
    { t: 0.68, p: { lean: -27.5, headUp: -6, jaw: 0.9, hip: [-3.4, 0, 10.5], handR: [-22.1, 0.3, 68.8], elbowL: [-0.5, 1, 0.9] } },
    { t: 0.767, p: { lean: -28, headUp: -6, jaw: 1, hip: [-3.5, 0, 10.5], handR: [-22.3, 0, 68.9], club: norm([-0.6, 0, 0.8]), ...toes(0.5), elbowL: [-0.5, 1, 0.9] } },
    // STRIKE: two frames. Over his head ...
    { t: 0.8, e: 'lin', p: { lean: 8, headUp: 20, hip: [0.5, 0, 0], ...toes(0), handR: [-6.6, 2.8, 63.7], club: norm([0.336, 0.754, 0.564]), elbowL: [-0.04, 0.82, -0.57] } },
    // ... and its head driven onto the floor dead ahead of him, his weight down into his knees, his head up on what he struck
    { t: GD_SLAM, e: 'lin', p: { hip: [4, 0, -12], lean: 38, headUp: 22, jaw: 1, handR: [29, -2, 23.5], club: norm([0.97, 0, -0.24]) } },
    // (BURIED, held: it lies crushed into the stone; he leans his weight on it, glaring)
    { t: 0.9, e: 'out', p: { hip: [4, 0, -12.6], lean: 39, headUp: 26, handR: [28.6, -2, 22] } },
    { t: 0.967, p: { hip: [4, 0, -12.8], lean: 39.5, headUp: 28, jaw: 0.9, handR: [28.4, -2, 21.8] } },
    { t: 1.0, p: { hip: [3.8, 0, -12.6], lean: 39, headUp: 27, jaw: 1, handR: [28.5, -2, 22] } },
    // (HEAVED free: wrenched up out of the stone over three frames and swung up at his right side, wide of his head, back onto his
    // shoulder)
    { t: 1.033, p: { hip: [3.4, 0, -11], lean: 36, headUp: 20, jaw: 0.8, handR: [30, -12, 30], club: norm([0.7, -0.45, 0.45]), twoHand: 0.4, handL: [20, 6, 22] } },
    { t: 1.067, p: { hip: [2.4, 0, -8], lean: 30, headUp: 16, jaw: 0.6, handR: [22, -24, 40], club: norm([0.3, -0.75, 0.58]), twoHand: 0, handL: [14, 14, 16] } },
    { t: 1.1, p: { hip: [1, 0, -3.5], lean: 22, twoHand: 0, grip: GRIP0, handR: [17, -24, 48], club: norm([-0.45, -0.7, 0.55]), handL: [8, 19, -5], fist: 0.4, jaw: 0.2, headUp: 14 } },
    { t: 34 / 30, p: { hip: [0, 0, 0], lean: 18, twoHand: 0, grip: GRIP0, handR: BR_STAND.handR, club: BR_STAND.club, handL: BR_STAND.handL, fist: BR_STAND.fist, jaw: 0, headUp: 14 } },
  ],
};
/** HIS SLAM, every key telling his left elbow its way (the main chat's rule of 19 Dec 2026: if a key gives an elbow its way, every key
 *  does, the stand's included): out and up wide through the lift and the hold, where the keys give it; elsewhere the way he bends it
 *  of himself at that key (elbowHint), so that nothing else of him changes. */
export const GD_SLAM_CLIP: BrClip = (() => {
  // (HIS LEFT HAND JOINING THE CLUB, the main chat's mend of 19 Dec 2026: from his side, frame 3, to the haft, frame 11, in one steady
  //  motion, never further off the haft's line than the frame before, his grip closing as it comes (twoHand rising). Frame 4 is keyed
  //  so: the pose the keys give there, all but his left hand, so that nothing else of him moves.)
  const k4 = 4 / 30;
  const keys = [...GD_SLAM_RAW.keys];
  keys.splice(keys.findIndex((k) => k.t > k4), 0, { t: k4, p: { ...keyed(GD_SLAM_RAW, k4), elbowL: undefined, handL: [10.35, 4.8, 24.43], twoHand: 0.052 } });
  const raw: BrClip = { ...GD_SLAM_RAW, keys };
  const bare: BrClip = { ...raw, keys: raw.keys.map((k) => ({ ...k, p: { ...k.p, elbowL: undefined } })) };
  return { ...raw, keys: raw.keys.map((k) => (k.p.elbowL ? k : { ...k, p: { ...k.p, elbowL: elbowHint(poseAt(bare, k.t), 1) } })) };
})();
/** THE RED TROLL'S DEATH, his club let go and lying behind his feet on his own line (the dispatcher's look of 18 Dec: dropped
 *  behind his back-right, from toward you facing left it showed sticking up from behind his fallen body; out to his right it lay
 *  behind him from that side; on his own line, the four sides all look along his corners, and floor shows between club and body
 *  from every side). GD_DROP: where it lies, and where its head strikes the floor (its dust). */
export const GD_DROP = {
  // (where it lies at last: behind his feet, on his own line, its head furthest; and where its head first strikes the floor)
  land: { end: [-39, 1, 2.6] as V3, dir: norm([-0.995, -0.04, 0.01]) },
  head: [-85, -1, 3] as V3,
};
/** THE CLUB'S FALL (the second checker's fault 5, 18 Dec 2026: one frame from his hand to the floor): his fingers open and it slides
 *  back off his shoulder, its heavy head dipping; it drops, turning head-down in the air, out at his right side where every side
 *  sees it; its head strikes the floor first, the haft slaps down after it, bounces once and settles: all before he pitches over. */
const GD_FALL: { t: number; e?: 'in' | 'out'; end: V3; dir: V3 }[] = [
  { t: 0.17, end: [10, -15, 49], dir: norm([-0.96, -0.06, -0.27]) },
  { t: 0.23, e: 'in', end: [-12, -12, 40], dir: norm([-0.85, 0.02, -0.52]) },
  { t: 0.29, e: 'in', end: [-47.3, -1, 30.2], dir: norm([-0.82, 0, -0.57]) },
  { t: 0.35, e: 'in', end: [-39.5, 1, 3], dir: norm([-0.99, -0.04, 0.0]) },
  { t: 0.4, e: 'out', end: [-39.8, 1, 9], dir: norm([-45.2, -1.8, -5.5]) },
  { t: 0.45, e: 'in', end: GD_DROP.land.end, dir: GD_DROP.land.dir },
];
export const GD_DIE: BrClip = {
  ...BR_DIE,
  guard: true,
  keys: [
    ...BR_DIE.keys.map((k) => {
      if (!k.p.dropped) return k;
      const { dropped: _d, ...rest } = k.p;
      // (his emptied right hand hangs before his thigh, not over where the club lies behind him)
      return { ...k, p: rest.handR && k.t > 0.15 && k.t < 0.45 ? { ...rest, handR: (k.t < 0.3 ? [12, -19, 16] : [12, -18, 6]) as V3 } : rest };
    }),
    ...GD_FALL.map((f) => ({ t: f.t, ...(f.e ? { e: f.e } : {}), p: { dropped: { end: f.end, dir: f.dir } } })),
  ]
    // (FORCE, the dispatcher's of 19 Dec 2026: he lands with weight: his chest bounces up off the floor and slams down again, once more
    // a little, and lies)
    .map((k) => (k.t === 0.88 ? { ...k, p: { ...k.p, fall: 64, headUp: 26 } } : k.t === 0.96 ? { ...k, p: { ...k.p, fall: 87 } } : k))
    .concat([{ t: 1.0, e: 'out', p: { fall: 80 } }, { t: 1.03, e: 'in', p: { fall: 85 } }] as Key[])
    .sort((x, y) => x.t - y.t),
};
/** HIS SWING (the game's `swing`, 35 frames, struck on frame 18 at 0.6 s): the main chat's key poses of 19 Dec 2026 (his rear up
 *  tall on his back leg, the club laid out behind him and held; two frames of stride and round-house onto a hero's chest dead ahead;
 *  carried on round to his left, level, sinking; swung back low across his front and hoisted onto his shoulder), ported as they are
 *  in art/guardian_swing_keys.ts; strength 3 is the one baked (the owner's pick of 19 Dec 2026). */
const GD_SWING_AT = (k: number): BrClip => {
  const s = guardSwingKeys(k, BR_STAND);
  return { long: 34 / 30, frames: 35, fps: 30, holds: s.holds, strikes: s.strikes, guard: true, keys: s.keys };
};
export const GD_SWING: BrClip = GD_SWING_AT(3);
/** HIS RUN (FORCE, the dispatcher's of 19 Dec 2026: “the run leans a quarter to a third of his height, legs pumping wide”): the
 *  green troll's run, flung far further forward over his feet, his strides long and wide, bounding. */
function guardRun(t: number): BrPose {
  const q = runPose(t, RUN_V / GUARD_K);
  const ph = (((t / RUN_T) % 1) + 1) % 1;
  const fly = Math.abs(Math.sin(2 * Math.PI * ph));
  const wide = (f: V3, s: number): V3 => [f[0] * 1.45 + 4, f[1] + s * 3.5, f[2] * 1.4];
  return toesUp({ ...q, lean: 64, hip: [9, 0, -5 + fly * 6], headUp: 46, footR: wide(q.footR, -1), footL: wide(q.footL, 1), handL: [18 + 16 * Math.cos(2 * Math.PI * ph), 19, 6 + 10 * fly], swing: [-18, 0, fly * 3] });
}
/** HIS STOP (FORCE: “a skid with a spray of dust longer than he is, his body thrown back over his heels”): the green troll's, his feet
 *  thrust further out before him and his body flung back over them. */
function guardStop(far: number): BrClip {
  const c = chargeStop(far);
  const back = (k: Key): Key => (k.t > 0 && k.t < 0.42 ? { ...k, p: { ...k.p, lean: -42, headUp: 0, hip: [(k.p.hip ?? [0, 0, 0])[0] - 9, 0, -9], footL: k.p.footL ? [k.p.footL[0] + 8, 13, 4] : undefined, footR: k.p.footR ? [k.p.footR[0] + 6, -12, 4] : undefined, handR: [12, -30, 44], club: norm([-0.85, -0.3, 0.42]), handL: [20, 24, 30] } } : k);
  const first = (k: Key): Key => (k.t === 0 ? { ...k, p: { ...k.p, handR: [15, -24, 49], club: norm([-0.9, -0.2, 0.3]) } } : k);
  const keys = c.keys.map(back).map(first).map((k) => ({ ...k, p: Object.fromEntries(Object.entries(k.p).filter(([, v]) => v !== undefined)) as Key['p'] }));
  // (HIS STOP'S ENTRY, the main chat's mend of 19 Dec 2026: from the run he went upright and leaning back in one frame. Now the stop
  //  starts as the run leaves him, low and forward, the club on his shoulder; his feet shoot forward under him first (frame 2), his
  //  chest and head come up and back after them (frame 4), and the skid's pose arrives on frame 6, not 3.6. Its carry, its length and
  //  its keys from 0.42 s on as they were.)
  const carried = (t: number): number => far * (1 - Math.pow(1 - Math.min(1, t / 0.4), (11 * 0.4) / 1.2));
  const skid = keys.find((k) => k.t === 0.12) as Key;
  const SK = 0.2;
  const shift = carried(SK) - carried(0.12);
  const moved: Key = { ...skid, t: SK, e: 'lin', p: { ...skid.p, hip: [(skid.p.hip as V3)[0] + shift, 0, (skid.p.hip as V3)[2]], footL: [(skid.p.footL as V3)[0] + shift, 13, 4], footR: [(skid.p.footR as V3)[0] + shift, -12, 4] } };
  const RUN_CLUB = norm([-0.972, -0.105, 0.209]);
  const k0: Key = { ...keys[0], p: { ...keys[0].p, lean: 64, hip: [9, 0, -3], headUp: 46, jaw: 0.8, handR: [20, -19, 52], club: RUN_CLUB, handL: [18, 19, 10] } };
  const f2 = 2 / 30;
  const f4 = 4 / 30;
  const k2: Key = { t: f2, e: 'lin', p: { lean: 40, hip: [carried(f2) + 5, 0, -6], headUp: 36, footL: [carried(f2) + 18, 13, 4], footR: [carried(f2) + 8, -12, 4], handR: [20, -20, 51], club: RUN_CLUB } };
  const k4: Key = { t: f4, e: 'lin', p: { lean: -10, hip: [carried(f4) - 7, 0, -8.5], headUp: 8, footL: [carried(f4) + 20, 13, 4], footR: [carried(f4) + 8, -12, 4], handR: [16, -25, 48], club: norm([-0.91, -0.2, 0.32]), handL: [20, 22, 24] } };
  return { ...c, guard: true, keys: [k0, k2, k4, moved, ...keys.filter((k) => k.t > 0.12)] };
}
/** HIS WALK (the main chat's mend of 19 Dec 2026: the shared walkPose rocks a foot onto its toes, as it leaves the floor and as it
 *  is set down, without raising its ankle, so that its toes went under the floor on four frames): the brutes' walk, his stride as it
 *  was, each foot that is on its toes raised and brought forward as `onToes` raises it (its toes where they would be flat, its ankle
 *  over them), whatever its own lift. */
function guardWalk(t: number): BrPose {
  return toesUp(walkPose(t, GD_WALK_T, (GD_WALK_V * GD_WALK_T) / 2));
}
/** Each foot that is on its toes raised and brought forward as `onToes` raises it (its toes where they would stand flat, its ankle
 *  over them), on top of whatever lift it has: so that no toe goes under the floor (his walk, and his charge's wind-up and run). */
function toesUp(q: BrPose): BrPose {
  const lift = (a: V3, toe: number): V3 => {
    if (toe <= 0) return a;
    const o = onToes([a[0], a[1], 4], toe);
    return [o[0], a[1], o[2] + (a[2] - 4)];
  };
  return { ...q, footL: lift(q.footL, q.toeL), footR: lift(q.footR, q.toeR) };
}
/** HIS STOP'S LEGS (the main chat's of 19 Dec 2026: a leg drawn 34 long, where a leg is 24.5, as his feet are flung out before him):
 *  a foot flung further than his leg reaches is set at the full stretch of his leg, straight, on the floor where it was (as far
 *  out as a leg can fling it, no further); his hips and his skid as they were. */
function legsReach(q: BrPose): BrPose {
  const J = jointsOf(q);
  const reach = (s: 1 | -1, a: V3): V3 => {
    const h = J.leg[s].hip;
    const far = 24.4;
    const dy = a[1] - h[1];
    const dz = a[2] - h[2];
    if (Math.hypot(a[0] - h[0], dy, dz) <= far) return a;
    const dx = Math.sqrt(Math.max(0, far * far - dy * dy - dz * dz));
    return [h[0] + Math.sign(a[0] - h[0] || 1) * dx, a[1], a[2]];
  };
  return { ...q, footL: reach(1, q.footL), footR: reach(-1, q.footR) };
}
/** HIS CHARGE'S GATHER (the main chat's ruling of 19 Dec 2026: the gather is the charge's wind-up, and must move 0.575 of his height:
 *  “A bull about to charge: he drops low, his head and leading shoulder driven down and BACK, his weight rocked onto the back foot, a
 *  forefoot scraping; coiled and held at the end, then he explodes out of it”). His own, the brutes' left as they are: 28 frames at
 *  30 a second (the game's windup 0.9 s), the coil held from 0.74. */
const GD_COIL: Partial<BrPose> = { lean: 62, headUp: 44, jaw: 0.8, hip: [-16, 0, -14], roll: -6, handL: [10, 18, 6], fist: 1 };
const GD_CHARGE_WIND: BrClip = {
  long: 0.9,
  frames: 28,
  fps: 30,
  holds: [[0.74, 0.9]],
  keys: [
    { t: 0, p: {} },
    // (down: his head and shoulder dropped, his free fist before him)
    { t: 0.14, p: { lean: 40, headUp: 32, jaw: 0.5, hip: [1, 0, -7], handL: [16, 15, 8], fist: 0.9 } },
    // (rocked back onto his back foot as his right forefoot scrapes back: lifted, dragged back, lifted again, dragged again)
    { t: 0.26, p: { hip: [-7, 0, -10], lean: 50, footR: [-6, -11.5, 9], toeR: 0.5 } },
    { t: 0.36, e: 'in', p: { hip: [0, 0, -8], lean: 42, footR: [-13, -11.5, 4], toeR: 0.3 } },
    { t: 0.48, p: { hip: [-9, 0, -12], lean: 54, footR: [-6, -11.5, 8], toeR: 0.5 } },
    { t: 0.6, e: 'in', p: { hip: [-2, 0, -9], lean: 46, footR: [-14, -11.5, 4], toeR: 0.4, jaw: 1, headUp: 36 } },
    // (THE COIL: driven down and back over his back foot, his head low and his eyes on the one he will hit; held, then out of it)
    { t: 0.74, p: { ...GD_COIL } },
    { t: 0.9, p: { ...GD_COIL, hip: [-17, 0, -14.5], toeR: 0.6 } },
  ],
};
/** THE SWING AT THREE STRENGTHS (the attack standard 4.6): 3 is GD_SWING, the one baked (the owner's pick of 19 Dec 2026); 1 and 2
 *  the main chat's keys at those strengths, kept for the port's test and the cards (not baked): its pictures at `GD_STRENGTH.k`. The
 *  same list's length, the blow on the same frame. */
export const GD_STRENGTH = { k: 3 };
const GD_SWINGS: BrClip[] = [GD_SWING_AT(1), GD_SWING_AT(2), GD_SWING];
export function gdSwing(k: number): BrClip {
  return GD_SWINGS[Math.max(1, Math.min(3, Math.round(k))) - 1];
}
export const GD_CLIPS: Record<string, BrClip> = {
  idle: { ...BR_IDLE, frames: 15, fps: 10, guard: true },
  walk: { long: GD_WALK_T, frames: 12, fps: 16, loop: true, keys: [{ t: 0, p: {} }], fn: (t) => guardWalk(t), carry: (t) => GD_WALK_V * t, guard: true },
  attack: GD_SLAM_CLIP,
  die: GD_DIE,
  swing: GD_SWING,
  chargeWind: { ...GD_CHARGE_WIND, guard: true, fix: (q: BrPose): BrPose => ({ ...toesUp(q), kiltOnFloor: true }) },
  charge: { long: RUN_T, frames: 6, fps: 30, loop: true, keys: [{ t: 0, p: {} }], fn: (t) => guardRun(t), carry: (t) => (RUN_V / GUARD_K) * t, guard: true },
  chargeStop: { ...guardStop((1.2 * TILE3) / GUARD_K), fix: (q: BrPose): BrPose => legsReach(toesUp(q)) },
};
