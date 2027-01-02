// THE TINKERER'S HAIR: pulled back under the band of her goggles, a calm crown, tied high at the back of her head into ONE THICK HEAVY TAIL that falls between her
// shoulder blades, wild at its end. The tail is a chain with weight: it hangs over the engine on her back, streams when she runs, whips against every step, comes round
// late after a blow and settles. Beside it only a loose strand or two at each temple, and two stubborn tufts on the crown. Step it along with a move:
//   const m = new Mane(s0); for each step: m.step(s, dt, wind); paintTinkerer(s, side, { mane: m.locks() })
import { add, at3, cross, dot, len, lerp3, mul, norm, sq, sub } from './tinkerer_paint';
import type { V3 } from './tinkerer_paint';
import { TF_PACK, onPack } from './tinkerer_bones';
import type { Skeleton } from '../skeleton';

/** One lock as the painter wants it: its points, how thick at each, the way its broad side looks, its sheaf (one part each) and shift of tone. */
export interface Lock { p: V3[]; w: number[]; out: V3; sheaf: number; dk: number }

// --- THE SMALL ONES: each a short springy chain that wants to stand as it grew
/** Where it grows on her head (forward, left, up from its middle), the way it stands there, the way it goes at its end, how long, how thick. */
interface Grown { at: V3; d0: V3; d1: V3; long: number; w: number; sheaf: number; dk: number }
const G = (at: V3, d0: V3, d1: V3, long: number, w: number, sheaf: number, dk = 0): Grown => ({ at, d0: norm(d0), d1: norm(d1), long, w, sheaf, dk });
const SMALL: readonly Grown[] = [
  // two stubborn tufts on the crown
  G([-0.6, 1, 7], [-0.1, 0.1, 1], [-1, 0.35, 0.5], 7.5, 1.7, 0, 0.3),
  G([-2.4, -0.9, 7], [-0.4, -0.2, 1], [-1, -0.4, 0.25], 6, 1.5, 0, 0.1),
  // loose at her temples: two on her left, one on her right
  G([2.6, 4.5, 2.6], [0.4, 0.3, -0.8], [0.25, -0.05, -1], 9.5, 1.25, 1, 0.1),
  G([1, 5, 1.6], [-0.1, 0.3, -0.9], [-0.35, 0, -1], 7.5, 1.05, 1, -0.2),
  G([2.5, -4.5, 2.6], [0.35, -0.3, -0.8], [0.2, 0.05, -1], 9, 1.2, 2, 0.1),
];
const N = 6, THICK = [0.8, 1.1, 1.08, 0.86, 0.5, 0.06];

// --- THE TAIL
/** Where it is tied (forward, left, up from the middle of her head), the way it leaves there, its length, its joints. */
export const TIE = { at: [-5.7, 0, 6.3] as V3, way: [-0.75, 0.24, 0.62] as V3, long: 37, n: 11 } as const;
/** Its strands: how far out from its middle and to which side each lies (0 out from her back, 90 to her left), how far down it reaches (1: the whole tail), how thick, how it breaks away at its end. */
const STRANDS: readonly { a: number; r: number; to: number; w: number; off: number; dk: number }[] = [
  { a: 0, r: 1, to: 0.94, w: 3.1, off: 1.2, dk: 0.2 },
  { a: 72, r: 1.9, to: 0.8, w: 2.8, off: 3.6, dk: 0.1 },
  { a: -66, r: 1.9, to: 0.88, w: 2.8, off: 3, dk: 0 },
  { a: 160, r: 1.5, to: 0.72, w: 2.6, off: 2.6, dk: -0.4 },
  { a: -150, r: 1.5, to: 1, w: 2.5, off: 2, dk: -0.4 },
  { a: 38, r: 1.8, to: 0.58, w: 2, off: 5.4, dk: 0.3 },
  { a: -30, r: 1.9, to: 0.68, w: 1.9, off: 5, dk: 0.2 },
  { a: 100, r: 1.6, to: 1.02, w: 1.9, off: 3.4, dk: -0.1 },
];

/** HOW THE TAIL FLIES: `gust`, its own air, where that is not the air of her short locks; `low`, how far it bows down as it leaves the knot (0: it springs up out of it; 0.6: straight back); `bow`, how much it is
 * borne up near the knot and drawn down at its end; `long`, so many times its length at rest (it streams out when she runs); `wave`, a wave that runs through it to its end: which way and how hard, how many at once, where in its beat. */
export interface Flight { gust?: V3; low?: number; bow?: number; long?: number; /** it never stands up over her head: from the knot its ceiling comes down to her shoulders within four joints (so many dots under the knot) */ under?: number; wave?: { by: V3; many: number; at: number } }

