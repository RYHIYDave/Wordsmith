// THE FOG WOLF REDRAWN (art/wolf2_sculpt.ts, art/wolf2_moves.ts, art/wolf2_art.ts): measured before it is shown: its lists as long as
// the game's, its lunge on the game's moments (its spring in the two frames the game carries it through, its snap at 0.633 s); a
// ghostly glide (his pick): its legs never down to the ground; its eyes burning while it lives and out at the last of its death.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spineOf } from '../src/art/wolf2_sculpt';
import { LUNGE, WF_CLIPS, lungeCarry, poseAt } from '../src/art/wolf2_moves';
import { TILE3 } from '../src/art/wolf2_sculpt';

test("wolf2: its lists as long as the game has them (godot/assets/monsters/lists.json \"wolf\"), its lunge on the game's moments", () => {
  const want: Record<string, [number, number]> = { idle: [36, 15], walk: [12, 16], attack: [46, 30], die: [43, 30], reel: [15, 30] };
  for (const [k, [n, fps]] of Object.entries(want)) {
    assert.equal(WF_CLIPS[k].frames, n, `${k} frames`);
    assert.equal(WF_CLIPS[k].fps, fps, `${k} fps`);
  }
  assert.ok(Math.abs(LUNGE.s0 - 17 / 30) < 1e-9 && Math.abs(LUNGE.hit - 19 / 30) < 1e-9);
  assert.ok(Math.abs(lungeCarry(18 / 30) - 2 * TILE3) < 1e-6, 'carried 2 tiles in the first frame');
  assert.ok(Math.abs(lungeCarry(19 / 30) - 4.4 * TILE3) < 1e-6, '4.4 by the second');
  // (its jaws wide in the spring, shut at the snap)
  assert.ok(poseAt(WF_CLIPS.attack, 18 / 30).gape > 0.9 && poseAt(WF_CLIPS.attack, LUNGE.hit).gape < 0.1);
});

for (const name of Object.keys(WF_CLIPS)) {
  test(`wolf2 ${name}: its body hovering, its eyes as they should be`, () => {
    const c = WF_CLIPS[name];
    for (let i = 0; i < c.frames; i++) {
      const q = poseAt(c, i / c.fps);
      const s = spineOf(q);
      assert.ok(s.chest[2] > 12 && s.hips[2] > 12, `${name} ${i}: its body down at ${s.chest[2].toFixed(1)}`);
      if (name !== 'die') assert.ok(q.eyes >= 0.9, `${name} ${i}: its eyes ${q.eyes}`);
    }
    if (name === 'die') assert.equal(poseAt(c, c.long).eyes, 0, 'its eyes out at the last');
  });
}
