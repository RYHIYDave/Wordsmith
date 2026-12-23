// The slot canyon (src/art/canyon_slot.ts): the near rock never hides the floor he may stand on, and each spot has room for him.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { test } from 'node:test';
import { SIGHT, SPOTS, clearAt, dotAt, rockAt } from '../src/art/canyon_slot';

test('no rock stands between the eye and any place he may stand', () => {
  let floor = 0, hid = 0;
  for (let y = 2; y < 120; y += 0.5) for (let x = 2; x < 110; x += 0.5) {
    if (!clearAt(x, y)) continue;
    floor++;
    for (let z = 0.1; z < 9.6; z += 0.1) if (rockAt(x + z * SIGHT, y + z * SIGHT, z) < 0) { hid++; break; }
  }
  assert.ok(floor > 2000, `${floor}`);
  assert.equal(hid, 0, `${hid} of ${floor} places hidden`);
});
test('he has room where each picture stands him, and it is floor that is painted there', () => {
  for (const [x, y] of Object.values(SPOTS)) {
    for (let a = 0; a < 6.3; a += 0.7) assert.ok(clearAt(x + Math.cos(a), y + Math.sin(a)));
    assert.equal(dotAt(Math.round((x - y) * 32), Math.round((x + y) * 16)).z, 0);
  }
});
