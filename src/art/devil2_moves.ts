// THE DUST DEVIL REDRAWN: ITS MOVES (art/devil2_art.ts), on the game's own moments (godot/scripts/act1/devil.gd: it weaves as it comes,
// 2.4 tiles a second; its twister, list `attack`, 5.2 s: spun up and held, in two frames at 0.867 s bursting up into a sand twister
// taller than the knight, till 4.4 s, throwing lightning at the game's places and moments, then collapsing back by 5.0 s).
//
// HOW EACH WAS MADE (How art is made 11):
//   THE REAL ACTION: a desert dust devil, a whirl of sand that tightens and speeds up as it stands (a skater pulling in her arms),
//   lifting more sand as it goes; and a storm's twister, its static flashing to the ground. ITS TWISTER'S KEY POSES: ready; SPIN-UP
//   (tighter, faster, taller, its bell blazing: the warning), held; BURST (two frames, up to twister height); THE TWISTER (wandering,
//   crackling, the lightning at its moments); COLLAPSE (its sand pouring back down into the little devil).
//   ITS DEATH (his pick, “The wind dies, the bell drops and cracks”): its spin slowing to nothing, its sand pouring down in a heap,
//   its bell dropping out, ringing once on the floor, its pink going out.
//   STRUCK (his pick, “Flickers and stutters”): its spin stalled a beat, its sand shaken, its pink flickering.
import { DV_TWIST, DV_WAIST, dvPaint, DV_CANVAS } from './devil2_art';
import type { DvPose } from './devil2_art';
import type { Light, Sprite } from '../engine/px';
import type { Px } from '../engine/px';
import { toSprite } from './kit';

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};
const TAU = Math.PI * 2;

const BASE: DvPose = {
  high: DV_WAIST.high,
  foot: DV_WAIST.foot,
  top: DV_WAIST.top,
  spun: 0,
  climbed: 0,
  streaks: 240,
  sway: 3,
  swayAt: 0,
  snake: 0,
  trail: 0,
  bellUp: 14,
  tumble: 0,
  glow: 0.8,
  fallen: 0,
  crackle: 0,
  stutter: 0,
  alive: true,
};

export interface DvClip {
  long: number;
  frames: number;
  fps: number;
  loop?: boolean;
  fn: (t: number) => DvPose;
  bolts?: boolean;
}

/** How far it has turned by `t`, its turning `w(t)` turns a second (summed in small steps). */
function turned(w: (t: number) => number, t: number): number {
  let s = 0;
  const n = Math.max(1, Math.ceil(t * 120));
  for (let i = 0; i < n; i++) s += w(((i + 0.5) / n) * t) * (t / n);
  return s;
}

// ITS STAND (the game's `idle`, 24 frames at 16 a second, 1.5 s): never still, two turns a round, its sand climbing it once, swaying,
// snaking, its bell tumbling and pulsing (every turn and climb whole, so that its round closes)
const IDLE_T = 1.5;
export const DV_IDLE: DvClip = {
  long: IDLE_T,
  frames: 24,
  fps: 16,
  loop: true,
  fn: (t: number): DvPose => {
    const k = t / IDLE_T;
    return { ...BASE, spun: 2 * k, climbed: k, swayAt: TAU * k, snake: TAU * 2 * k, tumble: 360 * k, glow: 0.8 + Math.sin(TAU * 2 * k) * 0.15 };
  },
};
// ITS WEAVE (the game's `walk`, 16 frames at 16 a second, 1 s): leant back as it travels, its top trailing, faster
export const DV_WEAVE: DvClip = {
  long: 1,
  frames: 16,
  fps: 16,
  loop: true,
  fn: (t: number): DvPose => ({ ...BASE, spun: 2 * t, climbed: t, swayAt: TAU * t, snake: TAU * 2 * t, sway: 2, trail: 6 + Math.sin(TAU * t) * 1.5, tumble: 360 * t, glow: 0.85 }),
};

