// WHAT HER SCYTHE LEAVES IN THE AIR (as the Assassin's: art/first/assassin_stroke.ts, whose brush this is): one broad painted stroke along the way the point of the steel wing has gone, one clean body, white at the blade
// and along its outer edge, clear cyan, its inner edge torn as feathers are, gone three pictures after the blow. A layer of its own over her (tools/first/bake.ts `over`); what of her stands before it is cut out.
import { CANVAS } from './raven';
import { Form, camera, paint, tones } from './assassin_paint';
import type { Cam, Stuff } from './assassin_paint';
import { MOVES, boneAt } from './raven_moves';
import { add, dot, lerp3, mul } from '../skeleton';
import type { V3 } from '../skeleton';

export const AIR: Stuff = { tones: tones('#167fb4', '#22b4d6', '#3fd9e8', '#9df6f2', '#ffffff'), shade: (d) => d.u, glows: true, whole: 1, bold: 1.15, under: 0, takes: 0 };
export const HANGS = 3;
/** Between which pictures each of her blows cuts, and how broad its stroke is where it is newest (dots): each bigger than the last. */
export const CUTS: Readonly<Record<string, readonly [number, number, number]>> = { tap1: [9, 11, 36], tap2: [9, 11, 40], tap3: [10, 13, 47], big_go: [7, 9, 44], ...Object.fromEntries([0, 2].flatMap((d) => [[`tap1_walk${d}`, [9, 11, 36]], [`tap2_walk${d}`, [9, 11, 40]], [`tap3_walk${d}`, [10, 13, 47]]])) };
const SPIN: Readonly<Record<string, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), chance = (a: number, b = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Where the blade is at picture `f` (between two: as it goes there): its joint, its point, the middle of her breast. */
export function spanOf(m: string, f: number): { root: V3; tip: V3; mid: V3 } { const s = boneAt(m, Math.max(0, f)); return { root: s.s.joint, tip: s.s.tip, mid: lerp3(s.chest, s.neck, 0.5) }; }
type P3 = [number, number, number];
/** The trail in picture `i` of a cut that goes from picture `a - 1` to `b`; `broad`: how broad where it is newest, dots. */
type Span = (f: number) => { root: V3; tip: V3 };
export function trail(f: Form, m: Span, a: number, b: number, i: number, cam: Cam, no: number, broad: number): void {
  const hangs = HANGS;
  if (i < a || i - b > hangs) return;
  const T = Math.min(i, b), late = clamp((i - b) / (hangs + 0.6)), from = a - 0.9, { right, up, eye } = cam, seen = (p: V3): P3 => [dot(p, right), dot(p, up), dot(p, eye)];
  // (the way of the point as the picture sees it, every two dots one point of it, told from the blade backward)
  const raw: P3[] = [], n = Math.ceil((T - from) * 40);
  for (let k = 0; k <= n; k++) { const q = seen(m(from + ((T - from) * k) / n).tip), l = raw[raw.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.4) raw.push(q); }
  const back: P3[] = [raw[raw.length - 1]];
  let need = 2;
  for (let k = raw.length - 1; k > 0; k--) {
    let p = raw[k]; const q = raw[k - 1];
    for (;;) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < need) { need -= d; break; } const u = need / d; p = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]; back.push(p); need = 2; }
  }
  if (back.length < 7) return;
  // (round: each point the middle of those about it, the blade's own end held)
  let pts = back.slice(0, 150);
  for (let r = 0; r < 60; r++) pts = pts.map((p, k) => (k === 0 || k === pts.length - 1 ? p : ([0, 1, 2].map((c) => (pts[k - 1][c] + 2 * p[c] + pts[k + 1][c]) / 4) as P3)));
  pts = pts.reverse();
  const N = pts.length, nor = pts.map((_, k) => { const p = pts[Math.max(0, k - 2)], q = pts[Math.min(N - 1, k + 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  // (its inner edge lies inside its bend; where it is straight, toward his fist)
  let bend = 0;
  for (let k = 3; k < N - 3; k++) bend += nor[k - 3][0] * nor[k + 3][1] - nor[k - 3][1] * nor[k + 3][0];
  const S = m(T), h = seen(S.root), e = seen(S.tip), sign = Math.abs(bend) > 0.35 ? Math.sign(bend) : Math.sign(nor[N - 1][0] * (h[0] - e[0]) + nor[N - 1][1] * (h[1] - e[1])) || 1;
  const gone = late ** 1.2 * 0.85, wide = broad * (1 - 0.5 * late) * clamp(0.4 + (N * 2) / 70), W = (k: number): number => { const u = clamp((k - gone) / (1 - gone)), end = clamp(((1 - k) * (N - 1) * 2 + 1.5) / (wide * 0.8)); return wide * u ** 0.75 * Math.sqrt(1 - (1 - end) ** 2); };
  const at = (k: number, v: number): V3 => { const p = pts[k], w = W(k / (N - 1)), o = (v - 0.25) * w, x = p[0] + nor[k][0] * sign * o, y = p[1] + nor[k][1] * sign * o; return add(add(mul(right, x), mul(up, y)), mul(eye, p[2] - 9)); };
  // ONE BODY, no lanes in it: white along its outer edge and at the blade, clear cyan, deeper toward its inner edge; that edge is torn, in tongues of uneven length that lean back from the blade as feathers do, the more the farther back.
  const tears: number[] = [0];
  for (let j = 0; tears[tears.length - 1] < N; j++) tears.push(tears[tears.length - 1] + 9 + 17 * chance(j, no + broad));
  const tongue = (k: number): number => { let j = 0; while (tears[j + 1] <= k) j++; const x = (k - tears[j]) / (tears[j + 1] - tears[j]), back = 1 - k / (N - 1); return (0.14 + 0.36 * back + 0.25 * late) * (0.3 + 0.7 * chance(j, no + 7)) * (1 - x) ** 1.5 * Math.min(1, x * 7); };
  const soft = (k: number, s: number): number => { const q = k / s, j = Math.floor(q), x = q - j, e = x * x * (3 - 2 * x); return chance(j, no + s) * (1 - e) + chance(j + 1, no + s) * e; };
  f.begin(`air${no}`, AIR);
  const Z: V3 = eye, ROWS = 14, quad = (p: V3, q: V3, r: V3, s: V3, l: number): void => { f.tri(p, q, r, Z, Z, Z, [l, 0], [l, 0], [l, 0]); f.tri(p, r, s, Z, Z, Z, [l, 0], [l, 0], [l, 0]); };
  for (let k = 0; k < N - 1; k++) {
    const u = ((k + 0.5) / (N - 1) - gone) / (1 - gone);
    if (u <= 0.015) continue;
    // (`core`: how far in from its outer edge it is white, a little uneven as a brush is)
    const ends = 1 - tongue(k), ends2 = 1 - tongue(k + 1), core = (0.1 + 0.5 * u ** 2.2) * (1 - 0.8 * late) * (0.8 + 0.4 * soft(k, 9));
    for (let j = 0; j < ROWS; j++) {
      const v0 = j / ROWS, v1 = (j + 1) / ROWS, m0 = (v0 + v1) / 2;
      // (its own clear cyan nearly all the way in; lighter where the brush was full, deeper only in the tongues and far behind)
      const deep = clamp((m0 * ends - 0.62) / 0.38), l = m0 * ends < core ? 4 : 2.5 + 0.9 * (soft(k + 90 * Math.floor(m0 * 5), 17) - 0.45) - 1.7 * deep ** 1.3 * (1.3 - 0.6 * u) - 0.9 * late - 1.1 * (1 - u) ** 2;
      quad(at(k, v0 * ends), at(k + 1, v0 * ends2), at(k + 1, v1 * ends2), at(k, v1 * ends), clamp(l, 0, 4));
    }
  }
}
/** What lies over her in picture `i` of a move from a side; null: nothing. `her`: which dots are hers, and how near they are. */
export function strokeOf(name: string, i: number, side: string, her: () => { z: Float32Array; d: ArrayLike<number>; near: (p: V3) => number }): Uint8ClampedArray | null {
  const cut = CUTS[name];
  if (!cut || i < cut[0] || i > cut[1] + HANGS) return null;
  const f = new Form(), cam = camera(SPIN[side], CANVAS.ax, CANVAS.ay, CANVAS.w, CANVAS.h);
  trail(f, (v) => spanOf(name, v), cut[0], cut[1], i, cam, 0, cut[2]);
  const p = paint(f, cam, { rim: null }), d = new Uint8ClampedArray(p.px.d), h = her();
  let any = false;
  // (two painters, two measures of nearness: each told by a place of her own)
  const o: V3 = [0, 0, 0], e: V3 = mul(cam.eye, 10), k0 = (cam.near(e) - cam.near(o)) / (h.near(e) - h.near(o)), off = cam.near(o) - h.near(o) * k0;
  for (let k = 0; k < CANVAS.w * CANVAS.h; k++) if (d[k * 4 + 3]) { if (h.d[k * 4 + 3] === 255 && h.z[k] * k0 + off > p.z[k]) d[k * 4 + 3] = 0; else any = true; }
  return any ? d : null;
}
void MOVES;
