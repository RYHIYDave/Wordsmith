// THE QUEEN OF THE HIGH CITY'S ENTRANCE (src/art/glass_queen_entrance.ts): what the eye would catch and the game's own check cannot.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { test } from 'node:test';
import * as G from '../src/art/glass_queen_entrance';
import { QUEEN_BODY } from '../src/art/queen';
import { solve } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const at = (t: number) => solve(QUEEN_BODY, G.poseAt(t) as never);
const far = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const over = (from: number, to: number, f: (t: number) => void): void => {
  for (let t = from; t <= to; t += 1 / 60) f(t);
};

test('her hand stays on his shoulder till she goes round him', () => {
  const h = at(G.LINE).handR;
  over(G.LINE, G.ROUND - 0.06, (t) => assert.ok(far(at(t).handR, h) < 0.8, `${t}: ${far(at(t).handR, h)}`));
});
test('her hands hold the frame: both as she comes through, the far one till she comes down', () => {
  const off = (h: V3, y: number): number => Math.hypot(h[0] - 2.3, h[1] - y);
  over(G.FACE + 0.17, G.FACE + 0.6, (t) => {
    assert.ok(off(at(t).handL, 32.4) < 2, `far ${t}: ${at(t).handL}`);
    assert.ok(off(at(t).handR, -32.4) < 2, `near ${t}: ${at(t).handR}`);
  });
  // (her far hand slides up the post as she rises, never off it: 32.4 along the glass, 2.3 before it)
  over(G.FACE + 0.6, G.CRACK - 0.21, (t) => assert.ok(off(at(t).handL, 32.4) < 2, `${t}: ${at(t).handL}`));
});
test('she comes down hard: most of a half of her height in the last fifteenth of a second', () => {
  assert.ok(at(G.CRACK - 0.07).head[2] - at(G.CRACK).head[2] > 25);
});
test("her last picture is her fight's own first, bone for bone", () => {
  const a = at(G.LONG);
  const b = G.standBones();
  for (const k of ['head', 'handL', 'handR', 'pelvis', 'neck'] as const) assert.ok(far([a[k][0] - G.SPOT, a[k][1], a[k][2]], b[k]) < 0.6, `${k} ${far([a[k][0] - G.SPOT, a[k][1], a[k][2]], b[k])}`);
});
test('nothing of hers is the friend\'s cyan', () => {
  for (const t of [G.LINE, G.FACE + 0.4, G.GREAT + 0.4, G.CRACK + 0.1]) {
    const f = G.framePainted(t);
    for (const px of [f.under, f.over, f.out]) for (let i = 0; i < px.d.length; i += 4) {
      const [r, g, b, a] = [px.d[i], px.d[i + 1], px.d[i + 2], px.d[i + 3]];
      assert.ok(a === 0 || !(g > r + 50 && b > r + 50), `${t}: ${r},${g},${b}`);
    }
  }
});
