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
}
export function poseAt(c: QgClip, t: number): QgPose {
  let q = c.fn ? c.fn(t) : keyed(c.keys ?? [], t);
  for (const [a, b] of c.holds ?? []) {
    if (t <= a || t >= b) continue;
    const k = Math.min(1, (t - a) / 0.08, (b - t) / 0.05);
    q = trembled(q, t, k);
  }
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

export const QG_CLIPS: Record<string, QgClip> = {
  idle: QG_IDLE,
  attack: QG_HAMMER,
};
