// THE BLOWS OF THE MOUNTAIN'S SECOND HALF, their points for the force card, from the solids' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/mountain2_force.ts && node tools/force_card.mjs --body docs/art/attacks/mountain_two/*/force.json
// (no card for what strikes with no part of the body: the scorpion's acid, the Eyespawn's gaze, the Drowned's bog)
import fs from 'node:fs';
import { CRAWLER_POSES, SIZE as CR, fangs, spine } from '../src/art/mountain2_crawler';
import { DEER_POSES, antler, deerHead } from '../src/art/mountain2_deer';
import { DROWNED_POSES, joints } from '../src/art/mountain2_drowned';
import { GOLEM_POSES, SIZE as GO, golemJoints } from '../src/art/mountain2_golem';
import { SCORPION_POSES, tips } from '../src/art/mountain2_scorpion';
import { SPAWN_POSES, arm, eyeAt } from '../src/art/mountain2_spawn';
import { at, mix3, mul, shot } from '../src/art/mountain2_solid';
import type { Pose, V3 } from '../src/art/mountain2_solid';
const r2 = (v: number): number => Math.round(v * 100) / 100;
const pt = (p: V3, k = 1, v = 0): [number, number] => { const q = shot(mul(p, k), v); return [r2(q[0] / 2), r2(q[1] / 2)]; };
interface B { name: string; what: string; hit: number; from: number; to: number; ends: 'through' | 'buried'; H: number; k?: number; v?: number; pose: (f: number) => Pose; weapon: (q: Pose) => V3; chest: (q: Pose) => V3 }
const BLOWS: B[] = [
  { name: 'golem_hammer', what: 'both fists; its weapon the fists together', hit: 29, from: 0, to: 40, ends: 'buried', H: 92 * GO, k: GO, pose: GOLEM_POSES.slam, weapon: (q) => mix3(golemJoints(q).fistL, golemJoints(q).fistR, 0.5), chest: (q) => golemJoints(q).mid },
  { name: 'golem_boulder', what: 'the boulder bowled; its weapon the hands that throw it', hit: 48, from: 20, to: 60, ends: 'through', H: 92 * GO, k: GO, pose: GOLEM_POSES.roll, weapon: (q) => mix3(golemJoints(q).fistL, golemJoints(q).fistR, 0.5), chest: (q) => golemJoints(q).mid },
  { name: 'crawler_bite', what: 'the reared front brought down; its weapon the fangs', hit: 11, from: 0, to: 20, ends: 'buried', H: 56, k: CR, pose: CRAWLER_POSES.attack, weapon: (q) => mix3(...fangs(q), 0.5), chest: (q) => spine(q)[2].o },
  { name: 'crawler_leap', what: 'the leap; its weapon the fangs', hit: 21, from: 0, to: 30, ends: 'buried', H: 56, k: CR, pose: CRAWLER_POSES.leap, weapon: (q) => mix3(...fangs(q), 0.5), chest: (q) => spine(q)[4].o },
  { name: 'scorpion_snap', what: 'both claws flung forward and shut; its weapon the crusher', hit: 17, from: 0, to: 26, ends: 'buried', H: 44, pose: SCORPION_POSES.snap, weapon: tips, chest: (q) => [q.x, 0, q.h] },
  { name: 'deer_gore', what: "the antler hooked up through; its weapon the antler's point", hit: 19, from: 0, to: 30, ends: 'through', H: 62, v: 7, pose: DEER_POSES.gore, weapon: antler, chest: (q) => at(deerHead(q).T, [10, 0, 0]) },
  { name: 'spawn_lash', what: "the root whipped across; its weapon the root's end", hit: 16, from: 0, to: 26, ends: 'through', H: 54, pose: SPAWN_POSES.lash, weapon: (q) => { const l = arm(q); return l[l.length - 1]; }, chest: (q) => mix3(eyeAt(q), [q.x, 0, q.h], 0.5) },
  { name: 'drowned_grab', what: 'both arms and all his weight; his weapon the hands', hit: 22, from: 0, to: 34, ends: 'buried', H: 54, pose: DROWNED_POSES.grab, weapon: (q) => mix3(...joints(q).hands, 0.5), chest: (q) => at(joints(q).T, [0, 0, 15]) },
];
for (const b of BLOWS) {
  const F = Array.from({ length: b.to - b.from + 1 }, (_, i) => b.pose(b.from + i)), weapon = F.map((q) => pt(b.weapon(q), b.k, b.v)), hit = b.hit - b.from, dir = `docs/art/attacks/mountain_two/${b.name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the mountain's second half: ${b.what}`, class: 'MONSTER', made: 'new', view: b.v === 7 ? 'from its side' : 'facing you, turned right', points: 'from the solid: tools/mountain2_force.ts', H: b.H / 2, struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: F.length - 1 }, endsOn: b.ends, weapon, chest: F.map((q) => pt(b.chest(q), b.k, b.v)), target: weapon[hit], notes: { frames: `frames ${b.from} to ${b.to} of its list; its blow on frame ${b.hit}` } }));
}
