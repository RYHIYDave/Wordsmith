// THE DUST DEVILS OF THE OPEN DUNES (small): the canyon's dust devil redrawn (art/devil2_art.ts: a whirl of sand with a cult bell burning
// pink at its heart) in the dunes' own colours: its far side the deep plum of a dune's shade, its near side whipped with only a
// glint of cream, so that it stands off the sand it is made of. Bigger than the canyon's, a wide-mouthed top, and it does not lash: IT
// RUNS STRAIGHT THROUGH, laid over into its run, and spins the hero round inside it. It is never still.
import type { Px } from '../engine/px';
import { DV_CANVAS, DV_WAIST, dvPaint } from './devil2_art';
import type { DvPose, DvSkin } from './devil2_art';
import { project } from './skeleton';
import type { V3 } from './skeleton';
import { Fig, SAND, TAU, clamp01, easeIn, easeOut, hash, keyed, linear, smooth } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';

export const DD_CANVAS: Canvas = DV_CANVAS;
const DUNE: DvSkin = {
  // (plum through and through, cream only where the light strikes it: any more and it sinks into lit sand)
  dust: ['#1e1234', '#33204a', '#523460', '#7e4e70', '#cc8e84'],
  deep: ['#150c28', '#201436', '#30204a', '#43305c', '#5a4068'],
  grit: ['#201436', '#3e2a52', '#8c5f68', '#ffe6b0'],
};
export interface DdPose extends DvPose {
  /** How far back the sand it has torn up lies behind it. */
  wake: number;
}
export const DD_STAND: DdPose = {
  high: DV_WAIST.high * 1.95, foot: 3.4, top: 21, spun: 0, climbed: 0, streaks: 1000, sway: 5, swayAt: 0, snake: 0, trail: 0,
  bellUp: 27, tumble: 0, glow: 1.15, fallen: 0, crackle: 0, stutter: 0, alive: true, wake: 0,
};
/** RUNNING THROUGH HIM: swollen half as big again, laid over FORWARD into its run. */
export const DD_THROUGH: DdPose = { ...DD_STAND, high: 88, foot: 11, top: 33, streaks: 1700, sway: 4, trail: -30, bellUp: 70, glow: 1.5, wake: 95 };

/** Where its middle is at a height, and the front of its mouth (what it strikes with); its heart. */
const mid = (Q: DdPose, u: number): V3 => { const k = u / Q.high; return [Math.cos(Q.swayAt) * Q.sway * k * k - Q.trail * k, Math.sin(Q.swayAt) * Q.sway * k * k, u]; };
export const ddFront = (Q: DdPose): V3 => { const m = mid(Q, Q.high * 0.62); return [m[0] + Q.foot + (Q.top - Q.foot) * 0.62 ** 1.6, m[1], m[2]]; };
export const ddHeart = (Q: DdPose): V3 => mid(Q, Q.bellUp);

export function dustDevil(yaw: number, pose: Partial<DdPose> = {}, layers = false): { px: Px; far?: Px } {
  const Q = { ...DD_STAND, ...pose };
  const wake = Q.wake;
  const d = dvPaint(Q, yaw, Q.spun * 0.6, false, 'front', { ...DUNE, layers });
  // (WHERE IT HAS RUN: a wake of torn-up sand lying back along its way, widening)
  if (wake > 1) {
    const g = new Fig(yaw);
    const px = d.far ?? d.px;
    for (let i = 0; i < wake * 14; i++) {
      const k = hash(i, 1, 51) ** 1.3;
      const q = project(g.W([-6 - k * wake, (hash(i, 2, 51) - 0.5) * (14 + k * 30), hash(i, 3, 51) ** 2 * (20 * (1 - k) + 3)]), 'front');
      const long = 2 + Math.round(hash(i, 4, 51) * 6 * (1 - k * 0.5));
      const c = parseInt([SAND[0], SAND[1], SAND[4], SAND[3]][Math.floor(hash(i, 5, 51) * 4)].slice(1), 16);
      const e = project(g.W([-1, 0, 0]), 'front');
      const n = Math.hypot(e[0], e[1]) || 1;
      if (hash(i, 6, 51) < k * 0.6) continue;
      for (let j = 0; j < long; j++) {
        const X = Math.round(DD_CANVAS.ax + q[0] + (e[0] / n) * j);
        const Y = Math.round(DD_CANVAS.ay + q[1] + (e[1] / n) * j);
        if (X < 1 || Y < 1 || X >= px.w - 1 || Y >= px.h - 1 || px.d[(Y * px.w + X) * 4 + 3]) continue;
        px.d.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], (Y * px.w + X) * 4);
      }
    }
  }
  return d;
}

