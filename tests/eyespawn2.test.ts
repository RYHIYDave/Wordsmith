// THE EYESPAWN REDRAWN (art/eyespawn2_sculpt.ts, art/eyespawn2_moves.ts): measured before it is shown: its lists as long as the game's;
// its stand and haul rounds closing; a planted tentacle never sliding as it hauls (Movement 8), the floor carried off as the game
// carries it; its lash across before it on the game's moment (16/30 s) at its reach; its gaze's beam running out along its line as the
// game's does (spawn.gd beam_far); its death leaving it burst, slumped and dark; hatching from shut and small to its stand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EY_CLIPS, GAZE, LASH, beamFar, poseAt } from '../src/art/eyespawn2_moves';
import { EY_STAND, TILE3, armSpine, legSpine } from '../src/art/eyespawn2_sculpt';

test('eyespawn2: its lists as long as the game has them (godot/assets/monsters/lists.json "spawn", spawn.json)', () => {
  const lists = JSON.parse(fs.readFileSync('godot/assets/monsters/lists.json', 'utf8')).spawn.lists as { name: string; fps: number }[];
  const lens = JSON.parse(fs.readFileSync('godot/assets/monsters/spawn.json', 'utf8')).lens[0] as number[];
  assert.equal(lists.length, 7);
  lists.forEach((l, i) => {
    assert.ok(EY_CLIPS[l.name], `${l.name}: made`);
    assert.equal(EY_CLIPS[l.name].fps, l.fps, `${l.name} fps`);
    assert.equal(EY_CLIPS[l.name].frames, lens[i], `${l.name} frames`);
  });
});

test('eyespawn2: its stand and its haul close their rounds', () => {
  for (const k of ['idle', 'walk']) {
    const c = EY_CLIPS[k];
    assert.ok(Math.abs(c.frames / c.fps - c.long) < 1e-9, `${k}: its frames fill its round`);
    const a = JSON.stringify(c.fn(0), (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
    const b = JSON.stringify(c.fn(c.long), (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
    assert.equal(a, b, `${k}: its last pose is its first`);
  }
});

test('eyespawn2 walk: a planted tentacle never slides (the floor carried off under it as the game carries it, 1.1 tiles a second)', () => {
  const c = EY_CLIPS.walk;
  assert.ok(Math.abs((c.carry?.(1) ?? 0) - 1.1 * TILE3) < 1e-9);
  for (let i = 1; i <= c.frames; i++) {
    const t0 = (i - 1) / c.fps;
    const t1 = i / c.fps;
    const by = (c.carry?.(t1) ?? 0) - (c.carry?.(t0) ?? 0);
    const a = poseAt(c, t0);
    const b = poseAt(c, t1);
    a.legs.forEach((l, k) => {
      const m = b.legs[k];
      if (l.tip[2] < 0.01 && m.tip[2] < 0.01) assert.ok(Math.hypot(m.tip[0] - l.tip[0] + by, m.tip[1] - l.tip[1]) < 0.3, `frame ${i}: leg ${k} slid`);
    });
  }
});

test("eyespawn2 attack: its arm whipped across before it on the game's moment (16/30 s), out to its reach", () => {
  const c = EY_CLIPS.attack;
  assert.ok(Math.abs(LASH.hit - 16 / 30) < 1e-9);
  const tip = (t: number): number[] => {
    const sp = armSpine(poseAt(c, t), 0);
    return sp[sp.length - 1];
  };
  const h = tip(LASH.hit);
  assert.ok(h[0] > 0.9 * TILE3 && Math.abs(h[1]) < 0.5 * TILE3 && h[2] < 30, `its tip before it at the strike: ${h.map((v) => v.toFixed(1))}`);
  const r = tip(LASH.warn[1]);
  assert.ok(r[0] < 0 && r[1] > 0, 'drawn back round its left before it');
  const f = tip(0.64);
  assert.ok(f[1] < -0.3 * TILE3, 'wrapped round past its right after');
});

test("eyespawn2 gaze: its beam runs out along its line as the game's (spawn.gd beam_far: 0.4 to 2.6 tiles, 1.0 to 1.65 s, eased)", () => {
  assert.equal(beamFar(0.99), -1);
  assert.equal(beamFar(1.66), -1);
  assert.ok(Math.abs(beamFar(1.0) - 0.4) < 1e-9 && Math.abs(beamFar(1.65) - 2.6) < 1e-9);
  assert.ok(Math.abs(beamFar(1.325) - 1.5) < 1e-9);
  assert.equal(EY_CLIPS.gaze.gaze, true);
  assert.ok(GAZE.beam[0] === 1.0 && GAZE.beam[1] === 1.65);
  // (its eye narrowed in its warning, wide as it burns)
  assert.ok(poseAt(EY_CLIPS.gaze, 0.6).lid > 0.3 && poseAt(EY_CLIPS.gaze, 1.3).lid < 0.05);
});

test('eyespawn2 die: burst, slumped, its fire out; hatch: shut and small to its stand', () => {
  const d = poseAt(EY_CLIPS.die, EY_CLIPS.die.long);
  assert.ok(d.burst > 0.99 && d.slack > 0.99 && d.dark > 0.99);
  assert.ok(poseAt(EY_CLIPS.die, 0.4).burst === 0 && poseAt(EY_CLIPS.die, 0.4).swell > 1.1, 'swollen before it bursts');
  const h0 = poseAt(EY_CLIPS.hatch, 0);
  assert.ok(h0.lid > 0.99 && h0.size < 0.7);
  const h1 = poseAt(EY_CLIPS.hatch, EY_CLIPS.hatch.long);
  assert.ok(Math.abs(h1.size - 1) < 0.01 && h1.lid < 0.2);
  for (const l of [0, 1, 2, 3, 4]) assert.ok(legSpine(EY_STAND, l).every((p) => p[2] >= 0), 'its legs above the floor');
});
