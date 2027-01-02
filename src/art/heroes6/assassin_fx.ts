// WHAT THE ASSASSIN LEAVES BEHIND, of the same hand as he: the marks on whoever he has cut (one small jade cut each, one to ten), and the moment they are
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
/**
 * HIS MARKS: short cuts side by side, all slanting one way, as a claw leaves them; none ever crosses another. Five to a row, the sixth to the tenth in a second row under the first; a row that is
 * full is a tone brighter. Each cut is set dot by dot: `tall` dots high, one dot at its two ends, two between, a dark line on its right so that it stands on a pale body.
 */
const ROW = 5, MOST = 10, STEP = 4;
/** (how much lower each of five begins than the highest: a claw's nails are not of one length) */
const NAIL = [1, 0, 0, 1, 2] as const;
function claws(p: Px, n: number, left: number, top: number, tall: number, lit: boolean): void {
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / ROW), full = n >= (row + 1) * ROW, hi = lit ? 5 : full ? 4 : 3;
    for (let y = 0; y < tall; y++) {
      const end = y === 0 || y === tall - 1, x = left + (i % ROW) * STEP + Math.floor((tall - 1 - y) / 2), Y = top + row * (tall + 3) + NAIL[i % ROW] + y;
      p.set(x, Y, TONES[end ? hi - 1 : hi]);
      if (!end) p.set(x + 1, Y, TONES[hi - 1]);
      p.set(x + (end ? 1 : 2), Y, DARK);
      if (y === tall - 1) p.set(x, Y + 1, DARK);
    }
  }
}
/** How broad `n` of them are, and how high. */
const broad = (n: number, tall: number): number => (Math.min(n, ROW) - 1) * STEP + Math.floor((tall - 1) / 2) + 3, high = (n: number, tall: number): number => (n > ROW ? 2 * tall + 3 : tall) + 3;
export const MARK = { w: 32, h: 28, ax: 16, ay: 14, most: MOST };
/** So many marks on a body, their middle on its breast. */
export function paintMarks(n: number): Px {
  const p = new Px(MARK.w, MARK.h), tall = 8;
  claws(p, n, MARK.ax - Math.floor(broad(n, tall) / 2), MARK.ay - Math.floor(high(n, tall) / 2), tall, false);
  return p;
}
export const PAID = { w: 240, h: 176, ax: 120, ay: 88, frames: 7 };
/**
 * ALL OF THEM PAID, picture `i` of seven (thirty a second: a quarter of a second and it is over). The eight marks open as eight cuts of light right through him, thin at both ends, brightest where they
 * leave the body: the longest as long as on his page, the others half and a third of it. ALL OF IT LIES BEHIND THE TWO OF THEM: one sees him, his hand on that shoulder, and the light bursting
 * out past them. Then each is torn, from the body outward, into pieces that go one after another.
 * [through him: across, down; its lean; how long; how broad; its bow; when it opens]
 */
