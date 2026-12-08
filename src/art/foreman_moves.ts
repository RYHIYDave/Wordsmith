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
import { BUTT, CHISEL, FM_STAND, HAFT, HEAD_HALF, TILE3, chiselButt, chiselPoint, inReach, malletHead, trunkOf } from './foreman_sculpt';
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

/** HIS STAND (24 at 10 a second, round and round, 2.4 s): breathing, a grind at his shoulders, the tally stones swinging; the mallet's
 * head bounced once on the floor; he sights along his chisel. `second`: his second phase's (no stones, his fire up, his breath heavier). */
export function fmStill(t0: number, second = false): FmPose {
  const L = 2.4;
  const t = ((t0 % L) + L) % L;
  const w = (2 * Math.PI * t) / L;
  const br = second ? 0.5 - 0.5 * Math.cos(w * 2) : 0.5 - 0.5 * Math.cos(w);
  // (the mallet lifted a hand's breadth and let drop on its head: a thud, a little bounce)
  let lift = 0;
  if (t >= 0.45 && t < 0.75) lift = 7 * Math.sin(((t - 0.45) / 0.3) * Math.PI * 0.5);
  else if (t >= 0.75 && t < 0.85) lift = 7 * (1 - ((t - 0.75) / 0.1) ** 2);
  else if (t >= 0.85 && t < 1.0) lift = 1.6 * Math.sin(((t - 0.85) / 0.15) * Math.PI);
  // (sighting along the chisel: his fist raised before his eye, his head bent to it)
  const s = t < 1.25 ? 0 : t < 1.55 ? smooth((t - 1.25) / 0.3) : t < 2.0 ? 1 : smooth((2.3 - t) / 0.3);
  // (HIS WEIGHT shifted from foot to foot: his pelvis over the one, dropped on the other side, his chest leant back over it; his knees
  // giving as he breathes out; his head going about the room before he sights along his chisel)
  const sw = Math.sin(w);
  const hip: V3 = [0.6 * Math.sin(w * 2), 3.2 * sw, -0.6 - br * 0.9 - (lift > 6 ? 0.5 : 0)];
  // (the mallet's head stays where it stands on the floor: his fist goes with it, not with his hips)
  const q: FmPose = {
    ...FM_STAND,
    breath: br * (second ? 1.4 : 1),
    hip,
    hipRoll: -3.4 * sw,
    hipTwist: 2.2 * Math.sin(w + 0.9),
    lean: 3 + br * 1.6 + s * 4 + (lift > 0 ? lift * 0.25 : 0),
    roll: sw * 2.2,
    twist: Math.sin(w + 0.6) * 3 + s * 6,
    headUp: -s * 8 + (second ? -br * 2 : 0) + Math.sin(w * 2 + 1) * 2 - br * 1.5,
    headTurn: s * 4 + (1 - s) * 9 * Math.sin(w - 0.9),
    handR: sub(add(FM_STAND.handR, [0, 0, lift]), [hip[0], hip[1], hip[2]]),
    handL: add(lerp3(FM_STAND.handL, [27, 12, 75], s), [0, 0, br * 1.5]),
    chisel: slerp(FM_STAND.chisel, [1, -0.06, 0.04], s),
    // (the stones swing with his shoulders' grind, and jump as the mallet comes down)
    swing: [Math.cos(w) * 1.5, sw * 3, t >= 0.75 && t < 0.95 ? 3 : 0],
  };
  if (second) Object.assign(q, PHASE2(t0));
  return q;
}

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
// THE TWO-HANDED BLOW (his pick, 8 Dec 2026, of his stone arms: “Stone arms, one swing first”; his words of the arms before it, “His
// arm doesn't bend correctly and he's stiff as a board” and “No his arm mechanics are all messed up”). A SLEDGEHAMMER BLOW as a man
// strikes one, straight down in front of him: BOTH HANDS ON THE HAFT the whole way (his left at its end, his right up it), never
// sliding; the mallet going only up and over and down along the line he faces, never round his side. (a) READY, the mallet held low
// across him; (b) THE WIND-UP, both arms raising it straight up in front of him and back over his head, elbows bent and pointing forward
// and up, his body arched back, his weight going onto his back foot; (c) THE TOP, the mallet's head hung behind his head, held there
// trembling (the warning); (d) THE STRIKE, lightning quick: his arms thrown out, his body bending forward, the mallet coming straight
// down, his weight onto his front foot, his knees giving; (e) THE IMPACT, its head into the floor before him, his arms near straight,
// his back bent, held a tenth of a second (Movement 7); (f) THE RECOVERY, the mallet lifted out and his body back up, settling into
// ready. His feet stay where they stand (FEET GRIP THE FLOOR).

