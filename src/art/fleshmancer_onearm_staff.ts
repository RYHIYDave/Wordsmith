// HIS STAFF GOES WITH THE SIDE HE IS SEEN FROM (art/fleshmancer_onearm_moves.ts): its foot stands where it stands, or his hand has it where it has it; how it LEANS is chosen for each of the
// eight sides, so that its skull and its shaft stand clear of his hood, as little out of its own way as will do, and never in a jerk: the best way through a whole move at once.
import { FA_BODY, staffOfAnew } from './fleshmancer_anew';
import { boned } from './fleshmancer_anew_moves';
import type { Pose } from './fleshmancer_anew_moves';
import { EIGHT_VIEW } from './facings_turn';
import { ONE_MOVES, momentOf } from './fleshmancer_onearm_moves';
import type { OneMove } from './fleshmancer_onearm_moves';
import type { Moment } from './fleshmancer_onearm';
import { stage } from './skin';
import { add, cross, dot, len, mul, norm, solve, sub } from './skeleton';
import type { V3 } from './skeleton';

/** How far apart (his own lengths, on the picture): the skull's middle from the hood's, the shaft from the hood's; how far a lean may go, and how fine it is tried. */
export const CLEAR = { skull: 25, shaft: 13.5, most: 0.72, by: 0.12 };
const SKULL = 34, STEPS = Math.round(CLEAR.most / CLEAR.by);
const GRID: readonly (readonly [number, number])[] = Array.from({ length: (2 * STEPS + 1) ** 2 }, (_, i) => [((i % (2 * STEPS + 1)) - STEPS) * CLEAR.by, (Math.floor(i / (2 * STEPS + 1)) - STEPS) * CLEAR.by] as const).filter(([a, b]) => Math.hypot(a, b) <= CLEAR.most + 1e-6);
/** The staff of `q` leant by (a, b) more, before him and to his left: about its foot where that stands, about his hand where he carries it. */
export function leant(q: Moment, a0: number, b0: number): Moment {
  const s = q.staff; if (!s) return q;
  // (still under the floor it goes as he goes: through the hole, not beside it)
  const deep = s.foot[2] < 0 ? Math.max(0, 1 + s.foot[2] / 30) : 1, a = a0 * deep, b = b0 * deep;
  const w = norm(s.way), v = norm(add(w, [a, b, 0])), up = Math.min(1, Math.max(0, (s.foot[2] - 0.4) / 8)), foot = add(s.foot, mul(sub(w, v), s.high * up));
  return { ...q, staff: { ...s, foot: [foot[0], foot[1], Math.max(s.up ? 0.5 : 0, foot[2])], way: v } };
}
/** What is wrong with it so, from a side (0: nothing). */
function amiss(q: Moment, at: (p: V3) => readonly number[], head: V3, sh: V3, arm: number): number {
  const s = q.staff!, w = norm(s.way), want = add(s.foot, mul(w, s.high)), off = sub(want, sh), far0 = len(off), hand = s.up && far0 > arm ? add(sh, mul(off, arm / far0)) : want, far = s.up ? Math.min(far0, arm * 0.97) : far0, sk = add(hand, mul(w, SKULL)), P = (p: V3): V3 => { const r = at(p); return [r[0], r[1], 0]; };
  const H = P(head), K = P(sk), A = P(add(hand, mul(w, -8))), ab = sub(K, A), u = Math.min(1, Math.max(0, dot(sub(H, A), ab) / Math.max(1e-6, dot(ab, ab)))), d = len(sub(H, add(A, mul(ab, u)))), dk = len(sub(H, K));
  return (Math.max(0, CLEAR.skull - dk) / 6) ** 2 + (Math.max(0, CLEAR.shaft - d) / 4) ** 2 + (Math.max(0, far - arm * 0.97) / 1.2) ** 2 + (Math.max(0, 13 - far) / 3) ** 2;
}
/** Where whoever looks at a side of him stands, degrees to his left; and the side he is seen from when he is turned so far to his left. */
const EYE: Readonly<Record<string, number>> = { toward: 0, frontL: 45, sideL: 90, backL: 135, away: 180, back: 225, side: 270, front: 315 };
export const sideWhen = (side: string, deg: number): string => { const e = (((EYE[side] - deg) % 360) + 360) % 360; return Object.keys(EYE).find((k) => EYE[k] === e)!; };
/** How it leans at an end of a move, that nothing jumps from one move to the next. */
function pinned(m: OneMove, end: OneMove['from'], side: string): readonly [number, number] | null {
  if (end === undefined) return null;
  if (typeof end !== 'number') return leanOf(ONE_MOVES[end[0]], side)(end[1]);
  const [a, b] = leanOf(m.second ? ONE_MOVES.idle1 : ONE_MOVES.idle, sideWhen(side, end))(0), c = Math.cos((end * Math.PI) / 180), s = Math.sin((end * Math.PI) / 180); return [a * c - b * s, a * s + b * c];
}
const DONE = new Map<OneMove, Map<string, (t: number) => readonly [number, number]>>();
/** How the staff leans through a move from a side: how far off its own way (before him, to his left) at any moment. */
export function leanOf(m: OneMove, side: string): (t: number) => readonly [number, number] {
  let of = DONE.get(m); if (!of) DONE.set(m, (of = new Map())); const have = of.get(side); if (have) return have;
  const st = stage(EIGHT_VIEW[side as 'front'], 0, 0), at = (p: V3): readonly number[] => st.at(p), T = m.loop ? [...m.times.map((t) => t - m.long), ...m.times, ...m.times.map((t) => t + m.long)] : [...m.times], n = m.times.length;
  const one = m.times.map((t) => { const q = momentOf(m, t, side), s = solve(FA_BODY, boned(q.pose as Pose) as never), [sh, el, hd] = q.staff?.left ? [s.shoulderL, s.elbowL, s.handL] : [s.shoulderR, s.elbowR, s.handR], arm = len(sub(el, sh)) + len(sub(hd, el)); return GRID.map(([a, b]) => 9 * amiss(leant(q, a, b), at, add(s.head, mul(s.face[2], 1)), sh, arm) + 1.1 * (a * a + b * b)); });
  const p0 = pinned(m, m.from, side), p1 = pinned(m, m.to, side); for (const [p, i] of [[p0, 0], [p1, n - 1]] as const) if (p) one[i] = GRID.map(([a, b], j) => one[i][j] + 900 * ((a - p[0]) ** 2 + (b - p[1]) ** 2));
  let C = one[0].slice(); const from: Int16Array[] = [];
  for (let i = 1; i < T.length; i++) {
    const c = one[i % n], dt = Math.max(0.02, T[i] - T[i - 1]), N = new Array<number>(GRID.length), B = new Int16Array(GRID.length);
    for (let j = 0; j < GRID.length; j++) { let best = Infinity, k0 = 0; for (let k = 0; k < GRID.length; k++) { const x = GRID[j][0] - GRID[k][0], y = GRID[j][1] - GRID[k][1], v = C[k] + (0.5 * (x * x + y * y)) / dt; if (v < best) { best = v; k0 = k; } } N[j] = best + c[j]; B[j] = k0; }
    C = N; from.push(B);
  }
  let j = C.indexOf(Math.min(...C)); const way: number[] = [j]; for (let i = from.length - 1; i >= 0; i--) { j = from[i][j]; way.unshift(j); }
  // (from step to step it goes smoothly: each the mean of its neighbours)
  let P = way.map((k) => [...GRID[k]]); if (p0) P[0] = [...p0]; if (p1) P[P.length - 1] = [...p1]; for (let r = 0; r < 2; r++) P = P.map((p, i) => (p0 && i === 0) || (p1 && i === P.length - 1) ? p : p.map((_, d) => { const a = P[Math.max(0, i - 1)][d], c = P[Math.min(P.length - 1, i + 1)][d]; return 0.25 * a + 0.5 * p[d] + 0.25 * c; }));
  if (m.loop) for (let i = 0; i < n; i++) { P[i] = P[i + n]; P[i + 2 * n] = P[i + n]; }
  const out = (t: number): readonly [number, number] => { let i = 0; while (i < T.length - 2 && t > T[i + 1]) i++; const k = Math.min(1, Math.max(0, (t - T[i]) / Math.max(1e-6, T[i + 1] - T[i]))); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; };
  of.set(side, out); return out;
}
export const staffClear = (m: OneMove, side: string) => { const f = leanOf(m, side); return (q: Moment, t: number): Moment => leant(q, ...f(t)); };
/** How clear it stands (his own lengths on the picture): the skull from the hood, the shaft from the hood. */
export function clearOf(q: Moment, side: string): readonly [number, number, number] {
  const st = stage(EIGHT_VIEW[side as 'front'], 0, 0), s = solve(FA_BODY, boned(q.pose as Pose) as never), w = norm(q.staff!.way), [sh, el, hd] = q.staff!.left ? [s.shoulderL, s.elbowL, s.handL] : [s.shoulderR, s.elbowR, s.handR], arm = len(sub(el, sh)) + len(sub(hd, el)), want = add(q.staff!.foot, mul(w, q.staff!.high)), o = sub(want, sh), hand = q.staff!.up && len(o) > arm ? add(sh, mul(o, arm / len(o))) : want, P = (p: V3): V3 => { const r = st.at(p); return [r[0], r[1], 0]; }, H = P(s.head), K = P(add(hand, mul(w, SKULL))), A = P(add(hand, mul(w, -8))), ab = sub(K, A), u = Math.min(1, Math.max(0, dot(sub(H, A), ab) / Math.max(1e-6, dot(ab, ab))));
  return [len(sub(H, K)), len(sub(H, add(A, mul(ab, u)))), len(sub(hand, sh))];
}
void cross; void staffOfAnew;
