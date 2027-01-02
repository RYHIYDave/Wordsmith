// WHAT HER SCYTHE LEAVES IN THE AIR (as the Assassin's: art/first/assassin_stroke.ts, whose brush this is): one broad painted stroke along the way the point of the steel wing has gone, one clean body, white at the blade
// and along its outer edge, clear cyan, its inner edge torn as feathers are, gone three pictures after the blow. A layer of its own over her (tools/first/bake.ts `over`); what of her stands before it is cut out.
import { CANVAS, VIEW, bladeEdges } from './raven';
import type { Frame } from './raven';
import { viewOf } from '../skin';
import { Form, camera, paint, tones } from './assassin_paint';
import type { Cam, Stuff } from './assassin_paint';
import type { Scythe } from './raven_bones';
import { MOVES, boneAt } from './raven_moves';
import { add, dot, lerp3, mul } from '../skeleton';
import type { V3 } from '../skeleton';

export const AIR: Stuff = { tones: tones('#167fb4', '#22b4d6', '#3fd9e8', '#9df6f2', '#ffffff'), shade: (d) => d.u, glows: true, whole: 1, bold: 1.15, under: 0, takes: 0 };
export const HANGS = 3;
/** How much farther in than its outermost place the back of the blade may lie where the light leaves it, dots. */
const LEAVES = 2;
/** Between which pictures each of her blows cuts, and how broad its stroke is where it is newest (dots): each bigger than the last. */
export const CUTS: Readonly<Record<string, readonly [number, number, number]>> = { tap1: [9, 11, 28], tap2: [9, 11, 31], tap3: [10, 13, 37], big_go: [7, 9, 34], ...Object.fromEntries([0, 2].flatMap((d) => [[`tap1_walk${d}`, [9, 11, 28]], [`tap2_walk${d}`, [9, 11, 31]], [`tap3_walk${d}`, [10, 13, 37]]])) };
const SPIN: Readonly<Record<string, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), chance = (a: number, b = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Where the blade is at picture `f` (between two: as it goes there): its joint, its point, the middle of her breast. */
export function spanOf(m: string, f: number): { root: V3; tip: V3; mid: V3 } { const s = boneAt(m, Math.max(0, f)); return { root: s.s.joint, tip: s.s.tip, mid: lerp3(s.chest, s.neck, 0.5) }; }
type P2 = readonly [number, number];
type P3 = [number, number, number];
const ease = (v: number): number => { const x = clamp(v); return x * x * (3 - 2 * x); };
/** A CRESCENT POINTED AT BOTH ENDS, and the steel is its front: the light begins in the blade's own point, runs along the blade's back as one thin white line, and only behind the blade's root swells to its full breadth (a third of the way on), then thins to
 * its tail. Nothing of it lies ahead of the point nor in the hollow of the blade. `m`: the scythe at a picture; the cut goes from picture `a - 1` to `b`; the light hangs on the blade until picture `last`; `broad`: its full breadth, dots. */
export function trail(f: Form, m: (f: number) => Scythe, a: number, b: number, i: number, last: number, cam: Cam, no: number, broad: number): void {
  const hangs = HANGS;
  if (i < a || i - b > hangs) return;
  const T = Math.min(i, last), late = clamp((i - b) / (hangs + 0.6)), from = a - 0.9, { right, up, eye } = cam, seen = (p: V3): P3 => [dot(p, right), dot(p, up), dot(p, eye)];
  // (the way of the point as the picture sees it, every two dots one point of it, told from the blade backward)
  const raw: P3[] = [], n = Math.ceil((T - from) * 40);
  for (let k = 0; k <= n; k++) { const q = seen(m(from + ((T - from) * k) / n).tip), l = raw[raw.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.4) raw.push(q); }
  const even = (w: readonly P3[], step: number): P3[] => { const o: P3[] = [w[0]]; let need = step; for (let k = 0; k < w.length - 1; k++) { let p = w[k]; const q = w[k + 1]; for (;;) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < need) { need -= d; break; } const u = need / d; p = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]; o.push(p); need = step; } } return o; };
  const way = even([...raw].reverse(), 2);
  if (way.length < 7) return;
  // (round: each point the middle of those about it, the blade's own end held)
  const round = (w: P3[], times: number, held = 1): P3[] => { for (let r = 0; r < times; r++) w = w.map((p, k) => (k < held || k === w.length - 1 ? p : ([0, 1, 2].map((c) => (w[k - 1][c] + 2 * p[c] + w[k + 1][c]) / 4) as P3))); return w; };
  const P = round(way.slice(0, 150), 60), normal = (w: readonly P3[], k: number): P2 => { const p = w[Math.max(0, k - 2)], q = w[Math.min(w.length - 1, k + 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
  // (its inner edge lies inside its bend; where it is straight, toward her fist)
  const S = m(T), h = seen(S.joint), e = seen(S.tip), edges = bladeEdges(S);
  let bend = 0;
  for (let k = 3; k < P.length - 3; k++) { const p = normal(P, k - 3), q = normal(P, k + 3); bend += p[0] * q[1] - p[1] * q[0]; }
  const n0 = normal(P, 2), sign = Math.abs(bend) > 0.35 ? Math.sign(bend) : Math.sign(n0[0] * (h[0] - e[0]) + n0[1] * (h[1] - e[1])) || 1;
  // THE OUTER EDGE: from the point along the back of the blade to its root, then over to the way the point has gone
  const A = edges.out.map(seen).reverse(), B = edges.hollow.map(seen).reverse(), outward = (p: P3, q: P3, k: number): number => -(normal(A, k)[0] * (q[0] - p[0]) + normal(A, k)[1] * (q[1] - p[1])) * sign;
  let flip = 0;
  for (let k = 3; k < A.length - 3; k++) flip += outward(B[k], A[k], k);
  const back = even((flip >= 0 ? A : B).slice(0, -2), 2), root = Math.min(back.length - 1, P.length - 2);
  // (the blade's root curls in to the shaft: the light leaves the back of the blade where that stands farthest out)
  const out = back.slice(0, root + 1).map((p) => { let d = Infinity, o = 0; P.forEach((q, k) => { const l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (l < d) { d = l; const v = normal(P, k); o = -((p[0] - q[0]) * v[0] + (p[1] - q[1]) * v[1]) * sign; } }); return o; }), most = Math.max(...out.slice(3));
  // (shorter than the blade, it would be a splinter off the point)
  if (P.length < back.length + 22) return;
  let J = Math.max(3, Math.round(root * 0.7));
  out.forEach((o, k) => { if (k > J && o >= most - LEAVES) J = k; });
  const gap: P2 = [back[J][0] - P[J][0], back[J][1] - P[J][1]], over = Math.max(44, 0.8 * (P.length - J));
  let pts: P3[] = P.map((p, k): P3 => { if (k <= J) return back[k]; const g = 1 - ease((k - J) / over); return [p[0] + gap[0] * g, p[1] + gap[1] * g, p[2]]; });
  pts = round(pts, 24, Math.max(1, J - 3));
  const N = pts.length, nor = pts.map((_, k) => normal(pts, k)), peak = root + (N - 1 - root) / 3;
  const gone = (1 - late ** 1.2 * 0.85) * (N - 1), wide = broad * (1 - 0.45 * late) * clamp(((N - 1 - root) * 2) / 90);
  // (how broad, `k` from the point backward: a round swell up to its broadest, then long and thin to the tail)
  const top = Math.min(peak, root + (gone - root) * 0.45), W = (k: number): number => { if (k >= gone) return 0; const t = clamp((k - top) / Math.max(1, gone - top)); return k < top ? wide * Math.sin(((k / Math.max(1, top)) * Math.PI) / 2) ** 1.2 : wide * (1 - t ** 1.5) ** 1.25; };
  // (its inner edge is rounded as the outer is: in a tight turn it would come to a corner)
  const rim = pts.map((p, k): P2 => { const o = -1.1 * clamp(k / 4); return [p[0] + nor[k][0] * sign * o, p[1] + nor[k][1] * sign * o]; });
  let heel = pts.map((p, k): P2 => { const o = W(k) - 1.1 * clamp(k / 4); return [p[0] + nor[k][0] * sign * o, p[1] + nor[k][1] * sign * o]; });
  for (let t = 0; t < 90; t++) heel = heel.map((p, k): P2 => (k === 0 || k >= gone - 1 || k === N - 1 ? p : [(heel[k - 1][0] + 2 * p[0] + heel[k + 1][0]) / 4, (heel[k - 1][1] + 2 * p[1] + heel[k + 1][1]) / 4]));
  // (the farther in, the more it is pulled back along the way: so its torn ends are points that lie along the stroke)
  const at = (k: number, v: number): P3 => { const q = Math.min(N - 1, k + 9 * v * v * ease((k - root) / 24)), j = Math.min(N - 2, Math.floor(q)), x = q - j, on = (c: 0 | 1): number => { const o = rim[j][c] + (rim[j + 1][c] - rim[j][c]) * x, n = heel[j][c] + (heel[j + 1][c] - heel[j][c]) * x; return o + (n - o) * v; }; return [on(0), on(1), pts[k][2] - 9]; }, solid = (p: P3): V3 => add(add(mul(right, p[0]), mul(up, p[1])), mul(eye, p[2]));
  const hole = [seen(lerp3(S.joint, S.butt, 0.6)), ...(flip >= 0 ? edges.hollow : edges.out).map(seen)].map((p): P2 => [p[0], p[1]]), inside = (p: P2): boolean => { let c = false; for (let j = 0, l = hole.length - 1; j < hole.length; l = j++) { const u = hole[j], w = hole[l]; if (u[1] > p[1] !== w[1] > p[1] && p[0] < ((w[0] - u[0]) * (p[1] - u[1])) / (w[1] - u[1]) + u[0]) c = !c; } return c; };
  // ONE BODY: white along its outer edge, clear cyan, deeper toward its inner edge; a few lighter strokes along the way, most of them near the white; its inner edge and its tail torn out in a handful of uneven points, as feathers pulled along the way.
  const long = Math.max(1, gone - root), part = (k: number): number => (k - root) / long, tips = [0.2, 0.41, 0.6, 0.76, 0.9].map((t, j) => t + 0.07 * (chance(j, no + broad) - 0.5));
  // (toward the tail the edge comes out slowly to a point, and there falls back)
  const tongue = (k: number): number => { const t = part(k), j = tips.findIndex((v) => v > t); if (t <= 0.06 || j === 0) return 0; const o = tips[j < 0 ? tips.length - 1 : j - 1], e = j < 0 ? 1.04 : tips[j], x = (t - o) / (e - o); return (0.26 + 0.3 * o) * (0.7 + 0.5 * chance(j + 3, no + broad)) * (1 - x) ** 0.8; };
  const strokes = [[0.05, 0.5, 0.25, 1.9], [0.42, 0.8, 0.36, 1.6], [0.14, 0.34, 0.52, 1.5]].map(([f0, f1, v, w], j) => [f0 + 0.05 * (chance(j, broad) - 0.5), f1 + 0.08 * (chance(j + 5, broad) - 0.5), v, w]);
  const lighter = (k: number, v: number, wide0: number): boolean => strokes.some(([f0, f1, c, w]) => { const x = (part(k) - f0) / (f1 - f0); return x > 0 && x < 1 && wide0 > 7 && Math.abs(v - c - 0.03 * Math.sin(x * 5)) * wide0 < w * Math.min(1, x * 9, (1 - x) * 3); });
  const soft = (k: number, s: number): number => { const q = k / s, j = Math.floor(q), x = q - j, g = x * x * (3 - 2 * x); return chance(j, no + s) * (1 - g) + chance(j + 1, no + s) * g; };
  f.begin(`air${no}`, AIR);
  const Z: V3 = eye, ROWS = 32, quad = (p: V3, q: V3, r: V3, s: V3, l: number): void => { f.tri(p, q, r, Z, Z, Z, [l, 0], [l, 0], [l, 0]); f.tri(p, r, s, Z, Z, Z, [l, 0], [l, 0], [l, 0]); };
  for (let k = 0; k < N - 1; k++) {
    const u = 1 - (k + 0.5) / gone;
    if (u <= 0.01) break;
    // (`core`: how many dots in from its outer edge it is white, a little uneven as a brush is)
    const ends = 1 - tongue(k), broadHere = (W(k) + W(k + 1)) / 2, core = (1.2 + 0.2 * broadHere * u) * (1 - 0.5 * late) * (0.75 + 0.5 * soft(k, 9));
    for (let j = 0; j < ROWS; j++) {
      const v0 = j / ROWS, v1 = (j + 1) / ROWS, m0 = (v0 + v1) / 2, c = at(k, m0);
      // (every cell in the same place beside the one before it: a torn end takes cells away and moves none)
      if (m0 > ends || inside([c[0], c[1]])) continue;
      // (where it grows deeper toward the tail the two tones meet on a long slant, as two strokes of a brush do)
      const x = m0, deep = clamp((x / ends - 0.62) / 0.38), far = 1 - u + 0.5 * (x - 0.5);
      const l = x * broadHere < core ? 4 : lighter(k, x, broadHere) ? 3 - 0.9 * late : 2.4 - 1.7 * deep ** 1.3 * (1.3 - 0.6 * u) - 0.9 * late - 1.1 * clamp(far) ** 2;
      quad(solid(at(k, v0)), solid(at(k + 1, v0)), solid(at(k + 1, v1)), solid(at(k, v1)), clamp(l, 0, 4));
    }
  }
}
/** Her dots as `strokeOf` asks for them, of a picture of hers from a side. */
export function hersOf(f: Frame, side: string): { z: Float32Array; d: ArrayLike<number>; near: (p: V3) => number; steel: (k: number) => boolean } {
  const r = viewOf(VIEW[side]).rows[2] as V3, is = f.drawn.names.map((n) => /^(steel|flat|edge|joint|shaft)$/.test(n));
  return { z: f.drawn.z, d: f.drawn.px.d, near: (p) => dot(r, p), steel: (k) => is[f.drawn.part[k]] === true };
}
/** What lies over her in picture `i` of a move from a side; null: nothing. `her`: which dots are hers, and how near they are. */
export function strokeOf(name: string, i: number, side: string, her: () => { z: Float32Array; d: ArrayLike<number>; near: (p: V3) => number; /** Which dots are her scythe's: the steel lies on its own light. */ steel: (k: number) => boolean }): Uint8ClampedArray | null {
  const cut = CUTS[name];
  if (!cut || i < cut[0] || i > cut[1] + HANGS) return null;
  const f = new Form(), cam = camera(SPIN[side], CANVAS.ax, CANVAS.ay, CANVAS.w, CANVAS.h);
  // (the light goes on with the blade as it swings out; the scythe that is thrown has left her hand)
  trail(f, (v) => boneAt(name, Math.max(0, v)).s, cut[0], cut[1], i, name === 'big_go' ? cut[1] : cut[1] + HANGS, cam, 0, cut[2]);
  const p = paint(f, cam, { rim: null }), d = new Uint8ClampedArray(p.px.d), h = her();
  let any = false;
  // (two painters, two measures of nearness: each told by a place of her own)
  const o: V3 = [0, 0, 0], e: V3 = mul(cam.eye, 10), k0 = (cam.near(e) - cam.near(o)) / (h.near(e) - h.near(o)), off = cam.near(o) - h.near(o) * k0;
  for (let k = 0; k < CANVAS.w * CANVAS.h; k++) if (d[k * 4 + 3]) { if (h.d[k * 4 + 3] === 255 && (h.steel(k) || h.z[k] * k0 + off > p.z[k])) d[k * 4 + 3] = 0; else any = true; }
  return any ? d : null;
}
void MOVES;
