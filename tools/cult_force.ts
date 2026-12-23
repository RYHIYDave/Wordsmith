// THE CULT'S BLOWS, their points for the force card, from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/cult_force.ts ; node tools/force_card.mjs --body docs/art/attacks/cult/*/force.json
import fs from 'node:fs';
import { SIZE, manOf } from '../src/art/cult_anew';
import type { CuPose, Who } from '../src/art/cult_anew';
import { cultLists } from '../src/art/cult_moves';
import { Fig, jointsOf } from '../src/art/desert_kit';
import { add, mul, norm, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const J = (p: CuPose) => jointsOf(manOf(0), p);
const flame = (p: CuPose): V3 => add(J(p).arm.L.fist, [2, 0, 1]);
const tip = (p: CuPose): V3 => add(J(p).arm.R.fist, mul(norm(p.blade), 20.5));
const censer = (p: CuPose): V3 => { const d = norm(p.staff as V3); return add(add(J(p).arm.R.fist, mul(d, 68 - p.under + 6)), mul(norm(add([0, 0, -1], p.swing)), 9)); };
interface B { who: Who; list: string; weapon: (p: CuPose) => V3; from: number; hit: number; to: number; ends: 'through' | 'buried'; what: string; kind?: string; floor?: boolean; carried?: boolean }
const BLOWS: Record<string, B> = {
  cultist_throw: { who: 'cultist', list: 'attack', weapon: flame, from: 0, hit: 36, to: 59, ends: 'through', what: 'the flame hurled overhead with both hands; its weapon the hands that hold it', floor: true },
  knife_rip: { who: 'dagger', list: 'attack', weapon: tip, from: 0, hit: 15, to: 21, ends: 'through', what: "the first cut, up across; its weapon the dagger's point" },
  knife_leap: { who: 'dagger', list: 'attack', weapon: tip, from: 29, hit: 36, to: 81, ends: 'buried', what: "the leap, both hands on the dagger, down; its weapon the dagger's point", floor: true },
  priest_bolt: { who: 'priest', list: 'attack', weapon: flame, from: 0, hit: 22, to: 32, ends: 'through', what: 'his fire flung overarm; its weapon the hand that holds it', floor: true },
  priest_censer: { who: 'priest', list: 'censer', weapon: censer, from: 0, hit: 24, to: 42, ends: 'buried', what: 'the censer once round over his head and down on the floor; its weapon the censer', floor: true },
};
for (const [name, b] of Object.entries(BLOWS)) {
  const c = cultLists(b.who)[b.list];
  const k = SIZE[b.who] / 2;
  const at = (p: V3, f: number): [number, number] => { const go = c.carry && !c.loop ? c.carry(f)[0] : 0; const q = project(g.W([p[0] + go, p[1], p[2]]), 'front'); return [r2(q[0] * k), r2(q[1] * k)]; };
  const fs0 = Array.from({ length: b.to - b.from + 1 }, (_, i) => b.from + i);
  const weapon = fs0.map((f) => at(b.weapon(c.pose(f)), f));
  const hit = b.hit - b.from;
  const w = b.weapon(c.pose(b.hit));
  const foot = at([w[0], 0, 0], b.hit);
  const dir = `docs/art/attacks/cult/${name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({
    move: `the cult anew: ${b.who}, ${b.what}`, class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/cult_force.ts',
    H: r2(58 * k), struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: fs0.length - 1 }, endsOn: b.ends, weapon,
    chest: fs0.map((f) => at(J(c.pose(f)).chest.to([1, 0, 39]), f)), target: b.floor ? weapon[hit] : [foot[0], r2(Math.max(foot[1] - 31, Math.min(foot[1], weapon[hit][1])))],
    notes: { frames: `frames ${b.from} to ${b.to} of its list \`${b.list}\`; its blow on frame ${b.hit}` },
  }));
}
