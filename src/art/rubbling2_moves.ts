// THE RUBBLING REDRAWN: ITS MOVES (art/rubbling2_sculpt.ts), on the game's own moments (godot/scripts/act1/rubbling.gd: its scuttle,
// two tiles a second, a third of a second round; its bite, list `attack`, snapping shut at 0.42 s 0.408 tiles before where it stood;
// its rise out of its pile, list `emerge`, 0.7 s, its first picture the pile it lies as).
//
// HOW EACH WAS MADE (How art is made 11):
//   ITS SCUTTLE. THE REAL ACTION: a mite's or a beetle's tripod run, three feet down (the front and back of one side, the middle of
//   the other) while the other three swing; each foot planted carried back under it at the pace it goes (Movement 8, never sliding).
//   ITS BITE. THE REAL ACTION: a jumping spider's pounce: reared on its back legs, its front legs up, then a spring. THE TARGET: the
//   hero's ankle, 0.408 tiles before it. THE KEY POSES: ready; REAR (its lid flung up on its blazing spark, its front feet raised),
//   HELD, trembling; SPRING; SNAP (its lid and mandibles shut, at the game's moment, landed 16 of its lengths on); a hop back.
//   ITS DEATH: its spark flaring through every seam, then it bursts into its chips, its fire out.
//   ITS RISE: the pile it lies as gathers itself, its flakes rising onto its back, its legs unfolding, its spark kindling, its eyes.

import { FEET0, RB_STAND, TILE3 } from './rubbling2_sculpt';
import type { RbPose } from './rubbling2_sculpt';
import type { V3 } from './skeleton';

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};

export interface RbClip {
  long: number;
  frames: number;
  fps: number;
  loop?: boolean;
  fn: (t: number) => RbPose;
  strikes?: readonly (readonly [number, number])[];
  carry?: (t: number) => number;
  /** Moments its feet land (dust), and its bursting. */
  lands?: readonly number[];
  burstAt?: number;
}

/** A whole pose between two, its feet each its own straight line (lifted where a key says so). */
function mix(a: RbPose, b: RbPose, k: number): RbPose {
  return {
    ...a,
    ahead: lerp(a.ahead, b.ahead, k),
    height: lerp(a.height, b.height, k),
    pitch: lerp(a.pitch, b.pitch, k),
    roll: lerp(a.roll, b.roll, k),
    lid: lerp(a.lid, b.lid, k),
    spark: lerp(a.spark, b.spark, k),
    eyes: lerp(a.eyes, b.eyes, k),
    scatter: lerp(a.scatter ?? 0, b.scatter ?? 0, k),
    how: b.how ?? a.how,
    feet: a.feet.map((f, i) => [lerp(f[0], b.feet[i][0], k), lerp(f[1], b.feet[i][1], k), lerp(f[2], b.feet[i][2], k)] as V3),
    rimless: k >= 1 ? b.rimless : a.rimless,
  };
}
type Key = { t: number; p: Partial<RbPose>; e?: (k: number) => number };
function keyed(keys: readonly Key[], t: number, from: RbPose = RB_STAND): RbPose {
  let q = from;
  const whole = keys.map((k) => {
    q = { ...q, ...k.p };
    return { t: k.t, q, e: k.e ?? smooth };
  });
  if (t <= whole[0].t) return whole[0].q;
  for (let i = 1; i < whole.length; i++) {
    if (t <= whole[i].t) return mix(whole[i - 1].q, whole[i].q, whole[i].e((t - whole[i - 1].t) / (whole[i].t - whole[i - 1].t || 1)));
  }
  return whole[whole.length - 1].q;
}
const feetBy = (by: V3, lift = 0, only?: readonly number[]): V3[] => FEET0.map((f, i) => (only && !only.includes(i) ? f : [f[0] + by[0], f[1] + by[1], lift]));

// ITS STAND (the game's `idle`, 8 frames at 8 a second, 1 s): settling and shifting, its lid twitching on its spark
export const RB_IDLE: RbClip = {
  long: 1,
  frames: 8,
  fps: 8,
  loop: true,
  fn: (t: number): RbPose => {
    const a = t * Math.PI * 2;
    return { ...RB_STAND, height: 8 + Math.sin(a) * 0.35, pitch: 4 + Math.sin(a + 1) * 1.5, roll: Math.sin(a) * 1.5, lid: 0.04 + Math.max(0, Math.sin(a * 2 - 1)) * 0.12, spark: 0.5 + Math.max(0, Math.sin(a * 2 - 1)) * 0.4 };
  },
};

// ITS SCUTTLE (the game's `walk`, 8 frames at 24 a second, a third of a second round, at two tiles a second)
const RUN_T = 1 / 3;
const PACE = 2 * TILE3;
const STRIDE = PACE * RUN_T * 0.5;
const A_SET = [0, 4, 2];
function footRun(f0: V3, q: number): V3 {
  const p = ((q % 1) + 1) % 1;
  if (p < 0.5) return [f0[0] + STRIDE / 2 - STRIDE * (p / 0.5), f0[1], 0];
  const k = (p - 0.5) / 0.5;
  return [f0[0] - STRIDE / 2 + STRIDE * smooth(k), f0[1], 4 * Math.sin(Math.PI * k)];
}
export const RB_RUN: RbClip = {
  long: RUN_T,
  frames: 8,
  fps: 24,
  loop: true,
  fn: (t: number): RbPose => {
    const p = t / RUN_T;
    return {
      ...RB_STAND,
      height: 7.6 + Math.abs(Math.sin(p * Math.PI * 2)) * 0.6,
      pitch: 2,
      roll: Math.sin(p * Math.PI * 2) * 3,
      feet: FEET0.map((f, i) => footRun(f, p + (A_SET.includes(i) ? 0 : 0.5))),
    };
  },
  carry: (t: number) => PACE * t,
};

