// THE PALACE'S SOLDIERS' BLOWS, their points for the force card, from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/palace_guards_force.ts ; node tools/force_card.mjs --body docs/art/attacks/palace_guards/*/force.json
// (no card for the Crossbowman's shot: what strikes is the bolt)
import fs from 'node:fs';
import { BODY, PIKE, PLANK, SHARD, STAFF, SWORD, frameOfSoldier, heldRight, tipOf } from '../src/art/palace_soldiers';
import type { SolPose, Soldier } from '../src/art/palace_soldiers';
import { soldierLists } from '../src/art/palace_soldiers_moves';
import { Fig, jointsOf } from '../src/art/desert_kit';
import { add, mul, norm, project, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const q = project(g.W(p), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
interface B { name: string; what: string; frames: number; hit: number; from: number; to: number; ends: 'through' | 'buried'; H: number; weapon: (f: number) => V3; chest: (f: number) => V3 }
const one = (w: Soldier, list: string, name: string, what: string, hit: number, to: number, ends: B['ends'], weapon: (p: SolPose) => V3, from = 0, scale = 1): B => {
  const c = soldierLists(w)[list], s = BODY[w].size;
  return { name, what, frames: c.frames, hit, from, to, ends, H: 58 * s * scale, weapon: (f) => mul(weapon(c.pose(f)), s), chest: (f) => { const p = heldRight(w, c.pose(f)); return mul(jointsOf(frameOfSoldier(w), p).chest.to([1, 0, frameOfSoldier(w).shoulder[2] - 2]), s); } };
};
const tip = (w: Soldier, l: number, left = false) => (p: SolPose): V3 => tipOf(w, p, l, left);
const BLOWS: B[] = [
  one('partisan', 'attack', 'partisan_thrust', "the long thrust; its weapon the partisan's point", 20, 31, 'through', tip('partisan', PIKE.tip)),
  one('sworder', 'attack', 'sword_thrust', "the same thrust with the sword; its weapon the sword's point", 20, 31, 'through', tip('sworder', SWORD.tip)),
  one('partisan', 'javelin', 'partisan_hurled', "the partisan hurled; its weapon its point, and once it is gone the hand's line", 29, 41, 'through', tip('partisan', 20)),
  one('sworder', 'javelin', 'javelin_hurled', "the javelin hurled; its weapon the hand's line", 37, 49, 'through', tip('sworder', 20), 12),
  one('footman', 'attack', 'tray_flung', "the tray flung; its weapon the tray's middle, a hand's length out of his fist", 26, 38, 'through', (p) => { const a = jointsOf(frameOfSoldier('footman'), p).arm.L; return add(a.fist, mul(norm(sub(a.fist, a.elbow)), 9)); }),
  one('footman', 'candelabrum', 'lights_down', "the lights brought down; its weapon the middle candle", 28, 42, 'buried', tip('footman', 22)),
  one('mirror', 'attack', 'first_slash', "the first of the two; its weapon the right blade's end", 29, 40, 'through', tip('mirror', SHARD.tip)),
  one('mirror', 'attack', 'second_slash', "the second; its weapon the left blade's end", 32, 43, 'through', tip('mirror', SHARD.tip, true)),
  one('mirror', 'fan', 'splinters_thrown', "the splinters thrown; its weapon the right blade's end", 26, 38, 'through', tip('mirror', SHARD.tip)),
  one('knight', 'attack', 'cleave', "the cleave; its weapon the great sword's end", 34, 48, 'buried', tip('knight', PLANK.tip)),
  one('knight', 'sweep', 'low_sweep', "the low sweep; its weapon the great sword's end", 33, 62, 'through', tip('knight', PLANK.tip)),
  one('knight', 'banner', 'banner_driven', "the banner driven into the floor; its weapon the staff's head", 41, 55, 'buried', tip('knight', STAFF.tip * 0.5, true), 10),
];
for (const b of BLOWS) {
  const fs0 = Array.from({ length: b.to - b.from + 1 }, (_, i) => b.from + i);
  const weapon = fs0.map((f) => at(b.weapon(f)));
  const hit = b.hit - b.from;
  const dir = `docs/art/attacks/palace_guards/${b.name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the palace's soldiers: ${b.what}`, class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/palace_guards_force.ts', H: b.H / 2, struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: fs0.length - 1 }, endsOn: b.ends, weapon, chest: fs0.map((f) => at(b.chest(f))), target: weapon[hit], notes: { frames: `frames ${b.from} to ${b.to} of its list; its blow on frame ${b.hit}` } }));
}
