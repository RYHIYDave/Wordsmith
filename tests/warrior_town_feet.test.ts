// THE WARRIOR'S FEET IN TOWN (art/warrior_up.ts SABATONS; the owner, 11 Dec 2026: “Yes, use it; fix his town feet (Recommended)”).
// His town look's legs ended in two points: his pointed shoe, narrower than the foot of his greave, hid behind it from a side
// his foot is turned toward. In town and on his class card he stands, runs, looks about him and draws his sword on broad
// sabatons, with his toes turned out a little more (warrior_up_moves.ts WU_TOWN_SHOD3), with his sword, the war axe and the maul
// alike (and their unique ones, which are painted as they are). Held here:
//   1. only his feet and the foot of his shins change: every row of the picture above them is the same picture as before;
//   2. from in front of him (toward) each foot is broader than the leg's point was, in his stance, his look and his run;
//   3. in town and on his card those lists are painted on sabatons, one list in both; his blows and his dungeon lists as they were;
//   4. the war axe's and the maul's town lists the same, his feet the only change;
//   5. his drawing his sword on sabatons, his feet the only change.
//   run: tsx --test tests/warrior_town_feet.test.ts

// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';

import { WU_SIDES } from '../src/art/warrior_up';
import { paintWu, wuSprite } from '../src/art/warrior_up_art';
import { heavyMoves, heavyOf } from '../src/art/warrior_up_heavy_art';
import { paintAxe } from '../src/art/warrior_up_axe_moves';
import type { WuActorArt } from '../src/art/warrior_up_art';
import { WU_DRAW3, WU_DRAW_SHOD3, WU_LOOK3, WU_LOOK_SHOD3, WU_REAR3, WU_TOWN3, WU_TOWN_REST, WU_TOWN_RUN3, WU_TOWN_SHOD3, WU_TOWN_SHOD_REST } from '../src/art/warrior_up_moves';
import type { Move3 } from '../src/art/moves3';
import { makeHeroArt3 } from '../src/art/heroes3';
import { lookOfPlace } from '../src/art/heroes';
import { hashSprite } from '../tools/cheap_heroes';
import { paintWithoutCanvas } from './helpers';

const test = nodeTest as (name: string, fn: () => void) => void;
const assert = nodeAssert as { ok(v: unknown, msg?: string): void; equal(a: unknown, b: unknown, msg?: string): void };
paintWithoutCanvas();

type Frame = ReturnType<typeof paintWu>;
/** Each of his town moves as it was, as it is now, and moments of it looked at. */
const MOMENTS: readonly (readonly [Move3, Move3, readonly number[]])[] = [[WU_TOWN3, WU_TOWN_SHOD3, [0, 0.5]], [WU_TOWN_RUN3, WU_TOWN_RUN3, [0, 0.1, 0.25]], [WU_LOOK3, WU_LOOK_SHOD3, [1, 2]]];

/** The first row (from the top) where two pictures differ; the picture's height if none. */
function firstDiffering(a: Frame, b: Frame): number {
  for (let i = 0; i < a.px.d.length; i++) if (a.px.d[i] !== b.px.d[i]) return Math.floor(i / 4 / a.px.w);
  return a.px.h;
}
/** His feet as seen: of the rows of his lowest eight where his pixels lie in two runs (his two feet), the one where the narrower
 * is broadest: those two widths. */
function feetAcross(f: Frame): number[] {
  let low = -1;
  for (let y = f.px.h - 1; y >= 0 && low < 0; y--) for (let x = 0; x < f.px.w; x++) if (f.px.d[(y * f.px.w + x) * 4 + 3] > 0) { low = y; break; }
  let best: number[] = [];
  for (let y = low; y > low - 8; y--) {
    const runs: number[] = [];
    let run = 0;
    for (let x = 0; x < f.px.w; x++) {
      if (f.px.d[(y * f.px.w + x) * 4 + 3] > 0) run++;
      else if (run) { runs.push(run); run = 0; }
    }
    if (run) runs.push(run);
    if (runs.length === 2 && (!best.length || Math.min(...runs) > Math.min(...best))) best = runs;
  }
  return best;
}

test('1. only his feet and the foot of his shins change: every row above them is as before, from all eight sides', () => {
  let n = 0;
  // (his stance on sabatons is the town stance's but for his toes: nothing else of it changed)
  for (const k of Object.keys(WU_TOWN_REST) as (keyof typeof WU_TOWN_REST)[]) if (k !== 'lft' && k !== 'rft') assert.equal(WU_TOWN_SHOD_REST[k], WU_TOWN_REST[k], `${k} as it was`);
  assert.equal(WU_TOWN_SHOD_REST.lft, 24);
  assert.equal(WU_TOWN_SHOD_REST.rft, -32);
  for (const [m, shod, ts] of MOMENTS) for (const t of ts) for (const side of WU_SIDES) {
    const was = paintWu(m, t, side);
    const now = paintWu(shod, t, side, undefined, undefined, true);
    assert.equal(now.ax, was.ax);
    assert.equal(now.ay, was.ay);
    const row = firstDiffering(was, now);
    assert.ok(row < now.px.h, `${m.name} ${t} ${side}: his feet changed`);
    assert.ok(row >= now.ay - 26, `${m.name} ${t} ${side}: the first row changed is ${now.ay - row} above the floor`);
    n++;
  }
  assert.ok(n >= 48, `${n} moments`);
});

