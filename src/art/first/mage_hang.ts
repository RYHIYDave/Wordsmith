// THE MAGE, FIRST AMONG ALL: WHAT HANGS LOOSE ON HER. Her hair, the split tails of her robe, the bent tip of her hat, the brim: chains of points
// that swing by themselves, 240 times a second, in every move and in her stand. Numbers only; art/first/mage.ts paints on them.
//   Her own room: x the way she faces, y to her left, z up, picture dots; (0, 0, 0) the floor under her.
//   A chain: `n` points, the first where it is fast on her. Each piece keeps its length. It weighs; the air holds it back; it springs from its root the
//   way it was sewn or grown (`rest`); it does not go through her (trunk, head, thighs, shins) nor through the floor.
//   THE AIR: `wind`: where it blows to (dots a second: 60 a breeze, 400 the blast of a cast in her face); `rise`: what goes up from the floor as her power gathers.
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from '../skeleton';
import type { Build, Skeleton, V3 } from '../skeleton';

export interface Chain {
  id: string;
  /** Points, the root among them; the whole length in dots. */
  n: number; long: number;
  root: (s: Skeleton, b: Build) => V3;
  /** The way it leaves its root when nothing moves (a unit way), and how strongly it wants to (0 to 1). */
  rest: (s: Skeleton, b: Build) => V3; stiff: number;
  /** How much the air takes hold of it (cloth 1). */
  air: number;
  /** How far its middle line stays off her body. */
  off: number;
}
/** What the pose says about the air round her: see the head. */
export interface Air { rise: number; windX: number; windY: number; windZ: number }
export interface Hang {
  /** The chains by name, each root first. */
  at: Record<string, V3[]>;
  /** The brim of her hat, thrown back (degrees; below 0: down before her eyes), as the wind takes it. */
  brim: number;
  /** How hot the stone and the light between her fingers burn, 0 to 1; her left hand, 0 a fist to 1 spread wide. */
  charge: number; open: number;
}

const flat = (v: V3): V3 => norm([v[0], v[1], 0], [1, 0, 0]);
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

/** Round her belt: `deg` to the left of the way her hips look. */
function belt(deg: number): Pick<Chain, 'root' | 'rest'> {
  const c = Math.cos((deg * Math.PI) / 180), n = Math.sin((deg * Math.PI) / 180);
  return {
    root: (s, b) => add(lerp3(s.pelvis, s.waist, 0.45), add(mul(s.hips[0], c * (b.pelvisDeep + 1.2)), mul(s.hips[1], n * (b.pelvisHalf + 1.2)))),
    rest: (s) => { const out = add(mul(flat(s.hips[0]), c), mul(flat(s.hips[1]), n)); return norm(add(mul(out, 0.42), add(mul(s.hips[2], -0.55), [0, 0, -0.45]))); },
  };
}
/** Out of the back of her head: `side` to her left, `up` of the head's middle. */
function nape(side: number, up: number, back: number, way: V3): Pick<Chain, 'root' | 'rest'> {
  return {
    root: (s, b) => add(s.head, add(add(mul(s.face[0], -b.headR[0] * back), mul(s.face[1], b.headR[1] * side)), mul(s.face[2], b.headR[2] * up))),
    rest: (s) => norm(add(add(mul(s.face[0], way[0]), mul(s.face[1], way[1])), add(mul(s.face[2], way[2]), [0, 0, -0.35]))),
  };
}
export const CHAINS: Chain[] = [
  { id: 'hairL', n: 7, long: 40, ...nape(0.85, -0.05, 0.35, [-0.25, 0.55, -0.6]), stiff: 0.5, air: 1.15, off: 3 },
  { id: 'hairR', n: 7, long: 40, ...nape(-0.85, -0.05, 0.35, [-0.25, -0.55, -0.6]), stiff: 0.5, air: 1.15, off: 3 },
  { id: 'hairB', n: 8, long: 50, ...nape(0, -0.1, 0.95, [-0.8, 0, -0.5]), stiff: 0.5, air: 1.1, off: 4 },
  { id: 'tail0', n: 6, long: 31, ...belt(42), stiff: 0.55, air: 0.95, off: 2.4 },
  { id: 'tail1', n: 6, long: 36, ...belt(95), stiff: 0.6, air: 0.95, off: 2.4 },
  { id: 'tail2', n: 6, long: 42, ...belt(150), stiff: 0.6, air: 1, off: 2.4 },
  { id: 'tail3', n: 6, long: 42, ...belt(210), stiff: 0.6, air: 1, off: 2.4 },
  { id: 'tail4', n: 6, long: 36, ...belt(265), stiff: 0.6, air: 0.95, off: 2.4 },
  { id: 'tail5', n: 6, long: 31, ...belt(318), stiff: 0.55, air: 0.95, off: 2.4 },
  // (the hat's tip: from where the felt cone gives way, over backward)
  {
    id: 'tip', n: 5, long: 17, stiff: 1.6, air: 0.5, off: 0,
    root: (s, b) => add(s.head, add(mul(s.face[2], b.headR[2] * 0.75 + 13), mul(s.face[0], -3.2))),
    rest: (s) => norm(add(mul(s.face[2], 0.35), mul(s.face[0], -0.95))),
  },
];

