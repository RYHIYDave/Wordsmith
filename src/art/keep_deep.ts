// WHAT LIES ROUND THE CASTLE AND BELOW IT (floor 19): THE SEA, at the end of a day. The high hall stands on its rock above it. Two pictures laid end to end (solid/deep.ts), that
// slide slower than he goes: the far one the water itself, long low swells one behind the other with the evening in them; the near one nothing but the sun on it, a road of broken
// light that comes from where the sun stands. No curls, no white foam: flat strokes, longer than they are high.
import type { Deep } from './solid/deep';
import { PW } from './solid/deep';
import { h2 } from './solid/shapes';

const mx = Math.max, mn = Math.min;
/** Noise that comes round again after `m` by `n` cells. */
function round(x: number, y: number, m: number, n: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), at = (a: number, b: number): number => h2(((a % m) + m) % m, ((b % n) + n) % n, s);
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}
/** How a swell lies at a place: 0 at its trough, 1 at its crest; `n` which it is. No two as high, nor as long. */
function swell(sx: number, sy: number): [number, number] {
  const y = sy + 34 * (round(sx / 384, sy / 192, 4, 4, 1) - 0.5) * 2 + 9 * (round(sx / 96, sy / 96, 16, 8, 2) - 0.5) * 2, q = y / 48, n = Math.floor(q);
  return [q - n, n];
}
/** The road the sun makes: how much of it lies at a place (0 to 1); it runs up to the right, to where the sun is. */
const road = (sx: number, sy: number): number => { const P = PW / 2, u = (((sx + 2 * sy) % P) + P) % P, d = Math.abs(u - 384) / 250; return mx(0, 1 - d * d); };
export const KEEP_DEEP: Deep = {
  top: 7.8, moon: null, shafts: [], near: () => 9,
  dot: (sx, sy, far) => {
    const [f, n] = swell(sx, sy), long = round(sx / 96, n * 1.0, 16, 16, 5);
    if (far) {
      // (three calm tones in long shapes, the back of each swell a little lighter where the sky lies on it)
      // (only here and there does one stand high enough to have a back and a shade of its own)
      const deep = round(sx / 192, n * 1.0, 8, 16, 3), high = mx(0, long - 0.36) * 1.5, v = f < 0.5 * high ? 3 : f > 1 - 0.6 * high ? 1 : 2;
      const crest = f < 0.07 && long > 0.62 ? 1 : 0;
      return 1 + mx(0, mn(6, v + crest + (deep > 0.6 + 0.34 * f ? 1 : 0)));
    }
    // (the sun in it: strokes that lie along the swells, thick in the middle of the road, single at its sides)
    const r = road(sx, sy);
    if (r <= 0) return 0;
    const row = Math.floor(sy / 4), by = (row % 3) * 16, cell = Math.floor((sx + by) / 48), a = h2(((cell % 32) + 32) % 32, row % 192, 6), u = (sx + by) / 48 - cell, w = (0.3 + 0.7 * r * long) * (0.5 + 0.5 * h2(((cell % 32) + 32) % 32, row % 192, 7));
    if (f > 0.5 || sy % 4 > 2 || a > 0.1 + 0.5 * r * r || Math.abs(u - 0.5) > w * 0.5) return 0;
    return a < 0.2 * r ? 9 : a < 0.4 * r ? 8 : 7;
  },
};
