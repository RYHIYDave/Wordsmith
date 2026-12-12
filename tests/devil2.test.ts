// THE DUST DEVIL REDRAWN (art/devil2_art.ts, art/devil2_moves.ts): measured before it is shown: its lists as long as the game's,
// its stand and weave rounds closing, its twister bursting up on the game's moment (0.867 s) and back down by 5.0 s, its lightning at
// the game's places and moments (act1/devil.gd BOLTS), its death leaving the bell lying on the floor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DV_CLIPS, TWIST, poseAt } from '../src/art/devil2_moves';
import { DV_TWIST, DV_WAIST } from '../src/art/devil2_art';
import { TW_BOLTS } from '../src/art/action_f6_canyon';

test('devil2: its lists as long as the game has them (godot/assets/monsters/lists.json "devil", devil.json)', () => {
  const want: Record<string, [number, number]> = { idle: [24, 16], walk: [16, 16], attack: [157, 30], die: [43, 30], reel: [15, 30] };
  const lists = JSON.parse(fs.readFileSync('godot/assets/monsters/lists.json', 'utf8')).devil.lists as { name: string; fps: number }[];
  const lens = JSON.parse(fs.readFileSync('godot/assets/monsters/devil.json', 'utf8')).lens[0] as number[];
  lists.forEach((l, i) => {
    assert.equal(DV_CLIPS[l.name].fps, l.fps, `${l.name} fps`);
    assert.equal(DV_CLIPS[l.name].frames, lens[i], `${l.name} frames`);
  });
  for (const [k, [n, fps]] of Object.entries(want)) {
    assert.equal(DV_CLIPS[k].frames, n, `${k} frames`);
    assert.equal(DV_CLIPS[k].fps, fps, `${k} fps`);
  }
});

test('devil2: its stand and its weave close their rounds (every turn, climb and sway whole)', () => {
  const TAU = Math.PI * 2;
  const near = (a: number, b: number, m: number): boolean => {
    const d = (((a - b) % m) + m) % m;
    return d < 1e-6 || m - d < 1e-6;
  };
  for (const k of ['idle', 'walk']) {
    const c = DV_CLIPS[k];
    const a = c.fn(0);
    const b = c.fn(c.long);
    assert.ok(Math.abs(c.frames / c.fps - c.long) < 1e-9, `${k}: its frames fill its round`);
    assert.ok(near(a.spun, b.spun, 1), `${k}: spun`);
    assert.ok(near(a.climbed, b.climbed, 1), `${k}: climbed`);
    assert.ok(near(a.swayAt, b.swayAt, TAU), `${k}: sway`);
    assert.ok(near(a.snake, b.snake, TAU), `${k}: snake`);
    assert.ok(near(a.tumble, b.tumble, 360), `${k}: its bell's tumble`);
    assert.ok(Math.abs(a.glow - b.glow) < 1e-6 && Math.abs(a.trail - b.trail) < 1e-6, `${k}: glow and trail`);
  }
});

test("devil2: its twister bursts up on the game's moment (frame 26, 0.867 s), stands till 4.4 s, is back down by 5.0 s", () => {
  const c = DV_CLIPS.attack;
  assert.ok(Math.abs(TWIST.hit - 26 / 30) < 1e-9 && Math.abs(c.long - 157 / 30) < 1e-9);
  const at = (i: number): number => poseAt(c, i / 30).high;
  for (let i = 0; i <= 24; i++) assert.ok(at(i) < DV_WAIST.high * 1.3, `frame ${i}: still the little devil (${at(i).toFixed(1)})`);
  assert.ok(at(25) > at(24) && at(25) < DV_TWIST.high, 'frame 25: bursting');
  for (let i = 26; i < 132; i++) assert.ok(Math.abs(at(i) - DV_TWIST.high) < 1e-6, `frame ${i}: the twister at its height`);
  for (let i = 150; i < 157; i++) assert.ok(Math.abs(at(i) - DV_WAIST.high) < 1e-6, `frame ${i}: back down`);
  assert.equal(c.bolts, true);
});

test("devil2: its lightning at the game's places and moments (act1/devil.gd BOLTS is TW_BOLTS)", () => {
  const gd = fs.readFileSync('godot/scripts/act1/devil.gd', 'utf8');
  const body = gd.slice(gd.indexOf('const BOLTS := ['), gd.indexOf(']\n', gd.indexOf('const BOLTS := [')) + 1);
  const rows = [...body.matchAll(/\[([-\d.e]+), ([-\d.e]+), ([-\d.e]+)\]/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  assert.equal(rows.length, TW_BOLTS.length);
  rows.forEach((r, i) => {
    assert.ok(Math.abs(r[0] - TW_BOLTS[i].t) < 1e-9 && Math.abs(r[1] - TW_BOLTS[i].a) < 1e-9 && Math.abs(r[2] - TW_BOLTS[i].d) < 1e-9, `bolt ${i}`);
    assert.ok(TW_BOLTS[i].t > TWIST.hit && TW_BOLTS[i].t < TWIST.until, `bolt ${i}: while the twister stands`);
  });
});

test('devil2: its death: its sand poured down, the bell lying on the floor, its pink gone out', () => {
  const c = DV_CLIPS.die;
  const end = poseAt(c, c.long);
  assert.ok(end.fallen > 0.99, 'its sand all poured down');
  assert.ok(end.bellDown && end.bellDown.at[2] < 3, 'its bell lying on the floor');
  assert.equal(end.alive, false);
  assert.ok(end.glow < 0.01, 'its pink gone out');
  assert.ok(poseAt(c, 0).alive && poseAt(c, 0).glow > 0.5, 'alive as it begins');
});