export class Mane {
  private p: V3[][];
  private v: V3[][];
  private t: V3[];
  private tv: V3[];
  private s: Skeleton;
  constructor(s: Skeleton) {
    this.s = s;
    this.p = SMALL.map((g) => Mane.rest(g, s)); this.v = this.p.map((l) => l.map(() => [0, 0, 0] as V3));
    // (it begins hanging, out over the engine, and finds its own way down)
    const { p, d } = Mane.tie(s), seg = TIE.long / (TIE.n - 1), back = mul(s.upper[0], -1);
    this.t = [p]; for (let i = 1; i < TIE.n; i++) this.t.push(at3(this.t[i - 1], i < 3 ? d : norm(at3(back, [0, 0, -1], i * 0.5)), seg));
    this.tv = this.t.map(() => [0, 0, 0] as V3);
  }
  static tie(s: Skeleton): { p: V3; d: V3 } { const [ff, fl, fu] = s.face; return { p: at3(s.head, ff, TIE.at[0], fl, TIE.at[1], fu, TIE.at[2]), d: norm(at3([0, 0, 0], ff, TIE.way[0], fl, TIE.way[1], fu, TIE.way[2])) }; }
  /** Where a small lock would stand with no weight, no wind. */
  static rest(g: Grown, s: Skeleton): V3[] {
    const [ff, fl, fu] = s.face, w = (v: V3): V3 => at3([0, 0, 0], ff, v[0], fl, v[1], fu, v[2]);
    let q = add(s.head, w(g.at));
    const out = [q];
    for (let i = 1; i < N; i++) { const k = Math.min(1, (i - 0.5) / (N - 2)), d = norm(at3(mul(w(g.d0), 1 - k), w(g.d1), k)); q = at3(q, d, g.long / (N - 1)); out.push(q); }
    return out;
  }
  /** `dt` on: her head where it now is, the air going by (lengths a second); `fly`: how the tail flies in it, where it is not left to the wind alone. */
  step(s: Skeleton, dt: number, wind: V3 = [0, 0, 0], fly: Flight = {}): void {
    const { gust = wind, low = 0, bow = 0, long = 1, wave, under } = fly;
    this.s = s;
    SMALL.forEach((g, l) => {
      const want = Mane.rest(g, s), p = this.p[l], v = this.v[l], seg = g.long / (N - 1);
      v[0] = mul(sub(want[0], p[0]), 1 / dt);
      p[0] = want[0];
      for (let i = 1; i < N; i++) {
        const soft = i / (N - 1), pull = 900 - 560 * soft, drag = 4 + 5 * soft;
        const to = add(p[i - 1], sub(want[i], want[i - 1])), f = at3(at3(mul(sub(to, p[i]), pull), [0, 0, -1], 42 * soft), sub(want[i], p[i]), 26);
        const acc = at3(add(f, mul(sub(wind, v[i]), drag)), sub(v[i - 1], v[i]), 26), nv = add(v[i], mul(acc, dt)), q0 = add(p[i], mul(nv, dt));
        // (however fast she whips round, it bends only so far from the way it grew)
        let d = norm(sub(q0, p[i - 1]));
        const grew = norm(sub(want[i], want[i - 1])), c = Math.max(-1, Math.min(1, dot(d, grew))), most = ((14 + 10 * i) * Math.PI) / 180;
        if (Math.acos(c) > most) { const side = norm(at3(d, grew, -c), [0, 0, 1]); d = at3(mul(grew, Math.cos(most)), side, Math.sin(most)); }
        const q = add(p[i - 1], mul(d, seg));
        v[i] = mul(sub(q, p[i]), 1 / dt);
        p[i] = q;
      }
    });
    // --- the tail: weight, air, what rubs within it; then drawn back, all of it at once and a few times over, to what a tail of hair can be: its joints as far apart as they
    // are, never bent sharper than thick hair bends, standing out from the knot before it falls, off her head and off the engine
    const { p: root, d: way } = Mane.tie(s), v = this.tv, n = TIE.n, seg = (TIE.long * long) / (n - 1), [u0, u1, u2] = s.upper, bc = onPack(s, TF_PACK.c), h: V3 = [TF_PACK.h[0] + 3.6, TF_PACK.h[1] + 3, TF_PACK.h[2] + 3.4], was = this.t;
    const q = was.map((p, i) => {
      if (!i) return root;
      const k = i / (n - 1), near = i < n - 1 ? lerp3(v[i - 1], v[i + 1], 0.5) : v[i - 1];
      const w = wave ? Math.sin(Math.PI * 2 * (wave.at - wave.many * k)) * k : 0, air: V3 = wave ? at3(gust, wave.by, w) : gust;
      return add(p, mul(add(v[i], mul(at3(at3([0, 0, -300 + bow * (1 - 2 * k)], sub(air, v[i]), 2.3 + 1.7 * k), sub(near, v[i]), 9), dt)), dt));
    });
    const out = at3(root, norm(at3(way, s.face[2], -low)), seg * 1.02), least = 2 * seg * Math.cos((19 * Math.PI) / 180);
    for (let pass = 0; pass < 12; pass++) {
      q[0] = root;
      q[1] = lerp3(q[1], out, 0.5);
      for (let i = 0; i < n - 1; i++) { const d = sub(q[i + 1], q[i]), l = len(d) || 1e-3, off = mul(d, (l - seg) / l); if (i) { q[i] = at3(q[i], off, 0.5); q[i + 1] = at3(q[i + 1], off, -0.5); } else q[1] = at3(q[1], off, -1); }
      for (let i = 0; i < n - 2; i++) { const d = sub(q[i + 2], q[i]), l = len(d) || 1e-3; if (l >= least) continue; const off = mul(d, (l - least) / l); if (i) { q[i] = at3(q[i], off, 0.35); q[i + 2] = at3(q[i + 2], off, -0.65); } else q[2] = at3(q[2], off, -1); }
      for (let i = 2; i < n; i++) {
        const o = sub(q[i], s.head), far = len(o);
        if (far < 8.6) q[i] = add(s.head, mul(o, 8.6 / (far || 1)));
        const b = sub(q[i], bc), x = dot(b, u0) / h[0], y = dot(b, u1) / h[1], z = dot(b, u2) / h[2], m = Math.pow(x ** 4 + y ** 4 + z ** 4, 0.25);
        // (out of the engine by the back or over its top, never forward through her)
        if (m < 1) { const e = Math.min(x, -0.05), g = Math.pow(e ** 4 + z ** 4, 0.25), f = Math.pow(Math.max(0, 1 - y ** 4), 0.25) / g; q[i] = at3(at3(at3(bc, u1, y * h[1]), u0, e * f * h[0]), u2, z * f * h[2]); }
        if (under !== undefined) { const top = root[2] + 2 - under * Math.min(1, (i - 1) / 3); if (q[i][2] > top) q[i] = [q[i][0], q[i][1], top]; }
        if (q[i][2] < 3) q[i] = [q[i][0], q[i][1], 3];
      }
    }
    this.tv = q.map((p, i) => { const w = mul(sub(p, was[i]), 1 / dt), fast = len(w); return i && fast > 700 ? mul(w, 700 / fast) : w; });
    this.t = q;
  }
  /** All of it taken along by so much: what of her going up and down the hair does not lag behind (a tail that stands up over her as she drops looks like a flame). */
  along(d: V3): void { this.t = this.t.map((p) => add(p, d)); this.p = this.p.map((l) => l.map((p) => add(p, d))); }
  /** The tail's middle line, from the tie to its end. */
  tail(): readonly V3[] { return this.t; }
  locks(): Lock[] {
    const s = this.s, out: Lock[] = SMALL.map((g, l) => ({ p: this.p[l].map((q) => q), w: THICK.map((k) => k * g.w), out: norm(sub(this.p[l][2], add(s.head, mul(s.face[2], -3)))), sheaf: g.sheaf, dk: g.dk }));
    // (each strand runs beside the tail's middle, gathered at the tie, swelling, breaking away at its end)
    const t = this.t, n = t.length, at = (k: number): V3 => { const x = Math.min(n - 1.001, Math.max(0, k * (n - 1))), i = Math.floor(x), a = t[Math.max(0, i - 1)], b = t[i], c = t[i + 1], d = t[Math.min(n - 1, i + 2)], u = x - i; return [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3)) as unknown as V3; };
    const M = 9, side = s.upper[1];
    STRANDS.forEach((g, i) => {
      const p: V3[] = [], w: number[] = [], a = (g.a * Math.PI) / 180; let o0: V3 = [0, 0, 1];
      for (let j = 0; j <= M; j++) {
        const k = (j / M) * g.to, q = at(k), ahead = norm(sub(at(Math.min(1, k + 0.04)), at(Math.max(0, k - 0.04))), [0, 0, -1]), y = sq(side, ahead, sq([0, 1, 0.1], ahead)), x = norm(cross(y, ahead));
        // (x: away from her back; a strand's own way out)
        const o = at3(mul(x, Math.cos(a)), y, Math.sin(a)), u = j / M, r = g.r * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.8)) + g.off * Math.max(0, u - 0.5) ** 1.4 * 2.7;
        p.push(at3(q, o, r)); if (j === 3) o0 = o;
        w.push(g.w * (u < 0.1 ? 0.6 : u < 0.45 ? 0.8 + 0.4 * Math.sin((Math.PI / 2) * ((u - 0.1) / 0.35)) : 1.2 * ((1 - u) / 0.55) ** 0.85 + 0.03));
      }
      out.push({ p, w, out: o0, sheaf: 3 + i, dk: g.dk });
    });
    return out;
  }
  /** Her hair come to rest at a pose, a light wind in it. */
  static still(s: Skeleton, secs = 1.6, wind: V3 = [-104, 62, 26], fly: Flight = {}): Lock[] { const m = new Mane(s); for (let i = 0; i < secs * 240; i++) m.step(s, 1 / 240, wind, fly); return m.locks(); }
}
