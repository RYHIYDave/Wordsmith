// WHAT COMES OF HIS WANDS, painted over him (1 January 2027: no gun's star, no smoke, no flower): ONE RING OF LIGHT that opens round the line of the shot, seen at a slant, thin behind and bright in
// front; it breaks into a few uneven splinters that drift on ahead and go out; and a thread of light goes from the point. In the reload, the bright round each whirled wand draws. Hard dots, no haze.
import { rgb } from './gunslinger_paint';
import type { Cam, Painted } from './gunslinger_paint';
import { GF_CANVAS as C } from './gunslinger_bones';
import type { Wand } from './gunslinger_bones';
import { add, mul } from '../skeleton';

const LIGHT = ['#ffffff', '#d8fffa', '#7af0f0', '#22d0e0', '#1295b2'].map((c) => rgb(c));
/** How many pictures a shot is seen after it went off. */
export const FLASH_N = 4;
/** A shot, `k` pictures old, into `d`, from the point of each wand in `ws` (both at the sixth: one larger ring round both); `thread`: with the thread of light too, which in the game is drawn by godot/scripts/first/spellslinger_look.gd to whom it strikes. */
export function flash(d: Uint8ClampedArray, him: Painted, cam: Cam, ws: readonly Wand[], k: number, seed: number, thread = false): void {
  if (k < 0 || k >= FLASH_N) return;
  const big = ws.length > 1, ends = ws.map((w) => { const at = add(w.mouth, mul(w.way, 1)), [x, y] = cam.at(at), [fx, fy] = cam.at(add(at, mul(w.way, 10))); return { x, y, dx: fx - x, dy: fy - y, near: cam.near(at) }; });
  const sum = (f: (e: (typeof ends)[number]) => number): number => ends.reduce((a, e) => a + f(e), 0) / ends.length, mx = sum((e) => e.x), my = sum((e) => e.y), vx = sum((e) => e.dx), vy = sum((e) => e.dy), near = Math.max(...ends.map((e) => e.near)), long = Math.min(1, Math.hypot(vx, vy) / 11.5), dir = Math.atan2(vy, vx), ux = Math.cos(dir), uy = Math.sin(dir);
  const put = (x: number, y: number, c: readonly number[]): void => { if (x < 2 || y < 2 || x >= C.w - 2 || y >= C.h - 2) return; const i = y * C.w + x; if (him.px.d[i * 4 + 3] && him.z[i] > near + 3) return; d.set([c[0], c[1], c[2], 255], i * 4); };
  // (how wide the ring is across the shot, and how narrow along it: the more he shoots towards us or away, the rounder; round both points at the sixth)
  const apart = big ? Math.hypot(ends[0].x - ends[1].x, ends[0].y - ends[1].y) / 2 : 0, R = [6, 10.5, 13, 14.5][k] * (big ? 1.45 : 1) + Math.min(9, apart * 0.7), N = R * (0.34 + 0.2 * (1 - long)), gone = [1, 4, 8, 13][k] * (0.45 + 0.55 * long) * (big ? 1.3 : 1), ox = mx + ux * gone, oy = my + uy * gone;
  // (the thread: out of the point along the shot, a soft wave in it that runs on; it lets go of the wand, runs ahead of the ring, never through it, and is gone from behind)
  const L = [16, 34, 46, 54][k] * (0.35 + 0.65 * long) * (big ? 1.25 : 1), from = k ? Math.min(L * 0.7, gone + N + 4) : 0, fat = [2, 2, 2, 1.4][k] * (big ? 1.5 : 1);
  if (thread) for (const e of ends) for (let s = from; s < L; s += 0.5) { const u = (s - from) / (L - from), w0 = Math.sin(s * 0.17 - k * 0.9 + seed) * Math.min(1, s / 14) * (0.6 + 0.5 * k), cx = e.x + ux * s - uy * w0, cy = e.y + uy * s + ux * w0, r = fat * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)) ** 0.6, n = Math.max(0, Math.round(r - 0.5)); for (let q = -n; q <= n; q++) put(Math.round(cx - uy * q), Math.round(cy + ux * q), LIGHT[Math.abs(q) === n && n > 0 ? (k < 3 ? 2 : 3) : k < 3 ? 0 : 1]); }
  const dot = (along: number, across: number, c: number): void => put(Math.round(ox + ux * along - uy * across), Math.round(oy + uy * along + ux * across), LIGHT[c]);
  // (let go: a grain of light at each point, longer than it is wide)
  if (k === 0) for (const e of ends) for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const a = x * ux + y * uy - 1, b = y * ux - x * uy, r = Math.hypot(a / 5.6, b / 3.6); if (r <= 1) put(Math.round(e.x) + x, Math.round(e.y) + y, LIGHT[r < 0.62 ? 0 : r < 0.84 ? 1 : 2]); }
  if (k === 1 || (k === 0 && big)) for (let y = -Math.ceil(R + 3); y <= R + 3; y++) for (let x = -Math.ceil(R + 3); x <= R + 3; x++) {
    const sx = Math.round(ox) + x, sy = Math.round(oy) + y, a = (sx - ox) * ux + (sy - oy) * uy, b = (sy - oy) * ux - (sx - ox) * uy, g = Math.atan2(b / R, a / N), fore = 0.5 + 0.5 * Math.cos(g), off = Math.abs(Math.hypot(a, b) - Math.hypot(N * Math.cos(g), R * Math.sin(g))), wide = (0.62 + 1.8 * fore * fore) * (k ? 1 : 0.8) * (big ? 1.3 : 1);
    if (off <= wide) put(sx, sy, LIGHT[off < wide * 0.5 ? (fore > 0.62 ? 0 : fore > 0.3 ? 1 : 2) : fore > 0.4 ? 2 : 3]);
  }
  // (it breaks: short splinters where the ring was, no two alike, each pointing on ahead)
  if (k >= 2) { const many = big ? 6 : 5; for (let n = 0; n < many; n++) { const r1 = Math.abs(Math.sin(n * 12.9898 + seed * 0.7) * 43758.5453) % 1, r2 = Math.abs(Math.sin(n * 78.233 + seed * 1.3) * 12543.123) % 1, g = ((n + 0.25 + 0.6 * r1) / many) * Math.PI * 2, far = (6 + 6 * r2) * (k === 2 ? 1 : 0.65) * (big ? 1.35 : 1), a0 = N * Math.cos(g) + (k - 2) * 4 * r1, b0 = R * Math.sin(g), lean = 0.32 * Math.sin(g);
    for (let s = 0; s <= far; s += 0.5) { const u = s / far, fat = Math.round((k === 2 ? 1.7 : 0.8) * Math.sin(Math.PI * Math.min(1, 0.15 + 0.85 * u)) * (0.7 + 0.5 * r2)); for (let q = -fat; q <= fat; q++) dot(a0 + s, b0 + s * lean + q, Math.abs(q) === fat && fat ? (u < 0.4 ? 3 : 2) : k === 2 ? (u < 0.3 ? 2 : u < 0.5 ? 1 : 0) : u < 0.5 ? 2 : 1); } } }
}
/** The bright round a wand draws that is whirled: an arc behind its mouth, thinning out. */
export function whirl(d: Uint8ClampedArray, him: Painted, cam: Cam, mouths: readonly (readonly [number, number, number])[]): void {
  void him; void cam;
  const n = mouths.length;
  for (let i = 0; i < n - 1; i++) { const a = mouths[i], b = mouths[i + 1], u = i / (n - 1), steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) + 1, r = 0.4 + 1.8 * (1 - u);
    for (let s = 0; s <= steps; s++) { const x = a[0] + ((b[0] - a[0]) * s) / steps, y = a[1] + ((b[1] - a[1]) * s) / steps; for (let q = -Math.round(r); q <= Math.round(r); q++) { const px = Math.round(x), py = Math.round(y + q); if (px < 2 || py < 2 || px >= C.w - 2 || py >= C.h - 2) continue; const c = LIGHT[u < 0.25 && !q ? 1 : u < 0.55 ? 2 : 3], k = (py * C.w + px) * 4; if (him.px.d[k + 3] && him.z[k / 4] > a[2] + 2) continue; d.set([c[0], c[1], c[2], 255], k); } } }
}
