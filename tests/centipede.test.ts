// FLOOR 7'S CLIFF CRAWLER REDRAWN AS A GIANT CENTIPEDE (src/art/centipede.ts; behind CENTIPEDE_ON, off), measured in every frame
// before he sees it (his art rulebook, how art is made 11: “Hard limits, measured”): every segment and every bone its own length in
// every frame (nothing stretches); every joint within what a real one does; every foot that bears weight on the rock and still;
// nothing below the rock; its fangs closing exactly on the target (the hero's shin) on the frame the game shows at its blow; the
// strike itself two frames; the stand never still; truly turned four ways (Monsters 9), never one side's picture flipped; nothing
// cyan; crisp.
//   run: node node_modules/tsx/dist/cli.mjs --test tests/centipede.test.ts

// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';

import { Px } from '../src/engine/px';
import {
  ANT,
  CENTIPEDE_ON,
  CLAW,
  CP_SIDES,
  CP_STAND,
  CP_STRIKE,
  FORC,
  LIMITS,
  POSES,
  SEG_LEN,
  SHIN,
  TARGET,
  THIGH,
  TRAIL,
  biteOf,
  cpPainted,
  legAngles,
  measure,
  poseOf,
  sculptCentipede,
} from '../src/art/centipede';
import { primLow } from '../src/dev/sculpt';
import type { V3 } from '../src/art/skeleton';

const test = nodeTest as (name: string, fn: () => void) => void;
const assert = nodeAssert as { ok(v: unknown, msg?: string): void; equal(a: unknown, b: unknown, msg?: string): void };

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const dist = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = 180 / Math.PI;
const STRIKE_N = Math.round(CP_STRIKE.long * CP_STRIKE.fps) + 1;
const LISTS: [string, number, number][] = [
  ['stand', CP_STAND.frames, CP_STAND.fps],
  ['attack', STRIKE_N, CP_STRIKE.fps],
];
const each = (fn: (which: string, i: number, t: number) => void): void => {
  for (const [w, n, fps] of LISTS) for (let i = 0; i < n; i++) fn(w, i, i / fps);
};

test("the switch is off: the game's crawler is as it was", () => {
  assert.equal(CENTIPEDE_ON.on, false);
});

test('nothing stretches: every segment and every bone its own length, every frame', () => {
  each((w, i, t) => {
    const m = measure(poseOf(w, t));
    m.segLens.forEach((l, k) => assert.ok(Math.abs(l - SEG_LEN[k]) < 1e-6, `${w} ${i}: segment ${k} ${l}`));
    m.legs.forEach((b, k) => {
      assert.ok(b.short === 0, `${w} ${i}: leg ${k} out of reach by ${b.short.toFixed(2)}`);
      assert.ok(Math.abs(dist(b.hip, b.knee) - THIGH) < 1e-6, `${w} ${i}: leg ${k} thigh`);
      assert.ok(Math.abs(dist(b.knee, b.ankle) - SHIN) < 1e-6, `${w} ${i}: leg ${k} shin`);
      assert.ok(Math.abs(dist(b.ankle, b.toe) - CLAW) < 1e-6, `${w} ${i}: leg ${k} claw`);
    });
    for (const q of m.trails) q.slice(1).forEach((p, n) => assert.ok(Math.abs(dist(q[n], p) - TRAIL[n]) < 1e-6, `${w} ${i}: trailing leg bone ${n}`));
    for (const q of m.fangs) q.slice(1).forEach((p, n) => assert.ok(Math.abs(dist(q[n], p) - FORC[n]) < 1e-6, `${w} ${i}: fang bone ${n}`));
    for (const q of m.ants) q.slice(1).forEach((p, n) => assert.ok(Math.abs(dist(q[n], p) - ANT[n]) < 1e-6, `${w} ${i}: antenna link ${n}`));
  });
});

