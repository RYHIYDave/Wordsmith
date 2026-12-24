// WHAT LIES ROUND THE TOWN AND BELOW IT: the old prison's other roofs going down the mountain, empty, under snow and moon: long gables, a square tower or two,
// broken yards between, black firs. Flat shapes, paler and bluer the deeper; nobody's window is lit but the town's own.
import type { Deep } from './solid/deep';
import { about } from './solid/deep';
import { LX, LY, LZ } from './solid/world';
import { h2, noise } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs;
type Block = [number, number, number, number, number, 'tower' | 'x' | 'y'];
const NEAR: Block[] = [[4.5, 5, 3.4, 1.7, 2.6, 'x'], [13, 3.6, 1.5, 1.5, 4.6, 'tower'], [19.5, 6.5, 1.7, 3.6, 2.2, 'y'], [9.5, 12, 1.7, 3.2, 1.8, 'y'], [17, 15.5, 3.8, 1.6, 2.7, 'x'], [4, 19, 1.4, 1.4, 3.7, 'tower'], [11, 20.5, 3.3, 1.5, 1.7, 'x']];
const FAR: Block[] = [[6, 6, 4, 2, 2.6, 'x'], [17, 5, 2, 4, 2.2, 'y'], [7, 17, 2, 3.6, 2.6, 'y'], [18, 17, 2, 2, 4.4, 'tower']];
const FIRS = [[8.6, 6.6], [9.3, 7.5], [15.4, 9.4], [14.4, 10.6], [22.4, 12], [1.2, 12.6], [2.1, 14], [5.6, 14.6], [21.6, 20], [14.8, 19.2], [16, 20.4], [8, 1.2], [23, 1]];
function one(b: Block, x: number, y: number, z: number): number {
  const u = ab(about(x, b[0])), w = ab(about(y, b[1]));
  if (b[5] === 'tower') return mn(mx(u - b[2], w - b[3], z - b[4]), mx(mx(u - b[2], w - b[3]) - 0.22 + (z - b[4]) * 1.5, b[4] - z - 0.05, z - b[4] - 1.6) * 0.6);
  const over = b[5] === 'x' ? w : u, half = b[5] === 'x' ? b[3] : b[2];
  return mn(mx(u - b[2], w - b[3], z - b[4]), mx(u - b[2] - 0.15, w - b[3] - 0.15, b[4] - 0.1 - z, (z - b[4] + (over - half) * 0.8) * 0.76));
}
const ground = (x: number, y: number): number => 0.25 + 0.5 * noise(about(x, 0) / 3 + 9, about(y, 0) / 3 + 9, 3) * (1 - mx(ab(about(x, 12)), ab(about(y, 12))) / 12.01);
export const TOWN_DEEP: Deep = {
  top: 3.6, moon: null, shafts: [],
  near: (x0, y0, z0, far) => {
    // (half as large: they lie far below)
    const x = x0 * 2, y = y0 * 2, z = z0 * 2;
    let d = z - ground(x, y);
    for (const b of far ? FAR : NEAR) d = mn(d, one(b, x, y, z));
    if (!far) for (const [a, b] of FIRS) { const q = Math.hypot(about(x, a), about(y, b)), t = z - 0.4, s = t - Math.floor(t / 0.55) * 0.55; if (q < 1.4) d = mn(d, mx(q - mx(0, 0.62 - t * 0.27) - (0.55 - s) * 0.22, z - 2.7) * 0.6); }
    return d / 2;
  },
  own: (x0, y0, z0, nx, ny, nz, _v, far) => {
    const x = x0 * 2, y = y0 * 2, z = z0 * 2;
    const face = nx * LX + ny * LY + nz * LZ, fir = !far && FIRS.some(([a, b]) => Math.hypot(about(x, a), about(y, b)) < 0.85);
    let v = nz > 0.35 ? (face > 0.75 ? 4.6 : face > 0.45 ? 3.8 : 2.8) : face > 0.3 ? 2 : 1;
    if (fir) v = nz > 0.3 && h2(Math.floor(z * 9), Math.floor((x - y) * 8), 3) > 0.62 ? 3 : 0.6;
    const k = mn(1, mx(0, 1 - z / 2.6));
    return far ? v * 0.35 + 1.1 : v * (1 - k * 0.4) + 1.6 * k * 0.4;
  },
};
