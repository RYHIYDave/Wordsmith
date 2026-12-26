// THE QUEEN OF GLASS'S END in her new fight: she kneels as before (art/gqueen_anew_moves.ts DIE); then four long lines, each splitting once, run
// jagged through all of her from one point on her breast, across her face, her bodice and her skirt; and she comes apart along them, in pieces as
// broad as a shoulder: each slides off along its line, turns over once with the light on it, and breaks on the floor. Her crown falls last, turns
// over, and stands stuck in the stone on its points. Its clock is the game's too (godot/scripts/act3/gqueen_fight_marks.gd END).
import { drawQa } from './gqueen_anew';
import type { QaDrawn } from './gqueen_anew';
import { DIE, QA_MOVES, frameOf } from './gqueen_anew_moves';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Px } from '../engine/px';
import type { PaintView } from './skin';

export const END = { crack: 1.3, ran: 3.0, parts: 3.42, crown: 4.2, long: 6.6, fps: 20 } as const;
// (as she fights: gqueen_fight.ts QF_LOOK)
const LOOK = { cells: 8, bright: 0.74, train: false } as const;
const clamp = (v: number): number => Math.max(0, Math.min(1, v)), TAU = Math.PI * 2;
/** Her four lines: the way each runs (0 to the right, up is less), how far out it splits, how wide its two arms go. */
const LINES = [[-1.6, 90, 0.3], [-0.12, 20, 0.4], [1.32, 25, 0.42], [2.86, 21, 0.38]] as const;
/** How far line `i` lies aside at `r` dots out: straight runs with a sharp turn between, no two of a length. */
const jag = (i: number, r: number): number => { const q = r / 9, a = Math.floor(q), u = q - a, v = (n: number): number => (hash(i, n, 61) - 0.5) * 9 * Math.min(1, n / 2); return v(a) * (1 - u) + v(a + 1) * u; };
/** Which piece of her a dot is of: four about her heart, four between the arms of the lines, and the halves of her face. */
function piece(x: number, y: number): number {
  // (across her throat too: each half of her face by itself)
  if (y < -4 + jag(9, x + 40) * 0.5) return Math.atan2(x + jag(0, -y) * 0.8, -y) < -0.03 ? 8 : 9;
  const r = Math.hypot(x, y) || 1, at = (base: number, i: number): number => { let d = Math.atan2(y, x) - base - jag(i, r) / Math.max(7, r); d = ((d % TAU) + TAU + Math.PI) % TAU - Math.PI; return d; };
  let best = 0;
  for (let i = 0; i < 4; i++) {
    const [a, f, w] = LINES[i], open = r > f ? w * Math.min(1, (r - f) / 16) : 0, l = at(a - open, i), h = at(a + open, i + 4);
    if (r > f && l > 0 && h < 0) return 4 + i;
    if ((r > f ? h : at(a, i)) >= 0) best = i;
  }
  return best;
}
/** Her light and her dark kept, all of it ice: SHE TURNS TO CLEAR GLASS as the crack runs through her, from her breast outward (the page's: tools/gqueen_fight_drawn.py glassy). */
const ICE = [[22, 34, 92], [58, 88, 168], [124, 160, 226], [196, 220, 252], [250, 253, 255]] as const;
function clearGlass(src: Px): Px {
  const out = new Px(src.w, src.h);
  for (let j = 0; j < src.d.length; j += 4) if (src.d[j + 3]) {
    const l = Math.min(0.999, Math.max(0, ((src.d[j] + src.d[j + 1] + src.d[j + 2]) / 765) * 1.25 + 0.12)) * 4, i = Math.floor(l), u = Math.floor((l - i) * 2) / 2, a = ICE[i], b = ICE[Math.min(4, i + 1)];
    for (let n = 0; n < 3; n++) out.d[j + n] = Math.round(a[n] + (b[n] - a[n]) * u);
    out.d[j + 3] = src.d[j + 3];
  }
  return out;
}
interface Broken { whole: Px; glass: Px; crown: Px; comb: Px; d: QaDrawn; label: Uint8Array; o: [number, number]; mid: [number, number, number][]; top: [number, number] }
const KEPT = new Map<PaintView, Broken>();
function broken(view: PaintView): Broken {
  const have = KEPT.get(view);
  if (have) return have;
  const m = QA_MOVES.die, f = frameOf(m, Math.round(DIE.parts * m.fps)), d = drawQa(f, view, { ...LOOK, crown: false, noComb: true }), comb = drawQa(f, view, { ...LOOK, onlyComb: true }).px, crown = drawQa(f, view, { ...LOOK, noComb: true, onlyCrown: true }).px;
  const { w: W, h: H } = d.px, label = new Uint8Array(W * H).fill(255), mid = Array.from({ length: 10 }, () => [0, 0, 0] as [number, number, number]), o: [number, number] = [Math.round(d.head[0] + 1), Math.round(d.head[1] + 21)];
  // (her crown's band is of her crown)
  for (let k = 0; k < W * H; k++) if (d.px.d[k * 4 + 3] > 100) { const x = k % W, y = (k / W) | 0; if (crown.d[k * 4 + 3] > 250 && y < d.head[1] - 5) continue; const p = piece(x - o[0], y - o[1]); label[k] = p; mid[p][0] += x; mid[p][1] += y; mid[p][2]++; }
  for (const q of mid) if (q[2]) { q[0] /= q[2]; q[1] /= q[2]; }
  let cx = 0, cy = 0, n = 0;
  for (let k = 0; k < W * H; k++) if (crown.d[k * 4 + 3] > 100) { cx += k % W; cy += (k / W) | 0; n++; }
  const out = { whole: d.px, glass: clearGlass(d.px), crown, comb, d, label, o, mid, top: [cx / (n || 1), cy / (n || 1)] as [number, number] };
  KEPT.set(view, out);
  return out;
}
const put = (px: Px, x: number, y: number, r: number, g: number, b: number, a = 255): void => { if (x < 1 || y < 1 || x >= px.w - 1 || y >= px.h - 1) return; const k = (y * px.w + x) * 4; px.d[k] = r; px.d[k + 1] = g; px.d[k + 2] = b; px.d[k + 3] = a; };
/** A flat piece of glass, broad, four or five cornered, lying or tipped: one side of it white. */
function slab(px: Px, x: number, y: number, r: number, turn: number, flat: number, seed: number): void {
  const n = 4 + (seed & 1), P = Array.from({ length: n }, (_, i) => { const a = turn + ((i + 0.5 * hash(seed, i, 71)) / n) * TAU, q = r * (0.72 + 0.5 * hash(i, seed, 72)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * flat]; });
  const y0 = Math.floor(Math.min(...P.map((p) => p[1]))), y1 = Math.ceil(Math.max(...P.map((p) => p[1]))), x0 = Math.floor(Math.min(...P.map((p) => p[0]))), x1 = Math.ceil(Math.max(...P.map((p) => p[0]))), tone = hash(seed, 3, 73);
  const inn = (X: number, Y: number): boolean => { let s = 0; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], e = (q[0] - p[0]) * (Y - p[1]) - (q[1] - p[1]) * (X - p[0]); if (s && e * s < 0) return false; if (e) s = Math.sign(e); } return true; };
  for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
    if (!inn(X + 0.5, Y + 0.5)) continue;
    const up = !inn(X + 0.5, Y - 0.5) || !inn(X - 0.5, Y + 0.5), dn = !inn(X + 0.5, Y + 1.5);
    if (up) put(px, X, Y, 250, 252, 255); else if (dn) put(px, X, Y, 20, 24, 70); else if (tone > 0.62) put(px, X, Y, 186, 202, 246); else if (tone > 0.25) put(px, X, Y, 108, 126, 204); else put(px, X, Y, 38, 34, 86);
  }
}
/** `src`'s dots that `is` holds, carried so that `at` comes to `to`: turned by `a`, seen the thinner the more it has turned over (`thin`), in the light by `lit`. */
function carry(px: Px, src: Px, is: (k: number) => boolean, box: number, at: readonly [number, number], to: readonly [number, number], a: number, thin: number, lit: number, cut = 1e9): void {
  const c = Math.cos(a), s = Math.sin(a), f = Math.max(0.12, Math.abs(thin));
  for (let Y = -box; Y <= box; Y++) for (let X = -box; X <= box; X++) {
    const y = Math.round(to[1] + Y); if (y > cut) continue;
    const u = X / f, x0 = Math.round(at[0] + u * c + Y * s), y0 = Math.round(at[1] - u * s + Y * c);
    if (x0 < 0 || y0 < 0 || x0 >= src.w || y0 >= src.h) continue;
    const k = y0 * src.w + x0;
    if (!is(k)) continue;
    const j = k * 4, back = thin < 0, R = src.d[j], G = src.d[j + 1], B = src.d[j + 2], q = (v: number, w: number): number => Math.round(back ? (v * 0.62 + w * 0.38) * (1 - lit) + 255 * lit : v + (w - v) * lit);
    const X1 = Math.round(to[0] + X), e = (y * px.w + X1) * 4, A = src.d[j + 3] / 255, under = X1 > 0 && y > 0 && X1 < px.w && y < px.h && px.d[e + 3] > 200 ? A : 1, m = (v: number, n: number): number => Math.round(v * under + (px.d[e + n] || 0) * (1 - under));
    put(px, X1, y, m(q(R, 150), 0), m(q(G, 168), 1), m(q(B, 226), 2));
  }
}
export function paintEnd(i: number, view: PaintView): { px: Px; ax: number; ay: number } {
  const t = i / END.fps, m = QA_MOVES.die;
  if (t < END.crack) { const d = drawQa(frameOf(m, Math.min(i, Math.round(DIE.parts * m.fps))), view, LOOK); edge(d.px, ENEMY_RIM); return { px: d.px, ax: d.ax, ay: d.ay }; }
  const b = broken(view), W = b.whole.w, H = b.whole.h, px = new Px(W, H), foot = b.d.ay, wide = (k: number): boolean => b.label[k] !== 255;
  for (let k = 0; k < W * H * 4; k += 4) if (b.comb.d[k + 3] > 100) for (let n = 0; n < 4; n++) px.d[k + n] = b.comb.d[k + n];
  // (what has come down of her, lying where it broke)
  const Q = b.mid.map((q, p) => {
    if (!q[2]) return null;
    // (from the top down; each slides away from her heart along its line, then falls)
    const late = 0.52 * clamp((q[1] - b.d.head[1] + 14) / 70) + 0.16 * hash(p, 2, 81), u = t - END.parts - late, way = Math.sign(q[0] - b.o[0] || 1), floor = foot - 3 + 9 * (hash(p, 5, 81) - 0.4), high = Math.max(2, floor - q[1]), slide = 0.24;
    const falls = Math.sqrt((2 * high) / 560), v = u - slide, x = q[0] + way * (5 * clamp(u / slide) ** 2 + 26 * clamp(v / 0.5) * (0.6 + 0.7 * hash(p, 3, 81)));
    return { p, u, v, falls, x, y: q[1] + 5 * clamp(u / slide) ** 2 + (v > 0 ? 280 * v * v : 0), floor, way, q };
  });
  // (how far out from her breast the lines have run, and she is glass)
  const k0 = clamp((t - END.crack) / (END.ran - END.crack)), far = k0 >= 1 ? 1e9 : 96 * (k0 < 0.3 ? k0 : k0 < 0.45 ? 0.3 : k0 < 0.8 ? 0.3 + (k0 - 0.45) : 0.65 + (k0 - 0.8) * 1.75);
  const big = (r: number): number => (r > 500 ? 5 : r > 200 ? 4 : 3);
  for (const g of Q) if (g && g.v >= g.falls) for (let n = 0; n < big(g.q[2]); n++) {
    const u = clamp((g.v - g.falls) / 0.3), h = hash(g.p, n, 83), a = (n / big(g.q[2])) * TAU + h * 2, r = (12 + 13 * h) * (1 - (1 - u) ** 2);
    slab(px, g.x + Math.cos(a) * r, g.floor + Math.sin(a) * r * 0.5 - 13 * 4 * u * (1 - u) * h, 5.4 + 4.6 * hash(n, g.p, 84), a + 5 * u, 0.52 + 0.4 * (1 - u) * h, g.p * 8 + n);
  }
  for (const g of [...Q].sort((s, r) => (r?.u ?? 0) - (s?.u ?? 0)).reverse()) if (g && g.v < g.falls) {
    const spin = g.v > 0 ? Math.cos((g.v / g.falls) * Math.PI * 1.5) : 1, lit = g.v > 0 ? clamp(1 - Math.abs(Math.abs(spin) - 0.55) * 4) * 0.5 : 0;
    if (g.u <= 0) { for (let k = 0; k < W * H; k++) if (b.label[k] === g.p) { const from = Math.hypot((k % W) - b.o[0], ((k / W) | 0) - b.o[1]) <= far ? b.glass.d : b.whole.d; for (let n = 0; n < 4; n++) px.d[k * 4 + n] = from[k * 4 + n]; } } else carry(px, b.glass, (k) => b.label[k] === g.p, 62, [g.q[0], g.q[1]], [g.x, g.y], g.way * (0.12 * clamp(g.u / 0.24) + 0.9 * Math.max(0, g.v)), spin, lit);
  }
  // THE LINES, one after another out from her breast, not evenly: they run, stop, and run on
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x, l = b.label[k], g = l === 255 ? null : Q[l];
    if (!g || g.u > 0 || Math.hypot(x - b.o[0], y - b.o[1]) > far) continue;
    if (wide(k + 1) && b.label[k + 1] !== l || wide(k + W) && b.label[k + W] !== l) { const j = k * 4, pale = b.glass.d[j] + b.glass.d[j + 1] + b.glass.d[j + 2] > 640; if (pale) put(px, x, y, 14, 12, 40); else put(px, x, y, 255, 255, 255); }
    else if (wide(k - 1) && b.label[k - 1] !== l || wide(k - W) && b.label[k - W] !== l) put(px, x, y, 12, 12, 44);
  }
  // HER CROWN: on her brow till her head is gone from under it; it turns over once, and its points go into the stone
  const c = t - END.crown, [cx, cy] = b.top, down = foot + 3 - cy, tf = Math.sqrt((2 * down) / 560), u = clamp(c / tf), solid = (k: number): boolean => b.crown.d[k * 4 + 3] > 60;
  if (c <= 0) carry(px, b.crown, solid, 48, [cx, cy], [cx, cy], 0, 1, 0);
  else carry(px, b.crown, solid, 48, [cx, cy], [cx + 7 * u, cy + (down - 17) * u * u + (u >= 1 ? 1.4 * Math.sin((c - tf) * 50) * Math.exp(-(c - tf) * 11) : 0)], (Math.PI + 0.24) * Math.min(1, u * 1.04) + (u >= 1 ? 0.07 * Math.sin((c - tf) * 44) * Math.exp(-(c - tf) * 9) : 0), 1, 0, u >= 1 ? foot + 1 : 1e9);
  if (c > tf) for (let n = 0; n < 5; n++) slab(px, cx + 7 + (n - 2) * 8 + 4 * hash(n, 1, 86), foot + 1 + (n & 1) * 3, 4 + 2 * hash(n, 2, 86), n * 2, 0.5, 90 + n);
  edge(px, ENEMY_RIM);
  return { px, ax: b.d.ax, ay: b.d.ay };
}
