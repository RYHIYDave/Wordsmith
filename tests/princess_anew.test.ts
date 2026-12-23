// THE PRINCESS PAINTED ANEW (src/art/princess_anew*.ts, godot/scripts/princess_anew.gd), off: her pictures stand for today's one for one; what hangs on her stays whole.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import { SNARE_FRAMES } from '../src/art/princess_anew_fx';
import { LASH_REACH, PW_LISTS, PW_MOVES, bonesAt, clothOf, steedOf } from '../src/art/princess_anew_moves';
import { solesOf } from '../src/art/princess_anew_steed';
import { LASH_REACH as OLD_REACH, PR_STRIKES } from '../src/art/princess_moves';
const read = (n: string): { lens: number[][]; sheets: string[]; frames: number[][] } => JSON.parse(readFileSync(`godot/assets/monsters/${n}.json`, 'utf8'));

test('each of her lists as long as today, on every side, its blow on the same frame', () => {
  const now = read('princess'), anew = read('princess_anew');
  const names = (JSON.parse(readFileSync('godot/assets/monsters/lists.json', 'utf8')).princess.lists as { name: string; fps: number }[]);
  assert.deepEqual(names.map((l) => l.name), [...PW_LISTS]);
  names.forEach((l) => assert.equal(PW_MOVES[l.name].fps, l.fps, l.name));
  assert.deepEqual(anew.lens, now.lens);
  for (const [k, s] of Object.entries(PR_STRIKES)) assert.ok(Math.abs(PW_MOVES[k].strike![1] - s[1]) < 1e-6, k);
  assert.ok(Math.abs(LASH_REACH - OLD_REACH) < 1e-6);
});
test('nothing of what hangs on her is under the floor, and no point flies off', () => {
  for (const n of ['idle', 'walk', 'attack', 'snare', 'die']) clothOf(PW_MOVES[n]).forEach((c, i) => {
    for (const p of c.skirt.flat()) assert.ok(p.every(Number.isFinite) && p[2] > 0.5, `${n} ${i}: ${p}`);
    const w = bonesAt(PW_MOVES[n], i / PW_MOVES[n].fps).pelvis;
    for (const p of c.skirt.flat()) assert.ok(Math.hypot(p[0] - w[0], p[1] - w[1], p[2] - w[2]) < 85, `${n} ${i}: a point of her gown too far from her`);
  });
});
test('her steed stands on the grass as it lands, and its hooves do not go through it', () => {
  for (let i = 0; i <= 30; i++) for (const p of solesOf(steedOf('rideLeap', i / 30))) assert.ok(p[2] > -2.5, `leap ${i}: ${p[2]}`);
  for (const p of solesOf(steedOf('rideLeap', 26 / 30)).slice(0, 2)) assert.ok(Math.abs(p[2]) < 1.5);
});
test('the entrance has every picture its scene asks for', () => {
  for (const k of ['far', 'near']) { const a = JSON.parse(readFileSync(`godot/assets/monsters/princess_anew_entrance_${k}.json`, 'utf8')), o = JSON.parse(readFileSync(`godot/assets/monsters/princess_entrance_${k}.json`, 'utf8')); assert.deepEqual(a.lens, o.lens); assert.deepEqual(Object.keys(a.pics).sort(), Object.keys(o.pics).sort()); }
  assert.equal(JSON.parse(readFileSync('godot/assets/monsters/princess_anew_fx.json', 'utf8')).pics.snare_far.length, SNARE_FRAMES);
});
test('off till his yes', () => { assert.match(readFileSync('godot/scripts/princess_anew.gd', 'utf8'), /static var PRINCESS_ANEW := false/); });
