// His cloth and feather hung on a pose he holds, and blown for so long (for the stills).
import { Plume, clothNow, hang } from '../../src/art/first/ranger';
import type { RfAround } from '../../src/art/first/ranger';
import type { Skeleton, V3 } from '../../src/art/first/ranger_bones';
/** The wind he stands in: into his face, a little from his right. */
export const breeze = (t: number, k = 1): V3 => [-(62 + 16 * Math.sin(t * 2.618) + 6 * Math.sin(t * 7.85 + 1)) * k, (14 + 8 * Math.sin(t * 2.618 + 2)) * k, (6 + 5 * Math.sin(t * 5.236)) * k];
export function dress(s: Skeleton, secs: number, wind = 1): RfAround {
  const h = hang(s), p = new Plume(s), DT = 1 / 200;
  for (let i = 0; i < secs / DT; i++) { const w = breeze(i * DT, wind), now = clothNow(s, w); h.forEach((c, n) => c.step(now[n], DT)); p.step(s, w, DT); }
  return { cloth: h.map((c) => c.rows()), plume: [...p.p] };
}
