// THE INKLING REDRAWN: ITS MOVES (art/inkling2_sculpt.ts), on the game's own moments (godot/scripts/act2/inkling.gd: its scuttle, 1.3
// tiles a second; its ink lash, list `attack`, both claws raked down across before it at 0.6 s; its melt, list `melt`, run down into
// a pool, out of reach from 0.45 s; its rise, list `rise`, up out of its pool, in reach from 0.45 s).
//
// HOW EACH WAS MADE (How art is made 11):
//   ITS SCUTTLE. THE REAL ACTION: a chimpanzee's knuckle-walk, low and quick, its long arms reaching forward and its claws planted
//   (Movement 8: a planted claw stays where it is set), its puddle of feet sliding along under it.
//   ITS INK LASH. THE REAL ACTION: a bear's double-pawed swipe down, reared up tall first. THE TARGET: the hero's chest and thighs,
//   raked down across before it. THE KEY POSES: ready; REAR (tall, its arms flung wide, its claws spread, its eyes flaring), HELD,
//   quivering (the warning); STRIKE (two frames, both claws raked down across); FOLLOW-THROUGH (its claws in the floor, ink thrown);
//   RECOVER.
//   ITS DEATH: struck, it bursts, ink splashing out; it slumps and runs down into a spreading pool, its eyes going out; the pool
//   dries away to a stain.
import type { V3 } from './skeleton';
import { IK_STAND, TILE3 } from './inkling2_sculpt';
import type { IkPose } from './inkling2_sculpt';

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};

