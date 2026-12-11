// THE FOG WOLF REDRAWN: ITS MOVES (art/wolf2_sculpt.ts), on the game's own moments (godot/scripts/act1/wolf.gd: its glide, 3 tiles a
// second; its lunge, list `attack`, crouched by 0.25 s and held, in two frames, 0.567 to 0.633 s, leaping clean through where the hero
// stands, the game carrying it 2 tiles in the first and 4.4 by the second, then skidding 0.8 more over 0.34 s; its bite at 0.633 s).
// A flier, as his pick of a ghostly glide makes it (Movement 8's exception): its legs never touch the ground.
//
// HOW EACH WAS MADE (How art is made 11):
//   ITS LUNGE. THE REAL ACTION: a wolf's spring at a deer's throat from a crouch, stretched out flat in the air, its forelegs flung
//   forward, its jaws wide, snapping shut as it strikes, then skidding round on landing, shaking its head as it tears. THE TARGET: the
//   hero's throat, which it leaps clean through (the game's). THE KEY POSES: ready; CROUCH (drawn back and down into its fog, its eyes
//   flaring, its fangs bared, its ears flat, its tail low), HELD, trembling (the warning); SPRING (two frames, stretched out, its jaws
//   thrown wide; its head and jaws come solid); SNAP (its jaws shut, at the game's moment); SKID (forelegs braced, its fog flung on
//   ahead of it), the TUG (its head shaken); SETTLE.

import { WF_STAND, TILE3 } from './wolf2_sculpt';
import type { WfPose } from './wolf2_sculpt';

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};
const easeOut = (k: number): number => 1 - (1 - clamp01(k)) ** 3;

export interface WfClip {
  long: number;
  frames: number;
  fps: number;
  loop?: boolean;
  fn: (t: number) => WfPose;
  strikes?: readonly (readonly [number, number])[];
  /** How far the game carries it at a moment (its own lengths, its forward). */
  carry?: (t: number) => number;
  /** How much of it is torn into fog at a moment (0 as it is to 1 gone), beyond its own thinning; its head and jaws made solid. */
  torn?: (t: number) => number;
  solidHead?: (t: number) => number;
  /** Fog bursting: from its jaws (its bite), from where it was struck, out of all of it (its death): [moment, how much]. */
  bursts?: readonly (readonly [number, string])[];
}

