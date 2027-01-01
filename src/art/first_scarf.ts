// HIS SCARF'S TWO ENDS, as long as he is tall (art/warrior_first.ts). Not in his pictures: the game hangs them from the knot behind his neck and moves them
// itself (godot/scripts/first_scarf.gd, line for line this file), so that they follow everything he does, from one move into the next. Here for the stills.
// A chain of points in the ROOM (his lengths; x, y the floor, z up): the air drags at it (his own wind as he runs, a breeze when he stands), a little weight,
// a wave that runs down it, quicker the harder it is blown. Painted as a band of two halves folded along its middle, each piece one tone by how it faces.
import { add, cross, dot, len, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export interface EndOf { long: number; n: number; /** how broad at its root, at its broadest, at its foot */ w: readonly [number, number, number]; beat: number; seed: number; /** how much its weight counts */ heavy: number; tear: readonly number[]; /** how far aside of the wind it lies: away from the eye, or (less than 0) toward it, so that the two ends always lie apart on the picture */ aside: number }
export const ENDS: readonly EndOf[] = [
  { long: 74, n: 14, w: [4.4, 7.4, 7.0], beat: 1.45, seed: 0.0, heavy: 0.8, tear: [5.5, 1.5, 1, 3.5], aside: 0.16 },
  { long: 60, n: 12, w: [4.0, 6.6, 6.0], beat: 1.8, seed: 2.4, heavy: 1.15, tear: [2, 1, 4.5], aside: -0.22 },
];
export const AIR = { drag: 5.2, weight: 165, wave: 0.72, stiff: 0.93, /** how much of the air that goes up or down the picture counts */ deep: 0.55 } as const;

/** THE AIR ROUND HIM, in his own room, by the side he is seen from (`right`, `eye`: the picture's right and the way to the eye, first_paint.ts camera). It comes from before him, but never straight
 *  up or down the picture: there a scarf stands on his head like a feather, so then it blows to the side its knot lies on, his left. `pace`: how fast he goes, in his lengths a second. */
export function airOf(right: V3, eye: V3, pace = 0): V3 {
  const tow = norm([eye[0], eye[1], 0]), s = Math.abs(right[0]) > 0.3 ? -Math.sign(right[0]) : Math.sign(right[1]) || 1, down = Math.max(-88, Math.min(88, -tow[0] * 124)), nearer = Math.max(0, tow[0]);
  // (running up or down the picture it is blown further aside; running, it is lifted off the sword, but not where it flies up the picture anyhow)
  return add(add(mul(right, s * (72 + 0.4 * pace * Math.abs(tow[0]))), mul(tow, down)), [-pace, 0, 34 + 0.15 * pace * (1 - nearer * nearer)]);
}

type P3 = [number, number, number];
export class End {
  readonly p: P3[] = [];
  private readonly q: P3[] = [];
  private t = 0;
  constructor(readonly of: EndOf, root: V3, back: V3) {
    const seg = of.long / (of.n - 1);
    for (let i = 0; i < of.n; i++) { const p = add(root, add(mul(back, seg * i * 0.9), [0, 0, -seg * i * 0.4])); this.p.push([...p] as P3); this.q.push([...p] as P3); }
  }
  /** `wind`: what the air does in the room (lengths a second); `trunk`: what it may not go through (a rod from hips to neck); `eye`: the way to the eye, so that it flies across the picture rather than up it; `head`: it lies off his head and never before his face. */
  step(root: V3, wind: V3, trunk: { a: V3; b: V3; r: number } | null, dt: number, eye: V3 | null = null, head: { c: V3; r: number } | null = null): void {
    const { n, long, beat, seed, heavy, aside } = this.of, seg = long / (n - 1), p = this.p, q = this.q, tow: V3 | null = eye && norm([eye[0], eye[1], 0]);
    this.t += dt;
    for (let i = 1; i < n; i++) {
      const a = p[i], b = q[i], k = i / (n - 1), v: V3 = [(a[0] - b[0]) / dt, (a[1] - b[1]) / dt, (a[2] - b[2]) / dt], rel1 = sub(wind, v), rel0 = tow ? sub(rel1, mul(tow, (1 - AIR.deep) * dot(rel1, tow))) : rel1, hard = len(rel0);
      // (the wave: across the wind and up and down in turn, running from the root to the foot)
      const way = norm(rel0, [1, 0, 0]), side = norm(cross([0, 0, 1], way), [0, 1, 0]), rel = add(rel0, mul(side, aside * hard * (tow && dot(side, tow) > 0 ? -1 : 1))), ph = this.t * (beat + hard * 0.011) * 6.283 - k * 9.2 + seed;
      const amp = AIR.wave * (hard + 26) * AIR.drag * (0.25 + 0.75 * k), up = Math.sin(ph) * amp * 0.8, ac = Math.sin(ph * 0.73 + 1.3 + seed) * amp * 0.7;
      const f = add(mul(rel, AIR.drag * (0.75 + 0.35 * Math.sin(this.t * 1.7 + seed))), add(mul(side, ac), [0, 0, up - AIR.weight * heavy]));
      b[0] = a[0]; b[1] = a[1]; b[2] = a[2];
      a[0] += v[0] * dt * 0.998 + f[0] * dt * dt; a[1] += v[1] * dt * 0.998 + f[1] * dt * dt; a[2] += v[2] * dt * 0.998 + f[2] * dt * dt;
    }
    q[0] = [...p[0]] as P3; p[0] = [...root] as P3;
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 1; i < n; i++) {
        const A = p[i - 1], C = p[i], d: V3 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], l = len(d) || 1e-4, e = (l - seg) / l, ha = i === 1 ? 0 : 0.5, hb = i === 1 ? 1 : 0.5;
        A[0] += d[0] * e * ha; A[1] += d[1] * e * ha; A[2] += d[2] * e * ha; C[0] -= d[0] * e * hb; C[1] -= d[1] * e * hb; C[2] -= d[2] * e * hb;
      }
      // (cloth, no rope: over two of its pieces it never folds sharper than so)
      for (let i = 2; i < n; i++) {
        const A = p[i - 2], C = p[i], d: V3 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], l = len(d) || 1e-4, e = AIR.stiff * 2 * seg - l;
        if (e > 0) { const m = (e / l) * (i === 2 ? 1 : 0.5); C[0] += d[0] * m; C[1] += d[1] * m; C[2] += d[2] * m; if (i > 2) { A[0] -= d[0] * m; A[1] -= d[1] * m; A[2] -= d[2] * m; } }
      }
      for (let i = 2; i < n; i++) {
        const a = p[i];
        if (trunk) {
          const ab = sub(trunk.b, trunk.a), t = Math.max(0, Math.min(1, dot(sub(a, trunk.a), ab) / (dot(ab, ab) || 1))), c = add(trunk.a, mul(ab, t)), o = sub(a, c), l = len(o);
          if (l < trunk.r && l > 1e-3) { const m = trunk.r / l; a[0] = c[0] + o[0] * m; a[1] = c[1] + o[1] * m; a[2] = c[2] + o[2] * m; }
        }
        if (head) { const o = sub(a, head.c), l = len(o); if (l < head.r && l > 1e-3) { const m = head.r / l; a[0] = head.c[0] + o[0] * m; a[1] = head.c[1] + o[1] * m; a[2] = head.c[2] + o[2] * m; } }
        if (a[2] < 1.2) a[2] = 1.2;
      }
    }
  }
  /** Its pieces now: each four corners, and which half of the band it is of (0 the upper, 1 the under). `eye`: the way to the eye, for how the band lies. */
  pieces(eye: V3): { q: readonly [V3, V3, V3, V3]; half: number; k: number }[] {
    const { n, w, beat, seed, tear } = this.of, out: { q: readonly [V3, V3, V3, V3]; half: number; k: number }[] = [], M = (n - 1) * 2, at: V3[] = [], P = (i: number): V3 => this.p[Math.max(0, Math.min(n - 1, i))];
    // (a round line through its points)
    for (let m = 0; m <= M; m++) {
      const i = Math.floor(m / 2), u = (m % 2) / 2, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      at.push([0, 1, 2].map((x) => u ? (-a[x] + 9 * b[x] + 9 * c[x] - d[x]) / 16 : b[x]) as unknown as V3);
    }
    let across: V3 | null = null;
    const L: V3[] = [], C: V3[] = [], R: V3[] = [];
    for (let m = 0; m <= M; m++) {
      const k = m / M, t = norm(sub(at[Math.min(M, m + 1)], at[Math.max(0, m - 1)]), [1, 0, 0]);
      // (broadside to the eye as cloth in the wind lies, turned by the wave that runs down it)
      let a = norm(cross(t, eye), [0, 0, 1]);
      if (a[2] < 0) a = mul(a, -1);
      if (across && dot(a, across) < 0) a = mul(a, -1);
      across = a;
      const b = cross(a, t), turn = 0.95 * Math.sin(this.t * beat * 4.4 - k * 6.2 + seed) * (0.35 + 0.65 * k) + 0.3;
      const wd = add(mul(a, Math.cos(turn)), mul(b, Math.sin(turn))), nm = cross(t, wd), wide = (k < 0.55 ? w[0] + (w[1] - w[0]) * (k / 0.55) : w[1] + (w[2] - w[1]) * ((k - 0.55) / 0.45)) / 2, fold = 0.34 * wide * Math.sin(this.t * beat * 3.1 - k * 9 + seed * 2);
      L.push(add(at[m], mul(wd, wide))); C.push(add(at[m], mul(nm, fold))); R.push(add(at[m], mul(wd, -wide)));
    }
    for (let m = 0; m < M; m++) { const k = m / M; out.push({ q: [L[m], L[m + 1], C[m + 1], C[m]], half: 0, k }, { q: [C[m], C[m + 1], R[m + 1], R[m]], half: 1, k }); }
    // (its foot, torn into points)
    const T = norm(sub(at[M], at[M - 1])), N = tear.length, E = (i: number): V3 => { const u = i / N; return u <= 0.5 ? add(L[M], mul(sub(C[M], L[M]), u * 2)) : add(C[M], mul(sub(R[M], C[M]), u * 2 - 1)); };
    for (let i = 0; i < N; i++) { const a = E(i), b = E(i + 1), tip = add(add(a, mul(sub(b, a), i % 2 ? 0.7 : 0.3)), mul(T, tear[i])); out.push({ q: [a, tip, tip, b], half: i < N / 2 ? 0 : 1, k: 1 }); }
    return out;
  }
}
