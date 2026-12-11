// THE QUARRY GOLEM REDRAWN: ITS MOVES, a moment at a time, for its sculpt (art/qgolem2_sculpt.ts). Each clip a run of KEY POSES, each the
// whole of it at a moment (what a key does not say, the key before it says), eased from one to the next as the rulebook's Movement asks:
// a big wind-up ending in a HELD pose, trembling with the strain (Monsters 4, “The warning is a pose”), the strike itself in two frames,
// smeared (Movement 9, “Big wind-up, lightning strike”), the blow's weight carried through, a big wind-down; its feet where they were set
// on the floor (Movement 8). On the game's own moments (godot/scripts/act1/qgolem.gd ACTS, HAMMER).
//
// HOW EACH WAS MADE (How art is made 11):
//   THE HAMMER (the game's `attack` list for it: 61 frames at 30 a second, 2.0 s; its fists up over its head by 0.45 s and held, down
//   in two frames, landing at 29/30 s, 1.3 tiles before it). THE REAL ACTION: a navvy driving a stake with a sledge swung up over his
//   head in both hands and brought down with all his weight (here its two fists, clasped, for the sledge), stepping into the blow.
//   THE TARGET: the floor at the game's mark before it, its knuckles driven into the stone. THE KEY POSES, named: ready; GATHER (sunk,
//   its fists swung back); RAISE (its left foot stepped in, both fists clasped over its head, its body arched back); HELD (trembling,
//   its rune flaring); STRIKE (two frames); IMPACT (its fists in the floor, its whole weight over them, held); HEAVE (its fists
//   wrenched up out of the floor); STEP BACK; RECOVER. THE HARD LIMITS: every arm the length it is (art/qgolem2_sculpt.ts inReach), its
//   feet never sliding: measured in tests/qgolem2.test.ts.

import type { V3 } from './skeleton';
import { add, mul, norm, sub } from './skeleton';
import { QG_STAND, TILE3, trunkOf } from './qgolem2_sculpt';
import type { QgPose } from './qgolem2_sculpt';

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};
function slerp(a: V3, b: V3, k: number): V3 {
  const ua = norm(a);
  const ub = norm(b);
  const c = Math.max(-1, Math.min(1, dot3(ua, ub)));
  const om = Math.acos(c);
  if (om < 1e-3) return norm(lerp3(ua, ub, k));
  const s0 = Math.sin((1 - k) * om) / Math.sin(om);
  const s1 = Math.sin(k * om) / Math.sin(om);
  return add(mul(ua, s0), mul(ub, s1));
}

export type Ease = 'io' | 'lin' | 'out' | 'in';
export interface Key {
  t: number;
  p: Partial<QgPose>;
  e?: Ease;
}
const eased = (e: Ease, k: number): number => {
  const v = clamp01(k);
  if (e === 'lin') return v;
  if (e === 'out') return 1 - (1 - v) * (1 - v) * (1 - v);
  if (e === 'in') return v * v * v;
  return smooth(v);
};

const NUMS = ['breath', 'lean', 'twist', 'roll', 'headUp', 'headTurn', 'toeL', 'toeR', 'glow', 'eyes', 'palmDown', 'burst'] as const;
const POS = ['hip', 'footL', 'footR'] as const;

/** The pose between two whole poses: its fists round in arcs about its shoulders (as an arm swings). */
export function between(a: QgPose, b: QgPose, k: number): QgPose {
  const q: QgPose = { ...a };
  const Q = q as unknown as Record<string, unknown>;
  const A = a as unknown as Record<string, unknown>;
  const B = b as unknown as Record<string, unknown>;
  for (const n of NUMS) if (A[n] !== undefined || B[n] !== undefined) Q[n] = lerp((A[n] as number) ?? 0, (B[n] as number) ?? 0, k);
  for (const n of POS) Q[n] = lerp3(A[n] as V3, B[n] as V3, k);
  const ta = trunkOf(a);
  const tb = trunkOf(b);
  for (const [n, s] of [['handL', 1], ['handR', -1]] as const) {
    const sa = ta([-2, s * 25, 64]);
    const sb = tb([-2, s * 25, 64]);
    const va = sub(a[n], sa);
    const vb = sub(b[n], sb);
    const la = Math.hypot(va[0], va[1], va[2]);
    const lb = Math.hypot(vb[0], vb[1], vb[2]);
    q[n] = add(lerp3(sa, sb, k), mul(slerp(va, vb, k), lerp(la, lb, k)));
  }
  for (const n of ['kneeL', 'kneeR', 'elbowL', 'elbowR'] as const) {
    if (a[n] || b[n]) q[n] = slerp(a[n] ?? b[n] as V3, b[n] ?? a[n] as V3, k);
  }
  if (a.boulder || b.boulder) {
    const x = a.boulder ?? b.boulder!;
    const y = b.boulder ?? a.boulder!;
    q.boulder = { c: lerp3(x.c, y.c, k), spin: lerp(x.spin, y.spin, k), up: lerp(x.up, y.up, k) };
  }
  q.rimless = k >= 1 ? b.rimless : a.rimless;
  return q;
}

