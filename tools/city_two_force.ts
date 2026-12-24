// THE CITY'S SECOND HALF'S BLOWS, their points for the force card, from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/city_two_force.ts ; node tools/force_card.mjs --body docs/art/attacks/city_two/*/force.json
// (no card for what strikes with no part of the body: the lantern, the net, the marble flung)
import fs from 'node:fs';
import { HALB, HAND_AT, HOOK, MALL, TWO_BUILD, settle } from '../src/art/city_two';
import type { Two, TwoPose } from '../src/art/city_two';
import { houndLists, twoLists } from '../src/art/city_two_moves';
import { HOUND_SIZE, houndParts } from '../src/art/city_hound';
import { Fig } from '../src/art/desert_kit';
import { add, mul, norm, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const q = project(g.W(p), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
interface B { name: string; what: string; frames: number; hit: number; from: number; to: number; ends: 'through' | 'buried'; H: number; weapon: (f: number) => V3; chest: (f: number) => V3 }
const one = (w: Two, list: string, name: string, what: string, hit: number, to: number, ends: B['ends'], weapon: (p: TwoPose) => V3, from = 0): B => {
  const c = twoLists(w)[list], s = TWO_BUILD[w].size;
  return { name, what, frames: c.frames, hit, from, to, ends, H: 58 * s, weapon: (f) => mul(weapon(settle(w, c.pose(f))), s), chest: (f) => mul(HAND_AT(w, c.pose(f)).chest.to([1, 0, 42]), s) };
};
const tip = (w: Two, l: number) => (p: TwoPose): V3 => add(HAND_AT(w, p).arm.R.fist, mul(norm(p.tool as V3), l));
const dog = houndLists().attack;
const BLOWS: B[] = [
  { name: 'hound_pounce', what: 'the pounce; its weapon its forepaws', frames: dog.frames, hit: 18, from: 0, to: 26, ends: 'buried', H: 38, weapon: (f) => mul(dog.pose(f).feet[0], HOUND_SIZE), chest: (f) => mul(houndParts(dog.pose(f)).fore.to([8, 0, 20]), HOUND_SIZE) },
  one('watchman', 'attack', 'halberd_chop', "the chop; its weapon the halberd's blade", 26, 36, 'buried', tip('watchman', HALB.blade)),
  one('sergeant', 'attack', 'sergeant_chop', "the sergeant's chop; the same", 26, 36, 'buried', tip('sergeant', HALB.blade)),
  one('dredger', 'attack', 'hook_thrust', "the thrust; its weapon the hook's point", 22, 30, 'through', tip('dredger', HOOK.tip)),
  one('carter', 'attack', 'whip_crack', "the crack; its weapon the lash's middle", 25, 34, 'through', (p) => p.lash[9]),
  one('orderly', 'attack', 'mallet_blow', "the blow; its weapon the mallet's head", 26, 38, 'buried', tip('orderly', MALL.head)),
  one('orderly', 'gurney', 'mallet_drive', "the drive into the gurney; its weapon the mallet's head", 29, 38, 'through', tip('orderly', MALL.head)),
  one('keeper', 'attack', 'marble_slam', 'the marble head brought down', 26, 38, 'buried', (p) => p.ball, 17),
];
for (const b of BLOWS) {
  const fs0 = Array.from({ length: b.to - b.from + 1 }, (_, i) => b.from + i);
  const weapon = fs0.map((f) => at(b.weapon(f)));
  const hit = b.hit - b.from;
  const dir = `docs/art/attacks/city_two/${b.name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the city's second half: ${b.what}`, class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/city_two_force.ts', H: b.H / 2, struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: fs0.length - 1 }, endsOn: b.ends, weapon, chest: fs0.map((f) => at(b.chest(f))), target: weapon[hit], notes: { frames: `frames ${b.from} to ${b.to} of its list; its blow on frame ${b.hit}` } }));
}
