// THE FOREMAN'S MOVES (docs/gameplay/quarry_foreman.md parts 4 and 10: “WHAT ART MUST DRAW: THE FOREMAN”), a moment at a time, for
// his sculpt (art/foreman_sculpt.ts) and his pictures (art/foreman_art.ts). Each clip is a run of KEY POSES, each the whole of him
// at a moment (what a key does not say, the key before it says), eased from one to the next as his rulebook's Animations ask: a big
// wind-up ending in a HELD pose (trembling with the strain), the strike in two frames, the blow's weight carried through, a big
// wind-down. Where he stands is kept as the game keeps it: a move that drives him on (the point's drive, roughing out's steps, the
// slab's stumble) is ground the game covers (foreman.gd `carried`, from `fmCarry`'s own table), so each pose is given where he stood
// as the move began and drawn back over the floor point under him; his feet stay where they were set on the floor (FEET GRIP THE
// FLOOR), what hangs off him is left behind by his going (LOOSE THINGS FOLLOW), and he breathes when he stands.

import type { V3 } from './skeleton';
import { add, cross, mul, norm, sub } from './skeleton';
import { ARM_UP, BUTT, CHISEL, FM_STAND, FORE_W, GRIP_ANGLE, HAFT, HAND, HEAD_HALF, HEAD_R, TILE3, WRIST_SNAP, bend, chiselButt, chiselPoint, inReach, malletHead, shoulderOf, trunkOf } from './foreman_sculpt';
import type { FmPose } from './foreman_sculpt';

/** Frames a second of his moves (the game's CLIP_FPS), of his stand, of his walk, of his work at the bed. */
export const FM_FPS = 30;
export const FM_IDLE_FPS = 10;
export const FM_WALK_FPS = 16;
export const FM_WORK_FPS = 10;

const D = Math.PI / 180;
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

/** How one key is eased into from the one before it: `io` in and out, `lin` straight (a strike's two frames), `out` fast then
 * settling (the blow's weight carried through), `in` slow then fast (falling), `step` held until it, then at once. */
