// THE CITY'S SMALL ONES' BLOWS, their points for the force card, from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/city_force.ts ; node tools/force_card.mjs --body docs/art/attacks/city_small/*/force.json
// (the patient's scream strikes with no part of its body: no card)
import fs from 'node:fs';
import { QUILL_NIB, folkFrame } from '../src/art/city_folk';
import type { CityPose, Folk } from '../src/art/city_folk';
import type { InkPose, RatPose } from '../src/art/city_beasts';
import { folkLists, inkClips, ratClips } from '../src/art/city_moves';
import { Fig, jointsOf, seg } from '../src/art/desert_kit';
import { add, mul, norm, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
void QUILL_NIB;
const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const q = project(g.W(p), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
const mid = (a: V3, b: V3): V3 => mul(add(a, b), 0.5);
interface B { name: string; what: string; frames: number; hit: number; from: number; to: number; ends: 'through' | 'buried'; H: number; weapon: (f: number) => V3; chest: (f: number) => V3 }
const folk = (who: Folk, name: string, what: string, from: number, hit: number, to: number, ends: B['ends'], weapon: (p: CityPose) => V3): B => {
  const c = folkLists(who).attack, F = folkFrame(who);
  return { name, what, frames: c.frames, hit, from, to, ends, H: 58, weapon: (f) => weapon(c.pose(f)), chest: (f) => jointsOf(F, c.pose(f)).chest.to([1, 0, 42]) };
};
const J = (w: Folk, p: CityPose) => jointsOf(folkFrame(w), p);
const rat = ratClips().attack, ink = inkClips().attack;
const ratAt = (p: RatPose, q: V3): V3 => seg([0, 0, 8], p.fore, 0, p.bendy, [0, 0, 0], seg([-8, 0, 6], p.lean, p.roll, p.yaw, p.at)).to(q);
const BLOWS: B[] = [
  folk('porter', 'hushed_grab', 'the lunge and grab; its weapon both hands', 0, 18, 28, 'through', (p) => { const j = J('porter', p); return mid(j.arm.R.fist, j.arm.L.fist); }),
  folk('scribe', 'scribe_flick', "the ink cast overarm; its weapon the quill's end", 0, 19, 29, 'through', (p) => add(J('scribe', p).arm.R.fist, mul(norm(p.tool ?? [1, 0, 0]), 29))),
  folk('reaper', 'sickle_throw', "the sickle flung; its weapon the hook's far end, and once it is gone the hand", 0, 23, 32, 'through', (p) => add(J('reaper', p).arm.R.fist, p.tool ? mul(norm(p.tool), 20) : [0, 0, 0])),
  { name: 'rat_bite', what: 'the leap and bite; its weapon its teeth', frames: 31, hit: 15, from: 0, to: 24, ends: 'buried', H: 20, weapon: (f) => ratAt(rat.pose(f), [20, 0, 7]), chest: (f) => ratAt(rat.pose(f), [4, 0, 8]) },
  { name: 'ink_lash', what: 'both claws raked down across; its weapon the claws', frames: 40, hit: 18, from: 0, to: 30, ends: 'through', H: 36, weapon: (f) => { const p: InkPose = ink.pose(f); return p.handR; }, chest: (f) => { const p: InkPose = ink.pose(f); return seg([0, 0, 11], p.lean, 0, p.turn, p.hip).to([0, 0, 22]); } },
];
for (const b of BLOWS) {
  const fs0 = Array.from({ length: b.to - b.from + 1 }, (_, i) => b.from + i);
  const weapon = fs0.map((f) => at(b.weapon(f)));
  const hit = b.hit - b.from;
  const dir = `docs/art/attacks/city_small/${b.name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the city's small ones: ${b.what}`, class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/city_force.ts', H: b.H / 2, struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: fs0.length - 1 }, endsOn: b.ends, weapon, chest: fs0.map((f) => at(b.chest(f))), target: weapon[hit], notes: { frames: `frames ${b.from} to ${b.to} of its list attack; its blow on frame ${b.hit}` } }));
}
