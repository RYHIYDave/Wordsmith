import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SIGHT, TALL } from '../src/art/pyramid';
// (one laying a run: WS_PYRAMID=0, 1, 2)
import { FIGURES_ON, H, LAY, MIRRORS_ON, RANKS, STUFF, STUMPS, W, dotAt, heightOf, inRow, isFloor } from '../src/art/pyramid_floor';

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
test('each row of statues has its tall painted wall and its free floor, and no rank, trap, mirror or thing of the floor in it', () => {
  assert.ok(LAY.statues.length >= 2 && LAY.statues.some((s) => s.seats.length === 5));
  for (const s of LAY.statues) {
    assert.ok(s.seats.length >= 3 && s.seats.every((a, i) => a - 1.1 >= s.from && a + 1.1 <= s.to && (i === 0 || a - s.seats[i - 1] >= 2.8)), `${s.name}: their seats`);
    for (let a = s.from; a < s.to; a++) {
      const at = (d: number): [number, number] => (s.wall === 'y' ? [a, s.at + d] : [s.at + d, a]);
      assert.equal(heightOf(...at(-1)), TALL, `${s.name}: the wall at ${a}`);
      for (let d = 0; d < s.deep + s.free; d++) assert.ok(isFloor(...at(d)), `${s.name}: no floor at ${at(d)}`);
    }
  }
  const clear = (x: number, y: number, what: string): void => assert.ok(!inRow(LAY.statues, x, y, true), `${what} at ${x},${y}`);
  for (const [x, y] of [...STUMPS, ...LAY.jars, ...LAY.chests]) clear(x, y, 'a thing');
  for (const m of MIRRORS_ON) clear(m.x, m.y, 'a mirror');
  for (const b of LAY.blades) clear(b.x, b.y, 'a blade');
  for (const p of LAY.plates) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) clear(x, y, 'a plate');
  for (const f of FIGURES_ON) if (f.pack) assert.ok(!inRow(LAY.statues, ...(f.wall === 'y' ? [f.along, f.at + 0.75] as const : [f.at + 0.75, f.along] as const)), `${f.pack} steps down into a statue`);
  // (nor does the sun, set right, go through where they sit)
  for (const m of MIRRORS_ON) {
    const [a, b] = m.outs[m.right];
    // (to the next mirror, or the wall)
    for (let t = 0; !MIRRORS_ON.some((q) => q !== m && Math.hypot(m.x + a * t - q.x, m.y + b * t - q.y) < 0.3) && isFloor(Math.floor(m.x + a * t), Math.floor(m.y + b * t)); t += 0.2) assert.ok(!inRow(LAY.statues, m.x + a * t, m.y + b * t), `the sun from ${m.x},${m.y}`);
  }
  // (nor does his way go through where they sit)
  LAY.way.slice(1).forEach(([x, y], i) => { const [a, b] = LAY.way[i]; for (let t = 0; t <= 1; t += 0.01) assert.ok(!inRow(LAY.statues, a + (x - a) * t, b + (y - b) * t), `the way at ${x},${y}`); });
});
test('the first mirror\'s first notch throws the sun through a pack that waits', () => {
  const m = MIRRORS_ON[0], p = LAY.packs.find((q) => q[0] === LAY.bait)!;
  const i = (m.start + 1) % m.outs.length, [a, b] = m.outs[i];
  assert.notEqual(i, m.right);
  const along = (p[1] - m.x) * a + (p[2] - m.y) * b, off = Math.abs((p[1] - m.x) * b - (p[2] - m.y) * a);
  assert.ok(along > 6 && off < 0.8, `${along.toFixed(1)} along it, ${off.toFixed(1)} off it`);
  for (let t = 0.5; t < along; t += 0.25) assert.ok(isFloor(Math.floor(m.x + a * t), Math.floor(m.y + b * t)), 'a wall between');
});
