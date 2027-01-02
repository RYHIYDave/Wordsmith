// THE BLOW HAS A BODY, for every hero drawn large who strikes with something: the way his blade has really gone in the last moments, painted as one stroke of a broad dry brush. After
// art/first_sweep.ts (its first maker), whose bristles these are; what is different: it is a BAND along the outer part of the blade, as thick as a man's chest where the blade was fastest and
// thin where it began, so that he himself stays in sight in the greatest moment; whole and nearly white at the edge that cuts, torn into bristles at its tail, each with a length of its own.
// Laid into the form he is painted from, so that what of him stands before it hides it. As long as the blade and no longer: what one sees is what strikes. Its parts are called `sweep…`.
import { Form, add, clamp, cross, dot, len, lerp3, mul, norm, sub, tones } from '../first_paint';
import type { RGB, Stuff, V3 } from '../first_paint';
import { hash } from '../kit';

export interface Span { root: V3; tip: V3 }
/** Bright steel, darkest first. */
export const BRUSH = tones('#22397c', '#4a78bc', '#8fc0e2', '#e2f4fa', '#ffffff');
const stuffOf = (t: readonly RGB[]): Stuff => ({ tones: t, shade: (d) => d.u, glows: true, whole: 1, bold: 1.15 });

export interface BrushOf {
  /** How much of it is left (1 as the blade goes through; less, only its longest bristles, thinner). */
  left?: number;
  /** Where along the blade it lies (shares of it): its inner edge where it is newest, and where it is oldest. */
  inner?: number;
  tail?: number;
  seed?: number;
  colours?: readonly RGB[];
  bristles?: number;
  /** Where he is seen from. A SHEET SEEN ON ITS EDGE HAS A BODY TOO (a blow straight at the eye or straight away from it): it is then opened to the eye, a broad short sweep, and not a thin line as long as its way. */
  eye?: V3;
  /** How much it is on its edge, if it is told for the whole blow (`onEdge` as it lands): else each picture's own. */
  edge?: number;
  /** (two of them in one picture: a name of its own for the second) */
  name?: string;
}
/** How far a path's sheet stands on its edge for the eye: 0 where it is open to it, 1 quite on its edge. */
export function onEdge(path: readonly Span[], eye: V3): number {
  let n: V3 = [0, 0, 0], all = 0;
  for (let i = 0; i + 1 < path.length; i++) { const c = cross(sub(path[i].tip, path[i + 1].tip), sub(path[i].tip, path[i].root)); n = add(n, c); all += len(c); }
  const open = all > 0 ? Math.abs(dot(n, eye)) / all : 1, k = clamp((0.34 - open) / 0.2);
  return k * k * (3 - 2 * k);
}
/** Laid into `f`: `path`, where the blade has been, the newest first. */
export function layBrush(f: Form, path: readonly Span[], o: BrushOf = {}): void {
  const N = o.bristles ?? 12, left = o.left ?? 1, inner = o.inner ?? 0.44, tail = o.tail ?? 0.74, seed = o.seed ?? 1, M = path.length - 1, s = stuffOf(o.colours ?? BRUSH);
  if (M < 2) return;
  // (by how far the tip has gone, not by the time it took: the bristles are as long as the way is)
  const far: number[] = [0];
  for (let i = 0; i < M; i++) far.push(far[i] + len(sub(path[i + 1].tip, path[i].tip)));
  const all = far[M];
  if (all < 8) return;
  const edge = o.eye ? o.edge ?? onEdge(path, o.eye) : 0, short = 1 - 0.45 * edge;
  // (on its edge: the same way as it were seen a little from the side, and shorter: what lies further from the eye goes out to his left)
  const near = o.eye ? norm([o.eye[0], o.eye[1], 0]) : ([1, 0, 0] as V3), aside: V3 = [-near[1], near[0], 0], now = dot(path[0].tip, near);
  const at = (a: number, r: number): V3 => {
    if (!edge) return on(a, r);
    const q = on(clamp(a) * short, r);
    return add(q, mul(aside, edge * 0.85 * (now - dot(q, near))));
  };
  const on = (a: number, r: number): V3 => {
    const want = clamp(a) * all;
    let i = 0;
    while (i < M - 1 && far[i + 1] < want) i++;
    const u = clamp((want - far[i]) / Math.max(1e-6, far[i + 1] - far[i])), p = path[i], q = path[i + 1];
    return lerp3(lerp3(p.root, p.tip, r), lerp3(q.root, q.tip, r), u);
  };
  // (its inner edge: in along the blade at the front, out toward the tip at its tail)
  const from = (a: number): number => inner + (tail - inner) * Math.pow(clamp(a), 0.8);
  for (let i = 0; i < N; i++) {
    const k = (i + 0.5) / N, h = hash(i, seed, 41), h2 = hash(i, seed, 77);
    if (left < 1 && h2 > left + 0.3 * k) continue;
    const long = clamp((0.42 + 0.58 * Math.pow(k, 0.7)) * (0.74 + 0.36 * h), 0.14, 1), gone = left < 1 ? (1 - left) * 0.62 * (0.4 + 0.6 * h) : 0;
    if (long - gone < 0.08) continue;
    f.begin(`${o.name ?? 'sweep'}${i}`, s);
    const S = Math.max(6, Math.ceil(16 * long)), rows: V3[][] = [], u: number[] = [];
    for (let q = 0; q <= S; q++) {
      const e = q / S, a = gone + (long - gone) * e, w0 = from(a), r0 = w0 + (1.012 - w0) * k, half = ((1.012 - w0) / N) * 0.5 * (1.14 + 0.34 * h);
      const w = half * (left < 1 ? 0.4 + 0.6 * left : 1) * Math.sqrt(Math.max(0, 1 - Math.pow(e, 2.4))) * (gone > 0 ? Math.min(1, e * 5 + 0.1) : 1);
      rows.push([at(a, r0 + w), at(a, r0 - w)]);
      // (nearly white where the edge is, and along its outer rim; steel, and at last the blue of the air, where it is old)
      u.push(4.8 - 4.3 * Math.pow(e, 0.72) - 1.3 * Math.pow(1 - k, 1.3) + 1.0 * (h2 - 0.5) - (left < 1 ? 1.5 * (1 - left) : 0));
    }
    for (let q = 0; q < S; q++) {
      const [a, b] = rows[q], [c, d] = rows[q + 1], n = norm(cross(sub(c, a), sub(b, a)), [0, 0, 1]), t0 = clamp(u[q], 0, 4), t1 = clamp(u[q + 1], 0, 4);
      f.tri(a, b, d, n, n, n, [t0, 0], [t0, 1], [t1, 1]);
      f.tri(a, d, c, n, n, n, [t0, 0], [t1, 1], [t1, 0]);
    }
  }
  // (its outer edge has a breadth, so that it is seen where the sheet itself is seen on its edge)
  if (left > 0.6) {
    f.begin(`${o.name ?? 'sweep'}edge`, s);
    const S = 20;
    for (let q = 0; q < S; q++) {
      const a0 = (q / S) * 0.86, a1 = ((q + 1) / S) * 0.86, p = at(a0, 1.0), c = at(a1, 1.0), way = norm(sub(c, p), [1, 0, 0]), out = norm(sub(at(a0, 1), at(a0, 0)), [0, 0, 1]), n = norm(cross(way, out), [0, 0, 1]), w0 = 4.2 * Math.pow(1 - a0, 1.1), w1 = 4.2 * Math.pow(1 - a1, 1.1);
      f.tri(add(p, mul(n, w0)), add(p, mul(n, -w0)), add(c, mul(n, -w1)), out, out, out, [4.4 - 3.4 * a0, 0], [4.4 - 3.4 * a0, 0], [4.4 - 3.4 * a1, 0]);
      f.tri(add(p, mul(n, w0)), add(c, mul(n, -w1)), add(c, mul(n, w1)), out, out, out, [4.4 - 3.4 * a0, 0], [4.4 - 3.4 * a1, 0], [4.4 - 3.4 * a1, 0]);
    }
  }
}
/** A few splinters of light thrown off the blade the way it went: `at` where they left, `way` how fast (lengths a second), `t` how long ago. */
export function laySplinters(f: Form, at: V3, way: V3, eye: V3, t: number, n: number, seed = 1, colours: readonly RGB[] = BRUSH): void {
  const s = stuffOf(colours), speed = len(way), dir = norm(way), side = norm(cross(dir, eye)), up = norm(cross(side, dir));
  f.begin('sweepsplinters', s);
  for (let i = 0; i < n; i++) {
    const a = (hash(i, seed, 5) - 0.5) * 1.1, b = (hash(i, seed, 9) - 0.35) * 0.8, v = speed * (0.45 + 0.6 * hash(i, seed, 13)), d = norm(add(dir, add(mul(side, a), mul(up, b)))), life = 0.1 + 0.09 * hash(i, seed, 21), k = t / life;
    if (k >= 1) continue;
    const p = add(at, add(mul(d, v * t * (1 - 0.35 * k)), [0, 0, -190 * t * t])), long = (6.5 + 5 * hash(i, seed, 3)) * (1 - 0.7 * k), wide = 1.7 * (1 - 0.6 * k), x = norm(sub(d, mul(eye, dot(d, eye)))), y = cross(x, eye), u = clamp(4.4 - 2.6 * k, 0, 4);
    f.tri(add(p, mul(x, long * 0.4)), add(p, mul(y, wide)), add(p, mul(x, -long * 0.6)), eye, eye, eye, [u, 0], [u, 0], [u - 0.8, 0]);
    f.tri(add(p, mul(x, long * 0.4)), add(p, mul(x, -long * 0.6)), add(p, mul(y, -wide)), eye, eye, eye, [u, 0], [u - 0.8, 0], [u, 0]);
  }
}