const G = 430, SUB = 1 / 240, THIN = 7.5;
/** The bodies nothing of hers goes through: balls along her trunk, thighs, shins, her head, her arms. */
function bodies(s: Skeleton, b: Build): { a: V3; z: V3; r0: number; r1: number }[] {
  const [ribs, belly, hips] = trunkOf(b, s);
  const across = (o: { c: V3; r: readonly [V3, V3, V3]; h: V3 }): { a: V3; z: V3; r0: number; r1: number } => { const r = o.h[0], w = Math.max(0, o.h[1] - r); return { a: add(o.c, mul(o.r[1], w)), z: add(o.c, mul(o.r[1], -w)), r0: r, r1: r }; };
  return [
    across(ribs), across(belly), across(hips),
    { a: s.hipL, z: s.kneeL, r0: b.legR[0], r1: b.legR[1] }, { a: s.hipR, z: s.kneeR, r0: b.legR[0], r1: b.legR[1] },
    { a: s.kneeL, z: s.ankleL, r0: b.legR[1], r1: b.legR[2] }, { a: s.kneeR, z: s.ankleR, r0: b.legR[1], r1: b.legR[2] },
    { a: s.shoulderL, z: s.shoulderR, r0: b.armR[0], r1: b.armR[0] },
    { a: s.head, z: s.head, r0: b.headR[1] * 0.95, r1: b.headR[1] * 0.95 },
  ];
}
function out(p: V3, o: { a: V3; z: V3; r0: number; r1: number }, off: number): V3 {
  const d = sub(o.z, o.a), l2 = dot(d, d), k = l2 < 1e-6 ? 0 : clamp(dot(sub(p, o.a), d) / l2), c = add(o.a, mul(d, k)), r = o.r0 + (o.r1 - o.r0) * k + off, v = sub(p, c), far = len(v);
  return far >= r ? p : add(c, mul(far < 1e-4 ? [-1, 0, 0] : mul(v, 1 / far), r));
}

