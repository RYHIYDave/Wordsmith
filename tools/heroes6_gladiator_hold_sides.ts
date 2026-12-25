// RULE 4 OF THE HOLD, from a side, as it is painted and tidied for the bake: npx tsx tools/heroes6_gladiator_hold_sides.ts <side> ...: scraps of blade at his face, a shoulder or the crest: before the
// tidying, and after it (0); and where he is in the guard and his fist is not covered, whether the hilt is seen at it.
import { paintGladiator } from '../src/art/heroes6/gladiator';
import type { GSide } from '../src/art/heroes6/gladiator';
import { poseAt } from '../src/art/heroes6/gladiator_moves';
import { SHIELD, TWO } from '../src/art/heroes6/gladiator_ways';
import { WHERE } from './heroes6_gladiator_hold_where';
import { looked } from './heroes6_gladiator_hold_seen';
for (const side of process.argv.slice(2) as GSide[]) {
  let n = 0, before = 0, after = 0, hilt = 0;
  for (const way of ['shield', 'two'] as const) for (const [name, which] of Object.entries(WHERE[way])) for (const m of [{ shield: SHIELD, two: TWO }[way][name]]) for (const f of which(m.n)) {
    const p = poseAt(m, f, { arms: way }), a = paintGladiator(p, side).px as never, b = paintGladiator(p, side, { no: 'blades' }).px as never;
    n++;
    const x = looked(p, side, a, b, true), y = looked(p, side, a, b);
    if (x.wrong) before++;
    if (y.wrong) after++;
    if (y.atFist >= 6) hilt++;
  }
  console.log(`${side.padEnd(7)} ${n} pictures: a scrap of blade at face, shoulder or crest in ${before} before the tidying, ${after} after; the sword is seen from the fist on in ${hilt}`);
}
