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
import { ARM_UP, BUTT, CHISEL, FM_STAND, FORE_W, GRIP_ANGLE, HAFT, HAND, HEAD_HALF, HEAD_R, TILE3, WRIST_COCK, WRIST_SIDE, WRIST_SNAP, bend, chiselButt, chiselPoint, elbowHint, tuckOf, inChestAt, inReach, malletHead, shoulderOf, trunkOf } from './foreman_sculpt';
import type { FmPose } from './foreman_sculpt';

/** Frames a second of his moves (the game's CLIP_FPS), of his stand, of his walk, of his work at the bed. */
export const FM_FPS = 30;
export const FM_IDLE_FPS = 10;
export const FM_WALK_FPS = 16;
export const FM_WORK_FPS = 15;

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
const NUMS = ['breath', 'lean', 'twist', 'roll', 'headUp', 'headTurn', 'grip', 'toeL', 'toeR', 'heat', 'eyes', 'smear', 'split', 'turn', 'crumble', 'twoHand'] as const;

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
  q.tucked = k >= 1 ? b.tucked : a.tucked;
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
  /** Its mallet blows onto his chisel's butt, each struck as the carver's blow is (HIS BLOWS, below). */
  blows?: readonly BlowSpec[];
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
    // (the chisel carried point-down in his left fist, as he stands, swinging a little against the mallet)
    handL: [15 - 5 * Math.cos(w), 17, 63 + Math.max(0, -Math.cos(w)) * 3],
    chisel: norm([-0.1 - 0.12 * Math.cos(w), 0.02, -1]),
    swing: [-4 - c2 * 1.5, Math.sin(w) * 3, c2 * 2],
  };
  if (second) Object.assign(q, PHASE2(t0));
  return heldFast(q);
}

/** SETTING OFF and STOPPING (6 frames each, 0.2 s): from his stand into his walk's first step, and out of it. */
export function fmSetOff(t: number, second = false): FmPose {
  const k = smooth(t / 0.2);
  const q = between(fmStill(0, second), fmWalk(0, second), k);
  q.footL = add(q.footL, [0, 0, Math.sin(Math.PI * k) * 6]);
  q.hip = add(q.hip, [0, 0, -Math.sin(Math.PI * k) * 1.5]);
  q.swing = [-6 * k, 0, 0];
  return heldFast(q);
}
export function fmHalt(t: number, second = false): FmPose {
  const k = smooth(t / 0.2);
  const q = between(fmWalk(0, second), fmStill(0, second), k);
  q.footR = add(q.footR, [0, 0, Math.sin(Math.PI * k) * 6]);
  q.swing = [5 * Math.sin(Math.PI * k), 0, 1];
  return heldFast(q);
}

// =================================================================================================
// HIS MOVES

/** HIM STANDING as his moves begin and end: his stand's own first pose (fmStill, below), so a move comes out of it and goes back into
 * it without a jump: the mallet hanging from his right fist, its head forward; the chisel point-down in his left. */
const S: FmPose = {
  ...FM_STAND,
  hip: [0, 0, -0.6],
  lean: 4,
  twist: -2.3,
  hipTwist: 1.7,
  headUp: 1.7,
  headTurn: -9.4,
  handR: [11.782, -26.207, 44.494],
  mallet: [0.884, -0.2, -0.422],
  face: [-0.393, 0.172, -0.903],
  grip: 5,
  handL: [15, 17, 64.24],
  chisel: [-0.119, 0.02, -0.993],
};
/** His hands as he stands (for a key that lets them come back to it). */
const HANDS: Partial<FmPose> = { handR: S.handR, mallet: S.mallet, face: S.face, grip: S.grip, handL: S.handL, chisel: S.chisel };
/** (where the point's drive takes him, his own lengths: 1.2 tiles) */
export const DRIVE = 1.2 * TILE3;
/** (roughing out's steps: 0.8 tiles each) */
export const STEP_ON = 0.8 * TILE3;
/** (the slab's stumble: a little ground) */
export const STUMBLE = 14;

/** A key of his body (Body, as the carver's blow has it: pelvis, lean, hips' lean, twist, hips' twist, roll, head back, head turned), and what else it says. */
const BK = (t: number, b: Body, more: Partial<FmPose> = {}, e: Ease = 'io'): Key => ({
  t,
  e,
  p: { hip: b[0], lean: b[1], hipLean: b[2], twist: b[3], hipTwist: b[4], roll: b[5], headUp: b[6], headTurn: b[7], ...more },
});
/** A body moved on along the floor `o` of his own lengths. */
const on = (b: Body, o: number): Body => [add(b[0], [o, 0, 0]), b[1], b[2], b[3], b[4], b[5], b[6], b[7]];

/**
 * THE BLOW'S RIGHT ARM (the carver's blow's own, whose pictures he said yes to), at its moments: the mallet up out of the floor before
 * him (`set`), his elbow going up and his wrist cocking (`wind`), the top, its head hung behind his shoulder, held (`top` to `held`),
 * the strike, his elbow opening, his wrist snapping last (`strike`; the impact after it, worked out), the mallet lifted off (`back`, `end`).
 */
const BLOW_ARM = (set: number, wind: number, top: number, held: number, strike: number, back: number, end: number): ArmKey[] => [
  { t: set, au: -85, af: -5, w: 5 },
  { t: wind, au: 25, af: 100, w: 25 },
  { t: top, e: 'out', au: 68, af: 135, w: 40 },
  { t: held, au: 69, af: 137, w: 40 },
  { t: strike, e: 'lin', au: -40, af: -40, w: 10 },
  { t: back, au: -80, af: 0, w: 5 },
  { t: end, au: -82, af: -5, w: 0 },
];
/** The chisel's lean (its butt a little toward him and to his left, as the carver's blow holds it), and the blow's line's way along. */
const BLOW_U: V3 = [-0.101, -0.051, 0.994];
const BLOW_ON: V3 = [0.957, 0.267, 0.111];

// --- THE POINT (41 frames, 1.35 s): the carver's blow made a lunge. He steps in and sets the chisel's point to the floor before him,
// winds up, the mallet's head hung behind his shoulder (held: the warning); the blow lands at 0.667 and drives him 1.2 tiles on along
// the wedge it cuts, the chisel's point skating the floor before him; he lifts the mallet off, pulls the chisel and stands. ---

/** His body at the blow, driven on `o`: a wide braced lunge, his back straight from his hips leaning in over the chisel, his chest
 * turned to bring his left shoulder over it, his head up. */
const HIT_BODY_AT = (o: number): Body => [[4.8 + o, 0, -10.1], 30.6, 31.2, -44.4, 1.4, -29.1, 0, 10];
const LUNGE_L = (o: number): V3 => [27 + o, 16, 5];
const pointKeys = (o: number, first: boolean): Key[] => [
  ...(first
    ? [
        { t: 0, p: { ...S, breath: 0.4 } },
        // (a breath in and a dip: his knees give, his eyes on the hero)
        BK(0.07, [[1 + o, 0, -3], 8, 4, -4, 0, -2, 0, -2], { breath: 0.1 }),
      ]
    : []),
  // (his left foot stepping in, the chisel coming down onto its spot, the mallet up out of the floor before him)
  BK(first ? 0.2 : 0.85, on([[8, 2, -9], 26, 16, -16, 0, -14, -2, 6], o), { footL: [15 + o, 15.5, 12] }),
  BK(first ? 0.3 : 0.95, on([[8, 3, -12], 32, 28, -30, 2, -22, 0, 12], o), { footL: LUNGE_L(o), toeL: 0 }, 'out'),
  // (the top: his elbow high, the mallet's head hung behind his shoulder, his chest coiled right; HELD, sinking into it)
  BK(first ? 0.4 : 1.1, on([[5, 1, -11], 16, 20, -52, -2, -28, 4, 16], o), {}, 'out'),
  BK(first ? 0.61 : 1.28, on([[4, 1, -11.5], 16, 20, -53, -2, -28, 4, 16], o), { breath: 1 }),
  // (the strike, already being driven on; the blow, driven 1.2 tiles; its weight carried through)
  BK(first ? 0.64 : 1.305, on([[5 + DRIVE * 0.5, 0.5, -10.5], 26, 28, -46, 0, -29, 2, 12], o), { footL: LUNGE_L(o + DRIVE * 0.5), footR: [o - 1 + DRIVE * 0.4, -13, 6], toeR: 0.3 }, 'lin'),
  BK(first ? 0.667 : 1.334, HIT_BODY_AT(o + DRIVE), { footL: LUNGE_L(o + DRIVE), footR: [o + DRIVE - 14, -14, 5], toeR: 0.55 }, 'lin'),
  BK(first ? 0.72 : 1.39, on([[7, 0, -11.5], 33, 33, -42, 1, -28, -2, 10], o + DRIVE), { swing: [-8, 0, 2] }, 'out'),
];
const pointRise = (o: number, at: number): Key[] => {
  const end = o + DRIVE;
  return [
    // (the mallet lifted off the butt, the chisel pulled out of its cut; he comes up, the back foot brought up under him)
    BK(at + 0.18, on([[5, 2, -11], 30, 26, -36, 0, -24, 0, 10], end), { swing: [0, 0, 0] }),
    BK(at + 0.38, on([[3, 1.5, -6], 12, 5, -6, -2, 0, -2, 2], end), { footL: [end + 14, 15.5, 11], footR: [end - 3, -13, 7], toeR: 0.1, ...HANDS }),
    { t: at + 0.55, p: { ...S, hip: [end, 0, 0.2], lean: 2, footL: [end + 2, 13, 5], footR: [end - 1, -13, 5], toeR: 0, toeL: 0, breath: 0.9 } },
    { t: at + 0.683, p: { ...S, hip: [end, 0, -0.6], footL: [end + 2, 13, 5], footR: [end - 1, -13, 5], breath: 0.5 } },
  ];
};
const POINT_BLOW = (hit: number, from: number, to: number, first: boolean): BlowSpec => ({
  hit,
  held: hit + 0.05,
  U: BLOW_U,
  on: BLOW_ON,
  au: -105,
  w: -40,
  floor: false,
  skate: true,
  sink: 2,
  chisel: [from + 0.1, hit + 0.15],
  arm: first
    ? BLOW_ARM(0.2, 0.33, 0.4, 0.61, 0.64, hit + 0.2, hit + 0.26)
    : BLOW_ARM(0.85, 1.0, 1.1, 1.28, 1.305, hit + 0.2, hit + 0.26),
  blend: first ? 0.13 : 0.12,
});

