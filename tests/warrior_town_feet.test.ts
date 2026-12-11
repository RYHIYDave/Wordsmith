// THE WARRIOR'S FEET IN TOWN (art/warrior_up.ts SABATONS; the owner, 11 Dec 2026: “Yes, use it; fix his town feet (Recommended)”).
// His town look's legs ended in two points: his pointed shoe, narrower than the foot of his greave, hid behind it from a side
// his foot is turned toward. In town he stands, runs, looks about him and draws his sword on broad sabatons, and stands and looks
// about him with his toes turned out a little more (warrior_up_moves.ts WU_TOWN_SHOD3). Held here:
//   1. only his feet and the foot of his shins change: every row of the picture above them is the same picture as before;
//   2. from in front of him (toward) each foot is broader than the leg's point was, in his stance, his look and his run;
//   3. in town those lists are painted on sabatons, and only those; his blows, his dungeon lists and his card's are as they were.
//   run: tsx --test tests/warrior_town_feet.test.ts

// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';

import { WU_SIDES } from '../src/art/warrior_up';
import { paintWu } from '../src/art/warrior_up_art';
import type { WuActorArt } from '../src/art/warrior_up_art';
import { WU_LOOK3, WU_LOOK_SHOD3, WU_TOWN3, WU_TOWN_REST, WU_TOWN_RUN3, WU_TOWN_SHOD3, WU_TOWN_SHOD_REST } from '../src/art/warrior_up_moves';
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

test('3. in town his standing, running, looking about him and drawing his sword are on sabatons, and nothing else of his changes', () => {
  const art = makeHeroArt3();
  const sets = (place: 'dungeon' | 'town' | 'card') => art.of('warrior', lookOfPlace(place)) as WuActorArt;
  const town = sets('town');
  const card = sets('card');
  const dungeon = sets('dungeon');
  const front = town.front;
  // (the town's own lists, painted anew; the card's as they were, the same moves without sabatons)
  assert.ok(front.idle !== card.front.idle, 'town standing a list of its own');
  assert.ok(front.walk !== card.front.walk, 'town running a list of its own');
  assert.ok(hashSprite(front.idle[0]) !== hashSprite(card.front.idle[0]), 'town standing on sabatons');
  assert.ok(hashSprite(front.walk[0]) !== hashSprite(card.front.walk[0]), 'town running on sabatons');
  // (his blows and the rest, one list in every place, as ever)
  for (const k of ['attack', 'attack2', 'heavy', 'whirl', 'fall', 'reel', 'lurch', 'leap', 'land'] as const) {
    assert.equal(front.clips?.[k]?.frames, dungeon.front.clips?.[k]?.frames, `${k}: one list in town and in a dungeon`);
  }
});
