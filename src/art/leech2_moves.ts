// THE BOG LEECH REDRAWN: ITS MOVES (art/leech2_sculpt.ts), on the game's own moments (godot/scripts/act1/leech.gd: its slither, 2.4
// tiles a second; its leap and latch, list `attack`: reared and quivering, from 0.5 s springing, carried along its line so that its
// mouth comes down on him, biting at 0.633 s; then holding on, its mouth on him 0.92 tiles before where it hangs, its picture
// clinging and swelling, then swelling and easing back over 1.05 to 1.233 s for as long as it holds on; letting go (and dropping fat)
// from 1.25 s, down by 1.4 s).
//
// HOW EACH WAS MADE (How art is made 11):
//   ITS SLITHER. THE REAL ACTION: a leech swimming over mud, a wave running back along it side to side, its head held up.
//   ITS LEAP AND LATCH. THE REAL ACTION: a leech rearing up off its tail sucker, swaying, quivering, then flinging itself at a passing
//   leg, its mouth clamping on; hanging from it, drinking, swelling. THE TARGET: the hero's thigh, 0.92 tiles before it and as high as
//   his hip. THE KEY POSES: ready; REAR (its front two thirds up off the ground, its mouth opening on its jaws), QUIVERING, held;
//   SPRING (two frames, stretched straight at him); CLAMP (its mouth shut on him, at the game's moment); HANG (its body slung from its
//   mouth to the ground, swelling and flushing as it drinks: a gulp that loops); LET GO (fat, dropping); DOWN (a flop onto the mud).
import type { V3 } from './skeleton';
import { LONG, TILE3 } from './leech2_sculpt';
import type { LcPose } from './leech2_sculpt';

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};
const N = 9;

/** Its shape on the ground: stretched `stretch`, a wave `amp` across it of `waves` lengths run back by `ph`, its front lifted `rear`
 *  (and how much of it), swayed `sway` aside, curled `curl` (its ends drawn round toward each other, as it writhes). */
export interface Shape {
  ahead: number;
  stretch: number;
  amp: number;
  waves: number;
  ph: number;
  rear: number;
  rearFrom: number;
  sway: number;
  curl: number;
}
export const LYING: Shape = { ahead: 0, stretch: 1, amp: 2.2, waves: 0.8, ph: 0, rear: 3, rearFrom: 0.7, sway: 0, curl: 0 };
export function spineOf(S: Shape): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < N; i++) {
    const s = i / (N - 1);
    let f = -LONG / 2 + s * LONG * S.stretch + S.ahead;
    let l = S.amp * Math.sin(Math.PI * 2 * (s * S.waves) - S.ph) * (0.35 + 0.65 * s);
    const r = clamp01((s - S.rearFrom) / (1 - S.rearFrom || 1));
    const u = S.rear * r * r + 0.0;
    l += S.sway * r * r;
    if (S.curl) {
      // (curled round: bent along a circle, its ends drawn in)
      const R = LONG / (Math.PI * 2 * Math.max(0.05, S.curl));
      const a = (s - 0.5) * (LONG / R);
      f = Math.sin(a) * R + S.ahead;
      l = l * (1 - S.curl) + (R - Math.cos(a) * R) * Math.min(1, S.curl * 2) - R * 0.5 * Math.min(1, S.curl * 2);
    }
    out.push([f, l, u]);
  }
  return out;
}
/** Its body slung from its mouth at `to` back down to its tail at `from` on the ground, sagging between (a hanging rope). */
export function hanging(from: V3, to: V3, sag: number): V3[] {
  const pts: V3[] = [];
  const c1: V3 = [from[0] + 10, from[1], from[2]];
  const c2: V3 = [to[0] - 6, to[1], to[2] - sag];
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1);
    const a = (1 - k) ** 3;
    const b = 3 * (1 - k) ** 2 * k;
    const c = 3 * (1 - k) * k * k;
    const d = k ** 3;
    pts.push([0, 1, 2].map((j) => from[j] * a + c1[j] * b + c2[j] * c + to[j] * d) as unknown as V3);
  }
  return pts;
}
function mixSpine(a: readonly V3[], b: readonly V3[], k: number): V3[] {
  return a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k), lerp(p[2], b[i][2], k)] as V3);
}
function shaped(S: Shape, rest: Partial<LcPose> = {}): LcPose {
  return { spine: spineOf(S), girth: 1, flush: 0, mouth: 0.1, eyes: 1, ...rest };
}