/** Each key made a whole pose (what it does not say, the key before says). */
export function keysOf(keys: readonly Key[], from: QgPose = QG_STAND): { t: number; q: QgPose; e: Ease }[] {
  let q = from;
  return keys.map((k) => {
    q = { ...q, ...k.p };
    return { t: k.t, q, e: k.e ?? 'io' };
  });
}
export function keyed(keys: readonly { t: number; q: QgPose; e: Ease }[], t: number): QgPose {
  if (t <= keys[0].t) return keys[0].q;
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) {
      const a = keys[i - 1];
      const b = keys[i];
      return between(a.q, b.q, eased(b.e, (t - a.t) / (b.t - a.t || 1)));
    }
  }
  return keys[keys.length - 1].q;
}
/** A pose shaken a little (a held strain): its fists and its body trembling, each its own way. */
function trembled(q: QgPose, t: number, k: number): QgPose {
  if (k <= 0) return q;
  const w = (s: number): number => Math.sin(t * 61 + s * 1.7) * 0.6 + Math.sin(t * 97 + s * 2.3) * 0.4;
  return {
    ...q,
    lean: q.lean + w(1) * 0.9 * k,
    twist: q.twist + w(2) * 0.6 * k,
    handL: add(q.handL, mul([w(3), w(4), w(5)], 0.7 * k)),
    handR: add(q.handR, mul([w(6), w(7), w(8)], 0.7 * k)),
  };
}

export interface QgClip {
  long: number;
  frames: number;
  fps: number;
  loop?: boolean;
  /** Its key poses; or, for a cycle, a pose worked out at each moment. */
  keys?: readonly { t: number; q: QgPose; e: Ease }[];
  fn?: (t: number) => QgPose;
  /** Where it trembles, held: [from, to]. */
  holds?: readonly (readonly [number, number])[];
  /** Its strikes' frames, for their smear: [from, to]. */
  strikes?: readonly (readonly [number, number])[];
  /** The moment its blow lands (the floor cracked, dust thrown), and where (its own lengths). */
  slam?: number;
  /** How far the game carries it over the floor at a moment (its own lengths), for its feet to stay where they were set. */
  carry?: (t: number) => number;
  /** Its boulder let go of at this moment (the game draws it rolling after). */
  boulderUntil?: number;
  /** Its stones let go at this moment (its death). */
  burstAt?: number;
}
export function poseAt(c: QgClip, t: number): QgPose {
  let q = c.fn ? c.fn(t) : keyed(c.keys ?? [], t);
  for (const [a, b] of c.holds ?? []) {
    if (t <= a || t >= b) continue;
    const k = Math.min(1, (t - a) / 0.08, (b - t) / 0.05);
    q = trembled(q, t, k);
  }
  if (c.boulderUntil !== undefined && t > c.boulderUntil + 1e-6) q = { ...q, boulder: undefined };
  if (c.boulderUntil !== undefined && t < 0.3) q = { ...q, boulder: undefined };
  return q;
}

// ITS STAND: grinding as a slow breath, its shoulders lifting and settling, its head turning a little, its rune pulsing
const IDLE_T = 2.0;
export const QG_IDLE: QgClip = {
  long: IDLE_T,
  frames: 16,
  fps: 8,
  loop: true,
  fn: (t: number): QgPose => {
    const a = (t / IDLE_T) * Math.PI * 2;
    const br = 0.5 - 0.5 * Math.cos(a);
    return {
      ...QG_STAND,
      breath: br * 1.6,
      lean: QG_STAND.lean - br * 2,
      hip: [0, 0, -br * 0.6],
      headTurn: Math.sin(a) * 7,
      headUp: QG_STAND.headUp + br * 3,
      handL: add(QG_STAND.handL, [Math.sin(a) * 1.2, br * 0.8, br * 1.4]),
      handR: add(QG_STAND.handR, [-Math.sin(a) * 1.2, -br * 0.8, br * 1.4]),
      glow: 0.38 + br * 0.2,
    };
  },
};