test('every joint bends only as a real one does, within its limits, every frame', () => {
  each((w, i, t) => {
    const m = measure(poseOf(w, t));
    m.yawBends.forEach((b, k) => assert.ok(b <= LIMITS.yawBend + 1e-9, `${w} ${i}: body joint ${k} bent ${(b * D).toFixed(1)} side to side`));
    m.pitchBends.forEach((b, k) => assert.ok(b <= LIMITS.pitchBend + 1e-9, `${w} ${i}: body joint ${k} bent ${(b * D).toFixed(1)} up and down`));
    m.legs.forEach((b, k) => {
      const a = legAngles(b);
      assert.ok(a.knee >= LIMITS.kneeMin && a.knee <= LIMITS.kneeMax, `${w} ${i}: leg ${k} knee ${(a.knee * D).toFixed(1)}`);
      assert.ok(a.thigh >= LIMITS.thighMin && a.thigh <= LIMITS.thighMax, `${w} ${i}: leg ${k} thigh ${(a.thigh * D).toFixed(1)}`);
      // (a knee bends up, never down through the rock or under its hip)
      assert.ok(b.knee[2] >= Math.min(b.hip[2], b.ankle[2]) - 1e-6, `${w} ${i}: leg ${k} knee below its hip and ankle`);
    });
  });
});

test('its feet grip the rock: a foot bearing weight is on the rock and does not slide; at its stand a foot lifts only to grip again where it was', () => {
  for (const [w, n, fps] of LISTS) {
    let last = poseOf(w, 0);
    const first = last;
    for (let i = 0; i <= n; i++) {
      const P = poseOf(w, (i % n) / fps);
      P.feet.forEach((f, k) => {
        assert.ok(f[2] >= -1e-9, `${w} ${i}: foot ${k} under the rock`);
        if (P.planted[k] && last.planted[k]) assert.ok(Math.hypot(f[0] - last.feet[k][0], f[1] - last.feet[k][1]) < 1e-6, `${w} ${i}: foot ${k} slid`);
        if (w === 'stand') assert.ok(Math.hypot(f[0] - first.feet[k][0], f[1] - first.feet[k][1]) < 1e-6, `stand ${i}: foot ${k} left its spot`);
      });
      last = P;
    }
  }
  // (its weight is always borne: at its stand most of its feet are down; in its strike, with its front reared and one side stepping
  // as it lunges, the other side's back legs grip, eight and more)
  each((w, i, t) => {
    const P = poseOf(w, t);
    const n = P.planted.filter(Boolean).length;
    assert.ok(n >= (w === 'stand' ? P.planted.length * 0.6 : 8), `${w} ${i}: only ${n} feet on the rock`);
  });
});

test('nothing of it below the rock, in any frame', () => {
  each((w, i, t) => {
    const { sc } = sculptCentipede(poseOf(w, t));
    for (const p of sc.prims) assert.ok(primLow(p) >= -0.35, `${w} ${i}: ${p.piece} reaches ${primLow(p).toFixed(2)} below the rock`);
  });
});

test("THE BITE: its fangs close on the target (the hero's shin) on the frame the game shows at its blow, and hold there", () => {
  const at = Math.floor(CP_STRIKE.hit * CP_STRIKE.fps + 1e-9);
  assert.equal(at, 11);
  const P = poseOf('attack', at / CP_STRIKE.fps);
  assert.ok(dist(biteOf(P), TARGET) < 0.5, `bite ${biteOf(P).map((v) => v.toFixed(2))} target ${TARGET}`);
  assert.ok(P.fang <= 0.01, 'its fangs shut');
  // (held through its grip and shake: within a length of the target)
  for (let i = at; i / CP_STRIKE.fps < POSES.holdOn; i++) assert.ok(dist(biteOf(poseOf('attack', i / CP_STRIKE.fps)), TARGET) < 1, `hold-on ${i}`);
});

