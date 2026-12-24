// THE GUNSLINGER'S SHOTS, MEASURED for tools/force_card.mjs: the end of the wand that speaks and the middle of his chest, picture by picture, facing the right of
// the screen, from his own joints.   node --import tsx tools/heroes6_spellslinger_force.ts <force.json>
// @ts-ignore - node typings are not part of this project
import { writeFileSync } from 'node:fs';
import { WAND, wandsOf } from '../src/art/heroes6/spellslinger';
import { SL_MOVES, TAP_HIT, stateAt } from '../src/art/heroes6/spellslinger_moves';
import { WU_SPIN, spun } from '../src/art/warrior_up';
import { add, lerp3, mul, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
const at = (p: V3): [number, number] => { const [x, y] = project(spun(p, WU_SPIN.side.spin), 'front'); return [Math.round(x * 100) / 100, Math.round(y * 100) / 100]; };
const stand = stateAt(SL_MOVES.stand, 0).s, H = at([0, 0, 0])[1] - at(add(stand.head, [0, 0, 4]))[1];
const one = (name: string, hand: 'l' | 'r', hit: number): object => {
  const m = SL_MOVES[name], n = Math.round(m.long * 30), weapon: [number, number][] = [], chest: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const f = stateAt(m, i / 30), g = wandsOf(f.q)[hand]; weapon.push(at(add(hand === 'l' ? f.s.handL : f.s.handR, mul(g, WAND.fore)))); chest.push(at(lerp3(f.s.ribs, f.s.neck, 0.5))); }
  const w = weapon[hit];
  return { move: `The Gunslinger, ${name}`, class: 'NEW', kind: 'shot', whose: 'hero', made: 'new', view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/heroes6_spellslinger_force.ts', H, struckH: 62, gameHitFrame: hit, beats: { start: 0, contact: hit, end: n }, endsOn: 'through', weapon, chest, target: [w[0] + 120, w[1]], fx: { smear: 0, burst: 0, hold: 0, kick: 0, rocked: 0, flash: false } };
};
writeFileSync(process.argv[2], JSON.stringify([one('tap1', 'l', TAP_HIT[0]), one('tap2', 'r', TAP_HIT[1]), one('tap3', 'l', TAP_HIT[2])]));