/** Where along the haft his right fist grips, from its end (his left is at its end). */
export const SMASH_GRIP = 18;
/** His stance for it: his left foot forward, his right back. */
export const SMASH_FEET: { footL: V3; footR: V3 } = { footL: [8, 12, 5], footR: [-11, -12, 5] };
/** A moment of the blow: the haft's way (`theta` degrees up from straight before him, over the top and back past 90; `yaw` degrees to
 * his left), where his left fist holds its end (`butt`, his own lengths over the floor point under him), his body, which way his elbows
 * point (his chest's own lengths: forward, to his left, up; his right's the same to his right). */
interface SmashKey {
  t: number;
  e: Ease;
  theta: number;
  yaw: number;
  butt: V3;
  hip: V3;
  lean: number;
  hipLean: number;
  twist: number;
  headUp: number;
  elbow: V3;
}
const SK = (t: number, e: Ease, theta: number, yaw: number, butt: V3, hip: V3, lean: number, hipLean: number, twist: number, headUp: number, elbow: V3): SmashKey => ({ t, e, theta, yaw, butt, hip, lean, hipLean, twist, headUp, elbow });
/** The blow's keys. */
const SMASH_KEYS: readonly SmashKey[] = [
  // (a) ready: low across him, its head down by his right knee
  SK(0.0, 'io', -55, -15, [17, 4, 74], [0, 0, -3], 6, 3, 0, -6, [-0.55, 0.75, -0.35]),
  SK(0.15, 'io', -55, -15, [17, 4, 74], [0, 0, -3], 6, 3, 0, -6, [-0.55, 0.75, -0.35]),
  // (lifted up before him, its head coming up over his hands)
  SK(0.38, 'io', 45, -4, [18, 3, 89], [-2, -1, -2], -2, 0, 0, -2, [-0.25, 0.6, -0.75]),
  // (his fists going up past his face, his elbows out and down under them)
  SK(0.54, 'io', 80, 0, [14, 2, 98], [-4, -2, -1.5], -7, -2, 0, -6, [0.1, 0.85, -0.5]),
  // (b) the wind-up: up over his head and going back, his elbows come forward and up, his body arching back, his weight going back
  SK(0.7, 'io', 125, 0, [3, 2, 112], [-5, -2, -2], -10, -3, 0, -10, [0.25, 0.55, 0.8]),
  // (c) the top: its head hung behind his head; held, trembling
  SK(0.9, 'out', 203, 0, [-7, 2, 122], [-6, -2, -2.5], -13, -5, 0, -15, [-0.5, 0.4, 0.77]),
  SK(1.12, 'io', 205, 0, [-8, 2, 122], [-6, -2, -3], -14, -5, 0, -16, [-0.5, 0.4, 0.77]),
  // (d) the strike: thrown over and down, lightning quick
  SK(1.19, 'in', 25, 0, [28, 2, 97], [3, 0, -6], 12, 4, 0, 2, [0.15, 0.85, 0.15]),
  // (e) the impact: its head into the floor before him
  SK(1.25, 'out', -48, 0, [26, 1, 48], [8, 1, -12.5], 45, 14, 0, 20, [-0.3, 0.9, -0.25]),
  SK(1.38, 'io', -48, 0, [26, 1, 48], [8, 1, -12.5], 46, 14, 0, 20, [-0.3, 0.9, -0.25]),
  // (f) the recovery: lifted out of the floor, his body coming back up
  SK(1.85, 'io', -36, -10, [22, 3, 63], [3, 0, -7], 18, 7, 0, 0, [-0.45, 0.8, -0.35]),
  SK(2.3, 'io', -55, -15, [17, 4, 74], [0, 0, -3], 6, 3, 0, -6, [-0.55, 0.75, -0.35]),
];
/** How long the blow is; its six key moments, for its pictures. */
export const SMASH_LONG = 2.3;
export const SMASH_MOMENTS: readonly { name: string; t: number }[] = [
  { name: 'Ready', t: 0.0 },
  { name: 'Wind-up', t: 0.7 },
  { name: 'Top', t: 1.0 },
  { name: 'Strike', t: 1.19 },
  { name: 'Impact', t: 1.3 },
  { name: 'Recover', t: 1.85 },
];
/** The haft's way at a moment of the blow. */
function haftWay(theta: number, yaw: number): V3 {
  const th = theta * D;
  const y = yaw * D;
  return [Math.cos(th) * Math.cos(y), Math.cos(th) * Math.sin(y), Math.sin(th)];
}
/** The blow's own reckoning at `t`: each of its numbers eased from key to key. */
function smashAt(t: number): SmashKey {
  const K = SMASH_KEYS;
  if (t <= K[0].t) return K[0];
  for (let i = 1; i < K.length; i++) {
    if (t <= K[i].t) {
      const a = K[i - 1];
      const b = K[i];
      const k = eased(b.e, (t - a.t) / Math.max(1e-6, b.t - a.t));
      return {
        t,
        e: b.e,
        theta: lerp(a.theta, b.theta, k),
        yaw: lerp(a.yaw, b.yaw, k),
        butt: lerp3(a.butt, b.butt, k),
        hip: lerp3(a.hip, b.hip, k),
        lean: lerp(a.lean, b.lean, k),
        hipLean: lerp(a.hipLean, b.hipLean, k),
        twist: lerp(a.twist, b.twist, k),
        headUp: lerp(a.headUp, b.headUp, k),
        elbow: slerp(a.elbow, b.elbow, k),
      };
    }
  }
  return K[K.length - 1];
}
/** HIM IN THE BLOW, `t` seconds in (round and round, for its pictures). */
export function fmSmash(t0: number): FmPose {
  const t = ((t0 % SMASH_LONG) + SMASH_LONG) % SMASH_LONG;
  const k = smashAt(t);
  const dir = haftWay(k.theta, k.yaw);
  // (the striking face: square to the haft, along the way the head goes down)
  const face = norm(cross(dir, [Math.sin(k.yaw * D), -Math.cos(k.yaw * D), 0]));
  // (held at the top, trembling with the strain: a pixel's jitter, a frame at a time)
  const held = t > 0.94 && t < 1.12;
  const fr = Math.round(t * FM_FPS);
  const j = (n: number): number => (held ? (hash(fr, n, 4411) - 0.5) * 1.4 : 0);
  const butt = add(k.butt, [j(1), j(2) * 0.4, j(3)]);
  const hip = add(k.hip, [0, 0, j(4) * 0.4]);
  // (what hangs off him left behind by his going)
  const was = smashAt(Math.max(0, t - 1 / 15));
  const v = sub(k.hip, was.hip);
  const dl = k.lean - was.lean;
  return {
    ...FM_STAND,
    ...SMASH_FEET,
    breath: 0.5 + 0.5 * Math.sin(t * 2.6),
    hip,
    lean: k.lean,
    hipLean: k.hipLean,
    twist: k.twist,
    roll: j(5) * 0.5,
    headUp: k.headUp,
    headTurn: 0,
    handR: sub(add(butt, mul(dir, SMASH_GRIP)), hip),
    mallet: dir,
    face,
    grip: SMASH_GRIP,
    twoHand: 0,
    elbowL: k.elbow,
    elbowR: [k.elbow[0], -k.elbow[1], k.elbow[2]],
    swing: [Math.max(-12, Math.min(12, -v[0] * 0.6 - dl * 0.3)), 0, Math.max(-4, Math.min(6, -v[2] * 0.5))],
  };
}
