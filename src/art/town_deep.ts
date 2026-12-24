// WHAT LIES ROUND THE TOWN AND BELOW IT: the old prison's other roofs going down the mountain, empty, under snow and moon: long gables, a square tower or two,
// broken yards between, black firs. Flat shapes, paler and bluer the deeper; nobody's window is lit but the town's own.
import type { Deep } from './solid/deep';
import { about } from './solid/deep';
import { LX, LY, LZ } from './solid/world';
import { h2, noise } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs;
type Block = [number, number, number, number, number, 'tower' | 'x' | 'y'];
const NEAR: Block[] = [[7, 16, 1.25, 1.25, 3.2, 'tower'], [18, 4, 1, 1, 2.2, 'tower'], [11.5, 5.5, 3.2, 1.1, 1.2, 'x'], [17.5, 13.5, 1.1, 3.6, 1.35, 'y'], [3, 7, 1.1, 2.6, 1.05, 'y'], [12, 19.6, 2.6, 0.9, 0.9, 'x']];
const FAR: Block[] = [[6, 6, 4, 2, 2.6, 'x'], [17, 5, 2.2, 2.2, 4.6, 'tower'], [18, 17, 2, 4, 2.4, 'y']];
/** The one lit window (somebody forgot a lamp, or somebody is there): on the great tower, in the deep's own dots. */
export const LIT_WINDOW = { x: 7 + 1.25, y: 16.1, z: 2.2 };
/** Where the near one lies when the camera is where a new hero first sees his hall: its dot = the hall's own + this. */
export const DEEP_AT = [643, 483];
/** The curtain wall from tower to tower, its walk behind a row of merlons. */
const walk = (x: number, y: number, z: number): number => {
  const one = (q: number, o: number): number => mn(mx(q - 0.5, z - 1.5), mx(ab(q - 0.42) - 0.1, z - 1.68 - (ab((((o / 0.62 + 40) % 1) - 0.5)) < 0.28 ? 0.24 : 0)));
  return mn(one(ab(about(x, 7)), y), mx(one(ab(about(y, 4)), x), ab(about(x, 21)) - 3));
};
const FIRS = [[10.4, 9.4], [11.2, 10.2], [13.6, 9], [21.6, 9.4], [22.4, 10.4], [1, 13], [2, 14.2], [3.4, 20.6], [21.4, 20], [20.6, 21.2], [15, 22], [9.6, 1.4]];
function one(b: Block, x: number, y: number, z: number): number {
  const u = ab(about(x, b[0])), w = ab(about(y, b[1]));
  if (b[5] === 'tower') {
    // (flat-headed, a row of merlons on a ledge that stands out)
    const q = mx(u - b[2], w - b[3]), c = ab(((((u > w ? about(y, b[1]) : about(x, b[0])) / 0.6 + 40.5) % 1) - 0.5)) < 0.29;
    return mn(mx(q, z - b[4]), mx(ab(q - 0.02) - 0.13, b[4] - 0.2 - z, z - b[4] - (c ? 0.42 : 0.14)));
  }
  const over = b[5] === 'x' ? w : u, half = b[5] === 'x' ? b[3] : b[2];
  return mn(mx(u - b[2], w - b[3], z - b[4]), mx(u - b[2] - 0.1, w - b[3] - 0.1, b[4] - 0.06 - z, (z - b[4] + (over - half) * 0.8) * 0.76));
}
const ground = (x: number, y: number): number => 0.12 + 0.26 * noise(about(x, 0) / 3 + 9, about(y, 0) / 3 + 9, 3) * (1 - mx(ab(about(x, 12)), ab(about(y, 12))) / 12.01);
export const TOWN_DEEP: Deep = {
  top: 4, moon: null, shafts: [],
  near: (x0, y0, z0, far) => {
    const x = x0, y = y0, z = z0;
    let d = z - ground(x, y);
    for (const b of far ? FAR : NEAR) d = mn(d, one(b, x, y, z));
    if (!far) d = mn(d, walk(x, y, z));
    if (!far) for (const [a, b] of FIRS) { const q = Math.hypot(about(x, a), about(y, b)), t = z - 0.2, s = t - Math.floor(t / 0.28) * 0.28; if (q < 0.8) d = mn(d, mx(q - mx(0, 0.31 - t * 0.27) - (0.28 - s) * 0.22, z - 1.35) * 0.6); }
    return d;
  },
  own: (x0, y0, z0, nx, ny, nz, _v, far) => {
    const x = x0, y = y0, z = z0;
    const face = nx * LX + ny * LY + nz * LZ, fir = !far && FIRS.some(([a, b]) => Math.hypot(about(x, a), about(y, b)) < 0.45);
    let v = nz > 0.35 ? (face > 0.75 ? 4.6 : face > 0.45 ? 3.8 : 2.8) : face > 0.3 ? 2 : 1;
    if (fir) v = nz > 0.3 && h2(Math.floor(z * 9), Math.floor((x - y) * 8), 3) > 0.62 ? 3 : 0.6;
    const k = mn(1, mx(0, 1 - z / 1.4));
    return far ? v * 0.35 + 1.1 : v * (1 - k * 0.4) + 1.6 * k * 0.4;
  },
};