// ------------------------------------------------------------------------------------------------ ITS MOVES
const STAND: Clip<DdPose> = {
  frames: 36, loop: true,
  carry: (f) => { const a = (f / 36) * TAU; return [Math.sin(a) * 7, (1 - Math.cos(a)) * 5]; },
  pose: (f) => { const k = f / 36; return { ...DD_STAND, spun: 3 * k, climbed: 2 * k, swayAt: TAU * k, snake: TAU * 2 * k, tumble: 360 * k, glow: 1.1 + Math.sin(TAU * 2 * k) * 0.15 }; },
};
export const DD_PACE = 3.2 * 39.19 / 30;
const LEAN: Clip<DdPose> = {
  frames: 20, loop: true,
  carry: (f) => [f * DD_PACE, Math.sin((f / 20) * TAU) * 5],
  pose: (f) => { const k = f / 20; return { ...DD_STAND, trail: -17 - Math.sin(TAU * k) * 2, spun: 2 * k, climbed: k, swayAt: TAU * k, sway: 3, snake: TAU * 2 * k, tumble: 360 * k, wake: 40 }; },
};
/** THE SWEEP, 60 frames: it draws itself back, up and thin, screaming tight; then it is through him in two (frame 22) and does not stop: one
 *  long tearing sweep, him inside it, till it has run itself out. */
export const DD_HIT = 22;
const GO = keyed({ x: 0 }, [[0, { x: 0 }], [14, { x: -12 }], [20, { x: -14 }], [21, { x: 22 }, linear], [22, { x: 62 }, linear], [48, { x: 232 }, (k) => 1 - (1 - k) ** 1.9], [60, { x: 240 }, easeOut]]);
const SWEEP: Clip<DdPose> = {
  frames: 60, hit: DD_HIT,
  carry: (f) => [GO(f).x, 0],
  pose: (() => {
    const b = keyed<DdPose>(DD_STAND, [
      [0, {}], [14, { high: 84, foot: 2.2, top: 13, trail: 26, bellUp: 52, glow: 1.5, sway: 2 }], [20, { trail: 30, high: 88, top: 12 }],
      [21, { ...DD_THROUGH, trail: -14, wake: 30 }, linear], [22, { ...DD_THROUGH }, linear], [26, { trail: -36 }], [40, { trail: -26, wake: 90 }], [60, { ...DD_STAND }],
    ]);
    return (f) => {
      const q = b(f);
      const turns = f < 20 ? f * 0.1 + (f * f) / 400 : 3 + (f - 20) * 0.17;
      return { ...q, streaks: Math.round(q.streaks), spun: turns, climbed: f / 22, swayAt: f * 0.4, snake: f * 0.5, tumble: f * 21 };
    };
  })(),
};
const HURT: Clip<DdPose> = {
  frames: 14,
  pose: (f) => { const s = 1 - smooth(f / 14); return { ...DD_STAND, spun: f < 4 ? 0 : (f - 4) * 0.07, climbed: f / 40, stutter: s, trail: 22 * s * Math.cos(f * 0.5), top: 21 + 9 * s, high: 60 - 16 * s, glow: f % 2 === 0 && f < 9 ? 0.1 : 1.1 }; },
};
/** ITS DEATH, 44 frames: the wind dies: it slows, its sand pours down in a heap, the bell drops out of it, rings once and goes out. */
const DIE: Clip<DdPose> = {
  frames: 44,
  pose: (f) => {
    const t = f / 30;
    const k = clamp01((t - 0.2) / 0.35);
    const lies = t >= 0.55;
    const hop = lies ? Math.max(0, Math.sin(clamp01((t - 0.55) / 0.16) * Math.PI)) * 5 : 0;
    return {
      ...DD_STAND, spun: 1.1 * (1 - (1 - clamp01(t / 0.8)) ** 2) * 0.8, climbed: t * 0.4, high: 60 * (1 - 0.4 * smooth(t / 0.9)), top: 21 + 8 * smooth(t / 0.5), fallen: smooth((t - 0.12) / 0.7), sway: 5 * (1 - clamp01(t)),
      bellUp: lies ? 2.6 : 27 + (2.6 - 27) * easeIn(k), bellDown: lies ? { at: [3, 1, 2.6 + hop], ring: clamp01((t - 0.6) / 0.4) } : undefined, tumble: lies ? 100 : 60 + k * 240,
      glow: t < 0.6 ? 1.1 : t < 0.72 ? 1.5 : Math.max(0, 1.5 * (1 - (t - 0.72) / 0.35)), alive: t < 1.0,
    };
  },
};
export const DD_CLIPS = { stand: STAND, walk: LEAN, attack: SWEEP, hurt: HURT, die: DIE };
