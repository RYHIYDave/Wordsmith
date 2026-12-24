// WHAT A HERO PAINTED ANEW IS MADE OF, told as the old sculptor tells it (nothing of it is drawn), for who makes something of his picture afterwards:
// floor 18's reflections of him (art/reflections_up.ts), which lay their cracks on his trunk and his skull, see no crack through a limb, turn what glows
// on him pink and light his eyes. The Warrior tells it himself (art/warrior_anew.ts); the Ranger and the Mage by this.
import { Sculpt } from '../dev/sculpt';
import type { Ramp } from './kit';
import type { V3 } from './skeleton';

type RGB = readonly number[];
interface Block { c: V3; u: V3; v: V3; w: V3 }

/** `ramps`: the seven tones of each of his stuffs, by its number in the drawing (`stuff`); `trunk`, `limbs`: those of his trunk, and those worn only by
 * his limbs or held in his hands; `body`: his ribs, belly and pelvis; `skull`; `hand`: anywhere on him. */
export function told(sc: Sculpt, spin: number, ramps: readonly (readonly RGB[])[], trunk: number, limbs: readonly number[], body: readonly [Block, Block, Block], skull: Block, hand: V3): Sculpt {
  const hexOf = (c: RGB): string => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  sc.spin = spin;
  for (const r of ramps) sc.mat({ ramp: [r[1], r[2], r[3], r[4], r[5]].map(hexOf) as unknown as Ramp });
  (['ribs', 'belly', 'pelvis'] as const).forEach((tag, i) => sc.ell(trunk, 'trunk', body[i].c, [body[i].u, body[i].v, body[i].w], 1, { tag }));
  sc.ell(trunk, 'head', skull.c, [skull.u, skull.v, skull.w], 1, { tag: 'skull' });
  for (const m of limbs) sc.cone(m, 'arm', hand, hand, 0.1, 0.1);
  return sc;
}
