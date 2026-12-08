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
import { BUTT, CHISEL, FM_STAND, HAFT, HEAD_HALF, TILE3, chiselButt, chiselPoint, inReach, malletHead } from './foreman_sculpt';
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
const NUMS = ['breath', 'lean', 'twist', 'roll', 'headUp', 'headTurn', 'grip', 'toeL', 'toeR', 'heat', 'eyes', 'smear', 'split', 'turn', 'crumble'] as const;

/** The pose between two whole poses. */
export function between(a: FmPose, b: FmPose, k: number): FmPose {
  const q: FmPose = { ...a };
  const Q = q as unknown as Record<string, unknown>;
  const A = a as unknown as Record<string, unknown>;
  const B = b as unknown as Record<string, unknown>;
  for (const n of NUMS) if (A[n] !== undefined || B[n] !== undefined) Q[n] = lerp((A[n] as number) ?? 0, (B[n] as number) ?? 0, k);
  for (const n of POS) Q[n] = lerp3(A[n] as V3, B[n] as V3, k);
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
  const q: FmPose = {
    ...FM_STAND,
    breath: br * (second ? 1.4 : 1),
    lean: 3 + br * 1.2 + s * 4,
    roll: Math.sin(w) * 1.4,
    twist: Math.sin(w + 0.6) * 1.8 + s * 6,
    headUp: -s * 8 + (second ? -br * 2 : 0),
    headTurn: s * 4,
    handR: add(FM_STAND.handR, [0, 0, lift]),
    handL: lerp3(FM_STAND.handL, [27, 12, 75], s),
    chisel: slerp(FM_STAND.chisel, [1, -0.06, 0.04], s),
    // (the stones swing with his shoulders' grind, and jump as the mallet comes down)
    swing: [Math.cos(w) * 1.5, Math.sin(w) * 3, t >= 0.75 && t < 0.95 ? 3 : 0],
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
  const bob = -1.6 * (0.5 + 0.5 * Math.cos(2 * w));
  const q: FmPose = {
    ...FM_STAND,
    breath: 0.5 + 0.5 * Math.sin(2 * w),
    hip: [0, Math.sin(w) * 1.4, bob],
    lean: 7,
    twist: 7 * Math.cos(w),
    roll: 2.2 * Math.sin(w),
    headTurn: -4 * Math.cos(w),
    footL: L.at,
    footR: R.at,
    toeL: L.toe,
    toeR: R.toe,
    // (the mallet carried low by the haft, swinging with his arm; the chisel-fist before him)
    handR: [6 + 5 * Math.cos(w), -24, 52 + Math.abs(Math.sin(w)) * 1.5],
    mallet: norm([0.5 + 0.12 * Math.sin(w), -0.1, -0.86]),
    face: [1, 0, 0],
    grip: 8,
    handL: [25 - 4 * Math.cos(w), 15, 62],
    chisel: norm([0.92, 0.05, -0.36]),
    swing: [-4 - Math.cos(2 * w) * 1.5, Math.sin(w) * 3, Math.cos(2 * w) * 2],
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

/** Coiled for the point (the warning pose): left foot forward, the chisel-fist thrust out level at the hero, the mallet cocked high
 * behind his head, his whole body turned away from the blow to come. `o` where he stood (his own lengths forward). */
const pointCoil = (o: number, small = false): Partial<FmPose> => ({
  hip: [o + 2, 0, -5],
  lean: 10,
  twist: small ? -20 : -30,
  roll: -3,
  headTurn: small ? 16 : 24,
  headUp: -2,
  footL: [o + 21, 12, 5],
  footR: [o - 15, -14, 5],
  toeL: 0,
  toeR: 0.15,
  handL: [44, 7, 80],
  chisel: norm([1, -0.03, 0]),
  handR: small ? [-6, -24, 112] : [-12, -15, 126],
  mallet: small ? norm([-0.55, 0.35, 0.75]) : norm([-0.64, 0.36, 0.68]),
  face: norm([0.5, 0, -0.85]),
  grip: 0,
  breath: 1,
  swing: [0, 0, 0],
});
/** The mallet halfway round, whipping over his shoulder. */
const pointMid = (o: number): Partial<FmPose> => ({
  hip: [o + 22, 0, -8],
  lean: 15,
  twist: -10,
  roll: -1,
  headTurn: 8,
  footL: [o + 40, 12, 9],
  footR: [o - 4, -14, 5],
  toeR: 0.4,
  handL: [46, 7, 74],
  chisel: [1, 0, -0.03],
  handR: [6, -38, 104],
  mallet: norm([0.05, 0.75, 0.66]),
  face: norm([0.85, 0, -0.5]),
  swing: [-8, 0, 2],
});
/** THE BLOW: driven on 1.2 tiles along the wedge, the mallet smashing the butt of his own fist, deep in his lunge. */
const pointHit = (o: number): Partial<FmPose> =>
  onButt(
    {
      hip: [o + DRIVE + 6, 0, -11],
      lean: 21,
      twist: 6,
      roll: 1,
      headTurn: 0,
      headUp: -4,
      footL: [o + DRIVE + 15, 12, 5],
      footR: [o + 20, -14, 5],
      toeL: 0,
      toeR: 0.55,
      handL: [45, 7, 69],
      chisel: norm([1, 0, -0.06]),
      swing: [-14, 0, 4],
    },
    [1, 0, 0],
    [0.12, 1, 0.12],
  );

const POINT_KEYS = (o: number): Key[] => [
  { t: 0, p: { ...S, breath: 0.4 } },
  { t: 0.05, p: { lean: 4 } },
  // (the left foot forward, the chisel-fist coming up, the mallet swung back and up)
  { t: 0.2, p: { hip: [o + 1, 0, -3], footL: [o + 12, 13, 10], lean: 7, twist: -14, handL: [32, 12, 70], chisel: norm([1, 0, -0.1]), handR: [-4, -24, 92], mallet: norm([-0.5, 0.1, 0.86]), headTurn: 10 } },
  { t: 0.4, p: pointCoil(o), e: 'out' },
  { t: 0.61, p: { ...pointCoil(o), twist: -32, handR: [-13, -14, 128], breath: 1 } },
  { t: 0.633, p: pointMid(o), e: 'lin' },
  { t: 0.667, p: pointHit(o), e: 'lin' },
];
const POINT_DOWN = (o: number, at: number, k = 1): Key[] => {
  const hit = pointHit(o);
  const h = hit.hip as V3;
  const end = o + DRIVE;
  return [
    // (the blow's weight carried through: deeper into the lunge)
    { t: at + 0.13 * k, p: { ...hit, hip: add(h, [2, 0, -2]), lean: 24, swing: [-4, 0, 1] }, e: 'out' },
    // (the chisel wrenched back out of the floor's stone, a puff of grit)
    { t: at + 0.27 * k, p: { hip: add(h, [-3, 0, 0]), lean: 15, twist: 2, handL: [26, 11, 66], chisel: norm([0.95, 0, 0.18]), handR: [14, -31, 64], mallet: norm([0.35, 0.15, -0.92]), face: [1, 0, 0], grip: 4, swing: [4, 0, 0] } },
    // (straightening: the back foot brought up, the front drawn in)
    { t: at + 0.45 * k, p: { hip: [end + 2, 0, -3], lean: 8, twist: 0, footR: [end - 4, -13, 11], toeR: 0.2, footL: [end + 8, 13, 5], handL: [18, 17, 54], chisel: S.chisel, handR: [10, -24, 60], mallet: norm([0.12, -0.05, -1]) } },
    // (the mallet swung down to rest, its head on the floor)
    { t: at + 0.6 * k, p: { ...S, hip: [end, 0, 0], footL: [end + 2, 13, 5], footR: [end - 1, -13, 5], toeR: 0, breath: 0.8 } },
    { t: at + 0.683 * k, p: { breath: 0.5 } },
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
    { t: 0.72, p: { ...pointHit(0), hip: add(pointHit(0).hip as V3, [1, 0, -1]), lean: 23, swing: [-3, 0, 0] }, e: 'out' },
    // (the back foot brought up under him, the mallet back to his ear)
    { t: 0.92, p: { ...pointCoil(DRIVE, true), footR: [DRIVE - 6, -14, 12], toeR: 0.2, hip: [DRIVE + 6, 0, -6], twist: -10 } },
    { t: 1.1, p: { ...pointCoil(DRIVE, true) }, e: 'out' },
    { t: 1.28, p: { ...pointCoil(DRIVE, true), twist: -22, handR: [-7, -23, 114] } },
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

export const PRISE: FmClip = {
  long: 1.9,
  frames: 57,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.4 } },
    { t: 0.05, p: { lean: 5 } },
    // (down into a crouch, the chisel set under the slab's near edge, the mallet up for one tap)
    {
      t: 0.12,
      p: {
        ...underSlab({ hip: [3, 0, -16], lean: 30, footL: [16, 13, 5], footR: [-11, -14, 5], toeR: 0.2, headUp: -14 }, 0, norm([0.55, 0, -0.84])),
        handR: [8, -26, 92],
        mallet: norm([0.1, 0.55, 0.83]),
        face: norm([0.55, 0, -0.84]),
        grip: 14,
        swing: [3, 0, -2],
      },
    },
    { t: 0.15, p: onButt({ ...underSlab({ hip: [3, 0, -17], lean: 31, footL: [16, 13, 5], footR: [-11, -14, 5], toeR: 0.2, headUp: -14 }, 0, norm([0.55, 0, -0.84])) }, norm([0.55, 0, -0.84]), [0.3, 1, 0.2], 14), e: 'lin' },
    // (the haft laid across his chisel-arm: both arms on the lever)
    { t: 0.25, p: { ...underSlab({ hip: [2, 0, -15], lean: 26, headUp: -6 }, 0, norm([0.6, 0, -0.8])), handR: [24, -2, 48], mallet: norm([0.08, 1, 0.12]), face: [0, 0, 1], grip: 18 } },
    // THE HEAVE: back arched, heaving with his whole body; the slab's near end coming up off the floor
    { t: 0.5, p: { ...underSlab({ hip: [-6, 0, -12], lean: 4, footL: [18, 13, 5], footR: [-14, -15, 5], headUp: 8, roll: -2 }, 18, norm([0.7, 0, -0.35])), handR: [26, -4, 60], mallet: norm([0.1, 1, 0.25]), grip: 18, breath: 1 } },
    { t: 0.73, p: { ...underSlab({ hip: [-11, 0, -10], lean: -12, headUp: 16, roll: 2 }, 35, norm([0.75, 0, 0.1])), handR: [30, -2, 84], mallet: norm([0.15, 1, 0.3]) } },
    // (the flip: his arms thrown up and on after it)
    { t: 0.775, p: { hip: [-2, 0, -8], lean: 2, headUp: 6, handL: [40, 12, 104], chisel: norm([0.7, 0, 0.7]), handR: [34, -6, 100], mallet: norm([0.2, 1, 0.5]), swing: [6, 0, 4] }, e: 'lin' },
    { t: 0.8, p: { hip: [6, 0, -8], lean: 14, headUp: -4, handL: [40, 12, 88], chisel: norm([0.95, 0, 0.1]), handR: [34, -8, 86], mallet: norm([0.3, 1, 0.1]), swing: [-6, 0, 2] }, e: 'lin' },
    // (the heave's weight carries him a stumbling step on; he catches himself on the mallet)
    { t: 0.95, p: { hip: [14, 0, -10], lean: 22, footR: [10, -14, 12], toeR: 0.1, handL: [30, 14, 66], chisel: S.chisel, handR: [32, -18, 70], mallet: norm([0.3, -0.1, -0.95]), face: [1, 0, 0], grip: 0, headUp: -8 } },
    { t: 1.08, p: { ...headAt({ hip: [STUMBLE + 4, 0, -9], lean: 24, footR: [STUMBLE + 22, -14, 5], toeR: 0, footL: [16, 13, 5], handL: [24, 16, 56], headUp: -12 }, [STUMBLE + 44, -14, 8.6], [1, 0, 0], [0.1, 0, -1], 0), swing: [5, 0, 0] }, e: 'out' },
    // (he shakes the grit off his shoulders)
    { t: 1.3, p: { hip: [STUMBLE + 2, 0, -5], lean: 14, roll: 5, headTurn: -6, headUp: -4 } },
    { t: 1.42, p: { roll: -5, headTurn: 8, twist: 3, swing: [0, 4, 2] } },
    { t: 1.54, p: { roll: 3, headTurn: -3, twist: -2, swing: [0, -4, 1] } },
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
    { t: 0.64, p: { ...chiselDown({ ...KNEEL, lean: 8, headUp: -6 }), handR: [8, -24, 100], mallet: norm([0.1, -0.2, 0.97]), face: [1, 0, 0], grip: 0, swing: [0, 0, -3] } },
    { t: 0.8, p: { ...chiselDown({ ...KNEEL, lean: -9, headUp: 14 }), handR: [-4, -12, 133], mallet: norm([-0.55, 0.22, 0.8]), face: norm([0.6, 0, 0.8]), breath: 1, swing: [0, 0, 0] }, e: 'out' },
    { t: 1.04, p: { lean: -11, handR: [-5, -12, 135], headUp: 16 } },
    // (the strike: down on the chisel's end)
    { t: 1.075, p: { lean: 4, headUp: 2, handR: [18, -14, 120], mallet: norm([0.75, 0.1, 0.65]), face: norm([0.7, 0, -0.7]) }, e: 'lin' },
    { t: 1.1, p: { ...onButt({ ...chiselDown({ ...KNEEL, lean: 18, headUp: -10 }) }, norm([0.12, 0, -1]), [0.8, 0.55, 0.1], 12), swing: [0, 0, -4] }, e: 'lin' },
    // (the follow-through held, mallet on chisel, the ring dying away)
    { t: 1.4, p: { lean: 19, headUp: -8, swing: [0, 0, 0] }, e: 'out' },
    // (he rises, sweeping the mallet up and down to rest)
    { t: 1.68, p: { hip: [0, 0, -13], footR: [-10, -13, 9], toeR: 0.4, kneeR: undefined, lean: 8, headUp: 0, handL: [22, 17, 56], chisel: S.chisel, handR: [16, -24, 84], mallet: norm([0.35, -0.1, 0.93]), face: [1, 0, 0], grip: 6 } },
    { t: 1.95, p: { hip: [0, 0, -2], footR: [-1, -13, 5], toeR: 0, handR: [10, -24, 66], mallet: norm([0.3, -0.06, -0.95]), grip: 0, lean: 4 } },
    { t: 2.2, p: { ...S, breath: 0.5 } },
  ],
  holds: [[0.8, 1.04]],
  strikes: [[1.04, 1.1]],
};

// --- ROUGHING OUT (91 frames, 3.0 s) ---

/** Wound up for a sweep: twisted far round to one side (`side` 1 his right, -1 his left), the mallet's head low behind him. */
const sweepCoil = (o: number, side: number, feet: { L: V3; R: V3 }): Partial<FmPose> => ({
  hip: [o, 0, -9],
  lean: 18,
  twist: -72 * side,
  roll: -6 * side,
  headTurn: 42 * side,
  headUp: -3,
  footL: feet.L,
  footR: feet.R,
  toeL: side < 0 ? 0.3 : 0,
  toeR: side > 0 ? 0 : 0.3,
  handR: [-16, -30 * side - (side < 0 ? 4 : 0), 52],
  mallet: norm([-0.62, -0.45 * side, -0.64]),
  face: norm([0.3, 1 * side, 0]),
  grip: 0,
  handL: [18, 13, 70],
  chisel: norm([1, 0.1, -0.2]),
  breath: 1,
});
/** The mallet out before him at the middle of a sweep, its head skimming the floor. */
const sweepMid = (o: number, side: number): Partial<FmPose> => ({ hip: [o + 2, 0, -12], lean: 23, twist: -5 * side, roll: 0, headTurn: 0, handR: [42, -8 * side, 40], mallet: norm([0.86, 0.12 * side, -0.5]), face: norm([0, 1 * side, 0]) });
/** Swept through, to the other side. */
const sweepEnd = (o: number, side: number): Partial<FmPose> => ({ hip: [o + 3, 0, -11], lean: 20, twist: 60 * side, roll: 6 * side, headTurn: -30 * side, handR: [18, 30 * side, 44], mallet: norm([0.22, 0.86 * side, -0.46]), face: norm([-0.5, 1 * side, 0]), swing: [0, 8 * side, 2] });

const R0 = { L: [10, 15, 5] as V3, R: [-8, -16, 5] as V3 };
const R1 = { L: [10, 15, 5] as V3, R: [STEP_ON + 10, -14, 5] as V3 };
const R2 = { L: [2 * STEP_ON + 6, 14, 5] as V3, R: [2 * STEP_ON - 6, -14, 5] as V3 };
const O2 = 2 * STEP_ON;

/** The big one's wind-up: the mallet at the end of his arms, all of him going round with it. */
const spinOut = (turn: number): Partial<FmPose> => ({ turn, twist: -15, lean: 14, roll: -4, headTurn: 6, hip: [O2, 0, -9], handR: [30, -24, 62], mallet: norm([0.72, -0.55, -0.2]), face: norm([0.6, 0.8, 0]), handL: [22, 12, 70], footL: [O2 + 6, 12, 5], footR: [O2 - 6, -12, 5], swing: [0, -8, 4] });

export const ROUGH: FmClip = {
  long: 3.0,
  frames: 91,
  fps: FM_FPS,
  keys: [
    { t: 0, p: { ...S, breath: 0.4 } },
    { t: 0.05, p: { lean: 5 } },
    // (twisted far round to his right, the mallet's head low behind him: HELD)
    { t: 0.4, p: sweepCoil(0, 1, R0), e: 'out' },
    { t: 0.56, p: { ...sweepCoil(0, 1, R0), twist: -75, handR: [-17, -32, 50] } },
    // FIRST SWEEP, right to left, the head skimming the floor
    { t: 0.59, p: sweepMid(0, 1), e: 'lin' },
    { t: 0.62, p: sweepEnd(0, 1), e: 'lin' },
    // (carried by the swing, a step on)
    { t: 0.72, p: { hip: [STEP_ON, 0, -9], footR: [STEP_ON + 10, -14, 5], toeR: 0, twist: 55, lean: 16, swing: [-6, 4, 0] } },
    // (the swing's weight carried up over his left shoulder and back down behind him: HELD)
    { t: 0.92, p: { hip: [STEP_ON + 2, 0, -4], lean: 6, twist: 40, roll: 3, headTurn: -20, handR: [8, 18, 112], mallet: norm([-0.3, 0.25, 0.92]), face: norm([0.3, -1, 0]), footL: R1.L, footR: R1.R } },
    { t: 1.1, p: sweepCoil(STEP_ON, -1, R1), e: 'out' },
    { t: 1.26, p: { ...sweepCoil(STEP_ON, -1, R1), twist: 75 } },
    // SECOND SWEEP, left to right
    { t: 1.29, p: sweepMid(STEP_ON, -1), e: 'lin' },
    { t: 1.32, p: sweepEnd(STEP_ON, -1), e: 'lin' },
    // (a step on again)
    { t: 1.42, p: { hip: [O2, 0, -9], footL: R2.L, footR: R2.R, toeL: 0, toeR: 0, twist: -50, swing: [-6, -4, 0] } },
    // THE BIG ONE: the mallet swung right round behind him, all of him turning with it, back to face you
    { t: 1.56, p: spinOut(-110) },
    { t: 1.7, p: spinOut(-250), e: 'lin' },
    { t: 1.8, p: { ...spinOut(-345), twist: -50, handR: [0, -34, 52], mallet: norm([-0.3, -0.75, -0.6]) }, e: 'lin' },
    { t: 1.88, p: { ...sweepCoil(O2, 1, R2), turn: -360, twist: -78, handR: [-19, -34, 48] }, e: 'out' },
    { t: 2.04, p: { ...sweepCoil(O2, 1, R2), turn: -360, twist: -80, handR: [-20, -34, 47] } },
    // THIRD SWEEP, right to left, the biggest; the head buried in the floor at the end of its arc
    { t: 2.07, p: { ...sweepMid(O2, 1), turn: -360 }, e: 'lin' },
    { t: 2.1, p: { ...headAt({ hip: [O2 + 6, 0, -17], lean: 30, twist: 52, roll: 6, headTurn: -24, headUp: -8, turn: -360 }, [O2 + 58, 50, 4], norm([-0.4, 1, 0]), norm([0.55, 0.45, -0.7]), 0), swing: [4, 10, 3] }, e: 'lin' },
    { t: 2.38, p: { hip: [O2 + 5, 0, -16], lean: 31, swing: [0, 0, 0] }, e: 'out' },
    // (he heaves the head out of the floor, and straightens)
    { t: 2.55, p: { ...headAt({ hip: [O2 + 2, 0, -9], lean: 14, twist: 22, roll: 0, headTurn: -8, headUp: 0, turn: -360 }, [O2 + 50, 36, 24], norm([0, 0, 1]), norm([0.6, 0.55, -0.45]), 0) } },
    { t: 2.75, p: { hip: [O2, 0, -3], twist: 4, lean: 6, handR: [12, -22, 60], mallet: norm([0.2, -0.05, -0.98]), face: [1, 0, 0], handL: S.handL, chisel: S.chisel, footL: [O2 + 2, 13, 5], footR: [O2 - 1, -13, 9] } },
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
    { t: 0.84, p: { ...chiselDown({ ...KNEEL, lean: -6, headUp: 10 }), handR: [-2, -14, 128], mallet: norm([-0.5, 0.2, 0.84]), face: norm([0.6, 0, 0.8]) } },
    { t: 0.92, p: { handR: [-3, -13, 130], lean: -8 } },
    { t: 0.935, p: { lean: 4, handR: [18, -14, 120], mallet: norm([0.75, 0.1, 0.65]), face: norm([0.7, 0, -0.7]) }, e: 'lin' },
    { t: 0.95, p: onButt({ ...chiselDown({ ...KNEEL, lean: 17, headUp: -10 }) }, norm([0.12, 0, -1]), [0.8, 0.55, 0.1], 12), e: 'lin' },
    { t: 1.08, p: { lean: 18 }, e: 'out' },
    // (he rises into his second phase: the skull burning brighter, his eyes gone gold, his chalk smeared)
    { t: 1.36, p: { hip: [0, 0, -10], footR: [-8, -13, 9], toeR: 0.3, kneeR: undefined, lean: 6, headUp: 6, handL: [20, 17, 56], chisel: S.chisel, handR: [12, -24, 66], mallet: norm([0.2, -0.05, -0.98]), face: [1, 0, 0], grip: 0, heat: 0.8, smear: 1 } },
    { t: 1.6, p: { ...S, ...PHASE2(0), heat: 1, breath: 1 } },
  ],
  holds: [[0.4, 0.66], [0.84, 0.92]],
  strikes: [[0.92, 0.95]],
};

// --- AT WORK, AND WAKING ---

/** Kneeling at the bed, chisel to the giant's toe. */
const WORK_BASE: Partial<FmPose> = { ...KNEEL, lean: 10, headUp: -4, ...{ handL: [31, 7, 80], chisel: norm([1, 0, 0.12]) } };
const workCocked: Partial<FmPose> = { ...WORK_BASE, handR: [-8, -24, 116], mallet: norm([-0.45, 0.3, 0.84]), face: norm([0.7, 0, -0.7]), grip: 10, twist: -6 };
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
    { t: 0.85, p: { handR: [-9, -23, 118] } },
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
    { t: 0.18, p: { headUp: 4, headTurn: 10 } },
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

/** HIM IN A CLIP, `t` seconds in, drawn over the floor point under him (`second`: his second phase's look laid on). His trembling in
 * its held poses, what hangs off him left behind as he goes. */
export function fmInPlay(move: FmMove, t: number, second = false): FmPose {
  const c: FmClip = FM_CLIPS[move];
  const at = c.loop ? ((t % c.long) + c.long) % c.long : Math.max(0, Math.min(c.long, t));
  const carry = c.carry ? c.carry(at) : 0;
  let q = shifted(keyed(c, at), carry);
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
