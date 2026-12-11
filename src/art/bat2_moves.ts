// THE CAVE BAT REDRAWN: ITS MOVES (art/bat2_sculpt.ts). Its wings beat as a bat's do (Movement 4 and 5: slick, everything following):
// the DOWNSTROKE its wings out full and driven down and forward, its body lifted by it; the UPSTROKE its wings half folded at the wrist
// and drawn up and back, their tips trailing; the outer half of each wing lagging its inner. A flier: its feet never touch the floor
// (Movement 8's exception).
//
// HOW EACH WAS MADE (How art is made 11):
//   ITS BITE (the game's `attack` list for it: 17 frames at 30 a second; its wind-up 0.22 s, the bite at its end: floor 1's defs).
//   THE REAL ACTION: a vampire bat's strike, reared up and back on a great beat of its wings, then thrown forward and down at its prey,
//   jaws open, snapping shut on it. THE TARGET: the hero's neck and shoulder, a short lunge before it. THE KEY POSES: hover; REAR (its
//   wings high and back, its head thrown back, its jaws opening); STRIKE (two frames, a downstroke driving it forward); BITE (its jaws
//   shut, at the game's moment); RECOIL (pushed off back and up); hover.
//   ITS DEATH (the game's `die`, 17 frames at 20 a second): struck rigid, its wings flung up; dropping, tumbling over, its wings
//   crumpling; on its back on the floor, bouncing once, its wings splayed, a last twitch, its eyes out.

import type { V3 } from './skeleton';
import { BT_STAND, WING_MID } from './bat2_sculpt';
import type { BtPose, WingPose } from './bat2_sculpt';

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};
const wingLerp = (a: WingPose, b: WingPose, k: number): WingPose => ({ elev: lerp(a.elev, b.elev, k), sweep: lerp(a.sweep, b.sweep, k), fold: lerp(a.fold, b.fold, k), lag: lerp(a.lag, b.lag, k) });

/** A WINGBEAT at a moment of it (`p` 0 to 1, 0 at the top of its stroke): down (`down` of the round) and back up. `big` how far. */
export function beat(p: number, down = 0.5, big = 1): WingPose {
  const q = ((p % 1) + 1) % 1;
  const top = 58 * big;
  const bottom = -48 * big;
  if (q < down) {
    // (down: out full, driven down and a little forward; its tips lagging above)
    const k = smooth(q / down);
    return { elev: lerp(top, bottom, k), sweep: lerp(-12, 16, k), fold: 0.06 + 0.1 * Math.sin(Math.PI * k) * 0, lag: 16 * Math.sin(Math.PI * k) * big };
  }
  // (up: half folded at the wrist, drawn up and back; its tips trailing below)
  const k = smooth((q - down) / (1 - down));
  return { elev: lerp(bottom, top, k), sweep: lerp(16, -12, k), fold: 0.06 + 0.5 * Math.sin(Math.PI * k) * big, lag: -22 * Math.sin(Math.PI * k) * big };
}

export interface BtClip {
  long: number;
  frames: number;
  fps: number;
  loop?: boolean;
  fn: (t: number) => BtPose;
  /** Its strike's frames (their smear), and the moment it bites. */
  strikes?: readonly (readonly [number, number])[];
  bite?: number;
  /** The moment it hits the floor, dying. */
  lands?: number;
}

/** Its body lifted by each downstroke and sinking on the upstroke. */
const lift = (p: number, h: number): number => Math.sin(((p % 1) - 0.12) * Math.PI * 2) * h;

// ITS HOVER (the game's `idle`, 12 frames at 20 a second): one full beat, its body pitched up as a hovering bat's, bobbing with it
export const BT_IDLE: BtClip = {
  long: 0.6,
  frames: 12,
  fps: 20,
  loop: true,
  fn: (t: number): BtPose => {
    const p = t / 0.6;
    const w = beat(p, 0.5, 1);
    return { ...BT_STAND, body: [0, 0, 30 + lift(p, 2.2)], pitch: 10 + Math.sin(p * Math.PI * 2) * 4, headUp: -4 - Math.sin(p * Math.PI * 2) * 3, wingL: w, wingR: w, legs: 0.45 };
  },
};
// ITS FLIGHT (the game's `walk`, 8 frames at 16 a second): a beat a round, harder and quicker down, its body levelled out flying
export const BT_FLY: BtClip = {
  long: 0.5,
  frames: 8,
  fps: 16,
  loop: true,
  fn: (t: number): BtPose => {
    const p = t / 0.5;
    const w = beat(p, 0.42, 1.08);
    return { ...BT_STAND, body: [0, 0, 29 + lift(p, 2.6)], pitch: 6 + Math.sin(p * Math.PI * 2) * 5, headUp: -2, wingL: w, wingR: w, legs: 0.1 };
  },
};

