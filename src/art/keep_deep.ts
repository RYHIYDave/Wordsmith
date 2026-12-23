// WHAT LIES ROUND THE KEEP AND BELOW IT (floor 19): the lower castle and the city at its foot, asleep under a clouded night: square towers, long roofs, curtain walls,
// paler and simpler the deeper; a few windows still awake.
import type { Deep } from './solid/deep';
import { about, wrap } from './solid/deep';
import { h2 } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs;
type Block = [number, number, number, number, number, 'tower' | 'x' | 'y']; // (its middle, half its breadths, its height, a flat head or a roof along x or y)
const NEAR: Block[] = [[4, 4.5, 1.7, 1.7, 6.6, 'tower'], [11.5, 3.4, 3.6, 1.5, 3.2, 'x'], [20, 6, 1.5, 3.8, 2.7, 'y'], [13.6, 12.4, 1.35, 1.35, 5.3, 'tower'], [4.6, 13.4, 3.0, 1.7, 2.3, 'x'], [20.5, 17.6, 2.2, 1.6, 4.0, 'x'], [9.6, 20.2, 1.6, 2.6, 3.0, 'y']];
const FAR: Block[] = [[5, 5, 2, 2, 5.6, 'tower'], [14, 4, 4, 1.8, 2.6, 'x'], [19, 14, 1.8, 4.4, 2.8, 'y'], [6, 16, 3.6, 2, 3.4, 'x']];
function one(b: Block, x: number, y: number, z: number): number {
  const u = ab(about(x, b[0])), w = ab(about(y, b[1]));
  if (b[5] === 'tower') {
    const e = mx(u - b[2], w - b[3], z - b[4]), q = wrap(x - y, 1.1) - 0.55, m = mx(u - b[2] - 0.16, w - b[3] - 0.16, ab(z - b[4] - 0.1) - (ab(q) < 0.3 ? 0.5 : 0.14));
    return mn(e, mx(m, -mx(u - b[2] + 0.3, w - b[3] + 0.3)));
  }
  const over = b[5] === 'x' ? w : u, half = b[5] === 'x' ? b[3] : b[2];
  return mn(mx(u - b[2], w - b[3], z - b[4]), mx(u - b[2] - 0.12, w - b[3] - 0.12, b[4] - 0.06 - z, (z - b[4] + (over - half) * 0.85) * 0.76));
}
export const KEEP_DEEP: Deep = {
  top: 7.8, moon: null, shafts: [],
  near: (x, y, z, far) => {
    let d = 9;
    for (const b of far ? FAR : NEAR) d = mn(d, one(b, x, y, z));
    // (the curtain wall between them)
    if (!far) d = mn(d, mx(ab(about(y, 8.6)) - 0.4, z - 1.7 - (ab(wrap(x, 1.2) - 0.6) < 0.32 ? 0.35 : 0)));
    return d;
  },
  own: (x, y, z, nx, ny, nz, _v, far) => {
    if (nz > 0.5 || z < 0.7) return null;
    const u = ab(ny) > ab(nx) ? x : y, c = Math.floor(u / 1.25), r = Math.floor(z / 1.25), a = ab(wrap(u, 1.25) - 0.62), b = ab(wrap(z, 1.25) - 0.62);
    if (h2(c, r, far ? 61 : 62) > (far ? 0.13 : 0.1)) return null;
    return a < 0.13 && b < 0.24 ? (far ? 7 : 8) : null;
  },
};
