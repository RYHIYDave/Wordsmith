// HOW THE HEART IN THE OPEN MOVES (art/fleshmancer_open.ts, _heart.ts), for tools/flesh_open_bake.ts: its quiet beat, the hard one that runs out along the vessels, how a vessel that has torn
// loose drags it over, and how it dies: it stays the heart, its own outline, its vessels and all; it goes grey, and step by step the air goes out of it, and it lies there like a glove of itself.
import type { Solid7 } from './anew_solid';
import { clamp } from './fleshmancer_anew';
import { heart, heartStuffs } from './fleshmancer_heart';
import { GREAT, STANDS, WAYS, ru } from './fleshmancer_open';
import { cross, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); }, mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** One picture of it: how swollen, how clenched, how hot its cracks; how far it has sunk; which of the five drags it over, and how far (1: as in the still); how dead, 0 to 1 (`wilt`: how far
 * it has fallen in). */
export interface Beat { s: number; c: number; h: number; sunk?: number; way?: number; drag?: number; grey?: number; wilt?: number }
/** The way each vessel leaves it, on the floor (toward the eye, to the right). */
export const LEAVES: readonly (readonly [number, number])[] = WAYS.map((w) => { const q = (w.deep ?? w.q)[0], p = ru(q[0], q[1]), l = Math.hypot(p[0], p[1]); return [p[0] / l, p[1] / l] as const; });
/** Leant over toward (dx, dy) by `a` radians about its foot, and shifted. */
const lean = (d: readonly [number, number], a: number, by: number) => ([x, y, z]: V3): V3 => { const s = x * d[0] + y * d[1], c = Math.cos(a), q = Math.sin(a), h = z - 10, S = s * c + h * q, H = h * c - s * q * 0.8 + 10; return [x + (S - s + by) * d[0], y + (S - s + by) * d[1], H]; };
/** THE GLOVE: `k` 0 to 1. Its own outline stays, vessels and all; what goes out of it is what was in it: it gets thin, falls in between long folds, and, nothing holding it up any more, bends over backward out of its
 * hole, from the top on, and lies on the floor behind it, its front to us, its vessels limp over the stones. */
