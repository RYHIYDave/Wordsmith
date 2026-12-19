// THE BRUTE REDRAWN (art/brute2_sculpt.ts, art/brute2_moves.ts): the hard limits of How art is made 11, measured on every frame of
// every move he has, before he is shown: his arms never stretched, his wrists never past what a real wrist does, the club never turned
// in his fist on its own (his words, 11 Dec 2026: “to attack he has to rotate his wrist a full 180 which is just not realistic enough.
// It doesn’t work”), his feet never sliding on the floor; his four sides each truly painted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARM_FORE, ARM_UP, GRIP_ANGLE, WRIST_COCK, WRIST_SNAP, clubInto, foreOf, gripOf, jointsOf, kiltTongues, trunkOf } from '../src/art/brute2_sculpt';
import type { BrPose } from '../src/art/brute2_sculpt';
import { BR_CLIPS, CH_CLIPS, GD_CLIPS, poseAt } from '../src/art/brute2_moves';
import type { BrClip } from '../src/art/brute2_moves';
import { cross, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
// (his clips, and the brutes' leader's)
const CLIPS: Record<string, BrClip> = { ...BR_CLIPS };
for (const [k, c] of Object.entries(CH_CLIPS)) CLIPS[`chief ${k}`] = c;
// (and the red troll's: art/brute2_moves.ts GD_CLIPS)
for (const [k, c] of Object.entries(GD_CLIPS)) CLIPS[`guard ${k}`] = c;
const frames = (name: string): { i: number; q: BrPose }[] => {
  const c = CLIPS[name];
  return Array.from({ length: c.frames }, (_, i) => ({ i, q: poseAt(c, i / c.fps) }));
};

for (const name of Object.keys(CLIPS)) {
  test(`brute2 ${name}: every arm its own length, never stretched`, () => {
    for (const { i, q } of frames(name)) {
      const J = jointsOf(q);
      for (const s of [1, -1] as const) {
        const { top, elbow, fist, wrist } = J.arm[s];
        assert.ok(Math.abs(len(sub(elbow, top)) - ARM_UP) < 0.3, `${name} ${i}: upper arm ${len(sub(elbow, top)).toFixed(2)}`);
        assert.ok(Math.abs(len(sub(fist, elbow)) - ARM_FORE) < 0.3, `${name} ${i}: forearm ${len(sub(fist, elbow)).toFixed(2)}`);
        assert.ok(len(sub(fist, wrist)) > 0, `${name} ${i}: a hand`);
      }
    }
  });
  test(`brute2 ${name}: the club held as a fist holds a haft, his wrists cocking and snapping no further than a real wrist`, () => {
    for (const { i, q } of frames(name)) {
      // (his hand empty, the club let go as he dies)
      if (q.dropped) continue;
      const A = gripOf(foreOf(q), q.club).A - GRIP_ANGLE;
      assert.ok(A >= -WRIST_SNAP - 1 && A <= WRIST_COCK + 1, `${name} ${i}: his right wrist at ${A.toFixed(0)}`);
      if (q.twoHand >= 0.5) {
        const L = jointsOf(q).arm[1];
        const AL = gripOf(norm(sub(L.fist, L.elbow)), q.club).A - GRIP_ANGLE;
        assert.ok(AL >= -WRIST_SNAP - 1 && AL <= WRIST_COCK + 1, `${name} ${i}: his left wrist at ${AL.toFixed(0)}`);
      }
    }
  });
  test(`brute2 ${name}: the club never turned in his fist on its own (the back of his hand turns no more than 60 degrees a frame)`, () => {
    let prev: V3 | null = null;
    for (const { i, q } of frames(name)) {
      if (q.dropped) {
        prev = null;
        continue;
      }
      const J = jointsOf(q).arm[-1];
      const cl = norm(q.club);
      const fa = norm(sub(J.fist, J.elbow));
      const ax = norm(sub(fa, cl.map((v) => v * dot(fa, cl)) as unknown as V3));
      const T = trunkOf(q);
      const o = T([0, 0, 0]);
      const back = norm(cross(cl, ax));
      const loc: V3 = [dot(back, sub(T([1, 0, 0]), o)), dot(back, sub(T([0, 1, 0]), o)), dot(back, sub(T([0, 0, 1]), o))];
      if (prev) {
        const a = (Math.acos(Math.max(-1, Math.min(1, dot(prev, loc)))) * 180) / Math.PI;
        assert.ok(a <= 60, `${name} ${i}: the back of his hand turned ${a.toFixed(0)} in a frame`);
      }
      prev = loc;
    }
  });
  test(`brute2 ${name}: the club never through his body or his head (but in a strike's flash, its two smeared frames)`, () => {
    const c = CLIPS[name];
    for (const { i, q } of frames(name)) {
      const t = i / c.fps;
      if ((c.strikes ?? []).some(([a, b]) => t >= a - 1e-6 && t <= b + 0.034)) continue;
      const d = clubInto(q);
      // (its haft's skin grazing him, no more: 3.5 of the haft's own 2.6 round)
      assert.ok(d <= 3.5, `${name} ${i}: the club ${d.toFixed(1)} into him`);
    }
  });
  test(`brute2 ${name}: his feet grip the floor (a foot on it does not slide)`, () => {
    let prev: BrPose | null = null;
    for (const { i, q } of frames(name)) {
      if (prev) {
        for (const k of ['footL', 'footR'] as const) {
          const a = prev[k];
          const b = q[k];
          const c = CLIPS[name];
          // (but where he skids, pulling up from his rush)
          const skid = (c.skids ?? []).some(([s0, s1]) => i / c.fps >= s0 && (i - 1) / c.fps <= s1);
          if (a[2] <= 4.05 && b[2] <= 4.05 && !skid) {
            // (on the floor both frames, the ground the game carries him over taken off already: it must not have moved)
            const by = c.carry ? c.carry(i / c.fps) - c.carry((i - 1) / c.fps) : 0;
            const moved = Math.hypot(b[0] - a[0] + by, b[1] - a[1]);
            assert.ok(moved < 0.6, `${name} ${i}: ${k} slid ${moved.toFixed(2)}`);
          }
        }
      }
      prev = q;
    }
  });
  test(`brute2 ${name}: the mended loin-hide never through his legs (every tongue clear of each thigh and shin)`, () => {
    for (const { i, q } of frames(name)) {
      const into = kiltTongues(q).into;
      assert.ok(into <= 0.05, `${name} ${i}: a tongue of the hide ${into.toFixed(2)} into a leg`);
    }
  });
  // (the dispatcher's look at 0db5fea1: no tongue pops in or out, jumps, or changes length sharply from one frame to the next)
  test(`brute2 ${name}: the mended hide's tongues never pop in or out or jump from frame to frame`, () => {
    let prev: Map<number, number> | null = null;
    for (const { i, q } of frames(name)) {
      const now = new Map(kiltTongues(q).tongues.map((g) => [g.k, g.long] as [number, number]));
      if (prev) for (const k of new Set([...prev.keys(), ...now.keys()])) {
        const a = prev.get(k);
        const b = now.get(k);
        assert.ok(a !== undefined && b !== undefined, `${name} ${i}: tongue ${k} ${a === undefined ? 'popped in' : 'popped out'}`);
        // (a guard for the type checker only: the assert above has already stopped the test where either is missing)
        if (a === undefined || b === undefined) continue;
        assert.ok(Math.abs(a - b) <= 2.5, `${name} ${i}: tongue ${k} hangs ${a.toFixed(1)} then ${b.toFixed(1)}`);
      }
      prev = now;
    }
  });
  // (the dispatcher's look of 18 Dec 2026 from behind: the tongues only at one hip, the rump bare. A hide round his waist goes all
  // the way round: at stand and walk, tongues hang right across his rump from hip to hip, as many as across his front, on him)
  if (/(^|\s)(idle|walk)$/.test(name)) test(`brute2 ${name}: the mended hide hangs right across his rump, hip to hip`, () => {
    for (const { i, q } of frames(name)) {
      const t = kiltTongues(q).tongues;
      // (the twelve round him: 3 to 8 behind him, the rest before)
      const back = t.filter((g) => g.k >= 3 && g.k <= 8);
      const front = t.filter((g) => g.k < 3 || g.k > 8);
      assert.ok(back.length >= 5 && back.length >= front.length - 1, `${name} ${i}: ${back.length} tongues behind, ${front.length} before`);
      const ys = back.map((g) => g.top[1]);
      assert.ok(Math.min(...ys) < -8 && Math.max(...ys) > 8, `${name} ${i}: behind only from ${Math.min(...ys).toFixed(1)} to ${Math.max(...ys).toFixed(1)} across`);
      for (const g of back) assert.ok(g.long >= 8, `${name} ${i}: tongue ${g.k} behind only ${g.long.toFixed(1)} long`);
    }
  });
}