// THE HAMMER
/** Its moments (the game's: act1/qgolem.gd HAMMER). */
export const HAMMER = { hit: 29 / 30, long: 61 / 30, raised: 0.45, at: 1.3 * TILE3 } as const;
const IMPACT: Partial<QgPose> = {
  lean: 45,
  hip: [13, 0, -13],
  twist: 0,
  headUp: 26,
  handL: [52, 7, 7.5],
  handR: [52, -7, 7.5],
  palmDown: 0.25,
  footL: [15, 14, 4],
  toeL: 0,
  toeR: 0.4,
  glow: 1,
  breath: 0.4,
};
export const QG_HAMMER: QgClip = {
  long: HAMMER.long,
  frames: 61,
  fps: 30,
  keys: keysOf([
    { t: 0, p: {} },
    // GATHER: sunk, its fists swung back, its rune kindling
    { t: 0.13, p: { lean: 8, hip: [-2, 0, -2.5], handL: [-3, 28, 21], handR: [-3, -28, 21], headUp: 12, glow: 0.6, breath: 0.6 } },
    // (its left foot lifted and stepped in as its fists come up)
    { t: 0.27, p: { lean: 0, hip: [2, 0, 0.5], handL: [14, 18, 62], handR: [14, -18, 62], footL: [8, 14.5, 10], toeL: 0.3, headUp: 16, glow: 0.7 } },
    // RAISE: both fists clasped over its head, its body arched back
    { t: 0.45, p: { lean: -10, hip: [3, 0, 1], handL: [-2, 6.5, 108], handR: [-2, -6.5, 108], footL: [15, 14, 4], toeL: 0, toeR: 0.15, headUp: 24, glow: 0.85, breath: 1 }, e: 'out' },
    // HELD: arched further, trembling, its rune flaring
    { t: 0.87, p: { lean: -14, hip: [2, 0, 1.5], handL: [-7, 6.5, 107], handR: [-7, -6.5, 107], headUp: 28, glow: 1 } },
    { t: 0.9, p: { lean: -14.5 } },
    // STRIKE (its middle frame between) and IMPACT
    { t: HAMMER.hit, p: IMPACT, e: 'in' },
    // (held in the floor, its weight settling over its fists)
    { t: 1.15, p: { hip: [13, 0, -14], lean: 46, breath: 0.2 } },
    // HEAVE: its fists wrenched up out of the floor
    { t: 1.45, p: { lean: 30, hip: [8, 0, -6], handL: [40, 10, 30], handR: [40, -10, 30], palmDown: 0, headUp: 18, glow: 0.65, breath: 0.8 }, e: 'out' },
    // STEP BACK: its left foot lifted back to where it stood
    { t: 1.62, p: { lean: 22, hip: [4, 0, -2], handL: [20, 22, 26], handR: [20, -22, 26], footL: [8, 14, 9], toeL: 0.2, toeR: 0 } },
    { t: 1.78, p: { lean: 17, hip: [1, 0, -1], handL: [9, 28, 18], handR: [9, -28, 18], footL: [1, 13.5, 4], toeL: 0, glow: 0.5 } },
    // RECOVER
    { t: HAMMER.long, p: { ...QG_STAND } },
  ]),
  holds: [[0.47, 0.9]],
  strikes: [[0.9, HAMMER.hit]],
  slam: HAMMER.hit,
};

