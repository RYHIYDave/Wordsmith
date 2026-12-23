// THE OPEN DUNES' SIX: THE SHOW over the body (docs/art/ATTACK_STANDARD.md 4.5, second to it always): the path a blow took, drawn behind
// it; the sand it throws up; the crack where a pillar lands. All in the picture's own pixels; the enemy's pink and gold, and sand.
import { Px } from '../engine/px';
import { FLAME } from './mkit';
import type { V3 } from './skeleton';
import { project } from './skeleton';
import { Fig, SAND, TAU, hash, lerp3 } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';

export function dot(px: Px, x: number, y: number, c: string, size = 1, a = 255, under = false): void {
  const v = parseInt(c.slice(1), 16);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const X = Math.round(x) + i;
    const Y = Math.round(y) + j;
    if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) continue;
    const o = (Y * px.w + X) * 4;
    if (under && px.d[o + 3]) continue;
    const k = a / 255;
    px.d[o] = px.d[o] * (1 - k) + ((v >> 16) & 255) * k;
    px.d[o + 1] = px.d[o + 1] * (1 - k) + ((v >> 8) & 255) * k;
    px.d[o + 2] = px.d[o + 2] * (1 - k) + (v & 255) * k;
    px.d[o + 3] = Math.max(px.d[o + 3], a);
  }
}
/** THE PATH OF A BLOW behind it, under the figure: from the frame it set off to where it is (and gone two frames after it lands). `edge`
 *  gives the outer and the inner end of what struck, in its own lengths, at a pose. */
export function smearOf<P>(px: Px, C: Canvas, yaw: number, c: Clip<P>, f: number, frames: number, edge: (p: P) => readonly [V3, V3], colours: readonly string[]): void {
  const hit = c.hit ?? -1;
  if (f <= hit - frames || f > hit + 2) return;
  const g = new Fig(yaw);
  const here = c.carry?.(f) ?? [0, 0];
  const to = Math.min(f, hit);
  const from = hit - frames + Math.max(0, f - hit) * frames * 0.4;
  const N = 260;
  // (through where it was at each of its frames in one curve, not corner to corner)
  const P3 = [hit - frames, hit - frames / 2, hit].map((t) => { const e = edge(c.pose(t)); const cc = c.carry?.(t) ?? [0, 0]; return e.map((p): V3 => [p[0] + cc[0] - here[0], p[1] + cc[1] - here[1], p[2]]); });
  const curve = (n: 0 | 1, u: number): V3 => {
    const [a, b, d] = [P3[0][n], P3[1][n], P3[2][n]];
    const w = [(u - 0.5) * (u - 1) * 2, -4 * u * (u - 1), 2 * u * (u - 0.5)];
    return [0, 1, 2].map((i) => a[i] * w[0] + b[i] * w[1] + d[i] * w[2]) as unknown as V3;
  };
  for (let i = 0; i <= N; i++) {
    const t = from + ((to - from) * i) / N;
    const old = 1 - i / N;
    const u = (t - hit + frames) / frames;
    const e = [curve(0, u), curve(1, u)] as const;
    for (let j = 0; j <= 44; j++) {
      const r = j / 44;
      if (r > 0.16 && hash(j, 3, 5) < old * 0.85) continue;
      if (r > 1 - old * 0.6) continue;
      const p = lerp3(e[0], e[1], r);
      const q = project(g.W([p[0], p[1], Math.max(0, p[2])]), 'front');
      dot(px, C.ax + q[0], C.ay + q[1], colours[r < 0.09 ? 0 : old > 0.6 ? 1 : 2 + (j % 2)], 2, 255 - Math.round(old * 120), true);
    }
  }
}
export const PINKISH = [FLAME[2], FLAME[2], '#fff0d8', FLAME[3]] as const;
export const SANDY = [FLAME[2], '#e0b26c', '#fff2cc', '#f4d69a'] as const;

/** SAND THROWN UP at a place on the floor, `age` seconds ago: a crown of it, up and out and down; `size` its reach in pixels. */
export function crown(px: Px, x: number, y: number, age: number, size: number, seed = 1): void {
  if (age < 0 || age > 0.9) return;
  const n = Math.round(size * 7);
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, seed) * TAU;
    const v = 0.25 + hash(i, 2, seed) * 0.75;
    const r = size * v * (1 - (1 - Math.min(1, age / 0.5)) ** 2);
    const up = size * (1.2 + hash(i, 3, seed) * 3.6) * (1.25 - v) * age * 2.4 - 340 * age * age;
    if (up < 0) continue;
    dot(px, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5 - up, SAND[Math.floor(hash(i, 4, seed) * 5)], i % 11 === 0 ? 4 : i % 4 === 0 ? 3 : 2);
  }
  // (and a low ring of it running out over the floor)
  if (age < 0.4) for (let i = 0; i < size * 5; i++) {
    const a = hash(i, 5, seed) * TAU;
    const r = size * (0.5 + age * 3.4) * (0.86 + hash(i, 6, seed) * 0.2);
    dot(px, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5 - hash(i, 7, seed) * 5, i % 3 ? '#f4d69a' : '#fff2cc', 2, 255 - Math.round(age * 500));
  }
}
/** THE FLOOR BROKEN where something heavy came down: cracks out from it, burning pink a moment, then dark, then sanded over. */
export function broken(px: Px, x: number, y: number, age: number, size: number, seed = 3): void {
  if (age < 0 || age > 2.2) return;
  const a0 = age < 1.4 ? 1 : 1 - (age - 1.4) / 0.8;
  for (let i = 0; i < 11; i++) {
    let a = (i / 11) * TAU + hash(i, 1, seed) * 0.4;
    let X = x;
    let Y = y;
    const long = size * (0.5 + hash(i, 2, seed) * 0.6) * Math.min(1, age / 0.06 + 0.3);
    for (let r = 0; r < long; r += 1) {
      if (r % 9 < 1) a += (hash(i, Math.floor(r / 9), seed + 1) - 0.5) * 1.1;
      X += Math.cos(a);
      Y += Math.sin(a) * 0.5;
      const w = r < long * 0.4 ? 3 : r < long * 0.75 ? 2 : 1;
      dot(px, X, Y, age < 0.12 ? FLAME[4] : age < 0.3 ? FLAME[2] : '#5a4460', w, Math.round(230 * a0));
    }
  }
}
/** A blow landing on him: a spark of the enemy's fire, four frames. */
export function spark(px: Px, x: number, y: number, frame: number, size: number): void {
  if (frame < 0 || frame > 4) return;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + hash(i, 1, 9) * 0.3;
    const far = size * (0.5 + hash(i, 2, 9) * 0.8) * (0.55 + frame * 0.25);
    for (let r = far * frame * 0.2; r < far; r += 1) dot(px, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, frame < 1 ? '#ffffff' : r < far * 0.5 ? FLAME[4] : FLAME[2], r < far * 0.6 ? 2 : 1);
  }
}
