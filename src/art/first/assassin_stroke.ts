// WHAT HIS BLADES LEAVE IN THE AIR: one broad painted stroke along the way the point has gone, its corners drawn round (as the Brawler's: art/first/brawler_air.ts): white at the blade, clear cyan behind it,
// deeper strokes running out behind, as a brush leaves them, to a point. In the three pictures after the cut it goes out from its tail and grows thin. A layer of its own over him (tools/first/bake.ts `over`);
// what of him stands before it is cut out.
import { AF_CANVAS, AF_DAGGER } from './assassin_bones';
import type { AfSide } from './assassin_bones';
import { sideCam } from './assassin';
import { Form, paint, tones } from './assassin_paint';
import type { Cam, Stuff } from './assassin_paint';
import { FR, MOVES, posed } from './assassin_moves';
import type { AfMove } from './assassin_moves';
import { add, dot, heading, lerp3, mul } from '../skeleton';
import type { V3 } from '../skeleton';

/** Darkest first; each the same as one of the game's own row of it (godot/scripts/swipe_true.gd TONES), so that a word can colour it (first/assassin.gd). */
const AIR: Stuff = { tones: tones('#167fb4', '#22b4d6', '#3fd9e8', '#9df6f2', '#ffffff'), shade: (d) => d.u, glows: true, whole: 1, bold: 1.15, under: 0, takes: 0 };
/** How long it hangs after the cut, pictures. */
export const HANGS = 3;
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), chance = (a: number, b = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Where a blade is at picture `f` (between two: as it goes there): its fist, its point, the middle of his chest. */
export function spanOf(m: AfMove, hand: 'r' | 'l', f: number): { root: V3; tip: V3; mid: V3 } {
  const { s, q } = posed(m, Math.max(0, f) * FR), h = hand === 'r' ? s.handR : s.handL, w = hand === 'r' ? heading(q.wAz, q.wEl) : heading(q.pAz, q.pEl);
  return { root: add(h, mul(w, AF_DAGGER.guard + 2)), tip: add(h, mul(w, AF_DAGGER.tip + 0.5)), mid: lerp3(s.ribs, s.neck, 0.5) };
}
type P3 = [number, number, number];
/** The trail in picture `i` of a cut that goes from picture `a - 1` to `b`; `broad`: how broad where it is newest, dots. */
function trail(f: Form, m: AfMove, hand: 'r' | 'l', a: number, b: number, i: number, cam: Cam, no: number, broad: number): void {
  // (it is gone before the next cut of the same hand)
  const next = Math.min(1e9, ...(m.swept ?? []).filter((w) => w[0] === hand && w[1] > b).map((w) => w[1])), hangs = Math.min(HANGS, next - b - 1);
  if (i < a || i - b > hangs) return;
  const T = Math.min(i, b), late = clamp((i - b) / (hangs + 0.6)), from = a - 0.9, { right, up, eye } = cam, seen = (p: V3): P3 => [dot(p, right), dot(p, up), dot(p, eye)];
  // (the way of the point as the picture sees it, every two dots one point of it, told from the blade backward)
  const raw: P3[] = [], n = Math.ceil((T - from) * 40);
  for (let k = 0; k <= n; k++) { const q = seen(spanOf(m, hand, from + ((T - from) * k) / n).tip), l = raw[raw.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.4) raw.push(q); }
  const back: P3[] = [raw[raw.length - 1]];
  let need = 2;
  for (let k = raw.length - 1; k > 0; k--) {
    let p = raw[k]; const q = raw[k - 1];
    for (;;) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < need) { need -= d; break; } const u = need / d; p = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]; back.push(p); need = 2; }
  }
  if (back.length < 7) return;
  // (round: each point the middle of those about it, the blade's own end held)
  let pts = back.slice(0, 75);
  for (let r = 0; r < 60; r++) pts = pts.map((p, k) => (k === 0 || k === pts.length - 1 ? p : ([0, 1, 2].map((c) => (pts[k - 1][c] + 2 * p[c] + pts[k + 1][c]) / 4) as P3)));
  pts = pts.reverse();
  const N = pts.length, nor = pts.map((_, k) => { const p = pts[Math.max(0, k - 2)], q = pts[Math.min(N - 1, k + 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  // (its inner edge lies inside its bend; where it is straight, toward his fist)
  let bend = 0;
  for (let k = 3; k < N - 3; k++) bend += nor[k - 3][0] * nor[k + 3][1] - nor[k - 3][1] * nor[k + 3][0];
  const S = spanOf(m, hand, T), h = seen(S.root), e = seen(S.tip), sign = Math.abs(bend) > 0.35 ? Math.sign(bend) : Math.sign(nor[N - 1][0] * (h[0] - e[0]) + nor[N - 1][1] * (h[1] - e[1])) || 1;
  const gone = late ** 1.2 * 0.85, wide = broad * (1 - 0.5 * late) * clamp(0.4 + (N * 2) / 70), W = (k: number): number => { const u = clamp((k - gone) / (1 - gone)), end = clamp(((1 - k) * (N - 1) * 2 + 1.5) / (wide * 0.8)); return wide * u ** 0.75 * Math.sqrt(1 - (1 - end) ** 2); };
  const at = (k: number, v: number): V3 => { const p = pts[k], w = W(k / (N - 1)), o = (v - 0.25) * w, x = p[0] + nor[k][0] * sign * o, y = p[1] + nor[k][1] * sign * o; return add(add(mul(right, x), mul(up, y)), mul(eye, p[2] - 9)); };
  // (its lanes, the outer edge first: how light each is, how far back from the blade it runs: two of them give out sooner, and what is behind is seen between)
  const LANES: readonly (readonly [number, number, number, number])[] = [[0, 0.22, 0.5, 1], [0.22, 0.44, 0.9, 1], [0.44, 0.53, 0.05, 0.82], [0.53, 0.72, 0.3, 0.93], [0.72, 0.8, -0.8, 0.56], [0.8, 1, -0.6, 0.78]];
  f.begin(`air${no}`, AIR);
  const Z: V3 = eye, quad = (p: V3, q: V3, r: V3, s: V3, l: number): void => { f.tri(p, q, r, Z, Z, Z, [l, 0], [l, 0], [l, 0]); f.tri(p, r, s, Z, Z, Z, [l, 0], [l, 0], [l, 0]); };
  for (let k = 0; k < N - 1; k++) {
    const u = ((k + 0.5) / (N - 1) - gone) / (1 - gone);
    if (u <= 0.015) continue;
    LANES.forEach(([v0, v1, pale, long], j) => { if (1 - u <= long - 0.07 * chance(j, no + 3)) quad(at(k, v0), at(k + 1, v0), at(k + 1, v1), at(k, v1), clamp(1.15 + 2.8 * u ** 1.3 + pale - 1.3 * late, 0, 4)); });
  }
}
/** What lies over him in picture `i` of a move from a side; null: nothing. `his`: how near each dot of him is. */
export function strokeOf(name: string, i: number, side: AfSide, his: () => { z: Float32Array; d: ArrayLike<number> }): Uint8ClampedArray | null {
  const m = MOVES[name], cam = sideCam(side);
  if (!m?.swept?.some(([, a, b]) => i >= a && i <= b + HANGS)) return null;
  const f = new Form();
  // (both blades in one cut: each a slender one)
  const pair = (a: number): boolean => (m.swept ?? []).filter((w) => w[1] === a).length > 1;
  m.swept.forEach(([hand, a, b], n) => trail(f, m, hand, a, b, i, cam, n, pair(a) ? 11 : 16));
  const p = paint(f, cam, { rim: null }), d = new Uint8ClampedArray(p.px.d), h = his();
  let any = false;
  for (let k = 0; k < AF_CANVAS.w * AF_CANVAS.h; k++) if (d[k * 4 + 3]) { if (h.d[k * 4 + 3] && h.z[k] > p.z[k]) d[k * 4 + 3] = 0; else any = true; }
  return any ? d : null;
}