export type Ease = 'io' | 'lin' | 'out' | 'in' | 'step';
export interface Key {
  t: number;
  p: Partial<FmPose>;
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

const OWN_WAY: Record<string, V3> = { kneeL: [1, 0.12, 0], kneeR: [1, -0.12, 0], elbowL: [-0.7, 0.5, -0.8], elbowR: [-1, -0.2, -0.3], mallet: [0, 0, -1], face: [1, 0, 0], chisel: [1, 0, 0] };
const DIRS = ['mallet', 'face', 'chisel', 'kneeL', 'kneeR', 'elbowL', 'elbowR'] as const;
const POS = ['hip', 'handR', 'handL', 'footL', 'footR', 'swing'] as const;
const HIP_ANGLES = [['hipLean', 'lean', 0.35], ['hipTwist', 'twist', 0.4], ['hipRoll', 'roll', 0.35]] as const;
const NUMS = ['breath', 'lean', 'twist', 'roll', 'headUp', 'headTurn', 'grip', 'toeL', 'toeR', 'heat', 'eyes', 'smear', 'split', 'turn', 'crumble'] as const;

/** The pose between two whole poses. */
export function between(a: FmPose, b: FmPose, k: number): FmPose {
  const q: FmPose = { ...a };
  const Q = q as unknown as Record<string, unknown>;
  const A = a as unknown as Record<string, unknown>;
  const B = b as unknown as Record<string, unknown>;
  for (const n of NUMS) if (A[n] !== undefined || B[n] !== undefined) Q[n] = lerp((A[n] as number) ?? 0, (B[n] as number) ?? 0, k);
  for (const n of POS) Q[n] = lerp3(A[n] as V3, B[n] as V3, k);
  // (HIS FISTS GO ROUND IN ARCS about his shoulders, as an arm swings, never straight through his shoulder: each fist's way from its
  // shoulder turned from the one pose's to the other's, its reach between)
  const ta = trunkOf(a);
  const tb = trunkOf(b);
  for (const [n, s] of [['handL', 1], ['handR', -1]] as const) {
    const sa = sub(ta([0, s * 21, 91]), a.hip);
    const sb = sub(tb([0, s * 21, 91]), b.hip);
    const va = sub(a[n], sa);
    const vb = sub(b[n], sb);
    const la = Math.hypot(va[0], va[1], va[2]);
    const lb = Math.hypot(vb[0], vb[1], vb[2]);
    if (la < 1 || lb < 1) continue;
    q[n] = add(lerp3(sa, sb, k), mul(slerp(va, vb, k), lerp(la, lb, k)));
  }
  // (his hips' own turn: where a pose does not say it, the share of his body's turn his hips take)
  for (const [n, of, share] of HIP_ANGLES) {
    if (A[n] === undefined && B[n] === undefined) continue;
    Q[n] = lerp((A[n] as number | undefined) ?? (A[of] as number) * share, (B[n] as number | undefined) ?? (B[of] as number) * share, k);
  }
  for (const n of DIRS) {
    if (A[n] === undefined && B[n] === undefined) continue;
    // (a joint's own way where a pose does not say: his knees forward, his elbows back and out)
    Q[n] = slerp((A[n] ?? OWN_WAY[n]) as V3, (B[n] ?? OWN_WAY[n]) as V3, k);
  }
  q.tally = k >= 1 ? b.tally : a.tally;
  // (an arm set whole by a move holds only at that move's own pose: between two poses, his elbow is found from his fist)
  q.armL = k <= 0 ? a.armL : k >= 1 ? b.armL : undefined;
  q.armR = k <= 0 ? a.armR : k >= 1 ? b.armR : undefined;
  q.rimless = k >= 1 ? b.rimless : a.rimless;
  q.wedges = Math.round(lerp(a.wedges, b.wedges, k));
  if (a.dropped || b.dropped) {
    if (a.dropped && b.dropped) {
      q.dropped = { head: lerp3(a.dropped.head, b.dropped.head, k), haft: slerp(a.dropped.haft, b.dropped.haft, k), face: slerp(a.dropped.face, b.dropped.face, k) };
    } else q.dropped = k >= 1 ? b.dropped : a.dropped;
  }
  return q;
}

/** A clip of his: its keys (each the whole of him, built up from the keys before it), how long, how many frames, its pace. */
export interface FmClip {
  long: number;
  frames: number;
  fps: number;
  keys: Key[];
  /** How far it has carried him on, his own lengths, `t` seconds in (the game covers this ground: foreman.gd). */
  carry?: (t: number) => number;
  /** Where he trembles, held with the strain (the warning poses). */
  holds?: readonly (readonly [number, number])[];
  /** Its strikes, each from its start to its blow: after-images and smears through them. */
  strikes?: readonly (readonly [number, number])[];
  /** Round and round (his stand, his walk, his work). */
  loop?: boolean;
}

/** A clip's keys made whole: each from the one before it. */
function whole(keys: readonly Key[], from: FmPose = FM_STAND): { t: number; q: FmPose; e: Ease }[] {
  let q = from;
  return keys.map((k) => {
    q = { ...q, ...k.p };
    return { t: k.t, q, e: k.e ?? 'io' };
  });
}
const WHOLE = new Map<FmClip, { t: number; q: FmPose; e: Ease }[]>();
function keysOf(c: FmClip): { t: number; q: FmPose; e: Ease }[] {
  let w = WHOLE.get(c);
  if (!w) {
    w = whole(c.keys, c.keys[0] && (c.keys[0].p as FmPose).hip ? ({ ...FM_STAND, ...c.keys[0].p } as FmPose) : FM_STAND);
    WHOLE.set(c, w);
  }
  return w;
}
/** A clip's pose `t` seconds in, where he stood as it began (its keys between). */
export function keyed(c: FmClip, t: number): FmPose {
  const w = keysOf(c);
  if (t <= w[0].t) return w[0].q;
  for (let i = 1; i < w.length; i++) {
    if (t <= w[i].t) {
      const a = w[i - 1];
      const b = w[i];
      return between(a.q, b.q, eased(b.e, (t - a.t) / Math.max(1e-6, b.t - a.t)));
    }
  }
  return w[w.length - 1].q;
}

/** A pose carried back `c` of his own lengths: where he stood as the move began to where he is now (his hands go with his hip). */
export function shifted(q: FmPose, c: number): FmPose {
  if (!c) return q;
  const back: V3 = [-c, 0, 0];
  const out: FmPose = { ...q, hip: add(q.hip, back), footL: add(q.footL, back), footR: add(q.footR, back) };
  if (q.dropped) out.dropped = { ...q.dropped, head: add(q.dropped.head, back) };
  return out;
}

// =================================================================================================
// HOW HE HOLDS HIS TOOLS: the mallet's head brought to where it strikes

/** The mallet's head brought onto the butt of his chisel (`face` its striking face's way, the way the blow goes; `dir` the haft's
 * way from his fist to its head, square to `face`; `grip` how far up the haft his fist is): his right fist where it must be. */
function onButt(base: Partial<FmPose>, face: V3, dir: V3, grip = 0): Partial<FmPose> {
  const Q: FmPose = { ...FM_STAND, ...base };
  const butt = chiselButt(Q);
  const f = norm(face);
  const head = sub(butt, mul(f, HEAD_HALF));
  return headAt(base, head, f, dir, grip);
}
/** The mallet's head brought to `head` (where he stood, his own lengths). */
function headAt(base: Partial<FmPose>, head: V3, face: V3, dir: V3, grip = 0): Partial<FmPose> {
  const Q: FmPose = { ...FM_STAND, ...base };
  // (the haft square to the head's line: what of `dir` lies along `face` taken out)
  const f = norm(face);
  const d0 = norm(dir);
  const d = norm(sub(d0, mul(f, dot3(d0, f))), d0);
  const fist = sub(head, mul(d, HAFT - grip));
  return { ...base, handR: sub(fist, Q.hip), mallet: d, face: f, grip };
}
/** His chisel's point brought to `at` (where he stood), the chisel pointing `way`: his left fist where it must be. */
function pointAt(base: Partial<FmPose>, at: V3, way: V3): Partial<FmPose> {
  const Q: FmPose = { ...FM_STAND, ...base };
  const w = norm(way);
  return { ...base, handL: sub(sub(at, mul(w, CHISEL)), Q.hip), chisel: w };
}
/**
 * A FIST SET FROM ITS SHOULDER, as an arm is posed (`s` 1 his left, -1 his right): `v` from the shoulder in his chest's own lengths
 * (forward, out to that side, up) as he is at `base`; given from his pelvis, as his fists are.
 */
function fromShoulder(base: Partial<FmPose>, s: number, v: V3): V3 {
  const Q: FmPose = { ...FM_STAND, ...base };
  const T = trunkOf(Q);
  return sub(T([v[0], s * (21 + v[1]), 91 + v[2]]), Q.hip);
}
/** A way given in his chest's own lengths (forward, to his left, up) as he is at `base`, where it goes. */
function chestWay(base: Partial<FmPose>, v: V3): V3 {
  const T = trunkOf({ ...FM_STAND, ...base });
  return norm(sub(T(v), T([0, 0, 0])));
}

// =================================================================================================
// HIS STAND, HIS WALK

/** (HIS STAND: fmStill, below, with his hands.) */

/** His second phase's look, at a moment: no stones, his fire up and flickering, his chalk smeared. */
export const PHASE2 = (t: number): Partial<FmPose> => ({ tally: false, heat: 0.88 + 0.12 * Math.sin(t * 21) * Math.sin(t * 7.3), smear: 1 });

/** A stride, his own lengths (two to a round of his walk: 0.9 tiles each), and his walk's round. */
export const STRIDE = 0.9 * TILE3;
export const WALK_LONG = 1.0;

/** HIS WALK (16 at 16 a second, round and round, 1 s: two strides of 0.9 tiles): long strides, upright, the mallet carried low by the
 * haft, the chisel-fist forward; the planted foot going back under him as fast as he goes on (FEET GRIP THE FLOOR). */
export function fmWalk(t0: number, second = false): FmPose {
  const ph = (((t0 / WALK_LONG) % 1) + 1) % 1;
  const half = STRIDE / 2;
  const foot = (p: number, side: number): { at: V3; toe: number } => {
    const q = ((p % 1) + 1) % 1;
    if (q < 0.5) {
      // (planted: from before him to behind him, rolling onto its toes as it goes)
      const k = q / 0.5;
      return { at: [half - k * STRIDE, side * 11.5, 5], toe: k > 0.72 ? (k - 0.72) / 0.28 * 0.55 : 0 };
    }
    const k = (q - 0.5) / 0.5;
    const s = smooth(k);
    return { at: [-half + s * STRIDE, side * 11.5 + side * Math.sin(Math.PI * k) * 1.5, 5 + Math.sin(Math.PI * k) * 9], toe: k < 0.3 ? 0.55 * (1 - k / 0.3) : 0 };
  };
  const L = foot(ph, 1);
  const R = foot(ph + 0.5, -1);
  const w = 2 * Math.PI * ph;
  // (HIS WEIGHT: down onto each foot as it lands, his knees taking it, up over it as he passes; his pelvis swung out over the foot under
  // him and dropped on the side of the swinging leg; his hips turned with the leg going forward, his shoulders against them)
  const c2 = Math.cos(2 * w);
  const land = Math.max(0, Math.cos(2 * w - 0.5));
  const bob = -1.4 - 1.9 * c2 - land * 1.2;
  const q: FmPose = {
    ...FM_STAND,
    breath: 0.5 + 0.5 * Math.sin(2 * w),
    hip: [0, Math.sin(w) * 2.8, bob],
    hipTwist: -7 * Math.cos(w),
    hipRoll: -4.2 * Math.sin(w),
    hipLean: 3,
    lean: 8 + land * 2.4,
    twist: 8 * Math.cos(w),
    roll: 2.6 * Math.sin(w),
    headTurn: -6 * Math.cos(w),
    headUp: -land * 3 + 1,
    footL: L.at,
    footR: R.at,
    toeL: L.toe,
    toeR: R.toe,
    // (the mallet carried low by the haft, swinging with his arm, its head a moment behind it; the chisel-fist swinging against it)
    handR: [5 + 9 * Math.cos(w), -25, 53 + Math.max(0, Math.cos(w)) * 4],
    mallet: norm([0.48 + 0.3 * Math.cos(w - 0.9), -0.1, -0.86]),
    face: [1, 0, 0],
    grip: 8,
    handL: [22 - 7 * Math.cos(w), 16, 61 + Math.max(0, -Math.cos(w)) * 5],
    chisel: norm([0.92, 0.05, -0.36 - 0.12 * Math.cos(w)]),
    swing: [-4 - c2 * 1.5, Math.sin(w) * 3, c2 * 2],
  };
  if (second) Object.assign(q, PHASE2(t0));
  return q;
}

/** SETTING OFF and STOPPING (6 frames each, 0.2 s): from his stand into his walk's first step, and out of it. */
export function fmSetOff(t: number, second = false): FmPose {
  const k = smooth(t / 0.2);
  const q = between(fmStill(0, second), fmWalk(0, second), k);
  q.footL = add(q.footL, [0, 0, Math.sin(Math.PI * k) * 6]);
  q.hip = add(q.hip, [0, 0, -Math.sin(Math.PI * k) * 1.5]);
  q.swing = [-6 * k, 0, 0];
  return q;
}
export function fmHalt(t: number, second = false): FmPose {
  const k = smooth(t / 0.2);
  const q = between(fmWalk(0, second), fmStill(0, second), k);
  q.footR = add(q.footR, [0, 0, Math.sin(Math.PI * k) * 6]);
  q.swing = [5 * Math.sin(Math.PI * k), 0, 1];
  return q;
}

// =================================================================================================
// HIS MOVES

const S = FM_STAND;
/** (where the point's drive takes him, his own lengths: 1.2 tiles) */
export const DRIVE = 1.2 * TILE3;
/** (roughing out's steps: 0.8 tiles each) */
export const STEP_ON = 0.8 * TILE3;
/** (the slab's stumble: a little ground) */
export const STUMBLE = 14;

// --- THE POINT (41 frames, 1.35 s) ---

/** His body coiled for the point (the warning pose): the left foot forward, his weight sat back over the right, his hips turned a
 * little away and his chest wound far round past them, leant back over his back leg, his eyes still on the hero. */
const pointCoilBody = (o: number, small = false): Partial<FmPose> => ({
  hip: [o - 5, 0, -8],
  lean: small ? 7 : 3,
  hipLean: 4,
  twist: small ? -28 : -40,
  hipTwist: small ? -9 : -13,
  roll: -6,
  headTurn: small ? 22 : 33,
  headUp: -6,
  footL: [o + 21, 12, 5],
  footR: [o - 16, -14, 5],
  toeL: 0,
  toeR: 0.1,
  breath: 1,
  swing: [0, 0, 0],
  grip: 0,
});
/** Coiled for the point: the chisel-fist thrust out level at the hero; the mallet's fist high over his right shoulder, his elbow up
 * and out before him, the mallet laid back behind his head (`small`: the second's, only to his ear). */
const pointCoil = (o: number, small = false): Partial<FmPose> => {
  const b = pointCoilBody(o, small);
  return {
    ...b,
    handL: [44, 7, 81],
    chisel: norm([1, -0.03, 0]),
    handR: fromShoulder(b, -1, small ? [-3, 5, 17] : [-6, 6, 25]),
    mallet: chestWay(b, small ? [-0.8, -0.3, 0.25] : [-0.86, -0.22, -0.05]),
    face: chestWay(b, [0, 0, 1]),
  };
};
/** The mallet halfway round, whipping over his shoulder: his hips already round, his chest coming after them. */
const pointMid = (o: number): Partial<FmPose> => {
  const b: Partial<FmPose> = { hip: [o + 22, 0, -9], lean: 13, hipLean: 6, twist: -6, hipTwist: 14, roll: -1, headTurn: 6, headUp: -4, footL: [o + 42, 12, 10], footR: [o - 4, -14, 5], toeR: 0.45, swing: [-8, 0, 2] };
  return { ...b, handL: [46, 7, 76], chisel: [1, 0, -0.03], handR: fromShoulder(b, -1, [10, 4, 24]), mallet: chestWay(b, [0.15, 0.3, 0.95]), face: chestWay(b, [1, 0, -0.2]) };
};
/** THE BLOW's body: driven on 1.2 tiles along the wedge, deep in his lunge (high enough: his chisel at the hero's chest). */
const pointHitBody = (o: number): Partial<FmPose> => ({
  hip: [o + DRIVE + 5, 0, -8],
  lean: 17,
  hipLean: 8,
  twist: 8,
  hipTwist: 18,
  roll: 2,
  headTurn: -3,
  headUp: -3,
  footL: [o + DRIVE + 15, 12, 5],
  footR: [o + 28, -14, 7],
  toeL: 0,
  toeR: 0.6,
  handL: [45, 7, 74],
  chisel: norm([1, 0, -0.04]),
  swing: [-14, 0, 4],
});
/** THE BLOW: the mallet smashing the butt of his own fist. */
const pointHit = (o: number): Partial<FmPose> => onButt(pointHitBody(o), [1, 0, 0], [0.1, 1, 0.2]);

const POINT_KEYS = (o: number): Key[] => [
  { t: 0, p: { ...S, breath: 0.4 } },
  // (a breath in and a dip: his knees give, his head drops to the hero)
  { t: 0.07, p: { hip: [o - 1, 0, -3], lean: 6, headUp: -5, breath: 0.1, handR: [9, -23, 55] } },
  // (the left foot lifted forward, the chisel-fist coming up; the mallet swung back off the floor and up behind him like a pendulum,
  // his hips and chest beginning to turn away from it)
  {
    t: 0.22,
    p: (() => {
      const b: Partial<FmPose> = { hip: [o - 2, 0, -5], lean: 6, hipTwist: -6, twist: -18, roll: -3, footL: [o + 13, 13, 12], toeL: 0, headTurn: 14, headUp: -4, breath: 0.6 };
      return { ...b, handL: [33, 11, 72], chisel: norm([1, 0, -0.1]), handR: fromShoulder(b, -1, [-14, 7, -30]), mallet: chestWay(b, [-0.92, -0.15, 0.1]), face: chestWay(b, [0.1, 0, 1]) };
    })(),
  },
  // (the mallet swung on round, up and out behind him at the end of his arm: an arc, never his fist through his shoulder)
  {
    t: 0.31,
    p: (() => {
      const b: Partial<FmPose> = { hip: [o - 4, 0, -7], lean: 4, hipTwist: -11, twist: -32, roll: -5, footL: [o + 20, 12, 6], headTurn: 26, headUp: -5, breath: 0.9 };
      return { ...b, handL: [41, 8, 78], chisel: norm([1, -0.02, -0.03]), handR: fromShoulder(b, -1, [-24, 27, 8]), mallet: chestWay(b, [-0.45, -0.3, 0.85]), face: chestWay(b, [-0.85, 0, 0.45]) };
    })(),
  },
  { t: 0.4, p: pointCoil(o), e: 'out' },
  // (HELD: wound tighter, the knees sinking into it)
  { t: 0.61, p: (() => {
    const b = { ...pointCoilBody(o), twist: -43, hip: [o - 6, 0, -9] as V3 };
    return { ...pointCoil(o), ...b, handR: fromShoulder(b, -1, [-7, 6, 27]), mallet: chestWay(b, [-0.86, -0.22, -0.1]) };
  })() },
  { t: 0.633, p: pointMid(o), e: 'lin' },
  { t: 0.667, p: pointHit(o), e: 'lin' },
];
const POINT_DOWN = (o: number, at: number, k = 1): Key[] => {
  const hit = pointHit(o);
  const h = hit.hip as V3;
  const end = o + DRIVE;
  return [
    // (the blow's weight carried through: deeper into the lunge, the mallet jumping back off the butt, his head thrown on)
    { t: at + 0.06 * k, p: { ...onButt({ ...pointHitBody(o), hip: add(h, [2, 0, -2]), lean: 21, twist: 12, hipTwist: 20 }, [1, 0, 0], [0.05, 1, 0.45], 6), headUp: -9, swing: [-6, 0, 2] }, e: 'out' },
    { t: at + 0.15 * k, p: { hip: add(h, [1, 0, -2]), lean: 20, twist: 10, headUp: -6 } },
    // (the chisel wrenched back out of what it struck, a puff of grit; the mallet let swing down by his side)
    {
      t: at + 0.29 * k,
      p: (() => {
        const b: Partial<FmPose> = { hip: add(h, [-3, 0, 1]), lean: 12, hipLean: 6, twist: -4, hipTwist: 6, roll: -2, headUp: -2, headTurn: 4 };
        return { ...b, handL: [26, 12, 70], chisel: norm([0.95, 0, 0.2]), handR: fromShoulder(b, -1, [8, 4, -38]), mallet: norm([0.45, 0.1, -0.89]), face: [1, 0, 0], grip: 4, swing: [4, 0, 0] };
      })(),
    },
    // (straightening: the back foot brought up under him, the front drawn in, his weight coming back onto both)
    { t: at + 0.45 * k, p: { hip: [end + 1, 0, -4], lean: 6, hipLean: undefined, twist: 2, hipTwist: undefined, roll: 1, footR: [end - 4, -13, 12], toeR: 0.2, footL: [end + 6, 13, 5], handL: [18, 17, 56], chisel: S.chisel, handR: [11, -24, 58], mallet: norm([0.15, -0.05, -1]), headUp: 0 } },
    // (the mallet's head down on the floor; he comes up a little past his stand, and settles)
    { t: at + 0.58 * k, p: { ...S, hip: [end, 0, 0.6], lean: 1.5, footL: [end + 2, 13, 5], footR: [end - 1, -13, 5], toeR: 0, headUp: 2, breath: 0.9 } },
    { t: at + 0.683 * k, p: { ...S, hip: [end, 0, 0], footL: [end + 2, 13, 5], footR: [end - 1, -13, 5], breath: 0.5 } },
  ];
};

/** THE POINT. */
export const POINT: FmClip = {
  long: 1.35,
  frames: 41,
  fps: FM_FPS,
  keys: [...POINT_KEYS(0), ...POINT_DOWN(0, 0.667)],
  carry: (t) => driveOf(t, 0.6, 0.667),
  holds: [[0.4, 0.61]],
  strikes: [[0.6, 0.667]],
};
/** How far a drive has carried him: none before it, all of it once it has struck (its first frame half). */
function driveOf(t: number, a: number, b: number): number {
  if (t <= a) return 0;
  if (t >= b) return DRIVE;
  return DRIVE * eased('in', (t - a) / (b - a));
}

/** THE POINT TWICE (his second phase; 60 frames, 2.0 s): the first as above; turned to where the hero is now (the game turns him at
 * 0.72), re-coiled smaller and quicker, the mallet only to his ear; held from 1.10; struck 1.30 to 1.34, driven on again. */
export const POINT2: FmClip = {
  long: 2.0,
  frames: 60,
  fps: FM_FPS,
  keys: [
    ...POINT_KEYS(0),
    { t: 0.72, p: { ...onButt({ ...pointHitBody(0), hip: add(pointHitBody(0).hip as V3, [2, 0, -2]), lean: 21, twist: 12, hipTwist: 20 }, [1, 0, 0], [0.05, 1, 0.45], 6), headUp: -8, swing: [-3, 0, 0] }, e: 'out' },
    // (the back foot brought up under him, his weight back onto it, the mallet swung back up to his ear)
    { t: 0.92, p: { ...pointCoil(DRIVE, true), footR: [DRIVE - 6, -14, 12], toeR: 0.2, hip: [DRIVE + 4, 0, -6], twist: -12, hipTwist: 0 } },
    { t: 1.1, p: { ...pointCoil(DRIVE, true) }, e: 'out' },
    { t: 1.28, p: (() => {
      const b = { ...pointCoilBody(DRIVE, true), twist: -31, hip: [DRIVE - 6, 0, -9] as V3 };
      return { ...pointCoil(DRIVE, true), ...b, handR: fromShoulder(b, -1, [-4, 5, 19]) };
    })() },
    { t: 1.305, p: pointMid(DRIVE), e: 'lin' },
    { t: 1.334, p: pointHit(DRIVE), e: 'lin' },
    ...POINT_DOWN(DRIVE, 1.334, 0.97),
  ],
  carry: (t) => driveOf(t, 0.6, 0.667) + driveOf(t, 1.27, 1.334),
  holds: [[0.4, 0.61], [1.1, 1.28]],
  strikes: [[0.6, 0.667], [1.27, 1.334]],
};

// --- PRISE THE SLAB (57 frames, 1.9 s) ---

/** The slab: from 1.0 to 4.6 tiles before him, turned up about its far edge. Its near edge, `deg` up (his own lengths, where he stood). */
export const SLAB_NEAR = 1.0 * TILE3;
export const SLAB_FAR = 4.6 * TILE3;
export function slabEdge(deg: number): V3 {
  const L = SLAB_FAR - SLAB_NEAR;
  return [SLAB_FAR - L * Math.cos(deg * D), 7, L * Math.sin(deg * D)];
}
/** How far up the slab is turned, `t` seconds into the move (it rises 0.25 to 0.75, whips over 0.75 to 0.80). */
export function slabDeg(t: number): number {
  if (t < 0.25) return 0;
  if (t < 0.75) return 35 * eased('io', (t - 0.25) / 0.5) + (t > 0.35 ? Math.sin(t * 70) * 1.2 : 0);
  if (t < 0.8) return 35 + 145 * eased('in', (t - 0.75) / 0.05);
  return 180;
}
/** His chisel under the slab's near edge, as it rises. */
const underSlab = (base: Partial<FmPose>, deg: number, way: V3): Partial<FmPose> => pointAt(base, add(slabEdge(deg), [-3, 0, -2]), way);

/** Both fists on the lever: his chisel under the slab's edge in his left, his right fist clamped over the back of it, the mallet hung
 * from his right fist by its haft. */
const lever = (base: Partial<FmPose>, deg: number, way: V3, hang: V3 = [0.15, -0.75, -0.65]): Partial<FmPose> => {
  const p = underSlab(base, deg, way);
  const w = norm(way);
  return { ...p, handR: add(add(p.handL as V3, mul(w, -9)), [0, -6, 3]), mallet: norm(hang), face: [1, 0, 0], grip: 4 };
};

export const PRISE: FmClip = {
  long: 1.9,
  frames: 57,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.4 } },
    { t: 0.05, p: { hip: [1, 0, -4], lean: 8, headUp: -6 } },
    // (down into a crouch, the chisel set under the slab's near edge, the mallet up by his ear for one tap)
    {
      t: 0.12,
      p: (() => {
        const b = underSlab({ hip: [3, 0, -17], lean: 32, hipLean: 18, twist: -12, roll: -2, footL: [16, 13, 5], footR: [-11, -14, 5], toeR: 0.2, headUp: -14 }, 0, norm([0.55, 0, -0.84]));
        return { ...b, handR: fromShoulder(b, -1, [-2, 6, 14]), mallet: chestWay(b, [-0.75, -0.2, 0.5]), face: chestWay(b, [0.5, 0, 0.85]), grip: 14, swing: [3, 0, -2] };
      })(),
    },
    { t: 0.15, p: onButt({ ...underSlab({ hip: [3, 0, -18], lean: 33, hipLean: 18, twist: 4, roll: 0, footL: [16, 13, 5], footR: [-11, -14, 5], toeR: 0.2, headUp: -15 }, 0, norm([0.55, 0, -0.84])) }, norm([0.55, 0, -0.84]), [0.3, 1, 0.2], 14), e: 'lin' },
    // (his right fist brought over onto the back of the chisel, the mallet let hang: both arms on the lever; down deep into his knees)
    { t: 0.25, p: { ...lever({ hip: [1, 0, -21], lean: 34, hipLean: 20, twist: 6, headUp: -8, breath: 0.2 }, 0, norm([0.6, 0, -0.8])), swing: [2, 0, 0] } },
    // THE HEAVE: his legs driving him up, his back coming straight and then arching, his head thrown back; the slab's near end coming
    // up off the floor (held, trembling)
    { t: 0.5, p: lever({ hip: [-6, 0, -14], lean: 12, hipLean: 4, twist: 2, footL: [18, 13, 5], footR: [-14, -15, 5], headUp: 10, roll: -2, breath: 1 }, 18, norm([0.7, 0, -0.35])) },
    { t: 0.73, p: { ...lever({ hip: [-11, 0, -8], lean: -14, hipLean: -6, twist: -4, toeL: 0.25, headUp: 18, roll: 2 }, 35, norm([0.75, 0, 0.1]), [0.2, -0.7, -0.7]), swing: [-3, 0, 0] } },
    // (the flip: his arms flung up and on after it, up on his toes, his whole body stretched out after it)
    {
      t: 0.775,
      p: (() => {
        const b: Partial<FmPose> = { hip: [-2, 0, -4], lean: 4, hipLean: -2, twist: 0, headUp: 8, toeL: 0.45, toeR: 0.3, swing: [6, 0, 4] };
        return { ...b, handL: fromShoulder(b, 1, [26, -4, 30]), chisel: norm([0.6, 0, 0.8]), handR: fromShoulder(b, -1, [24, -2, 28]), mallet: norm([0.55, -0.75, 0.3]) };
      })(),
      e: 'lin',
    },
    {
      t: 0.8,
      p: (() => {
        const b: Partial<FmPose> = { hip: [6, 0, -7], lean: 16, hipLean: 8, headUp: -2, toeL: 0.1, toeR: 0.3, swing: [-6, 0, 2] };
        return { ...b, handL: fromShoulder(b, 1, [32, -6, 2]), chisel: norm([0.95, 0, 0.1]), handR: fromShoulder(b, -1, [30, -4, 0]), mallet: norm([0.3, -0.3, -0.9]) };
      })(),
      e: 'lin',
    },
    // (the heave's weight carries him a stumbling step on; he catches himself on the mallet, his knees taking it)
    { t: 0.95, p: { hip: [14, 0, -11], lean: 24, hipLean: 10, footR: [10, -14, 14], toeL: 0, toeR: 0.1, handL: [30, 14, 64], chisel: S.chisel, handR: [32, -20, 68], mallet: norm([0.35, -0.1, -0.93]), face: [1, 0, 0], grip: 0, headUp: -8 } },
    { t: 1.08, p: { ...headAt({ hip: [STUMBLE + 5, 0, -12], lean: 26, hipLean: 12, footR: [STUMBLE + 22, -14, 5], toeR: 0, footL: [16, 13, 5], toeL: 0.25, handL: [24, 16, 56], headUp: -12 }, [STUMBLE + 44, -14, 8.6], [1, 0, 0], [0.1, 0, -1], 0), swing: [5, 0, 0] }, e: 'out' },
    { t: 1.18, p: { hip: [STUMBLE + 4, 0, -9], lean: 21, headUp: -9 } },
    // (he shakes the grit off his shoulders, his weight rocking from foot to foot under it)
    { t: 1.3, p: { hip: [STUMBLE + 2, 3, -5], lean: 14, hipLean: undefined, roll: 6, hipRoll: -4, headTurn: -8, headUp: -4, toeL: 0 } },
    { t: 1.42, p: { hip: [STUMBLE + 2, -3, -5], roll: -6, hipRoll: 4, headTurn: 10, twist: 4, swing: [0, 4, 2] } },
    { t: 1.54, p: { hip: [STUMBLE + 1, 1, -3], roll: 3, hipRoll: -1, headTurn: -4, twist: -2, swing: [0, -4, 1] } },
    { t: 1.75, p: { ...S, hip: [STUMBLE, 0, 0.6], hipRoll: undefined, lean: 2, footL: [STUMBLE + 2, 13, 5], footR: [STUMBLE - 1, -13, 5], breath: 0.9, headUp: 2 } },
    { t: 1.9, p: { ...S, hip: [STUMBLE, 0, 0], footL: [STUMBLE + 2, 13, 5], footR: [STUMBLE - 1, -13, 5], breath: 0.5 } },
  ],
  carry: (t) => (t < 0.85 ? 0 : t > 1.08 ? STUMBLE : STUMBLE * eased('io', (t - 0.85) / 0.23)),
  holds: [[0.5, 0.73]],
  strikes: [[0.73, 0.8]],
};

