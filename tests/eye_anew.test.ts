// THE DROWNED EYE PAINTED AGAIN (src/art/eye_anew.ts): off as it is made; on, HIS FORM IS THE SAME TO A FEW DOTS (he drew it), another light on it; his
// blink closes and opens and never falls in his gaze; both great blows wind up higher and land on the same frame in the same place.
// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';
import { Px } from '../src/engine/px';
import { paintColossus } from '../src/art/eye_colossus';
import { EYE_ANEW, R7 } from '../src/art/eye_anew';
import { BLINK_AT, blinkAt, eyeFrame } from '../src/art/eye_moves';
import { SLAM, armSlam } from '../src/art/eye_arms';
import { slamAnim } from '../src/art/eye_phase3';
import { bodyFrame } from '../src/art/eye_body';

const test: (name: string, fn: () => void) => void = nodeTest;
const assert = nodeAssert as { equal(a: unknown, b: unknown, m?: string): void; ok(v: unknown, m?: string): void; deepEqual(a: unknown, b: unknown): void };
(Px.prototype as unknown as { toCanvas: () => unknown }).toCanvas = function (this: unknown): unknown { return this; };
const F = { w: 400, h: 260, ax: 200, ay: 170, zoom: 0.36, raw: true } as const;
const with_ = <T>(on: boolean, f: () => T): T => {
  EYE_ANEW.on = on;
  try { return f(); } finally { EYE_ANEW.on = false; }
};

test('off as it is made', () => assert.equal(EYE_ANEW.on, false));

test('seven tones a material, each darker one the bluer', () => {
  for (const [name, r] of Object.entries(R7)) {
    assert.equal(r.length, 7, name);
    const light = (c: readonly number[]): number => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
    for (let i = 1; i < 7; i++) assert.ok(light(r[i]) > light(r[i - 1]), `${name} ${i}`);
    // (all but his spittle, which is glass over whatever is behind it)
    if (name !== 'spit') assert.ok(r[0][2] >= r[0][1], `${name}: its darkest turns to violet or indigo`);
  }
});

test('the same form, another light', () => {
  const at = (on: boolean) => with_(on, () => paintColossus(eyeFrame('stand', 10).tongue!.pose, F));
  const [a, b] = [at(false), at(true)];
  let [n, off, same] = [0, 0, 0];
  for (let k = 0; k < a.kind.length; k++) {
    const [x, y] = [a.kind[k] === 1, b.kind[k] === 1];
    if (x) n++;
    if (x !== y) off++;
    if (x && y && a.px.d[k * 4] === b.px.d[k * 4]) same++;
  }
  assert.ok(n > 1000 && off < n * 0.08, `${off} of ${n} dots of his outline moved`);
  assert.ok(same < n * 0.2, `${same} of ${n} dots the same colour`);
});

test('his blink: shut and open again, and never in his gaze', () => {
  assert.equal(blinkAt(BLINK_AT - 0.01), 0);
  assert.equal(blinkAt(BLINK_AT + 0.12), 1);
  assert.equal(blinkAt(BLINK_AT + 0.3), 0);
  with_(true, () => {
    for (let f = 0; f < 100; f += 3) assert.ok(!bodyFrame('g1', 24 + f).tongue?.pose.anim?.haw);
  });
});

test('both blows wind up higher, and land where and when they did', () => {
  const tip = (on: boolean, k: number) => with_(on, () => { const p = armSlam(0, 0, k, 0).path; return p[p.length - 1]; });
  assert.ok(tip(true, SLAM.wind - 1)[2] > tip(false, SLAM.wind - 1)[2] + 60);
  assert.deepEqual(tip(true, SLAM.hit), tip(false, SLAM.hit));
  const eye = (on: boolean, k: number) => with_(on, () => slamAnim(k, k / 30, [0, 420]).eye);
  assert.ok(eye(true, 25)[2] > eye(false, 25)[2] + 40);
  assert.deepEqual(eye(true, 28), eye(false, 28));
});
