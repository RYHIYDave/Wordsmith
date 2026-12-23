// THE FLESHMANCER'S ENTRANCE (src/art/fleshmancer_sewing.ts): what the eye would catch, measured: his waiting goes round without a seam and the
// scene goes on from it; nothing of him leaps; the thread's pull; the last of it is his fight's stand; nothing cyan; nothing cut off.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/art/fleshmancer_sewing';
import { fleshmancerActionMob } from '../src/art/fleshmancer_action';
import { skeletonAt } from '../src/art/new_mobs3';
import { len, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const VIEWS = ['side', 'sideL'] as const;
const joints = (h: ReturnType<typeof S.himAt>): Record<string, V3> => ({ head: h.s.head, handL: h.s.handL, handR: h.s.handR, elbowL: h.s.elbowL, elbowR: h.s.elbowR, pelvis: h.s.pelvis });

test('his waiting goes round, and the scene goes on from it, joint for joint', () => {
  for (const v of VIEWS) {
    const a = joints(S.himAt('idle', 0, v));
    for (const other of [S.himAt('idle', S.WAIT_LONG, v), S.himAt('scene', 0, v)]) for (const [k, p] of Object.entries(joints(other))) assert.ok(len(sub(p, a[k])) < 0.05, `${v} ${k}`);
  }
});

test('the last of the scene is his fight\'s stand, where his fight takes him up', () => {
  for (const v of VIEWS) {
    const s = skeletonAt(fleshmancerActionMob(), 'stand', 0);
    const n = S.nearOf(v);
    const a = S.himAt('scene', S.SCENE_LONG, v).s;
    for (const k of ['head', 'handL', 'handR', 'pelvis'] as const) assert.ok(len(sub(a[k], [s[k][0] + S.BEHIND[0], s[k][1] - n * S.BEHIND[1], s[k][2]])) < 0.3, `${v} ${k}: ${len(sub(a[k], [s[k][0] + S.BEHIND[0], s[k][1] - n * S.BEHIND[1], s[k][2]]))}`);
  }
});

test('nothing of him leaps: no joint goes more than 9 of his lengths in a frame, nor twice as far as the frames beside it', () => {
  for (const v of VIEWS) for (const move of ['idle', 'scene'] as const) {
    const long = move === 'idle' ? S.WAIT_LONG : S.SCENE_LONG;
    const N = Math.round(long * 30);
    const at = Array.from({ length: N + 1 }, (_, i) => joints(S.himAt(move, i / 30, v)));
    for (const k of Object.keys(at[0])) {
      const step = at.slice(1).map((p, i) => len(sub(p[k], at[i][k])));
      step.forEach((d, i) => {
        assert.ok(d < 9, `${v} ${move} ${k} at ${(i / 30).toFixed(2)}: ${d.toFixed(1)}`);
        const beside = Math.max(step[i - 1] ?? d, step[i + 1] ?? d);
        assert.ok(d < 2.5 || d < beside * 2.2, `${v} ${move} ${k} jerks at ${(i / 30).toFixed(2)}: ${d.toFixed(1)} beside ${beside.toFixed(1)}`);
      });
    }
  }
});

test('the pull is as wide as he is tall, and the needle comes to the flesh', () => {
  for (const v of VIEWS) {
    const n = S.nearOf(v);
    const d = S.deadAt('idle', 0).d;
    const wide = len(sub(S.needleAt(S.himAt('idle', 0, v), n).tip, S.seamAt(d, n, 0.86)));
    assert.ok(wide > 66, `${v}: ${wide.toFixed(1)}`);
    const down = len(sub(S.needleAt(S.himAt('idle', 1.02, v), n).tip, S.seamAt(d, n, 0.97)));
    assert.ok(down < 7, `${v}: the needle ${down.toFixed(1)} from the seam`);
  }
});

test('nothing cut off by its picture, nothing cyan; the slab gone by its time', () => {
  for (const v of VIEWS) {
    for (const [move, t] of [['idle', 0], ['idle', 1], ['scene', 2.9], ['scene', 3.6], ['scene', 5], ['scene', 5.5], ['scene', 5.7], ['scene', 6.5]] as const) for (const p of [S.paintHim(move, t, v), S.paintDead(move, t, v)]) {
      if (!p) continue;
      const { w, h, d } = p.px;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (!d[i + 3]) continue;
        assert.ok(x > 0 && y > 0 && x < w - 1 && y < h - 1, `${v} ${move} ${t}: cut at ${x}, ${y}`);
        assert.ok(!(d[i + 1] > d[i] + 40 && d[i + 2] > d[i] + 40), `${v} ${move} ${t}: cyan at ${x}, ${y}`);
      }
    }
    assert.equal(S.paintDead('scene', S.SUNK, v), null);
  }
});