/** THE POINT. */
const POINT_A = POINT_BLOW(0.667, 0.22, 0.9, true);
export const POINT: FmClip = {
  long: 1.35,
  frames: 41,
  fps: FM_FPS,
  keys: [...pointKeys(0, true), ...pointRise(0, 0.667)],
  carry: (t) => driveOf(t, 0.6, 0.667),
  holds: [[0.4, 0.61]],
  strikes: [[0.6, 0.667]],
  blows: [POINT_A],
};
/** How far a drive has carried him: none before it, all of it once it has struck (its first frame half). */
function driveOf(t: number, a: number, b: number): number {
  if (t <= a) return 0;
  if (t >= b) return DRIVE;
  return DRIVE * eased('in', (t - a) / (b - a));
}

/** THE POINT TWICE (his second phase; 60 frames, 2.0 s): the first as above; turned to where the hero is now (the game turns him at
 * 0.72), the chisel set again, wound up again (held from 1.10); struck 1.305 to 1.334, driven on again. */
const POINT2_A: BlowSpec = { ...POINT_BLOW(0.667, 0.2, 0.9, true), chisel: [0.3, 0.74], arm: BLOW_ARM(0.2, 0.33, 0.4, 0.61, 0.64, 0.8, 0.84) };
const POINT2_B: BlowSpec = { ...POINT_BLOW(1.334, 0.85, 1.6, false), chisel: [1.04, 1.484] };
export const POINT2: FmClip = {
  long: 2.0,
  frames: 60,
  fps: FM_FPS,
  keys: [...pointKeys(0, true), ...pointKeys(DRIVE, false), ...pointRise(DRIVE, 1.334).map((k) => ({ ...k, t: 1.334 + (k.t - 1.334) * 0.97 }))],
  carry: (t) => driveOf(t, 0.6, 0.667) + driveOf(t, 1.27, 1.334),
  holds: [[0.4, 0.61], [1.1, 1.28]],
  strikes: [[0.6, 0.667], [1.27, 1.334]],
  blows: [POINT2_A, POINT2_B],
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
/** His chisel's point under the slab's near edge, as it rises; its way. */
const PRISE_WAY: V3 = norm([0.3, -0.05, -0.95]);
const underSlab = (base: Partial<FmPose>, deg: number, way: V3): Partial<FmPose> => pointAt(base, add(slabEdge(deg), [-3, 0, -2]), way);
/** Both fists on the lever: his chisel under the slab's edge in his left, his right fist clamped over the back of it, the mallet hung
 * from his right fist by its haft. */
const lever = (base: Partial<FmPose>, deg: number, way: V3): Partial<FmPose> => {
  const p = underSlab(base, deg, way);
  const w = norm(way);
  return { ...p, handR: add(add(p.handL as V3, mul(w, -9)), [-2, -7, 2]), mallet: norm(add(mul(w, 1.5), [0, -0.65, -0.3])), face: [1, 0, 0], grip: 5 };
};
const PRISE_TAP: BlowSpec = {
  hit: 0.15,
  held: 0.18,
  U: mul(PRISE_WAY, -1),
  on: [1, 0, 0],
  pt: add(slabEdge(0), [-3, 0, -0.5]),
  floor: true,
  sink: 0.5,
  chisel: [0.1, 0.18],
  arm: [
    { t: 0.05, au: -90, af: -30, w: -5 },
    { t: 0.11, e: 'out', au: -20, af: 70, w: 30 },
    { t: 0.13, au: -18, af: 72, w: 32 },
    { t: 0.14, e: 'lin', au: -50, af: -20, w: 5 },
    { t: 0.22, au: -80, af: -10, w: 0 },
  ],
  blend: 0.1,
};
/** The crouch over the slab's edge: wide, his back straight from his hips, his head up. */
const CROUCH: Body = [[-2, 0, -16], 30, 30, -36, 0, -18, 6, 10];
export const PRISE: FmClip = {
  long: 1.9,
  frames: 57,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.4 } },
    BK(0.05, [[-1, 0, -6], 14, 10, -14, 0, -6, 2, 4], { footL: [10, 15, 9] }),
    // (down into a wide crouch, the chisel set under the slab's near edge, the mallet up for one tap)
    BK(0.1, CROUCH, { ...underSlab({}, 0, PRISE_WAY), footL: [18, 16, 5], footR: [-14, -15, 5], toeL: 0 }),
    BK(0.15, [[-2, 0, -17], 32, 31, -38, 0, -20, 4, 10], underSlab({}, 0, PRISE_WAY), 'lin'),
    // (his right fist brought over onto the back of the chisel, the mallet let hang: both arms on the lever; down deep into his knees)
    BK(0.27, [[-4, 0, -20], 30, 28, -8, 0, -4, 4, 2], { ...lever({ hip: [-4, 0, -20] }, 0, norm([0.45, 0, -0.9])), breath: 0.2, swing: [2, 0, 0] }),
    // THE HEAVE: his legs driving him up, his back straight and then arching, his head thrown back; the slab's near end coming up off
    // the floor (held, trembling)
    BK(0.5, [[-8, 0, -13], 14, 10, -2, 0, -2, 12, 0], { ...lever({ hip: [-8, 0, -13] }, 18, norm([0.62, 0, -0.6])), footL: [18, 16, 5], footR: [-15, -15, 5], breath: 1 }),
    BK(0.73, [[-12, 0, -7], -12, -6, -4, 0, 2, 18, 0], { ...lever({ hip: [-12, 0, -7] }, 35, norm([0.8, 0, -0.1])), toeL: 0.25, swing: [-3, 0, 0] }),
    // (the flip: his arms flung up and on after it, up on his toes, his whole body stretched out after it)
    {
      t: 0.775,
      e: 'lin',
      p: (() => {
        const b: Partial<FmPose> = { hip: [-2, 0, -4], lean: 4, hipLean: -2, twist: 0, hipTwist: 0, roll: 0, headUp: 8, toeL: 0.45, toeR: 0.3, swing: [6, 0, 4] };
        return { ...b, handL: fromShoulder(b, 1, [24, -4, 26]), chisel: norm([0.6, 0, 0.8]), handR: fromShoulder(b, -1, [22, 2, 24]), mallet: norm([0.3, -0.5, 0.8]) };
      })(),
    },
    {
      t: 0.8,
      e: 'lin',
      p: (() => {
        const b: Partial<FmPose> = { hip: [6, 0, -7], lean: 16, hipLean: 12, headUp: 2, toeL: 0.1, toeR: 0.3, swing: [-6, 0, 2] };
        return { ...b, handL: fromShoulder(b, 1, [30, -6, 0]), chisel: norm([0.95, 0, 0.1]), handR: fromShoulder(b, -1, [28, -2, -4]), mallet: norm([0.9, -0.2, -0.3]) };
      })(),
    },
    // (the heave's weight carries him a stumbling step on; he catches himself, his knees taking it, the mallet swung down by his side)
    BK(0.95, [[14, 0, -11], 22, 18, 0, 0, 0, -2, 0], { footR: [10, -14, 14], toeL: 0, toeR: 0.1, handL: [26, 15, 62], chisel: norm([0.4, 0.05, -0.9]), handR: [20, -26, 50], mallet: norm([0.85, -0.25, -0.45]), face: [1, 0, 0] }),
    BK(1.08, [[STUMBLE + 5, 0, -12], 24, 20, 0, 0, 0, -4, 0], { footR: [STUMBLE + 18, -14, 5], toeR: 0, footL: [16, 13, 5], toeL: 0.25, handL: [24, 16, 60], handR: [22, -27, 46], mallet: norm([0.9, -0.2, -0.38]), swing: [5, 0, 0] }, 'out'),
    BK(1.18, [[STUMBLE + 4, 0, -9], 19, 14, 0, 0, 0, -2, 0], {}),
    // (he shakes the grit off his shoulders, his weight rocking from foot to foot under it)
    BK(1.3, [[STUMBLE + 2, 3, -5], 12, 6, 0, 0, 6, 0, -8], { hipRoll: -4 }),
    BK(1.42, [[STUMBLE + 2, -3, -5], 10, 5, 4, 0, -6, 0, 10], { hipRoll: 4, swing: [0, 4, 2] }),
    BK(1.54, [[STUMBLE + 1, 1, -3], 8, 4, -2, 0, 3, 1, -4], { hipRoll: -1, swing: [0, -4, 1] }),
    { t: 1.75, p: { ...S, hip: [STUMBLE, 0, 0.2], hipRoll: undefined, lean: 3, footL: [STUMBLE + 2, 13, 5], footR: [STUMBLE - 1, -13, 5], breath: 0.9 } },
    { t: 1.9, p: { ...S, hip: [STUMBLE, 0, -0.6], footL: [STUMBLE + 2, 13, 5], footR: [STUMBLE - 1, -13, 5], breath: 0.5 } },
  ],
  carry: (t) => (t < 0.85 ? 0 : t > 1.08 ? STUMBLE : STUMBLE * eased('io', (t - 0.85) / 0.23)),
  holds: [[0.5, 0.73]],
  strikes: [[0.73, 0.8]],
  blows: [PRISE_TAP],
};

