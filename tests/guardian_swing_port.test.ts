// THE GUARDIAN'S SWING, PORTED: the main chat's key poses of 19 Dec 2026 (docs/art/attacks/guardian/swing/main_chat/) brought into
// his swing (art/guardian_swing_keys.ts, art/brute2_moves.ts gdSwing) as they are. Proved here: poseAt on each of the 35 frames at
// each strength gives the pose in that folder's poses_strength_<k>.json to three decimals, and his right fist, the club's head and
// each leg's length from hip to ankle with it. Run from the repository's root.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { clubHead, jointsOf } from '../src/art/brute2_sculpt';
import { gdSwing, poseAt } from '../src/art/brute2_moves';

const DIR = path.resolve(process.cwd(), 'docs/art/attacks/guardian/swing/main_chat');
const near = (a: unknown, b: unknown, where: string): void => {
  if (typeof b === 'number') {
    assert.equal(typeof a, 'number', `${where}: not a number (${String(a)})`);
    assert.ok(Math.abs((a as number) - b) <= 0.0005 + 1e-9, `${where}: ${String(a)}, the main chat's ${b}`);
  } else if (Array.isArray(b)) {
    assert.ok(Array.isArray(a) && (a as unknown[]).length === b.length, `${where}: ${JSON.stringify(a)}, the main chat's ${JSON.stringify(b)}`);
    b.forEach((v, i) => near((a as unknown[])[i], v, `${where}[${i}]`));
  } else if (b && typeof b === 'object') {
    for (const [k, v] of Object.entries(b)) near((a as Record<string, unknown>)[k], v, `${where}.${k}`);
  } else assert.equal(a, b, where);
};
const len = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

for (const k of [1, 2, 3]) {
  test(`the Guardian's swing at strength ${k}: every frame as the main chat's poses (three decimals)`, () => {
    const want = JSON.parse(fs.readFileSync(path.join(DIR, `poses_strength_${k}.json`), 'utf8'));
    const c = gdSwing(k);
    assert.equal(c.frames, 35);
    assert.deepEqual(c.holds, want.clip.holds);
    assert.deepEqual(c.strikes, want.clip.strikes);
    assert.equal(want.frames.length, 35);
    for (const f of want.frames) {
      const q = poseAt(c, f.frame / 30);
      const at = `strength ${k}, frame ${f.frame}`;
      near(q, f.pose, `${at}: pose`);
      // (a field the pose holds as undefined is no field in the JSON the main chat wrote)
      for (const [key, v] of Object.entries(q)) if (v !== undefined) assert.ok(key in f.pose, `${at}: the port's pose has ${key}, the main chat's has not`);
      const J = jointsOf(q);
      near(J.arm[-1].fist, f.rightFist, `${at}: his right fist`);
      near(J.arm[-1].elbow, f.rightElbow, `${at}: his right elbow`);
      near(clubHead(q), f.clubHead, `${at}: the club's head`);
      near(len(J.leg[1].hip, J.leg[1].ankle), f.legLeft, `${at}: his left leg`);
      near(len(J.leg[-1].hip, J.leg[-1].ankle), f.legRight, `${at}: his right leg`);
    }
  });
}