// --- PLUG AND FEATHERS (66 frames, 2.2 s) ---

/** Kneeling: the right knee to the floor, the left foot planted before him. */
const KNEEL: Partial<FmPose> = { hip: [0, 0, -25], footL: [17, 13, 5], footR: [-21, -13, 3], toeL: 0, toeR: 1, kneeR: [0.4, 0, -1] };
/** The chisel's point set to the floor at his feet. */
const chiselDown = (base: Partial<FmPose>, way: V3 = norm([0.12, 0, -1])): Partial<FmPose> => pointAt(base, [26, 8, 1], way);
/** Kneeling, the chisel's point to the floor; the mallet's fist high over his right shoulder, his elbow up and out before him, the
 * mallet laid back behind his head, his back arched under it (`k` how far up: 1 all the way). */
const kneelCock = (lean: number, headUp: number, k = 1, more: Partial<FmPose> = {}): Partial<FmPose> => {
  const b = chiselDown({ ...KNEEL, lean, hipLean: lean * 0.3, twist: -12 * k, headUp, ...more });
  return { ...b, handR: fromShoulder(b, -1, [-5 * k + 6 * (1 - k), 5, 10 + 16 * k]), mallet: chestWay(b, [-0.85 + 0.5 * (1 - k), -0.15, -0.2 + 1.1 * (1 - k)]), face: chestWay(b, [-0.2, 0, 1]), grip: 0 };
};
/** The mallet whipped over his head, its head at the top of its arc (the strike's first frame). */
const kneelWhip = (): Partial<FmPose> => {
  const b = chiselDown({ ...KNEEL, lean: 7, hipLean: 4, twist: 4, headUp: 2 });
  return { ...b, handR: fromShoulder(b, -1, [16, 3, 20]), mallet: chestWay(b, [0.4, 0.1, 0.9]), face: chestWay(b, [0.9, 0, -0.4]) };
};
/** The mallet down on the chisel's end (`lean` how far he is folded over it). */
const kneelHit = (lean: number, more: Partial<FmPose> = {}): Partial<FmPose> => onButt({ ...chiselDown({ ...KNEEL, lean, hipLean: 9, twist: 8, headUp: -10, ...more }) }, norm([0.12, 0, -1]), [0.8, 0.55, 0.1], 12);

