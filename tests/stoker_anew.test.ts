// THE STOKER PAINTED ANEW (src/art/stoker_anew_moves.ts, _scene.ts, _fall.ts): every list as long as today's, his blade landing where and when today's does,
// neither his feet nor his shovel under the floor, no joint leaping; what the game is told of his three moves is what is drawn.   node --import tsx --test tests/stoker_anew.test.ts
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import { SA_LISTS, SA_MOVES, bonesAt, frameAt, moveFrame, shownAs, tableOf } from '../src/art/stoker_anew_moves';
import { ACT } from '../src/art/stoker_anew_scene';
import { GEAR_REST, gearAt } from '../src/art/stoker_moves';
import { len, sub } from '../src/art/skeleton';

test('his death is as long as today\'s, at the same pace; and the game is told of every move as it is drawn', () => {
  const was = JSON.parse(readFileSync('godot/assets/monsters/stoker.json', 'utf8')) as { lens: number[][] };
  assert.equal(SA_MOVES.die.n, was.lens[0][3]);
  const told = (JSON.parse(readFileSync('godot/assets/monsters/stoker_anew_lists.json', 'utf8')) as Record<string, { lists: { name: string; fps: number }[]; moves: Record<string, unknown> }>).stoker_anew;
  SA_LISTS.forEach((l, i) => { assert.equal(told.lists[i].name, l); assert.equal(told.lists[i].fps, SA_MOVES[l].fps); assert.deepEqual(told.moves[l], JSON.parse(JSON.stringify(tableOf(l))), l); });
});
test('LEFT goes to his left, RIGHT to his right, ROUND on the same way more than once round; he ends square to one of his eight ways', () => {
  const b = tableOf('attack').blade as number[][], at = (t: number): number => b[Math.round(t * 30)][0];
  assert.ok(at(0.9) - at(0.733) > 170); assert.ok(at(1.133) - at(1.267) > 140); assert.ok(at(1.3) - at(2.2) > 420);
  for (let i = 40; i <= 65; i++) assert.ok(b[i][0] < b[i - 1][0], `${i}`);
  for (const l of ['attack', 'jet', 'crash', 'cough', 'wheel', 'slam', 'slamB', 'settle'] as const) assert.ok(Math.abs(((SA_MOVES[l].fight!.spin?.(SA_MOVES[l].long) ?? 0) % 45)) < 1e-6, l);
});
test('THE SLAM comes straight down before him, its flat on the floor, its back up, both his fists on the haft from the top of it till it is free', () => {
  for (const [l, way] of [['slam', 0], ['slamB', 22.5]] as const) {
    const b = tableOf(l).blade as number[][], hit = b[21];
    assert.ok(Math.abs(hit[0] - way) < 8, `${l} ${hit[0]}`); assert.ok(hit[2] > 2.7 && hit[3] < 0.2, `${l} ${hit}`);
    for (let i = 11; i <= 35; i++) {
      const f = frameAt(l, i / 30), w = f.x.spade!, off = (p: readonly number[]): number => { const q = [0, 1, 2].map((k) => p[k] - w.top[k]), a = q[0] * w.way[0] + q[1] * w.way[1] + q[2] * w.way[2]; return Math.hypot(...[0, 1, 2].map((k) => q[k] - a * w.way[k])); };
      assert.ok(off(f.s.handL) < 3.5 && off(f.s.handR) < 1.5, `${l} ${i}: ${off(f.s.handL).toFixed(1)} ${off(f.s.handR).toFixed(1)}`);
      if (i >= 19) assert.ok(w.face[2] < 0.55, `${l} ${i}: his scoop's hollow ${w.face[2]}`);
      if (i >= 20) assert.ok(w.face[2] < 0, `${l} ${i}`);
    }
  }
});
test('one list goes over into the next without a leap', () => {
  const on = (a: string, ta: number, b: string, tb: number, by: number): void => { const p = bonesAt(SA_MOVES[a], ta), q = bonesAt(SA_MOVES[b], tb); for (const k of ['pelvis', 'neck', 'handL', 'handR', 'toeL', 'toeR'] as const) assert.ok(len(sub(p[k], q[k])) < by, `${a} to ${b} ${k}: ${len(sub(p[k], q[k])).toFixed(1)}`); };
  on('start', 0.8, 'run', 0, 1); on('wheel', 0.5, 'run', 0, 1); on('attack', 3.4, 'idle', 0, 200); on('crash', 2.6, 'idle', 0, 3); on('cough', 1.62, 'idle', 0, 3); on('swell', 1.32, 'jet', 0, 30); on('jet', 0, 'cough', 0, 16);
  on('coil', 1.4, 'attack', 1.1, 8); on('attack', 1.27, 'settle', 0, 8); on('slam', 1.5, 'idle', 0, 3); on('slamB', 1.5, 'idle', 0, 3);
});
test('neither his feet nor his shovel go under the floor (but where he drives it in)', () => {
  for (const l of SA_LISTS) for (let i = 0; i < SA_MOVES[l].n; i++) {
    const f = frameAt(l, i / SA_MOVES[l].fps);
    for (const p of [f.s.toeL, f.s.toeR, f.s.heelL, f.s.heelR]) assert.ok(p[2] > -2.5, `${l} ${i}: a foot at ${p[2].toFixed(1)}`);
    if (f.x.spade && !SA_MOVES[l].fight?.dig?.(i / 30) && !SA_MOVES[l].fight?.stuck) assert.ok(f.x.spade.lip[2] > -1.5, `${l} ${i}: the lip at ${f.x.spade.lip[2].toFixed(1)}`);
  }
});
test('no joint of him leaps from one picture to the next but where he is quick', () => {
  const quick: Record<string, readonly [number, number][]> = { attack: [[0, 2.24]], start: [[0, 0.16], [0.66, 0.84]], wheel: [[0, 0.5]], crash: [[0, 0.72]], brake: [[0, 0.6]], swell: [[0, 0.42], [1.2, 1.34]], cough: [[0, 0.24], [1.2, 1.4]], slam: [[0, 0.5], [0.59, 0.71], [1.17, 1.5]], slamB: [[0, 0.5], [0.59, 0.71], [1.17, 1.5]], coil: [[0, 0.86], [1.24, 1.4]], settle: [[0, 0.5]] };
  for (const l of Object.keys(quick)) for (let i = 1; i < SA_MOVES[l].n; i++) {
    const t = i / 30, most = quick[l].some(([a, b]) => t > a && t <= b) ? (l.startsWith('slam') ? 78 : 70) : 21, p = bonesAt(SA_MOVES[l], t - 1 / 30), q = bonesAt(SA_MOVES[l], t);
    for (const k of ['pelvis', 'neck', 'handL', 'handR', 'elbowL', 'elbowR', 'kneeL', 'kneeR'] as const) assert.ok(len(sub(p[k], q[k])) < most, `${l} ${i} ${k}: ${len(sub(p[k], q[k])).toFixed(1)}`);
  }
});
test('the pictures of his blows are painted each for itself, and what stands for a picture is painted', () => {
  for (const [l, a, b] of [['attack', 22, 67], ['run', 0, 7], ['wheel', 0, 14], ['crash', 0, 7], ['brake', 0, 17], ['jet', 0, 11], ['slam', 14, 23], ['slamB', 14, 23], ['die', 26, 50]] as const) for (let i = a; i <= b; i++) assert.equal(shownAs(SA_MOVES[l], i), i, `${l} ${i}`);
  for (const l of SA_LISTS) for (let i = 0; i < SA_MOVES[l].n; i++) { const j = shownAs(SA_MOVES[l], i); assert.equal(shownAs(SA_MOVES[l], j), j, `${l} ${i}`); }
});
test('his gear lies where the game lays it', () => {
  const f = frameAt('die', 4.2), g = gearAt('dying', 4.2, f.s)!;
  assert.ok(Math.hypot(g.c[0] - GEAR_REST[0], g.c[1] - GEAR_REST[1]) < 1);
});
test('his arrival ends as he stands in his fight', () => {
  const a = moveFrame(ACT, 3.6).s, b = bonesAt(SA_MOVES.idle, 0);
  for (const k of ['pelvis', 'neck', 'handL', 'handR', 'kneeL', 'kneeR', 'toeL', 'toeR'] as const) assert.ok(len(sub(a[k], b[k])) < 1.5, `${k} ${len(sub(a[k], b[k])).toFixed(2)}`);
});
