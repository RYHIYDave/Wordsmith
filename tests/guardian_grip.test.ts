// THE RED TROLL'S HANDS ON HIS CLUB, EVERY CLIP, EVERY FRAME (the main chat's fault C of 19 Dec 2026: on the slam of 37a86b07f his
// left hand held nothing, and his right fist was asked beyond his reach and clamped without a word).
//
// On every frame on which both his hands are on the club (twoHand 0.99 or more):
//   - his left fist is where the pose asks it (jointsOf against leftFist): 0.5 or less short;
//   - it is on the haft's line (clubOf): 0.5 or less off it;
//   - its middle is at least 3.3 up the haft from its end (his right fist `grip` up it, the left APART below: grip 11.5, as the
//     brutes hold theirs).
// And on every frame of his slam his right fist is where the pose asks it: 1.0 or less short through the lift and the hold (frames 1
// to 23), and nowhere more than 4.4.
// THE BAR, what is in the game today, measured the same way (19 Dec 2026): the troll brute's attack (BR_CLIPS.attack, its 30 frames
// with both hands on the club): his left fist 0.38 short at most, 0.33 off the haft at most, 3.32 up it at least; his right fist 4.41
// short at most. The chieftain's (CH_CLIPS.attack, 22 frames): 0.00, 0.05, 3.32; his right fist 3.53 at most.
// (On frames where twoHand is between 0 and 1 his left hand is on its way to the haft: no bar.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clubOf, jointsOf, leftFist } from '../src/art/brute2_sculpt';
import { GD_CLIPS, gdSwing, poseAt } from '../src/art/brute2_moves';
import type { BrClip } from '../src/art/brute2_moves';

const sub = (a: readonly number[], b: readonly number[]): number[] => a.map((v, i) => v - b[i]);
const add = (a: readonly number[], b: readonly number[]): number[] => a.map((v, i) => v + b[i]);
const dot = (a: readonly number[], b: readonly number[]): number => a.reduce((s, v, i) => s + v * b[i], 0);
const len = (a: readonly number[]): number => Math.hypot(...a);
const CLIPS: [string, BrClip][] = [...Object.entries(GD_CLIPS), ['swing at strength 2', gdSwing(2)], ['swing at strength 3', gdSwing(3)]];

for (const [name, c] of CLIPS) {
  const n = c.loop ? Math.round(c.long * c.fps) : c.frames;
  test(`the red troll's ${name}: with both hands on the club, his left fist on the haft where it is asked, 3.3 up it or more`, () => {
    for (let i = 0; i < n; i++) {
      const q = poseAt(c, i / c.fps);
      if (q.twoHand < 0.99 || q.dropped) continue;
      const J = jointsOf(q);
      const C = clubOf(q);
      const got = J.arm[1].fist;
      const short = len(sub(add(leftFist(q), q.hip), got));
      const v = sub(got, C.end);
      const along = dot(v, C.dir);
      const off = len(sub(v, C.dir.map((x) => x * along)));
      assert.ok(short <= 0.5, `${name} frame ${i}: his left fist ${short.toFixed(2)} short of where it is asked`);
      assert.ok(off <= 0.5, `${name} frame ${i}: his left fist ${off.toFixed(2)} off the haft`);
      assert.ok(along >= 3.3, `${name} frame ${i}: his left fist ${along.toFixed(2)} up the haft (3.3 at least)`);
    }
  });
}
test("the red troll's slam: his right fist where it is asked (1.0 or less through the lift and the hold, 4.4 at most anywhere)", () => {
  const c = GD_CLIPS.attack;
  for (let i = 0; i < c.frames; i++) {
    const q = poseAt(c, i / c.fps);
    const short = len(sub(add(q.handR, q.hip), jointsOf(q).arm[-1].fist));
    const most = i >= 1 && i <= 23 ? 1.0 : 4.4;
    assert.ok(short <= most, `slam frame ${i}: his right fist ${short.toFixed(2)} short of where it is asked (${most} at most)`);
  }
});

// HIS LEFT HAND JOINING THE CLUB IN THE SLAM (the main chat's of 19 Dec 2026, from the second checker's look at d5d73a5fa: on frame 9
// his closed fist hung 9.9 off the haft's line at twoHand 0.60). THE BAR, the live trolls' own joining frames measured the same way:
// the brute's attack twoHand 0.48 -> 6.7 off, 0.56 -> 5.5, 0.76 -> 2.0, 0.96 -> 0.3, 1.00 -> 0.0; the chieftain's 0.44 -> 1.9,
// 0.56 -> 4.1, 0.60 -> 5.0, 0.69 -> 3.1, 0.77 -> 1.8, 0.86 -> 0.9, 0.94 -> 0.3. So: at twoHand 0.45 or more his left fist is 6.7 or
// less off the haft's line; 0.75 or more, 2.0 or less; 0.94 or more, 0.3 or less. And it comes in ONE steady motion: from the last
// frame his hand is at his side (twoHand 0) to the first it grips (0.99), twoHand never falls and the fist never gets further off the
// haft's line than the frame before (a hundredth's slack for the sum).
test("the red troll's slam: his left hand comes to the haft in one steady motion, never a closed fist hanging beside it", () => {
  const c = GD_CLIPS.attack;
  const at = (i: number): { th: number; off: number } => {
    const q = poseAt(c, i / c.fps);
    const C = clubOf(q);
    const v = sub(jointsOf(q).arm[1].fist, C.end);
    const along = dot(v, C.dir);
    return { th: q.twoHand, off: len(sub(v, C.dir.map((x) => x * along))) };
  };
  let side = -1;
  let grip = -1;
  for (let i = 0; i < c.frames; i++) {
    const { th, off } = at(i);
    if (grip < 0 && th <= 0) side = i;
    if (grip < 0 && th >= 0.99) grip = i;
    const most = th >= 0.94 ? 0.3 : th >= 0.75 ? 2.0 : th >= 0.45 ? 6.7 : Infinity;
    assert.ok(off <= most, `slam frame ${i}: his left fist ${off.toFixed(2)} off the haft's line at twoHand ${th.toFixed(2)} (${most} at most)`);
  }
  assert.ok(side >= 0 && grip > side, `slam: his hand leaves his side (frame ${side}) before it grips (frame ${grip})`);
  for (let i = side + 1; i <= grip; i++) {
    const a = at(i - 1);
    const b = at(i);
    assert.ok(b.th >= a.th - 1e-9, `slam frame ${i}: twoHand steps back, ${a.th.toFixed(2)} -> ${b.th.toFixed(2)}`);
    assert.ok(b.off <= a.off + 0.01, `slam frame ${i}: his left fist further off the haft's line, ${a.off.toFixed(2)} -> ${b.off.toFixed(2)}`);
  }
});
