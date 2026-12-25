// THE TROLLS' AND THE CULT'S TWO'S BLOWS, their points for the force card, from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/troll_force.ts ; node tools/force_card.mjs --body docs/art/attacks/small_trolls/*/force.json
import fs from 'node:fs';
import { CLUB, clubOf, trunkOf } from '../src/art/brute2_sculpt';
import type { BrPose } from '../src/art/brute2_sculpt';
import { TROLL_K } from '../src/art/troll_folk';
import type { Troll } from '../src/art/troll_folk';
import { trollCarry, trollLists } from '../src/art/troll_moves';
import { KIN_LISTS, manKin } from '../src/art/troll_cult';
import type { KinPose } from '../src/art/troll_cult';
import { Fig, jointsOf } from '../src/art/desert_kit';
import { add, mul, norm, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const g = new Fig(45), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const q = project(g.W(p), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
interface B { name: string; what: string; hit: number; from: number; to: number; ends: 'through' | 'buried'; H: number; weapon: (f: number) => V3; chest: (f: number) => V3 }
const troll = (who: Troll, list: string, name: string, what: string, hit: number, from: number, to: number, ends: B['ends']): B => {
  const c = trollLists(who)[list], K = TROLL_K[who], q = (f: number): BrPose => c.pose(f).q, go = (f: number, p: V3): V3 => mul(add(p, [trollCarry(who, list, f), 0, 0]), K);
  return { name, what, hit, from, to, ends, H: 62 * K, weapon: (f) => { const b = clubOf(q(f)); return go(f, add(b.end, mul(b.dir, CLUB))); }, chest: (f) => go(f, trunkOf(q(f))([0, 0, 46])) };
};
const kin = (who: 'firepot' | 'chanter', name: string, what: string, hit: number, from: number, to: number, weapon: (q: KinPose) => V3): B => {
  const c = KIN_LISTS[who].attack;
  return { name, what, hit, from, to, ends: 'through', H: 58, weapon: (f) => weapon(c.pose(f)), chest: (f) => jointsOf(manKin, c.pose(f)).chest.to([1, 0, 42]) };
};
const BLOWS: B[] = [
  troll('brute', 'attack', 'brute_swing', "his rampage's first swing; its weapon the club's end", 18, 0, 27, 'through'),
  troll('brute', 'attack', 'brute_back', "his rampage's swing back", 35, 23, 47, 'through'),
  troll('brute', 'attack', 'brute_slam', "his rampage's leaping slam", 71, 42, 84, 'buried'),
  troll('guard', 'swing', 'red_swing', "the red troll's swing", 18, 0, 27, 'through'),
  troll('guard', 'attack', 'red_slam', "the red troll's slam", 25, 0, 34, 'buried'),
  troll('chief', 'attack', 'banner_slam', "the Bannerman's slam", 31, 0, 42, 'buried'),
  kin('firepot', 'pot_lob', "the pot whirled and let go; its weapon the pot, and once it is gone the hand", 30, 20, 41, (q) => add(jointsOf(manKin, q).arm.R.fist, mul(norm(q.cord), q.long + 4))),
  kin('chanter', 'drum_beat', 'the great beat; its weapon the drum', 29, 17, 40, (q) => add(jointsOf(manKin, q).arm.L.fist, mul(norm(q.face), 2.4))),
];
for (const b of BLOWS) {
  const fs0 = Array.from({ length: b.to - b.from + 1 }, (_, i) => b.from + i), weapon = fs0.map((f) => at(b.weapon(f))), hit = b.hit - b.from, dir = `docs/art/attacks/small_trolls/${b.name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the trolls and the cult's two: ${b.what}`, class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/troll_force.ts', H: b.H / 2, struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: fs0.length - 1 }, endsOn: b.ends, weapon, chest: fs0.map((f) => at(b.chest(f))), target: weapon[hit], notes: { frames: `frames ${b.from} to ${b.to} of its list; its blow on frame ${b.hit}` } }));
}
