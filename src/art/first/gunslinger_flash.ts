// WHAT FLIES FROM HIS WANDS, painted over him: the flash of bare power (raw cyan light: he has no word on it), torn at once, and a breath of pale smoke that climbs and is gone; and in the reload
// the bright round each whirled wand draws. Hard dots, no haze.
import { rgb } from './gunslinger_paint';
import type { Cam, Painted } from './gunslinger_paint';
import { GF_CANVAS as C } from './gunslinger_bones';
import type { Wand } from './gunslinger_bones';
import { add, mul } from '../skeleton';

const LIGHT = ['#ffffff', '#d8fffa', '#7af0f0', '#22d0e0', '#1295b2'].map((c) => rgb(c)), SMOKE = ['#cfeff2', '#8fb9c6', '#5f8698'].map((c) => rgb(c));
/** How many pictures a shot is seen after it went off. */
export const FLASH_N = 8;
const gone = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** One wand's shot, `k` pictures old, into `d`; `big`: both together, the last of the six. */
export function flash(d: Uint8ClampedArray, him: Painted, cam: Cam, w: Wand, k: number, big: boolean, seed: number): void {
  if (k < 0 || k >= FLASH_N) return;
  const at = add(w.mouth, mul(w.way, 1.5)), [mx, my] = cam.at(at), [fx, fy] = cam.at(add(at, mul(w.way, 10))), near = cam.near(at), dir = Math.atan2(fy - my, fx - mx), short = Math.min(1, Math.hypot(fx - mx, fy - my) / 11), B = big ? 1.75 : 1;
  const put = (x: number, y: number, c: readonly number[]): void => { if (x < 2 || y < 2 || x >= C.w - 2 || y >= C.h - 2) return; const i = y * C.w + x; if (him.px.d[i * 4 + 3] && him.z[i] > near + 3) return; d.set([c[0], c[1], c[2], 255], i * 4); };
  if (k <= 2) {
    // (a long tongue ahead, two short ones aslant before it and two behind; whole, then hollow and longer, then shreds)
    const tongue = [25, 31, 27][k] * B * (0.45 + 0.55 * short), core = [6.5, 4.5, 2][k] * B, R = Math.ceil(tongue + 3);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const px = Math.round(mx) + x, py = Math.round(my) + y, qx = px - mx, qy = py - my, r = Math.hypot(qx, qy), a = gone(Math.atan2(qy, qx) - dir);
      const spike = (to: number, long: number, wide: number): number => long * Math.max(0, 1 - Math.abs(gone(a - to)) / wide) ** 1.5, e = core + Math.max(spike(0, tongue - core, 0.42), spike(0.95, 11 * B, 0.34), spike(-0.95, 11 * B, 0.34), spike(2.2, 6 * B, 0.3), spike(-2.2, 6 * B, 0.3));
      if (r > e) continue;
      const u = r / e;
      if (k === 1 && u < 0.34) continue;
      if (k === 2 && (u < 0.5 || Math.sin(Math.floor(px / 3) * 1.9 + seed) + Math.sin(Math.floor(py / 2) * 2.3 + Math.floor(px / 3) * 0.7) < 0.35)) continue;
      put(px, py, LIGHT[k === 0 ? (u < 0.5 ? 0 : u < 0.72 ? 1 : u < 0.88 ? 2 : 3) : k === 1 ? (u < 0.66 ? 1 : u < 0.86 ? 2 : 3) : 3]);
    }
  }
  if (k >= 2) {
    const g = (k - 2) / (FLASH_N - 3), many = big ? 4 : 3;
    for (let n = 0; n < many; n++) {
      const go = (3 + n * 4.5) * B * (0.6 + 0.6 * g), cx = mx + Math.cos(dir) * go + Math.sin(seed + n * 2.1) * 2, cy = my + Math.sin(dir) * go - g * (7 + 4 * n) - n, r = (3.4 - 0.5 * n) * B * (1 - g * (0.55 + 0.12 * n));
      if (r < 0.9) continue;
      for (let y = Math.floor(-r); y <= r; y++) for (let x = Math.floor(-r); x <= r; x++) if (Math.hypot(x, y * 1.15) <= r) put(Math.round(cx + x), Math.round(cy + y), SMOKE[y < -r * 0.3 ? 0 : y < r * 0.35 ? 1 : 2]);
    }
  }
}
/** The bright round a wand draws that is whirled: an arc behind its mouth, thinning out. */
export function whirl(d: Uint8ClampedArray, him: Painted, cam: Cam, mouths: readonly (readonly [number, number, number])[]): void {
  void him; void cam;
  const n = mouths.length;
  for (let i = 0; i < n - 1; i++) { const a = mouths[i], b = mouths[i + 1], u = i / (n - 1), steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) + 1, r = 0.4 + 1.8 * (1 - u);
    for (let s = 0; s <= steps; s++) { const x = a[0] + ((b[0] - a[0]) * s) / steps, y = a[1] + ((b[1] - a[1]) * s) / steps; for (let q = -Math.round(r); q <= Math.round(r); q++) { const px = Math.round(x), py = Math.round(y + q); if (px < 2 || py < 2 || px >= C.w - 2 || py >= C.h - 2) continue; const c = LIGHT[u < 0.25 && !q ? 1 : u < 0.55 ? 2 : 3], k = (py * C.w + px) * 4; if (him.px.d[k + 3] && him.z[k / 4] > a[2] + 2) continue; d.set([c[0], c[1], c[2], 255], k); } } }
}