export interface LcClip {
  long: number;
  frames: number;
  fps: number;
  loop?: boolean;
  fn: (t: number) => LcPose;
  strikes?: readonly (readonly [number, number])[];
  carry?: (t: number) => number;
  /** Its bite (a few drops off where its mouth clamps), its fall (mud thrown up), its death (a little blood). */
  bite?: number;
  drop?: number;
  bleed?: number;
}

// ITS REST (the game's `idle`, 16 frames at 10 a second, 1.6 s): lying in the mud, a slow wave of its muscles running back along it,
// its head up and searching, side to side, its mouth puckering
export const LC_IDLE: LcClip = {
  long: 1.6,
  frames: 16,
  fps: 10,
  loop: true,
  fn: (t: number): LcPose => {
    const a = (t / 1.6) * Math.PI * 2;
    return shaped({ ...LYING, ph: a, amp: 1.6, stretch: 1 + Math.sin(a) * 0.04, rear: 4 + Math.sin(a * 2) * 1.2, sway: Math.sin(a) * 3.5 }, { mouth: 0.1 + Math.max(0, Math.sin(a * 2)) * 0.25 });
  },
};
// ITS SLITHER (the game's `walk`, 8 frames at 30 a second, its round a fifteenth of a second... drawn as one wave a round)
export const LC_SLITHER: LcClip = {
  long: 8 / 30,
  frames: 8,
  fps: 30,
  loop: true,
  fn: (t: number): LcPose => {
    const a = (t / (8 / 30)) * Math.PI * 2;
    return shaped({ ...LYING, ph: a, amp: 4.2, waves: 1.1, rear: 3.2, stretch: 1.04 });
  },
  carry: (t: number) => 2.4 * TILE3 * t,
};

