import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SIGHT, TALL } from '../src/art/pyramid';
// (one laying a run: WS_PYRAMID=0, 1, 2)
import { FIGURES_ON, H, LAY, MIRRORS_ON, PAINTINGS, PATCHES, PIERS, RANKS, RUNS, STUFF, STUMPS, W, dotAt, heightOf, inRow, isFloor } from '../src/art/pyramid_floor';
import * as F from '../src/art/pyramid_floor';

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
test('each rank on the walls is whole, no two in it alike; no painting comes twice, none runs into another, a pier or a rank', () => {
  for (const r of RANKS) assert.equal(FIGURES_ON.filter((f) => f.pack === r.pack).length, r.n, r.pack);
  assert.ok(FIGURES_ON.every((f) => f.k.startsWith('guard') === RANKS.some((r) => r.pack === f.pack)));
  for (const r of RANKS) { const l = FIGURES_ON.filter((f) => f.pack === r.pack).map((f) => f.k); assert.equal(new Set(l).size, l.length, r.pack); }
  assert.equal(new Set(PAINTINGS.map((p) => p.s.split('_')[0])).size, PAINTINGS.length);
  // (about half of the walls and no more is painted, the guards counted)
  assert.ok(PATCHES.reduce((n, p) => n + Math.max(0, p.to - p.from), 0) < 0.54 * RUNS.reduce((n, r) => n + r.to - r.from, 0), 'too much paint');
  for (const p of PAINTINGS) {
    const same = (q: { wall: string; at: number }): boolean => q.wall === p.wall && q.at === p.at;
    const to = p.from + p.wide;
    if (p.mode !== 'door' || p.s === 'waiting') assert.ok(RUNS.some((q) => same(q) && q.from <= p.from && q.to >= to), `${p.s}: no wall`);
    for (const q of PAINTINGS) if (q !== p && same(q) && q.up === p.up) assert.ok(q.from > to || q.from + q.wide < p.from, `${p.s} and ${q.s}`);
    for (const f of FIGURES_ON) if (same(f)) assert.ok(f.along < p.from - 1 || f.along > to + 1, `${p.s} and ${f.pack}`);
    for (const q of PIERS) if (same(q)) assert.ok(q.along < p.from - 0.45 || q.along > to + 0.45, `${p.s}: a pier`);
    for (const q of LAY.statues) if (same(q)) assert.ok(q.to < p.from || q.from > to, `${p.s} behind the kings`);
  }
});
test('every stuff has a number under the dark\'s, and the mirrors stand on the floor', () => {
  assert.ok(STUFF.length < 31);
  for (const m of MIRRORS_ON) assert.ok(isFloor(Math.floor(m.x), Math.floor(m.y)));
});
test('each row of statues has its tall painted wall and its free floor, and no rank, trap, mirror or thing of the floor in it', () => {
  assert.ok(LAY.statues.length >= 2 && LAY.statues.some((s) => s.kings.length === 5));
  for (const s of LAY.statues) {
const k = s.kings.map((q) => q.along);
    assert.ok(k.length >= 3 && k.every((a, i) => a - 1.1 >= s.from && a + 1.1 <= s.to && (i === 0 || a - k[i - 1] >= 2.8)), `${s.name}: their seats`);
    // (no two alike side by side, and one of them fallen or missing)
    assert.ok(s.kings.every((q, i) => i === 0 || q.who !== s.kings[i - 1].who) && s.kings.some((q) => ['empty', 'fallen', 'gone'].includes(q.who)), `${s.name}: who they are`);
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

test('the painted river: the crocodile swims in whole water with no trap in it, and every school of fish stands in paint', () => {
  const [ax, ay, bx, by] = F.FLOW.croc;
  assert.ok(Math.hypot(bx - ax, by - ay) > 12);
  for (let k = 0; k <= 26; k++) {
    const x = ax + ((bx - ax) * k) / 26, y = ay + ((by - ay) * k) / 26;
    assert.ok(F.FLOW.water(x, y), `no water at ${x}, ${y}`);
    assert.ok(F.PLATES.every((p) => x < p.x - 0.5 || x > p.x + p.w + 0.5 || y < p.y || y > p.y + p.h) && F.BLADES.every((b) => Math.hypot(b.x - x, b.y - y) > 1));
  }
  assert.ok(F.FLOW.schools.length > 40);
  for (const [x, y] of F.FLOW.schools) assert.ok(F.FLOW.water(x, y));
});
