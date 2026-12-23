import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CORRIDOR, FIG, FIGURES, GOLDROOM, MIRRORS, ROOMS, SIGHT, figure, ghost, head, roomAt } from '../src/art/pyramid';

test('no wall or mass hides a place a body can stand', () => {
  for (const R of ROOMS)
    for (let x = -11; x < 12; x += 0.5)
      for (let y = -11; y < 12; y += 0.5) {
        if (!R.floor(x, y) || !R.floor(x + 0.4, y + 0.4)) continue;
        // (the line of sight to his chest, 1.1 up: nothing fixed is met nearer the eye than he is)
        const px = Math.round((x - y) * 32), py = Math.round((x + y) * 16 - 1.1 * SIGHT * 32);
        const m = roomAt(R, px, py, false)!;
        assert.ok(m.z < 1.5 + 0.001, `${R.name} ${x},${y}: hidden by what is met ${m.z.toFixed(2)} up`);
      }
});
test('the beam goes on from where it was thrown, and ends in each room on what throws it', () => {
  for (const R of [CORRIDOR, MIRRORS]) assert.deepEqual(R.beam[0][1], R.beam[1][0]);
  assert.equal(GOLDROOM.beam.length, 1);
});
test('every figure is whole on its canvas, with three different heads, and leaves a shape', () => {
  for (const k of FIGURES) {
    const all = [figure(k), ...(['on', 'out', 'back'] as const).map((l) => head(k, l))];
    for (const f of all) for (const q of f.keys()) assert.ok(q >= 0 && q < FIG.w * FIG.h);
    assert.notDeepEqual([...all[1]], [...all[3]]);
    assert.ok(ghost(k).size >= figure(k).size);
  }
});