// ITS LEAP AND LATCH (the game's `attack`, 58 frames at 30 a second)
export const LATCH = { spring: 0.5, hit: 19 / 30, loop: [1.05, 1.233] as const, letGo: 1.25, land: 1.4, long: 58 / 30, reach: 0.92 * TILE3, high: 23 } as const;
/** How far the game carries it along its line as it springs (its own lengths): so that its mouth comes down on him. */
function springCarry(t: number): number {
  return t <= LATCH.spring ? 0 : t >= LATCH.hit ? 0 : 0;
}
const REAR: Shape = { ...LYING, ahead: -4, rear: 17, rearFrom: 0.38, amp: 2.6, waves: 0.6, ph: 1.2, stretch: 0.92 };
const MOUTH_AT: V3 = [LATCH.reach, 0, LATCH.high];
const TAIL_AT: V3 = [-2, 0, 0];
function hangPose(girth: number, flush: number, gulp: number): LcPose {
  return { spine: hanging(TAIL_AT, MOUTH_AT, 7 + gulp * 2), girth: girth + gulp * 0.08, flush, mouth: 0, eyes: 1 };
}
export const LC_LATCH: LcClip = {
  long: LATCH.long,
  frames: 58,
  fps: 30,
  fn: (t: number): LcPose => {
    const rest = LC_IDLE.fn(0);
    if (t < 0.3) {
      const k = smooth(t / 0.3);
      return { ...rest, spine: mixSpine(rest.spine, spineOf(REAR), k), mouth: lerp(0.1, 0.8, k) };
    }
    if (t < LATCH.spring) {
      // (reared, quivering, swaying)
      const q = Math.sin(t * 80) * 0.6;
      return shaped({ ...REAR, sway: q * 2, rear: REAR.rear + q }, { mouth: 0.8 + Math.sin(t * 40) * 0.1 });
    }
    if (t < LATCH.hit) {
      // SPRING: stretched straight at him, its mouth wide, clamping as it lands
      const k = (t - LATCH.spring) / (LATCH.hit - LATCH.spring);
      const straight: V3[] = Array.from({ length: N }, (_, i) => {
        const s = i / (N - 1);
        return [lerp(TAIL_AT[0] + 2, MOUTH_AT[0], s), 0, lerp(2, MOUTH_AT[2], s * s)] as V3;
      });
      return { spine: mixSpine(spineOf(REAR), straight, smooth(k * 1.3)), girth: 0.92, flush: 0, mouth: k < 0.85 ? 1 : 0, eyes: 1 };
    }
    if (t < LATCH.loop[0]) {
      // HANG: clinging, swelling, flushing as it drinks
      const k = smooth((t - LATCH.hit) / (LATCH.loop[0] - LATCH.hit));
      return hangPose(lerp(0.95, 1.3, k), lerp(0, 0.7, k), 0);
    }
    if (t < LATCH.loop[1] + 1e-6) {
      // (its gulp: swelling and easing back, a loop the game plays for as long as it holds on)
      const k = (t - LATCH.loop[0]) / (LATCH.loop[1] - LATCH.loop[0]);
      return hangPose(1.3, 0.7, Math.sin(Math.PI * k));
    }
    if (t < LATCH.land) {
      // LET GO: fat, dropping off him
      const k = smooth((t - LATCH.letGo) / (LATCH.land - LATCH.letGo));
      const lying = spineOf({ ...LYING, ahead: 10, rear: 1, amp: 3, ph: 2 });
      return { spine: mixSpine(hanging(TAIL_AT, MOUTH_AT, 7), lying, k), girth: 1.32, flush: 0.7, mouth: 0.3, eyes: 1 };
    }
    // DOWN: flopped onto the mud, then easing back to its rest, its fat going down
    const k = smooth((t - LATCH.land) / (LATCH.long - LATCH.land));
    const flop = Math.sin(Math.min(1, (t - LATCH.land) / 0.18) * Math.PI) * 0.06;
    const lying = spineOf({ ...LYING, ahead: lerp(10, 0, k), rear: lerp(1, 4, k), amp: lerp(3, 1.6, k), ph: 2 });
    return { spine: lying, girth: lerp(1.32, 1, k) - flop, flush: lerp(0.7, 0, k), mouth: lerp(0.3, 0.1, k), eyes: 1 };
  },
  strikes: [[LATCH.spring, LATCH.hit]],
  carry: springCarry,
  bite: LATCH.hit,
  drop: LATCH.land,
};

// STRUCK (the game's `reel`, 12 frames at 30 a second): its front flung back and curling, its body bunching
export const LC_REEL: LcClip = {
  long: 0.4,
  frames: 12,
  fps: 30,
  fn: (t: number): LcPose => {
    const k = Math.sin(Math.min(1, t / 0.4) * Math.PI);
    return shaped({ ...LYING, rear: 4 + k * 7, rearFrom: 0.6, curl: k * 0.25, stretch: 1 - k * 0.15, ahead: -k * 3 }, { mouth: 0.1 + k * 0.6 });
  },
};

// ITS DEATH (the game's `die`, 21 frames at 20 a second): writhing, curling round, a little of the blood it drank let out, then
// shrivelling flat, its eyes out
export const LC_DIE: LcClip = {
  long: 21 / 20,
  frames: 21,
  fps: 20,
  fn: (t: number): LcPose => {
    const w = Math.sin(Math.min(1, t / 0.5) * Math.PI * 3);
    const k = smooth((t - 0.45) / 0.5);
    return {
      ...shaped({ ...LYING, rear: (1 - k) * (6 + w * 4), rearFrom: 0.5, curl: 0.2 + 0.35 * smooth(t / 0.4) * (1 - k * 0.4), sway: w * 5 * (1 - k), amp: 2 }),
      girth: lerp(1, 0.72, k),
      mouth: lerp(0.7, 0.2, k),
      eyes: t < 0.6 ? 1 : 0,
      rimless: t > 0.8,
    };
  },
  bleed: 0.3,
};

export const LC_CLIPS: Record<string, LcClip> = { idle: LC_IDLE, walk: LC_SLITHER, attack: LC_LATCH, die: LC_DIE, reel: LC_REEL };
export function poseAt(c: LcClip, t: number): LcPose {
  return c.fn(c.loop ? ((t % c.long) + c.long) % c.long : Math.min(t, c.long));
}
