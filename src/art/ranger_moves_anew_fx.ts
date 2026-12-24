// WHAT THE RANGER'S NEW MOVES THROW AND LEAVE IN THE AIR: his own arrow, and flat torn splinters of the friend's cyan, thin, short, gone in a few pictures (the
// attack kit's hand). Told in picture dots about the point each starts from; an angle is the picture's own (0 to the right, 90 up). Never a tube, a ball, a star.
import { Px, rgba } from '../engine/px';
import { hash } from './kit';

const D = Math.PI / 180;
/** Its tones, darkest first. */
export const RMC = ['#0f5a74', '#1688a4', '#24bcd2', '#62e8ee', '#c6fffa', '#ffffff'] as const;
export interface FxPicture { px: Px; ax: number; ay: number }
const blank = (w: number, h: number, ax: number, ay: number): FxPicture => ({ px: new Px(Math.ceil(w), Math.ceil(h)), ax: Math.round(ax), ay: Math.round(ay) });
type XY = readonly [number, number];
function poly(f: FxPicture, pts: readonly XY[], c: string): void {
  const [r, g, b] = rgba(c), P = pts.map(([x, y]) => [x + f.ax, y + f.ay]);
  const y0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[1])))), y1 = Math.min(f.px.h - 1, Math.ceil(Math.max(...P.map((p) => p[1]))));
  for (let y = y0; y <= y1; y++) {
    const xs: number[] = [];
    P.forEach((a, i) => { const e = P[(i + 1) % P.length]; if (a[1] <= y + 0.5 !== e[1] <= y + 0.5) xs.push(a[0] + ((y + 0.5 - a[1]) / (e[1] - a[1])) * (e[0] - a[0])); });
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x <= Math.min(f.px.w - 1, Math.floor(xs[i + 1] - 0.5)); x++) f.px.d.set([r, g, b, 255], (y * f.px.w + x) * 4);
  }
}
/** A splinter: from a point along `deg` for `long`, `wide` at its thickest, a third of the way. */
function splinter(f: FxPicture, x: number, y: number, deg: number, long: number, wide: number, c: string): void {
  const dx = Math.cos(deg * D), dy = -Math.sin(deg * D), at = (u: number, v: number): XY => [x + dx * u - dy * v, y + dy * u + dx * v];
  poly(f, [at(0, 0), at(long * 0.3, wide / 2), at(long, 0), at(long * 0.36, -wide / 2)], c);
}
/** The same shape taken out of what is there. */
function cutOut(f: FxPicture, x: number, y: number, deg: number, long: number, wide: number): void {
  const hole: FxPicture = { px: new Px(f.px.w, f.px.h), ax: f.ax, ay: f.ay };
  splinter(hole, x, y, deg, long, wide, '#ffffff');
  for (let i = 3; i < hole.px.d.length; i += 4) if (hole.px.d[i]) f.px.d[i] = 0;
}
const on = (deg: number, u: number, v = 0): XY => [Math.cos(deg * D) * u - Math.sin(deg * D) * v, -Math.sin(deg * D) * u - Math.cos(deg * D) * v];