// ITS TWISTER (the game's `attack`, 157 frames at 30 a second)
export const TWIST = { s0: 24 / 30, hit: 26 / 30, until: 4.4, down: 5.0, long: 157 / 30 } as const;
function grownAt(t: number): number {
  if (t <= TWIST.s0) return 0;
  if (t < TWIST.hit) return 0.12 + 0.88 * ((t - TWIST.s0) / (TWIST.hit - TWIST.s0)) ** 0.8;
  if (t < TWIST.until) return 1;
  if (t < TWIST.down) return 1 - smooth((t - TWIST.until) / (TWIST.down - TWIST.until));
  return 0;
}
const spinUp = (t: number): number => smooth(t / TWIST.s0) * (t < TWIST.hit ? 1 : 0);
const twistW = (t: number): number => {
  const g = grownAt(t);
  return lerp(1.33 + spinUp(t) * 2.2, 2.4, g);
};
const twistC = (t: number): number => lerp(0.67 + spinUp(t) * 0.8, 1.2, grownAt(t));
export const DV_TWISTER: DvClip = {
  long: TWIST.long,
  frames: 157,
  fps: 30,
  fn: (t: number): DvPose => {
    const g = grownAt(t);
    const up = spinUp(t);
    const wander = Math.sin(t * 2.1) * 0.6;
    return {
      ...BASE,
      high: lerp(DV_WAIST.high * (1 + up * 0.25), DV_TWIST.high, g),
      foot: lerp(DV_WAIST.foot * (1 - up * 0.3), DV_TWIST.foot, g),
      top: lerp(DV_WAIST.top * (1 - up * 0.25), DV_TWIST.top, g),
      streaks: Math.round(lerp(240, 600, g)),
      spun: turned(twistW, t),
      climbed: turned(twistC, t),
      sway: lerp(3 - up * 1.5, 12, g),
      swayAt: t * 1.7 + wander,
      snake: t * 5,
      bellUp: lerp(14 + up * 3, 40, g),
      tumble: turned((x) => 240 + spinUp(x) * 400, t),
      glow: lerp(0.8 + up * 0.7, 1.25, g),
      crackle: Math.max(up * 0.35, g),
    };
  },
  bolts: true,
};

// STRUCK (the game's `reel`, 15 frames at 30 a second): its spin stalled a beat, its sand shaken, its pink flickering
export const DV_REEL: DvClip = {
  long: 0.5,
  frames: 15,
  fps: 30,
  fn: (t: number): DvPose => {
    const st = 1 - smooth(t / 0.5);
    const spun = t < 0.15 ? 0 : (t - 0.15) * 1.33 * 1.3;
    return { ...BASE, spun, climbed: t * 0.67, stutter: st, trail: -4 * st, glow: Math.floor(t * 30) % 2 === 0 && t < 0.3 ? 0.1 : 0.8 };
  },
};

// ITS DEATH (the game's `die`, 43 frames at 30 a second): the wind dying, its sand pouring down in a heap, its bell dropping out,
// ringing once, going out
export const DV_DIE: DvClip = {
  long: 43 / 30,
  frames: 43,
  fps: 30,
  fn: (t: number): DvPose => {
    const slow = (x: number): number => 1.33 * Math.max(0, 1 - x / 0.8);
    const fall = clamp01((t - 0.2) / 0.35);
    const lies = t >= 0.55;
    const bounce = lies ? Math.max(0, Math.sin(clamp01((t - 0.55) / 0.14) * Math.PI)) * 2 : 0;
    const glow = t < 0.6 ? 0.8 : t < 0.7 ? 1.3 : Math.max(0, 1.3 * (1 - (t - 0.7) / 0.3));
    return {
      ...BASE,
      spun: turned(slow, t),
      climbed: t * 0.4,
      high: DV_WAIST.high * (1 - 0.4 * smooth(t / 0.9)),
      fallen: smooth((t - 0.15) / 0.75),
      sway: 3 * (1 - t),
      bellUp: lies ? 2.6 : lerp(14, 2.6, fall * fall),
      bellDown: lies ? { at: [3, 1, 2.6 + bounce], ring: clamp01((t - 0.6) / 0.4) } : undefined,
      tumble: lies ? 100 : 60 + fall * 200,
      glow,
      alive: t < 1.0,
    };
  },
};

export const DV_CLIPS: Record<string, DvClip> = { idle: DV_IDLE, walk: DV_WEAVE, attack: DV_TWISTER, die: DV_DIE, reel: DV_REEL };
export const DV_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];
export const DV_AURA: Light = { x: DV_CANVAS.ax, y: DV_CANVAS.ay - 14, r: 26, color: '#ff3a78', a: 0.08 };
export function poseAt(c: DvClip, t: number): DvPose {
  return c.fn(c.loop ? ((t % c.long) + c.long) % c.long : Math.min(t, c.long));
}
export function dvPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const c = DV_CLIPS[which];
  const t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps);
  return dvPaint(poseAt(c, t), 45 + DV_SIDES[v].turn, t, !!c.bolts);
}
export function dvSprite(which: string, i: number, v: number): Sprite {
  const f = dvPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, DV_AURA, DV_CANVAS.ax, DV_CANVAS.ay);
}
