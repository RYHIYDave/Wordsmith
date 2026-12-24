// THE DROWNED EYE'S ENTRANCE (src/art/eye_scene.ts, godot/scripts/boss_cines/eye.gd): what the game's own check cannot see.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync, readdirSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import * as E from '../src/art/eye_scene';
import { EYE_FPS, armStand } from '../src/art/eye_moves';

const GD = readFileSync('godot/scripts/boss_cines/eye.gd', 'utf8');
const DIR = 'godot/assets/eye_entrance/';
const J = JSON.parse(readFileSync(`${DIR}eye.json`, 'utf8'));
const FIGHT = JSON.parse(readFileSync('godot/assets/colossus/colossus.json', 'utf8'));
const time = (name: string): number[] => {
  const m = GD.match(new RegExp(`^const ${name} := \\[?([\\d., ]+)\\]?`, 'm'));
  assert.ok(m, `${name} is there`);
  return m[1].split(',').map(Number);
};

test('its times are in order: the light out before his eye opens, each look at rest before the next, still on the hero before his tentacles stir', () => {
  const order = ['LIGHT', 'OUT', 'OPEN', 'FAR', 'JERK', 'BACK', 'SLIT', 'ARMS'];
  const T = Object.fromEntries(order.map((k) => [k, time(k)]));
  for (let i = 2; i < order.length; i++) assert.ok(T[order[i]][0] >= Math.max(...T[order[i - 1]]), `${order[i]} begins before ${order[i - 1]} is over`);
  const long = T.ARMS[0] + E.RISE.long / EYE_FPS;
  assert.ok(long >= 8 && long <= 9, `${long} s`);
  assert.ok((E.RISE.long - E.RISE.hang) / EYE_FPS >= 0.8, 'back into their stand in no less than 0.8 s');
});

test('HE IS NO BIGGER THAN IN HIS FIGHT: his eye as wide, and where his lurk has it', () => {
  // (his fight's: the box of his lurk's first frame reaches down to his eye's lower lid; his eye's middle by the iris the fight says none of, so by
  // the painter's own measure: 2 x 58 of his lengths and its lids, 2 / sqrt 3 of a painted pixel to one, half a game pixel to that)
  const last = J.sheets.eye.frames.at(-3);
  assert.equal(J.sheets.eye.per, 2);
  const wide = last[2] / 2;
  assert.ok(wide > 66 && wide < 76, `${wide} game pixels`);
  const lurk = FIGHT.groups.lurk.pics[FIGHT.moves.lurk.frames[0]];
  assert.ok(Math.abs(last[5] + last[3] / 2 - (lurk.oy + lurk.h)) <= 3, `its foot at ${last[5] + last[3] / 2}, in his fight ${lurk.oy + lurk.h}`);
});

test("his tentacles' last picture is their stand's first: into his fight with no jump", () => {
  for (const i of [0, 1]) {
    const a = E.armRise(i, E.RISE.long - 1).path;
    armStand(3 + i, 0).path.forEach((q, j) => q.forEach((v, m) => assert.ok(Math.abs(v - a[j][m]) < 0.01)));
    const mine = J.sheets[`arm${i}`].frames.at(-1);
    const his = FIGHT.groups[`a${3 + i}`].pics[FIGHT.moves[`a${3 + i}.stand`].frames[0]];
    assert.ok(Math.abs(mine[4] - his.ox) <= 2 && Math.abs(mine[5] - his.oy) <= 2 && Math.abs(mine[2] - his.w) <= 4, `${mine} beside ${JSON.stringify(his)}`);
  }
});

test('his pupil closes to the slit his fight has', () => {
  assert.equal(E.PUPILS[E.PUPILS.length - 3], E.PUPIL.slit);
  assert.equal(E.PUPIL.slit, 4.4);
});

test("his fight's pictures are not in it, and what it holds is within its measure", () => {
  assert.ok(!GD.includes('assets/colossus'));
  const names = readdirSync(DIR).filter((f: string) => f.endsWith('.png')).map((f: string) => f.replace('.png', '')).sort();
  const said = [...GD.match(/const PICTURES := \[(.*)\]/)![1].matchAll(/"(\w+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(names, said);
  assert.deepEqual(names, Object.keys(J.sheets).sort());
  let mb = 0;
  for (const f of names) {
    const d = readFileSync(`${DIR}${f}.png`);
    const [w, h] = [d.readUInt32BE(16), d.readUInt32BE(20)];
    assert.ok(w <= 4096 && h <= 4096, f);
    mb += (w * h * 4) / 1048576;
  }
  assert.ok(mb <= 25, `${mb} MB`);
});

test('nothing cyan on him', () => {
  for (const p of [E.eyePic(E.EYE_AT[E.EYE_AT.length - 3]), E.armPic(0, 45)])
    for (let k = 0; k < p.d.length; k += 4) if (p.d[k + 3]) assert.ok(!(p.d[k] < 110 && p.d[k + 1] > 170 && p.d[k + 2] > 170));
});

test('his tentacles never touch, never stand out over the picture, and turn smoothly: no sucker jumps sides', () => {
  const far = (k: number): number => {
    const [a, b] = [0, 1].map((i) => {
      const p = E.armRise(i, k);
      const n = p.path.length - 1;
      return p.path.flatMap((q, j) => (j ? [0, 1, 2, 3].map((f) => { const u = (j - 1 + f / 4) / n; return [0, 1, 2].map((m) => p.path[j - 1][m] + ((q[m] - p.path[j - 1][m]) * f) / 4).concat(p.r * (1 - u) ** 1.2 + 1.4); }) : []));
    });
    return Math.min(...a.flatMap((q) => b.map((w) => Math.hypot(q[0] - w[0], (q[1] - w[1]) * 0.5 - (q[2] - w[2]) * 0.866) - q[3] - w[3])));
  };
  for (let k = 0; k < E.RISE.long; k++) {
    assert.ok(far(k) > 4, `frame ${k}: ${far(k)}`);
    for (const i of [0, 1]) {
      assert.ok(Math.max(...E.armSpine(i, k).map((q) => -q[1])) < 125, `frame ${k}: up to ${Math.max(...E.armSpine(i, k).map((q) => -q[1]))}`);
      if (k) assert.ok(Math.abs(E.armRise(i, k).roll![0] - E.armRise(i, k - 1).roll![0]) < 0.3, `frame ${k}: its suckers`);
    }
  }
});
