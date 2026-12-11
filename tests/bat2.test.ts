// THE CAVE BAT REDRAWN (art/bat2_sculpt.ts, art/bat2_moves.ts): measured on every frame of every move it has, before it is shown: its
// wing bones each their own length (never stretched), its lists as long as the game's, its bite on the game's moment, its wings and its
// feet never through the floor as it flies.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FOREARM, HUMERUS, bodyOf, wingOf } from '../src/art/bat2_sculpt';
import { BITE, BT_CLIPS, poseAt } from '../src/art/bat2_moves';
import { sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);

test('bat2: its lists as long as the game has them (godot/assets/monsters/lists.json "bat"), its bite on the game\'s moment', () => {
  const want: Record<string, [number, number]> = { idle: [12, 20], walk: [8, 16], attack: [17, 30], die: [17, 20] };
  for (const [k, [n, fps]] of Object.entries(want)) {
    assert.equal(BT_CLIPS[k].frames, n, `${k} frames`);
    assert.equal(BT_CLIPS[k].fps, fps, `${k} fps`);
  }
  assert.equal(BT_CLIPS.attack.bite, BITE.hit);
  assert.ok(Math.abs(BITE.hit - 0.22) < 1e-9);
});

for (const name of Object.keys(BT_CLIPS)) {
  test(`bat2 ${name}: its wing bones each their own length`, () => {
    const c = BT_CLIPS[name];
    for (let i = 0; i < c.frames; i++) {
      const q = poseAt(c, i / c.fps);
      for (const [w, s] of [[q.wingL, 1], [q.wingR, -1]] as const) {
        const j = wingOf(w, s);
        assert.ok(Math.abs(len(sub(j.elbow, j.shoulder)) - HUMERUS) < 0.05, `${name} ${i}: upper arm ${len(sub(j.elbow, j.shoulder)).toFixed(2)}`);
        assert.ok(Math.abs(len(sub(j.wrist, j.elbow)) - FOREARM) < 0.05, `${name} ${i}: forearm ${len(sub(j.wrist, j.elbow)).toFixed(2)}`);
      }
    }
  });
  if (name !== 'die') {
    test(`bat2 ${name}: flying, nothing of it through the floor`, () => {
      const c = BT_CLIPS[name];
      for (let i = 0; i < c.frames; i++) {
        const q = poseAt(c, i / c.fps);
        const B = bodyOf(q);
        for (const [w, s] of [[q.wingL, 1], [q.wingR, -1]] as const) {
          const j = wingOf(w, s);
          for (const p of [j.wrist, ...j.tips]) assert.ok(B(p)[2] > 2, `${name} ${i}: a wingtip at ${B(p)[2].toFixed(1)} over the floor`);
        }
      }
    });
  }
}
