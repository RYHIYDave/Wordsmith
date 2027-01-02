// HOW FAR THE SHAFT TURNS IN HER RIGHT FIST from the hold to the first cut of every move: npx tsx tools/first/raven_turn.ts. Told round the shaft, from the way her fingers go over it to the way the point looks; and how far the head itself is turned over in the room.
import { cross, dot, norm, sub, mul } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';
import { boneAt } from '../../src/art/first/raven_moves';
const at = (m: string, i: number): { a: number; side: V3; way: V3 } => { const s = boneAt(m, i), w = s.s.way, f = s.R.grip!.f, u = norm(sub(f, mul(w, dot(f, w)))), v = cross(w, u); return { a: (Math.atan2(dot(s.s.side, v), dot(s.s.side, u)) * 180) / Math.PI, side: s.s.side, way: w }; };
const near = (d: number): number => ((d + 540) % 360) - 180;
/** the way a thing turns about its own shaft as the shaft goes from one way to another by the shortest path (nothing turned over: 0) */
const over = (p: { side: V3; way: V3 }, q: { side: V3; way: V3 }): number => { const ax = cross(p.way, q.way), s = Math.hypot(...ax), c = dot(p.way, q.way); let moved = p.side; if (s > 1e-6) { const k = mul(ax, 1 / s), d = dot(k, p.side) * (1 - c), x = cross(k, p.side); moved = [p.side[0] * c + x[0] * s + k[0] * d, p.side[1] * c + x[1] * s + k[1] * d, p.side[2] * c + x[2] * s + k[2] * d]; } return (Math.atan2(dot(q.side, cross(q.way, moved)), dot(q.side, moved)) * 180) / Math.PI; };
for (const [m, from, to] of [['tap1', 0, 10], ['in2', 0, 9], ['in3', 0, 10], ['tap2', 0, 10], ['tap3', 0, 11], ['in1', 0, 9], ['hold', 0, 6], ['big_in', 0, 13], ['big_go', 0, 8], ['raise', 0, 10], ['tap1', 22, 58], ['tap2', 22, 57], ['tap3', 25, 53], ['raise1', 0, 35], ['raise2', 0, 41], ['raise3', 0, 35], ['big_end', 3, 27]] as const) {
  let low = 0, high = 0, sum = 0, all = 0, was = at(m, from); const first = was;
  for (let i = from + 1; i <= to; i++) { const k = at(m, i), d = near(k.a - was.a); sum += d; low = Math.min(low, sum); high = Math.max(high, sum); all += over(was, k); was = k; }
  void first; console.log(`${m.padEnd(8)} ${from} to ${to}: in her fist ${sum.toFixed(0)} degrees (most on the way ${Math.max(-low, high).toFixed(0)}); the head about its own shaft ${all.toFixed(0)}`);
}