export interface IkClip {
  long: number;
  frames: number;
  fps: number;
  loop?: boolean;
  fn: (t: number) => IkPose;
  strikes?: readonly (readonly [number, number])[];
  carry?: (t: number) => number;
  /** Ink flung: where its claws strike the floor, as it bursts. */
  splash?: readonly number[];
}
const NUMS = ['lean', 'twist', 'headUp', 'spread', 'melt', 'pool', 'eyes'] as const;
function mix(a: IkPose, b: IkPose, k: number): IkPose {
  const q = { ...a } as unknown as Record<string, unknown>;
  for (const n of NUMS) q[n] = lerp(a[n], b[n], k);
  q.hip = lerp3(a.hip, b.hip, k);
  q.handL = lerp3(a.handL, b.handL, k);
  q.handR = lerp3(a.handR, b.handR, k);
  q.rimless = k >= 1 ? b.rimless : a.rimless;
  return q as unknown as IkPose;
}
type Key = { t: number; p: Partial<IkPose>; e?: (k: number) => number };
function keyed(keys: readonly Key[], t: number, from: IkPose): IkPose {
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

// ITS STAND (the game's `idle`, 28 frames at 10 a second, 2.8 s): hunched, heaving, swaying, its head tilting, its claws flexing
const IDLE_T = 2.8;
export const IK_IDLE: IkClip = {
  long: IDLE_T,
  frames: 28,
  fps: 10,
  loop: true,
  fn: (t: number): IkPose => {
    const a = (t / IDLE_T) * Math.PI * 2;
    return {
      ...IK_STAND,
      hip: [0, Math.sin(a) * 0.8, Math.sin(a * 2) * 0.5],
      lean: 28 + Math.sin(a * 2) * 3,
      twist: Math.sin(a) * 6,
      headUp: 10 + Math.sin(a + 1) * 8,
      handL: [7 + Math.sin(a) * 1.5, 9.5, 2.5 + Math.max(0, Math.sin(a * 2)) * 2],
      handR: [7 - Math.sin(a) * 1.5, -9.5, 2.5 + Math.max(0, -Math.sin(a * 2)) * 2],
      spread: 0.4 + Math.sin(a * 3) * 0.2,
    };
  },
};

// ITS SCUTTLE (the game's `walk`, 10 frames at 12 a second, at 1.3 tiles a second): a knuckle-walk, its claws reaching and planted
const RUN_T = 10 / 12;
const PACE = 1.3 * TILE3;
const STANCE = 0.55;
const REACHF = (PACE * RUN_T * STANCE) / 2;
function clawRun(p: number, s: number): V3 {
  const q = ((p % 1) + 1) % 1;
  if (q < STANCE) return [7 + REACHF - 2 * REACHF * (q / STANCE), s * 9.5, 1.2];
  const k = (q - STANCE) / (1 - STANCE);
  return [7 - REACHF + 2 * REACHF * smooth(k), s * 9.5, 1.2 + 6 * Math.sin(Math.PI * k)];
}
export const IK_RUN: IkClip = {
  long: RUN_T,
  frames: 10,
  fps: 12,
  loop: true,
  fn: (t: number): IkPose => {
    const p = t / RUN_T;
    const a = p * Math.PI * 2;
    return { ...IK_STAND, lean: 38 + Math.sin(a * 2) * 4, hip: [1, 0, -1 + Math.abs(Math.sin(a)) * 1.2], twist: Math.sin(a) * 9, headUp: 18, handL: clawRun(p, 1), handR: clawRun(p + 0.5, -1), spread: 0.5 };
  },
  carry: (t: number) => PACE * t,
};

// ITS INK LASH (the game's `attack`, 40 frames at 30 a second; its claws raked down across before it at 0.6 s)
export const LASH = { hit: 18 / 30, long: 40 / 30 } as const;
const LASH_KEYS: readonly Key[] = [
  { t: 0, p: {} },
  // REAR: tall, its arms flung wide and up, its claws spread, its eyes flaring
  { t: 0.3, p: { lean: -6, hip: [-1.5, 0, 6], headUp: 24, handL: [2, 18, 36], handR: [2, -18, 36], spread: 1, eyes: 1.4, pool: 1.15 } },
  { t: 0.53, p: { lean: -9, hip: [-2, 0, 6.5], handL: [0, 19, 38], handR: [0, -19, 38], headUp: 28 } },
  // STRIKE (its middle frame between) and the rake down across before it
  { t: LASH.hit, p: { lean: 44, hip: [3, 0, 0], headUp: 8, handL: [17, 3, 3], handR: [17, -3, 3], spread: 0.7, eyes: 1.2 }, e: (k) => k * k },
  // FOLLOW-THROUGH: its claws dragged on through the floor, ink thrown
  { t: 0.78, p: { lean: 46, hip: [3.5, 0, -0.5], handL: [15, -4, 1.4], handR: [15, 4, 1.4], spread: 0.5 } },
  // RECOVER
  { t: 1.05, p: { lean: 32, hip: [1, 0, 0], headUp: 12, handL: [9, 9, 2.5], handR: [9, -9, 2.5], eyes: 1, pool: 1 } },
  { t: LASH.long, p: { ...IK_IDLE.fn(0) } },
];
export const IK_LASH: IkClip = {
  long: LASH.long,
  frames: 40,
  fps: 30,
  fn: (t: number): IkPose => {
    const q = keyed(LASH_KEYS, t, IK_IDLE.fn(0));
    if (t > 0.32 && t < 0.53) {
      const w = (s: number): number => Math.sin(t * 70 + s) * 0.6;
      return { ...q, handL: [q.handL[0] + w(1), q.handL[1] + w(2), q.handL[2] + w(3)], handR: [q.handR[0] + w(4), q.handR[1] + w(5), q.handR[2] + w(6)], lean: q.lean + w(7) * 1.5 };
    }
    return q;
  },
  strikes: [[0.53, LASH.hit]],
  splash: [LASH.hit],
};

// STRUCK (the game's `reel`, 12 frames at 30 a second): knocked back, its head snapped round, ink splashed off it
export const IK_REEL: IkClip = {
  long: 0.4,
  frames: 12,
  fps: 30,
  fn: (t: number): IkPose => keyed([
    { t: 0, p: {} },
    { t: 0.06, p: { lean: 8, hip: [-3, 0, 1], headUp: 30, twist: -16, handL: [2, 13, 8], handR: [3, -12, 6], spread: 0.9, eyes: 1.3 }, e: (k) => 1 - (1 - k) ** 3 },
    { t: 0.4, p: { ...IK_IDLE.fn(0) } },
  ], t, IK_IDLE.fn(0)),
  splash: [0.03],
};

// ITS DEATH (the game's `die`, 37 frames at 20 a second, 1.85 s): bursting, slumping, run down into a spreading pool; its eyes out;
// the pool drying away to a stain (nothing of it left but a dark mark)
export const IK_DIE: IkClip = {
  long: 37 / 20,
  frames: 37,
  fps: 20,
  fn: (t: number): IkPose => keyed([
    { t: 0, p: {} },
    { t: 0.12, p: { lean: 6, hip: [-2, 0, 2], headUp: 34, handL: [4, 15, 14], handR: [4, -15, 14], spread: 1, eyes: 1.4 }, e: (k) => 1 - (1 - k) ** 3 },
    { t: 0.4, p: { lean: 40, hip: [1, 0, -3], headUp: -10, handL: [10, 11, 1], handR: [10, -11, 1], spread: 0.6, melt: 0.35, eyes: 1 } },
    { t: 0.85, p: { melt: 0.92, pool: 1.5, eyes: 0, hip: [1, 0, -4] } },
    { t: 1.1, p: { melt: 1, pool: 1.7, rimless: true } },
    { t: 37 / 20, p: { pool: 1.5 } },
  ], t, IK_IDLE.fn(0)),
  splash: [0.1],
};

// ITS MELT (the game's `melt`, 28 frames at 30 a second): run down into a pool of ink, out of reach from 0.45 s; then only its pool
export const IK_MELT: IkClip = {
  long: 28 / 30,
  frames: 28,
  fps: 30,
  fn: (t: number): IkPose => keyed([
    { t: 0, p: {} },
    { t: 0.15, p: { lean: 40, hip: [0.5, 0, -2], headUp: -4, handL: [9, 10, 1.2], handR: [9, -10, 1.2] } },
    { t: 0.45, p: { melt: 0.85, pool: 1.25, eyes: 0.4 }, e: (k) => k * k },
    { t: 0.6, p: { melt: 1, pool: 1.3, eyes: 0 } },
    { t: 28 / 30, p: { pool: 1.1 } },
  ], t, IK_IDLE.fn(0)),
};

// ITS RISE (the game's `rise`, 34 frames at 30 a second): up out of its pool, in reach from 0.45 s, turned to the hero
export const IK_RISE: IkClip = {
  long: 34 / 30,
  frames: 34,
  fps: 30,
  fn: (t: number): IkPose => keyed([
    { t: 0, p: { melt: 1, pool: 1.3, eyes: 0, lean: 40, hip: [0.5, 0, -2], headUp: -4, handL: [9, 10, 1.2], handR: [9, -10, 1.2] } },
    { t: 0.12, p: { eyes: 1 } },
    { t: 0.45, p: { melt: 0.2, pool: 1.15, lean: 20, headUp: 20, hip: [0, 0, 1.5], handL: [6, 12, 10], handR: [6, -12, 10], spread: 0.9, eyes: 1.3 }, e: (k) => 1 - (1 - k) ** 2 },
    { t: 0.7, p: { melt: 0, pool: 1 } },
    { t: 34 / 30, p: { ...IK_IDLE.fn(0) } },
  ], t, IK_IDLE.fn(0)),
};

export const IK_CLIPS: Record<string, IkClip> = { idle: IK_IDLE, walk: IK_RUN, attack: IK_LASH, die: IK_DIE, reel: IK_REEL, melt: IK_MELT, rise: IK_RISE };
export function poseAt(c: IkClip, t: number): IkPose {
  return c.fn(c.loop ? ((t % c.long) + c.long) % c.long : Math.min(t, c.long));
}
