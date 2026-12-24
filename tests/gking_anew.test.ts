// THE KING PAINTED ANEW (src/art/gking_anew_moves.ts, gking_anew_scene.ts): every list as long as today's, his feet and his sword on the stones and never under
// them, both hands on the hilt in the Decree, and his entrance ending in his fight's own stand.   node --import tsx --test tests/gking_anew.test.ts
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import { SWORD, swordOf } from '../src/art/gking_anew';
import { KA_LISTS, KA_MOVES, frameOf, shownAs, stoodAt } from '../src/art/gking_anew_moves';
import { kingAt } from '../src/art/gking_anew_scene';
import { T } from '../src/art/king_scene';
import { len, lerp3, sub } from '../src/art/skeleton';

test('his lists are as long as today\'s, at the same pace', () => {
  const was = JSON.parse(readFileSync('godot/assets/monsters/gking.json', 'utf8')) as { lens: number[][] };
  const pace = (JSON.parse(readFileSync('godot/assets/monsters/lists.json', 'utf8')) as Record<string, { lists: { name: string; fps: number }[] }>).gking.lists;
  KA_LISTS.forEach((l, i) => { assert.equal(KA_MOVES[l].n, was.lens[0][i], l); assert.equal(pace[i].name, l); assert.equal(KA_MOVES[l].fps, pace[i].fps, l); });
});
test('neither his feet nor what is seen of his sword go under the stones', () => {
  for (const l of KA_LISTS) for (let i = 0; i < KA_MOVES[l].n; i++) {
    const m = KA_MOVES[l], g = stoodAt(m, i / m.fps), w = swordOf(g);
    for (const p of [g.s.toeL, g.s.toeR, g.s.heelL, g.s.heelR]) assert.ok(p[2] > (l === 'die' ? -7 : -3.2), `${l} ${i}: a foot at ${p[2].toFixed(1)}`);
    const tip = lerp3(w.tip, w.guard, g.x.sword.sunk / SWORD.blade);
    assert.ok(tip[2] > -4, `${l} ${i}: his sword's end at ${tip[2].toFixed(1)}`);
  }
});
test('both his hands are on the hilt as he heaves it up and drives it in', () => {
  for (let i = 19; i <= 52; i++) { const g = stoodAt(KA_MOVES.decree, i / 30); assert.ok(len(sub(g.s.handL, g.s.handR)) < 9.5, `${i}: ${len(sub(g.s.handL, g.s.handR)).toFixed(1)} apart`); }
});
test('what stands for a picture is painted', () => { for (const l of KA_LISTS) for (let i = 0; i < KA_MOVES[l].n; i++) { const j = shownAs(KA_MOVES[l], i); assert.equal(shownAs(KA_MOVES[l], j), j, `${l} ${i}`); } });
test('the blow\'s own pictures are painted each for itself', () => {
  for (const [l, a, b] of [['attack', 23, 50], ['decree', 37, 44], ['weight', 119, 126], ['curtains', 30, 38]] as const) for (let i = a; i <= b; i++) assert.equal(shownAs(KA_MOVES[l], i), i, `${l} ${i}`);
});
test('his entrance ends as he stands in his fight, and nothing of him leaps on the way', () => {
  const a = kingAt(T.FIGHT).s, b = stoodAt(KA_MOVES.idle, 0).s;
  for (const k of ['pelvis', 'neck', 'handL', 'handR', 'kneeL', 'kneeR', 'toeL', 'toeR'] as const) assert.ok(len(sub(a[k], b[k])) < 1.5, `${k} ${len(sub(a[k], b[k])).toFixed(2)}`);
  for (let t = T.STAND; t < T.FIGHT; t += 1 / 30) { const p = kingAt(t).s, q = kingAt(t + 1 / 30).s; assert.ok(len(sub(p.pelvis, q.pelvis)) < 8 && len(sub(p.handL, q.handL)) < 16 && len(sub(p.handR, q.handR)) < 16, `at ${t.toFixed(2)}`); }
});
test('he falls on his side, his hand on his sword; the Hush goes from its ends in, its face to whom he fought to the last', () => {
  const n = KA_MOVES.die.n - 1, g = frameOf(KA_MOVES.die, n);
  assert.ok(Math.abs(g.s.upper[1][2]) > 0.8, `his shoulders one over the other (${g.s.upper[1][2].toFixed(2)})`);
  assert.ok(g.x.sword.at && len(sub(g.s.handR, g.x.sword.at)) < 6, 'his hand on the grip');
  let was = 0;
  for (let i = 0; i < n; i++) { const h = frameOf(KA_MOVES.die, i).hush!, b = h.breath ?? 0; assert.ok(b >= was, `${i}`); was = b; if (i > 40) assert.ok(h.face[0][0] > 0.9, `${i}: it looks away`); }
  assert.ok(was > 0.95, `${was}`);
});
