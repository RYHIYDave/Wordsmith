// THE PALACE'S SMALL ONES' BLOWS, their points for the force card, from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/palace_force.ts ; node tools/force_card.mjs --body docs/art/attacks/palace_small/*/force.json
// (no card for what strikes with no part of the body: the Groom's horse, the Lady's light, the Princess's snare, the King's crown)
import fs from 'node:fs';
import { BUILDS, shearTip } from '../src/art/palace_folk';
import type { PalPose, Palace } from '../src/art/palace_folk';
import type { Folk } from '../src/art/city_folk';
import { folkFrame } from '../src/art/city_folk';
import { palaceLists, swanClips } from '../src/art/palace_moves';
import { bendAt, swanBody } from '../src/art/palace_swan';
import { Fig, jointsOf } from '../src/art/desert_kit';
import { add, mul, norm, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const q = project(g.W(p), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
interface B { name: string; what: string; frames: number; hit: number; from: number; to: number; ends: 'through' | 'buried'; H: number; weapon: (f: number) => V3; chest: (f: number) => V3 }
const J = (w: Palace, p: PalPose) => jointsOf(folkFrame(w as unknown as Folk), p);
const one = (w: Palace, list: string, name: string, what: string, hit: number, to: number, ends: B['ends'], weapon: (p: PalPose) => V3, from = 0): B => {
  const c = palaceLists(w)[list], s = BUILDS[w].size;
  return { name, what, frames: c.frames, hit, from, to, ends, H: 58 * s, weapon: (f) => mul(weapon(c.pose(f)), s), chest: (f) => mul(J(w, c.pose(f)).chest.to([1, 0, 42]), s) };
};
const tip = (w: Palace, l: number) => (p: PalPose): V3 => add(J(w, p).arm.R.fist, p.tool ? mul(norm(p.tool), l) : [0, 0, 0]);
const swan = swanClips().attack;
const BLOWS: B[] = [
  { name: 'swan_wing', what: "the lunge and the wing's stroke; its weapon the bend of its wing", frames: swan.frames, hit: 15, from: 0, to: 24, ends: 'through', H: 36, weapon: (f) => bendAt(swan.pose(f)), chest: (f) => swanBody(swan.pose(f)).to([6, 0, 10]) },
  one('gardener', 'attack', 'shear_lunge', "the shear lunge; its weapon the blades' ends", 35, 47, 'through', (p) => shearTip(p, 'gardener' as unknown as Folk)),
  one('guest', 'attack', 'hushing_palm', 'the hushing palm; its weapon the hand', 28, 40, 'through', (p) => J('guest', p).arm.R.fist),
  one('guest', 'knife', 'curved_knife', "the knife cast; its weapon the knife's end, and once it is gone the hand", 28, 40, 'through', tip('guest', 23)),
  one('princess', 'attack', 'vine_lash', 'the lash; its weapon the vine, an arm and a half out from her hand', 24, 34, 'through', (p) => add(J('princess', p).arm.R.fist, [Math.cos((p.vineAz * Math.PI) / 180) * 32, Math.sin((p.vineAz * Math.PI) / 180) * 32, 0])),
  one('prince', 'attack', 'cane_thrust', "the thrust; its weapon the cane's end", 26, 34, 'through', tip('prince', -28)),
  one('queen', 'attack', 'comb_stab', "the stab; its weapon the comb's teeth", 24, 34, 'through', tip('queen', 21)),
  one('king', 'attack', 'king_burst', "the sword brought down as his line bursts; its weapon its point", 64, 74, 'buried', tip('king', 47), 46),
];
for (const b of BLOWS) {
  const fs0 = Array.from({ length: b.to - b.from + 1 }, (_, i) => b.from + i);
  const weapon = fs0.map((f) => at(b.weapon(f)));
  const hit = b.hit - b.from;
  const dir = `docs/art/attacks/palace_small/${b.name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the palace's small ones: ${b.what}`, class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/palace_force.ts', H: b.H / 2, struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: fs0.length - 1 }, endsOn: b.ends, weapon, chest: fs0.map((f) => at(b.chest(f))), target: weapon[hit], notes: { frames: `frames ${b.from} to ${b.to} of its list; its blow on frame ${b.hit}` } }));
}
