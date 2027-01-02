// His cloth and feather hung on a pose he holds, and blown for so long (for the stills).
import { Dress } from '../../src/art/first/ranger';
import type { RfAround } from '../../src/art/first/ranger';
import { breeze } from '../../src/art/first/ranger_stand';
import type { Skeleton } from '../../src/art/first/ranger_bones';
export function dress(s: Skeleton, secs: number, wind = 1): RfAround {
  const DT = 1 / 240, d = new Dress(s, breeze(0, wind));
  for (let i = 0; i < secs / DT; i++) d.step(s, breeze(i * DT, wind), DT);
  return d.still();
}
