// THE WARRIOR MOVES ANEW (art/warrior_moves_anew.ts): with its switch off his lists are today's; with it on each blow is on today's picture, each cut begins
// where the one before it ends, his stance and his runs are today's, and every cut's force card (docs/art/ATTACK_STANDARD.md) passes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { paintWithoutCanvas } from './helpers';
import { makeWarriorUpArt, wuPosed } from '../src/art/warrior_up_art';
import { STEP, WARRIOR_MOVES, WM_CUT1, WM_CUT2, WM_CUT3, WM_WHIRL1 } from '../src/art/warrior_moves_anew';
import { WU_REAR3, WU_STRIKE_HIT } from '../src/art/warrior_up_moves';
import { len, sub } from '../src/art/skeleton';

paintWithoutCanvas();
const lens = (place: 'dungeon' | 'town'): Record<string, number> => Object.fromEntries(Object.entries(makeWarriorUpArt(place).front.clips ?? {}).filter(([, c]) => (c as { frames?: unknown[] })?.frames).map(([k, c]) => [k, (c as { frames: unknown[] }).frames.length]));

test('off, his lists are as they were', () => {
  assert.equal(WARRIOR_MOVES.on, false);
  assert.deepEqual(lens('dungeon'), { attack: 37, attack2: 28, heavy: 35, leap: 16, land: 16, whirl: 13, fall: 47, reel: 8, lurch: 8 });
});
test('on, his standing and running are the same lists long, and his blows land when they did', () => {
  const was = makeWarriorUpArt('dungeon').side;
  WARRIOR_MOVES.on = true;
  try {
    const is = makeWarriorUpArt('dungeon').side;
    assert.equal(is.idle.length, was.idle.length);
    assert.equal(is.walk.length, was.walk.length);
    for (const c of ['attack', 'attack2', 'heavy'] as const) assert.equal(is.clips![c]!.hit, WU_STRIKE_HIT);
    assert.equal(Math.round(WM_WHIRL1.motion.hit! * 30), 6);
  } finally {
    WARRIOR_MOVES.on = false;
  }
});
test('each cut begins where the one before it ended, a step further on, and the third ends in his guard', () => {
  for (const [a, b] of [[WM_CUT1, WM_CUT2], [WM_CUT2, WM_CUT3]]) {
    const end = wuPosed(a, 29 / 30).s, start = wuPosed(b, 0).s;
    for (const j of ['handR', 'head', 'pelvis', 'toeL'] as const) assert.ok(len(sub(sub(end[j], start[j]), [STEP, 0, 0])) < 0.6, `${b.name} ${j}`);
  }
  assert.ok(len(sub(wuPosed(WM_CUT3, 29 / 30).s.handR, wuPosed(WU_REAR3, 0).s.handR)) < 0.6);
});
test('the three cuts pass the force card, the body alone', () => {
  for (const c of ['cut1', 'cut2', 'cut3']) assert.match(execFileSync('node', ['tools/force_card.mjs', '--body', `docs/art/attacks/warrior/${c}/force.json`], { encoding: 'utf8' }), /QUICK: PASS/);
});
