// WHAT THE ASSASSIN LEAVES BEHIND, of the same hand as he: the marks on whoever he has cut (one small jade cut each, one to eight), and the moment they are
// all paid at once (they open, all together, along the ways they were cut).
import { Px } from '../../engine/px';
import { hash } from '../kit';

const DARK = '#062430', TONES = ['#0f665f', '#1a9577', '#36c08e', '#78e0ac', '#c4fbd6', '#ffffff'] as const;
/** One cut: a spindle from `a` along `deg`, long and wide; its upper half a tone lighter; a dark line under it. */
function cut(p: Px, x: number, y: number, deg: number, long: number, wide: number, hi: number, broken = 0, seed = 0): void {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  const at = (d: number): number => (wide / 2) * (1 - Math.abs(d / (long / 2)) ** 1.6);
  for (const pass of [0, 1]) for (let Y = 0; Y < p.h; Y++) for (let X = 0; X < p.w; X++) {
    const dx = X + 0.5 - x, dy = Y + 0.5 - y, u = dx * c + dy * s, v = -dx * s + dy * c, w = at(u);
    if (Math.abs(u) > long / 2 + pass * 0) continue;
    if (broken && hash(Math.floor((u + 99) / 3), seed, 17) < broken) continue;
    if (!pass) { if (v > -w - 0.4 && v < w + 1.3 && !p.has(X, Y)) p.set(X, Y, DARK); continue; }
    if (Math.abs(v) <= Math.max(0.55, w)) p.set(X, Y, TONES[Math.max(0, Math.min(5, hi - (v > w * 0.25 ? 2 : v > -w * 0.4 ? 1 : 0)))]);
  }
}
/** Where on a body each of the eight sits (from the middle of its breast), and how it leans. */
const EIGHT = [[-3, -2, 52], [3, 3, -40], [-1, 7, 48], [4, -5, 58], [-6, 4, -46], [1, 1, -52], [6, 8, 44], [-5, -7, -38]] as const;
export const MARK = { w: 24, h: 28, ax: 12, ay: 14 };
/** So many marks on a body. */
export function paintMarks(n: number): Px {
  const p = new Px(MARK.w, MARK.h);
  EIGHT.slice(0, n).forEach(([x, y, d]) => cut(p, MARK.ax + x, MARK.ay + y, d, 7.5, 2.4, 4));
  return p;
}
export const PAID = { w: 104, h: 104, ax: 52, ay: 52, frames: 8 };
/** All of them paid, picture `i` of eight (thirty a second): each cut tears open along its own line, stands white for two pictures, and is rags. */
export function paintPaid(i: number, n = 8): Px {
  const p = new Px(PAID.w, PAID.h);
  EIGHT.slice(0, n).forEach(([x, y, d], k) => {
    const t = i - (k % 3) * 0.5;
    if (t < 0) return;
    const long = t < 1 ? 34 : t < 3 ? 62 + 16 * hash(k, 2, 5) : 60, wide = t < 1 ? 7 : t < 2 ? 8 : Math.max(1.4, 6.5 - t), hi = t < 2 ? 5 : t < 3 ? 4 : t < 5 ? 3 : 2;
    const c = Math.cos((d * Math.PI) / 180), s = Math.sin((d * Math.PI) / 180), off = Math.max(0, t - 2) * 2.4 * (k % 2 ? 1 : -1);
    if (t < 7) cut(p, PAID.ax + x * 2.3 + c * off, PAID.ay + y * 2 + s * off, d, long, wide, hi, t < 3 ? 0 : 0.25 + 0.13 * (t - 3), k + i);
  });
  return p;
}
