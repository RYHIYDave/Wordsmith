// WHAT THE GUNSLINGER THROWS AND LEAVES IN THE AIR, by the same hand as he: flat torn pieces in the friend's cyan with the bone's white in their middle,
// gone in a few pictures. Told in picture dots about the point it starts from; an angle is the picture's own (0 to the right, 90 up). No smooth ribbon, no
// clean star, no ring without a break.
import { Px, rgba } from '../../engine/px';
import { hash } from '../kit';

const D = Math.PI / 180;
/** Its tones, darkest first: the light's own five, and the bone's white. */
export const FXC = ['#0f5a74', '#1688a4', '#24bcd2', '#62e8ee', '#c6fffa', '#ffffff'] as const;
const SMOKE = ['#3a4664', '#566484', '#7f8ca8', '#aab6c8'] as const;
export interface FxPicture { px: Px; ax: number; ay: number }
const blank = (w: number, h: number, ax: number, ay: number): FxPicture => ({ px: new Px(w, h), ax, ay });
function poly(f: FxPicture, pts: readonly (readonly [number, number])[], c: string): void {
  const [r, g, b] = rgba(c), P = pts.map(([x, y]) => [x + f.ax, y + f.ay]);
  const y0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[1])))), y1 = Math.min(f.px.h - 1, Math.ceil(Math.max(...P.map((p) => p[1]))));
  for (let y = y0; y <= y1; y++) {
    const xs: number[] = [];
    P.forEach((a, i) => { const e = P[(i + 1) % P.length]; if (a[1] <= y + 0.5 !== e[1] <= y + 0.5) xs.push(a[0] + ((y + 0.5 - a[1]) / (e[1] - a[1])) * (e[0] - a[0])); });
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x <= Math.min(f.px.w - 1, Math.floor(xs[i + 1] - 0.5)); x++) f.px.d.set([r, g, b, 255], (y * f.px.w + x) * 4);
  }
}
/** A splinter: from `a` along `deg` for `long`, `wide` at its thickest, which is a third of the way. */
function splinter(f: FxPicture, x: number, y: number, deg: number, long: number, wide: number, c: string): void {
  const dx = Math.cos(deg * D), dy = -Math.sin(deg * D), at = (u: number, v: number): [number, number] => [x + dx * u - dy * v, y + dy * u + dx * v];
  poly(f, [at(0, 0), at(long * 0.3, wide / 2), at(long, 0), at(long * 0.36, -wide / 2)], c);
}

