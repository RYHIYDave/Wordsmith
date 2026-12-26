// HER DEAD COURT'S FORCE CARDS' POINTS, from their own joints (docs/art/ATTACK_STANDARD.md 4.3, 4.4), as tools/necro_new_b_force.ts took them for her dead before these.
//   node --import tsx tools/necro_dead_court_force.ts <folder> [kind,kind] ; then node tools/force_card.mjs --body <folder>/*/force.json
import fs from 'node:fs';
import { BUILD, GROW, STANDS, build, tipOf } from '../src/art/necro_dead_court';
import type { CourtPose, Kind } from '../src/art/necro_dead_court';
import { KEEPS, courtLists } from '../src/art/necro_dead_court_moves';
import { SIDES, at } from '../src/art/dead_solid';
import type { V3 } from '../src/art/dead_solid';

const [dir, kinds = 'blade,claws,spear,guard,giant'] = process.argv.slice(2), V = SIDES[7], r2 = (v: number): number => Math.round(v * 100) / 100;
/** A place of his in game px (two dots each) as he faces the right of the screen, due east. */
const px = (p: V3, k: number): [number, number] => [r2((p[0] * V.f[0] + p[1] * V.l[0]) * 1.1547 * k / 2), r2(((p[0] * V.f[1] + p[1] * V.l[1]) * 0.57735 - p[2]) * k / 2)];
// (a tile along the way he faces: 45.25 picture dots, 22.63 game px; a skeleton is 35 game px tall)
const TILE = 22.63, STRUCK = 35;
/** What a blow is where it is no swing that goes through: the thrust and the shield (a kind with no bar of its own yet), the great blade that stays in the floor. */
const AS: Record<string, object> = { spear_strike: { class: 'NEW', kind: 'thrust', whose: 'hero', endsOn: 'buried' }, guard_strike2: { class: 'NEW', kind: 'shield', whose: 'hero', endsOn: 'buried' }, giant_strike: { endsOn: 'buried' } };
for (const kind of kinds.split(',') as Kind[]) {
  const G = GROW[kind], F0 = build(kind, 2, STANDS[kind]).F, H = r2((at(F0.skull, [0, 0, 10.7 * BUILD[kind].k])[2] * G) / 2), L = courtLists(kind);
  for (const name of ['strike', 'strike2']) {
    const M = L[name];
    if (!M?.pose || M.hit === undefined) continue;
    const P = Array.from({ length: M.n }, (_, i) => M.pose!(i)), Fs = P.map((p: CourtPose) => build(kind, 2, p).F), weapon = Fs.map((F, i) => px(tipOf(kind, F, P[i], name), G)), chest = Fs.map((F) => px(at(F.chest, [0, 0, 8]), G)), c = M.hit, d = `${dir}/${kind}_${name}`;
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(`${d}/force.json`, JSON.stringify({ move: `the Necromancer's dead court: ${kind}, ${name}`, class: 'QUICK', made: 'new', view: 'facing the right of the screen, due east (his side 7)', points: 'from the joints: tools/necro_dead_court_force.ts', H, struckH: STRUCK, gameHitFrame: c,
      beats: { start: 0, contact: c, end: M.n - 1 }, endsOn: 'through', weapon, chest, target: [r2(KEEPS[kind] * TILE), Math.max(-STRUCK, Math.min(0, weapon[c][1]))], fx: {}, notes: { target: `a skeleton ${KEEPS[kind]} tiles before him, where his run at it ends (heroes/necromancer_new_dead.gd KEEPS)` }, ...AS[`${kind}_${name}`] }));
    console.log(kind, name, 'H', H, 'the point at the hit', weapon[c].join(' '), '=', r2(weapon[c][0] / TILE), 'tiles; lowest point over the floor', r2(Math.min(...Fs.map((F, i) => tipOf(kind, F, P[i], name)[2]))));
  }
}
