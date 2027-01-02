// A CALM FLOOR FOR THE RAVEN QUEEN, for the pages and films made before anything is baked (raven_hold_page.ts, raven_glide_film.ts): the floor in large quiet stones that stay where they are, her shadow, THE BREATH ALONG
// HER HEM, and her on it. All in her own dots; the floor goes as her painter sees it (one dot ahead of her is 0.707 across and 0.354 down).
import type { Frame } from '../../src/art/first/raven';
import { CANVAS } from '../../src/art/first/raven';

/** How far each side turns her to her left, degrees (godot/scripts/first/first.gd SPIN). */
export const SPIN: Readonly<Record<string, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
export type P2 = readonly [number, number];
/** A way in her own room (ahead, to her left), on the floor of the room. */
export const turned = (p: P2, side: string): P2 => { const a = (SPIN[side] * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, -(p[0] * s + p[1] * c)]; };
export const seen = (p: P2, up = 0): P2 => [(p[0] - p[1]) * 0.70711, (p[0] + p[1]) * 0.35355 - up * 0.86603];
const rnd = (a: number, b = 0): number => { const x = Math.sin(a * 127.1 + b * 311.7 + 13.37) * 43758.5453; return x - Math.floor(x); };

export class Stage {
  d: Uint8ClampedArray;
  constructor(readonly w: number, readonly h: number) { this.d = new Uint8ClampedArray(w * h * 4); }
  dot(x: number, y: number, c: readonly number[], a = 1): void { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const o = (y * this.w + x) * 4; for (let k = 0; k < 3; k++) this.d[o + k] = this.d[o + k] * (1 - a) + c[k] * a; this.d[o + 3] = 255; }
  /** `at`: what place of the floor lies under the dot (cx, cy). */
  floor(at: P2, cx: number, cy: number, plain = false, base: readonly [number, number, number] = [84, 83, 96]): void {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const sx = (x - cx) / 0.70711, sy = (y - cy) / 0.35355, fx = (sx + sy) / 2 + at[0], fy = (sy - sx) / 2 + at[1], S = 78, i = Math.floor(fx / S), j = Math.floor(fy / S + (i % 2 ? 0.5 : 0)), u = fx / S - i, v = fy / S + (i % 2 ? 0.5 : 0) - j, edge = Math.min(u, v, 1 - u, 1 - v) < 0.014, k = plain ? 0 : edge ? -9 : (rnd(i, j) - 0.5) * 9;
      const o = (y * this.w + x) * 4; this.d[o] = base[0] + k; this.d[o + 1] = base[1] + k; this.d[o + 2] = base[2] + k; this.d[o + 3] = 255;
    }
  }
  shadow(cx: number, cy: number, r: number): void { for (let y = -r; y <= r; y++) for (let x = -r * 2; x <= r * 2; x++) { const q = (x / (r * 1.9)) ** 2 + (y / r) ** 2; if (q < 1) this.dot(cx + x, cy + y, [22, 20, 32], q < 0.45 ? 0.5 : 0.28); } }
  her(f: Frame, cx: number, cy: number, c: { w: number; h: number; ax: number; ay: number } = CANVAS): void { const d = f.drawn.px.d; cx = Math.round(cx); cy = Math.round(cy); for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const s = (y * c.w + x) * 4; if (d[s + 3]) this.dot(cx - c.ax + x, cy - c.ay + y, [d[s], d[s + 1], d[s + 2]], d[s + 3] / 255); } }
  /** So many times as large, dot for dot. */
  large(k: number): Uint8Array { const o = new Uint8Array(this.w * k * this.h * k * 4); for (let y = 0; y < this.h * k; y++) for (let x = 0; x < this.w * k; x++) { const s = (Math.floor(y / k) * this.w + Math.floor(x / k)) * 4, t = (y * this.w * k + x) * 4; for (let c = 0; c < 4; c++) o[t + c] = this.d[s + c]; } return o; }
}
/** THE BREATH ALONG HER HEM: where she glides a low smoke, nearly black, stays behind where the hem has been, with a cold glint in it here and there, and is gone in half a second; where she stands almost nothing.
 * `way(t)`: where the middle of her hem is at a time and how fast she goes (dots, dots a second). Each puff is told by its number alone. */
export const LASTS = 0.5, BORN = 90;
export function breath(stage: Stage, t: number, way: (t: number) => { at: P2; fast: number }, to: (p: P2, up: number) => P2): void {
  for (let n = Math.floor((t - LASTS) * BORN); n <= t * BORN; n++) {
    const b = n / BORN, age = (t - b) / LASTS;
    if (age < 0 || age >= 1) continue;
    const w = way(b), fast = Math.min(1, w.fast / 150);
    if (rnd(n, 1) > 0.06 + 0.94 * fast) continue;
    const a = rnd(n, 2) * Math.PI * 2, r = (8 + 6 * fast) * Math.sqrt(rnd(n, 3)), at: P2 = [w.at[0] + Math.cos(a) * r, w.at[1] + Math.sin(a) * r], big = (2.2 + 3.4 * rnd(n, 4)) * (0.5 + 0.5 * fast) * (age < 0.25 ? 0.6 + 1.6 * age : 1) * (1 - 0.75 * Math.max(0, age - 0.35) / 0.65), [x, y] = to(at, 1 + 2.5 * age * rnd(n, 5));
    for (let j = -Math.ceil(big); j <= big; j++) for (let i = -Math.ceil(big * 2.7); i <= big * 2.7; i++) { const q = (i / (big * 2.6)) ** 2 + (j / big) ** 2; if (q < 1 - 0.35 * rnd(i + n, j)) stage.dot(x + i, y + j, [9, 10, 22], (q < 0.4 ? 0.68 : 0.42) * (1 - age * 0.5)); }
    if (rnd(n, 6) < 0.13 * fast && age > 0.1 && age < 0.85) stage.dot(x + (rnd(n, 7) - 0.5) * 6, y - 1 - 3 * age, age < 0.5 ? [150, 236, 244] : [60, 150, 180], 1);
  }
}
