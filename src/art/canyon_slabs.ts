// WHAT THE SANDSTONE GOLEM BRINGS DOWN: six slabs of the canyon's wall, no two of a size, the longest as long as he is high. Each a pile of
// two or three beds, each bed broken off at its own place; one of them comes to rest leaning. Whole as they fall, cracked through as they lie.
import type { Px } from '../engine/px';
import { draw } from '../dev/sculpt';
import { Fig, hash, seg } from './desert_kit';
import type { Canvas, Seg } from './desert_kit';
import { bedPaint } from './canyon_golem';

export const SLAB_CANVAS: Canvas = { w: 320, h: 260, ax: 160, ay: 170 };
/** Half its length, half its breadth, how thick; which beds of the wall it is; how far it leans (degrees); where it cracks (of its length). */
export const SLABS: readonly { long: number; wide: number; thick: number; bed: number; lean: number; cracks: readonly number[] }[] = [
  { long: 62, wide: 21, thick: 32, bed: 4, lean: 0, cracks: [-0.28, 0.34] },
  { long: 46, wide: 25, thick: 38, bed: 27, lean: 0, cracks: [0.12] },
  { long: 45, wide: 16, thick: 22, bed: 48, lean: 27, cracks: [-0.1] },
  { long: 31, wide: 22, thick: 27, bed: 15, lean: 0, cracks: [0.2] },
  { long: 24, wide: 16, thick: 18, bed: 60, lean: 9, cracks: [-0.15] },
  { long: 17, wide: 14, thick: 14, bed: 36, lean: 0, cracks: [0.05] },
];
/** Slab `n`, lying along `yaw`; cracked, or whole. */
export function slab(n: number, yaw: number, cracked: boolean): Px {
  const S = SLABS[n];
  const g = new Fig(yaw);
  const on: Seg = seg([0, 0, 0], 0, 0, 0);
  const own = new Map<string, Seg>();
  const rock = g.sc.mat({ ramp: ['#381833', '#6b2838', '#a2413d', '#cc5c33', '#ee8b50'], crease: 0.4, paint: (h) => {
    const q = (own.get(h.prim.tag ?? '') ?? on).back(g.own(h));
    return bedPaint(S.bed + q[2] * 1.1, q[1] * 0.3 + q[0] * 0.25, q[1], h.tone);
  } });
  const cuts = cracked ? [-1, ...S.cracks, 1] : [-1, 1];
  const LAYERS = S.thick > 20 ? 3 : 2;
  for (let c = 0; c + 1 < cuts.length; c++) {
    const a = cuts[c] * S.long;
    const b = cuts[c + 1] * S.long;
    const mid = (a + b) / 2;
    const k = cracked ? 1 : 0;
    // (its raised end, if it leans: the whole of it turned about its low end; each piece settled its own way once it is cracked)
    const lie = seg([-S.long, 0, 0], -S.lean, 0, 0);
    const own1 = seg([mid, 0, 0], k * (hash(n, c, 3) - 0.5) * 11, k * (hash(n, c, 4) - 0.5) * 12, k * (hash(n, c, 5) - 0.5) * 17, [(k * Math.sign(mid || 1) * 3 * S.long) / 60, (k * (hash(n, c, 6) - 0.5) * 9 * S.long) / 60, S.lean > 15 ? 0 : k * -1.5], lie);
    const tag = 'p' + c;
    own.set(tag, own1);
    for (let y = 0; y < LAYERS; y++) {
      const h = S.thick / LAYERS;
      // (each bed in lengths, each length broken off at its own breadth: a ragged side, and at each end a step)
      const N = Math.max(1, Math.round((b - a) / 15));
      for (let i = 0; i < N; i++) {
        const x0 = a + ((b - a) * i) / N;
        const x1 = a + ((b - a) * (i + 1)) / N;
        const w = S.wide * (0.74 + 0.34 * hash(n * 7 + i + c * 31, y, 11));
        const l = (hash(n * 5 + i + c * 17, y, 12) - 0.5) * S.wide * 0.34;
        const end = (e: number): number => (i === (e < 0 ? 0 : N - 1) ? (hash(n + e * 3 + c, y, 13) - 0.35) * 13 : -0.6);
        const f0 = x0 + Math.max(-1, end(-1));
        const f1 = x1 - Math.max(-1, end(1));
        if (f1 - f0 < 3) continue;
        g.box(rock, 'slab' + c + y, [(f0 + f1) / 2, l, h * (y + 0.5)], [(f1 - f0) / 2, w, h * 0.52], 1.6, 0.5, tag, own1);
      }
    }
  }
  // THE SMALL STUFF broken off it, lying round it
  if (cracked) for (let i = 0; i < 9 + S.long / 5; i++) {
    const f = (hash(i, n, 21) - 0.5) * 2.5 * S.long;
    const s = hash(i, n, 22) < 0.5 ? -1 : 1;
    const l = s * (S.wide + 3 + hash(i, n, 23) * 15);
    const r = 1.6 + hash(i, n, 24) ** 2 * 6.5;
    g.box(rock, 'chip' + i, [f, l, r * 0.55], [r, r * (0.6 + hash(i, n, 25) * 0.5), r * 0.65], 0.8, 0.1, undefined, seg([f, l, 0], (hash(i, n, 26) - 0.5) * 30, 0, hash(i, n, 27) * 180));
  }
  return draw(g.sc, 'front', SLAB_CANVAS.ax, SLAB_CANVAS.ay, SLAB_CANVAS, undefined, null).px;
}