// ITS PLOD (the game's: a tile a second, its walk 1.5 s round, setting off and stopping 0.6 s each at the same pace: act1/qgolem.gd
// GAIT). THE REAL ACTION: a gorilla's heavy upright walk, each foot set down flat and its weight dropped onto it, its body rolled over
// the foot it stands on, its shoulders turned against its hips, its long arms swinging against its legs. Each foot planted three
// fifths of the round (carried back under it at the pace it goes: Movement 8, never sliding), swung forward the rest, lifted high.
/** Its pace, its own lengths a second; its walk's round. */
export const PACE = TILE3;
const CYCLE = 1.5;
const STANCE = 0.6;
/** How far a foot is carried back under it as it stands on it. */
const STRIDE = PACE * CYCLE * STANCE;
/** A foot at a moment of its round (`p` 0 to 1; 0 as it is set down before it): how far forward, how high, how far up on its toes. */
function footAt(p: number): { f: number; z: number; toe: number } {
  const q = ((p % 1) + 1) % 1;
  if (q < STANCE) {
    const k = q / STANCE;
    return { f: STRIDE / 2 - STRIDE * k, z: 4, toe: k > 0.78 ? ((k - 0.78) / 0.22) * 0.45 : 0 };
  }
  const k = (q - STANCE) / (1 - STANCE);
  return { f: -STRIDE / 2 + STRIDE * smooth(k), z: 4 + 11 * Math.sin(Math.PI * k), toe: 0.45 * (1 - smooth(k * 1.6)) };
}
export function walkPose(p: number): QgPose {
  const a = p * Math.PI * 2;
  const L = footAt(p);
  const R = footAt(p + 0.5);
  // (lowest as each foot takes its weight, highest over it)
  const bob = -4 + 2.4 * Math.sin(a * 2 - 0.5) ** 2;
  return {
    ...QG_STAND,
    lean: 18,
    hip: [0, -Math.cos(a - 0.6) * 1.6, bob],
    roll: -4.5 * Math.cos(a - STANCE * Math.PI),
    twist: 7 * Math.cos(a),
    headUp: 9 - bob * 0.5,
    headTurn: -3 * Math.cos(a),
    footL: [L.f, 13.5, L.z],
    footR: [R.f, -13.5, R.z],
    toeL: L.toe,
    toeR: R.toe,
    handL: [8 - 13 * Math.cos(a), 29.5, 17 + 3 * Math.max(0, -Math.cos(a))],
    handR: [8 + 13 * Math.cos(a), -29.5, 17 + 3 * Math.max(0, Math.cos(a))],
    breath: 0.5 + 0.5 * Math.sin(a * 2),
    glow: 0.45,
  };
}
export const QG_WALK: QgClip = {
  long: CYCLE,
  frames: 12,
  fps: 8,
  loop: true,
  fn: (t: number) => walkPose(t / CYCLE),
  carry: (t: number) => PACE * t,
};

/** A foot stepped from where it was set on the floor to where it is next set (the floor's own places: the ground under it then less
 *  what it has been carried), lifted `lift` as it goes. Planted before `t0` and after `t1`. */
function step(t: number, t0: number, t1: number, from: number, to: number, lift: number): { w: number; z: number; toe: number } {
  if (t <= t0) return { w: from, z: 4, toe: 0 };
  if (t >= t1) return { w: to, z: 4, toe: 0 };
  const k = (t - t0) / (t1 - t0);
  return { w: lerp(from, to, smooth(k)), z: 4 + lift * Math.sin(Math.PI * k), toe: 0.4 * (1 - k) };
}
/** Two poses mixed, its feet left as given. */
function mixed(a: QgPose, b: QgPose, k: number): QgPose {
  return between(a, b, k);
}
// SETTING OFF (0.6 s, the game carrying it at its pace from the first moment): its right foot shuffled forward, then its left swung
// out in a full stride, landing as its walk begins; its body leant into the going
const SET_T = 0.6;
const W0 = walkPose(0);
export const QG_SETOFF: QgClip = {
  long: 19 / 30,
  frames: 19,
  fps: 30,
  fn: (t0: number): QgPose => {
    const t = Math.min(t0, SET_T);
    const g = PACE * t;
    const k = smooth(t / SET_T);
    const q = mixed(QG_STAND, W0, k);
    const r = step(t, 0.02, 0.26, QG_STAND.footR[0], PACE * SET_T + W0.footR[0], 6);
    const l = step(t, 0.22, SET_T, QG_STAND.footL[0], PACE * SET_T + W0.footL[0], 10);
    return { ...q, footL: [l.w - g, 13.5, l.z], footR: [r.w - g, -13.5, r.z], toeL: l.toe, toeR: r.toe, hip: add(q.hip, [0, 0, -1.5 * Math.sin(Math.PI * k)]) };
  },
  carry: (t: number) => PACE * Math.min(t, SET_T),
};
// STOPPING (0.6 s at its pace): its right foot swung up past its left and set down beside where it stops, its left brought in beside
// it, its weight settled back
export const QG_HALT: QgClip = {
  long: 19 / 30,
  frames: 19,
  fps: 30,
  fn: (t0: number): QgPose => {
    const t = Math.min(t0, SET_T);
    const g = PACE * t;
    const k = smooth(t / SET_T);
    const q = mixed(W0, QG_STAND, k);
    const r = step(t, 0.05, 0.42, W0.footR[0], PACE * SET_T + QG_STAND.footR[0], 10);
    const l = step(t, 0.38, SET_T, W0.footL[0], PACE * SET_T + QG_STAND.footL[0], 4);
    return { ...q, footL: [l.w - g, 13.5, l.z], footR: [r.w - g, -13.5, r.z], toeL: l.toe, toeR: r.toe, hip: add(q.hip, [0, 0, -2 * Math.sin(Math.PI * k)]) };
  },
  carry: (t: number) => PACE * Math.min(t, SET_T),
};

