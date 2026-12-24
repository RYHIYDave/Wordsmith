// THE DROWNED EYE EATS THE FLOOR (src/art/eye_feast.ts, tools/bake_eye_feast.ts): what the game reads of it. node --import tsx --test tests/eye_feast.test.ts
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync, readdirSync, statSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import { BITES, EYES, GROUPS, IN, TEETH, outOf } from '../src/art/eye_feast';

const DIR = 'godot/assets/eye_feast', man = JSON.parse(readFileSync(`${DIR}/feast.json`, 'utf8'));
const held = (g: string): number => man.groups[g].sheets.reduce((n: number, s: number[]) => n + s[2] * s[3], 0) / 1048576;

test('every group is baked, picture for picture', () => {
  for (const g of Object.keys(GROUPS)) assert.equal(man.groups[g].pics.length, GROUPS[g].n, g);
  assert.equal(man.looks.n, EYES.length); assert.equal(man.teeth, TEETH); assert.equal(man.in, IN);
});
test('under 28 MB on disk; no sheet over 4096; what a move holds is under 45 MB', () => {
  const disk = readdirSync(DIR).reduce((n: number, f: string) => n + statSync(`${DIR}/${f}`).size, 0) / 1048576; assert.ok(disk < 28, `${disk}`);
  for (const g of Object.keys(man.groups)) for (const s of man.groups[g].sheets) assert.ok(s[2] <= 4096 && s[3] <= 4096, g);
  const always = ['eye', 'rim', 'fly', 'splash', 'spray', 'wreck', 'bits'], sets = [['rise', 'split', 'gape', 'chew', 'spit'], ['bite_far'], ['bite_left'], ['bite_right'], ['jam'], ['left'], ['right'], ['bed', 'wave', 'rise', 'split', 'gape'], ['swallow', 'room', 'piece'], ['room', 'piece', 'melt']];
  for (const s of sets) { const mb = [...always, ...s].reduce((n, g) => n + held(g), 0); assert.ok(mb < 45, `${s}: ${mb}`); }
});
test('no bite beside an obelisk, and no three cut the stone in two', () => {
  for (const [u, v] of [[-0.9, 6.05], [17.9, 6.05], [8.5, 11.9]]) for (const b of BITES) assert.ok(outOf(b, u, v) > 0.1, `${u} ${v}`);
  for (const b of BITES) for (let u = 0.5; u <= 16.5; u += 0.25) assert.ok(outOf(b, u, 6) * Math.min(b.ru, b.rv) > 0.3, `${b.u} at ${u}`);
});
