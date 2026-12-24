// THE CITY BELOW THE SWAN GARDENS, in the morning mist (art/solid/deep.ts lays it end to end): two depths of roofs, each paler and simpler than the one
// before it, and the mist they stand in. Its colours are one stuff (garden_anew.ts FAR): the first tones the mist, the last the roofs the sun is on.
import type { Deep } from './solid/deep';
import { box, h2 } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const C = 4; // (a house to so many tiles)
/** A house, a hall, now and then a tower with a round cap; streets between them where the mist lies. */
function house(x: number, y: number, z: number): number {
  let d = 9;
  const i0 = Math.floor(x / C), j0 = Math.floor(y / C);
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const i = i0 + a, j = j0 + b, n = 48 / C, q = (((i % n) + n) % n) * 53 + (((j % n) + n) % n), r = h2(q, 1, 61), X = (i + 0.5) * C + (h2(q, 2, 61) - 0.5) * 0.9, Y = (j + 0.5) * C + (h2(q, 3, 61) - 0.5) * 0.9, u = x - X, v = y - Y;
    if (r < 0.14 || (((i % 5) + 5) % 5 === 2 && r < 0.8)) continue; // (a square; a wide street)
    const w = 0.9 + 0.75 * h2(q, 4, 61), l = 0.9 + 0.75 * h2(q, 5, 61), h = 0.7 + 1.7 * h2(q, 6, 61), T = h2(q, 7, 61) < 0.5, g = T ? ab(v) / l : ab(u) / w;
    d = mn(d, mx(ab(u) - w, ab(v) - l, z - h - mx(0, 1 - g) * 0.95) * 0.7, box(u, v, z, w * 0.5, l * 0.4, h * 0.5 + 0.5, 0.13, 0.13, h * 0.5 + 0.55));
    if (r > 0.93) d = mn(d, mx(hy(u, v) - 0.55, z - h - 2.1), hy(u, v, (z - h - 2.1) * 0.8) - 0.66, mx(hy(u, v) - 0.06, z - h - 3.2));
  }
  return d;
}
export const CITY_DEEP: Deep = {
  near: (x, y, z) => house(x * 2, y * 2, z * 2) / 2, shafts: [], moon: null, top: 2.8,
  own: (x, y, z, nx, ny, nz, _v, far) => {
    // (mist at the foot of it all, in flat bands; the sun is behind: a roof's far slope is lit, its near one dark)
    z *= 2;
    const e = z + (h2(Math.floor(x * 3), Math.floor(y * 3), 62) - 0.5) * 0.12, k = far ? 0.9 : 0.35;
    if (e < 0.35 + k) return 0;
    if (e < 0.75 + k) return 1;
    if (nz > 0.3 && ny < -0.2) return far ? 0 : 7;
    if (nz > 0.3 && ny > 0.2) return far ? 3 : 5;
    if (nz > 0.3) return nx > 0.2 ? (far ? 1 : 7) : far ? 2 : 4;
    return (nx > ny ? (far ? 2 : 4) : far ? 3 : 6) - (e < 1.1 + k ? 1 : 0);
  },
};