// ITS BITE (the game's `attack`, 25 frames at 30 a second; the snap at 0.42 s, 0.408 tiles on)
export const RB_BITE = { hit: 0.42, ahead: 0.408 * TILE3, long: 25 / 30 } as const;
const HOP = RB_BITE.ahead - 2;
const BITE_KEYS: readonly Key[] = [
  { t: 0, p: {} },
  // REAR: its lid flung up on its blazing spark, its front feet raised
  { t: 0.18, p: { ahead: -2.5, height: 10, pitch: 24, lid: 1, spark: 1.5, feet: [[11, 8.5, 6], FEET0[1], FEET0[2], [11, -8.5, 6], FEET0[4], FEET0[5]] } },
  { t: 0.36, p: { ahead: -3, height: 9.6, pitch: 26 } },
  // SPRING, then SNAP: landed on, its lid and its mandibles shut
  { t: 0.39, p: { ahead: 4, height: 11, pitch: 6, feet: feetBy([6, 0, 0], 5) }, e: (k) => k },
  { t: RB_BITE.hit, p: { ahead: RB_BITE.ahead, height: 7.4, pitch: -8, lid: 0, spark: 0.9, feet: feetBy([HOP, 0, 0], 0) }, e: (k) => k },
  { t: 0.5, p: { ahead: RB_BITE.ahead - 1, height: 7.8, pitch: -2 } },
  // (a hop back to where it stood)
  { t: 0.62, p: { ahead: RB_BITE.ahead - 2, pitch: 6, height: 8.4 } },
  { t: 0.68, p: { ahead: RB_BITE.ahead / 2, height: 10, pitch: 0, feet: feetBy([HOP / 2, 0, 0], 4) }, e: (k) => k },
  { t: 0.74, p: { ahead: 0, height: 7.6, pitch: 2, feet: FEET0.map((f) => [f[0], f[1], 0] as V3), spark: 0.6 }, e: (k) => k },
  { t: RB_BITE.long, p: { ...RB_IDLE.fn(0) } },
];
export const RB_BITE_CLIP: RbClip = {
  long: RB_BITE.long,
  frames: 25,
  fps: 30,
  fn: (t: number): RbPose => {
    const q = keyed(BITE_KEYS, t, RB_IDLE.fn(0));
    if (t > 0.2 && t < 0.36) {
      const w = Math.sin(t * 90) * 0.4;
      return { ...q, ahead: q.ahead + w, pitch: q.pitch + w * 2 };
    }
    return q;
  },
  strikes: [[0.36, RB_BITE.hit]],
  lands: [RB_BITE.hit, 0.74],
};

// STRUCK (the game's `reel`, 9 frames at 30 a second)
export const RB_REEL: RbClip = {
  long: 9 / 30,
  frames: 9,
  fps: 30,
  fn: (t: number): RbPose => keyed([
    { t: 0, p: {} },
    { t: 0.06, p: { ahead: -3, height: 9.4, pitch: 18, roll: 12, lid: 0.35, spark: 1.2 }, e: (k) => 1 - (1 - k) ** 3 },
    { t: 9 / 30, p: { ...RB_IDLE.fn(0) } },
  ], t, RB_IDLE.fn(0)),
};

// ITS DEATH (the game's `die`, 17 frames at 20 a second): its spark flaring through every seam, then bursting into its chips
export const RB_DIE: RbClip = {
  long: 17 / 20,
  frames: 17,
  fps: 20,
  fn: (t: number): RbPose => keyed([
    { t: 0, p: {} },
    { t: 0.14, p: { ahead: -2, height: 9.4, pitch: 16, lid: 0.7, spark: 1.6, how: 'burst' } },
    { t: 0.2, p: { scatter: 0, spark: 1.6 } },
    { t: 0.32, p: { spark: 0, eyes: 0 } },
    { t: 0.72, p: { scatter: 1, spark: 0 }, e: (k) => k },
    { t: 0.75, p: { rimless: true } },
    { t: 17 / 20, p: {} },
  ], t, RB_IDLE.fn(0)),
  burstAt: 0.2,
};

// ITS RISE OUT OF ITS PILE (the game's `emerge`, 22 frames at 30 a second, its first picture the pile it lies as)
const PILE: Partial<RbPose> = { scatter: 1, how: 'pile', height: 3.5, pitch: 0, lid: 0, spark: 0, eyes: 0, feet: FEET0.map((f) => [f[0] * 0.4, f[1] * 0.45, 0] as V3) };
export const RB_EMERGE: RbClip = {
  long: 22 / 30,
  frames: 22,
  fps: 30,
  fn: (t: number): RbPose => keyed([
    { t: 0, p: PILE },
    { t: 0.12, p: { spark: 0.6 } },
    { t: 0.42, p: { scatter: 0.12, height: 5.5, eyes: 0.6, spark: 0.9 } },
    { t: 0.6, p: { scatter: 0, height: 8.6, pitch: 8, feet: FEET0, eyes: 1, spark: 0.7, lid: 0.2 } },
    { t: 22 / 30, p: { ...RB_IDLE.fn(0) } },
  ], t, RB_IDLE.fn(0)),
  lands: [0.6],
};

export const RB_CLIPS: Record<string, RbClip> = { idle: RB_IDLE, walk: RB_RUN, attack: RB_BITE_CLIP, die: RB_DIE, reel: RB_REEL, emerge: RB_EMERGE };
export function poseAt(c: RbClip, t: number): RbPose {
  return c.fn(c.loop ? ((t % c.long) + c.long) % c.long : Math.min(t, c.long));
}