// STRUCK (the game's `reel`, 10 frames): rocked back on its heels, its head thrown up, its arms flung out, its rune flickering
export const QG_REEL: QgClip = {
  long: 10 / 30,
  frames: 10,
  fps: 30,
  keys: keysOf([
    { t: 0, p: {} },
    { t: 0.09, p: { lean: 1, hip: [-3.5, 0, 0.8], headUp: 22, headTurn: 6, handL: [0, 33, 24], handR: [2, -33, 22], glow: 0.95, breath: 1 }, e: 'out' },
    { t: 10 / 30, p: { ...QG_STAND } },
  ]),
};

// THE BOULDER ROLL (the game's `throw` list, 82 frames, 2.7 s; a boulder torn up out of the rock before it at 0.42 s, hauled up and
// held over its head, the hero's place taken at 0.85 s, bowled at 1.6 s from 1.1 tiles out: act1/qgolem.gd ACTS, BOULDER). THE REAL
// ACTION: a strongman lifting a stone (stooped, fingers dug under it, heaved up the body to overhead), then a two-handed overhead
// throw (a throw-in) hurled down at the floor before it, so that the stone lands rolling. THE TARGET: the floor 1.1 tiles before it,
// where the game's boulder starts down its lane. THE KEY POSES: ready; STOOP (its fists dug into the rock before it); TEAR (the
// boulder wrenched up out of the floor); HAUL (up its body); OVERHEAD (held, trembling); WIND (arched back); HURL (two frames);
// RELEASE (the boulder down on the floor rolling, its arms flung after it); FOLLOW-THROUGH; STEP BACK; RECOVER.
export const BOULDER = { tear: 0.42, aim: 0.85, hurl: 48 / 30, from: 1.1 * TILE3, long: 82 / 30 } as const;
const BR = 20;
export const QG_THROW: QgClip = {
  long: BOULDER.long,
  frames: 82,
  fps: 30,
  keys: keysOf([
    { t: 0, p: {} },
    // STOOP: its fists dug into the rock before it
    { t: 0.24, p: { lean: 46, hip: [4, 0, -12], handL: [30, 13, 5], handR: [30, -13, 5], palmDown: 1, headUp: 30, glow: 0.6, boulder: { c: [32, 0, -BR - 2], spin: 0, up: 0 } } },
    { t: 0.36, p: { lean: 50, hip: [4, 0, -14], handL: [32, 19, 6], handR: [32, -19, 6], palmDown: 0.4, glow: 0.8, boulder: { c: [32, 0, -BR + 4], spin: 0, up: 0.2 } } },
    // TEAR: wrenched up out of the floor
    { t: BOULDER.tear, p: { lean: 38, hip: [2, 0, -11], handL: [31, 21.5, 14], handR: [31, -21.5, 14], palmDown: 0, headUp: 26, boulder: { c: [31, 0, 13], spin: -8, up: 0.7 }, breath: 1 }, e: 'out' },
    // HAUL: up its body
    { t: 0.62, p: { lean: 12, hip: [0, 0, -5], handL: [14, 21.5, 52], handR: [14, -21.5, 52], headUp: 22, boulder: { c: [14, 0, 52], spin: -14, up: 1 } } },
    // OVERHEAD: held, trembling
    { t: BOULDER.aim, p: { lean: -8, hip: [0, 0, 0], handL: [-2, 21.5, 103], handR: [-2, -21.5, 103], headUp: 20, glow: 0.9, boulder: { c: [-2, 0, 105], spin: -20, up: 1 } }, e: 'out' },
    // (its left foot stepped in under it as it gathers)
    { t: 1.2, p: { lean: -10, footL: [6, 14, 9], toeL: 0.3 } },
    { t: 1.36, p: { lean: -13, footL: [14, 14, 4], toeL: 0, glow: 1 } },
    // WIND: arched back, the boulder behind its head
    { t: 1.5, p: { lean: -17, hip: [-2, 0, 0], handL: [-9, 21.5, 100], handR: [-9, -21.5, 100], headUp: 26, boulder: { c: [-9, 0, 102], spin: -26, up: 1 }, toeR: 0.2 } },
    // HURL (its middle frame) and RELEASE: the boulder down on the floor 1.1 tiles before it, rolling; its arms flung after it
    { t: 1.55, p: { lean: 14, hip: [6, 0, -4], handL: [22, 21.5, 74], handR: [22, -21.5, 74], headUp: 20, boulder: { c: [24, 0, 70], spin: 10, up: 1 } }, e: 'in' },
    { t: BOULDER.hurl, p: { lean: 40, hip: [11, 0, -10], handL: [36, 15, 30], handR: [36, -15, 30], palmDown: 0.6, headUp: 28, boulder: { c: [BOULDER.from, 0, BR], spin: 60, up: 1 }, toeR: 0.35 }, e: 'lin' },
    // FOLLOW-THROUGH
    { t: 1.9, p: { lean: 36, hip: [10, 0, -10], handL: [36, 16, 22], handR: [36, -16, 22], glow: 0.6, breath: 0.4 } },
    // STEP BACK: its weight back over its right foot, its left lifted back to where it stood
    { t: 2.12, p: { lean: 24, hip: [5, 0, -4], handL: [20, 24, 20], handR: [20, -24, 20], palmDown: 0, footL: [8, 14, 9], toeL: 0.25, toeR: 0 } },
    { t: 2.3, p: { lean: 18, hip: [1, 0, -1], handL: [10, 28, 18], handR: [10, -28, 18], footL: [1, 13.5, 4], toeL: 0, glow: 0.5 } },
    { t: BOULDER.long, p: { ...QG_STAND } },
  ]),
  holds: [[0.88, 1.45]],
  strikes: [[1.5, BOULDER.hurl]],
  boulderUntil: BOULDER.hurl,
};