const EIGHT_CUTS = [[4, -8, -17, 214, 11, 7, 0], [-4, -6, 24, 112, 9, -5, 0], [6, 4, -52, 118, 9, 5, 0.4], [-2, 2, 71, 104, 8, -4, 0.4], [2, 10, -78, 78, 8, 3, 0.8], [-6, 8, -36, 72, 7, -3, 0.8], [5, 2, 48, 76, 7, 3, 0.4], [0, 12, 6, 80, 7, 3, 0.8]] as const;
export function paintPaid(i: number): Px {
  const p = new Px(PAID.w, PAID.h), body: { x: number; y: number; t: number }[] = [];
  EIGHT_CUTS.forEach(([x, y, d, far, wide, bow, late], k) => {
    const t = i - late;
    if (t < 0) return;
    const long = t < 0.7 ? far * 0.62 : far, thin = t < 2.4 ? 1 : Math.max(0.3, 1 - (t - 2.4) * 0.2), torn = Math.max(0, t - 1.9) / 4.1;
    const a = (d * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    for (let Y = 0; Y < p.h; Y++) for (let X = 0; X < p.w; X++) {
      const dx = X + 0.5 - PAID.ax - x, dy = Y + 0.5 - PAID.ay - y, u = (dx * c + dy * s) / (long / 2), v0 = -dx * s + dy * c;
      if (Math.abs(u) > 1) continue;
      const v = v0 - bow * (0.5 - u * u), w = (wide / 2) * thin * (1 - Math.abs(u)) ** 0.85;
      if (Math.abs(v) > Math.max(0.55, w)) continue;
      // (torn across at a slant into pieces of eleven to seventeen dots, nearest the body first, each a little shorter than its place)
      const cut = (u * long) / 2 + v * 0.9, len = 11 + 6 * hash(k, 9, 3), n = Math.floor(cut / len), in_ = cut / len - n;
      if (torn > 0 && (hash(n + 40, k, 21) * 0.55 + Math.abs(u) * 0.75 < torn * 1.25 || in_ < (torn - 0.3) * 0.8)) continue;
      const near = 1 - Math.abs(u), hi = near > 0.42 ? 5 : near > 0.2 ? 4 : 3;
      body.push({ x: X, y: Y, t: Math.max(1, hi - (v > w * 0.3 ? 2 : v < -w * 0.45 ? 1 : 0) - (torn > 0.6 ? 1 : 0)) });
    }
  });
  // (a thin dark line under them, so that they stand on a pale floor; where two cross, the brighter one)
  for (const q of body) for (const [ax, ay] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) p.set(q.x + ax, q.y + ay, DARK);
  const top = new Map<number, number>();
  for (const q of body) { const k = q.y * p.w + q.x; if ((top.get(k) ?? -1) < q.t) top.set(k, q.t); }
  for (const [k, t] of top) p.set(k % p.w, Math.floor(k / p.w), TONES[t]);
  return p;
}

export const SLIT = { w: 132, h: 132, ax: 66, ay: 66, frames: 5, ways: 12 };
/**
 * ONE THIN CUT, as he goes through somebody on his way to the next: picture `i` of five (thirty a second), lying `way`/12 of a half round from straight across (turning down to the right).
 * There at once, a hair's breadth at both ends; then it is torn from the end he came from, and gone. A little bowed, as a blade goes. Never as broad as a finger: eight of them one after
 * another must be eight, and not a tangle.
 */
export function paintSlit(way: number, i: number): Px {
  const p = new Px(SLIT.w, SLIT.h), a = (way / SLIT.ways) * Math.PI, c = Math.cos(a), s = Math.sin(a), body: { x: number; y: number; t: number }[] = [];
  const half = [34, 54, 54, 52, 48][i], wide = [5.2, 4.6, 3.2, 2.2, 1.4][i], torn = [0, 0, 0.22, 0.55, 0.82][i];
  for (let Y = 0; Y < p.h; Y++) for (let X = 0; X < p.w; X++) {
    const dx = X + 0.5 - SLIT.ax, dy = Y + 0.5 - SLIT.ay, u = (dx * c + dy * s) / half, v = -dx * s + dy * c - 2.2 * (0.4 - u * u);
    if (Math.abs(u) > 1) continue;
    const w = (wide / 2) * (1 - Math.abs(u) ** 1.5);
    if (Math.abs(v) > Math.max(0.5, w)) continue;
    // (torn at a slant into short pieces, those behind him first)
    const cut = u * half + v * 1.1, n = Math.floor(cut / 7), in_ = cut / 7 - n;
    if (torn > 0 && (hash(n + 60, way, 5) * 0.6 + (1 - (u + 1) / 2) * 0.6 < torn || in_ < torn * 0.5)) continue;
    body.push({ x: X, y: Y, t: Math.abs(v) < w * 0.45 && i < 3 ? 5 : i < 3 ? 4 : 3 });
  }
  if (i < 3) for (const q of body) for (const [ax, ay] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) p.set(q.x + ax, q.y + ay, DARK);
  for (const q of body) p.set(q.x, q.y, TONES[q.t]);
  return p;
}
export const SCAR = { w: 40, h: 40, ax: 20, ay: 20 };
/** WHAT IS LEFT OF IT on whoever stands there struck and does not know it yet: a line of light as long as he is broad. */
export function paintScar(way: number): Px {
  const p = new Px(SCAR.w, SCAR.h);
  cut(p, SCAR.ax, SCAR.ay, (way / SLIT.ways) * 180, 25, 2.6, 5);
  return p;
}

export const TALLY = { w: 36, h: 24, ay: 20, most: MOST };
/** THE COUNT OVER THE HEAD OF ONE OF A CROWD (they are too small to carry it on the breast): the same marks, a little shorter, their foot over the head. `lit`: as one more comes, white. */
export function paintTally(n: number, lit = false): Px {
  const p = new Px(TALLY.w, TALLY.h), tall = 7;
  claws(p, n, TALLY.w / 2 - Math.floor(broad(n, tall) / 2), TALLY.ay - high(n, tall), tall, lit);
  return p;
}
