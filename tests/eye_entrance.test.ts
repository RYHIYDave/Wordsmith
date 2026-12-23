// THE DROWNED EYE'S ENTRANCE (src/art/eye_scene.ts, godot/scripts/boss_cines/eye.gd): what the game's own check cannot see.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync, readdirSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import * as E from '../src/art/eye_scene';

const GD = readFileSync('godot/scripts/boss_cines/eye.gd', 'utf8');
const DIR = 'godot/assets/eye_entrance/';
const J = JSON.parse(readFileSync(`${DIR}eye.json`, 'utf8'));
const time = (name: string): number[] => {
  const m = GD.match(new RegExp(`^const ${name} := \\[?([\\d., ]+)\\]?`, 'm'));
  assert.ok(m, `${name} is there`);
  return m[1].split(',').map(Number);
};

test('its times are in order, and the look is not hurried', () => {
  const T = Object.fromEntries(['RINGS', 'LIGHT', 'LIFT', 'TEAR', 'PEEL', 'DOWN', 'JERK', 'BACK', 'FOUND', 'SLIT', 'SAY', 'LOOK_END', 'SHUT', 'SINK', 'WAKE_AT'].map((k) => [k, time(k)]));
  const begins = Object.values(T).map((v) => v[0]);
  for (let i = 1; i < begins.length; i++) assert.ok(begins[i] >= begins[i - 1], `${Object.keys(T)[i]} begins at ${begins[i]}, before ${Object.keys(T)[i - 1]}`);
  for (const [k, v] of Object.entries(T)) if (v.length > 1) assert.ok(v[1] > v[0], k);
  // (one thing over before the next where it must be: the water off him before the lid; each look at rest before the next)
  for (const [a, b] of [['LIFT', 'TEAR'], ['TEAR', 'PEEL'], ['DOWN', 'JERK'], ['JERK', 'BACK'], ['BACK', 'FOUND'], ['FOUND', 'SLIT'], ['SLIT', 'LOOK_END'], ['SINK', 'WAKE_AT']]) assert.ok(T[a][1] <= T[b][0], `${a}, then ${b}`);
  assert.ok(T.LOOK_END[0] - T.SLIT[1] >= 0.8, 'still on the hero for most of a second');
  assert.ok(T.WAKE_AT[0] - T.SINK[1] >= 0.35, 'one beat of flat water');
});

test("the pieces laid together are the whole of him, dot for dot: no seam where the hill ends and the lids begin", () => {
  const whole = E.paintEye(E.EYE_POSES.shut);
  const hill = E.paintEye(E.EYE_POSES.shut, 'hill');
  const lids = E.paintEye(E.EYE_POSES.shut, 'lids');
  let off = 0;
  for (let k = 0; k < whole.d.length; k += 4) {
    const from = lids.d[k + 3] ? lids : hill;
    for (let q = 0; q < 4; q++) if (whole.d[k + 3] && from.d[k + q] !== whole.d[k + q]) { off++; break; }
  }
  assert.equal(off, 0);
});

test('wide open, there is no hole in him: the ball behind all that the lids leave bare', () => {
  const lids = E.cut(E.paintEye({ ...E.EYE_POSES.shut, open: 1 }, 'lids'), ...E.LID_BOX).px;
  const hill = E.cut(E.paintEye(E.EYE_POSES.shut, 'hill'), ...E.LID_BOX).px;
  const whole = E.cut(E.paintEye(E.EYE_POSES.shut), ...E.LID_BOX).px;
  const ball = E.ballPiece();
  let bare = 0;
  for (let j = 0; j < lids.h; j++)
    for (let i = 0; i < lids.w; i++) {
      const k = (j * lids.w + i) * 4 + 3;
      if (!whole.d[k] || lids.d[k] === 255 || hill.d[k] === 255) continue;
      const x = i + (E.LID_BOX[0] - ball.x) * 2;
      const y = j + (E.LID_BOX[1] - ball.y) * 2;
      if (x < 0 || y < 0 || x >= ball.px.w || y >= ball.px.h || ball.px.d[(y * ball.px.w + x) * 4 + 3] !== 255) bare++;
    }
  assert.equal(bare, 0);
});

test('his last picture is on the hero: the iris round its own middle, its pupil the slit he was shown with, straight up and down', () => {
  assert.equal(J.iris.slit[5], E.EYE_POSES.you.slit);
  const { px } = E.irisPiece(1, 1, E.EYE_POSES.you.slit);
  let [l, r, t, b, pl, pr] = [1e9, -1, 1e9, -1, 1e9, -1];
  for (let j = 0; j < px.h; j++)
    for (let i = 0; i < px.w; i++) {
      const k = (j * px.w + i) * 4;
      if (!px.d[k + 3]) continue;
      [l, r, t, b] = [Math.min(l, i), Math.max(r, i), Math.min(t, j), Math.max(b, j)];
      if (j === px.h / 2 && px.d[k] === 0x0c && px.d[k + 1] === 0x06) [pl, pr] = [Math.min(pl, i), Math.max(pr, i)];
    }
  assert.ok(Math.abs(l + r - (px.w - 1)) <= 6 && Math.abs(t + b - (px.h - 1)) <= 6, `${l} ${r} ${t} ${b}`);
  assert.ok(pr > pl && pr - pl < 30 && Math.abs(pl + pr - (px.w - 1)) <= 1, `pupil ${pl} ${pr}`);
});

test("his fight's pictures are not in it, and what it holds is within its measure", () => {
  assert.ok(!GD.includes('assets/colossus'));
  const names = readdirSync(DIR).filter((f: string) => f.endsWith('.png')).map((f: string) => f.replace('.png', '')).sort();
  const said = [...GD.match(/const PICTURES := \[(.*)\]/)![1].matchAll(/"(\w+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(names, said);
  assert.deepEqual(names, Object.keys(J.pieces).sort());
  let mb = 0;
  for (const f of names) {
    const d = readFileSync(`${DIR}${f}.png`);
    const [w, h] = [d.readUInt32BE(16), d.readUInt32BE(20)];
    assert.ok(w <= 4096 && h <= 4096, f);
    mb += (w * h * 4) / 1048576;
  }
  assert.ok(mb <= 65, `${mb} MB`);
});

test('nothing cyan on him', () => {
  for (const p of ['shut', 'you']) {
    const { d } = E.paintEye(E.EYE_POSES[p]);
    for (let k = 0; k < d.length; k += 4) if (d[k + 3]) assert.ok(!(d[k] < 110 && d[k + 1] > 170 && d[k + 2] > 170));
  }
});
