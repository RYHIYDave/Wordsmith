// HIS SWORD AT HIS HIP (1 January 2027, the owner on the sword thrown up: “I'd rather he put his sword at his hip or something than throw it up in the air”): a plain loop of his belt's own leather at his left
// hip, always there; while his right hand is busy with what the crowd threw him the sword hangs in it, blade down and back, never through thigh or skirt: where the thigh goes, it is pushed aside.
import { GF_BODY as B, GF_SWORD } from './gladiator_bones';
import type { GfPosed } from './gladiator_bones';
import { add, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';

const D = Math.PI / 180, at3 = (c: V3, x: V3, a: number, y: V3 = [0, 0, 0], b = 0, z: V3 = [0, 0, 0], e = 0): V3 => [c[0] + x[0] * a + y[0] * b + z[0] * e, c[1] + x[1] * a + y[1] * b + z[1] * e, c[2] + x[2] * a + y[2] * b + z[2] * e];
const sq = (v: V3, w: V3, or: V3): V3 => norm(sub(v, mul(w, dot(v, w))), or);
/** A place on his belt: degrees round him from the front (90 his left), so far out from it, so far up. */
export function onBelt(s: Skeleton, deg: number, out = 0, up = 0): V3 { const [f, l, u] = s.hips; return at3(at3(add(s.pelvis, mul(u, B.waist * 0.62)), f, Math.cos(deg * D) * (B.pelvisDeep + 1.1 + out), l, Math.sin(deg * D) * (B.pelvisHalf + 0.9 + out)), u, up); }
/** Where the loop hangs. */
export const LOOP = { at: 74, wide: 16, out: 1.9, low: 7.2 } as const;
/** How near the blade would come to a leg, its thickness off: the least over its length. */
function clear(s: Skeleton, g: V3, way: V3): number {
  let least = 1e9;
  for (const [a, b, ra, rb] of [[s.hipL, s.kneeL, B.legR[0] + 3.4, B.legR[1] + 2.2], [s.kneeL, s.ankleL, B.legR[1] + 2.2, B.legR[2] + 1.6], [s.hipR, s.kneeR, B.legR[0] + 3.4, B.legR[1] + 2.2]] as const) for (let d = 7; d <= GF_SWORD.blade; d += 4) {
    const p = at3(g, way, d), ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1))); least = Math.min(least, len(sub(p, lerp3(a, b, t))) - ra - (rb - ra) * t);
  }
  return least;
}
/** The sword as it hangs there. `drag`: how his hip has gone of late (lengths a picture): the blade comes after it. */
export function hipSword(s: Skeleton, drag: V3 = [0, 0, 0]): GfPosed['swords'][number] {
  const [f, l] = s.hips, back = norm([-f[0], -f[1], 0], [-1, 0, 0]), out = norm([l[0], l[1], 0], [0, 1, 0]), guard = onBelt(s, LOOP.at, 4.6, -0.6);
  const of = (o: number): V3 => norm(add(add(add([0, 0, -0.78], mul(back, 0.6)), mul(out, o)), mul(drag, -0.045)));
  let a = 0.04, b = 2.4;
  if (clear(s, guard, of(a)) < 1.2) { for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (clear(s, guard, of(m)) < 1.2) a = m; else b = m; } a = b; }
  const way = of(a), edge = sq(back, way, [0, 0, 1]), fist = add(guard, mul(way, -GF_SWORD.guard));
  return { hand: 'R', fist, way, edge, guard, tip: add(guard, mul(way, GF_SWORD.blade)), back: false };
}