// --- PLUG AND FEATHERS (66 frames, 2.2 s) ---

/** Kneeling: the right knee to the floor, the left foot planted wide before him. */
const KNEEL: Partial<FmPose> = { footL: [20, 15, 5], footR: [-21, -13, 3], toeL: 0, toeR: 1, kneeR: [0.4, 0, -1] };
/** HIS STANCE AT A BLOW onto a chisel set on the floor (the carver's blow's own): wide and braced, his left foot well before him, his
 * right knee bent low behind. */
const LUNGE: Partial<FmPose> = { footL: [27, 16, 5], footR: [-4, -13, 5], toeL: 0, toeR: 0.15, kneeR: undefined };
/** His body at such a blow (the carver's blow's own): his back straight from his hips leaning in over the chisel, his chest turned to
 * bring his left shoulder over it, his head up (`k` how far wound: 0 the impact, 0.3 the strike, 1 the top; less than 0, the blow's
 * weight carried on through). */
const lungeBody = (k: number, o: V3 = [0, 0, 0]): Body => {
  const A: Body = [[4.8, 0, -10.1], 30.6, 31.2, -44.4, 1.4, -29.1, 0, 10];
  const B: Body = [[5, 1, -11], 16, 20, -52, -2, -28, 4, 16];
  const L = (i: number): number => lerp(A[i] as number, B[i] as number, k);
  return [add(lerp3(A[0], B[0], k), o), L(1), L(2), L(3), L(4), L(5), L(6), L(7)];
};
/** A blow onto the chisel set on the floor (the carver's blow), its moments. */
const FLOOR_BLOW = (hit: number, arm: ArmKey[], chisel: readonly [number, number]): BlowSpec => ({ hit, held: hit + 0.07, U: BLOW_U, on: BLOW_ON, au: -105, w: -40, floor: true, sink: 3, chisel, arm });

const PLUG_BLOW = FLOOR_BLOW(1.1, BLOW_ARM(0.5, 0.66, 0.8, 1.04, 1.075, 1.4, 1.5), [0.64, 1.4]);
export const PLUG: FmClip = {
  long: 2.2,
  frames: 66,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.4 } },
    // (his chisel-fist straight into his apron's pocket)
    BK(0.07, [[0, 0, -2], 10, 6, 4, 2, 0, -4, 0], { handL: [16, 8, 50], chisel: norm([0.35, 0.1, -0.93]) }),
    // (and up out of it bristling with iron wedges)
    BK(0.13, [[0, 0, -3], 8, 5, -8, -3, 0, 2, 6], { wedges: 4, handL: [16, 2, 66], chisel: norm([0.4, -0.5, -0.75]) }),
    // THE WIND-UP: the fist drawn right back across him to his right shoulder, his chest turned away with it, his weight on his back
    // foot, his wrist cocked back (the chisel and the wedges trailing behind his fist); his eyes on the hero
    BK(0.23, [[-2, 0, -5], 4, 3, -38, -14, -5, 3, 30], { handL: [0, -16, 78], chisel: norm([-0.55, -0.6, -0.55]), footL: [10, 14, 7], footR: [-5, -14, 5], swing: [0, 3, 0] }, 'out'),
    // THE WHIP: his chest unwinding first, his fist dragged after it, his wrist still back ...
    BK(0.275, [[1, 0, -5], 8, 5, -6, 2, 0, 1, 10], { handL: [30, 4, 76], chisel: norm([-0.2, -0.95, -0.25]), footL: [16, 14, 5] }, 'in'),
    // ... and snapped through at the release (0.30): the wedges spinning out of his opening fist
    BK(0.3, [[2, 0, -6], 10, 6, 16, 6, 3, 0, -4], { wedges: 0, handL: [40, 22, 74], chisel: norm([0.7, 0.6, -0.4]), swing: [0, -4, 2] }, 'lin'),
    // THE FOLLOW-THROUGH: his arm flung on across to his left, his chest after it, his weight onto his front foot
    BK(0.38, [[3, 0, -7], 14, 9, 30, 10, 5, 0, -12], { handL: [26, 42, 66], chisel: norm([0.15, 0.85, -0.5]), swing: [0, -6, 2] }, 'out'),
    BK(0.5, [[2, 0, -8], 12, 8, 6, 1, 0, 0, -2], { handL: [24, 18, 62], chisel: norm([0.2, 0.05, -0.98]), swing: [0, 0, 0] }),
    // (down into his braced stance, the chisel's point to the floor before him; the mallet wound up over his shoulder, his chest coiled: HELD)
    BK(0.62, lungeBody(0.4), { ...LUNGE, swing: [0, 0, -3] }),
    BK(0.8, lungeBody(1), { ...LUNGE, breath: 1, swing: [0, 0, 0] }, 'out'),
    BK(1.04, lungeBody(1.1, [-1, 0, -1]), { ...LUNGE }),
    // (the strike: his body dropping in over it; the blow; its weight carried through, the ring dying away)
    BK(1.075, lungeBody(0.3), { ...LUNGE }, 'lin'),
    BK(1.1, lungeBody(0), { ...LUNGE, swing: [0, 0, -4] }, 'lin'),
    BK(1.17, lungeBody(-0.15, [1, 0, -1]), { ...LUNGE, swing: [0, 0, -1] }, 'out'),
    BK(1.4, lungeBody(-0.05), { ...LUNGE, swing: [0, 0, 0] }),
    // (he rises, pushing up off his back foot, the mallet let down by his side)
    BK(1.68, [[1, 0, -12], 14, 10, -8, 0, -4, 2, 2], { footR: [-10, -13, 9], toeR: 0.4, kneeR: undefined, footL: [10, 14, 5], ...HANDS, handR: add(S.handR, [6, 0, 4]) }),
    BK(1.95, [[0, 0, -2], 6, 3, -3, 0, 0, 2, -4], { footR: [-1, -13, 5], toeR: 0, footL: [2, 13, 5], ...HANDS }),
    { t: 2.2, p: { ...S, breath: 0.5 } },
  ],
  holds: [[0.8, 1.04]],
  strikes: [[1.04, 1.1]],
  blows: [PLUG_BLOW],
};

// --- ROUGHING OUT (91 frames, 3.0 s) ---
// SWUNG AS A HEAVY BLUNT WEAPON IS SWUNG (his words, 9 Dec 2026: “The mallet three hit combo is not. ... Can you make it look like how
// someone would actually swing a blunt weapon?”): each blow from the ground up, his weight from his back foot to his front, his hips
// turning first, his shoulders after them, his arm last; the elbow bent and the wrist cocked as he winds up, the head hung back behind
// his hands; at the strike his elbow opens and his wrist lets go late, so that the head comes round fastest and lowest just as it hits;
// and after it, the weight of it carrying him round, until he braces and stops it. The first a forehand sweep, one-handed; the second,
// back the other way off the first's momentum, a backhand; the third, both hands on the haft (the chisel tucked in his apron's band), a
// great smash down from over his right shoulder into the floor before him.

/** A moment of a swing: his body (Body), the mallet's head at `head` (his own lengths), its haft `dir` from his fist, its face going
 * `go` (the way the head travels). */
const SWG = (t: number, b: Body, head: V3, dir: V3, go: V3, more: Partial<FmPose> = {}, e: Ease = 'io'): Key => {
  const d = norm(dir);
  const g = norm(go);
  const f = norm(sub(g, mul(d, dot3(g, d))), [0, 0, 1]);
  const base: Partial<FmPose> = { hip: b[0], lean: b[1], hipLean: b[2], twist: b[3], hipTwist: b[4], roll: b[5], headUp: b[6], headTurn: b[7], ...more };
  return { t, e, p: headAt(base, head, f, d) };
};
/** His body at `b` (Body), as a pose has it. */
const bodyOf = (b: Body): Partial<FmPose> => ({ hip: b[0], lean: b[1], hipLean: b[2], twist: b[3], hipTwist: b[4], roll: b[5] });
/** His chisel-fist set from his shoulder as he is at `b` (forward, out, up of his chest), the chisel point-down before him. */
const freeL = (b: Body, v: V3, way: V3 = [0.25, 0.05, -0.97]): Partial<FmPose> => ({ handL: fromShoulder(bodyOf(b), 1, v), chisel: chestWay(bodyOf(b), way) });
/** His chisel-fist at his apron's band, the chisel's butt where it is tucked (`b` his body). */
const atBand = (b: Body): Partial<FmPose> => {
  const base: FmPose = { ...FM_STAND, ...bodyOf(b) };
  const { butt, way } = tuckOf(base);
  return { handL: sub(add(butt, mul(way, BUTT + 3)), base.hip), chisel: way };
};
/** A body with its twist changed. */
const twisted = (b: Body, tw: number): Body => [b[0], b[1], b[2], tw, b[4], b[5], b[6], b[7]];

