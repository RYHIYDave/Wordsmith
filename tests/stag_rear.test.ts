// THE HOLLOW STAG'S ENTRANCE IN THE PAINTING OF HIS REAR (src/art/stag_rear.ts, stag_rear_move.ts): what can be measured of it.
//   node --import tsx --test tests/stag_rear.test.ts
// @ts-ignore
import test from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync, statSync } from 'node:fs';
import { POSES, built } from '../src/art/stag_rear';
import type { P3 } from '../src/art/stag_rear';
import { R, drawnAt, figureAt, himAt, reared, rootAt, thrown } from '../src/art/stag_rear_move';
import { T } from '../src/art/stag_scene_move';

const seen = (t: number, p: P3): [number, number] => { const q = built(figureAt(t)).to(p), [x, y] = drawnAt(rootAt(t)); return [q[0] + x, y - q[1]]; };
const tips = (t: number): [number, number][] => { const P = figureAt(t); return [P.foreNear[3], P.foreFar[3], P.hindNear[4], P.hindFar[4]].map((p) => seen(t, p)); };

test('1. a hoof that is down stays on its spot of the picture', () => {
  // (when each is down, from its own steps: near fore, far fore, near hind, far hind)
  const down: [number, number, number][] = [[0, 0, 3.2], [0, 3.76, 4.44], [0, 5.12, R.go], [0, T.hit, T.end], [1, 0, 3.7], [1, 4.44, 5.1], [1, T.hit, T.end], [2, 0, 3.64], [2, 4.08, 4.6], [2, 5.06, T.end], [3, 0, 3.28], [3, 3.72, 4.18], [3, 4.62, 5.04], [3, 5.44, 7.7], [3, 8.1, T.end]];
  for (const [i, a, b] of down) for (let t = a; t < b - 1 / 30; t += 1 / 30) {
    const p = tips(t)[i], q = tips(t + 1 / 30)[i];
    assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.8, `hoof ${i} slides ${Math.hypot(p[0] - q[0], p[1] - q[1]).toFixed(2)} at ${t.toFixed(2)}`);
  }
});
test('2. nothing of him jumps between one picture and the next', () => {
  let was: number[][] = [], at = 0;
  for (let t = T.open; t <= T.end; t += 1 / 30) {
    const P = figureAt(t);
    const now = [seen(t, [P.rump[0], P.rump[1], 0]), seen(t, [P.withers[0], P.withers[1], 0]), seen(t, P.poll), seen(t, P.nose), ...P.hindNear.map((p) => seen(t, p)), ...P.hindFar.map((p) => seen(t, p)), ...P.foreNear.map((p) => seen(t, p)), ...P.foreFar.map((p) => seen(t, p))];
    // (his forefeet and his head go far in a picture as he comes down; at no other time. Walking: his body a little, a leg carried forward more)
    was.forEach((p, i) => { const most = t > R.down && t < T.hit + 0.05 ? 40 : t > R.go && t < R.up ? 24 : i < 4 ? 10 : 18; assert.ok(Math.hypot(p[0] - now[i][0], p[1] - now[i][1]) < most, `joint ${i} goes ${Math.hypot(p[0] - now[i][0], p[1] - now[i][1]).toFixed(1)} between ${at.toFixed(2)} and ${t.toFixed(2)}`); });
    was = now; at = t;
  }
});
test('3. up in under half a second, held 0.9, down in 0.3; and held, he is the still he was chosen by', () => {
  assert.ok(Math.abs(R.up - R.go - 0.46) < 1e-9 && Math.abs(R.down - R.up - 0.9) < 1e-9 && Math.abs(R.hit - R.down - 0.3) < 1e-9);
  assert.equal(reared(R.up), 1);
  assert.equal(thrown(6.4), 1);
  const P = figureAt(R.up + 0.12), G = POSES.coiled;
  for (const k of ['rump', 'withers', 'crest', 'poll', 'nose'] as const) { const g = G[k], q = built(P).to([P[k][0], P[k][1], P[k].length > 2 ? (P[k] as P3)[2] : 0]); assert.ok(Math.hypot(q[0] - g[0], q[1] - g[1]) < 6, `${k} ${Math.hypot(q[0] - g[0], q[1] - g[1]).toFixed(1)} from the still`); }
});
test('4. nothing cyan on him, nothing of him cut off', () => {
  for (const t of [1.3, 2.7, 3.7, 4.4, 5.2, 5.7, 6.4, 7.05, 7.2, 7.7, 8.4]) {
    const p = himAt(t, null);
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const i = (y * p.w + x) * 4;
      if (!p.d[i + 3]) continue;
      assert.ok(x > 0 && y > 0 && x < p.w - 1 && y < p.h - 1, `cut off at ${t}`);
      assert.ok(!(p.d[i + 1] > 150 && p.d[i + 2] > 150 && p.d[i] < 110), `cyan at ${t}`);
    }
  }
});
test('5. what the game holds of the scene: under 3 MB with every film open at its largest', () => {
  const D = JSON.parse(readFileSync('godot/assets/monsters/stag_rear/scene.json', 'utf8'));
  const open = Object.values(D.films as Record<string, { pics: number[][] }>).reduce((n, f) => n + Math.max(...f.pics.map((p) => p[2] * p[3] * 4)), 0);
  assert.ok(open + statSync('godot/assets/monsters/stag_rear/scene.bin').size < 3e6, `${open}`);
});