/** THE SHOT in the air: a splinter of white bone-light, its tail torn into shreds of three lengths with dark between. `i`: 0 to 2, turn about. The point it is at: its head. */
export function shot(deg: number, i: number): FxPicture {
  const f = blank(76, 76, 38, 38), back = deg + 180;
  for (let k = 0; k < 6; k++) {
    const off = (k - 2.5) * 1.15, from = 5 + hash(k, i, 3) * 8, n = (deg + 90) * D;
    splinter(f, Math.cos(back * D) * from + Math.cos(n) * off, -Math.sin(back * D) * from - Math.sin(n) * off, back + (hash(k, i, 5) - 0.5) * 7, 9 + hash(k, i, 7) * 15 * (1 - Math.abs(off) / 5), 2.2, FXC[k % 3]);
  }
  splinter(f, 4 * Math.cos(deg * D), -4 * Math.sin(deg * D), back, 25, 7, FXC[3]);
  splinter(f, 4 * Math.cos(deg * D), -4 * Math.sin(deg * D), back, 18, 4.6, FXC[4]);
  splinter(f, 3.4 * Math.cos(deg * D), -3.4 * Math.sin(deg * D), back, 12, 3, FXC[5]);
  return f;
}
/** THE FLASH at the wand's end, three pictures: torn tongues thrown forward, two short ones to the sides. */
export function flash(deg: number, i: number): FxPicture {
  const f = blank(76, 76, 38, 38), big = [1, 0.8, 0.45][i];
  const T = [[0, 27, 9], [17, 18, 6], [-14, 21, 6], [42, 10, 4], [-48, 12, 4], [96, 8, 3], [-104, 7, 3]] as const;
  for (const [n, [a, l, w]] of T.entries()) splinter(f, 0, 0, deg + a + (hash(n, i, 9) - 0.5) * 14, l * big * (0.8 + hash(n, i, 13) * 0.4), w * big + 1, i === 2 ? FXC[n % 3] : FXC[2 + (n % 2)]);
  if (i < 2) { for (const [n, [a, l, w]] of T.slice(0, 5).entries()) splinter(f, 0, 0, deg + a, l * big * 0.62, w * big * 0.66, n ? FXC[4] : FXC[5]); }
  else for (let n = 0; n < 5; n++) splinter(f, Math.cos((deg + (n - 2) * 22) * D) * (12 + n * 2), -Math.sin((deg + (n - 2) * 22) * D) * (12 + n), deg + (n - 2) * 22, 5, 2, FXC[3]);
  return f;
}
/** WHERE IT STRIKES, five pictures: it bursts on through, splinters thrown on along its way and to the sides, a chip of white, gone. */
export function strike(deg: number, i: number): FxPicture {
  const f = blank(84, 84, 42, 42), far = [0, 5, 11, 17, 22][i], long = [15, 15, 10, 6, 3][i];
  // (on through what it struck: a narrow spray of long splinters, and a few chips that fly wide)
  for (let n = 0; n < 7; n++) {
    const a = deg + (n - 3) * 13 + (hash(n, 1, 17) - 0.5) * 16, on = 0.35 + 0.65 * hash(n, 6, 21), r = far * (0.4 + 0.8 * on);
    splinter(f, Math.cos(a * D) * r, -Math.sin(a * D) * r + i * i * 0.35, a, long * (0.5 + on * 1.3), i < 2 ? 4.4 : 2.8, FXC[i > 2 ? n % 3 : 2 + (n % 2)]);
    if (i < 2) splinter(f, Math.cos(a * D) * r * 0.6, -Math.sin(a * D) * r * 0.6, a, long * 0.7 * on, 2.8, FXC[n % 2 ? 4 : 5]);
  }
  for (let n = 0; n < 6; n++) {
    const a = deg + 70 + n * 44 + hash(n, 3, 27) * 20, r = 5 + far * (0.5 + 0.5 * hash(n, 9, 33));
    if (i < 4) splinter(f, Math.cos(a * D) * r, -Math.sin(a * D) * r + i * i * 0.7, a, 6 - i, 2.4, FXC[(n + i) % 4]);
  }
  return f;
}
/** THE RING OF SPARKS after the sixth, nine pictures: it runs out over the floor (wide by half as deep), broken in many places, every spark with its tail inward. `reach` dots at its widest. */
export function sparks(i: number, reach = 96): FxPicture {
  const f = blank(240, 132, 120, 66), t = (i + 1) / 9, r = reach * (1 - (1 - t) ** 2.2), N = 34;
  for (let n = 0; n < N; n++) {
    if (hash(n, 4, 23) < 0.12 + t * t * 0.62) continue;
    const a = ((n + (hash(n, 5, 29) - 0.5) * 0.9) / N) * 360, R = r * (0.88 + hash(n, 6, 31) * 0.2), hop = -Math.sin(t * Math.PI) * (3 + hash(n, 7, 37) * 9);
    const x = Math.cos(a * D) * R, y = -Math.sin(a * D) * R * 0.5 + hop, back = Math.atan2(y - hop, -x) / D, l = (9 + hash(n, 8, 41) * 18) * (1 - t * 0.6);
    splinter(f, x, y, back, l * (0.55 + 0.45 * Math.abs(Math.cos(a * D))), 4.8 - t * 2, FXC[t > 0.7 ? n % 3 : 1 + (n % 3)]);
    if (t < 0.75) splinter(f, x, y, back, l * 0.45, 2.6, FXC[4 + (n % 2)]);
  }
  return f;
}
/** SMOKE from a wand's end, eight pictures: one thin thread that leans and winds as it climbs, torn into rags further up and gone from below. */
export function smoke(i: number, seed = 0): FxPicture {
  const f = blank(44, 60, 14, 54), t = (i + 1) / 8, top = 46 * Math.pow(t, 0.75), foot = 46 * Math.max(0, t - 0.42) * 1.3;
  const at = (h: number): number => h * 0.52 + Math.sin(h * 0.21 - t * 5 + seed) * (0.6 + h * 0.075);
  for (let h = foot, n = 0; h < top; h += 3.2, n++) {
    const u = h / 46;
    if (hash(n, seed, 43) < u * 0.5 + (t > 0.7 ? 0.2 : 0)) continue;
    const w = 1.5 + 3.4 * u + hash(n, seed, 47) * 1.6, l = 3.4 + 2.2 * hash(n, seed, 53), x = at(h), x1 = at(h + l), c = SMOKE[u > 0.66 ? 0 : u > 0.36 ? 1 : 2];
    poly(f, [[x - w * 0.4, -h], [x1 - w * 0.55, -h - l], [x1 + w * 0.7, -h - l + 0.8], [x + w * 0.6, -h + 0.7]], c);
    if (u < 0.5) poly(f, [[x - w * 0.4, -h], [x1 - w * 0.55, -h - l], [x1, -h - l + 0.4], [x, -h + 0.3]], SMOKE[3]);
  }
  return f;
}