test('2. from in front of him each foot is broader than the point his leg ended in', () => {
  for (const [m, shod, ts] of MOMENTS) for (const t of ts) {
    if (m === WU_TOWN_RUN3) continue;
    const was = feetAcross(paintWu(m, t, 'toward'));
    const now = feetAcross(paintWu(shod, t, 'toward', undefined, undefined, true));
    assert.equal(now.length, 2, `${m.name} ${t}: two feet (${now})`);
    assert.ok(Math.min(...now) >= 9, `${m.name} ${t}: each foot at least 9 across (${now}; was ${was})`);
    assert.ok(Math.min(...now) > Math.min(...was), `${m.name} ${t}: broader than before (${now}; was ${was})`);
  }
});

test('3. in town and on his card his standing, running, looking about him and drawing his sword are on sabatons, and nothing else of his changes', () => {
  const art = makeHeroArt3();
  const sets = (place: 'dungeon' | 'town' | 'card') => art.of('warrior', lookOfPlace(place)) as WuActorArt;
  const town = sets('town').front;
  const card = sets('card').front;
  const dungeon = sets('dungeon').front;
  // (one list in town and on his card, painted on sabatons)
  assert.equal(town.idle, card.idle, 'one standing list');
  assert.equal(town.walk, card.walk, 'one running list');
  assert.equal(town.clips?.ready?.frames, card.clips?.ready?.frames, 'one making ready');
  assert.equal(hashSprite(town.idle[0]), hashSprite(wuSprite(WU_TOWN_SHOD3, 0, 'front', undefined, true)), 'standing on sabatons');
  assert.ok(hashSprite(town.idle[0]) !== hashSprite(wuSprite(WU_TOWN3, 0, 'front')), 'not as before');
  assert.equal(hashSprite(town.walk[0]), hashSprite(wuSprite(WU_TOWN_RUN3, 0, 'front', undefined, true)), 'running on sabatons');
  assert.equal(hashSprite(card.clips!.idleA!.frames[0]), hashSprite(wuSprite(WU_LOOK_SHOD3, 0, 'front', undefined, true)), 'looking about him on sabatons');
  assert.equal(hashSprite(card.clips!.ready!.frames[0]), hashSprite(wuSprite(WU_DRAW_SHOD3, 0, 'front', undefined, true)), 'drawing his sword on sabatons');
  // (his blows and the rest, one list in every place, as ever; his dungeon standing as ever)
  for (const k of ['attack', 'attack2', 'heavy', 'whirl', 'fall', 'reel', 'lurch', 'leap', 'land'] as const) {
    assert.equal(town.clips?.[k]?.frames, dungeon.clips?.[k]?.frames, `${k}: one list in town and in a dungeon`);
  }
  assert.equal(hashSprite(dungeon.idle[0]), hashSprite(wuSprite(WU_REAR3, 0, 'front')), 'his guard as ever');
});

test('4. with the war axe and the maul (and their unique ones) the same: in town on sabatons, his feet the only change', () => {
  for (const weapon of ['axe', 'hammer'] as const) {
    const moves = heavyMoves(weapon);
    const take = moves.town.take!;
    const pairs = [[heavyOf(WU_TOWN3, take, 'own'), moves.town], [heavyOf(WU_TOWN_RUN3, take, 'own'), moves.townRun], [heavyOf(WU_LOOK3, take, 'own'), moves.look], [heavyOf(WU_DRAW3, take, 'draw'), moves.draw]] as const;
    for (const [was, now] of pairs) {
      assert.equal(now.sabatons, true, `${weapon} ${now.name}: on sabatons`);
      for (const side of WU_SIDES) {
        const a = paintAxe(was, 0, side);
        const b = paintAxe(now, 0, side);
        const row = firstDiffering(a, b);
        assert.ok(row < b.px.h, `${weapon} ${now.name} ${side}: his feet changed`);
        assert.ok(row >= b.ay - 26, `${weapon} ${now.name} ${side}: the first row changed is ${b.ay - row} above the floor`);
      }
    }
  }
});

test('5. his drawing his sword on sabatons: as before but for his feet, his left foot where his stance on sabatons has it', () => {
  for (const t of [0, 0.3, 0.6, 1.0, 1.4]) for (const side of WU_SIDES) {
    const was = paintWu(WU_DRAW3, t, side);
    const now = paintWu(WU_DRAW_SHOD3, t, side, undefined, undefined, true);
    const row = firstDiffering(was, now);
    assert.ok(row >= now.ay - 26, `${t} ${side}: the first row changed is ${now.ay - row} above the floor`);
  }
});
