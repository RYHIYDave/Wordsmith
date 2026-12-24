// WHAT THE ASSASSIN LEAVES BEHIND, of the same hand as he: the marks on whoever he has cut (one small jade cut each, one to eight), and the moment they are
// all paid at once (they open, all together, along the ways they were cut).
import { Px } from '../../engine/px';
import { hash } from '../kit';

const DARK = '#062430', TONES = ['#0f665f', '#1a9577', '#36c08e', '#78e0ac', '#c4fbd6', '#ffffff'] as const;
/** One cut: a spindle from `a` along `deg`, long and wide; its upper half a tone lighter; a dark line under it. */
function cut(p: Px, x: number, y: number, deg: number, long: number, wide: number, hi: number): void {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  const at = (d: number): number => (wide / 2) * (1 - Math.abs(d / (long / 2)) ** 1.6);
  for (const pass of [0, 1]) for (let Y = 0; Y < p.h; Y++) for (let X = 0; X < p.w; X++) {
    const dx = X + 0.5 - x, dy = Y + 0.5 - y, u = dx * c + dy * s, v = -dx * s + dy * c, w = at(u);
    if (Math.abs(u) > long / 2) continue;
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
export const PAID = { w: 224, h: 176, ax: 112, ay: 88, frames: 8 };
/** One slash: a bowed blade of light from tail to point, thickest at a third of its way. `eaten`: so much of it is gone from the tail on; `rent`: torn once. */
function slash(p: Px, x: number, y: number, deg: number, long: number, wide: number, bow: number, hi: number, eaten: number, rent: number): void {
  const a = (Math.abs(deg) * Math.PI) / 180, way = deg < 0 ? -1 : 1, c = Math.cos(a), s = Math.sin(a) * way;
  for (const pass of [0, 1]) for (let Y = 0; Y < p.h; Y++) for (let X = 0; X < p.w; X++) {
    const dx = X + 0.5 - x, dy = Y + 0.5 - y, u = (dx * c + dy * s) / long + 0.5;
    if (u < eaten || u > 1 || (rent && Math.abs(u - rent) < 0.035)) continue;
    const v = -dx * s + dy * c - bow * (4 * u * (1 - u) - 0.75), w = (wide / 2) * (u < 0.34 ? (u / 0.34) ** 0.7 : ((1 - u) / 0.66) ** 1.1) * (eaten ? Math.min(1, (u - eaten) * 7) : 1);
    if (!pass) { if (v > -w - 1.1 && v < w + 1.5 && !p.has(X, Y)) p.set(X, Y, DARK); continue; }
    if (Math.abs(v) <= Math.max(0.5, w)) p.set(X, Y, TONES[Math.max(0, Math.min(5, hi - (v > w * 0.35 ? 2 : v > -w * 0.3 ? 0 : 1)))]);
  }
}
/**
 * ALL OF THEM PAID, picture `i` of eight (thirty a second): the eight marks open as eight long slashes right through him and a tile out on both sides, from his
 * throat to his knees, no two of one length or one lean. Two layers, for he stands between them: `behind` him six, before him two thin
 * ones (they leave him, and the one behind him, to be seen).      [through him: across, down; its lean; how long; how broad; its bow; when it opens]
 */
const BEHIND = [[-6, -31, -13, 188, 8, 7, 0], [14, -16, 19, 214, 8, -8, 0.5], [-9, 9, -27, 170, 8, 6, 0.9], [4, 24, 7, 146, 6, -5, 1.3], [14, -12, -47, 162, 7, -6, 1.1], [16, 8, 58, 128, 6, 5, 0.7]] as const;
const BEFORE = [[6, 14, -66, 140, 5, 5, 0.3], [17, 4, 76, 122, 5, -4, 0.8]] as const;
export function paintPaid(i: number, front: boolean): Px {
  const p = new Px(PAID.w, PAID.h);
  (front ? BEFORE : BEHIND).forEach(([x, y, d, far, wide, bow, late], k) => {
    const t = i - late, h = hash(k, front ? 5 : 3, 17);
    if (t < 0 || t > 6.3) return;
    const first = t < 0.7, w = t < 2.4 ? wide : Math.max(1, wide - (t - 2.4) * 1.9), hi = t < 2.6 ? 5 : t < 4 ? 4 : 3;
    slash(p, PAID.ax + x, PAID.ay + y, d, first ? far * 0.6 : far, w, bow, hi, t < 2.6 ? 0 : Math.min(0.9, (t - 2.6) * (0.16 + 0.08 * h)), t < 3.4 ? 0 : 0.6 + 0.25 * h);
  });
  return p;
}
