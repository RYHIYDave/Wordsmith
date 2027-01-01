// THE BLOW HAS A BODY, for the heroes drawn large: the sheet a blade has really swept in the last moments, painted as one stroke of a broad dry brush in
// bright steel: whole and white at the blade, splitting into bristles as it grows old, each with its own length, so that it is broad where the blade was
// fastest and thin where it began. No crescent laid on, no smooth coloured bands. As long as the blade and no longer: what one sees is what strikes.
// It is painted over him as a picture of its own (what stands before it cut out of it), so that it throws no shadow and takes none of his colours.
import { Form, add, clamp, cross, dot, len, lerp3, mul, norm, sub, tones } from './first_paint';
import type { RGB, Stuff, V3 } from './first_paint';
import { hash } from './kit';

export interface Span { root: V3; tip: V3 }
/** Bright steel, darkest first. */
export const STEEL_WIND = tones('#33508e', '#5d88b4', '#9cc2d6', '#e0f0f2', '#fffef8');
const stuffOf = (t: readonly RGB[]): Stuff => ({ tones: t, shade: (d) => d.u, glows: true, whole: 1, bold: 1.15 });

export interface SweepOf {
  /** How much of it is left (1 as the blade goes through; less, only its longest bristles, thinner). */
  left?: number;
  /** From how far out along the blade it begins (a share of it). */
  inner?: number;
  seed?: number;
  colours?: readonly RGB[];
  bristles?: number;
}
/** Laid into `f`: `path`, where the blade has been, the newest first. Its parts are called `sweep…`. */
export function layStroke(f: Form, path: readonly Span[], o: SweepOf = {}): void {
  const N = o.bristles ?? 13, left = o.left ?? 1, inner = o.inner ?? 0.16, seed = o.seed ?? 1, M = path.length - 1, s = stuffOf(o.colours ?? STEEL_WIND);
  if (M < 2) return;
  const at = (a: number, r: number): V3 => { const x = clamp(a) * M, i = Math.min(M - 1, Math.floor(x)), u = x - i, p = path[i], q = path[i + 1]; return lerp3(lerp3(p.root, p.tip, r), lerp3(q.root, q.tip, r), u); };
  // (how far the tip has gone: a blade that hardly moved leaves nothing)
  let far = 0;
  for (let i = 0; i < M; i++) far += len(sub(path[i + 1].tip, path[i].tip));
  if (far < 8) return;
  for (let i = 0; i < N; i++) {
    const k = (i + 0.5) / N, h = hash(i, seed, 41), h2 = hash(i, seed, 77);
    if (left < 1 && h2 > left + 0.25 * k) continue;
    const r0 = inner + (1.015 - inner) * k, half = ((1.015 - inner) / N) * 0.5 * (1.16 + 0.3 * h), long = clamp((0.34 + 0.66 * Math.pow(k, 0.62)) * (0.78 + 0.34 * h), 0.12, 1), from = left < 1 ? (1 - left) * 0.5 * h : 0;
    f.begin(`sweep${i}`, s);
    const S = Math.max(5, Math.ceil(14 * long)), rows: V3[][] = [], u: number[] = [];
    for (let q = 0; q <= S; q++) {
      const e = q / S, a = from + (long - from) * e, w = half * (left < 1 ? 0.35 + 0.65 * left : 1) * Math.sqrt(Math.max(0, 1 - Math.pow(e, 2.6))) * (from > 0 ? Math.min(1, e * 6 + 0.15) : 1);
      rows.push([at(a, r0 + w), at(a, r0 - w)]);
      u.push(4.7 - 4.6 * Math.pow(e, 0.8) - 0.9 * (1 - k) + 0.9 * (h2 - 0.5) - (left < 1 ? 1.4 * (1 - left) : 0));
    }
    for (let q = 0; q < S; q++) {
      const [a, b] = rows[q], [c, d] = rows[q + 1], n = norm(cross(sub(c, a), sub(b, a)), [0, 0, 1]), t0 = clamp(u[q], 0, 4), t1 = clamp(u[q + 1], 0, 4);
      f.tri(a, b, d, n, n, n, [t0, 0], [t0, 1], [t1, 1]);
      f.tri(a, d, c, n, n, n, [t0, 0], [t1, 1], [t1, 0]);
    }
  }
  // (its outer edge has a breadth, so that it is seen where the sheet itself is seen on its edge)
  if (left > 0.5) {
    f.begin('sweepedge', s);
    const S = 18;
    for (let q = 0; q < S; q++) {
      const a0 = (q / S) * 0.9, a1 = ((q + 1) / S) * 0.9, p = at(a0, 1.01), c = at(a1, 1.01), way = norm(sub(c, p), [1, 0, 0]), out = norm(sub(at(a0, 1), at(a0, 0)), [0, 0, 1]), n = norm(cross(way, out), [0, 0, 1]), w0 = 2.1 * Math.sqrt(1 - a0), w1 = 2.1 * Math.sqrt(1 - a1);
      f.tri(add(p, mul(n, w0)), add(p, mul(n, -w0)), add(c, mul(n, -w1)), out, out, out, [4 - 3 * a0, 0], [4 - 3 * a0, 0], [4 - 3 * a1, 0]);
      f.tri(add(p, mul(n, w0)), add(c, mul(n, -w1)), add(c, mul(n, w1)), out, out, out, [4 - 3 * a0, 0], [4 - 3 * a1, 0], [4 - 3 * a1, 0]);
    }
  }
}
/** A few splinters of light thrown off the blade the way it went: `at` where they left, `way` how fast (lengths a second), `t` how long ago. */
export function laySplinters(f: Form, at: V3, way: V3, eye: V3, t: number, n: number, seed = 1, colours: readonly RGB[] = STEEL_WIND): void {
  const s = stuffOf(colours), speed = len(way), dir = norm(way), side = norm(cross(dir, eye)), up = norm(cross(side, dir));
  f.begin('sweepsplinters', s);
  for (let i = 0; i < n; i++) {
    const a = (hash(i, seed, 5) - 0.5) * 1.1, b = (hash(i, seed, 9) - 0.35) * 0.8, v = speed * (0.45 + 0.6 * hash(i, seed, 13)), d = norm(add(dir, add(mul(side, a), mul(up, b)))), life = 0.1 + 0.09 * hash(i, seed, 21), k = t / life;
    if (k >= 1) continue;
    const p = add(at, add(mul(d, v * t * (1 - 0.35 * k)), [0, 0, -190 * t * t])), long = (5.5 + 4 * hash(i, seed, 3)) * (1 - 0.7 * k), wide = 1.5 * (1 - 0.6 * k), x = norm(sub(d, mul(eye, dot(d, eye)))), y = cross(x, eye), u = clamp(4.4 - 2.6 * k, 0, 4);
    f.tri(add(p, mul(x, long * 0.4)), add(p, mul(y, wide)), add(p, mul(x, -long * 0.6)), eye, eye, eye, [u, 0], [u, 0], [u - 0.8, 0]);
    f.tri(add(p, mul(x, long * 0.4)), add(p, mul(x, -long * 0.6)), add(p, mul(y, -wide)), eye, eye, eye, [u, 0], [u - 0.8, 0], [u, 0]);
  }
}
