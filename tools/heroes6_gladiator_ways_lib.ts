// One picture of the Gladiator's other two ways, on a canvas of its own (the long sword is longer than the shield's canvas).
import { paintGladiator } from '../src/art/heroes6/gladiator';
import type { GPosed, GSide } from '../src/art/heroes6/gladiator';
import { poseAt } from '../src/art/heroes6/gladiator_moves';
import type { GMove } from '../src/art/heroes6/gladiator_moves';
import { ONE, SHIELD, TWO } from '../src/art/heroes6/gladiator_ways';
import { cross, dot, len, mul, norm, sub } from '../src/art/skeleton';
import { edgeOf } from './heroes6_gladiator_lib';
import type { Img } from './heroes6_gladiator_lib';
export const WC = { w: 340, h: 280, ax: 170, ay: 190 };
export type Way = 'one' | 'two' | 'shield';
/** A pose with every blade's edge turned the way it flies (the flat of a cut is the way it goes). */
export function edged(m: GMove, f: number, way: Way): GPosed {
  const p = poseAt(m, f, { arms: way });
  if (f < 0.5) return p;
  const b = poseAt(m, f - 0.5, { arms: way });
  for (const w of p.blades) {
    const o = b.blades.find((x) => x.hand === w.hand);
    if (!o) continue;
    const t = (x: typeof w) => [0, 1, 2].map((i) => x.hilt[i] + x.way[i] * x.long) as unknown as [number, number, number], v = sub(t(w), t(o)), e = sub(v, mul(w.way, dot(v, w.way)));
    if (len(e) > 3) w.edge = norm(e);
  }
  return p;
}
export function wayShot(way: Way, mv: string, f: number, side: GSide, o: { sweeps?: readonly (readonly ['R' | 'L', number])[]; fire?: number; lift?: number } = {}): Img & { p: GPosed } {
  let m = (way === 'one' ? ONE : way === 'two' ? TWO : SHIELD)[mv];
  if (o.fire !== undefined) m = { ...m, keys: m.keys.map((k) => ({ ...k, p: { ...k.p, fire: o.fire } })) };
  const p = edged(m, f, way), prev = poseAt(m, Math.max(0, f - 1), { arms: way }), past = poseAt(m, Math.max(0, f - 3), { arms: way });
  const trails = (o.sweeps ?? []).map(([w, n]) => { const out = []; for (let u = 0; u <= n + 1e-6 && f - u >= 0; u += 1 / 24) { const e = edgeOf(poseAt(m, f - u, { arms: way }), w); if (e) out.push(e); } return out; });
  const d = paintGladiator(p, side, { prev, past, wind: 0, beat: Math.round(f), trails }, '#22d0e0', WC);
  return { w: d.px.w, h: d.px.h, d: d.px.d, p };
}
void cross;