// ITS BITE
export const BITE = { hit: 0.22, long: 17 / 30 } as const;
type Key = { t: number; q: Partial<BtPose>; w?: WingPose };
const BITE_KEYS: readonly Key[] = [
  { t: 0, q: {}, w: beat(0.25) },
  // REAR: up and back on a great upstroke, its head thrown back, its jaws opening
  { t: 0.13, q: { body: [-4, 0, 36], pitch: 48, headUp: 22, jaw: 0.75, legs: 0.7 }, w: { elev: 78, sweep: -24, fold: 0.22, lag: -12 } },
  // STRIKE (a downstroke driving it forward and down) and BITE, its jaws snapped shut on the hero
  { t: 0.17, q: { body: [-1, 0, 35], pitch: 30, headUp: 10, jaw: 1 }, w: { elev: 66, sweep: -20, fold: 0.1, lag: 14 } },
  { t: BITE.hit, q: { body: [15, 0, 27], pitch: -18, headUp: -4, jaw: 0.05, legs: 0.2 }, w: { elev: -42, sweep: 22, fold: 0.06, lag: 18 } },
  // RECOIL: pushed off back and up
  { t: 0.34, q: { body: [6, 0, 31], pitch: 18, headUp: -8, jaw: 0.3, legs: 0.5 }, w: { elev: 50, sweep: -10, fold: 0.48, lag: -18 } },
  { t: 0.45, q: { body: [2, 0, 30], pitch: 14, jaw: 0.15 }, w: { elev: -30, sweep: 12, fold: 0.06, lag: 12 } },
  { t: BITE.long, q: { body: [0, 0, 30 + lift(0.25, 2.2)], pitch: 10, headUp: -4, jaw: 0.1, legs: 0.45 }, w: beat(0.25) },
];
function keyed(keys: readonly Key[], t: number, from: BtPose): BtPose {
  // (each key a whole pose: what a key does not say, the key before says)
  const whole: { t: number; q: BtPose; w: WingPose }[] = [];
  let q = from;
  let w = from.wingL;
  for (const k of keys) {
    q = { ...q, ...k.q };
    w = k.w ?? w;
    whole.push({ t: k.t, q, w });
  }
  let i = 1;
  while (i < whole.length - 1 && t > whole[i].t) i++;
  const a = whole[i - 1];
  const b = whole[i];
  const k = smooth((t - a.t) / (b.t - a.t || 1));
  const wing = wingLerp(a.w, b.w, k);
  return {
    ...a.q,
    body: lerp3(a.q.body, b.q.body, k),
    pitch: lerp(a.q.pitch, b.q.pitch, k),
    roll: lerp(a.q.roll, b.q.roll, k),
    turn: lerp(a.q.turn, b.q.turn, k),
    headUp: lerp(a.q.headUp, b.q.headUp, k),
    jaw: lerp(a.q.jaw, b.q.jaw, k),
    legs: lerp(a.q.legs, b.q.legs, k),
    eyes: lerp(a.q.eyes, b.q.eyes, k),
    wingL: wing,
    wingR: wing,
    rimless: k >= 1 ? b.q.rimless : a.q.rimless,
  };
}
export const BT_BITE: BtClip = {
  long: BITE.long,
  frames: 17,
  fps: 30,
  fn: (t: number) => keyed(BITE_KEYS, t, BT_IDLE.fn(0.15)),
  strikes: [[0.17, BITE.hit]],
  bite: BITE.hit,
};

// ITS DEATH
const LANDS = 0.5;
const DIE_KEYS: readonly Key[] = [
  { t: 0, q: {}, w: beat(0.25) },
  // (struck rigid, its wings flung up, its head back, its jaws wide)
  { t: 0.1, q: { body: [-3, 0, 33], pitch: 40, headUp: 26, jaw: 1, legs: 1 }, w: { elev: 84, sweep: -18, fold: 0.15, lag: 10 } },
  // (dropping, tumbling over onto its back, its wings crumpling)
  { t: 0.3, q: { body: [-6, 0, 17], pitch: -10, roll: 110, headUp: 10, jaw: 0.8, legs: 0.8 }, w: { elev: 30, sweep: 10, fold: 0.6, lag: -30 } },
  { t: LANDS, q: { body: [-8, 0, 4.2], pitch: -6, roll: 180, headUp: -6, jaw: 0.7, legs: 0.6 }, w: { elev: -6, sweep: 8, fold: 0.35, lag: -8 } },
  // (a bounce; down again, its wings splayed on the floor)
  { t: 0.58, q: { body: [-8.6, 0, 6.6], pitch: -4, roll: 186 }, w: { elev: 8, sweep: 6, fold: 0.42, lag: 4 } },
  { t: 0.66, q: { body: [-9, 0, 4.2], pitch: -6, roll: 180 }, w: { elev: -8, sweep: 10, fold: 0.3, lag: -6 } },
  // (a last twitch; its eyes out)
  { t: 0.74, q: { legs: 0.95, jaw: 0.9 }, w: { elev: -2, sweep: 12, fold: 0.36, lag: -2 } },
  { t: 0.8, q: { legs: 0.6, jaw: 0.6, eyes: 0, rimless: true }, w: { elev: -8, sweep: 10, fold: 0.3, lag: -6 } },
  { t: 17 / 20, q: {}, w: { elev: -8, sweep: 10, fold: 0.3, lag: -6 } },
];
export const BT_DIE: BtClip = {
  long: 17 / 20,
  frames: 17,
  fps: 20,
  fn: (t: number) => keyed(DIE_KEYS, t, BT_IDLE.fn(0.15)),
  lands: LANDS,
};

export const BT_CLIPS: Record<string, BtClip> = {
  idle: BT_IDLE,
  walk: BT_FLY,
  attack: BT_BITE,
  die: BT_DIE,
};
export function poseAt(c: BtClip, t: number): BtPose {
  return c.fn(c.loop ? t % c.long : Math.min(t, c.long));
}
void WING_MID;