const R0 = { L: [12, 16, 5] as V3, R: [-10, -17, 5] as V3 };
const R1 = { L: [12, 16, 5] as V3, R: [STEP_ON + 10, -15, 5] as V3 };
const R2 = { L: [2 * STEP_ON + 8, 16, 5] as V3, R: [2 * STEP_ON - 8, -16, 5] as V3 };
const O1 = STEP_ON;
const O2 = 2 * STEP_ON;
// (the bodies: pelvis, lean, hips' lean, twist, hips' twist, roll, head back, head turned)
const B1 = {
  wind: [[-5, -3, -10], 11, 9, -58, -26, -5, 3, 40] as Body,
  top: [[-7, -4, -12], 12, 10, -70, -32, -6, 4, 48] as Body,
  hips: [[-1, -1, -13], 16, 13, -52, -6, -6, 3, 40] as Body,
  chest: [[3, 0, -14], 22, 18, -20, 14, -3, 2, 16] as Body,
  hit: [[6, 2, -15], 26, 21, 10, 28, 2, 2, -6] as Body,
  through: [[O1 * 0.55, 2, -14], 22, 18, 48, 32, 5, 2, -30] as Body,
  brace: [[O1 - 1, 2, -13], 16, 13, 64, 34, 7, 3, -42] as Body,
};
const B2 = {
  wind: [[O1 - 3, 2, -10], 11, 9, 70, 34, 6, 3, -50] as Body,
  top: [[O1 - 4, 2, -11], 12, 10, 74, 36, 6, 4, -54] as Body,
  hips: [[O1 + 2, -1, -13], 16, 13, 56, 8, 4, 3, -44] as Body,
  chest: [[O1 + 4, -2, -14], 22, 18, 22, -12, 1, 2, -18] as Body,
  hit: [[O1 + 6, -2, -15], 26, 21, -8, -26, -2, 2, 6] as Body,
  through: [[O1 + STEP_ON * 0.5, -1, -13], 20, 16, -44, -28, -4, 2, 30] as Body,
  up: [[O2, 0, -11], 14, 11, -52, -24, -5, 3, 38] as Body,
};
const B3 = {
  tuck: [[O2 - 2, -1, -9], 9, 7, -40, -18, -4, 3, 30] as Body,
  lift: [[O2 - 3, -2, -9], 6, 5, -36, -18, -5, 5, 30] as Body,
  top: [[O2 - 4, -2, -10], 4, 4, -50, -26, -8, 6, 40] as Body,
  coil: [[O2 - 5, -2, -11], 4, 4, -56, -28, -8, 6, 44] as Body,
  hips: [[O2 + 1, 0, -13], 12, 10, -42, 0, -6, 4, 34] as Body,
  chest: [[O2 + 4, 1, -16], 24, 20, -6, 18, 0, 2, 8] as Body,
  hit: [[O2 + 6, 2, -20], 38, 30, 4, 16, 10, 0, -4] as Body,
  sunk: [[O2 + 6, 2, -21], 40, 32, 4, 16, 10, -1, -4] as Body,
  held: [[O2 + 6, 2, -19], 36, 29, 4, 15, 9, 1, -4] as Body,
  heave: [[O2 + 2, 1, -10], 14, 10, 12, 8, 2, 2, -6] as Body,
};

export const ROUGH: FmClip = {
  long: 3.0,
  frames: 91,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.4 } },
    BK(0.08, [[0, 0, -4], 8, 5, 6, 2, 0, 0, 0], {}),
    // THE FIRST, A FOREHAND: his weight back onto his right foot, his hips turned away, his chest further; the mallet up behind his
    // right shoulder, his elbow bent, his wrist cocked, its head hung back; his chisel-fist out before him (HELD)
    SWG(0.3, B1.wind, [-26, -48, 96], [-0.4, -0.42, 0.81], [0.5, 0.3, -0.8], { ...freeL(B1.wind, [28, -8, -20]), footL: R0.L, footR: R0.R, toeL: 0.15, breath: 1 }, 'out'),
    SWG(0.42, B1.top, [-38, -46, 106], [-0.48, -0.3, 0.82], [0.5, 0.3, -0.8], { ...freeL(B1.top, [30, -10, -18]), toeL: 0.25 }),
    SWG(0.5, twisted(B1.top, -73), [-42, -44, 103], [-0.52, -0.26, 0.81], [0.5, 0.3, -0.8], { ...freeL(B1.top, [30, -10, -18]) }),
    // (his hips go first, his weight coming forward onto his left foot; his chest still back, the head still hung behind his fist)
    SWG(0.545, B1.hips, [-20, -50, 84], [-0.55, -0.36, 0.75], [0.55, 0.1, -0.8], { ...freeL(B1.hips, [24, -4, -24]), toeL: 0 }, 'in'),
    // (then his shoulders; his arm comes through, his elbow opening; still his wrist holds the head back)
    SWG(0.585, B1.chest, [4, -56, 52], [-0.45, -0.85, 0.25], [0.6, 0.6, -0.5], { ...freeL(B1.chest, [18, 2, -28]), toeR: 0.2 }, 'lin'),
    // THE STRIKE: his wrist let go last, the head whipped round past his fist, at its lowest and its fastest, skimming the floor before him
    SWG(0.62, B1.hit, [60, -6, 18], [0.7, 0.05, -0.72], [0, 1, 0.05], { ...freeL(B1.hit, [10, 8, -30]), toeR: 0.45 }, 'lin'),
    // (its weight carries him on round, his right foot coming through and down a step on)
    SWG(0.68, B1.through, [O1 * 0.5 + 36, 50, 38], [0.15, 0.95, 0.27], [-0.6, 0.6, 0.4], { ...freeL(B1.through, [2, 16, -28]), footR: [O1 * 0.6, -16, 12], toeR: 0.3 }, 'out'),
    // (and he braces, and stops it: the mallet wrapped round him, behind his left hip, his knees bent under the weight)
    SWG(0.8, B1.brace, [O1 - 18, 38, 54], [-0.7, 0.45, -0.1], [-0.7, -0.2, 0.3], { ...freeL(B1.brace, [6, 14, -30]), footR: R1.R, toeR: 0, swing: [-6, 4, 0] }, 'out'),
    // THE SECOND, A BACKHAND, back the way it came: the swing's weight let carry the head up behind his left shoulder, his elbow bent
    // high across his chest, his wrist cocked (HELD)
    SWG(1.0, B2.wind, [O1 - 15, 32, 108], [-0.45, 0.35, 0.82], [0.5, -0.3, -0.8], { ...freeL(B2.wind, [20, -6, -30]), toeL: 0.2, swing: [0, 0, 0] }),
    SWG(1.16, B2.top, [O1 - 19, 30, 106], [-0.5, 0.32, 0.8], [0.5, -0.3, -0.8], { ...freeL(B2.top, [20, -6, -30]), toeL: 0.25 }),
    // (his hips first, round to his right, his weight onto his right foot; the head hung back)
    SWG(1.21, B2.hips, [O1 - 6, 29, 90], [-0.5, 0.3, 0.81], [0.55, -0.1, -0.8], { ...freeL(B2.hips, [14, 4, -30]), toeL: 0.1 }, 'in'),
    // (his shoulders; his elbow leading out before him, the head still behind his fist)
    SWG(1.27, B2.chest, [O1 + 14, 40, 53], [-0.4, 0.88, 0.25], [0.6, -0.6, -0.5], { ...freeL(B2.chest, [2, 12, -30]), toeL: 0.3 }, 'lin'),
    // THE STRIKE: his arm straight, the back of his hand to it, his wrist let go last; the head lowest and fastest
    SWG(1.32, B2.hit, [O1 + 56, 0, 18], [0.7, -0.05, -0.72], [0, -1, 0.05], { ...freeL(B2.hit, [-8, 14, -30]), toeL: 0.5 }, 'lin'),
    // (carried on out to his right, his left foot coming up through a step on)
    SWG(1.38, B2.through, [O1 + STEP_ON * 0.5 + 36, -52, 46], [0.2, -0.9, 0.4], [-0.5, -0.5, 0.7], { ...freeL(B2.through, [-4, 14, -30]), footL: [O1 + STEP_ON * 0.6, 16, 12], toeL: 0.3 }, 'out'),
    // THE THIRD: the swing's weight carried on up over his right shoulder; his chisel tucked in his apron's band
    SWG(1.46, B2.up, [O2 - 4, -48, 100], [-0.3, -0.4, 0.87], [-0.4, 0, 0.9], { ...freeL(B2.up, [16, -4, -30]), footL: R2.L, footR: R2.R, toeL: 0, toeR: 0 }),
    // (the mallet held up behind his right shoulder, as his left hand puts the chisel in his apron's band)
    SWG(1.53, B3.tuck, [O2 - 18, -36, 112], [-0.55, -0.2, 0.81], [-0.6, 0, 0.8], { ...atBand(B3.tuck) }),
    SWG(1.58, B3.tuck, [O2 - 19, -35, 111], [-0.56, -0.2, 0.8], [-0.6, 0, 0.8], { ...atBand(B3.tuck), tucked: true }),
    // (his left hand up before his chest to the haft, the head let tip back behind his shoulder)
    SWG(1.67, B3.lift, [O2 - 24, -36, 104], [-0.7, -0.3, 0.45], [0.3, 0, 1], { ...freeL(B3.lift, [24, -16, -10]), twoHand: 0.5 }),
    // (BOTH HANDS ON THE HAFT, his left on its end, his right slid up it; up over his right shoulder, his elbows bent, his wrists
    // cocked, the head hung down behind his back; his weight back on his right foot (HELD))
    SWG(1.78, B3.top, [O2 - 24, -20, 84], [-0.7, -0.25, -0.45], [0.2, 0, 1], { ...atBand(B3.top), twoHand: 1, toeL: 0.2 }),
    SWG(1.95, B3.coil, [O2 - 24, -24, 80], [-0.65, -0.3, -0.55], [0.2, 0, 1], { ...atBand(B3.coil), twoHand: 1, toeL: 0.3 }),
    // (his hips first, his weight coming forward; his hands up and on, the head swung up behind them)
    SWG(2.0, B3.hips, [O2 - 8, -18, 114], [-0.55, -0.25, 0.8], [0.6, 0, 0.6], { twoHand: 1, toeL: 0 }, 'in'),
    // (his shoulders; his hands coming down before him, his elbows opening, the head still up over them)
    SWG(2.05, B3.chest, [O2 + 28, -8, 104], [0.08, -0.1, 0.99], [0.95, 0.1, -0.3], { twoHand: 1, toeR: 0.2 }, 'lin'),
    // THE STRIKE: down into the floor before him, his wrists let go last, his whole weight down behind it, his back foot's heel up
    SWG(2.1, B3.hit, [O2 + 50, 8, 13], [0.74, 0.2, -0.64], [0.4, 0.1, -0.9], { twoHand: 1, toeR: 0.5, swing: [4, 4, 3] }, 'lin'),
    SWG(2.17, B3.sunk, [O2 + 50, 8, 13.4], [0.74, 0.2, -0.64], [0.4, 0.1, -0.9], { twoHand: 1, swing: [1, 2, 1] }, 'out'),
    SWG(2.38, B3.held, [O2 + 50, 8, 13], [0.75, 0.2, -0.63], [0.4, 0.1, -0.9], { twoHand: 1, swing: [0, 0, 0] }),
    // (he heaves the head out of the floor, and straightens; his left hand back to his chisel, and out of the band)
    SWG(2.55, B3.heave, [O2 + 42, 6, 34], [0.7, 0.15, -0.7], [0, 0, 1], { twoHand: 1, toeR: 0.1 }),
    SWG(2.66, B3.heave, [O2 + 34, -4, 30], [0.8, -0.05, -0.6], [0, 0, 1], { ...atBand(B3.heave), twoHand: 0, toeR: 0 }),
    SWG(2.7, B3.heave, [O2 + 34, -6, 28], [0.82, -0.1, -0.56], [0, 0, 1], { ...atBand(B3.heave), tucked: false }),
    { t: 2.85, p: { hip: [O2, 0, -3], twist: 4, hipTwist: undefined, hipLean: undefined, lean: 5, roll: 0, ...HANDS, handR: add(S.handR, [4, 0, 6]), footL: [O2 + 2, 13, 5], footR: [O2 - 1, -13, 9], toeR: 0.1, headUp: 1, headTurn: -4 } },
    { t: 3.0, p: { ...S, hip: [O2, 0, -0.6], footL: [O2 + 2, 13, 5], footR: [O2 - 1, -13, 5], breath: 0.6 } },
  ],
  carry: (t) => (t < 0.62 ? 0 : t < 0.72 ? STEP_ON * eased('io', (t - 0.62) / 0.1) : t < 1.32 ? STEP_ON : t < 1.42 ? STEP_ON * (1 + eased('io', (t - 1.32) / 0.1)) : O2),
  holds: [[0.42, 0.5], [1.0, 1.16], [1.78, 1.95]],
  strikes: [[0.5, 0.62], [1.16, 1.32], [1.95, 2.1]],
};