const NUMS = ['lift', 'ahead', 'pitch', 'arch', 'crouch', 'stretch', 'neck', 'headTurn', 'gape', 'snarl', 'ears', 'tail', 'eyes'] as const;
function mix(a: WfPose, b: WfPose, k: number): WfPose {
  const q = { ...a } as unknown as Record<string, unknown>;
  const A = a as unknown as Record<string, number>;
  const B = b as unknown as Record<string, number>;
  for (const n of NUMS) q[n] = lerp(A[n], B[n], k);
  q.legs = a.legs.map((v, i) => lerp(v, b.legs[i], k));
  q.rimless = k >= 1 ? b.rimless : a.rimless;
  return q as unknown as WfPose;
}
type Key = { t: number; p: Partial<WfPose>; e?: (k: number) => number };
function keyed(keys: readonly Key[], t: number, from: WfPose): WfPose {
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
function trembled(q: WfPose, t: number, k: number): WfPose {
  const w = (s: number): number => Math.sin(t * 71 + s * 1.9) * 0.6 + Math.sin(t * 113 + s * 2.7) * 0.4;
  return { ...q, ahead: q.ahead + w(1) * 0.5 * k, lift: q.lift + w(2) * 0.4 * k, neck: q.neck + w(3) * 1.5 * k, eyes: q.eyes + w(4) * 0.08 * k };
}

// ITS STAND, HOVERING (the game's `idle`, 36 frames at 15 a second, 2.4 s): it hangs in its own fog, rising and sinking, its legs
// drifting as though wading; it GROWLS, 0.7 to 1.55 s (its head lowered, its lips drawn back off its fangs, its ears flat, its eyes
// flaring); it GLANCES aside and back, 1.7 to 2.3 s
const IDLE_T = 2.4;
export const WF_IDLE: WfClip = {
  long: IDLE_T,
  frames: 36,
  fps: 15,
  loop: true,
  fn: (t: number): WfPose => {
    const a = (t / IDLE_T) * Math.PI * 2;
    const g = smooth((t - 0.7) / 0.2) * (1 - smooth((t - 1.35) / 0.2));
    const look = Math.sin(clamp01((t - 1.7) / 0.6) * Math.PI);
    return {
      ...WF_STAND,
      lift: Math.sin(a) * 1.4,
      pitch: Math.sin(a + 1) * 1.5,
      neck: lerp(-6, -17, g) + Math.sin(a * 2) * 1.2,
      headTurn: look * 24,
      gape: lerp(0.08, 0.28, g),
      snarl: lerp(0.3, 1, g),
      ears: lerp(0.55, 1, g),
      tail: -18 + Math.sin(a * 2) * 4,
      legs: [6 + Math.sin(a) * 9, -6 - Math.sin(a) * 9, -4 - Math.sin(a + 1) * 8, 6 + Math.sin(a + 1) * 8],
      eyes: 1 + g * 0.35,
    };
  },
};

// ITS GLIDE (the game's `walk`, 12 frames at 16 a second, 0.75 s): a slow lope through its own fog, never landing; its head low and
// forward, its ears laid back, its tail streaming out behind
const GLIDE_T = 0.75;
export const WF_GLIDE: WfClip = {
  long: GLIDE_T,
  frames: 12,
  fps: 16,
  loop: true,
  fn: (t: number): WfPose => {
    const a = (t / GLIDE_T) * Math.PI * 2;
    return {
      ...WF_STAND,
      lift: 1.5 + Math.sin(a * 2) * 1.0,
      pitch: Math.sin(a) * 3,
      stretch: 0.18 + Math.sin(a) * 0.08,
      neck: -12 + Math.sin(a * 2 + 1) * 2,
      ears: 0.9,
      tail: -6 + Math.sin(a * 2) * 4,
      snarl: 0.5,
      legs: [Math.sin(a) * 34, Math.sin(a + 0.5) * 34, -Math.sin(a) * 32, -Math.sin(a + 0.5) * 32],
      eyes: 1.1,
    };
  },
  carry: (t: number) => 3 * TILE3 * t,
};

// ITS LUNGE (the game's `attack`, 46 frames at 30 a second)
const FR = 1 / 30;
export const LUNGE = { crouch: 0.25, s0: 17 / 30, s1: 19 / 30, hit: 19 / 30, mid: 2.0, leap: 4.4, skid: 0.8, skidFor: 0.34, long: 46 / 30 } as const;
/** How far the game has carried it, `t` seconds into its lunge (its own lengths, the way it faces: art/action_f9_pinewood.ts leapCarry). */
export function lungeCarry(t: number): number {
  const { s0, s1 } = LUNGE;
  let tiles: number;
  if (t <= s0) tiles = 0;
  else if (t < s0 + FR) tiles = LUNGE.mid * ((t - s0) / FR);
  else if (t < s1) tiles = LUNGE.mid + (LUNGE.leap - LUNGE.mid) * ((t - s0 - FR) / FR);
  else tiles = LUNGE.leap + LUNGE.skid * easeOut((t - s1) / LUNGE.skidFor);
  return tiles * TILE3;
}
const CROUCH: Partial<WfPose> = { crouch: 1, ahead: -6, lift: -1, pitch: -4, neck: -15, gape: 0.35, snarl: 1, ears: 1, eyes: 1.35, tail: -34, legs: [-24, -18, 28, 22], arch: 0.6 };
const LUNGE_KEYS: readonly Key[] = [
  { t: 0, p: {} },
  { t: LUNGE.crouch, p: CROUCH },
  { t: LUNGE.s0, p: { ahead: -7 } },
  // SPRING: stretched out flat, its forelegs flung forward, its jaws thrown wide
  { t: LUNGE.s0 + FR, p: { crouch: 0, stretch: 1, ahead: 6, lift: 6, pitch: -5, neck: -4, gape: 1, ears: 1, eyes: 1.4, tail: 4, legs: [10, 14, -6, -10], arch: -0.4 }, e: (k) => k },
  // SNAP, at the game's moment
  { t: LUNGE.hit, p: { stretch: 0.75, ahead: 9, lift: 3, pitch: -2, gape: 0.04, neck: -8 }, e: (k) => k },
  // SKID: its forelegs braced, its body rearing back a little; the TUG, its head shaken
  { t: 0.74, p: { stretch: 0, crouch: 0.35, ahead: 3, lift: 0, pitch: 7, neck: -10, headTurn: 16, gape: 0.18, legs: [34, 28, 8, 2], tail: -10, arch: 0 }, e: easeOut },
  { t: 0.82, p: { headTurn: -14, gape: 0.12 } },
  { t: 0.9, p: { headTurn: 9, gape: 0.15, pitch: 4 } },
  { t: 1.0, p: { headTurn: 0, crouch: 0.1, ahead: 1, neck: -8, eyes: 1.1, ears: 0.7 } },
  // SETTLE, back on its stand
  { t: LUNGE.long, p: { ...WF_IDLE.fn(0) } },
];
export const WF_LUNGE: WfClip = {
  long: LUNGE.long,
  frames: 46,
  fps: 30,
  fn: (t: number): WfPose => {
    const q = keyed(LUNGE_KEYS, t, WF_IDLE.fn(0));
    // (held, trembling: the warning)
    const k = Math.min(1, (t - LUNGE.crouch) / 0.06, (LUNGE.s0 - t) / 0.04);
    return t > LUNGE.crouch && t < LUNGE.s0 && k > 0 ? trembled(q, t, k) : q;
  },
  strikes: [[LUNGE.s0, LUNGE.hit]],
  carry: lungeCarry,
  // (its fog firming as it crouches; its head and jaws solid through the spring and the snap)
  torn: (t: number) => -0.25 * smooth(t / LUNGE.crouch) * (1 - smooth((t - 0.8) / 0.3)),
  solidHead: (t: number) => smooth((t - LUNGE.s0 + 0.02) / 0.03) * (1 - smooth((t - 0.75) / 0.12)),
  bursts: [[LUNGE.hit, 'jaws']],
};

// STRUCK (the game's `reel`, 15 frames at 30 a second, 0.5 s): its fog blown open where the blow went through; knocked back, its head
// snapped round, wisps torn off it; whole again by the end
export const WF_REEL: WfClip = {
  long: 0.5,
  frames: 15,
  fps: 30,
  fn: (t: number): WfPose =>
    keyed([
      { t: 0, p: {} },
      { t: 0.06, p: { ahead: -6, pitch: 8, neck: 14, headTurn: -26, ears: 1, eyes: 1.3, gape: 0.4, snarl: 1 }, e: easeOut },
      { t: 0.5, p: { ...WF_IDLE.fn(0) } },
    ], t, WF_IDLE.fn(0)),
  torn: (t: number) => 0.22 * Math.max(0, 1 - Math.abs(t - 0.08) / 0.25),
  bursts: [[0.04, 'struck']],
};

// ITS DEATH (the game's `die`, 43 frames at 30 a second): torn open; flung back, IT BURSTS into wisps; its body gone by 0.7 s; ITS
// EYES, left hanging where its head was, the last of it, flickering from 0.85 s and out by 1.1 s; nothing left from 1.3 s
export const WF_DIE: WfClip = {
  long: 43 / 30,
  frames: 43,
  fps: 30,
  fn: (t: number): WfPose => {
    const q = keyed([
      { t: 0, p: {} },
      { t: 0.12, p: { ahead: -7, pitch: 12, neck: 20, gape: 0.9, snarl: 1, ears: 1, eyes: 1.4, tail: 10, legs: [30, 24, -30, -24] }, e: easeOut },
      { t: 0.7, p: { ahead: -10, lift: 4, pitch: 16, neck: 24 } },
    ], t, WF_IDLE.fn(0));
    // (its eyes: burning on, then flickering, then out)
    const flick = t < 0.85 ? 1.3 : t < 1.1 ? (Math.sin(t * 90) > 0 ? 1 - (t - 0.85) / 0.25 : 0.25) : 0;
    return { ...q, eyes: flick, rimless: t > 0.4 };
  },
  torn: (t: number) => smooth((t - 0.08) / 0.62) * 1.2,
  bursts: [[0.12, 'all'], [0.45, 'all']],
};

export const WF_CLIPS: Record<string, WfClip> = { idle: WF_IDLE, walk: WF_GLIDE, attack: WF_LUNGE, die: WF_DIE, reel: WF_REEL };
export function poseAt(c: WfClip, t: number): WfPose {
  return c.fn(c.loop ? ((t % c.long) + c.long) % c.long : Math.min(t, c.long));
}
