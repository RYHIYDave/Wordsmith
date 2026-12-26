// THE NEW NECROMANCER'S AND HER DEAD'S force cards' points, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4), as tools/heroes6_gladiator_force.ts takes the Gladiator's.
//   node --import tsx tools/necro_new_b_force.ts <folder> ; then node tools/force_card.mjs --body <folder>/<move>/force.json
import fs from 'node:fs';
import { NB_BODY, restPose, scytheOf } from '../src/art/necro_new_b';
import { QUEEN, WHEEL } from '../src/art/necro_new_moves';
import { stage } from '../src/art/skin';
import { lerp3, solve } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
const st = turnedStage(stage('front', 0, 0), WU_SPIN.side.spin), r2 = (v: number): number => Math.round(v * 100) / 100, dir = process.argv[2];
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = solve(NB_BODY, restPose().q), H = r2(at([s0.head[0], s0.head[1], 0])[1] - at([s0.head[0], s0.head[1], s0.head[2] + NB_BODY.headR[2]])[1]);
// (a tile to the right of the screen is 45.25 picture dots, 22.6 game px; a skeleton is 35 tall)
const TILE = 22.63, STRUCK = 35;
const LIST = [
  ['tap1', 'QUICK', 'the First Swath', 2.4, {}],
  ['tap2', 'QUICK', 'the Round', 2.4, {}],
  ['tap3', 'QUICK', 'the Gathering', 2.0, {}],
  // (a thing thrown, the first of its kind: no bar yet. Its point is the blade's, in her hands till the 8th picture and on the wheel in the air from then on: 14 tiles a second)
  ['big_go', 'NEW', 'the Harvest let go', 4.0, { kind: 'throw', whose: 'hero' }],
] as const;
const wheel = (t: number): [number, number] => { const l = WHEEL[t < 3 ? 'wheel_from_3' : 'wheel_3'], sc = l.sc(t < 3 ? t : (t - 3) % l.n), [x, y] = at(scytheOf(sc!).edge(1)); return [r2(x + ((14 * t) / 30) * TILE), y]; };
for (const [mv, cls, name, tiles, more] of LIST) {
  const L = QUEEN[mv];
  if (!L) continue;
  const weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < L.n; i++) { const p = L.pose(i, 0), s = solve(NB_BODY, p.q); weapon.push(p.gone ? wheel(i - (L.hit as number)) : at(scytheOf(p.scythe).edge(1))); chest.push(at(lerp3(s.ribs, s.neck, 0.5))); }
  const c = L.hit as number, y = Math.max(-STRUCK, Math.min(0, weapon[c][1])), d = `${dir}/${mv}`;
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(`${d}/force.json`, JSON.stringify({ move: `the Necromancer: ${name}`, class: cls, made: 'new', view: 'facing the right of the screen, due east (her side `side`)', points: 'from the sculpt: tools/necro_new_b_force.ts', H, struckH: STRUCK, gameHitFrame: c,
    beats: { start: 0, contact: c, end: L.n - 1 }, endsOn: 'through', weapon, chest, target: mv === 'big_go' ? [weapon[c][0], Math.max(-44, weapon[c][1])] : [r2(tiles * TILE), y], fx: {}, notes: { target: mv === 'big_go' ? 'where the wheel leaves her hands (as the Warrior\'s thrown axe is carded: docs/art/attacks/warrior/throw)' : `a skeleton ${tiles} tiles before her; her Reap reaches 2.4 (heroes/six.gd)` }, ...more }));
}
console.log('H', H, 'game px');

// --- HER DEAD: what each strikes with: the point of the rib, of the claw on his fist, of the claw on the spear; the giant's middle claw. Each keeps whom he strikes as far off as his weapon wants (KEEPS).
import { BODY, deadRest } from '../src/art/necro_new_dead';
import type { DeadKind } from '../src/art/necro_new_dead';
import { KEEPS, deadLists } from '../src/art/necro_new_dead_moves';
import { deadPoint } from '../src/art/necro_new_dead';
for (const [kind, name] of [['rib', 'the eager one, his rib'], ['wall', 'the stubborn one, his claw'], ['lance', 'the proud one, his spear'], ['giant', 'the giant, his great hand']] as const) {
  const L = deadLists(kind as DeadKind)[kind === 'giant' ? 'giant_strike' : 'dead_strike'], B = BODY[kind as DeadKind], r = solve(B, deadRest(kind as DeadKind).q), h = r2(at([r.head[0], r.head[1], 0])[1] - at([r.head[0], r.head[1], r.head[2] + B.headR[2]])[1]);
  const weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < L.n; i++) { const p = L.pose(i), s = solve(B, p.q); weapon.push(at(deadPoint(kind as DeadKind, p))); chest.push(at(lerp3(s.ribs, s.neck, 0.5))); }
  const c = L.hit as number, d = `${dir}/dead_${kind}`, y = Math.max(-STRUCK, Math.min(0, weapon[c][1]));
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(`${d}/force.json`, JSON.stringify({ move: `the Necromancer's dead: ${name}`, class: 'QUICK', made: 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/necro_new_b_force.ts', H: h, struckH: STRUCK, gameHitFrame: c,
    beats: { start: 0, contact: c, end: L.n - 1 }, endsOn: 'through', weapon, chest, target: [r2(KEEPS[kind as DeadKind] * TILE), y], fx: {}, notes: { target: `a skeleton ${KEEPS[kind as DeadKind]} tiles before him, where his run at it ends (heroes/necromancer_new_dead.gd KEEPS)` } }));
  console.log(kind, 'H', h, 'the point at the hit', weapon[c].join(' '), 'tiles', r2(weapon[c][0] / TILE));
}