// --- THE LAST COUNT (48 frames, 1.6 s) ---

const COUNT_BLOW = FLOOR_BLOW(0.95, BLOW_ARM(0.58, 0.74, 0.84, 0.92, 0.935, 1.2, 1.28), [0.76, 1.15]);
export const COUNT: FmClip = {
  long: 1.6,
  frames: 48,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.6 } },
    // (the string of tally stones taken in his chisel-fist)
    // (the chisel turned down in his fist, its point back along his forearm, out of the way: held so through the count)
    BK(0.13, [[0, 0, -1], 6, 4, 4, 2, 0, -10, 0], { handL: [13, 5, 88], chisel: norm([-0.35, 0.1, -0.93]) }),
    // (and torn off: the stones scattering)
    BK(0.2, [[0, 0, -1], 5, 3, 12, 4, 0, -4, 0], { tally: false, handL: [22, 18, 82], swing: [0, 6, 4] }, 'in'),
    BK(0.28, [[0, 0, -2], 5, 3, 16, 6, 3, 2, -10], { handL: [30, 30, 72], chisel: norm([-0.1, 0.25, -0.96]) }, 'out'),
    // (crushed in his fist, held up before his face)
    BK(0.4, [[0, 0, -3], 6, 4, 6, 2, 0, 0, -4], { handL: [26, 12, 78], chisel: norm([-0.3, 0.1, -0.95]), breath: 1, swing: [0, 0, 0] }),
    BK(0.6, [[0, 0, -3], 7, 4, 6, 2, 0, -2, -4], { handL: [24, 8, 76] }),
    // (down into his braced stance: chisel to the floor, the mallet up and down on it: THE RING)
    BK(0.72, lungeBody(0.5), { ...LUNGE, swing: [0, 0, -3] }),
    BK(0.84, lungeBody(1), { ...LUNGE }, 'out'),
    BK(0.92, lungeBody(1.1, [-1, 0, -1]), { ...LUNGE }),
    BK(0.935, lungeBody(0.3), { ...LUNGE }, 'lin'),
    BK(0.95, lungeBody(0), { ...LUNGE }, 'lin'),
    BK(1.01, lungeBody(-0.15, [1, 0, -1]), { ...LUNGE }, 'out'),
    BK(1.12, lungeBody(-0.05), { ...LUNGE }),
    // (the chisel-fist drawn back out to his left as he rises, its elbow kept out)
    BK(1.24, [[2.4, 0, -10], 19.7, 18.4, -23.5, 0.8, -14.6, 4.9, 4.9], { handL: [24, 12, 66], chisel: norm([-0.1, 0.1, -1]) }),
    // (he rises into his second phase: the skull burning brighter, his eyes gone gold, his chalk smeared; his head coming up first)
    BK(1.36, [[0, 0, -10], 8, 5, -3, 0, 0, 10, 0], { footR: [-8, -13, 9], toeR: 0.3, kneeR: undefined, footL: [6, 14, 5], ...HANDS, heat: 0.8, smear: 1, breath: 1 }),
    { t: 1.5, p: { ...S, ...PHASE2(0), hip: [0, 0, 0.2], lean: 1, headUp: 4, heat: 1, breath: 1 } },
    { t: 1.6, p: { ...S, ...PHASE2(0), heat: 1, breath: 0.9 } },
  ],
  holds: [[0.4, 0.6], [0.84, 0.92]],
  strikes: [[0.92, 0.95]],
  blows: [COUNT_BLOW],
};

// --- CARVING A GOLEM (45 frames, 1.5 s) ---
// (his words, 9 Dec 2026: “Like have him chisel golems out of the ground.”) The carver's blow struck once into the floor before him
// (0.8 s); the floor splits from the chisel's point out to a man's shape cut in it a couple of tiles off, and a rough half-cut golem
// heaves itself up out of it (the game: foreman.gd, foreman_marks.gd). In his second phase the one blow splits out two.

const CARVE_BLOW = FLOOR_BLOW(0.8, BLOW_ARM(0.43, 0.59, 0.69, 0.77, 0.785, 1.05, 1.13), [0.61, 1.0]);
export const CARVE: FmClip = {
  long: 1.5,
  frames: 45,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.6 } },
    // (he looks to where it will stand, and steps in, his chisel-fist coming up before him)
    BK(0.3, [[0, 0, -3], 7, 4, 6, 2, 0, -2, -4], { handL: [26, 12, 72], chisel: norm([0.35, 0.1, -0.93]), breath: 1 }),
    // (down into his braced stance: the chisel's point set on the floor, the mallet up and down on it)
    BK(0.57, lungeBody(0.5), { ...LUNGE, handL: [34, 18, 60], swing: [0, 0, -3] }),
    BK(0.69, lungeBody(1), { ...LUNGE }, 'out'),
    BK(0.77, lungeBody(1.1, [-1, 0, -1]), { ...LUNGE }),
    BK(0.785, lungeBody(0.3), { ...LUNGE }, 'lin'),
    BK(0.8, lungeBody(0), { ...LUNGE }, 'lin'),
    BK(0.86, lungeBody(-0.15, [1, 0, -1]), { ...LUNGE }, 'out'),
    // (held down over it a moment as the floor splits away from it)
    BK(1.0, lungeBody(-0.05), { ...LUNGE }),
    BK(1.12, [[2.4, 0, -10], 19.7, 18.4, -23.5, 0.8, -14.6, 4.9, 4.9], { handL: [24, 12, 66], chisel: norm([-0.1, 0.1, -1]) }),
    // (and up, watching it rise)
    BK(1.3, [[0, 0, -8], 8, 5, -3, 0, 0, 6, 8], { footR: [-8, -13, 9], toeR: 0.3, kneeR: undefined, footL: [6, 14, 5], ...HANDS, breath: 1 }),
    { t: 1.5, p: { ...S, breath: 0.8 } },
  ],
  holds: [[0.69, 0.77]],
  strikes: [[0.77, 0.8]],
  blows: [CARVE_BLOW],
};

// --- AT WORK, AND WAKING ---

/** AT WORK (36 at 15 a second, round and round, 2.4 s): braced over the bed (his carver's blow's stance), the chisel's point set on the stone, the carver's blow
 * struck slowly over and over (tok at 1.72 s). */
