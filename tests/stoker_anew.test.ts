// THE STOKER PAINTED ANEW (src/art/stoker_anew_moves.ts, _scene.ts, _fall.ts): every list as long as today's, his blade landing where and when today's does,
// neither his feet nor his shovel under the floor, no joint leaping, his arrival ending in his fight's own stand.   node --import tsx --test tests/stoker_anew.test.ts
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import { SA_LISTS, SA_MOVES, bonesAt, frameAt, moveFrame, shownAs, spadeOn } from '../src/art/stoker_anew_moves';
import { ACT } from '../src/art/stoker_anew_scene';
import { ST_COALS, ST_RAKE, stokerBonesOf, stokerShovelAt } from '../src/art/stoker_moves';
import { GEAR_REST, gearAt } from '../src/art/stoker_moves';
import { len, sub } from '../src/art/skeleton';

test('his lists are as long as today\'s, at the same pace', () => {
  const was = JSON.parse(readFileSync('godot/assets/monsters/stoker.json', 'utf8')) as { lens: number[][] };
  const pace = (JSON.parse(readFileSync('godot/assets/monsters/lists.json', 'utf8')) as Record<string, { lists: { name: string; fps: number }[] }>).stoker.lists;
  SA_LISTS.forEach((l, i) => { assert.equal(SA_MOVES[l].n, was.lens[0][i], l); assert.equal(pace[i].name, l); assert.equal(SA_MOVES[l].fps, pace[i].fps, l); });
});
test('his blade is where today\'s is as it strikes, and at every picture of the rake\'s drag', () => {
  const at = (l: 'attack' | 'rake', t: number): void => { const s = bonesAt(SA_MOVES[l], t), w = spadeOn(SA_MOVES[l], t, s)!, o = stokerShovelAt(l, t, stokerBonesOf(l, t)); const d = Math.hypot(w.lip[0] - o.lip[0], w.lip[1] - o.lip[1]); assert.ok(d < 13, `${l} ${t.toFixed(2)}: ${d.toFixed(1)} off`); };
  at('attack', ST_COALS.hit);
  for (let t = ST_RAKE.hit; t <= ST_RAKE.drag[1] + 1e-6; t += 1 / 30) at('rake', t);
});
test('neither his feet nor his shovel go under the floor (but where he drives it in)', () => {
  for (const l of SA_LISTS) for (let i = 0; i < SA_MOVES[l].n; i++) {
    const f = frameAt(l, i / SA_MOVES[l].fps);
    for (const p of [f.s.toeL, f.s.toeR, f.s.heelL, f.s.heelR]) assert.ok(p[2] > -2.5, `${l} ${i}: a foot at ${p[2].toFixed(1)}`);
    if (f.x.spade && l !== 'burst') assert.ok(f.x.spade.lip[2] > -1.5, `${l} ${i}: the lip at ${f.x.spade.lip[2].toFixed(1)}`);
  }
});
test('no joint of him leaps from one picture to the next but in a blow, or as he tears his doors', () => {
  const blow: Record<string, readonly [number, number][]> = { attack: [[ST_COALS.strike[0], ST_COALS.hit + 0.04]], rake: [[ST_RAKE.strike[0], ST_RAKE.hit + 0.04]], burst: [[0.9, 1.1], [1.39, 1.51]] };
  for (const l of ['attack', 'rake', 'burst', 'reel'] as const) for (let i = 1; i < SA_MOVES[l].n; i++) {
    const t = i / 30;
    if ((blow[l] ?? []).some(([a, b]) => t > a && t <= b)) continue;
    const p = bonesAt(SA_MOVES[l], t - 1 / 30), q = bonesAt(SA_MOVES[l], t);
    for (const k of ['pelvis', 'neck', 'handL', 'handR', 'elbowL', 'elbowR', 'kneeL', 'kneeR'] as const) assert.ok(len(sub(p[k], q[k])) < 18.5, `${l} ${i} ${k}: ${len(sub(p[k], q[k])).toFixed(1)}`);
  }
});
test('the pictures of his blows are painted each for itself, and what stands for a picture is painted', () => {
  for (const [l, a, b] of [['attack', 50, 60], ['rake', 27, 48], ['burst', 27, 32], ['burst', 40, 50], ['die', 26, 50]] as const) for (let i = a; i <= b; i++) assert.equal(shownAs(SA_MOVES[l], i), i, `${l} ${i}`);
  for (const l of SA_LISTS) for (let i = 0; i < SA_MOVES[l].n; i++) { const j = shownAs(SA_MOVES[l], i); assert.equal(shownAs(SA_MOVES[l], j), j, `${l} ${i}`); }
});
test('his gear lies where the game lays it', () => {
  const f = frameAt('die', 4.2), g = gearAt('dying', 4.2, f.s)!;
  assert.ok(Math.hypot(g.c[0] - GEAR_REST[0], g.c[1] - GEAR_REST[1]) < 1);
});
test('his arrival ends as he stands in his fight', () => {
  const a = moveFrame(ACT, 3.6).s, b = bonesAt(SA_MOVES.idle, 0);
  for (const k of ['pelvis', 'neck', 'handL', 'handR', 'kneeL', 'kneeR', 'toeL', 'toeR'] as const) assert.ok(len(sub(a[k], b[k])) < 1.5, `${k} ${len(sub(a[k], b[k])).toFixed(2)}`);
});
