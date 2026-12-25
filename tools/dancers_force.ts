// THE DANCERS' AND THE SHADES' BLOWS, their points for the force card, from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/dancers_force.ts ; node tools/force_card.mjs --body docs/art/attacks/dancers_small/*/force.json
// (no card for the Reflections: their blows are the heroes' own pictures, dot for dot)
import fs from 'node:fs';
import { DBUILD, dframe, drest } from '../src/art/dancers_anew';
import type { DancePose, Dancer } from '../src/art/dancers_anew';
import { dancerClips } from '../src/art/dancers_moves';
import { RFRAME, RIME_REST, RIME_SIZE, SHAPE_SIZE } from '../src/art/shades_anew';
import { RIME_CLIPS, SHAPE_CLIPS } from '../src/art/shades_moves';
import { D, Fig, jointsOf } from '../src/art/desert_kit';
import { mul, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const q = project(g.W(p), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
interface B { name: string; what: string; frames: number; hit: number; from: number; to: number; ends: 'through' | 'buried'; H: number; weapon: (f: number) => V3; chest: (f: number) => V3 }
/** (a dancer's points turned and carried as all of him is) */
const turned = (p: V3, q: DancePose): V3 => { const a = q.turn * D; return [p[0] * Math.cos(a) - p[1] * Math.sin(a) + q.at[0], p[0] * Math.sin(a) + p[1] * Math.cos(a) + q.at[1], p[2] + q.at[2]]; };
const dancer = (w: Dancer, list: string, name: string, what: string, hit: number, from: number, to: number, weapon: (q: DancePose) => V3): B => {
  const c = dancerClips(w)[list], s = DBUILD[w].size, pose = (f: number): DancePose => ({ ...drest(w), ...c.pose(f) });
  return { name, what, frames: c.frames, hit, from, to, ends: 'through', H: 58 * s, weapon: (f) => mul(turned(weapon(pose(f)), pose(f)), s), chest: (f) => mul(turned(jointsOf(dframe(w), pose(f)).chest.to([1, 0, 42]), pose(f)), s) };
};
const J = (w: Dancer) => (q: DancePose) => jointsOf(dframe(w), q);
const rime = (f: number) => jointsOf(RFRAME, { ...RIME_REST, ...RIME_CLIPS.attack.pose(f) });
const BLOWS: B[] = [
  ...(['hare', 'heron', 'moon', 'bull'] as const).map((w) => dancer(w, 'spin', `${w}_spin`, 'the whirling spin; its weapon the hand flung out', 24, 0, 40, (q) => J(w)(q).arm.R.fist)),
  ...(['heron', 'bull'] as const).map((w) => dancer(w, 'attack', `${w}_fling`, 'the partner flung; his weapon his hands, that let her go', 36, 0, 46, (q) => J(w)(q).arm.R.fist)),
  { name: 'shape_grip', what: "the grip; its weapon the hand that shuts", frames: 52, hit: 22, from: 0, to: 30, ends: 'through', H: 62, weapon: (f) => mul(SHAPE_CLIPS.attack.pose(f).handR, SHAPE_SIZE), chest: (f) => mul(SHAPE_CLIPS.attack.pose(f).hump, SHAPE_SIZE) },
  { name: 'shape_swoop', what: "the swoop's grip; its weapon the hand that shuts", frames: 52, hit: 22, from: 0, to: 30, ends: 'through', H: 62, weapon: (f) => mul(SHAPE_CLIPS.swoopLeft.pose(f).handR, SHAPE_SIZE), chest: (f) => mul(SHAPE_CLIPS.swoopLeft.pose(f).hump, SHAPE_SIZE) },
  { name: 'rime_breath', what: 'the rime breath; its weapon its head, thrown down behind the breath', frames: 76, hit: 25, from: 0, to: 40, ends: 'through', H: 62, weapon: (f) => mul(rime(f).head.to([4, 0, 50]), RIME_SIZE), chest: (f) => mul(rime(f).chest.to([1, 0, 42]), RIME_SIZE) },
];
for (const b of BLOWS) {
  const fs0 = Array.from({ length: b.to - b.from + 1 }, (_, i) => b.from + i);
  const weapon = fs0.map((f) => at(b.weapon(f)));
  const hit = b.hit - b.from, dir = `docs/art/attacks/dancers_small/${b.name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the dancers and the shades: ${b.what}`, class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/dancers_force.ts', H: b.H / 2, struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: fs0.length - 1 }, endsOn: b.ends, weapon, chest: fs0.map((f) => at(b.chest(f))), target: weapon[hit], notes: { frames: `frames ${b.from} to ${b.to} of its list; its blow on frame ${b.hit}` } }));
}