test('BIG WIND-UP, LIGHTNING STRIKE: reared and held high; down onto the target in two frames', () => {
  // (the hold: its head up at the knight's waist (30), its fangs wide, for three frames and more)
  let held = 0;
  for (let i = 0; i < STRIKE_N; i++) {
    const P = poseOf('attack', i / CP_STRIKE.fps);
    if (measure(P).joints[0][2] > 26 && P.fang > 0.85) held++;
  }
  assert.ok(held >= 3, `held high ${held} frames`);
  // (from the last frame it is held high to the bite: two frames between)
  const fr = (i: number): number => measure(poseOf('attack', i / CP_STRIKE.fps)).joints[0][2];
  assert.ok(fr(9) > 26, 'still high at frame 9');
  assert.ok(fr(10) < fr(9) - 5 && fr(10) > fr(11) + 5, 'frame 10 between: the strike');
  assert.ok(fr(11) < 8, 'down on the bite at frame 11');
});

test('its stand is never still, and its strike comes back to it', () => {
  for (let i = 0; i < CP_STAND.frames; i++) {
    const a = poseOf('stand', i / CP_STAND.fps);
    const b = poseOf('stand', ((i + 1) % CP_STAND.frames) / CP_STAND.fps);
    const moved = Math.max(...a.feet.map((f, k) => dist(f, b.feet[k])), ...measure(a).joints.map((j, k) => dist(j, measure(b).joints[k])));
    assert.ok(moved > 0.3, `stand ${i} to ${i + 1}: moved only ${moved.toFixed(2)}`);
  }
  // (its strike's last frame is its stand at rest: every joint and every foot within a length and a half of the stand's first)
  const end = poseOf('attack', CP_STRIKE.long);
  const st = poseOf('stand', 0);
  measure(end).joints.forEach((j, k) => assert.ok(dist(j, measure(st).joints[k]) < 1.5, `joint ${k} jumps going back to its stand`));
  end.feet.forEach((f, k) => assert.ok(dist(f, st.feet[k]) < 2.5, `foot ${k} jumps going back to its stand`));
});

test('truly turned four ways, never flipped; nothing cyan; crisp; nothing cut off', () => {
  for (const [w, frames] of [['stand', [0, 5]], ['attack', [0, 7, 10, 11, 13, 20]]] as const) {
    for (const i of frames) {
      const pics = CP_SIDES.map((_, v) => cpPainted(w, i, v).px);
      pics.forEach((px, v) => {
        let n = 0;
        for (let k = 0; k < px.d.length; k += 4) {
          const [r, g, b, a] = [px.d[k], px.d[k + 1], px.d[k + 2], px.d[k + 3]];
          if (!a) continue;
          n++;
          assert.ok(!(g > 150 && b > 150 && r < 110), `${w} ${i} side ${v}: a cyan pixel`);
        }
        assert.ok(n > 300, `${w} ${i} side ${v}: painted`);
        // (nothing at its canvas's edge)
        for (let x = 0; x < px.w; x++) assert.ok(px.d[(x) * 4 + 3] === 0 && px.d[((px.h - 1) * px.w + x) * 4 + 3] === 0, `${w} ${i} side ${v}: cut off at the top or bottom`);
        for (let y = 0; y < px.h; y++) assert.ok(px.d[y * px.w * 4 + 3] === 0 && px.d[(y * px.w + px.w - 1) * 4 + 3] === 0, `${w} ${i} side ${v}: cut off at a side`);
      });
      // (the toward-left side is not the toward-right side flipped, nor the away sides each other's)
      for (const [a, b] of [[0, 2], [1, 3]]) {
        const A = pics[a];
        const B = pics[b];
        let same = 0;
        let all = 0;
        const ax = 104;
        for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
          const xm = 2 * ax - x;
          if (xm < 0 || xm >= B.w) continue;
          const ia = (y * A.w + x) * 4;
          const ib = (y * B.w + xm) * 4;
          if (!A.d[ia + 3] && !B.d[ib + 3]) continue;
          all++;
          if (A.d[ia] === B.d[ib] && A.d[ia + 1] === B.d[ib + 1] && A.d[ia + 2] === B.d[ib + 2] && A.d[ia + 3] === B.d[ib + 3]) same++;
        }
        assert.ok(same / all < 0.8, `${w} ${i}: side ${b} is side ${a} flipped (${((100 * same) / all).toFixed(0)}% the same)`);
      }
    }
  }
});