const WORK_BLOW: BlowSpec = { ...FLOOR_BLOW(1.72, [
  { t: 0, au: -84, af: -2, w: 8 },
  { t: 0.5, au: -80, af: 10, w: 10 },
  { t: 0.95, au: 25, af: 100, w: 25 },
  { t: 1.25, e: 'out', au: 66, af: 132, w: 38 },
  { t: 1.6, au: 68, af: 135, w: 40 },
  { t: 1.68, e: 'lin', au: -40, af: -40, w: 10 },
  { t: 2.1, au: -80, af: 0, w: 5 },
  { t: 2.4, au: -84, af: -2, w: 8 },
], [-1, 3.4]), sink: 1.5 };
export const WORK: FmClip = {
  long: 2.4,
  frames: 36,
  fps: FM_WORK_FPS,
  loop: true,
  keys: [
    BK(0, lungeBody(0.2), { ...LUNGE, breath: 0.3 }),
    BK(0.5, lungeBody(0.25), { ...LUNGE, breath: 0.6 }),
    BK(1.25, lungeBody(0.9), { ...LUNGE, breath: 1 }),
    BK(1.6, lungeBody(1), { ...LUNGE, breath: 1 }),
    BK(1.68, lungeBody(0.3), { ...LUNGE }, 'lin'),
    BK(1.72, lungeBody(0), { ...LUNGE, breath: 0.5 }, 'lin'),
    BK(1.85, lungeBody(-0.1), { ...LUNGE, breath: 0.3 }, 'out'),
    BK(2.4, lungeBody(0.2), { ...LUNGE, breath: 0.3 }),
  ],
  strikes: [[1.6, 1.72]],
  blows: [WORK_BLOW],
};
/** WAKING (36 frames, 1.2 s): he stops mid-stroke, his head comes up, he rises, turns, points his chisel at the hero; the mallet down to
 * rest. (Out of his work's first pose: the chisel held on its spot, his arm in the blow's line, a moment, then let go.) */
const WAKE_HOLD: BlowSpec = { ...WORK_BLOW, same: WORK_BLOW, hit: 99, held: 99, chisel: [0, 0.1], arm: [{ t: 0, au: -84, af: -2, w: 8 }, { t: 0.2, au: -70, af: 10, w: 5 }], blend: 0.25 };
export const WAKE: FmClip = {
  long: 1.2,
  frames: 36,
  fps: FM_FPS,
  keys: [
    BK(0, lungeBody(0.2), { ...LUNGE, breath: 0.3 }),
    // (his head comes up first, then his body after it)
    BK(0.18, [[4, 1, -10], 24, 22, -34, 0, -18, 14, 18], { ...LUNGE }),
    BK(0.4, [[3, 0, -6], 10, 8, -6, 0, -2, 6, 8], { footL: [18, 15, 7], footR: [-3, -13, 5], ...HANDS, handR: add(S.handR, [10, 2, 8]), mallet: norm([0.8, -0.2, -0.2]), breath: 0.8 }),
    BK(0.62, [[0, 0, -5], 5, 3, 2, 0, 0, 2, 0], { footR: [-2, -13, 7], toeR: 0.2, kneeR: undefined, footL: [6, 14, 5], ...HANDS }),
    // (the chisel's point at the hero)
    BK(0.85, [[0, 0, -1], 6, 4, -8, -2, 0, 0, 6], { footL: [2, 13, 5], footR: [-1, -13, 5], toeR: 0, handL: [40, 9, 80], chisel: norm([1, 0, 0.02]), breath: 1 }, 'out'),
    BK(1.0, [[0, 0, -1], 6, 4, -8, -2, 0, 0, 6], { handL: [39, 9, 79] }),
    { t: 1.2, p: { ...S, breath: 0.5 } },
  ],
  blows: [WAKE_HOLD],
};

// --- STRUCK, AND HIS DEATH ---

/** STRUCK (9 frames, 0.3 s): a flinch, grit off him. */
export const REEL: FmClip = {
  long: 0.3,
  frames: 9,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S } },
    BK(0.07, [[-3, 0, -2], -6, -3, -6, -2, 3, 9, -9], { handR: add(S.handR, [-6, -1, 8]), handL: add(S.handL, [-4, 3, -4]), swing: [5, 2, 4] }, 'out'),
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
    BK(0.07, [[-8, 0, -3], -12, -6, -10, -3, 4, 14, -9], { handR: add(S.handR, [-10, -2, 12]), mallet: norm([0.6, -0.2, -0.75]), handL: add(S.handL, [-8, 4, -4]), footR: [-8, -13, 10], swing: [8, 3, 6] }, 'out'),
    BK(0.17, [[-9, 0, -4], -6, -3, -6, -2, 2, 8, -6], { footR: [-13, -13, 5] }),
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
    // (buckling: down on one knee, the mallet's head swinging out before him)
    BK(0.22, [[0, 0, -12], 14, 8, 0, 0, -3, -6, 0], { footR: [-9, -13, 6], toeR: 0.3, handL: [14, 20, 52], handR: add(S.handR, [6, -2, 4]), mallet: norm([0.9, -0.3, -0.3]) }),
    BK(0.4, [[-1, 0, -21], 20, 12, 0, 0, -3, -8, 0], { footR: [-18, -13, 4], toeR: 0.8, kneeR: [0.4, 0, -1], handR: [16, -30, 46], mallet: norm([0.85, -0.45, -0.25]) }),
    BK(0.6, [[-2, 0, -26], 24, 14, 0, 0, -4, -10, 0], { ...KNEEL, footL: [17, 13, 5], dropped: { head: [24, -36, 30], haft: norm([0.3, -0.5, -0.8]), face: [1, 0, 0] }, handR: [14, -22, 48], handL: [24, 18, 62], chisel: norm([0.3, 0, -0.95]) }),
    // (the mallet falls clear and rolls)
    { t: 0.75, p: { dropped: { head: [20, -46, 9], haft: norm([0.5, -0.8, -0.3]), face: norm([0.8, 0.45, 0.4]) } }, e: 'in' },
    // (the chisel-fist props him)
    { t: 0.95, p: { ...pointAt({ ...KNEEL, footL: [17, 13, 5], hip: [-1, 0, -27], lean: 30, hipLean: 18, headUp: -14, roll: -3 }, [40, 14, 0], norm([0.1, 0, -1])), handR: [16, -18, 52] } },
    { t: 1.0, p: { dropped: LAID }, e: 'out' },
    { t: 1.2, p: { lean: 33, headUp: -18 } },
    // (HE SPLITS down his middle, the drill line glowing as it parts)
    { t: 1.5, p: { split: 0.3, heat: 1.2 }, e: 'in' },
    // (and falls apart into dressed blocks; his eyes go out last)
    { t: 1.85, p: { split: 0.75, crumble: 0.4 }, e: 'in' },
    { t: 2.2, p: { split: 1, crumble: 1, eyes: 1 }, e: 'out' },
    { t: 2.32, p: { eyes: 0, rimless: true } },
    { t: 2.6, p: {} },
  ],
};

