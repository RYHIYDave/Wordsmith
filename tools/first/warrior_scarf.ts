// THE WARRIOR'S SCARF FOR THE STILLS, hung and blown as in the game: as it lies at picture `f` of a move, seen from `side`, hung `before` seconds before its first.
import { ENDS, End, airOf } from '../../src/art/first_scarf';
import { add, dot, mul, norm } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { sideCam } from '../../src/art/warrior_first';
import { skeletonAt } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';
import type { WuSide } from '../../src/art/warrior_up';

/** How fast the ground goes by as he runs, in his lengths a second. */
export const PACE = 180;
export function scarfAt(m: WfMove, f: number, side: WuSide, before = 2.5, /** blown to the other side of the picture */ turned = false): End[] {
  const DT = 1 / 120, { right, eye } = sideCam(side), air = airOf(right, eye, m.name.endsWith('run') ? PACE : 0), wind = turned ? add(air, mul(right, -2 * dot(air, right))) : air;
  const root = (t: number): { at: V3; cu: V3; a: V3; b: V3; head: V3 } => {
    const u = m.loop ? (((t * m.fps) % m.n) + m.n) % m.n : Math.max(0, t * m.fps), s = skeletonAt(m, u, m.fps), [cf, cl, cu] = s.upper;
    const go: V3 = [m.way?.(u) ?? 0, 0, 0];
    return { at: add(go, add(add(add(s.neck, mul(cf, -6.6)), mul(cl, 3.4)), mul(cu, 0.4))), cu, a: add(go, s.pelvis), b: add(go, s.neck), head: add(go, s.head) };
  };
  // (begun at one moment for every picture of a move, so that its wave runs on from one to the next)
  const at = f / m.fps, first = root(-before), ends = ENDS.map((e) => new End(e, first.at, norm([-1, 0.2, 0])));
  for (let t = -before; t < at; t += DT) { const r = root(t); ends.forEach((e, n) => e.step(add(r.at, mul(r.cu, n ? -0.8 : 0.6)), wind, { a: r.a, b: r.b, r: 9.5 }, DT, eye, { c: r.head, r: 13 })); }
  // (in his own room again)
  if (m.way) for (const e of ends) for (const p of e.p) p[0] -= m.way(f);
  return ends;
}