export const PLUG: FmClip = {
  long: 2.2,
  frames: 66,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.4 } },
    // (his chisel-fist into his apron's pocket)
    { t: 0.12, p: { lean: 11, headUp: -16, handL: [14, 7, 47], chisel: norm([0.55, 0.1, -0.83]), twist: 4 } },
    // (and up out of it bristling with iron wedges, drawn back across him)
    { t: 0.2, p: { wedges: 4, handL: [12, -4, 70], chisel: norm([0.3, -0.85, -0.4]), twist: -18, lean: 7, headUp: 0, headTurn: 14, footL: [6, 14, 5] } },
    { t: 0.25, p: { handL: [5, -13, 74], twist: -30, roll: -4, headTurn: 24, footL: [9, 14, 5], footR: [-4, -14, 5], swing: [0, 3, 0] }, e: 'out' },
    // THE THROW: a sidearm fling, the wedges spinning out
    { t: 0.275, p: { handL: [36, 16, 74], chisel: norm([0.6, 0.75, -0.2]), twist: 2, roll: 0, headTurn: 4 }, e: 'lin' },
    { t: 0.3, p: { wedges: 0, handL: [24, 40, 72], chisel: norm([0.1, 0.95, -0.25]), twist: 26, roll: 4, headTurn: -10, swing: [0, -6, 2] }, e: 'lin' },
    { t: 0.45, p: { handL: [22, 18, 60], chisel: S.chisel, twist: 6, roll: 0, headTurn: 0, lean: 6, swing: [0, 0, 0] }, e: 'out' },
    // (down on one knee, the chisel's point to the floor at his feet; the mallet raised high over his head, his back arched)
    { t: 0.64, p: { ...kneelCock(4, -4, 0.45), swing: [0, 0, -3] } },
    { t: 0.8, p: { ...kneelCock(-9, 13), breath: 1, swing: [0, 0, 0] }, e: 'out' },
    // (HELD: arched further back, sinking on his knee)
    { t: 1.04, p: kneelCock(-12, 16, 1, { hip: [-1, 0, -26] }) },
    // (the strike: down on the chisel's end, his whole back folding over it)
    { t: 1.075, p: kneelWhip(), e: 'lin' },
    { t: 1.1, p: { ...kneelHit(18), swing: [0, 0, -4] }, e: 'lin' },
    // (the blow's weight carried through: folded deeper, his head nodding on over it; then held, the ring dying away)
    { t: 1.17, p: { ...kneelHit(23, { hip: [0, 0, -27], headUp: -15 }), swing: [0, 0, -1] }, e: 'out' },
    { t: 1.4, p: { ...kneelHit(19, { headUp: -9 }), swing: [0, 0, 0] } },
    // (he rises, pushing up off his knee, sweeping the mallet up and down to rest)
    { t: 1.68, p: { hip: [1, 0, -13], footR: [-10, -13, 9], toeR: 0.4, kneeR: undefined, lean: 12, hipLean: 6, twist: -4, headUp: 0, handL: [22, 17, 56], chisel: S.chisel, handR: [18, -24, 66], mallet: norm([0.75, -0.1, -0.65]), face: [1, 0, 0], grip: 6 } },
    { t: 1.95, p: { hip: [0, 0, -1], hipLean: undefined, twist: 0, footR: [-1, -13, 5], toeR: 0, handR: [9, -24, 58], mallet: norm([0.15, -0.06, -0.99]), grip: 0, lean: 2, headUp: 2 } },
    { t: 2.2, p: { ...S, breath: 0.5 } },
  ],
  holds: [[0.8, 1.04]],
  strikes: [[1.04, 1.1]],
};

// --- ROUGHING OUT (91 frames, 3.0 s) ---

/** His body wound up for a sweep: twisted far round to one side (`side` 1 his right, -1 his left), his hips a part of the way, sat down
 * into his knees, his head turned back to the hero over his shoulder. */
const sweepBody = (o: number, side: number, feet: { L: V3; R: V3 }): Partial<FmPose> => ({
  hip: [o - 2, 0, -11],
  lean: 20,
  hipLean: 9,
  twist: -74 * side,
  hipTwist: -30 * side,
  roll: -7 * side,
  headTurn: 46 * side,
  headUp: -4,
  footL: feet.L,
  footR: feet.R,
  toeL: side < 0 ? 0.35 : 0,
  toeR: side > 0 ? 0 : 0.35,
  grip: 0,
  breath: 1,
});
/** Wound up for a sweep: the mallet's head low behind him on that side, his right arm let hang back with it (wound to his right) or
 * brought across him (to his left); the chisel-fist up before him. */
const sweepCoil = (o: number, side: number, feet: { L: V3; R: V3 }, more = 0): Partial<FmPose> => {
  const b = { ...sweepBody(o, side, feet), twist: (-74 - more) * side };
  return {
    ...b,
    handR: side > 0 ? fromShoulder(b, -1, [-8, 8, -38]) : fromShoulder(b, -1, [14, -18, -34]),
    mallet: norm([-0.62, -0.45 * side, -0.64]),
    face: norm([0.3, 1 * side, 0]),
    handL: fromShoulder(b, 1, [24, 2, -16]),
    chisel: chestWay(b, [1, 0.1, -0.2]),
  };
};
/** The mallet out before him at the middle of a sweep, its head skimming the floor; his hips already round, his chest coming after. */
const sweepMid = (o: number, side: number): Partial<FmPose> =>
  headAt({ hip: [o + 3, 0, -13], lean: 24, hipLean: 11, twist: -8 * side, hipTwist: 14 * side, roll: 0, headTurn: 4 * side, handL: [20, 22, 66], chisel: norm([0.8, 0.4, -0.3]) }, [o + 48, -4 * side, 9], [0, side, 0], [0.8, 0.12 * side, -0.6]);
/** Swept through, to the other side, the head still skimming; the weight of it pulling his chest on round past his hips. */
const sweepEnd = (o: number, side: number): Partial<FmPose> => ({
  ...headAt({ hip: [o + 4, 0, -12], lean: 22, hipLean: 10, twist: 58 * side, hipTwist: 26 * side, roll: 7 * side, headTurn: -32 * side, handL: [8, 30 * side + (side > 0 ? 0 : 12), 70], chisel: norm([0.4, 0.9 * side, -0.1]) }, [o + 34, 42 * side, 11], [-0.5, side, 0], [0.3, 0.8 * side, -0.5]),
  swing: [0, 8 * side, 2],
});

const R0 = { L: [10, 15, 5] as V3, R: [-8, -16, 5] as V3 };
const R1 = { L: [10, 15, 5] as V3, R: [STEP_ON + 10, -14, 5] as V3 };
const R2 = { L: [2 * STEP_ON + 6, 14, 5] as V3, R: [2 * STEP_ON - 6, -14, 5] as V3 };
const O2 = 2 * STEP_ON;

/** The big one's wind-up: the mallet at the end of his arm, all of him going round with it, leant out against it. */
const spinOut = (turn: number): Partial<FmPose> => {
  const b: Partial<FmPose> = { turn, twist: -18, hipTwist: -4, lean: 10, hipLean: 4, roll: 8, headTurn: 8, headUp: -2, hip: [O2 - 2, 0, -10], footL: [O2 + 6, 12, 5], footR: [O2 - 6, -12, 5], swing: [0, -8, 4] };
  return { ...b, handR: fromShoulder(b, -1, [28, 14, -14]), mallet: norm([0.72, -0.62, -0.1]), face: norm([0.6, 0.8, 0]), handL: [22, 12, 70], chisel: norm([1, 0.1, -0.2]) };
};

export const ROUGH: FmClip = {
  long: 3.0,
  frames: 91,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.4 } },
    { t: 0.06, p: { hip: [0, 0, -4], lean: 7, headUp: -5, twist: 6 } },
    // (twisted far round to his right, the mallet's head low behind him: HELD)
    { t: 0.4, p: sweepCoil(0, 1, R0), e: 'out' },
    { t: 0.56, p: { ...sweepCoil(0, 1, R0, 4), hip: [-3, 0, -12] } },
    // FIRST SWEEP, right to left, the head skimming the floor
    { t: 0.59, p: sweepMid(0, 1), e: 'lin' },
    { t: 0.62, p: sweepEnd(0, 1), e: 'lin' },
    // (carried by the swing, a step on)
    { t: 0.72, p: { hip: [STEP_ON, 0, -10], footR: [STEP_ON + 10, -14, 5], toeR: 0, twist: 62, hipTwist: 22, lean: 17, swing: [-6, 4, 0] } },
    // (the swing's weight carried up over his left shoulder and back down behind him, his body unwinding: HELD at the far side)
    {
      t: 0.92,
      p: (() => {
        const b: Partial<FmPose> = { hip: [STEP_ON + 2, 0, -5], lean: 7, hipLean: 3, twist: 44, hipTwist: 14, roll: 4, headTurn: -24, headUp: -2, footL: R1.L, footR: R1.R, toeL: 0.2 };
        return { ...b, handR: fromShoulder(b, -1, [4, -20, 18]), mallet: norm([-0.45, 0.45, 0.77]), face: norm([0.3, -1, 0]), handL: [16, 24, 72], chisel: norm([0.8, 0.5, 0]) };
      })(),
    },
    { t: 1.1, p: sweepCoil(STEP_ON, -1, R1), e: 'out' },
    { t: 1.26, p: { ...sweepCoil(STEP_ON, -1, R1, 4), hip: [STEP_ON - 3, 0, -12] } },
    // SECOND SWEEP, left to right
    { t: 1.29, p: sweepMid(STEP_ON, -1), e: 'lin' },
    { t: 1.32, p: sweepEnd(STEP_ON, -1), e: 'lin' },
    // (a step on again, the swing's weight turning him back round to his right)
    { t: 1.42, p: { hip: [O2, 0, -10], footL: R2.L, footR: R2.R, toeL: 0, toeR: 0, twist: -50, hipTwist: -20, swing: [-6, -4, 0] } },
    // THE BIG ONE: the mallet swung right round behind him, all of him turning with it, back to face you
    { t: 1.56, p: spinOut(-110) },
    { t: 1.7, p: spinOut(-250), e: 'lin' },
    { t: 1.8, p: { ...spinOut(-345), twist: -50, hipTwist: -18, handR: fromShoulder({ ...spinOut(-345), twist: -50, hipTwist: -18 }, -1, [-6, 10, -36]), mallet: norm([-0.3, -0.75, -0.6]) }, e: 'lin' },
    { t: 1.88, p: { ...sweepCoil(O2, 1, R2, 4), turn: -360 }, e: 'out' },
    { t: 2.04, p: { ...sweepCoil(O2, 1, R2, 7), hip: [O2 - 3, 0, -13], turn: -360 } },
    // THIRD SWEEP, right to left, the biggest; the head buried in the floor at the end of its arc, his whole weight down behind it
    { t: 2.07, p: { ...sweepMid(O2, 1), turn: -360 }, e: 'lin' },
    { t: 2.1, p: { ...headAt({ hip: [O2 + 6, 0, -18], lean: 32, hipLean: 14, twist: 50, hipTwist: 26, roll: 6, headTurn: -24, headUp: -9, turn: -360, handL: [12, 34, 60], chisel: norm([0.5, 0.85, -0.2]) }, [O2 + 58, 50, 4], norm([-0.4, 1, 0]), norm([0.4, 0.55, -0.73]), 0), swing: [4, 10, 3] }, e: 'lin' },
    { t: 2.17, p: { ...headAt({ hip: [O2 + 7, 0, -20], lean: 35, hipLean: 15, twist: 54, hipTwist: 27, roll: 7, headTurn: -26, headUp: -13, turn: -360, handL: [12, 34, 58], chisel: norm([0.5, 0.85, -0.2]) }, [O2 + 58, 50, 4], norm([-0.4, 1, 0]), norm([0.4, 0.55, -0.73]), 0), swing: [1, 4, 1] }, e: 'out' },
    { t: 2.38, p: { ...headAt({ hip: [O2 + 5, 0, -17], lean: 31, hipLean: 13, twist: 48, hipTwist: 24, roll: 5, headTurn: -22, headUp: -8, turn: -360, handL: [12, 34, 60], chisel: norm([0.5, 0.85, -0.2]) }, [O2 + 58, 50, 4], norm([-0.4, 1, 0]), norm([0.4, 0.55, -0.73]), 0), swing: [0, 0, 0] } },
    // (he heaves the head out of the floor, and straightens)
    { t: 2.55, p: { ...headAt({ hip: [O2 + 1, 0, -9], lean: 12, hipLean: 4, twist: 22, hipTwist: 8, roll: 0, headTurn: -8, headUp: 2, turn: -360, handL: [16, 22, 66], chisel: norm([0.9, 0.3, -0.2]) }, [O2 + 36, 22, 30], norm([0, 0, 1]), norm([0.6, 0.55, -0.45]), 0) } },
    { t: 2.75, p: { hip: [O2, 0, -3], twist: 4, hipTwist: undefined, hipLean: undefined, lean: 5, roll: 0, handR: [12, -22, 58], mallet: norm([0.25, -0.05, -0.97]), face: [1, 0, 0], handL: S.handL, chisel: S.chisel, footL: [O2 + 2, 13, 5], footR: [O2 - 1, -13, 9], toeR: 0.1, headUp: 1 } },
    { t: 3.0, p: { ...S, turn: -360, hip: [O2, 0, 0], footL: [O2 + 2, 13, 5], footR: [O2 - 1, -13, 5], breath: 0.6 } },
  ],
  carry: (t) => (t < 0.62 ? 0 : t < 0.72 ? STEP_ON * eased('io', (t - 0.62) / 0.1) : t < 1.32 ? STEP_ON : t < 1.42 ? STEP_ON * (1 + eased('io', (t - 1.32) / 0.1)) : O2),
  holds: [[0.4, 0.56], [1.1, 1.26], [1.88, 2.04]],
  strikes: [[0.56, 0.62], [1.26, 1.32], [2.04, 2.1]],
};

