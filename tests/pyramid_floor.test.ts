import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SIGHT } from '../src/art/pyramid';
// (one laying a run: WS_PYRAMID=0, 1, 2)
import { FIGURES_ON, H, MIRRORS_ON, RANKS, STUFF, W, dotAt, isFloor } from '../src/art/pyramid_floor';

test('nothing of the ground hides whoever stands on any tile of the floor', () => {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!isFloor(x, y)) continue;
      // (to his chest, 1.1 up; the piers stand out a little from the walls behind him, never before him)
      const px = Math.round((x + 0.5 - y - 0.5) * 32), py = Math.round((x + y + 1) * 16 - 1.1 * SIGHT * 32);
      const high = dotAt(px, py)[2];
      assert.ok(high < 1.51, `${x},${y}: hidden by what is met ${high.toFixed(2)} up`);
    }
});
test('each rank on the walls is whole, and only ranks have pink eyes', () => {
  for (const r of RANKS) assert.equal(FIGURES_ON.filter((f) => f.pack === r.pack).length, r.n, r.pack);
  assert.ok(FIGURES_ON.every((f) => (f.k === 'spear') === RANKS.some((r) => r.pack === f.pack)));
});
test('every stuff has a number under the dark\'s, and the mirrors stand on the floor', () => {
  assert.ok(STUFF.length < 31);
  for (const m of MIRRORS_ON) assert.ok(isFloor(Math.floor(m.x), Math.floor(m.y)));
});
