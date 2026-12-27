// THE TINKERER'S MANE: a dozen thick locks, each a short chain that wants to stand as it grew (wild, up and back off the band of her goggles), is held
// back by its own weight and the air, and follows her head late: it streams when she runs, whips round after a blow, settles. Step it along with a move:
//   const m = new Mane(s0); for each step: m.step(s, dt, wind); paintTinkerer(s, side, { mane: m.locks() })
import { add, at3, dot, len, mul, norm, sub } from './tinkerer_paint';
import type { V3 } from './tinkerer_paint';
import type { Skeleton } from '../skeleton';

/** One lock as the painter wants it: its points, how thick at each, the way its broad side looks, its sheaf (one part each) and shift of tone. */
export interface Lock { p: V3[]; w: number[]; out: V3; sheaf: number; dk: number }
/** Where it grows on her head (forward, left, up from its middle), the way it stands there, the way it wants to go at its end, how long, how thick. */
interface Grown { at: V3; d0: V3; d1: V3; long: number; w: number; sheaf: number; dk: number; /** its tip flicks up by so much */ up: number }
const G = (at: V3, d0: V3, d1: V3, long: number, w: number, sheaf: number, dk = 0, up = 0.5): Grown => ({ at, d0: norm(d0), d1: norm(d1), long, w, sheaf, dk, up });
/** A way back off her head: `az` to her left of straight behind her, `el` above level. */
const W = (az: number, el: number): V3 => { const a = ((180 - az) * Math.PI) / 180, e = (el * Math.PI) / 180; return [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]; };
const LOCKS: readonly Grown[] = [
  // the crest: off the band, up, over and back
  G([1.8, 0.4, 5.8], W(5, 86), W(-8, 38), 23, 3.1, 0, 0.3, 0.3),
  G([0.8, 3, 5.2], W(50, 66), W(40, 30), 18, 2.7, 1, 0.1, 0.4),
  G([0.8, -3, 5.2], W(-50, 66), W(-36, 34), 20, 2.7, 2, 0.1, 0.4),
  // over the back of her head: the longest
  G([-2.6, 1.8, 5], W(20, 62), W(24, 22), 26, 3.2, 3, 0.1, 0.4),
  G([-2.6, -1.6, 5], W(-14, 60), W(-10, 12), 27, 3.3, 4, 0, 0.5),
  // the sides: no two alike
  G([-2.2, 4.3, 3], W(62, 40), W(52, 24), 17, 2.4, 1, 0, 0.3),
  G([-3, 4.2, 0.8], W(58, 10), W(34, -6), 23, 2.9, 5, -0.1, 0.6),
  G([-2.2, -4.3, 3], W(-66, 34), W(-58, 14), 16, 2.4, 2, 0, 0.4),
  G([-3, -4.2, 0.6], W(-56, 4), W(-38, -22), 21, 2.9, 6, -0.1, 0.8),
  // the body of it, falling between her shoulders
  G([-4.4, 1, 2], W(8, 20), W(6, -30), 24, 3.4, 5, 0, 0.7),
  G([-4.4, -1.8, 1.6], W(-18, 16), W(-22, -38), 19, 3, 6, 0, 0.8),
  // the nape, short and thick
  G([-4, 3, -1], W(44, -10), W(40, -44), 14, 2.6, 5, -0.4, 0.8),
  G([-4, -3, -1], W(-44, -10), W(-50, -36), 13, 2.6, 6, -0.4, 0.8),
  // two thin ones that will not lie down
  G([-0.2, 1.8, 6.2], W(60, 70), W(50, 52), 12, 1.5, 7, 0.5, 0.2),
  G([-1.8, -1.8, 5.8], W(-30, 74), W(-26, 54), 16, 1.8, 7, 0.4, 0.3),
];
const N = 7;
const THICK = [0.85, 1.12, 1.14, 1, 0.74, 0.42, 0.05];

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
    for (let i = 1; i < N; i++) { const k = Math.min(1, (i - 0.5) / (N - 2)), d = norm(at3(at3(mul(w(g.d0), 1 - k), w(g.d1), k), fu, g.up * Math.max(0, k - 0.55) * 2.2)); q = at3(q, d, g.long / (N - 1)); out.push(q); }
    return out;
  }
  /** `dt` on: her head where it now is, the air going by (lengths a second). */
  step(s: Skeleton, dt: number, wind: V3 = [0, 0, 0]): void {
    this.s = s;
    LOCKS.forEach((g, l) => {
      const want = Mane.rest(g, s), p = this.p[l], v = this.v[l], seg = g.long / (N - 1);
      v[0] = mul(sub(want[0], p[0]), 1 / dt);
      p[0] = want[0];
      for (let i = 1; i < N; i++) {
        const soft = i / (N - 1), pull = 900 - 640 * soft, drag = 7 + 7 * soft;
        // (it wants to lie off the one before it as it grew, and a little to where it grew at all)
        const to = add(p[i - 1], sub(want[i], want[i - 1])), f = at3(at3(mul(sub(to, p[i]), pull), [0, 0, -1], 42 * soft), sub(want[i], p[i]), 26);
        // (hair rubs on hair: it is slowed against the lock it hangs on, so that it swings once and is still)
        const acc = at3(add(f, mul(sub(wind, v[i]), drag)), sub(v[i - 1], v[i]), 26);
        const nv = add(v[i], mul(acc, dt));
        let q = add(p[i], mul(nv, dt));
        // (however fast she whips round, a lock bends only so far from the way it grew, the tip farther than the root: a mane, never a cap or a ball)
        let d = norm(sub(q, p[i - 1]));
        const grew = norm(sub(want[i], want[i - 1])), c = Math.max(-1, Math.min(1, dot(d, grew))), most = (16 + 11 * i) * Math.PI / 180;
        if (Math.acos(c) > most) { const side = norm(at3(d, grew, -c), [0, 0, 1]); d = at3(mul(grew, Math.cos(most)), side, Math.sin(most)); }
        q = add(p[i - 1], mul(d, seg));
        // (nor does it lie in her head)
        const off = sub(q, s.head), far = len(off);
        if (far < 7.2) q = add(s.head, mul(off, 7.2 / (far || 1)));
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