// --- THE LAST COUNT (48 frames, 1.6 s) ---

export const COUNT: FmClip = {
  long: 1.6,
  frames: 48,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.6 } },
    // (the string of tally stones taken in his chisel-fist)
    { t: 0.13, p: { handL: [13, 5, 88], chisel: norm([0.2, 0.55, 0.81]), headUp: -14, lean: 6, twist: 4 } },
    // (and torn off: the stones scattering)
    { t: 0.2, p: { tally: false, handL: [22, 18, 82], twist: 12, headUp: -6, swing: [0, 6, 4] }, e: 'in' },
    { t: 0.28, p: { handL: [30, 30, 72], chisel: norm([0.5, 0.75, 0.4]), twist: 16, roll: 3, headTurn: -10 }, e: 'out' },
    // (crushed in his fist)
    { t: 0.4, p: { handL: [24, 12, 76], chisel: norm([0.75, 0.25, 0.6]), twist: 6, roll: 0, headTurn: -4, headUp: -10, breath: 1, swing: [0, 0, 0] } },
    { t: 0.66, p: { handL: [23, 11, 74], headUp: -12 } },
    // (down on one knee: chisel to the floor, the mallet up and down on it: THE RING)
    { t: 0.76, p: { ...kneelCock(2, 0, 0.5), swing: [0, 0, -3] } },
    { t: 0.84, p: kneelCock(-7, 11), e: 'out' },
    { t: 0.92, p: kneelCock(-10, 13, 1, { hip: [-1, 0, -26] }) },
    { t: 0.935, p: kneelWhip(), e: 'lin' },
    { t: 0.95, p: kneelHit(17), e: 'lin' },
    { t: 1.01, p: kneelHit(22, { hip: [0, 0, -27], headUp: -15 }), e: 'out' },
    { t: 1.08, p: kneelHit(18) },
    // (he rises into his second phase: the skull burning brighter, his eyes gone gold, his chalk smeared; his head coming up first)
    { t: 1.36, p: { hip: [0, 0, -10], footR: [-8, -13, 9], toeR: 0.3, kneeR: undefined, lean: 4, hipLean: undefined, twist: -3, headUp: 10, handL: [20, 17, 56], chisel: S.chisel, handR: [12, -24, 62], mallet: norm([0.35, -0.05, -0.94]), face: [1, 0, 0], grip: 0, heat: 0.8, smear: 1, breath: 1 } },
    { t: 1.5, p: { ...S, ...PHASE2(0), hip: [0, 0, 0.8], lean: 0, headUp: 4, heat: 1, breath: 1 } },
    { t: 1.6, p: { ...S, ...PHASE2(0), heat: 1, breath: 0.9 } },
  ],
  holds: [[0.4, 0.66], [0.84, 0.92]],
  strikes: [[0.92, 0.95]],
};

// --- AT WORK, AND WAKING ---

/** Kneeling at the bed, chisel to the giant's toe. */
const WORK_BASE: Partial<FmPose> = { ...KNEEL, lean: 10, headUp: -4, ...{ handL: [31, 7, 80], chisel: norm([1, 0, 0.12]) } };
const workCocked: Partial<FmPose> = ((): Partial<FmPose> => {
  const b: Partial<FmPose> = { ...WORK_BASE, twist: -10, hipLean: 3 };
  return { ...b, handR: fromShoulder(b, -1, [-4, 6, 15]), mallet: chestWay(b, [-0.8, -0.2, 0.3]), face: chestWay(b, [0.3, 0, 0.95]), grip: 10 };
})();
const workTap = (): Partial<FmPose> => onButt({ ...WORK_BASE, twist: 3 }, norm([1, 0, 0.12]), [0.1, 1, 0.1], 12);
/** AT WORK (16 at 10 a second, round and round, 1.6 s): two taps of the mallet on the chisel (tok at 0.2 and at 1.0 s). */
export const WORK: FmClip = {
  long: 1.6,
  frames: 16,
  fps: FM_WORK_FPS,
  loop: true,
  keys: [
    { t: 0, p: { ...S, ...workCocked, breath: 0.3 } },
    { t: 0.2, p: workTap(), e: 'in' },
    { t: 0.55, p: { ...workCocked, breath: 0.7 }, e: 'io' },
    { t: 0.85, p: { handR: add(workCocked.handR as V3, [-1, 0, 2]), twist: -12 } },
    { t: 1.0, p: workTap(), e: 'in' },
    { t: 1.6, p: { ...workCocked, breath: 0.3 } },
  ],
};
/** WAKING (36 frames, 1.2 s): he stops mid-stroke, rises, turns, points his chisel at the hero; the mallet down to rest. */
export const WAKE: FmClip = {
  long: 1.2,
  frames: 36,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, ...workCocked, breath: 0.3 } },
    // (his head comes up first, then his body after it; the mallet let down before him, its head tipping over forward)
    { t: 0.18, p: { headUp: 6, headTurn: 12, twist: -6 } },
    {
      t: 0.38,
      p: (() => {
        const b: Partial<FmPose> = { ...KNEEL, hip: [0, 0, -18], lean: 6, twist: 2, headUp: 4, headTurn: 6, breath: 0.8 };
        return { ...b, handR: fromShoulder(b, -1, [16, 6, -14]), mallet: norm([0.7, -0.15, 0.7]), face: norm([0.7, 0, -0.7]), grip: 4, handL: [30, 10, 72] };
      })(),
    },
    { t: 0.6, p: { hip: [0, 0, -4], footR: [-2, -13, 7], toeR: 0.2, kneeR: undefined, lean: 4, headUp: 0, headTurn: 0, twist: 4, handR: [12, -24, 66], mallet: norm([0.2, -0.05, -0.98]), face: [1, 0, 0], grip: 0, handL: [28, 13, 70] } },
    { t: 0.85, p: { ...S, handL: [42, 8, 84], chisel: norm([1, 0, 0.02]), lean: 6, twist: -8, headTurn: 6, headUp: -2, breath: 1 }, e: 'out' },
    { t: 1.0, p: { handL: [41, 8, 83] } },
    { t: 1.2, p: { ...S, breath: 0.5 } },
  ],
};

// --- STRUCK, AND HIS DEATH ---

/** STRUCK (9 frames, 0.3 s): a flinch, grit off him. */
export const REEL: FmClip = {
  long: 0.3,
  frames: 9,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S } },
    { t: 0.07, p: { lean: -6, hip: [-3, 0, -2], headUp: 9, roll: 3, twist: -6, handR: [3, -25, 60], handL: [10, 20, 56], swing: [5, 2, 4] }, e: 'out' },
    { t: 0.3, p: { ...S } },
  ],
};
/** STRUCK HARD (12 frames, 0.4 s): rocked back a step, a chip flying off his shoulder. */
export const REEL_HARD: FmClip = {
  long: 0.4,
  frames: 12,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S } },
    { t: 0.07, p: { lean: -12, hip: [-8, 0, -3], headUp: 14, roll: 4, twist: -10, handR: [-2, -27, 62], mallet: norm([0.25, -0.05, -0.97]), handL: [6, 22, 60], footR: [-8, -13, 10], swing: [8, 3, 6] }, e: 'out' },
    { t: 0.17, p: { footR: [-13, -13, 5], hip: [-9, 0, -4], lean: -6 } },
    { t: 0.4, p: { ...S } },
  ],
};

/** Where the mallet lies once let go: its head out by his right, its haft back toward him (the piece as it lies). */
const LAID: { head: V3; haft: V3; face: V3 } = { head: [18, -50, 8.4], haft: norm([0.55, -0.83, 0]), face: norm([0.83, 0.55, 0]) };

/** HIS DEATH (78 frames, 2.6 s; his second phase's look). */
export const DIE: FmClip = {
  long: 2.6,
  frames: 78,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, ...PHASE2(0), heat: 1 } },
    // (buckling: down on one knee)
    { t: 0.22, p: { hip: [0, 0, -12], lean: 14, footR: [-9, -13, 6], toeR: 0.3, headUp: -10, roll: -3, handL: [12, 20, 50] } },
    { t: 0.4, p: { hip: [-1, 0, -21], lean: 20, footR: [-18, -13, 4], toeR: 0.8, kneeR: [0.4, 0, -1], handR: [12, -28, 50] } },
    { t: 0.6, p: { ...KNEEL, hip: [-2, 0, -26], lean: 24, headUp: -16, roll: -4, dropped: { head: [24, -36, 30], haft: norm([0.3, -0.5, -0.8]), face: [1, 0, 0] }, handR: [14, -20, 48] } },
    // (the mallet falls clear and rolls)
    { t: 0.75, p: { dropped: { head: [20, -46, 9], haft: norm([0.5, -0.8, -0.3]), face: norm([0.8, 0.45, 0.4]) } }, e: 'in' },
    { t: 1.0, p: { dropped: LAID }, e: 'out' },
    // (the chisel-fist props him)
    { t: 0.95, p: { ...pointAt({ ...KNEEL, hip: [-1, 0, -27], lean: 30, headUp: -20, roll: -3 }, [34, 14, -2], norm([0.15, 0, -1])), handR: [16, -18, 52] } },
    { t: 1.2, p: { lean: 33, headUp: -24 } },
    // (HE SPLITS down his middle, the drill line glowing as it parts)
    { t: 1.5, p: { split: 0.3, heat: 1.2 }, e: 'in' },
    // (and falls apart into dressed blocks; his eyes go out last)
    { t: 1.85, p: { split: 0.75, crumble: 0.4 }, e: 'in' },
    { t: 2.2, p: { split: 1, crumble: 1, eyes: 1 }, e: 'out' },
    { t: 2.32, p: { eyes: 0, rimless: true } },
    { t: 2.6, p: {} },
  ].sort((a, b) => a.t - b.t) as Key[],
};

/** The clips by name (foreman.gd's lists; the game's own: idle, walk, die, reel). */
export const FM_CLIPS = { point: POINT, point2: POINT2, prise: PRISE, plug: PLUG, rough: ROUGH, count: COUNT, work: WORK, wake: WAKE, reel: REEL, reelHard: REEL_HARD, die: DIE } as const;
export type FmMove = keyof typeof FM_CLIPS;

// =================================================================================================
// HIS LIFE: what no key says, worked out from the keys (the owner's words of his first picture page, 8 Dec 2026: “His arm doesn't bend
// correctly and he's stiff as a board”). HIS HIPS LEAD: they turn a frame ahead of his chest, and only a share of the way (his
// shoulders go on round past them, wound against them); HIS WEIGHT goes over the foot he is going onto (his pelvis over it, dropped on
// the other side); HIS HEAD AND CHEST FOLLOW THROUGH: each hung on a spring from the body under it, so a blow's stop throws them on
// past it and they settle back, and a fast start leaves them a moment behind.

