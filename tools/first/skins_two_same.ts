// THE PLAIN HEROES ARE PAINTED AS BEFORE: a number for some of their pictures without a unique weapon; the same in two trees, nothing has changed.   npx tsx tools/first/skins_two_same.ts
import { createHash } from 'node:crypto';
import { paintWithoutCanvas } from '../../tests/helpers';
import { gameSwitches } from '../godot_switches';
import { paintCf } from '../../src/art/first/cannoneer';
import { CF_MOVES } from '../../src/art/first/cannoneer_stands';
import { CF_BLOWS, posed } from '../../src/art/first/cannoneer_moves';
import { paintRaven } from '../../src/art/first/raven';
import { shotOf } from '../../src/art/first/raven_moves';
import { paintGladiator } from '../../src/art/first/gladiator';
import { CROWD } from '../../src/art/first/gladiator_crowd';
import { poseAt } from '../../src/art/first/gladiator_moves';
import { DEMON_ANEW } from '../../src/art/demon_anew';
import { DEMON_BEAST, drawBeast } from '../../src/art/demon_beast';
paintWithoutCanvas();
const say = (n: string, d: ArrayLike<number>): void => console.log(n, createHash('md5').update(Uint8Array.from(d)).digest('hex').slice(0, 12));
for (const s of ['front', 'sideL'] as const) {
  say(`cannoneer stand ${s}`, paintCf(posed(CF_MOVES.stand, 0), s, 3).px.d as never); say(`cannoneer tap1 ${s}`, paintCf(posed(CF_BLOWS.tap1, 4), s, 3).px.d as never); say(`cannoneer after ${s}`, paintCf(posed(CF_BLOWS.tap1, 10), s, 0).px.d as never);
  for (const [m, i] of [['stand', 0], ['tap1', 10]] as const) { const q = shotOf(m, i); say(`necromancer ${m} ${s}`, paintRaven(q.q, s, q.around).drawn.px.d as never); }
  for (const m of ['tap1', 'two_tap3']) say(`gladiator ${m} ${s}`, paintGladiator(poseAt(CROWD[m], 8), s).drawn.px.d as never);
}
gameSwitches(); DEMON_ANEW.on = true; say('demon stand', drawBeast(DEMON_BEAST.stand, 0, 0).px.d as never);
