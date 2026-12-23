// THE RANGER PAINTED ANEW (art/ranger_anew.ts): off as shipped, and what the game hangs on him just where today's painter has it.
// @ts-ignore - node typings are not part of this project
import test from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
import { BOW_SKIN_LIST } from '../src/art/bow_skins';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { paintRuMove } from '../src/art/ranger_up_art';
import { RU_MOVES } from '../src/art/ranger_up_moves';
import { WU_SIDES } from '../src/art/warrior_up';

const AT: [string, number][] = [['rstand', 0.6], ['rrun', 0.2], ['shot', 0.3], ['shot', 1 / 3], ['volley', 0.3], ['roll', 0.25], ['rreel', 0.1], ['rfall', 1.5]];

test('off, as shipped', () => assert.equal(RANGER_ANEW.on, false));

test('his feather, his lights and his floor point are where they were, every move, every side', () => {
  for (const [m, t] of AT) for (const side of WU_SIDES) {
    RANGER_ANEW.on = false;
    const was = paintRuMove(RU_MOVES[m], t, side);
    RANGER_ANEW.on = true;
    const now = paintRuMove(RU_MOVES[m], t, side);
    RANGER_ANEW.on = false;
    assert.deepEqual(now.tails, was.tails, `${m} ${side}`);
    assert.deepEqual(now.lights, was.lights, `${m} ${side}`);
    assert.deepEqual([now.ax, now.ay, now.px.w, now.px.h], [was.ax, was.ay, was.px.w, was.px.h]);
    const a = was.px.bounds(1)!, b = now.px.bounds(1)!;
    for (const [x, y] of [[a.x, b.x], [a.y, b.y], [a.x + a.w, b.x + b.w], [a.y + a.h, b.y + b.h]]) assert.ok(Math.abs(x - y) <= 5, `${m} ${side}: his outline ${JSON.stringify(a)} became ${JSON.stringify(b)}`);
  }
});

test('each of his unique bows is painted in his hand', () => {
  for (const bow of BOW_SKIN_LIST) {
    RANGER_ANEW.on = true;
    const f = paintRuMove(RU_MOVES.rstand, 0.6, 'front', undefined, bow);
    RANGER_ANEW.on = false;
    assert.ok(f.px.bounds(1));
  }
});