/** (a spring's own pace, and how soon it settles) */
interface Spring {
  hz: number;
  damp: number;
}
const HEAD: Spring = { hz: 2.6, damp: 0.32 };
const CHEST: Spring = { hz: 2.2, damp: 0.38 };
const STEP = 1 / 240;
/** A soft limit: about `v` while small, never past `m`. */
const soft = (v: number, m: number): number => m * Math.tanh(v / m);
/** What follows through of a clip, a step at a time from its start: [headUp, headTurn, chest lean, chest roll] to add. */
const FOLLOW = new Map<FmClip, Float32Array>();
function followOf(c: FmClip): Float32Array {
  let f = FOLLOW.get(c);
  if (f) return f;
  const n = Math.ceil(c.long / STEP) + 2;
  f = new Float32Array(n * 4);
  const at = (i: number): FmPose => keyed(c, Math.max(0, Math.min(c.long, i * STEP)));
  // (the body's turn and the pelvis's height, step by step)
  const lean = new Float32Array(n + 2);
  const twist = new Float32Array(n + 2);
  const roll = new Float32Array(n + 2);
  const up = new Float32Array(n + 2);
  for (let i = 0; i < n + 2; i++) {
    const q = at(i - 1);
    lean[i] = q.lean;
    twist[i] = q.twist;
    roll[i] = q.roll;
    up[i] = q.hip[2];
  }
  const acc = (a: Float32Array, i: number): number => (a[i + 2] - 2 * a[i + 1] + a[i]) / (STEP * STEP);
  const x = [0, 0, 0, 0];
  const v = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    // (each driven against the body's own speeding up: the head left behind as the chest goes, the chest as the hips stop)
    const drive = [acc(lean, i) * 1, -acc(twist, i) * 1, -acc(up, i) * 0.9 - acc(lean, i) * 0.35, -acc(roll, i) * 0.6];
    for (let k = 0; k < 4; k++) {
      const s = k < 2 ? HEAD : CHEST;
      const w = 2 * Math.PI * s.hz;
      const a = drive[k] * (k === 2 ? 1 : 0.55) - w * w * x[k] - 2 * s.damp * w * v[k];
      v[k] += a * STEP;
      x[k] += v[k] * STEP;
    }
    f[i * 4] = soft(x[0], 11);
    f[i * 4 + 1] = soft(x[1], 14);
    f[i * 4 + 2] = soft(x[2], 7);
    f[i * 4 + 3] = soft(x[3], 5);
  }
  FOLLOW.set(c, f);
  return f;
}
/** His life laid on a pose of a clip, `at` seconds in. */
function lived(c: FmClip, at: number, q0: FmPose): FmPose {
  const q: FmPose = { ...q0 };
  // HIS HIPS LEAD: a share of where his body is going a frame from now
  const ahead = keyed(c, Math.min(c.long, at + 1 / 30));
  if (q0.hipTwist === undefined) q.hipTwist = ahead.twist * 0.42;
  if (q0.hipLean === undefined) q.hipLean = ahead.lean * 0.3;
  // HIS WEIGHT over the foot he is going onto: how far his pelvis is from the one foot to the other, his pelvis drawn over it and
  // dropped on the side of the other
  const fL = q0.footL;
  const fR = q0.footR;
  const span = fL[0] - fR[0];
  let w = 0.5;
  if (Math.abs(span) > 6) w = clamp01((q0.hip[0] - fR[0]) / span);
  // (a foot off the floor bears nothing)
  if (fL[2] > 7) w = Math.min(w, 0.15);
  if (fR[2] > 7) w = Math.max(w, 0.85);
  const side = lerp(fR[1], fL[1], w) * 0.32;
  q.hip = [q0.hip[0], q0.hip[1] + side, q0.hip[2] - Math.abs(w - 0.5) * 1.2];
  if (q0.hipRoll === undefined) q.hipRoll = q0.roll * 0.35 - side * 0.9;
  // (his chest leant back the other way over it, as a man stands on one leg)
  q.roll = q0.roll + side * 0.45;
  // HIS HEAD AND CHEST FOLLOW THROUGH
  const f = followOf(c);
  const i = Math.max(0, Math.min(f.length / 4 - 1, Math.round(at / STEP)));
  q.headUp = q0.headUp + f[i * 4];
  q.headTurn = q0.headTurn + f[i * 4 + 1];
  q.lean = q0.lean + f[i * 4 + 2];
  q.roll += f[i * 4 + 3];
  return q;
}

/** HIM IN A CLIP, `t` seconds in, drawn over the floor point under him (`second`: his second phase's look laid on). His trembling in
 * its held poses, what hangs off him left behind as he goes. */
export function fmInPlay(move: FmMove, t: number, second = false): FmPose {
  const c: FmClip = FM_CLIPS[move];
  const at = c.loop ? ((t % c.long) + c.long) % c.long : Math.max(0, Math.min(c.long, t));
  const carry = c.carry ? c.carry(at) : 0;
  let q = shifted(c.loop ? keyed(c, at) : lived(c, at, keyed(c, at)), carry);
  // (TREMBLING WITH THE STRAIN in a held pose: a pixel's jitter, a frame at a time)
  const held = c.holds?.find(([a, b]) => at >= a && at <= b);
  if (held) {
    const fr = Math.round(at * c.fps);
    const j = (k: number): number => (hash(fr, k, 4411) - 0.5) * 1.6;
    q = { ...q, handR: add(q.handR, [j(1), j(2), j(3)]), handL: add(q.handL, [j(4) * 0.6, j(5) * 0.6, j(6) * 0.6]), hip: add(q.hip, [0, 0, j(7) * 0.4]), roll: q.roll + j(8) * 0.6 };
  }
  // (LOOSE THINGS FOLLOW: his apron's hem and his stones left behind by his going, where a key has not said)
  const dt = 1 / 15;
  if (!c.loop && at > dt) {
    // (his going over the floor: where his pelvis was a moment ago, and where it is, where he stood as the move began)
    const was = keyed(c, at - dt);
    const v = sub(keyed(c, at).hip, was.hip);
    const tw = q.twist - was.twist;
    q = { ...q, swing: add(q.swing, [Math.max(-12, Math.min(12, -v[0] * 0.5)), Math.max(-10, Math.min(10, -v[1] * 0.5 - tw * 0.12)), Math.max(-4, Math.min(6, -v[2] * 0.5))]) };
  }
  const phase2 = second || move === 'point2' || move === 'rough' || move === 'die';
  if (phase2 && move !== 'die') q = { ...q, ...PHASE2(t) };
  if (move === 'die') q = { ...q, tally: false, smear: 1 };
  return q;
}

/** How far a move has carried him on, his own lengths, `t` seconds in. */
export function fmCarry(move: FmMove, t: number): number {
  const c: FmClip = FM_CLIPS[move];
  return c.carry ? c.carry(Math.max(0, Math.min(c.long, t))) : 0;
}

/** (for his pictures: where his tools are at a pose) */
export { chiselPoint, chiselButt, malletHead, inReach, BUTT, cross };

// =================================================================================================
// HOW HIS ARMS HOLD HIS TOOLS (his words, 9 Dec 2026, of the two-handed swing: “No, he's holding the mallet like a broom at the bottom
// of the swing.  And doesn't his other hand have a chisel?  You're just giving his a circle as a hand and pivoting the mallet as
// opposed to a hand and a wrist and actually moving like a real arm.”). A tool is held FAST in his fist (art/foreman_sculpt.ts: the
// haft through his closed hand at GRIP_ANGLE to it); his hand turns on his forearm only at his WRIST, and only as far as a wrist bends
// (WRIST_COCK back, WRIST_SNAP forward, WRIST_SIDE across); his forearm turns on his upper arm at his elbow, his upper arm at his
// shoulder, each its own length. So the mallet's way is his forearm's way and his wrist's bend: never a tool pivoting free in a ball.

/** `v` turned `a` degrees about the unit way `k` (right-handed). */
export function turnAbout(v: V3, k: V3, a: number): V3 {
  const c = Math.cos(a * D);
  const s = Math.sin(a * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot3(k, v) * (1 - c)));
}
/**
 * HOW FAR A WRIST IS BENT: `f` the forearm's way (elbow to wrist), `ah` the hand's (wrist to the middle of the fist), `hy` the haft's
 * way through the fist toward the thumb. Cocked back toward the thumb (more than 0) or snapped forward (less), and across, degrees.
 */
export function wristBend(f: V3, ah: V3, hy: V3): { cock: number; side: number } {
  const wy = norm(sub(hy, mul(ah, dot3(hy, ah))));
  const qz = norm(cross(ah, wy));
  const x = dot3(f, ah);
  return { cock: -Math.atan2(dot3(f, wy), x) / D, side: Math.atan2(dot3(f, qz), x) / D };
}
/** An arm, where its parts are (his own lengths over the floor point under him): its elbow, its wrist, the middle of its fist. */
export interface ArmAt {
  elbow: V3;
  wrist: V3;
  fist: V3;
}
/**
 * AN ARM SWUNG FROM ITS SHOULDER (`s` 1 his left, -1 his right; his body as `Q` has it): his upper arm going `u` from his shoulder,
 * his forearm `f` from his elbow, the haft `hy` from his fist (toward his thumb). His wrist's bend is what lies between his forearm and
 * the haft, less the grip's own angle; his hand turns about the line square to both.
 */
export function armSwung(Q: FmPose, s: 1 | -1, u: V3, f: V3, hy: V3): ArmAt {
  const fo = norm(f);
  const m = norm(hy);
  const p = norm(cross(fo, m), norm(cross(fo, [0, 0, 1])));
  const ah = turnAbout(m, p, -GRIP_ANGLE);
  const elbow = add(shoulderOf(Q, s), mul(norm(u), ARM_UP));
  const wrist = add(elbow, mul(fo, FORE_W));
  return { elbow, wrist, fist: add(wrist, mul(ah, HAND)) };
}
/**
 * AN ARM TO A TOOL HELD WHERE IT MUST BE (the chisel's point on the floor; the mallet's face on the chisel's butt; the mallet's head
 * resting on the floor): his fist at `fist`, the haft through it `hy` (toward his thumb). His hand turned about the haft until his wrist
 * bends `want` and as little across as it can; his elbow found from his shoulder and his wrist, bent toward `pole`.
 */
