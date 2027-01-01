// WHAT COMES OF HIS WANDS, painted over him (1 January 2027: no gun's star and no smoke): a bloom of raw cyan light that opens round the point, ring after ring, and a thread of light that goes
// from the point after the shot, wavers and thins away; and in the reload the bright round each whirled wand draws. Hard dots, no haze.
import { rgb } from './gunslinger_paint';
import type { Cam, Painted } from './gunslinger_paint';
import { GF_CANVAS as C } from './gunslinger_bones';
import type { Wand } from './gunslinger_bones';
import { add, mul } from '../skeleton';

const LIGHT = ['#ffffff', '#d8fffa', '#7af0f0', '#22d0e0', '#1295b2'].map((c) => rgb(c));
/** How many pictures a shot is seen after it went off. */
export const FLASH_N = 4;
const gone = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** One wand's shot, `k` pictures old, into `d`; `big`: both together, the last of the six; `thread`: with the thread of light too, which in the game is drawn by godot/scripts/first/spellslinger_look.gd to whom it strikes. */
export function flash(d: Uint8ClampedArray, him: Painted, cam: Cam, w: Wand, k: number, big: boolean, seed: number, thread = false): void {
  if (k < 0 || k >= FLASH_N) return;
  const at = add(w.mouth, mul(w.way, 1)), [mx, my] = cam.at(at), [fx, fy] = cam.at(add(at, mul(w.way, 10))), near = cam.near(at), long = Math.hypot(fx - mx, fy - my) / 11.5, dir = Math.atan2(fy - my, fx - mx), B = big ? 1.7 : 1;
  const put = (x: number, y: number, c: readonly number[]): void => { if (x < 2 || y < 2 || x >= C.w - 2 || y >= C.h - 2) return; const i = y * C.w + x; if (him.px.d[i * 4 + 3] && him.z[i] > near + 3) return; d.set([c[0], c[1], c[2], 255], i * 4); };
  const disc = (r0: number, r1: number, tone: (u: number, a: number) => number): void => { const R = Math.ceil(r1); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const r = Math.hypot(x, y), a = gone(Math.atan2(y, x) - dir); if (r > r1 || r < r0) continue; const t = tone((r - r0) / (r1 - r0 || 1), a); if (t >= 0) put(Math.round(mx) + x, Math.round(my) + y, LIGHT[t]); } };
  // (the thread: out of the point along the shot, a soft wave in it that runs on; it lets go of the wand and is gone from behind)
  const ux = Math.cos(dir), uy = Math.sin(dir), L = ([16, 34, 46, 54, 58, 60, 61, 62][k] ?? 0) * (0.35 + 0.65 * long) * (big ? 1.25 : 1), from = L * [0, 0, 0.06, 0.2, 0.38, 0.56, 0.74, 0.88][k], fat = [2, 2, 2, 1.4, 1, 1, 0.6, 0.6][k] * (big ? 1.8 : 1);
  if (thread) for (let s = from; s < L; s += 0.5) { const u = (s - from) / (L - from), w0 = Math.sin(s * 0.17 - k * 0.9 + seed) * Math.min(1, s / 14) * (0.6 + 0.5 * k), cx = mx + ux * s - uy * w0, cy = my + uy * s + ux * w0, r = fat * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)) ** 0.6, n = Math.max(0, Math.round(r - 0.5)); for (let q = -n; q <= n; q++) put(Math.round(cx - uy * q), Math.round(cy + ux * q), LIGHT[Math.abs(q) === n && n > 0 ? (k < 3 ? 2 : 3) : k < 3 ? 0 : k < 5 ? 1 : 2]); }
  // (the bloom: a bright round; it opens into six petals, pale within and brighter to their edge; the petals part and drift outward, thinner and thinner)
  const petal = (r0: number, r1: number, tone: (u: number) => number, part = -2): void => { const R = Math.ceil(r1); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const r = Math.hypot(x, y), c = Math.cos(6 * gone(Math.atan2(y, x) - dir)), e = r0 + (r1 - r0) * (0.5 + 0.5 * c); if (r > e || c < part) continue; const t = tone(r / e); if (t >= 0) put(Math.round(mx) + x, Math.round(my) + y, LIGHT[t]); } };
  if (k === 0) disc(0, 6.5 * B, (u) => (u < 0.5 ? 0 : u < 0.74 ? 1 : u < 0.9 ? 2 : 3));
  if (k === 1) petal(7 * B, 11.5 * B, (u) => (u < 0.42 ? 0 : u < 0.66 ? 1 : u < 0.86 ? 2 : 3));
  if (k === 2) petal(8 * B, 14 * B, (u) => (u < 0.52 ? -1 : u < 0.68 ? 1 : u < 0.86 ? 2 : 3), -0.45);
  if (k === 3) petal(9 * B, 16 * B, (u) => (u < 0.78 ? -1 : u < 0.9 ? 2 : 3), 0.15);
}
/** The bright round a wand draws that is whirled: an arc behind its mouth, thinning out. */
export function whirl(d: Uint8ClampedArray, him: Painted, cam: Cam, mouths: readonly (readonly [number, number, number])[]): void {
  void him; void cam;
  const n = mouths.length;
  for (let i = 0; i < n - 1; i++) { const a = mouths[i], b = mouths[i + 1], u = i / (n - 1), steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) + 1, r = 0.4 + 1.8 * (1 - u);
    for (let s = 0; s <= steps; s++) { const x = a[0] + ((b[0] - a[0]) * s) / steps, y = a[1] + ((b[1] - a[1]) * s) / steps; for (let q = -Math.round(r); q <= Math.round(r); q++) { const px = Math.round(x), py = Math.round(y + q); if (px < 2 || py < 2 || px >= C.w - 2 || py >= C.h - 2) continue; const c = LIGHT[u < 0.25 && !q ? 1 : u < 0.55 ? 2 : 3], k = (py * C.w + px) * 4; if (him.px.d[k + 3] && him.z[k / 4] > a[2] + 2) continue; d.set([c[0], c[1], c[2], 255], k); } } }
}
