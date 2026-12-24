// FLOOR 18'S REFLECTIONS ANEW: A BROKEN MIRROR THAT KEPT THE HERO IT LAST SAW. Behind the game's DANCERS_ANEW, off.
// Made from the pictures of the heroes' NEW bodies as their copies were baked from them (assets/monsters/reflection*_anew of feat/heroes-join
// 967ec2982): every move is the hero's own, dot for dot; the Warlock, who has no new body, from today's copy of him. What is done to each picture:
//   1. COLD SILVER: its light only is kept, in seven tones of a mirror's silver; what glows on it keeps the enemy's pink.
//   2. IT IS BROKEN: nine pieces, their edges straight, the same nine on the body whatever it does; no two lie quite in one plane, so each has slid a
//      dot or two from the next, shows it a tone lighter or darker, with its own band of light across it; between them one sees through.
//   3. Struck, the pieces start apart and fall to again; woken, they come together; struck down and thrown, they go each its own way.
import { hash } from './desert_kit';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import { Px } from '../engine/px';

export const RT = {
  silver: ['#0f1230', '#20274e', '#3c4a74', '#667a9c', '#98abc2', '#cbd8e2', '#ffffff'],
  silver2: ['#141030', '#29244e', '#4b4672', '#777499', '#a6a5be', '#d5d4e0', '#ffffff'],
  silver3: ['#0c1428', '#1a2b44', '#345064', '#5c7f8e', '#8fadb6', '#c6d8dc', '#ffffff'],
  glow: ['#4a0c34', '#8a1650', '#c42468', '#f0447e', '#ff7ca4', '#ffb8cc', '#fff2f4'],
} as const;
export const BROKEN_COLOURS: readonly Record<string, string>[] = [{}, { silver: 'silver2' }, { silver: 'silver3' }];
export interface Src { w: number; h: number; d: Uint8Array; ax: number; ay: number }
/** The nine pieces' middles on the body, dots from its feet; the way each has slid; how it leans to the light. */
const PIECES: readonly (readonly [number, number, number, number, number])[] = [
  [-6, -58, -1, -1, 1], [9, -50, 2, 0, -1], [-13, -43, -2, 0, 0], [1, -37, 0, 1, 1], [17, -33, 2, 1, 0], [-10, -25, -1, 1, -1], [7, -20, 1, 0, 1], [-7, -7, -1, 0, 0], [12, -5, 2, 1, -1],
];
const tones = (k: keyof typeof RT): readonly (readonly [number, number, number])[] => RT[k].map((s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)] as const);
const SILVER = tones('silver'), GLOW = tones('glow');
export interface Break { apart: number; dim?: number; flash?: number; fly?: number; whole?: boolean; dead?: boolean; dull?: boolean }
export const BROKEN_CANVAS = { w: 420, h: 380, ax: 210, ay: 240 };
export function broken(s: Src, o: Break): Px {
  const C = BROKEN_CANVAS;
  const px = new Px(C.w, C.h);
  const near = (X: number, Y: number): number => { let b = 0, bd = 1e9; PIECES.forEach(([a, c], i) => { const d = (X - a) ** 2 * 1.25 + (Y - c) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  const lie = (i: number): readonly [number, number] => {
    const [a, c, u, v] = PIECES[i];
    let x = u * o.apart, y = v * o.apart;
    if (o.fly !== undefined) {
      // (each its own way: out and up, over, and down on the floor, where it lies)
      const t = o.fly, r = hash(i, 3, 2);
      x += (a * 1.5 + (r - 0.5) * 22) * t * 1.5 - 14 * t; y += Math.min(-c - 2 - 5 * hash(i, 5, 2), (-46 - 26 * r) * t + 128 * t * t);
    }
    return [Math.round(x), Math.round(y)];
  };
  const off = PIECES.map((_, i) => lie(i));
  // (the light on it: its own light and dark spread over the seven tones)
  const L = (k: number): number => (s.d[k] * 0.32 + s.d[k + 1] * 0.52 + s.d[k + 2] * 0.16) / 255;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const k = (y * s.w + x) * 4;
    if (s.d[k + 3] < 250) continue;
    const r = s.d[k], g = s.d[k + 1], b = s.d[k + 2];
    const X = Math.round(x - s.ax), Y = Math.round(y - s.ay);
    const glow = r - g > 58 && r > b * 0.98 && r > 90;
    const i = near(X, Y);
    let c: readonly [number, number, number];
    let dx = 0, dy = 0;
    if (glow && !o.dull) { c = GLOW[Math.max(0, Math.min(6, Math.floor(L(k) * 6.9)))]; if (o.fly !== undefined || Math.abs(X) < 26) { if (!o.whole && o.fly !== undefined) [dx, dy] = off[i]; } } else {
      let t = Math.max(0, Math.min(6.6, 0.35 + L(k) ** 0.82 * 7.1));
      if (!o.whole) {
        [dx, dy] = off[i];
        t += PIECES[i][4] * 0.62;
        // (its own band of light, slanting)
        const band = (((X + Y * 0.62 + i * 11) % 27) + 27) % 27;
        if (band < 5) t += 1.25; else if (band < 6.2 || band > 25.6) t += 0.6;
        // (the edge of the piece: lit where it faces the light, dark where it does not)
        const e1 = near(X - 1, Y - 1) !== i, e2 = near(X + 1, Y + 1) !== i;
        if (e1) t = Math.max(t + 1.6, 5.2); else if (e2) t = Math.min(t - 1.6, 1.4);
      }
      t += (o.flash ?? 0) * 2.4 - (o.dim ?? 0);
      c = SILVER[Math.max(0, Math.min(6, Math.floor(t)))];
    }
    const u = C.ax + X + dx, v = C.ay + Y + dy;
    if (u < 1 || v < 1 || u >= C.w - 1 || v >= C.h - 1) continue;
    px.d.set([c[0], c[1], c[2], 255], (v * C.w + u) * 4);
  }
  if (!o.dead) edge(px, ENEMY_RIM);
  return px;
}