/** The clips by name (foreman.gd's lists; the game's own: idle, walk, die, reel). */
export const FM_CLIPS = { point: POINT, point2: POINT2, prise: PRISE, plug: PLUG, rough: ROUGH, count: COUNT, carve: CARVE, work: WORK, wake: WAKE, reel: REEL, reelHard: REEL_HARD, die: DIE } as const;
export type FmMove = keyof typeof FM_CLIPS;
const FM_CLIP_LIST: readonly FmClip[] = Object.values(FM_CLIPS);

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
  for (const b of c.blows ?? []) q = blowOn(c, b, at, q);
  return heldFast(q);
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
  return gripSearch(Q, s, fist, hy, pole, want).arm;
}
/** (armToGrip, and how well it went: the less the better; 1000 and more, past what an arm does) */
function gripSearch(Q: FmPose, s: 1 | -1, fist: V3, hy: V3, pole: V3, want = 0): { cost: number; arm: ArmAt } {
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
    const over = Math.max(0, b.cock - WRIST_COCK + 1, -WRIST_SNAP + 1 - b.cock) + Math.max(0, Math.abs(b.side) - WRIST_SIDE + 1);
    const cost = (b.cock - want) ** 2 + 4 * b.side ** 2 + (reach > most ? 1e5 * (1 + reach - most) : 0) + 10 * Math.max(0, roll - 80) ** 2 + 50 * over * over;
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
  return at((lo + hi) / 2);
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

/** How far his forearm turns at most (the thumb from toward his elbow's inside, either way), degrees. */
const ROLL_MOST = 85;
/**
 * A TOOL TURNED TO WHERE A HAND CAN HOLD IT: his forearm `f` (and his upper arm `u`, from his shoulder) kept, the tool's way `m` (toward
 * his thumb) brought the least way round to where his wrist bends no further than it bends (GRIP_ANGLE less WRIST_SNAP to GRIP_ANGLE
 * and WRIST_COCK from his forearm) and his forearm turns no further than it turns. The tool's way and his hand's.
 */
function toolHeld(f: V3, u: V3, m: V3): { m: V3; ah: V3 } {
  let th = sub(m, mul(f, dot3(m, f)));
  const front0 = sub(mul(u, -1), mul(f, dot3(mul(u, -1), f)));
  const fl = Math.hypot(front0[0], front0[1], front0[2]);
  const flex = Math.acos(Math.max(-1, Math.min(1, dot3(norm(u), f)))) / D;
  if (Math.hypot(th[0], th[1], th[2]) < 1e-6) th = fl > 1e-6 ? front0 : norm(cross(f, [0, 0, 1]), [1, 0, 0]);
  th = norm(th);
  if (flex > 12 && fl > 1e-6) {
    const front = mul(front0, 1 / fl);
    const r = Math.acos(Math.max(-1, Math.min(1, dot3(th, front)))) / D;
    if (r > ROLL_MOST) {
      const away = norm(sub(th, mul(front, dot3(th, front))), norm(cross(f, front)));
      th = add(mul(front, Math.cos(ROLL_MOST * D)), mul(away, Math.sin(ROLL_MOST * D)));
    }
  }
  const a0 = Math.acos(Math.max(-1, Math.min(1, dot3(norm(m), f)))) / D;
  const a = Math.max(GRIP_ANGLE - WRIST_SNAP + 1, Math.min(GRIP_ANGLE + WRIST_COCK - 1, a0));
  const m2 = norm(add(mul(f, Math.cos(a * D)), mul(th, Math.sin(a * D))));
  const p = norm(cross(f, m2), [0, 0, 1]);
  return { m: m2, ah: turnAbout(m2, p, -GRIP_ANGLE) };
}
/**
 * AN ARM MADE WHOLE FOR A TOOL HELD FAST (`s` 1 his left, the chisel; -1 his right, the mallet): his fist at `fist`, the tool's way
 * through it `hy` (toward his thumb). His hand turned about the tool and his elbow swung about as a man's go (never into his body),
 * so his wrist and his forearm are as little bent and turned as they can be; his arm never stretched (the tool brought in toward him if
 * it is out of his reach); and where no arm could hold the tool so, the tool turned the least way to where his hand can. The arm, and
 * the tool's way as it ends up.
 */
function armFast(q: FmPose, s: 1 | -1, fist0: V3, hy0: V3, want: number): { a: ArmAt; hy: V3 } {
  const S = shoulderOf(q, s);
  let fist = fist0;
  // (out of his reach: the fist brought in toward his shoulder, as far as his arm, his hand and a little give allow)
  const far = sub(fist, S);
  const most = ARM_UP + FORE_W + HAND - 2.5;
  const dl = Math.hypot(far[0], far[1], far[2]);
  if (dl > most) fist = add(S, mul(far, most / dl));
  let hy = norm(hy0);
  let a: ArmAt = { elbow: S, wrist: S, fist };
  let pole: V3 = [0, 0, -1];
  for (let pass = 0; pass < 3; pass++) {
    const hint = elbowHint(q, s, fist);
    const ax = norm(sub(fist, S));
    let bc = Infinity;
    for (const sw of [0, -20, 20, -40, 40, -60, 60, -80, 80]) {
      const pl = turnAbout(hint, ax, sw);
      const g = gripSearch(q, s, fist, hy, pl, want);
      const e = inChestAt(q, g.arm.elbow);
      const inside = !(s * e[1] > 15 || e[2] < 52 || e[2] > 100 || e[0] > 14 || e[0] < -12);
      const c = g.cost + (sw / 25) ** 2 * 40 + (inside ? 5000 : 0);
      if (c < bc) {
        bc = c;
        a = g.arm;
        pole = pl;
      }
    }
    // (still past his reach: hand and tool moved in, his arm straight)
    const reach = ARM_UP + FORE_W - 0.6;
    const dw = sub(a.wrist, S);
    const lw = Math.hypot(dw[0], dw[1], dw[2]);
    if (lw > reach) {
      const back = mul(dw, (reach - lw) / lw);
      const wrist = add(a.wrist, back);
      a = { elbow: bend(S, wrist, ARM_UP, FORE_W, pole), wrist, fist: add(a.fist, back) };
    }
    const f = norm(sub(a.wrist, a.elbow));
    const held = toolHeld(f, sub(a.elbow, S), hy);
    const moved = Math.acos(Math.max(-1, Math.min(1, dot3(held.m, hy)))) / D;
    hy = held.m;
    a = { ...a, fist: add(a.wrist, mul(held.ah, HAND)) };
    if (moved < 0.5) break;
    fist = a.fist;
  }
  return { a, hy };
}
/** (both hands on the haft: how far his right slides up it from where he holds it in one hand) */
const TWO_UP = 10;
/** AN ARM TO A FIST HELD EXACTLY WHERE IT IS on a haft (`hy` toward his thumb): his elbow swung about as armFast swings it, nothing moved. */
function armOn(q: FmPose, s: 1 | -1, fist: V3, hy: V3): ArmAt {
  const S = shoulderOf(q, s);
  const hint = elbowHint(q, s, fist);
  const ax = norm(sub(fist, S));
  let bc = Infinity;
  let a: ArmAt = { elbow: S, wrist: S, fist };
  for (const sw of [0, -20, 20, -40, 40, -60, 60, -80, 80]) {
    const g = gripSearch(q, s, fist, hy, turnAbout(hint, ax, sw), 0);
    const e = inChestAt(q, g.arm.elbow);
    const inside = !(s * e[1] > 15 || e[2] < 52 || e[2] > 100 || e[0] > 14 || e[0] < -12);
    const c = g.cost + (sw / 25) ** 2 * 40 + (inside ? 5000 : 0);
    if (c < bc) {
      bc = c;
      a = g.arm;
    }
  }
  return a;
}
/**
 * HIS ARMS MADE REAL ON A POSE (his words, 9 Dec 2026, above): each tool held fast in its fist (the mallet always at CARVE_GRIP along
 * its haft, its head where the pose puts it), each hand turned only at its wrist, each arm its own lengths from its shoulder. A pose
 * whose arm is already set keeps it.
 */
export function heldFast(q0: FmPose): FmPose {
  let q: FmPose = { ...q0, chiselLong: CHISEL };
  // (BOTH HANDS ON THE HAFT: his right slid up it TWO_UP, his left on its end below)
  const tw = q.dropped ? 0 : Math.max(0, Math.min(1, q.twoHand ?? 0));
  if (!q.armR && !q.dropped) {
    const m = norm(q.mallet);
    const g = CARVE_GRIP + TWO_UP * tw;
    const head = add(add(q.hip, q.handR), mul(m, HAFT - q.grip));
    const fist = sub(head, mul(m, HAFT - g));
    const r = armFast(q, -1, fist, m, 0);
    const fw = faceOf(norm(sub(r.a.wrist, r.a.elbow)), r.hy);
    q = withArm({ ...q, mallet: r.hy, face: dot3(fw, q.face) < 0 ? mul(fw, -1) : fw, grip: g }, -1, r.a);
  }
  if (!q.armL && tw > 0) {
    const m = norm(q.mallet);
    const on = sub(add(q.hip, q.handR), mul(m, TWO_UP));
    const own = add(q.hip, q.handL);
    const hy = slerp(mul(norm(q.chisel), -1), m, tw);
    const fist = lerp3(own, on, tw);
    if (tw >= 0.999) {
      // (on the haft: his fist held exactly there, his elbow and his hand's turn found for it)
      const a = armOn(q, 1, fist, m);
      return withArm({ ...q, chisel: mul(m, -1) }, 1, a);
    }
    const r = armFast(q, 1, fist, hy, 0);
    return withArm({ ...q, chisel: mul(r.hy, -1) }, 1, r.a);
  }
  if (!q.armL) {
    const c = norm(q.chisel);
    const r = armFast(q, 1, add(q.hip, q.handL), mul(c, -1), 15);
    q = withArm({ ...q, chisel: mul(r.hy, -1) }, 1, r.a);
  }
  return q;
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
export const CARVE_CHISEL_LONG = CHISEL;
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

// =================================================================================================
// HIS BLOWS IN HIS MOVES: every blow of his mallet onto his chisel's butt struck as the carver's blow is (the owner's yes, 9 Dec 2026:
// “Yes, redo all his moves (Recommended)”): the chisel held still in his left fist where the blow lands (its point set on the floor, or
// thrust out before him); his right arm, his hand and the haft going in ONE LINE through the chisel's butt, holding the chisel's own
// line (so the mallet's face comes square onto the butt) and his right shoulder; his wrist cocked back at the top and snapped through
// into the impact; the mallet's face held on the butt a moment. Going into the line and out of it, his arm's ways turned from those of
// his move's own poses to the line's.

/** His right arm in a blow's line at a moment: his upper arm's and his forearm's angles in it (from its way along toward the chisel's
 * butt end), his wrist's bend. */
export interface ArmKey {
  t: number;
  e?: Ease;
  au: number;
  af: number;
  w: number;
}
/** A blow of his: when it lands and how long the face stays on the butt; the chisel's way (from its point to its butt); where it is
 * set, either `pt` (his own lengths: on the floor where he stood, or from his pelvis) or worked out from his arm at the impact (`au`
 * his upper arm's angle in the line, `w` his wrist's snap; on the floor, his upper arm turned until the point meets it); the line's way
 * along (`on`, its square to the chisel taken); whether the chisel is set on the floor (still) or held out before him (going with his
 * pelvis); how far the blow drives it; while the chisel is held where it strikes; his right arm in the line, before and after. */
export interface BlowSpec {
  hit: number;
  held: number;
  U: V3;
  on: V3;
  pt?: V3;
  au?: number;
  w?: number;
  floor: boolean;
  /** (its point on the floor, but going on with him as he is driven: the point's) */
  skate?: boolean;
  /** (set where another blow is set: his waking, out of his work) */
  same?: BlowSpec;
  sink: number;
  chisel: readonly [number, number];
  arm: readonly ArmKey[];
  blend?: number;
}
interface Placed {
  U: V3;
  on: V3;
  n: V3;
  /** the chisel's point at the impact (on the floor where he stood; or from his pelvis) */
  pt: V3;
  hitKey: ArmKey;
}
const PLACED = new Map<BlowSpec, Placed>();
/** The way `a` degrees round in a line, from its way along toward the chisel's butt end. */
const wayIn = (P: { on: V3; U: V3 }, a: number): V3 => add(mul(P.on, Math.cos(a * D)), mul(P.U, Math.sin(a * D)));
/** The chisel's butt's end where the mallet's face meets it, its point at `pt`, its way `U`. */
const buttOf = (pt: V3, U: V3): V3 => add(pt, mul(U, CHISEL + BUTT + 3 + 2.5));
/** Where a blow is set: worked out once, from his body as his move has it at the impact. */
function placed(c: FmClip, b: BlowSpec): Placed {
  let P = PLACED.get(b);
  if (P) return P;
  if (b.same) {
    const own = FM_CLIP_LIST.find((k) => k.blows?.includes(b.same as BlowSpec));
    P = placed(own as FmClip, b.same);
    PLACED.set(b, P);
    return P;
  }
  const U = norm(b.U);
  const on0 = norm(sub(b.on, mul(U, dot3(b.on, U))));
  const body = keyed(c, b.hit);
  const S = shoulderOf(body, -1);
  const base: V3 = b.floor ? [0, 0, 0] : b.skate ? [body.hip[0], body.hip[1], 0] : body.hip;
  if (b.pt) {
    // (the point set where it must be: the line through its butt and his shoulder)
    const pt = add(base, b.pt);
    const toB = sub(buttOf(pt, U), S);
    const on = norm(sub(toB, mul(U, dot3(toB, U))), on0);
    const n = norm(cross(on, U));
    const hk = anglesAt(body, { on, U, n }, buttOf(pt, U));
    P = { U, on, n, pt: b.pt, hitKey: { t: b.hit, e: 'lin', ...hk } };
  } else {
    const L = { on: on0, U };
    const w = b.w ?? -35;
    const af = -GRIP_ANGLE - w;
    const ptAt = (au: number): V3 => {
      const head = add(add(add(add(S, mul(wayIn(L, au), ARM_UP)), mul(wayIn(L, af), FORE_W)), mul(wayIn(L, af + w), HAND)), mul(wayIn(L, 0), HAFT - CARVE_GRIP));
      return sub(sub(head, mul(U, HEAD_HALF)), mul(U, CHISEL + BUTT + 3 + 2.5));
    };
    let au = b.au ?? -60;
    if (b.floor || b.skate) {
      // (his upper arm turned, nearest the way asked, until the chisel's point is on the floor)
      let best = au;
      let bd = Infinity;
      for (let a = au - 50; a <= au + 50; a += 0.25) {
        const d = Math.abs(ptAt(a)[2]) * 10 + Math.abs(a - au) * 0.01;
        if (d < bd) {
          bd = d;
          best = a;
        }
      }
      au = best;
    }
    P = { U, on: on0, n: norm(cross(on0, U)), pt: sub(ptAt(au), base), hitKey: { t: b.hit, e: 'lin', au, af, w } };
  }
  PLACED.set(b, P);
  return P;
}
/** (for its checks and its pictures) Where a blow's chisel point is at the impact, his own lengths where he stood or from his pelvis;
 * and its impact's arm. */
export function blowPlaced(c: FmClip, b: BlowSpec): { pt: V3; hitKey: ArmKey; U: V3 } {
  const P = placed(c, b);
  return { pt: P.pt, hitKey: P.hitKey, U: P.U };
}
/** His right arm in a line through `butt` (his upper arm slanting into it from his shoulder, if his shoulder is out of it). */
function armInLineOf(q: FmPose, P: { on: V3; U: V3; n: V3 }, butt: V3, au: number, af: number, w: number): { a: ArmAt; f: V3; m: V3 } {
  const off = dot3(sub(shoulderOf(q, -1), butt), P.n);
  const sb = Math.max(-0.95, Math.min(0.95, off / ARM_UP));
  const u = sub(mul(wayIn(P, au), Math.sqrt(1 - sb * sb)), mul(P.n, sb));
  const f = wayIn(P, af);
  const m = wayIn(P, af + GRIP_ANGLE + w);
  return { a: armSwung(q, -1, u, f, m), f, m };
}
/** The impact's arm in a line: the haft square to the chisel, the face on the butt, his wrist snapped as far as his reach asks. */
function anglesAt(q: FmPose, P: { on: V3; U: V3; n: V3 }, butt: V3): { au: number; af: number; w: number } {
  const S = shoulderOf(q, -1);
  const off = dot3(sub(S, butt), P.n);
  const L1 = ARM_UP * Math.sqrt(1 - Math.min(0.9, (off / ARM_UP) ** 2));
  const s2 = [dot3(sub(S, butt), P.on), dot3(sub(S, butt), P.U)];
  const H = [0, HEAD_HALF];
  const dir = (a: number): number[] => [Math.cos(a * D), Math.sin(a * D)];
  const need = (w: number): { g: number; au: number; af: number } => {
    const af = -GRIP_ANGLE - w;
    const R = [0, 1].map((i) => FORE_W * dir(af)[i] + HAND * dir(af + w)[i] + (HAFT - CARVE_GRIP) * dir(0)[i]);
    const v = [H[0] - R[0] - s2[0], H[1] - R[1] - s2[1]];
    return { g: Math.hypot(v[0], v[1]) - L1, au: Math.atan2(v[1], v[0]) / D, af };
  };
  const best = { w: -WRIST_SNAP + 1, g: Infinity };
  for (let w = -WRIST_SNAP + 1; w <= 0; w += 0.5) {
    const g = need(w).g;
    if (Math.abs(g) < Math.abs(best.g)) {
      best.w = w;
      best.g = g;
    }
  }
  let lo = Math.max(-WRIST_SNAP + 1, best.w - 0.5);
  let hi = Math.min(0, best.w + 0.5);
  const sg = Math.sign(need(lo).g);
  if (sg !== Math.sign(need(hi).g)) {
    for (let k = 0; k < 30; k++) {
      const mid = (lo + hi) / 2;
      if (Math.sign(need(mid).g) === sg) lo = mid;
      else hi = mid;
    }
    best.w = (lo + hi) / 2;
  }
  const n = need(best.w);
  return { au: n.au, af: n.af, w: best.w };
}
/** A blow's arm keys at `t` (the impact's own between them). */
function armKeyAt(b: BlowSpec, P: Placed, t: number): ArmKey {
  const ks: ArmKey[] = [...b.arm.filter((k) => k.t < b.hit), P.hitKey, { ...P.hitKey, t: b.held, e: 'io' }, ...b.arm.filter((k) => k.t > b.held)];
  if (t <= ks[0].t) return ks[0];
  for (let i = 1; i < ks.length; i++) {
    if (t <= ks[i].t) {
      const a = ks[i - 1];
      const k = ks[i];
      const e = eased(k.e ?? 'io', (t - a.t) / Math.max(1e-6, k.t - a.t));
      return { t, au: lerp(a.au, k.au, e), af: lerp(a.af, k.af, e), w: lerp(a.w, k.w, e) };
    }
  }
  return ks[ks.length - 1];
}
/** Where a blow's chisel point is at `t` of its clip, his pose `q` (driven in by the blow). */
export function blowPointAt(c: FmClip, b: BlowSpec, t: number, q: FmPose): V3 {
  const P = placed(c, b);
  const base: V3 = b.floor ? [0, 0, 0] : b.skate ? [q.hip[0], q.hip[1], 0] : q.hip;
  const k = t <= b.hit ? 0 : eased('out', (t - b.hit) / 0.07);
  return sub(add(base, P.pt), mul(P.U, b.sink * k));
}
/** A blow laid on his pose `q` of clip `c`, `t` seconds in: the chisel where it strikes, his right arm in the line. */
function blowOn(c: FmClip, b: BlowSpec, t: number, q0: FmPose): FmPose {
  const blend = b.blend ?? 0.15;
  const a0 = b.arm[0].t;
  const a1 = b.arm[b.arm.length - 1].t;
  const inChisel = t >= b.chisel[0] - 0.12 && t <= b.chisel[1] + 0.12;
  const inArm = t >= a0 - blend && t <= a1 + blend;
  if (!inChisel && !inArm) return q0;
  const P = placed(c, b);
  let q = q0;
  const pt = blowPointAt(c, b, t, q);
  const butt = buttOf(pt, P.U);
  if (inChisel) {
    const fist = sub(add(pt, mul(P.U, CHISEL)), q.hip);
    const c2 = mul(P.U, -1);
    const kk = t < b.chisel[0] ? smooth((t - b.chisel[0] + 0.12) / 0.12) : t > b.chisel[1] ? smooth((b.chisel[1] + 0.12 - t) / 0.12) : 1;
    q = { ...q, handL: lerp3(q.handL, fist, kk), chisel: slerp(q.chisel, c2, kk) };
  }
  if (inArm) {
    const ang = t >= b.hit && t <= b.held ? anglesAt(q, P, butt) : armKeyAt(b, P, Math.max(a0, Math.min(a1, t)));
    const r = armInLineOf(q, P, butt, ang.au, ang.af, ang.w);
    if (t >= a0 && t <= a1) return withArm({ ...q, mallet: r.m, face: faceOf(r.f, r.m), grip: CARVE_GRIP }, -1, r.a);
    // (going into the line or out of it: his arm's ways turned from his pose's own to the line's)
    const own = heldFast({ ...q, armL: q.armL ?? { elbow: [0, 0, 0], wrist: [0, 0, 0] } });
    const S = shoulderOf(q, -1);
    const from = { u: inChest(q, norm(sub(add(own.armR!.elbow, q.hip), S))), f: norm(sub(own.armR!.wrist, own.armR!.elbow)), m: own.mallet };
    const to = { u: inChest(q, norm(sub(r.a.elbow, S))), f: r.f, m: r.m };
    const kk = t < a0 ? smooth((t - a0 + blend) / blend) : smooth((a1 + blend - t) / blend);
    const u = slerp(from.u, to.u, kk);
    const f = slerp(from.f, to.f, kk);
    const uw = chestWay(q, u);
    // (his wrist no further bent than it bends, between the two)
    const m = toolHeld(f, uw, slerp(from.m, to.m, kk)).m;
    const arm = armSwung(q, -1, uw, f, m);
    return withArm({ ...q, mallet: m, face: faceOf(f, m), grip: CARVE_GRIP }, -1, arm);
  }
  return q;
}
