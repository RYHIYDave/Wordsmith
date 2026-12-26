// THE NEW NECROMANCER'S CLOAK IN MOTION (art/necro_new_b.ts wears it, art/necro_new_moves.ts moves her). The cloak as she stands is a drawing: four great folds, a train, a turned edge, the
// dragon's backbone sewn down its middle. In motion it is THAT SAME DRAWING laid on a net of a few points which hang from her shoulders, swing, drag, fly and come to rest again: so its folds
// stay few and large whatever she does, and when the net is at rest the cloak is the picture the net was made from, to the dot.
// The net is a cloth of `ROWS` by `COLS` points: each keeps its distance to its neighbours, goes round her body and her legs, lies on the floor, is dragged by the air and is drawn home to its
// place in the drawing, weakly at the hem, strongly at the shoulder.
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { clamp } from './necro_new_kit';

/** Where the net's rows lie down the cloak (0 the shoulders, 1 the hem) and its columns round it (0 its right edge, 1 its left). The fifth column is the backbone. */
export const ROWS = [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.7, 0.8, 0.9, 1] as const;
export const COLS = [0, 0.13, 0.25, 0.36, 0.473, 0.59, 0.7, 0.82, 1] as const;
export const NR = ROWS.length, NC = COLS.length, MID = 4;

/** A place of the drawing as the net has it at rest: how far down, how far round. */
export type RestAt = (t: number, u: number) => V3;
/** The body the cloak hangs on, in one picture. */
export interface Hanger {
  /** The net's place in the drawing with the body as it is now (what each point is drawn home to). */
  rest: RestAt;
  /** What it cannot go through: lines with a thickness. */
  round: readonly (readonly [V3, V3, number])[];
  /** The air's way past her (dots a second): in a run it comes from before her. */
  wind?: V3;
  /** Something more that pulls at a point (dots a second, a second): a lash of the backbone, a throw of the whole cloak. */
  pull?: (r: number, c: number, p: V3, v: V3) => V3;
  /** How hard it is drawn home (1 as ever; 0 not at all), and how heavy it is (1). */
  home?: number;
  heavy?: number;
  /** The floor under it (0), or none. */
  floor?: number | null;
}
export interface Net { p: V3[][]; v: V3[][] }

export function netAt(rest: RestAt): Net { return { p: ROWS.map((t) => COLS.map((u) => rest(t, u))), v: ROWS.map(() => COLS.map(() => [0, 0, 0] as V3)) }; }

/** The net's own lengths, from the drawing at rest. */
export interface Lengths { down: number[][]; round: number[][] }
export function lengthsOf(rest: RestAt): Lengths {
  const P = netAt(rest).p;
  return { down: P.slice(1).map((r, i) => r.map((p, c) => len(sub(p, P[i][c])))), round: P.map((r) => r.slice(1).map((p, c) => len(sub(p, r[c])))) };
}

const SUB = 12, G = 900;
/** One picture on (1/30 s): from the body as it was (`a`) to the body as it is (`b`). EACH POINT HANGS FROM THE ONE ABOVE IT, as the drawing has them hang, and is drawn home a little besides: so a
 * pull at the shoulder runs down the cloak joint after joint. Round her each keeps its place between its neighbours: the bell stays open, it never folds up into one slab. */