export function armToGrip(Q: FmPose, s: 1 | -1, fist: V3, hy: V3, pole: V3, want = 0): ArmAt {
  const S = shoulderOf(Q, s);
  const m = norm(hy);
  const e = norm(cross(m, Math.abs(m[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  const e2 = cross(m, e);
  const cg = Math.cos(GRIP_ANGLE * D);
  const sg = Math.sin(GRIP_ANGLE * D);
  const most = ARM_UP + FORE_W - 0.6;
  const at = (r: number): { cost: number; arm: ArmAt } => {
    const ah = add(mul(m, cg), mul(add(mul(e, Math.cos(r * D)), mul(e2, Math.sin(r * D))), sg));
    const wrist = sub(fist, mul(ah, HAND));
    const d = sub(wrist, S);
    const reach = Math.hypot(d[0], d[1], d[2]);
    const elbow = bend(S, wrist, ARM_UP, FORE_W, pole);
    const f = norm(sub(wrist, elbow));
    const b = wristBend(f, ah, m);
    // (his forearm turns only so far: the thumb lies from straight toward the elbow's inside to square to it, never past)
    const back = sub(S, elbow);
    const front = norm(sub(back, mul(f, dot3(back, f))));
    const th = norm(sub(m, mul(f, dot3(m, f))));
    const roll = (Math.acos(Math.max(-1, Math.min(1, dot3(front, th)))) * 180) / Math.PI;
    const cost = (b.cock - want) ** 2 + 4 * b.side ** 2 + (reach > most ? 1e5 * (1 + reach - most) : 0) + 10 * Math.max(0, roll - 80) ** 2;
    return { cost, arm: { elbow, wrist, fist } };
  };
  let best = 0;
  let bc = Infinity;
  for (let r = 0; r < 360; r += 3) {
    const c = at(r).cost;
    if (c < bc) {
      bc = c;
      best = r;
    }
  }
  // (then closer, by halves)
  let lo = best - 3;
  let hi = best + 3;
  for (let k = 0; k < 24; k++) {
    const a = lo + (hi - lo) * 0.382;
    const b = lo + (hi - lo) * 0.618;
    if (at(a).cost < at(b).cost) hi = b;
    else lo = a;
  }
  return at((lo + hi) / 2).arm;
}
/** The mallet's striking face's way for a fist: square to the haft, in the line his wrist bends in (the head's own line). */
function faceOf(f: V3, hy: V3): V3 {
  const p = norm(cross(norm(f), norm(hy)), [0, 0, 1]);
  return norm(cross(norm(hy), p));
}
/** An arm laid on a pose: its fist (from his pelvis, as a pose gives it) and its elbow and wrist. */
function withArm(q: FmPose, s: 1 | -1, a: ArmAt): FmPose {
  const set = { elbow: sub(a.elbow, q.hip), wrist: sub(a.wrist, q.hip) };
  return s > 0 ? { ...q, handL: sub(a.fist, q.hip), armL: set } : { ...q, handR: sub(a.fist, q.hip), armR: set };
}
/** A way in the world in his chest's own lengths (forward, to his left, up), as his body is turned at `q`. */
function inChest(q: FmPose, v: V3): V3 {
  const T = trunkOf(q);
  const o = T([0, 0, 0]);
  return [dot3(v, sub(T([1, 0, 0]), o)), dot3(v, sub(T([0, 1, 0]), o)), dot3(v, sub(T([0, 0, 1]), o))];
}

// =================================================================================================
// HIS STAND (his words of the arms, above): the mallet hanging head-down from his right fist by the end of its haft, his arm hanging and
// his wrist let go forward under its weight, its head by his knee (WEAPONS REST LOW); his chisel held point-down in his left fist before
// him, his forearm level. He breathes, his weight goes from foot to foot, his head goes about the room; and once a round he hefts the
// mallet, its head tossed up by a cock of his wrist and let fall back (24 at 10 a second, round and round, 2.4 s).

/** The mallet's head's lowest point (how high off the floor), at his fist and the haft's way and its faces' way. */
export function headLow(fist: V3, m: V3, face: V3, grip: number): number {
  const head = add(fist, mul(m, HAFT - grip));
  const ax = norm(sub(face, mul(m, dot3(face, m))));
  const up = norm(cross(ax, m));
  const a = Math.abs(ax[2]);
  const b = Math.abs(up[2]);
  const c = Math.abs(m[2]);
  // (its faces' blocks at its two ends, and its middle's block, each rounded)
  const faces = head[2] - a * (HEAD_HALF - 2.4) - (a * 0.2 + b * (HEAD_R - 2.6) + c * (HEAD_R - 2.6) + 2.2);
  const middle = head[2] - (a * (HEAD_HALF - 3.6) + b * (HEAD_R - 3.6) + c * (HEAD_R - 3.6) + 2.4);
  return Math.min(faces, middle);
}
/** His right arm as he stands: his upper arm's way (his chest's own lengths), his forearm's way, and the way along the floor the mallet
 * leans out from his fist. */
const REST_UP: V3 = [0.25, -0.12, -1];
const REST_FORE: V3 = norm([0.55, -0.08, -0.85]);
const REST_OUT: V3 = norm([0.95, -0.25, 0]);
/** His chisel-fist as he stands, and the chisel's way from it (point down). */
const REST_CHISEL_FIST: V3 = [15, 17, 64];
const REST_CHISEL: V3 = norm([-0.12, 0.02, -1]);
/** Where along the haft his right fist is, from its end: held fast there, standing and striking (never sliding along it). */
export const CARVE_GRIP = 5;
/** His right arm as he stands at `q`, the mallet lifted `lift` degrees off the floor by his wrist: his arm, the haft's way. */
function restArm(q: FmPose, lift: number): { a: ArmAt; m: V3; face: V3 } {
  const u = chestWay(q, REST_UP);
  const p = norm(cross(REST_FORE, REST_OUT));
  const at = (w: number): { a: ArmAt; m: V3; face: V3 } => {
    const m = turnAbout(REST_FORE, p, GRIP_ANGLE + w);
    return { a: armSwung(q, -1, u, REST_FORE, m), m, face: faceOf(REST_FORE, m) };
  };
  // (his wrist let go forward under the head's weight, as a hammer hangs from a hand)
  return at(REST_SNAP + lift);
}
/** How far his wrist is bent forward as the mallet hangs from his hand. */
const REST_SNAP = -38;
/** HIS STAND, `t0` seconds in; `second`: his second phase's (no stones, his fire up, his breath heavier). */
export function fmStill(t0: number, second = false): FmPose {
  const L = 2.4;
  const t = ((t0 % L) + L) % L;
  const w = (2 * Math.PI * t) / L;
  const br = second ? 0.5 - 0.5 * Math.cos(w * 2) : 0.5 - 0.5 * Math.cos(w);
  // (the mallet lifted a hand's breadth by a cock of his wrist, and let drop on its head: a thud, a little bounce), degrees
  let lift = 0;
  if (t >= 0.45 && t < 0.8) lift = 22 * Math.sin(((t - 0.45) / 0.35) * Math.PI * 0.5);
  else if (t >= 0.8 && t < 0.9) lift = 22 * (1 - ((t - 0.8) / 0.1) ** 2);
  else if (t >= 0.9 && t < 1.05) lift = 3 * Math.sin(((t - 0.9) / 0.15) * Math.PI);
  // (HIS WEIGHT shifted from foot to foot: his pelvis over the one, dropped on the other side, his chest leant back over it; his knees
  // giving as he breathes out; his head going about the room)
  const sw = Math.sin(w);
  const hip: V3 = [0.6 * Math.sin(w * 2), 3.2 * sw, -0.6 - br * 0.9];
  let q: FmPose = {
    chiselLong: CARVE_CHISEL_LONG,
    ...FM_STAND,
    breath: br * (second ? 1.4 : 1),
    hip,
    hipRoll: -3.4 * sw,
    hipTwist: 2.2 * Math.sin(w + 0.9),
    lean: 4 + br * 1.6 + lift * 0.06,
    roll: sw * 2.2,
    twist: Math.sin(w + 0.6) * 3 - 4,
    headUp: (second ? -br * 2 : 0) + Math.sin(w * 2 + 1) * 2 - br * 1.5 - lift * 0.25,
    headTurn: 12 * Math.sin(w - 0.9) - lift * 0.4,
    // (the stones swing with his shoulders' grind, and jump as the mallet comes down)
    swing: [Math.cos(w) * 1.5, sw * 3, t >= 0.8 && t < 1.0 ? 3 : 0],
  };
  const r = restArm(q, lift);
  q = withArm({ ...q, mallet: r.m, face: r.face, grip: CARVE_GRIP }, -1, r.a);
  // HIS LEFT ARM: the chisel held point-down before him, going a little with his chest as he breathes
  const cf = add(add(REST_CHISEL_FIST, [0, 0, br * 1.5]), mul(hip, 0.6));
  q = withArm({ ...q, chisel: REST_CHISEL }, 1, armToGrip(q, 1, cf, mul(REST_CHISEL, -1), chestWay(q, [-0.8, 0.5, -0.3]), 15));
  if (second) Object.assign(q, PHASE2(t0));
  return q;
}

// =================================================================================================
// THE CARVER'S BLOW (his words, 9 Dec 2026, above): A ONE-HANDED MALLET BLOW ONTO HIS CHISEL, as a stone-carver strikes, made big as an
// attack. (a) READY, as he stands. (b) SET THE CHISEL: he steps in with his left foot, sinks into a lunge, and plants the chisel's point
// on the floor before him, its butt leant away from him, his left arm braced on it, its elbow bent; the mallet comes up out of the
// floor in his right fist. (c) THE WIND-UP: his right shoulder lifts and his elbow goes up, his forearm folds up and back, his wrist
// cocks back; his body coils to his right. (d) THE TOP: the mallet's head hung behind his shoulder, his wrist cocked as far as it goes;
// held, trembling (the warning). (e) THE STRIKE, lightning quick: his shoulder drives, his elbow opens, and last his wrist snaps
// forward, the whip that gives a mallet blow its speed; his body drops forward onto his front knee. (f) THE IMPACT: the mallet's face
// square on the chisel's butt, his forearm, wrist and haft near one line; the chisel driven into the floor (a crack, sparks); held a
// tenth of a second (Movement 7). (g) THE RECOVERY: the mallet lifted off, the chisel pulled, he rises and steps back. From the set to
// the recovery his elbow, his forearm, his hand and the mallet go only in ONE LINE, upright through the chisel's butt (his upper arm
// slanting into it from his shoulder); his feet stay where they are set (FEET GRIP THE FLOOR).

const UP: V3 = [0, 0, 1];
/** The chisel's lean: `CARVE_TILT` from straight up, its butt leant toward `CARVE_LEAN` degrees to his left of forward. The line the
 * mallet swings in: through the chisel's butt, holding the chisel's own line (so the mallet's face comes square onto the butt) and
 * his right shoulder as it is at the impact (so his arm swings in it, as a real arm swings a hammer). */
const CARVE_TILT = 6.5;
const CARVE_LEAN = 206.7;
const CARVE_UPW: V3 = add(mul(UP, Math.cos(CARVE_TILT * D)), mul([Math.cos(CARVE_LEAN * D), Math.sin(CARVE_LEAN * D), 0], Math.sin(CARVE_TILT * D)));
/** The line's way along (from his shoulder's side to the butt, square to the chisel) and its own square; worked out once. */
let LINE: { on: V3; n: V3 } | null = null;
function line(): { on: V3; n: V3 } {
  if (LINE) return LINE;
  const S = shoulderOf(carveBody(CK(CARVE_HIT, 'lin', HIT_BODY, FOOT_IN, 0, 0, 0), CARVE_HIT), -1);
  const toB = sub(carveButt(CARVE_AT), S);
  const on = norm(sub(toB, mul(CARVE_UPW, dot3(toB, CARVE_UPW))));
  LINE = { on, n: norm(cross(on, CARVE_UPW)) };
  return LINE;
}
/** (the line, for its checks) */
export const carveLine = (): { on: V3; upw: V3; n: V3 } => ({ ...line(), upw: CARVE_UPW });
/** A way in that line, `a` degrees up from its way along (90 its upright; past it, back over his shoulder). */
const inLine = (a: number): V3 => add(mul(line().on, Math.cos(a * D)), mul(CARVE_UPW, Math.sin(a * D)));
export const CARVE_CHISEL: V3 = mul(CARVE_UPW, -1);
/** Where the chisel's point is set on the floor, and how far the blow drives it in. */
export const CARVE_AT: V3 = [61, 13.9, 0];
export const CARVE_SINK = 3;
/** The long point chisel he carves with (its point this far from his fist), so his fist holds it high and the blow lands clear of
 * his body. */
export const CARVE_CHISEL_LONG = 34;
/** Where his left elbow goes as he holds the chisel (in his chest's frame): out to his side, so his forearm comes across to it. */
const CHISEL_ELBOW: V3 = [-0.7, 0.5, -0.5];
/** How long the blow is; its moments, for its pictures. */
export const SMASH_LONG = 2.6;
export const SMASH_MOMENTS: readonly { name: string; t: number }[] = [
  { name: 'Ready', t: 0.0 },
  { name: 'Set the chisel', t: 0.56 },
  { name: 'Wind-up', t: 0.86 },
  { name: 'Top', t: 1.15 },
  { name: 'Strike (wrist snap)', t: 1.367 },
  { name: 'Impact', t: 1.47 },
  { name: 'Recover', t: 1.95 },
];
/** When the mallet's face meets the butt; when the chisel is all the way in; when the hold ends. */
export const CARVE_HIT = 1.4;
const CARVE_IN = 1.467;
const CARVE_HELD = 1.58;
/** While the chisel's point is on the floor; while his arm swings in the line. */
const PLANT: readonly [number, number] = [0.5, 1.78];
const IN_LINE: readonly [number, number] = [0.3, 2.0];

/** A moment of the blow: his body (pelvis, lean, hips' lean, twist, hips' twist, roll, head back, head turned), his left foot; his
 * right arm in the line: his upper arm's, his forearm's angles, and his wrist's bend. */
interface CarveKey {
  t: number;
  e: Ease;
  hip: V3;
  lean: number;
  hipLean: number;
  twist: number;
  hipTwist: number;
  roll: number;
  headUp: number;
  headTurn: number;
  footL: V3;
  au: number;
  af: number;
  w: number;
}
type Body = [V3, number, number, number, number, number, number, number];
const CK = (t: number, e: Ease, body: Body, footL: V3, au: number, af: number, w: number): CarveKey => {
  const [hip, lean, hipLean, twist, hipTwist, roll, headUp, headTurn] = body;
  return { t, e, hip, lean, hipLean, twist, hipTwist, roll, headUp, headTurn, footL, au, af, w };
};
const FOOT_IN: V3 = [27, 16, 5];
const CARVE_KEYS: readonly CarveKey[] = [
  // (b) set the chisel: his left foot stepping in, the mallet up out of the floor before him
  CK(0.3, 'io', [[8, 2, -10], 30, 14, -14, 0, -14, -8, 6], [15, 15.5, 12], -95, -20, -10),
  CK(0.5, 'out', [[8, 3, -14], 40, 30, -30, 2, -24, -6, 12], FOOT_IN, -85, -5, 5),
  CK(0.62, 'io', [[8, 3, -14.5], 41, 30, -31, 2, -24, -6, 12], FOOT_IN, -84, -2, 8),
  // (c) the wind-up: his elbow going up, his forearm folding up and back, his wrist cocking; his body coiling right
  CK(0.86, 'io', [[6, 2, -12], 24, 24, -44, 0, -27, 0, 14], FOOT_IN, 25, 100, 25),
  // (d) the top: his elbow high, the mallet's head hung behind his shoulder; held
  CK(1.06, 'out', [[5, 1, -11], 16, 20, -52, -2, -28, 4, 16], FOOT_IN, 68, 135, 40),
  CK(1.3, 'io', [[5, 1, -11.5], 16, 20, -53, -2, -28, 4, 16], FOOT_IN, 69, 137, 40),
  // (e) the strike: his shoulder driving, his elbow opening, his wrist still cocked (it snaps last, into the impact)
  CK(1.367, 'lin', [[5, 0.5, -10.5], 26, 28, -46, 0, -29, 2, 12], FOOT_IN, -40, -40, 10),
];
/** The impact's body. */
const HIT_BODY: Body = [[4.8, 0, -10.1], 30.6, 31.2, -44.4, 1.4, -29.1, 0, 10];
/** And the recovery's keys, from the impact's hold. */
const CARVE_BACK: readonly CarveKey[] = [
  CK(1.95, 'io', [[5, 2, -11], 32, 28, -38, 0, -27, -2, 10], FOOT_IN, -80, 0, 5),
  CK(2.0, 'io', [[5, 2, -11], 30, 26, -32, 0, -18, -2, 8], FOOT_IN, -82, -5, 0),
];

/** Numbers eased from one key to the next. */
function carveBetween(a: CarveKey, b: CarveKey, k: number): CarveKey {
  return {
    t: lerp(a.t, b.t, k),
    e: b.e,
    hip: lerp3(a.hip, b.hip, k),
    lean: lerp(a.lean, b.lean, k),
    hipLean: lerp(a.hipLean, b.hipLean, k),
    twist: lerp(a.twist, b.twist, k),
    hipTwist: lerp(a.hipTwist, b.hipTwist, k),
    roll: lerp(a.roll, b.roll, k),
    headUp: lerp(a.headUp, b.headUp, k),
    headTurn: lerp(a.headTurn, b.headTurn, k),
    footL: lerp3(a.footL, b.footL, k),
    au: lerp(a.au, b.au, k),
    af: lerp(a.af, b.af, k),
    w: lerp(a.w, b.w, k),
  };
}
/** His body at a key, as a pose (his arms not yet set). */
function carveBody(k: CarveKey, t: number): FmPose {
  return {
    ...FM_STAND,
    chiselLong: CARVE_CHISEL_LONG,
    breath: (0.5 + 0.5 * Math.sin(t * 2.6)) * clamp01(Math.min(t, SMASH_LONG - t) / 0.3),
    hip: k.hip,
    lean: k.lean,
    hipLean: k.hipLean,
    twist: k.twist,
    hipTwist: k.hipTwist,
    roll: k.roll,
    headUp: k.headUp,
    headTurn: k.headTurn,
    footL: k.footL,
    footR: FM_STAND.footR,
  };
}
/** Where the chisel's point is at `t` (driven in by the blow). */
function chiselPointAt(t: number): V3 {
  const k = t <= CARVE_HIT ? 0 : eased('out', (t - CARVE_HIT) / (CARVE_IN - CARVE_HIT));
  return add(CARVE_AT, mul(CARVE_CHISEL, CARVE_SINK * k));
}
/** The chisel's butt's end (where the mallet's face meets it), its point at `pt`. */
export function carveButt(pt: V3): V3 {
  return sub(pt, mul(CARVE_CHISEL, CARVE_CHISEL_LONG + BUTT + 3 + 2.5));
}
/** HIS RIGHT ARM IN THE LINE (`au`, `af` his upper arm's and forearm's angles in it, `w` his wrist's bend): his elbow set in the line
 * through the butt (his upper arm slanting into it from his shoulder), his forearm, his hand and the haft in it. */
function armInLine(q: FmPose, pt: V3, au: number, af: number, w: number): { a: ArmAt; f: V3; m: V3 } {
  const B = carveButt(pt);
  const off = dot3(sub(shoulderOf(q, -1), B), line().n);
  const sb = Math.max(-0.95, Math.min(0.95, off / ARM_UP));
  const u = sub(mul(inLine(au), Math.sqrt(1 - sb * sb)), mul(line().n, sb));
  const f = inLine(af);
  const m = inLine(af + GRIP_ANGLE + w);
  return { a: armSwung(q, -1, u, f, m), f, m };
}
/** THE IMPACT'S ARM: the mallet's face square on the chisel's butt (exact: the haft square to the chisel), his wrist snapped as far as
 * it must be for his arm to reach it; his upper arm's and forearm's angles, and that bend. */
function hitAngles(q: FmPose, pt: V3): { au: number; af: number; w: number } {
  const B = carveButt(pt);
  const S = shoulderOf(q, -1);
  const off = dot3(sub(S, B), line().n);
  const L1 = ARM_UP * Math.sqrt(1 - Math.min(0.9, (off / ARM_UP) ** 2));
  const s2 = [dot3(sub(S, B), line().on), dot3(sub(S, B), CARVE_UPW)];
  const H = [0, HEAD_HALF];
  const dir = (a: number): number[] => [Math.cos(a * D), Math.sin(a * D)];
  const need = (w: number): { g: number; au: number; af: number } => {
    const af = -GRIP_ANGLE - w;
    const R = [0, 1].map((i) => FORE_W * dir(af)[i] + HAND * dir(af + w)[i] + (HAFT - CARVE_GRIP) * dir(0)[i]);
    const v = [H[0] - R[0] - s2[0], H[1] - R[1] - s2[1]];
    return { g: Math.hypot(v[0], v[1]) - L1, au: Math.atan2(v[1], v[0]) / D, af };
  };
  // (the bend whose arm just reaches: searched from snapped all the way toward straight)
  let best = { w: -WRIST_SNAP, g: Infinity, au: 0, af: 0 };
  for (let w = -WRIST_SNAP; w <= 0; w += 0.5) {
    const n = need(w);
    if (Math.abs(n.g) < Math.abs(best.g)) best = { w, g: n.g, au: n.au, af: n.af };
  }
  let lo = best.w - 0.5;
  let hi = best.w + 0.5;
  const sg = Math.sign(need(lo).g);
  for (let k = 0; k < 30; k++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(need(mid).g) === sg) lo = mid;
    else hi = mid;
  }
  const w = (lo + hi) / 2;
  const n = need(w);
  return { au: n.au, af: n.af, w };
}
/** The impact's key (so the strike comes into it without a jump). */
let HIT_KEY: CarveKey | null = null;
function hitKey(): CarveKey {
  if (HIT_KEY) return HIT_KEY;
  const k0 = CK(CARVE_HIT, 'lin', HIT_BODY, FOOT_IN, 0, 0, 0);
  HIT_KEY = { ...k0, ...hitAngles(carveBody(k0, CARVE_HIT), CARVE_AT) };
  return HIT_KEY;
}
/** His stand's first pose (the blow starts from it and ends in it), worked out once. */
let STILL0: FmPose | null = null;
const still0 = (): FmPose => (STILL0 ??= fmStill(0));
/** The blow's numbers at `t`. */
function carveAt(t: number): CarveKey {
  const s = still0();
  const first = CK(0, 'io', [s.hip, s.lean, s.hipLean ?? s.lean * 0.35, s.twist, s.hipTwist ?? s.twist * 0.4, s.roll, s.headUp, s.headTurn], s.footL, 0, 0, 0);
  const all = [first, ...CARVE_KEYS, hitKey(), { ...hitKey(), t: CARVE_HELD, e: 'io' as Ease }, ...CARVE_BACK,
    CK(2.3, 'io', [[3, 1.5, -6], 12, 5, -6, -2, 0, -6, 2], [14, 15.5, 11], 0, 0, 0), { ...first, t: SMASH_LONG }];
  for (let i = 1; i < all.length; i++) {
    if (t <= all[i].t) {
      const a = all[i - 1];
      const b = all[i];
      return carveBetween(a, b, eased(b.e, (t - a.t) / Math.max(1e-6, b.t - a.t)));
    }
  }
  return all[all.length - 1];
}
/** His chisel-fist and the chisel's way when its point is not on the floor: held before him as he stands, then brought down onto its
 * spot point first; after the blow, pulled out along its own line and brought back before him. */
function chiselCarried(t: number, q: FmPose): { fist: V3; c: V3 } {
  const set = { fist: sub(CARVE_AT, mul(CARVE_CHISEL, CARVE_CHISEL_LONG)), c: CARVE_CHISEL };
  const rest = { fist: add(REST_CHISEL_FIST, mul(q.hip, 0.6)), c: REST_CHISEL };
  if (t < PLANT[0]) {
    const k = smooth((t - 0.08) / (PLANT[0] - 0.08));
    const over = add(set.fist, mul(CARVE_CHISEL, -7 * (1 - k)));
    return { fist: lerp3(rest.fist, over, k), c: slerp(rest.c, set.c, smooth((t - 0.08) / (PLANT[0] - 0.18))) };
  }
  const k = smooth((t - PLANT[1]) / (2.4 - PLANT[1]));
  const out = add(set.fist, mul(CARVE_CHISEL, -9 * Math.min(1, k * 3)));
  return { fist: lerp3(out, rest.fist, smooth((k - 0.2) / 0.8)), c: slerp(set.c, rest.c, k) };
}
/** His right arm's ways at a moment in the line (his upper arm's, his forearm's, the haft's): for going into and out of it. */
function lineWays(t: number): { u: V3; f: V3; m: V3 } {
  const k = carveAt(t);
  const q = carveBody(k, t);
  const r = armInLine(q, CARVE_AT, k.au, k.af, k.w);
  return { u: norm(inChest(q, norm(sub(r.a.elbow, shoulderOf(q, -1))))), f: r.f, m: r.m };
}

/** HIM IN THE CARVER'S BLOW, `t` seconds in (round and round, for its pictures). */
export function fmSmash(t0: number): FmPose {
  const t = ((t0 % SMASH_LONG) + SMASH_LONG) % SMASH_LONG;
  // (as he stands, at its start and its end)
  if (t < 0.02 || t > SMASH_LONG - 0.02) return fmStill(0);
  const k = carveAt(t);
  // (held at the top, trembling with the strain: a pixel's jitter, a frame at a time)
  const held = t > 1.08 && t < 1.3;
  const fr = Math.round(t * FM_FPS);
  const j = (n: number): number => (held ? (hash(fr, n, 4411) - 0.5) * 1.2 : 0);
  let q = carveBody({ ...k, hip: add(k.hip, [0, 0, j(4) * 0.4]), roll: k.roll + j(5) * 0.5 }, t);
  // (what hangs off him left behind by his going)
  const was = carveAt(Math.max(0, t - 1 / 15));
  const v = sub(k.hip, was.hip);
  q.swing = [Math.max(-12, Math.min(12, -v[0] * 0.6 - (k.lean - was.lean) * 0.3)), Math.max(-10, Math.min(10, -(k.twist - was.twist) * 0.15)), Math.max(-4, Math.min(6, -v[2] * 0.5))];
  // HIS LEFT ARM: the chisel's point on the floor (driven in by the blow), his arm braced on it; or carried
  const planted = t >= PLANT[0] && t <= PLANT[1];
  const pt = chiselPointAt(t);
  const cl = planted ? { fist: sub(pt, mul(CARVE_CHISEL, CARVE_CHISEL_LONG)), c: CARVE_CHISEL } : chiselCarried(t, q);
  if (!planted) {
    // (carried, the chisel never goes further from his shoulder than his arm reaches: it waits for his body to come down to it)
    const S = shoulderOf(q, 1);
    const d = sub(cl.fist, S);
    const most = ARM_UP + FORE_W - 3;
    if (Math.hypot(d[0], d[1], d[2]) > most) cl.fist = add(S, mul(norm(d), most));
  }
  q = withArm({ ...q, chisel: cl.c }, 1, armToGrip(q, 1, cl.fist, mul(cl.c, -1), chestWay(q, CHISEL_ELBOW), planted ? 20 : 15));
  // HIS RIGHT ARM: in the line from the set to the recovery (at the impact and through its hold, the mallet's face on the butt); going
  // into it from his stand, and out of it back to his stand, his arm's ways turned from the one to the other
  if (t >= IN_LINE[0] && t <= IN_LINE[1]) {
    const ang = t >= CARVE_HIT && t <= CARVE_HELD ? hitAngles(q, pt) : k;
    const r = armInLine(q, pt, ang.au, ang.af, ang.w);
    return withArm({ ...q, mallet: r.m, face: faceOf(r.f, r.m), grip: CARVE_GRIP }, -1, r.a);
  }
  const s0 = still0();
  const S0 = shoulderOf(s0, -1);
  const from = { u: inChest(s0, norm(sub(add(s0.armR!.elbow, s0.hip), S0))), f: norm(sub(s0.armR!.wrist, s0.armR!.elbow)), m: s0.mallet };
  const into = t < IN_LINE[0];
  const to = lineWays(into ? IN_LINE[0] : IN_LINE[1]);
  const kk = into ? smooth(t / IN_LINE[0]) : smooth((SMASH_LONG - t) / (SMASH_LONG - IN_LINE[1]));
  const u = slerp(from.u, to.u, kk);
  const f = slerp(from.f, to.f, kk);
  const m = slerp(from.m, to.m, kk);
  const a = armSwung(q, -1, chestWay(q, u), f, m);
  return withArm({ ...q, mallet: m, face: faceOf(f, m), grip: CARVE_GRIP }, -1, a);
}