export const wilted = (k: number) => {
  const soft = smooth(k), thin = mix(1, 0.2, smooth(k / 0.85)), fall = 1.5 * smooth((k - 0.1) / 0.9), H0 = -10, N = 60, L = 205, S: [number, number, number][] = [[0, H0, 0]];
  // (its back bone, if it had one: up out of the hole, then over)
  for (let i = 1; i <= N; i++) { const h = (i / N) * L, th = fall * smooth((h - 8) / mix(150, 46, soft)), d = L / N, q = S[i - 1]; S.push([q[0] - Math.sin(th) * d, q[1] + Math.cos(th) * d, th]); }
  // (never under the floor behind the hole's edge: there it lies on it)
  const at = (h: number): readonly [number, number, number] => { const u = clamp(h / L) * N, i = Math.min(N - 1, Math.floor(u)), f = u - i, a = S[i], c = S[i + 1]; return [mix(a[0], c[0], f), mix(a[1], c[1], f), mix(a[2], c[2], f)]; };
  return ([x, y, z]: V3): V3 => {
    const h = z - H0, u = clamp(h / 160), top = clamp((h - 118) / 70);
    // (folds: from the collar down to the point, no two alike, a sharp crease between two soft backs; a few short ones across them)
    const ph = y * 0.062 + 0.9 * Math.sin(h * 0.026 + 0.6) + 0.5 * Math.sin(y * 0.02 - h * 0.05), long = Math.abs(Math.cos(ph)) ** 0.62 - 0.62, across = Math.abs(Math.cos(h * 0.083 + 1.3 * Math.sin(y * 0.045))) ** 0.7 - 0.66;
    const w = (11 * long * Math.sin(Math.PI * clamp(0.1 + 0.85 * u)) + 5 * across * (1 - top)) * soft;
    // (it is broader empty than full; its hem hangs; toward the middle it has fallen in)
    const dent = 15 * soft * Math.exp(-(((y - 6) / 46) ** 2) - (((h - 82) / 44) ** 2)), X = x * thin + w - dent + (x > 0 ? 0 : 3 * soft), Y = y * (1 + 0.13 * soft * (1 - 0.4 * top)) + 9 * soft * top * Math.sign(y) * Math.min(1, Math.abs(y) / 20), [sx, sz, th] = at(h);
    const px = sx + X * Math.cos(th) + 6 * soft, pz = sz + X * Math.sin(th) - 10 * soft * (Math.abs(y) / 80) ** 2 * Math.sin(th);
    return [px, Y, px < -52 ? Math.max(1.5 + 0.3 * Math.max(0, X), pz) : Math.max(-14, pz)];
  };
};
/** The solid of a picture of it, moved to where it is. */
export function heartAt(b: Solid7, q: Beat): void {
  const z = STANDS - (q.sunk ?? 0); heart(b, heartStuffs(b), [0, 0, z], GREAT, q.s, q.c, q.h, true);
  const dead = q.grey ?? 0;
  if (dead) for (const st of b.stuffs) (st as { ramp: unknown }).ramp = st.ramp.map((v) => { const l = v[0] * 0.4 + v[1] * 0.45 + v[2] * 0.15; return [0, 1, 2].map((i) => Math.round((v[i] + (l * [0.99, 0.9, 1.1][i] - v[i]) * 0.9 * dead) * (1 - 0.24 * dead))); }) as never;
  const moves: ((v: V3) => V3)[] = [];
  if (q.wilt) moves.push(wilted(q.wilt));
  if (q.way !== undefined && q.drag) moves.push(lean(LEAVES[q.way], 0.36 * q.drag, 46 * q.drag));
  if (moves.length) for (const t of b.tris) { t.p = t.p.map((v) => moves.reduce((p, f) => f(p), v as V3)) as never; const [p, r, s] = t.p as unknown as V3[], n = norm(cross(sub(r, p), sub(s, p)), [0, 0, 1]); t.n = (n[0] * t.n[0] + n[1] * t.n[1] + n[2] * t.n[2] < 0 ? [-n[0], -n[1], -n[2]] : n) as never; }
}
// --- ITS FILMS -----------------------------------------------------------------------------------------------------------------------------------------------------
/** A quiet beat, round and round: two strokes, the second the weaker, and a rest. */
const quiet = (u: number): Beat => { const p = (a: number, w: number): number => Math.exp(-(((u - a) / w) ** 2)), c = 0.55 * p(0.14, 0.055) + 0.26 * p(0.33, 0.05), s = 0.3 + 0.35 * smooth((u - 0.42) / 0.45) * (1 - smooth((u - 0.93) / 0.07)) + 0.3 * p(0.02, 0.05); return { s: s * (1 - 0.8 * c), c, h: 0.2 + 0.55 * c, sunk: 5 * c }; };
export const HEART_FILMS: Readonly<Record<string, readonly Beat[]>> = {
  rest: Array.from({ length: 14 }, (_, i) => quiet(i / 14)),
  // THE HARD ONE: it fills and fills (0 to 5), holds; clenches (6, 7) and what was in it is on its way; and lets go (8 to 11)
  hard: [[0.5, 0, 0.25, 0], [0.75, 0, 0.3, -1], [1.0, 0, 0.38, -2], [1.2, 0, 0.46, -3], [1.35, 0, 0.54, -4], [1.45, 0, 0.6, -4], [0.2, 0.75, 1, 9], [0, 1.15, 1, 16], [0, 1.05, 0.95, 15], [0, 0.8, 0.7, 11], [0.05, 0.45, 0.45, 6], [0.2, 0.15, 0.3, 2]].map(([s, c, h, sunk]) => ({ s, c, h, sunk })),
  // DRAGGED OVER toward the vessel that has torn loose, one way of the five: jerked, too far, and hanging there
  ...Object.fromEntries(WAYS.map((_, k) => [`pull${k}`, [[0.45, 0.5, 0.5], [0.85, 0.35, 0.6], [1.14, 0.8, 0.7], [1.0, 0.8, 0.5], [0.94, 0.5, 0.45], [1.02, 0.95, 0.55]].map(([drag, s, h]) => ({ s, c: 0, h, way: k, drag }))])),
  // THE BEAT THAT DOES NOT COME: full, and nothing; the colour goes; and the air goes out of it, a step and a stop, a step and a stop
  dies: [{ s: 1.3, c: 0, h: 0.3 }, { s: 1.3, c: 0, h: 0.12 }, { s: 1.25, c: 0, h: 0.05, grey: 0.2 }, { s: 1.15, c: 0, h: 0, grey: 0.4 }, ...[[0.1, 0.55], [0.2, 0.62], [0.24, 0.66], [0.36, 0.74], [0.46, 0.8], [0.5, 0.84], [0.63, 0.9], [0.74, 0.95], [0.78, 1], [0.9, 1], [1, 1], [0.97, 1]].map(([wilt, grey]) => ({ s: mix(1, 0.4, wilt), c: 0, h: 0, grey, wilt }))],
};