/** One figure's loose things, stepped through a move. */
export class Loose {
  private p: V3[][] = []; private v: V3[][] = [];
  private brim = 0; private vb = 0; private t = 0;
  constructor(private b: Build, private chains: Chain[] = CHAINS) {}
  copy(): Loose { const o = new Loose(this.b, this.chains); o.p = this.p.map((c) => [...c]); o.v = this.v.map((c) => [...c]); o.brim = this.brim; o.vb = this.vb; o.t = this.t; return o; }
  /** Laid as it would hang if nothing had ever moved. */
  lay(s: Skeleton): void {
    this.p = this.chains.map((c) => { const pts: V3[] = [c.root(s, this.b)]; let d = c.rest(s, this.b); for (let i = 1; i < c.n; i++) { pts.push(add(pts[i - 1], mul(d, c.long / (c.n - 1)))); d = norm(add(mul(d, 1), [0, 0, -0.45])); } return pts; });
    this.v = this.p.map((c) => c.map(() => [0, 0, 0] as V3));
  }
  /**
   * On by `dt`. `s`: her bones at its end; `slid`: how far the floor has gone back under her in it (the game carries her on: what hangs is left behind by as
   * much); `wind`: where the little wind stands, in rounds (whole in a move that goes round).
   */
  step(s: Skeleton, air: Air, dt: number, slid = 0, wind = this.t * 0.7): void {
    const n = Math.max(1, Math.round(dt / SUB)), h = dt / n, B = bodies(s, this.b);
    const first = this.p.map((c) => c[0]);
    for (let k = 1; k <= n; k++) {
      this.t += h;
      this.chains.forEach((c, ci) => {
        const P = this.p[ci], V = this.v[ci], seg = c.long / (c.n - 1), was = P.map((q) => q), root = lerp3(first[ci], c.root(s, this.b), k / n);
        let way = c.rest(s, this.b);
        for (let i = 0; i < c.n; i++) {
          P[i] = [P[i][0] - slid / n, P[i][1], P[i][2]];
          if (i === 0) { V[0] = mul(sub(root, P[0]), 1 / h); P[0] = root; continue; }
          const u = i / (c.n - 1), g = Math.hypot(air.windX, air.windY, air.windZ) / 400, r = clamp(air.rise, 0, 2);
          // (the wind, uneven along each chain and from one to the next: nothing of hers streams like a comb)
          const w1 = Math.sin((wind + ci * 0.37) * 6.283 - u * 2.1), w2 = Math.sin((wind * 2 + ci * 0.61) * 6.283 - u * 3.4), wild = Math.sin(this.t * 41 + ci * 2.3 - u * 5), wild2 = Math.sin(this.t * 33 + ci * 1.7 - u * 4);
          const blow: V3 = [
            air.windX * (0.7 + 1.5 * clamp((g - 0.2) / 0.6)) - 10 * w1 - g * 90 * wild,
            air.windY + 7 * w2 + g * 60 * wild2 + (r * 26 * Math.sin(ci * 2.4 + this.t * 5)),
            air.windZ * (1 + 1.4 * clamp((g - 0.2) / 0.6)) + 4 * w2 + g * 80 * wild2 + r * (150 + 30 * wild),
          ];
          // (a blast takes hold harder than a breeze)
          const hold = THIN * c.air * (1 + 3.4 * g);
          // (its own stiffness against bending: a piece does not fly off by itself, it is dragged by the one before it)
          const drag = 5 + 9 * (1 - u);
          // (it springs from its root the way it grew: strongest there, nothing at its end)
          const aim = add(P[i - 1], mul(way, seg)), k1 = 900 * c.stiff * (1 - u) ** 2 + 24 * c.stiff;
          const a: V3 = [
            (aim[0] - P[i][0]) * k1 + (blow[0] - V[i][0]) * hold + (V[i - 1][0] - V[i][0]) * drag,
            (aim[1] - P[i][1]) * k1 + (blow[1] - V[i][1]) * hold + (V[i - 1][1] - V[i][1]) * drag,
            (aim[2] - P[i][2]) * k1 + (blow[2] - V[i][2]) * hold + (V[i - 1][2] - V[i][2]) * drag - G,
          ];
          V[i] = add(V[i], mul(a, h));
          P[i] = add(P[i], mul(V[i], h));
          way = norm(add(mul(way, 0.55), add(mul(norm(sub(P[i], P[i - 1])), 0.45), [0, 0, -0.12])));
        }
        for (let round = 0; round < 3; round++) for (let i = 1; i < c.n; i++) {
          if (c.off > 0) for (const o of B) P[i] = out(P[i], o, c.off);
          if (P[i][2] < 1.2) P[i] = [P[i][0], P[i][1], 1.2];
          const d = sub(P[i], P[i - 1]), l = len(d) || 1;
          P[i] = add(P[i - 1], mul(d, seg / l));
        }
        for (let i = 1; i < c.n; i++) V[i] = mul(sub(P[i], [was[i][0] - slid / n, was[i][1], was[i][2]]), 1 / h);
      });
      // (the brim: a plate of felt on a spring)
      const want = clamp(Math.max(0, -air.windX - 60) * 0.085 + air.rise * 9 + 2 * Math.sin(wind * 6.283), -20, 46);
      this.vb += ((want - this.brim) * 520 - this.vb * 30) * h; this.brim += this.vb * h;
    }
  }
  seen(charge = 0, open = 1): Hang { return { at: Object.fromEntries(this.chains.map((c, i) => [c.id, [...this.p[i]]])), brim: this.brim, charge, open }; }
}
export const lift = (s: Skeleton): V3 => cross(s.face[0], s.face[1]);
