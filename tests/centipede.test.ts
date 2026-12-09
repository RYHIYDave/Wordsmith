// FLOOR 7'S CLIFF CRAWLER REDRAWN AS A GIANT CENTIPEDE (src/art/centipede.ts; behind CENTIPEDE_ON, off), measured in every frame
// of every move from every side before he sees it (his art rulebook, how art is made 11: “Hard limits, measured”): every segment
// and every bone its own length (nothing stretches); every joint within what a real one does; every foot that bears weight on the
// rock and carried only as the rock under it is (its walk at the game's own pace, its skitter back as far as the game carries it:
// no foot slides); nothing below the rock; its fangs closing exactly on the target (the hero's shin) on the frame the game shows at
// its blow, from every side, its head beside his legs from the sides toward the eye; the strike itself two frames; the stand never
// still; its strike, reel and leap coming back to its stand; its death still and dark at its end; truly turned four ways (Monsters
// 9), never one side's picture flipped; nothing cyan; crisp.
//   run: node node_modules/tsx/dist/cli.mjs --test tests/centipede.test.ts

// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';

import { Px } from '../src/engine/px';
import {
  ANT,
  BITE_ANGLE,
  CENTIPEDE_ON,
  CHEST_PX,
  CLAW,
  CP_CANVAS,
  CP_DIE,
  CP_HAUL,
  CP_LEAP,
  CP_LISTS,
  CP_RETREAT,
  CP_SIDES,
  CP_STAND,
  CP_STRIKE,
  CP_WALK,
  FORC,
  LIMITS,
  POSES,
  SCALE,
  SEG_LEN,
  SHIN,
  TARGET,
  THIGH,
  TILE_PX,
  TRAIL,
  WALK_V,
  biteAt,
  biteOf,
  cpPainted,
  fpsOf,
  groundOf,
  haulOf,
  legAngles,
  measure,
  poseOf,
  retreatOf,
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
const framesOf = (w: string): number => CP_LISTS.find((l) => l.name === (w === 'stand' ? 'idle' : w))!.frames;
/** Every list, and the sides its pose differs by (the strike's and the leap's bite, and the death's roll, turn with the side seen). */
const LISTS: [string, number[]][] = [
  ['stand', [0]],
  ['walk', [0]],
  ['attack', [0, 1, 2, 3]],
  ['reel', [0]],
  ['die', [0, 2]],
  ['leap', [0, 1, 2, 3]],
  ['climb', [0, 1, 2, 3]],
  ['attackStay', [0, 1, 2, 3]],
];
const each = (fn: (which: string, i: number, t: number, side: number) => void): void => {
  for (const [w, sides] of LISTS) for (const v of sides) for (let i = 0; i < framesOf(w); i++) fn(w, i, i / fpsOf(w), v);
};

test("the switch is off: the game's crawler is as it was", () => {
  assert.equal(CENTIPEDE_ON.on, false);
});

test('nothing stretches: every segment and every bone its own length, every frame', () => {
  each((w, i, t, v) => {
    const m = measure(poseOf(w, t, v));
    m.segLens.forEach((l, k) => assert.ok(Math.abs(l - SEG_LEN[k]) < 1e-6, `${w} ${v} ${i}: segment ${k} ${l}`));
    m.legs.forEach((b, k) => {
      assert.ok(b.short === 0, `${w} ${v} ${i}: leg ${k} out of reach by ${b.short.toFixed(2)}`);
      assert.ok(Math.abs(dist(b.hip, b.knee) - THIGH) < 1e-6, `${w} ${v} ${i}: leg ${k} thigh`);
      assert.ok(Math.abs(dist(b.knee, b.ankle) - SHIN) < 1e-6, `${w} ${v} ${i}: leg ${k} shin`);
      assert.ok(Math.abs(dist(b.ankle, b.toe) - CLAW) < 1e-6, `${w} ${v} ${i}: leg ${k} claw`);
    });
    for (const q of m.trails) q.slice(1).forEach((p, n) => assert.ok(Math.abs(dist(q[n], p) - TRAIL[n]) < 1e-6, `${w} ${v} ${i}: trailing leg bone ${n}`));
    for (const q of m.fangs) q.slice(1).forEach((p, n) => assert.ok(Math.abs(dist(q[n], p) - FORC[n]) < 1e-6, `${w} ${v} ${i}: fang bone ${n}`));
    for (const q of m.ants) q.slice(1).forEach((p, n) => assert.ok(Math.abs(dist(q[n], p) - ANT[n]) < 1e-6, `${w} ${v} ${i}: antenna link ${n}`));
  });
});

test('every joint bends only as a real one does, within its limits, every frame', () => {
  each((w, i, t, v) => {
    const m = measure(poseOf(w, t, v));
    m.bends.forEach((b, k) => assert.ok(b <= LIMITS.bend + 1e-9, `${w} ${v} ${i}: body joint ${k} bent ${(b * D).toFixed(1)}`));
    m.legs.forEach((b, k) => {
      const a = legAngles(b);
      assert.ok(a.knee >= LIMITS.kneeMin && a.knee <= LIMITS.kneeMax, `${w} ${v} ${i}: leg ${k} knee ${(a.knee * D).toFixed(1)}`);
      assert.ok(a.thigh >= LIMITS.thighMin && a.thigh <= LIMITS.thighMax, `${w} ${v} ${i}: leg ${k} thigh ${(a.thigh * D).toFixed(1)}`);
      // (a knee bends up, never down through the rock or under its hip: up as its body is, rolled over dying)
      const up = (p: V3): number => p[0] * b.up[0] + p[1] * b.up[1] + p[2] * b.up[2];
      assert.ok(up(b.knee) >= Math.min(up(b.hip), up(b.ankle)) - 1e-6, `${w} ${v} ${i}: leg ${k} knee below its hip and ankle`);
    });
  });
});

test('its feet grip the rock: a foot bearing weight is on the rock and is carried only as the rock under it is; at its stand a foot lifts only to grip again where it was', () => {
  for (const [w, sides] of LISTS) {
    const n = framesOf(w);
    const loops = w === 'stand' || w === 'walk';
    for (const v of sides) {
      let last = poseOf(w, 0, v);
      const first = last;
      for (let i = 1; i <= (loops ? n : n - 1); i++) {
        const P = poseOf(w, (i % n) / fpsOf(w), v);
        // (how far the rock has been carried under it in this frame: walking, back as fast as it goes; skittering back, forward)
        const g = groundOf(w, i / fpsOf(w)) - groundOf(w, (i - 1) / fpsOf(w));
        P.feet.forEach((f, k) => {
          assert.ok(f[2] >= -1e-9, `${w} ${v} ${i}: foot ${k} under the rock`);
          if (P.planted[k] && last.planted[k]) assert.ok(Math.hypot(f[0] - last.feet[k][0] - g, f[1] - last.feet[k][1]) < 1e-6, `${w} ${v} ${i}: foot ${k} slid`);
          if (w === 'stand') assert.ok(Math.hypot(f[0] - first.feet[k][0], f[1] - first.feet[k][1]) < 1e-6, `stand ${i}: foot ${k} left its spot`);
        });
        last = P;
      }
    }
  }
  // (its weight is always borne: at its stand most of its feet are down; walking, half and more; in its strike and its leap, with its
  // front reared and one side stepping as it lunges, the other side's back legs grip; struck, every foot grips)
  const least: Record<string, number> = { stand: 0.6 * 32, walk: 16, attack: 8, leap: 6, climb: 6, attackStay: 8, reel: 32, die: 0 };
  each((w, i, t, v) => {
    const P = poseOf(w, t, v);
    const n = P.planted.filter(Boolean).length;
    assert.ok(n >= least[w], `${w} ${v} ${i}: only ${n} feet on the rock`);
  });
});

test("ITS WALK: at the game's crawler's pace, its feet gripping and carried back exactly as fast as it goes; a wave of steps from its head back", () => {
  // (the game's pace: 1.4 tiles a second, act1/crawler.gd GAIT; its picture's lengths)
  assert.ok(Math.abs((WALK_V * SCALE) / TILE_PX - 1.4) < 1e-9, 'its pace');
  // (each foot down at least a third of its round and up a third, and every foot steps in a round)
  const n = framesOf('walk');
  const P = Array.from({ length: n }, (_, i) => poseOf('walk', i / CP_WALK.fps));
  for (let k = 0; k < 32; k++) {
    const down = P.filter((p) => p.planted[k]).length;
    assert.ok(down >= n / 3 && down <= n - n / 3, `walk: foot ${k} down ${down} of ${n} frames`);
  }
  // (its legs lift one pair after another from its head back: the pair behind lifts after the pair before it)
  const lifts = (k: number): number => P.findIndex((p, i) => !p.planted[k] && P[(i + n - 1) % n].planted[k]);
  let back = 0;
  for (let pair = 0; pair < 15; pair++) if ((lifts(2 * (pair + 1)) - lifts(2 * pair) + n) % n <= n / 2) back++;
  assert.ok(back >= 12, `walk: the wave runs back from its head (${back} of 15 pairs)`);
  // (its head weaves, side to side)
  const ys = P.map((p) => measure(p).joints[0][1]);
  assert.ok(Math.max(...ys) - Math.min(...ys) > 2, `walk: its head weaves ${(Math.max(...ys) - Math.min(...ys)).toFixed(1)}`);
});

test('nothing of it below the rock, in any frame', () => {
  each((w, i, t, v) => {
    const { sc } = sculptCentipede(poseOf(w, t, v));
    for (const p of sc.prims) assert.ok(primLow(p) >= -0.3 * SCALE, `${w} ${v} ${i}: ${p.piece} reaches ${primLow(p).toFixed(2)} below the rock`);
  });
});

test("THE BITE: its fangs close on the target (the hero's shin) on the frame the game shows at its blow, and hold there; from the sides toward the eye on its near side, its head beside his legs (and drawn over him: act1/crawler.gd over)", () => {
  for (const [w, hit, T] of [['attack', CP_STRIKE.hit, POSES], ['attackStay', CP_STRIKE.hit, POSES], ['leap', CP_LEAP.hit, { holdOn: 0.82 }]] as const) {
    const at = Math.floor(hit * 30 + 1e-9);
    for (let v = 0; v < 4; v++) {
      const P = poseOf(w, at / 30, v);
      // (from the sides toward the eye, on the near side of his shin: biteAt)
      assert.ok(Math.abs(biteAt(v)[0] - TARGET[0]) < 1e-9 && Math.abs(biteAt(v)[1] - TARGET[1]) <= 2 && biteAt(v)[2] === TARGET[2], `${w} ${v}: on his shin`);
      assert.ok(dist(biteOf(P), biteAt(v)) < 0.5, `${w} ${v}: bite ${biteOf(P).map((x) => x.toFixed(2))} target ${biteAt(v)}`);
      assert.ok(P.fang <= 0.01, `${w} ${v}: its fangs shut`);
      // (held through its grip and shake: within a length of the target)
      for (let i = at; i / 30 < T.holdOn; i++) assert.ok(dist(biteOf(poseOf(w, i / 30, v)), biteAt(v)) < 1, `${w} ${v}: hold-on ${i}`);
      // (its head's middle: seen from a side toward the eye, out to the side of him nearer the eye (its right from side 0, its left
      // from side 2), so that he does not hide it; from the sides away from the eye, straight)
      const J = measure(P).joints;
      const y = (J[0][1] + J[1][1]) / 2;
      if (BITE_ANGLE[v] > 0) assert.ok(y < TARGET[1] - 3.5, `${w} ${v}: its head behind his legs (${y.toFixed(1)})`);
      if (BITE_ANGLE[v] < 0) assert.ok(y > TARGET[1] + 3.5, `${w} ${v}: its head behind his legs (${y.toFixed(1)})`);
    }
  }
  assert.equal(Math.floor(CP_STRIKE.hit * CP_STRIKE.fps + 1e-9), 11);
});

test('BIG WIND-UP, LIGHTNING STRIKE: reared and held high; down onto the target in two frames', () => {
  // (the hold: its head up at the knight's chest, its fangs wide, for three frames and more)
  const high = CHEST_PX / SCALE;
  let held = 0;
  for (let i = 0; i < framesOf('attack'); i++) {
    const P = poseOf('attack', i / CP_STRIKE.fps);
    if (measure(P).joints[0][2] > high && P.fang > 0.85) held++;
  }
  assert.ok(held >= 3, `held high ${held} frames`);
  // (from the last frame it is held high to the bite: two frames between)
  const fr = (i: number): number => measure(poseOf('attack', i / CP_STRIKE.fps)).joints[0][2];
  assert.ok(fr(9) > high, 'still high at frame 9');
  assert.ok(fr(10) < fr(9) - 4 && fr(10) > fr(11) + 4, 'frame 10 between: the strike');
  assert.ok(fr(11) < 9, 'down on the bite at frame 11');
  // (THE LEAP: its tower higher than its strike's rear, held a third of a second and more, then falling onto him)
  const lf = (i: number): number => measure(poseOf('leap', i / CP_LEAP.fps)).joints[0][2];
  let tall = 0;
  for (let i = 0; i < framesOf('leap'); i++) if (lf(i) > 30) tall++;
  assert.ok(tall >= 10, `the leap's tower held ${tall} frames`);
  assert.ok(lf(21) < 9, 'the leap down on him at its blow');
});

test("THE SKITTER BACK AND THE HAUL BACK: half its length after its strike, 1.6 tiles with him after its leap, the game carrying it back as its picture's feet do", () => {
  // (its body, head to last plate, 125 picture pixels: back 1.5 tiles, 59 of them)
  assert.ok(Math.abs((retreatOf(CP_STRIKE.long) * SCALE) / TILE_PX - CP_RETREAT.tiles) < 1e-9, 'all the way');
  assert.ok(Math.abs((CP_RETREAT.tiles * TILE_PX) / 125 - 0.5) < 0.05, 'half its length');
  assert.ok(retreatOf(POSES.holdOn) === 0, 'not before it lets go');
  // (its feet carried back with the rock: every foot down at its end is where its stand has it, and down at least once on the way)
  const n = framesOf('attack');
  for (let k = 0; k < 32; k++) {
    let downs = 0;
    for (let i = Math.ceil(CP_RETREAT.from * 30); i < Math.floor(CP_RETREAT.to * 30); i++) if (!poseOf('attack', i / 30).planted[k] && poseOf('attack', (i + 1) / 30).planted[k]) downs++;
    assert.ok(downs >= 2, `foot ${k} stepped only ${downs} times skittering back`);
  }
  assert.equal(n, Math.round(CP_STRIKE.long * 30) + 1);
  // (THE HAUL BACK after its leap: as far as the game drags him, 1.6 tiles, so that he stays in its fangs; begun as it lets go)
  assert.ok(Math.abs((haulOf(CP_LEAP.long) * SCALE) / TILE_PX - 1.6) < 1e-9, 'its haul back, all the way');
  assert.ok(haulOf(0.82) === 0 && CP_HAUL.to < CP_LEAP.long, 'its haul back, from its letting go to before its end');
  for (let k = 0; k < 32; k++) {
    let downs = 0;
    for (let i = Math.ceil(CP_HAUL.from * 30); i < Math.floor(CP_HAUL.to * 30); i++) if (!poseOf('leap', i / 30).planted[k] && poseOf('leap', (i + 1) / 30).planted[k]) downs++;
    assert.ok(downs >= 2, `foot ${k} stepped only ${downs} times hauling back`);
  }
});

test('its stand is never still, and its strike, its reel, its leap and its climb come back to it', () => {
  for (let i = 0; i < CP_STAND.frames; i++) {
    const a = poseOf('stand', i / CP_STAND.fps);
    const b = poseOf('stand', ((i + 1) % CP_STAND.frames) / CP_STAND.fps);
    const moved = Math.max(...a.feet.map((f, k) => dist(f, b.feet[k])), ...measure(a).joints.map((j, k) => dist(j, measure(b).joints[k])));
    assert.ok(moved > 0.3, `stand ${i} to ${i + 1}: moved only ${moved.toFixed(2)}`);
  }
  // (each one's last frame is its stand at rest: every joint and every foot within a length and a half of the stand's first)
  const st = poseOf('stand', 0);
  for (const w of ['attack', 'attackStay', 'reel', 'leap', 'climb']) {
    for (let v = 0; v < 4; v++) {
      const end = poseOf(w, (framesOf(w) - 1) / fpsOf(w), v);
      measure(end).joints.forEach((j, k) => assert.ok(dist(j, measure(st).joints[k]) < 1.5, `${w} ${v}: joint ${k} jumps going back to its stand`));
      end.feet.forEach((f, k) => assert.ok(dist(f, st.feet[k]) < 2.5, `${w} ${v}: foot ${k} jumps going back to its stand`));
    }
  }
});

test('ITS DEATH: rolled onto its side and curled, its legs in; still from 0.8 s; its eyes out, its plates cracked', () => {
  for (const v of [0, 1, 2, 3]) {
    const end = poseOf('die', 1, v);
    assert.ok(Math.abs(end.roll[ANCHOR_K]) > 50 / D, `side ${v}: rolled onto its side`);
    assert.ok(end.eyes <= 0.3 && end.crack > 0.95, `side ${v}: eyes out, plates cracked`);
    // (lying on the rock: its lowest part on it)
    const low = Math.min(...sculptCentipede(end).sc.prims.map(primLow)) / SCALE;
    assert.ok(low < 0.5, `side ${v}: lying ${low.toFixed(2)} off the rock`);
    for (let i = Math.ceil(0.8 * CP_DIE.fps); i < CP_DIE.frames; i++) {
      const P = poseOf('die', i / CP_DIE.fps, v);
      measure(P).joints.forEach((j, k) => assert.ok(dist(j, measure(end).joints[k]) < 0.05, `side ${v} ${i}: joint ${k} still moving`));
      P.feet.forEach((f, k) => assert.ok(dist(f, end.feet[k]) < 0.05, `side ${v} ${i}: foot ${k} still moving`));
    }
  }
});
const ANCHOR_K = 9;

test('truly turned four ways, never flipped; nothing cyan; crisp; nothing cut off', () => {
  const frames: [string, number[]][] = [
    ['stand', [0, 5]],
    ['walk', [0, 6]],
    ['attack', [0, 7, 10, 11, 13, 20, 30]],
    ['reel', [3]],
    ['die', [10, 30]],
    ['leap', [9, 18, 21, 30]],
    ['climb', [30]],
    ['attackStay', [25]],
  ];
  for (const [w, list] of frames) {
    for (const i of list) {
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
        for (let x = 0; x < px.w; x++) assert.ok(px.d[x * 4 + 3] === 0 && px.d[((px.h - 1) * px.w + x) * 4 + 3] === 0, `${w} ${i} side ${v}: cut off at the top or bottom`);
        for (let y = 0; y < px.h; y++) assert.ok(px.d[y * px.w * 4 + 3] === 0 && px.d[(y * px.w + px.w - 1) * 4 + 3] === 0, `${w} ${i} side ${v}: cut off at a side`);
      });
      // (the toward-left side is not the toward-right side flipped, nor the away sides each other's)
      for (const [a, b] of [[0, 2], [1, 3]]) {
        const A = pics[a];
        const B = pics[b];
        let same = 0;
        let all = 0;
        const ax = CP_CANVAS.ax;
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