export function swing(n: Net, L: Lengths, a: Hanger, b: Hanger, dt = 1 / 30): Net {
  let P = n.p.map((r) => r.slice()), V = n.v.map((r) => r.slice());
  const h = dt / SUB, Ra = netAt(a.rest).p, Rb = netAt(b.rest).p;
  for (let s = 1; s <= SUB; s++) {
    const k = s / SUB, was = P.map((r) => r.slice()), wind = lerp3(a.wind ?? [0, 0, 0], b.wind ?? [0, 0, 0], k), home = (a.home ?? 1) + ((b.home ?? 1) - (a.home ?? 1)) * k, heavy = (a.heavy ?? 1) + ((b.heavy ?? 1) - (a.heavy ?? 1)) * k;
    const T = Ra.map((row, r) => row.map((p, c) => lerp3(p, Rb[r][c], k)));
    P = P.map((row, r) => row.map((p, c) => {
      if (r < 2) return T[r][c];
      const t = ROWS[r], v = V[r][c], hang = add(was[r - 1][c], sub(T[r][c], T[r - 1][c])), to = lerp3(hang, T[r][c], r === 2 ? 0.6 : 0.3), w = (13 + 22 * (1 - t) ** 1.3) * home, over = clamp((p[2] - T[r][c][2]) / 14, 0, 1);
      let f = add(mul(sub(to, p), w * w), [0, 0, -G * heavy * over]);
      // (the air holds back what moves through it and takes along what is light; the floor holds the train)
      const rub = p[2] < 1.2 ? 3 : 0;
      f = add(f, mul(sub(wind, v), 0.86 * w));
      f = add(f, mul([v[0], v[1], 0], -rub));
      if (b.pull) f = add(f, b.pull(r, c, p, v));
      const v2 = add(v, mul(f, h)), sp = len(v2);
      return add(p, mul(sp > 1500 ? mul(v2, 1500 / sp) : v2, h));
    }));
    // (round her: each between its neighbours, as the drawing has them)
    const near = 1 - Math.exp(-16 * h), Q = P.map((r) => r.slice());
    for (let r = 2; r < NR; r++) for (let c = 0; c < NC; c++) {
      let q: V3 = [0, 0, 0], m = 0;
      for (const d of [c - 1, c + 1]) if (d >= 0 && d < NC) { q = add(q, add(Q[r][d], sub(T[r][c], T[r][d]))); m++; }
      P[r][c] = lerp3(P[r][c], mul(q, 1 / m), near);
    }
    // (it keeps its lengths: down it hardly gives, round it opens its folds up to a half more)
    for (let it = 0; it < 4; it++) {
      for (let r = 2; r < NR; r++) for (let c = 0; c < NC; c++) {
        const d = sub(P[r][c], P[r - 1][c]), l = len(d) || 1, L0 = L.down[r - 1][c], to = Math.max(L0 * 0.9, Math.min(L0 * 1.06, l)), e = (l - to) / l;
        if (Math.abs(e) < 1e-6) continue;
        if (r === 2) P[r][c] = sub(P[r][c], mul(d, e)); else { P[r][c] = sub(P[r][c], mul(d, e * 0.7)); P[r - 1][c] = add(P[r - 1][c], mul(d, e * 0.3)); }
      }
      for (let r = 2; r < NR; r++) for (let c = 1; c < NC; c++) {
        const d = sub(P[r][c], P[r][c - 1]), l = len(d) || 1, L0 = L.round[r][c - 1], to = Math.max(L0 * 0.5, Math.min(L0 * 1.5, l)), e = ((l - to) / l) * 0.5;
        if (Math.abs(e) < 1e-6) continue;
        P[r][c] = sub(P[r][c], mul(d, e)); P[r][c - 1] = add(P[r][c - 1], mul(d, e));
      }
      for (let r = 2; r < NR; r++) for (let c = 0; c < NC; c++) {
        let p = P[r][c];
        for (const [q0, q1, rad] of b.round) {
          const ax = sub(q1, q0), u = clamp(dot(sub(p, q0), ax) / (dot(ax, ax) || 1)), m = lerp3(q0, q1, u), o = sub(p, m), l = len(o);
          if (l < rad) p = add(m, mul(norm(o, [-1, 0, 0]), rad));
        }
        const fl = b.floor === undefined ? 0 : b.floor;
        if (fl !== null && p[2] < fl + 0.4) p = [p[0], p[1], fl + 0.4];
        P[r][c] = p;
      }
    }
    V = P.map((row, r) => row.map((p, c) => mul(sub(p, was[r][c]), 1 / h)));
  }
  return { p: P, v: V };
}

// --- THE DRAWING LAID ON THE NET ---
const cr = (a: V3, b: V3, c: V3, d: V3, k: number): V3 => {
  const f = (i: 0 | 1 | 2): number => 0.5 * (2 * b[i] + (c[i] - a[i]) * k + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * k * k + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * k ** 3);
  return [f(0), f(1), f(2)];
};
const find = (xs: readonly number[], x: number): [number, number] => { let i = 0; while (i < xs.length - 2 && xs[i + 1] <= x) i++; return [i, (x - xs[i]) / (xs[i + 1] - xs[i])]; };
/** The net's own surface at a place. */
export function onNet(P: readonly (readonly V3[])[], t: number, u: number): V3 {
  const [i, a] = find(ROWS, clamp(t)), [j, b] = find(COLS, u), g = (r: number, c: number): V3 => { const R = P[Math.max(0, Math.min(NR - 1, r))]; return c < 0 ? sub(mul(R[0], 2), R[1]) : c >= NC ? sub(mul(R[NC - 1], 2), R[NC - 2]) : R[c]; };
  const row = (r: number): V3 => (b < 0 || b > 1 ? lerp3(g(r, j), g(r, j + 1), b) : cr(g(r, j - 1), g(r, j), g(r, j + 1), g(r, j + 2), b));
  return cr(row(i - 1), row(i), row(i + 1), row(i + 2), a);
}
/** The three ways of the surface at a place: down it, round it, out of it. */
export function waysOn(P: readonly (readonly V3[])[], t: number, u: number): [V3, V3, V3] {
  const e = 0.03, t0 = Math.max(0, t - e), t1 = Math.min(1, t + e), u0 = u - e, u1 = u + e, dn = norm(sub(onNet(P, t1, u), onNet(P, t0, u)), [0, 0, -1]), rd0 = sub(onNet(P, t, u1), onNet(P, t, u0)), rd = norm(sub(rd0, mul(dn, dot(rd0, dn))), [0, 1, 0]);
  return [dn, rd, cross(dn, rd)];
}
/** Where a point of the drawing (`q`, at `t`, `u` of the cloak at rest `R`) is when the net is as `P` has it. */
export function laid(q: V3, t: number, u: number, R: readonly (readonly V3[])[], P: readonly (readonly V3[])[]): V3 {
  const a = waysOn(R, t, u), b = waysOn(P, t, u), o = sub(q, onNet(R, t, u));
  return add(onNet(P, t, u), add(mul(b[0], dot(o, a[0])), add(mul(b[1], dot(o, a[1])), mul(b[2], dot(o, a[2])))));
}
