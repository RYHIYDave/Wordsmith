// THE HIGH GRASS of the way to the Troll Chieftain (troll_way_plan.ts: its meadow), painted as strips: each a run of tussocks, foot at its lower edge, told in tones, not in colours. Godot
// (jungle/high_grass.gd) sets one strip behind the other among the figures, so that whoever stands in it stands in it to the chest, bends it out of his way, and sends the wind over it.
//   A dot: 0 nothing; 1 to 9 a tone of green, dark to light; 10 to 18 a tone of straw.
import { h2, noise } from './solid/shapes';
import { ROOMS, inRoom } from './troll_way_plan';
import { trodden } from './troll_way_ground';

export const SW = 768, SH = 54, STRIPS = 6;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
/** The colours of its tones: green, then straw (the hall's own grass, a step deeper; its straw). */
export const GREEN = '10242e 173a38 24523a 376c3c 52863e 74a046 9cb850 c6cc64 e8e08c', STRAW = '3a2a3c 5c4040 80603e a6823e c8a04a e0bc5e f0d27c f8e4a4 fdf2cc';
export function strips(): Uint8Array {
  const d = new Uint8Array(SW * SH * STRIPS);
  for (let n = 0; n < STRIPS; n++) {
    const put = (x: number, y: number, t: number, straw = false): void => { const i = ((Math.round(x) % SW) + SW) % SW, j = SH - 1 - Math.round(y); if (j < 0 || j >= SH) return; d[(n * SH + j) * SW + i] = 1 + mx(0, mn(8, Math.round(t))) + (straw ? 9 : 0); };
    /** (a blade: broad at its foot, bent over to a side, a light edge toward the sun, its point the lightest) */
    const blade = (x: number, y0: number, l: number, lean: number, w: number, t: number, straw = false): void => {
      for (let q = 0; q <= l; q += 0.7) { const k = q / l, c = x + lean * k * k, half = w * (k < 0.2 ? 0.75 + k : 1 - ((k - 0.2) / 0.8) ** 1.6) * 0.5; for (let v = -half; v <= half + 0.01; v += 0.8) put(c + v, y0 + q * (1 - 0.1 * ab(lean) / l), t - 2.6 * mx(0, 0.42 - k) + 1.5 * k * k + (v < -half * 0.2 ? 0.55 : v > half * 0.5 ? -0.75 : 0), straw); }
    };
    // (behind, in the shade: close, dark, so that no ground is seen through it)
    for (let i = 0; i < SW / 3.4; i++) { const x = i * 3.4 + 2 * h2(i, n, 1); blade(x, 7 * h2(i, n, 2), 20 + 13 * h2(i, n, 3), (h2(i, n, 4) - 0.4) * 13, 3.2, 1.7 + 0.7 * noise(x / 21, n, 5)); }
    // THE TUSSOCKS: each a fan of broad blades out of one foot, the outer ones bent far over, the middle ones tall; no two alike; one is lighter, the next deeper
    let x = 6 * h2(n, 0, 6);
    const T: [number, number, number, number][] = [];
    for (let i = 0; x < SW - 8; i++) { T.push([x, 6 * h2(i, n, 7), 0.78 + 0.34 * h2(i, n, 8), i]); x += 15 + 15 * h2(i, n, 9); }
    T.sort((a, b) => b[1] - a[1]);
    for (const [cx, foot, k, i] of T) {
      const m = 7 + Math.floor(5 * h2(i, n, 10)), base = 3.0 + 1.5 * h2(i, n, 11), sway = (h2(i, n, 12) - 0.35) * 9, dry = h2(i, n, 13) > 0.86;
      for (let b = 0; b < m; b++) { const u = ((b * 0.618 + h2(i, n, 14)) % 1) * 2 - 1, l = (43 - 15 * u * u + 6 * (h2(i, b, 15 + n) - 0.5)) * k; blade(cx + u * 7, foot, l, u * 15 + sway, 3.7 - 0.9 * ab(u), base - 0.7 * u + (b % 3 === 0 ? 0.7 : 0), dry && b % 2 === 0); }
      // (one in five carries ears: a thin stalk over all the others, its head heavy)
      if (h2(i, n, 16) > 0.78) for (let b = 0; b < 2; b++) { const l = 45 + 5 * h2(i, b, 17), le = sway + 5 - 8 * b; blade(cx + b * 4 - 2, foot, l, le, 1.3, 4.5, true); for (let q = 0; q < 11; q++) put(cx + b * 4 - 2 + le + (q % 2 ? 1 : 0) + q * 0.35, foot + l - q * 0.9 + 1, 5 + (q % 3 ? 0 : 1.4), true); }
    }
  }
  return d;
}
/** WHERE IT STANDS, `F` dots to a tile from (x0, y0): how high (0 to 255), how light by itself (128 the middle). */
export const FIELD = { x0: 69, y0: 121, w: 31, h: 27, F: 8 };
export function field(): { high: Uint8Array; tone: Uint8Array } {
  const { x0, y0, w, h, F } = FIELD, high = new Uint8Array(w * F * h * F), tone = new Uint8Array(w * F * h * F);
  for (let j = 0; j < h * F; j++) for (let i = 0; i < w * F; i++) {
    const x = x0 + (i + 0.5) / F, y = y0 + (j + 0.5) / F, a = inRoom(ROOMS.grass, x, y) + 0.5 * (noise(x * 1.1, y * 1.1, 331) - 0.5), b = -trodden(x, y) + 0.35 * (noise(x * 2.1, y * 2.1, 332) - 0.5), k = mn(mx(0, mn(1, (a - 0.15) / 1.0)), mx(0, mn(1, (b + 0.02) / 0.55)));
    high[j * w * F + i] = k < 0.1 ? 0 : Math.round(255 * (0.42 + 0.58 * k) * (0.86 + 0.2 * noise(x * 0.6, y * 0.6, 333)));
    tone[j * w * F + i] = Math.round(128 + 52 * (noise(x * 0.33 + 5, y * 0.33, 334) - 0.5) * 2 + 24 * (noise(x * 0.9, y * 0.9, 335) - 0.5));
  }
  return { high, tone };
}
void hy;
