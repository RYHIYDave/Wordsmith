// WHAT HIS BLADES LEAVE IN THE AIR: one clean cyan trail along the whole way the point has gone, as broad as the blade where the blade is, tapering to a point where it set out, its outer edge white;
// in the next picture a thin rest of it, and then nothing. One tone, no bristles, no square ends. A layer of its own over him (tools/first/bake.ts `over`), and what of him stands before it is cut out.
import { AF_CANVAS, AF_DAGGER } from './assassin_bones';
import type { AfSide } from './assassin_bones';
import { sideCam } from './assassin';
import { Form, paint, tones } from './assassin_paint';
import type { Stuff } from './assassin_paint';
import { FR, MOVES, posed } from './assassin_moves';
import type { AfMove } from './assassin_moves';
import { add, cross, heading, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

const CYAN = tones('#1fb4d2', '#40e0ee', '#9ff8fa', '#ffffff');
const light = (tone: number): Stuff => ({ tones: CYAN, shade: () => tone, glows: true, whole: 1, bold: 1, under: 0, takes: 0 });
const BODY = light(1), EDGE = light(3), REST = light(1);
/** Where a blade is at picture `f` (between two: as it goes there): its fist, its point, the middle of his chest. */
export function spanOf(m: AfMove, hand: 'r' | 'l', f: number): { root: V3; tip: V3; mid: V3 } {
  const { s, q } = posed(m, Math.max(0, f) * FR), h = hand === 'r' ? s.handR : s.handL, w = hand === 'r' ? heading(q.wAz, q.wEl) : heading(q.pAz, q.pEl);
  return { root: add(h, mul(w, AF_DAGGER.guard + 2)), tip: add(h, mul(w, AF_DAGGER.tip + 0.5)), mid: lerp3(s.ribs, s.neck, 0.5) };
}
/** The trail in picture `i` of a cut that goes from picture `a - 1` to `b`. */
function trail(f: Form, m: AfMove, hand: 'r' | 'l', a: number, b: number, i: number, eye: V3, no: string): void {
  const age = i - b;
  if (i < a || age > 1) return;
  const to = Math.min(i, b), from = age > 0 ? b - 0.55 : a - 0.86, N = 30, back = mul(eye, -9), P = Array.from({ length: N + 1 }, (_, k) => spanOf(m, hand, from + ((to - from) * k) / N));
  const way: number[] = [0];
  for (let k = 1; k <= N; k++) { const d = sub(P[k].tip, P[k - 1].tip); way.push(way[k - 1] + Math.hypot(d[0], d[1], d[2])); }
  if (way[N] < 14) return;
  // (`u`: 0 where it set out, 1 where the blade is; as broad as the blade but for the last of it, which closes to a round end at the point)
  const wide = (u: number): number => (age > 0 ? 0.24 * Math.sin(Math.PI * Math.min(1, u)) ** 0.8 : u ** 1.15 * (u > 0.94 ? 1 - ((u - 0.94) / 0.06) * 0.35 : 1));
  const rows = P.map((p, k) => { const u = way[k] / way[N], w = wide(u), t = add(p.tip, back), r = add(lerp3(p.tip, p.root, w), back); return { u, t, r, e: lerp3(t, r, Math.min(1, 0.2 + 1.2 / Math.max(3, 30 * w))) }; });
  const lay = (name: string, st: Stuff, x: 't' | 'e', y: 'e' | 'r', u0: number): void => { f.begin(`${name}${no}`, st); for (let k = 0; k < N; k++) if (rows[k].u >= u0) f.loft([[rows[k][x], rows[k][y]], [rows[k + 1][x], rows[k + 1][y]]], { open: true, hard: true }); };
  // (where the sheet is seen on its edge, or the blade goes along its own line, it still has a body: a ribbon turned to the eye along the way of the point)
  const ribbon = (name: string, st: Stuff, half: (u: number) => number, u0: number): void => {
    f.begin(`${name}${no}`, st);
    const L = rows.map((r, k) => { const d = norm(sub(rows[Math.min(N, k + 1)].t, rows[Math.max(0, k - 1)].t), [1, 0, 0]), n = norm(cross(d, eye), [0, 0, 1]), h = half(r.u); return [add(r.t, mul(n, h)), add(r.t, mul(n, -h))]; });
    for (let k = 0; k < N; k++) if (rows[k].u >= u0) f.loft([L[k], L[k + 1]], { open: true, hard: true });
  };
  if (age > 0) { ribbon('rest', REST, (u) => 1.7 * Math.sin(Math.PI * u), 0); return; }
  lay('sheet', BODY, 't', 'r', 0);
  ribbon('spine', BODY, (u) => 3.4 * u ** 1.1, 0);
  // (its white edge lies a hair nearer to the eye, so that the two never fight for a dot)
  f.begin(`edge${no}`, EDGE);
  const nearer = (p: V3): V3 => add(p, mul(eye, 3.6));
  for (let k = 0; k < N; k++) if (rows[k].u >= 0.4) { const c = (q: (typeof rows)[number]): V3 => lerp3(q.t, q.e, Math.min(1, (q.u - 0.38) * 3)); f.loft([[nearer(rows[k].t), nearer(c(rows[k]))], [nearer(rows[k + 1].t), nearer(c(rows[k + 1]))]], { open: true, hard: true }); }
}
/** What lies over him in picture `i` of a move from a side; null: nothing. `his`: how near each dot of him is. */
export function strokeOf(name: string, i: number, side: AfSide, his: () => { z: Float32Array; d: ArrayLike<number> }): Uint8ClampedArray | null {
  const m = MOVES[name], cam = sideCam(side);
  if (!m?.swept?.some(([, a, b]) => i >= a && i <= b + 1)) return null;
  const f = new Form();
  m.swept.forEach(([hand, a, b], n) => trail(f, m, hand, a, b, i, cam.eye, `${hand}${n}`));
  const p = paint(f, cam, { rim: null }), d = new Uint8ClampedArray(p.px.d), h = his();
  let any = false;
  for (let k = 0; k < AF_CANVAS.w * AF_CANVAS.h; k++) if (d[k * 4 + 3]) { if (h.d[k * 4 + 3] && h.z[k] > p.z[k]) d[k * 4 + 3] = 0; else any = true; }
  return any ? d : null;
}
