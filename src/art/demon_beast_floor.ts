// THE FLOOR THAT OPENS UNDER THE BEAST (art/demon_beast.ts crackAt): a long torn crack across the way he faces, his cyan fire down in it, seen as the game looks
// down on it. No circle, no star, no cross: one jagged split, and short splinters off its two ends.
import type { V3 } from './skeleton';

const hash = (n: number): number => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
/** A line of teeth: a value at each whole `u`, straight between them. */
const teeth = (u: number, seed: number): number => { const i = Math.floor(u), k = u - i; return (hash(i + seed * 57) * (1 - k) + hash(i + 1 + seed * 57) * k) * 2 - 1; };
const noise = (x: number, y: number, s: number): number => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (i: number, j: number): number => hash(i * 3.7 + j * 91.3 + s * 17); return (h(X, Y) * (1 - a) + h(X + 1, Y) * a) * (1 - b) + (h(X, Y + 1) * (1 - a) + h(X + 1, Y + 1) * a) * b; };
/** Half its length, half its width where it is widest, and how far before him its middle lies. */
export const CRACK = { long: 122, wide: 41, mid: 6 };
/** Is a place of the floor (his own measure, from his foot's point: ahead, to his left) in the crack? Under 0 it is, and by how much. */
export function crackEdge(x: number, y: number, open: number): number {
  const u = Math.abs(y) / CRACK.long;
  if (u >= 1) return 99;
  const line = CRACK.mid + teeth(y / 21 + 40, 1) * 9 * (0.35 + 0.65 * u), w = CRACK.wide * Math.pow(1 - Math.pow(u, 1.7), 0.85) * open, rough = Math.min(1, 0.35 + open);
  return x > line ? x - line - w - teeth(y / 9 + 80, 2) * 4.5 * rough * (1 - u) : line - x - w - teeth(y / 11 + 120, 3) * 5.5 * rough * (1 - u);
}
/** Splinters: thin cracks that run off its two ends and out of its teeth. */
const SPLINTERS: readonly (readonly (readonly [number, number])[])[] = [[[4, 100], [16, 121], [10, 139], [20, 156]], [[2, -98], [-10, -118], [-3, -137], [-14, -152]], [[40, 62], [56, 74], [58, 90]], [[-30, 58], [-46, 69], [-47, 84]], [[38, -56], [57, -66], [61, -84]], [[-32, -60], [-47, -74], [-45, -90]]];
export function splinter(x: number, y: number, open: number): number {
  let best = 99;
  for (const s of SPLINTERS) for (let i = 0; i + 1 < s.length; i++) { const [ax, ay] = s[i], [bx, by] = s[i + 1], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), along = (i + t) / (s.length - 1); if (along > open * 1.15) continue; best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t) - 2.1 * (1 - along) * open - 0.35); }
  return best;
}
/** Tones of it, dark rock to white fire; -1 none of it there. `away` is the way from the eye along the floor. */
export const CRACK_INK: readonly V3[] = [[13, 14, 24], [22, 24, 40], [12, 62, 78], [20, 120, 140], [34, 196, 212], [122, 240, 236], [226, 255, 252]];
export function crackTone(x: number, y: number, open: number, away: readonly [number, number], t: number): number {
  if (open < 0.01) return -1;
  const e = crackEdge(x, y, open);
  if (e > 0) { const s = splinter(x, y, open); return s < 0 ? (s < -0.8 ? 5 : 4) : e < 1.3 && open > 0.05 ? 3 : -1; }
  // (the eye goes on down past the edge to the wall behind: how deep it meets it)
  let h = 0;
  while (h < 90 && crackEdge(x + away[0] * h, y + away[1] * h, open) < 0) h += 1.5;
  const deep = h * 0.577;
  if (open < 0.2) return deep > 3 ? 6 : deep > 1.5 ? 5 : 4;
  // (rock at its lip, then his fire standing up the wall in tongues; what lies deeper than that is dark again, with the fire's veins through it)
  const tongue = 20 - 13 * noise(y / 7 + x / 40, t * 4, 4) - 5 * Math.abs(noise(y / 3.1, t * 7, 6) - 0.5), k = deep - tongue;
  if (k < 0) return deep < 2.2 ? 1 : k > -2.2 ? 2 : 0;
  const vein = Math.abs(noise(x / 9 + t * 1.6, y / 13 - t * 0.9, 9) - 0.5) + 0.5 * Math.abs(noise(x / 4 - t * 2, y / 5, 12) - 0.5), fade = k / 26;
  const heat = 1.15 - fade - vein * 2.2;
  return heat > 0.92 ? 6 : heat > 0.66 ? 5 : heat > 0.38 ? 4 : heat > 0.1 ? 3 : heat > -0.25 ? 2 : 0;
}
