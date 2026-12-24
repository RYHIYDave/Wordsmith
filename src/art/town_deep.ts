// THE VALLEY FAR BELOW THE TOWN: past the outer wall and the rock (town_grounds.ts) the mountain goes down into the dark: black woods in patches, a frozen stream,
// a white field or two, and three hamlets, a few lights in each, so small that one knows how high one stands. Flat shapes in the snow's darkest tones, closing on themselves.
import type { Deep } from './solid/deep';
import { PH, PW, wrap } from './solid/deep';
import { rowOf } from './solid/world';
import { h2, noise } from './solid/shapes';
import { EMBER, SNOW } from './town_things';

export const DEEP_AT = [643, 483];
const mx = Math.max, mn = Math.min, ab = Math.abs, P2 = Math.PI * 2;
/** Broad noise that closes on itself after one picture. */
const broad = (x: number, y: number, n: number, m: number, s: number): number => { const u = (wrap(x, PW) / PW) * n, v = (wrap(y, PH) / PH) * m, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), q = (p: number, r: number): number => h2(p % n, r % m, s); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
const near = (v: number, a: number, n: number): number => wrap(v - a + n / 2, n) - n / 2;
/** (two of them where the hall's left and right edges look past the rock) */
const HAMLETS = [[1322, 348], [36, 384], [700, 120]];
function dot(sx: number, sy: number, far: boolean): number {
  const x = far ? sx + 700 : sx, y = far ? sy + 300 : sy, stream = near(y + 46 * Math.sin((x / PW) * P2) + 20 * Math.sin((x / PW) * P2 * 3 + 1), 400, PH);
  const field = broad(x, y, 9, 7, 5), wood = broad(x, y, 14, 11, 6) + 0.35 * broad(x, y, 40, 30, 7);
  let t = field > 0.62 ? 2 : 1;
  if (ab(stream) < 5) t = ab(stream) < 3 ? 3 : 0;
  // (the woods: tops of firs in rows, each a small dark tooth, the row behind showing between)
  if (wood > 0.68 && ab(stream) > 9) {
    const j = Math.floor(y / 6), q = x / 8 + (j & 1) * 0.5, i = Math.floor(q), g = h2(i % (PW / 8), j % (PH / 6), 8), u = ab((q - i - 0.5) * 8 + (g - 0.5) * 4), v = y - j * 6 + (g > 0.6 ? 1 : 0);
    t = u < 0.6 + v * 0.55 ? 0 : 1;
    if (g > 0.88 && u < 1 && v < 3) t = 2;
  }
  if (!far) for (const [a, b] of HAMLETS) {
    const u = near(x, a, PW), v = near(y, b, PH);
    if (ab(u) > 70 || ab(v) > 40) continue;
    if (Math.hypot(u, v * 1.8) < 56 && t < 2) t = 1;
    for (let i = 0; i < 7; i++) {
      const p = u - (h2(i, a, 9) - 0.5) * 96, q = v - (h2(i, b, 10) - 0.5) * 48;
      if (ab(p) < 6 && q > -5 && q < 5) { t = q < -5 + ab(p) * 0.6 ? t : q < 0 ? 3 : 0; if (i % 3 !== 2 && p > -2 && p < 1 && q > 1 && q < 4) return rowOf(EMBER) - rowOf(SNOW) + 1 + 5; }
    }
  }
  return 1 + mx(0, mn(8, t));
}
export const TOWN_DEEP: Deep = { dot, near: () => 9, top: 4, moon: null, shafts: [] };