/** Its boulder's turn a round: the game's ROLL_ROUND (act1/qgolem.gd), how long a turn of it takes. */
export const ROLL_ROUND = 0.45805351077209433;
// ITS BOULDER ROLLING down its lane (the game's `rolling` list, drawn on its own over the lane: act1/marks.gd): a full turn of it
export const QG_ROLLING: QgClip = {
  long: ROLL_ROUND,
  frames: 12,
  fps: 12 / ROLL_ROUND,
  loop: true,
  fn: (t: number): QgPose => ({ ...QG_STAND, only: 'boulder', rimless: true, glow: 0, eyes: 0, boulder: { c: [0, 0, BR], spin: (t / ROLL_ROUND) * 360, up: 1 } }),
};

// ITS DEATH (the game's `die`, 27 frames at 20 a second): staggered back as its rune flares, sagging as it gutters, then the rune let
// go and its stones COMING APART, flung out and down into a heap where it stood (Hits 5: deaths true to what died; a golem is its
// stones). Its edge of the enemy's pink gone once it is rubble.
export const QG_DIE: QgClip = {
  long: 27 / 20,
  frames: 27,
  fps: 20,
  keys: keysOf([
    { t: 0, p: {} },
    { t: 0.22, p: { lean: 0, hip: [-3, 0, -1], headUp: 24, handL: [2, 34, 30], handR: [2, -34, 28], glow: 1.4, breath: 1 }, e: 'out' },
    { t: 0.42, p: { lean: 26, hip: [2, 0, -7], headUp: 4, handL: [14, 31, 12], handR: [14, -31, 12], glow: 1.6, breath: 0.2 } },
    { t: 0.5, p: { glow: 0, eyes: 0, burst: 0 } },
    { t: 1.12, p: { burst: 1 }, e: 'lin' },
    { t: 1.15, p: { rimless: true } },
    { t: 27 / 20, p: {} },
  ]),
  burstAt: 0.5,
};

export const QG_CLIPS: Record<string, QgClip> = {
  idle: QG_IDLE,
  walk: QG_WALK,
  attack: QG_HAMMER,
  die: QG_DIE,
  reel: QG_REEL,
  setOff: QG_SETOFF,
  halt: QG_HALT,
  throw: QG_THROW,
  rolling: QG_ROLLING,
};