/** THE ARROW, as the game draws it in flight and as it lies on his string: a shaft of pale wood, a steel head, two cyan vanes. The point it is told from: its head. */
function arrowInto(f: FxPicture, deg: number, long = 26, lit = 0, at: XY = [0, 0]): void {
  const bar = (u0: number, u1: number, w: number, c: string, v = 0): void => poly(f, ([[u0, v - w / 2], [u1, v - w / 2], [u1, v + w / 2], [u0, v + w / 2]] as const).map(([u, q]) => { const [x, y] = on(deg, u, q); return [x + at[0], y + at[1]] as const; }), c);
  bar(-long, -4, 2.2, lit ? RMC[2] : '#b67c4a'); bar(-long, -4, 1.1, lit ? RMC[4] : '#e2b06c', 0.5);
  poly(f, ([[0.8, 0], [-5, 2.6], [-4, 0], [-5, -2.6]] as const).map(([u, q]) => { const [x, y] = on(deg, u, q); return [x + at[0], y + at[1]] as const; }), lit ? '#ffffff' : '#dfe5ee');
  for (const s of [1, -1]) poly(f, ([[-long, s * 0.6], [-long - 1.5, s * 3], [-long + 5, s * 2.6], [-long + 8, s * 0.6]] as const).map(([u, q]) => { const [x, y] = on(deg, u, q); return [x + at[0], y + at[1]] as const; }), RMC[s > 0 ? 3 : 2]);
}
/** THE SHOT in the air, three pictures turn about: the arrow, and behind it three thin shreds of the air it tore, no longer than itself. */
export function shot(deg: number, i: number): FxPicture {
  const f = blank(130, 130, 65, 65);
  for (let k = 0; k < 4; k++) { const [x, y] = on(deg, -20 - hash(k, i, 3) * 9, (k - 1.5) * 1.7); splinter(f, x, y, deg + 180 + (hash(k, i, 5) - 0.5) * 5, 10 + hash(k, i, 7) * 14, 1.9, RMC[1 + (k % 3)]); }
  arrowInto(f, deg);
  return f;
}
/** THE STRING'S SNAP: the air it cuts loose at the bow, two pictures: thin splinters thrown on past the bow along the arrow's way, wide of its line. */
export function snap(deg: number, i: number): FxPicture {
  const f = blank(110, 110, 55, 55);
  for (let k = 0; k < 7; k++) { const v = (k - 3) * 3.4, [x, y] = on(deg, 2 + i * 7 + hash(k, i, 11) * 7 - Math.abs(v) * 0.5, v); splinter(f, x, y, deg + v * 1.6, (14 - Math.abs(v) * 0.6) * (1 - i * 0.35) * (0.6 + hash(k, i, 13) * 0.7), 2.6 - i * 0.8, RMC[i ? k % 3 : 2 + (k % 3)]); }
  return f;
}
/** WHERE IT STRIKES, five pictures: on through and out behind, long narrow splinters, a few chips flung wide. */
export function strike(deg: number, i: number, big = 1): FxPicture {
  const f = blank(120, 120, 60, 60), far = [0, 6, 12, 18, 23][i] * big, long = [17, 17, 11, 6, 3][i] * big;
  for (let n = 0; n < 7; n++) {
    const a = deg + (n - 3) * 11 + (hash(n, 1, 17) - 0.5) * 14, k = 0.35 + 0.65 * hash(n, 6, 21), [x, y] = on(a, far * (0.4 + 0.8 * k));
    splinter(f, x, y + i * i * 0.35, a, long * (0.5 + k * 1.3), i < 2 ? 4 : 2.6, RMC[i > 2 ? n % 3 : 2 + (n % 2)]);
    if (i < 2) splinter(f, x * 0.6, y * 0.6, a, long * 0.7 * k, 2.4, RMC[n % 2 ? 4 : 5]);
  }
  for (let n = 0; n < 6; n++) { const a = deg + 70 + n * 44 + hash(n, 3, 27) * 20, r = (5 + far * (0.5 + 0.5 * hash(n, 9, 33))); if (i < 4) { const [x, y] = on(a, r); splinter(f, x, y + i * i * 0.7, a, 6 - i, 2.4, RMC[(n + i) % 4]); } }
  return f;
}
/**
 * THE POWER DRAW'S ARROW and the way it tore: told from the bow; its head is `far` dots on. The arrow itself, filled with light; behind it the air torn open in one
 * ragged wedge, narrow at the bow and broad behind the head: long flat shreds lying over each other, dark at its edges and hot down the middle, with rents
 * through which the hall is seen. Whole at 0, in rags from its near end at 5. `k`: how strong (the steps: 0.45, 0.7, 1).
 */
export function lane(deg: number, far: number, i: number, k = 1): FxPicture {
  const R = far + 80, f = blank(R * 2, R * 2, R, R), gone = i / 5;
  // (layer by layer: how many to a hundred dots, how far from the middle, how long, how thick, the tone)
  const LAYERS = [[26, 17, 46, 6.5, 0], [24, 14, 44, 5.5, 1], [22, 10.5, 40, 5, 2], [15, 7, 36, 4, 3], [9, 3.6, 34, 3.4, 4], [6, 1.8, 30, 2.4, 5]] as const;
  for (const [l, [many, half, long, thick, c]] of LAYERS.entries()) {
    const N = Math.round((many * far) / 100);
    for (let n = 0; n < N; n++) {
      const u = Math.sqrt((n + hash(n, l + 2, 61)) / N), near = gone * (0.95 + 0.25 * hash(n, l + 9, 63));
      if (u < near || hash(n, l + 5, 65) < gone * 0.62 || (i > 2 && l > 3)) continue;
      const wide = (0.22 + 0.78 * u) * (1 - Math.max(0, u - 0.84) * 4.6) * k * (1 + gone * 0.45), q = hash(n, l + 3, 71) * 2 - 1, v = half * wide * (l < 3 ? Math.sign(q) * Math.sqrt(Math.abs(q)) : q);
      const [x, y] = on(deg, far * u + 8, v), s = Math.sign(v) || 1;
      splinter(f, x, y, deg + 180 - s * (2 + 5 * hash(n, l, 69)) * Math.min(1, Math.abs(v) / 5), long * (0.45 + 0.8 * hash(n, l + 4, 67)) * (0.45 + 0.6 * u) * (1 - gone * 0.45), (0.9 + thick * u * (0.4 + 0.6 * k)) * (1 - gone * 0.55), RMC[Math.max(0, c - (i > 1 ? 1 : 0))]);
    }
  }
  // (the rents in it, long and thin, more of them the older it is: what is behind is seen through)
  for (let n = 0; n < (far / 100) * (9 + i * 3); n++) {
    const u = 0.15 + 0.78 * hash(n, 3, 83), v = (hash(n, 5, 85) < 0.5 ? -1 : 1) * (4.5 + 9 * hash(n, 7, 87)) * (0.22 + 0.78 * u) * k, [x, y] = on(deg, far * u, v);
    cutOut(f, x, y, deg + 180, 16 + 34 * hash(n, 9, 89), 2.4 + 3.4 * u * k);
  }
  if (i < 2) {
    for (const [v, l, w, c] of [[0, 62, 12, 3], [2.6, 48, 6, 4], [-2.2, 52, 5, 4], [0, 44, 5, 5]] as const) { const [x, y] = on(deg, far + 9, v); splinter(f, x, y, deg + 180, l * k, w * k, RMC[c]); }
    arrowInto(f, deg, 34, 1, on(deg, far + 14));
  }
  return f;
}
