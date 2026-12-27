// THE TINKERER'S MANE: a dozen thick locks, each a short chain that wants to stand as it grew (wild, up and back off the band of her goggles), is held
// back by its own weight and the air, and follows her head late: it streams when she runs, whips round after a blow, settles. Step it along with a move:
//   const m = new Mane(s0); for each step: m.step(s, dt, wind); paintTinkerer(s, side, { mane: m.locks() })
import { add, at3, dot, len, mul, norm, sub } from './tinkerer_paint';
import type { V3 } from './tinkerer_paint';
import type { Skeleton } from '../skeleton';

/** One lock as the painter wants it: its points, how thick at each, the way its broad side looks, its sheaf (one part each) and shift of tone. */
export interface Lock { p: V3[]; w: number[]; out: V3; sheaf: number; dk: number }
/** Where it grows on her head (forward, left, up from its middle), the way it stands there, the way it wants to go at its end, how long, how thick. */
interface Grown { at: V3; d0: V3; d1: V3; long: number; w: number; sheaf: number; dk: number }
const G = (at: V3, d0: V3, d1: V3, long: number, w: number, sheaf: number, dk = 0): Grown => ({ at, d0: norm(d0), d1: norm(d1), long, w, sheaf, dk });
const LOCKS: readonly Grown[] = [
  // the crest: up and back
  G([-0.6, 0.4, 5.2], [-0.5, 0.1, 1], [-1, 0.1, 0.35], 22, 3.6, 0, 0.2),
  G([-1.4, 2.6, 4.6], [-0.6, 0.6, 0.8], [-1, 0.45, 0.1], 19, 3.4, 1, 0.1),
  G([-1.4, -2.4, 4.6], [-0.6, -0.6, 0.8], [-1, -0.35, 0.15], 20, 3.4, 2, 0),
  // the middle: the body of it
  G([-4, 1.2, 3], [-1, 0.2, 0.4], [-1, 0.15, -0.25], 25, 4.2, 3, 0),
  G([-3.6, 3.6, 1.4], [-0.9, 0.7, 0.2], [-0.9, 0.3, -0.45], 21, 3.7, 1, -0.2),
  G([-3.6, -3.4, 1.4], [-0.9, -0.7, 0.2], [-0.95, -0.3, -0.35], 22, 3.7, 2, -0.2),
  // the nape: down over the collar and out
  G([-4.4, 2.2, -1.4], [-0.9, 0.4, -0.4], [-0.8, 0.35, -0.6], 16, 3.2, 4, -0.5),
  G([-4.4, -2.2, -1.4], [-0.9, -0.4, -0.4], [-0.8, -0.35, -0.6], 16, 3.2, 4, -0.5),
];
const N = 7;
const THICK = [0.8, 1.05, 1.1, 0.98, 0.76, 0.46, 0.06];

export class Mane {
  private p: V3[][];
  private v: V3[][];
  private s: Skeleton;
  constructor(s: Skeleton) { this.s = s; this.p = LOCKS.map((g) => Mane.rest(g, s)); this.v = this.p.map((l) => l.map(() => [0, 0, 0] as V3)); }
  /** Where a lock would stand with no weight, no wind. */
  static rest(g: Grown, s: Skeleton): V3[] {
    const [ff, fl, fu] = s.face, w = (v: V3): V3 => at3([0, 0, 0], ff, v[0], fl, v[1], fu, v[2]);
    let q = add(s.head, w(g.at));
    const out = [q];
    for (let i = 1; i < N; i++) { const k = Math.min(1, (i - 0.5) / (N - 2)), d = norm(at3(mul(w(g.d0), 1 - k), w(g.d1), k)); q = at3(q, d, g.long / (N - 1)); out.push(q); }
    return out;
  }
  /** `dt` on: her head where it now is, the air going by (lengths a second). */
  step(s: Skeleton, dt: number, wind: V3 = [0, 0, 0]): void {
    this.s = s;
    LOCKS.forEach((g, l) => {
      const want = Mane.rest(g, s), p = this.p[l], v = this.v[l], seg = g.long / (N - 1);
      p[0] = want[0];
      for (let i = 1; i < N; i++) {
        const soft = i / (N - 1), pull = 520 - 400 * soft, drag = 9 + 4 * soft;
        // (it wants to lie off the one before it as it grew, and a little to where it grew at all)
        const to = add(p[i - 1], sub(want[i], want[i - 1])), f = at3(at3(mul(sub(to, p[i]), pull), [0, 0, -1], 42 * soft), sub(want[i], p[i]), 26);
        const acc = add(f, mul(sub(wind, v[i]), drag));
        const nv = add(v[i], mul(acc, dt));
        let q = add(p[i], mul(nv, dt));
        const d = sub(q, p[i - 1]);
        q = add(p[i - 1], mul(d, seg / (len(d) || 1)));
        v[i] = mul(sub(q, p[i]), 1 / dt);
        p[i] = q;
      }
    });
  }
  locks(): Lock[] {
    const s = this.s;
    return LOCKS.map((g, l) => { const p = this.p[l]; return { p: p.map((q) => q), w: THICK.map((k) => k * g.w), out: norm(sub(p[2], add(s.head, mul(s.face[2], -3)))), sheaf: g.sheaf, dk: g.dk }; });
  }
  /** Her hair come to rest at a pose, a light wind in it. */
  static still(s: Skeleton, secs = 1.2, wind: V3 = [-18, 0, 4]): Lock[] { const m = new Mane(s); for (let i = 0; i < secs * 240; i++) m.step(s, 1 / 240, wind); return m.locks(); }
}
void dot;
