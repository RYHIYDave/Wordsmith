// THE DUST DEVILS OF THE OPEN DUNES (small): the canyon's dust devil redrawn (art/devil2_art.ts: a whirl of sand with a cult bell burning
// pink at its heart) in the dunes' own colours: its far side the deep plum of a dune's shade, its near side whipped cream-bright, so
// that it stands off the sand it is made of. Bigger than the canyon's, a wide-mouthed top, and it does not lash: IT RUNS STRAIGHT
// THROUGH, foot first, its top dragged behind, and spins the hero round inside it.
import type { Px } from '../engine/px';
import { DV_CANVAS, DV_WAIST, dvPaint } from './devil2_art';
import type { DvPose, DvSkin } from './devil2_art';
import { project } from './skeleton';
import { Fig, SAND, hash } from './desert_kit';
import type { Canvas } from './desert_kit';

export const DD_CANVAS: Canvas = DV_CANVAS;
const DUNE: DvSkin = {
  dust: ['#24163a', '#46305a', '#7c5068', '#ecc488', '#fff6d8'],
  deep: ['#1c1230', '#2a1c42', '#3e2a56', '#543a66', '#6e4c70'],
  grit: ['#2a1c42', '#5a4460', '#f4d69a', '#fff2cc'],
};
export const DD_STAND: DvPose = {
  high: DV_WAIST.high * 1.95, foot: 3.4, top: 21, spun: 0.2, climbed: 0.3, streaks: 1000, sway: 5, swayAt: 2.4, snake: 0.6, trail: 0,
  bellUp: 27, tumble: 24, glow: 1.15, fallen: 0, crackle: 0, stutter: 0, alive: true,
};
/** RUNNING THROUGH HIM: swollen half as big again, laid over by its speed. */
export const DD_THROUGH: DvPose = {
  ...DD_STAND, high: 88, foot: 11, top: 33, streaks: 1700, sway: 4, trail: 26, bellUp: 74, tumble: 70, glow: 1.5, spun: 0.6,
};
export function dustDevil(yaw: number, pose: Partial<DvPose> = {}, layers = false, wake = 0): { px: Px; far?: Px } {
  const d = dvPaint({ ...DD_STAND, ...pose }, yaw, 0.4, false, 'front', { ...DUNE, layers });
  // (WHERE IT HAS RUN: a wake of torn-up sand lying back along its way, widening)
  if (wake > 0) {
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
