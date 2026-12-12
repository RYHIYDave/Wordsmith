// THE BOG LEECH REDRAWN (art/leech2_sculpt.ts, art/leech2_moves.ts): measured before it is shown: its lists as long as the game's; its
// mouth on the hero at the game's moment (0.92 tiles before it, as high as his hip, at 0.633 s); its gulp's loop closing (its picture
// at 1.05 s and at 1.233 s the same, so that it loops without a jump for as long as it holds on); its body its own length, never
// stretched past a leech's stretch or squashed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LONG, along } from '../src/art/leech2_sculpt';
import { LATCH, LC_CLIPS, poseAt } from '../src/art/leech2_moves';

const arc = (spine: readonly (readonly number[])[]): number => {
  let L = 0;
  let prev = along(spine as never, 0).p;
  for (let i = 1; i <= 40; i++) {
    const p = along(spine as never, i / 40).p;
    L += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
    prev = p;
  }
  return L;
};

test("leech2: its lists as long as the game has them (godot/assets/monsters/lists.json \"leech\"), its latch on the game's moments", () => {
  const want: Record<string, [number, number]> = { idle: [16, 10], walk: [8, 30], attack: [58, 30], die: [21, 20], reel: [12, 30] };
  for (const [k, [n, fps]] of Object.entries(want)) {
    assert.equal(LC_CLIPS[k].frames, n, `${k} frames`);
    assert.equal(LC_CLIPS[k].fps, fps, `${k} fps`);
  }
  const q = poseAt(LC_CLIPS.attack, LATCH.hit);
  const head = q.spine[q.spine.length - 1];
  assert.ok(Math.abs(head[0] - LATCH.reach) < 1 && Math.abs(head[2] - LATCH.high) < 1, `its mouth at ${head.map((v) => v.toFixed(1)).join(',')}`);
  assert.equal(q.mouth, 0, 'its mouth clamped shut on him');
  const a = poseAt(LC_CLIPS.attack, LATCH.loop[0]);
  const b = poseAt(LC_CLIPS.attack, LATCH.loop[1]);
  a.spine.forEach((p, i) => assert.ok(Math.hypot(p[0] - b.spine[i][0], p[1] - b.spine[i][1], p[2] - b.spine[i][2]) < 0.3, `its gulp's loop closes at spine point ${i}`));
  assert.ok(Math.abs(a.girth - b.girth) < 0.02, "its gulp's loop closes in its girth");
});

for (const name of Object.keys(LC_CLIPS)) {
  test(`leech2 ${name}: its body its own length (stretched no more than a leech stretches)`, () => {
    const c = LC_CLIPS[name];
    for (let i = 0; i < c.frames; i++) {
      const q = poseAt(c, i / c.fps);
      const L = arc(q.spine);
      assert.ok(L > LONG * 0.72 && L < LONG * 1.4, `${name} ${i}: its length ${L.toFixed(1)} (${LONG} at rest)`);
    }
  });
}
