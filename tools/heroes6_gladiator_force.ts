// THE GLADIATOR'S force cards' points, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4), as tools/warrior_moves_force.ts takes the Warrior's.
//   npx tsx tools/heroes6_gladiator_force.ts <folder> ; then node tools/force_card.mjs --body <folder>/<move>/force.json
import fs from 'node:fs';
import { edgeOf } from './heroes6_gladiator_lib';
import { MOVES, REST, poseAt } from '../src/art/heroes6/gladiator_moves';
import { ONE, SHIELD, TWO } from '../src/art/heroes6/gladiator_ways';
import { G_BUILD, G_SIDES, posed } from '../src/art/heroes6/gladiator';
import { stage } from '../src/art/skin';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { turnedStage } from '../src/art/warrior_up';
const st = turnedStage(stage('front', 0, 0), G_SIDES.side), r2 = (v: number): number => Math.round(v * 100) / 100, dir = process.argv[2];
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = posed(REST).s, H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s0.head[0], s0.head[1], s0.head[2] + G_BUILD.headR[2]])[1]);
const TURNS = 'three whole turns that never stop are his wind-up, and the throw is one long sweep out of them: that is the move; agreed by the main chat, 24 Dec 2026';
const SHIELD_LIST = [
  ['tap1', 'R', 'NEW', 'the stab from behind the shield', 5, 1.7, 0, { kind: 'thrust', whose: 'hero' }],
  ['tap2', 'S', 'NEW', "the shield's edge across the face", 5, 1.3, 0, { kind: 'shield edge', whose: 'hero' }],
  ['tap3', 'R', 'QUICK', 'the sword round his whole body', 8, 1.7, 0, {}],
  ['hold', 'R', 'HEAVY', 'the Finish, his turn under them', 17, 1.7, 9, {}],
  ['big_go', 'S', 'NEW', 'the Discus let go', 7, 2.2, 0, { kind: 'throw', whose: 'hero', exceptions: { windupToStrike: TURNS, strikeFrames: TURNS } }],
] as const;
// (`ways` after the folder: his other two ways)
const WAY_LIST = [
  ['one:tap1', 'R', 'NEW', 'the lunge flat out', 8, 2.4, 0, { kind: 'thrust', whose: 'hero' }],
  ['one:tap2', 'R', 'HEAVY', 'from over his left shoulder down through', 9, 2.0, 0, {}],
  ['one:tap3', 'R', 'HEAVY', 'once round on one heel', 10, 2.0, 0, {}],
  ['one:hold', 'R', 'HEAVY', 'the Finish, the one cut', 11, 2.0, 0, {}],
  ['one:big_go', 'R', 'HEAVY', 'the Long Cut let go', 8, 2.4, 0, {}],
  ['two:tap1', 'R', 'QUICK', 'right and left, crossed', 5, 1.4, 0, {}],
  ['two:tap2', 'R', 'NEW', 'both torn open at once', 5, 1.2, 0, { kind: 'two short blades torn open backhanded', whose: 'hero' }],
  ['two:tap3', 'R', 'QUICK', 'a leap with one turn', 8, 1.3, 0, {}],
  ['two:hold', 'R', 'HEAVY', 'the Finish, his turns under the sword (to the catch; the tearing out after it is a blow of its own)', 18, 1.6, 9, {}, 39],
  ['two:heads', 'R', 'NEW', 'over their heads: from one shoulder to the next, both cut down as his foot lands, and on', 9, 0.8, 0, { kind: 'two short blades cut down from above', whose: 'hero' }],
] as const;
// (one leap of his big move as the game plays it, heroes/big/gladiator_two.gd: a leap over in 0.3 s, the cut landing as it ends, a tenth of a second there, off to the next)
const HEADS: [string, number][] = [...Array.from({ length: 10 }, (_, i): [string, number] => { const u = i / 9; return u < 0.55 ? ['leap', Math.floor((u / 0.55) * 9)] : ['cut', Math.min(5, Math.floor(((u - 0.55) / 0.45) * 5 + 0.001))]; }), ['cut', 6], ['cut', 7], ['cut', 8], ...[0, 1, 3, 5, 7].map((f): [string, number] => ['leap', f])];
const ways = process.argv[3] === 'ways';
for (const [mv, what, cls, name, contact, tiles, start, more, stop] of (ways ? WAY_LIST : SHIELD_LIST) as readonly (readonly [string, 'R' | 'S', string, string, number, number, number, object, number?])[]) {
  const arms = ways ? (mv.startsWith('one') ? 'one' : 'two') : 'shield', m = ways ? (arms === 'one' ? ONE : TWO)[mv === 'two:heads' ? 'cut' : mv.slice(4)] : SHIELD[mv], weapon: number[][] = [], chest: number[][] = [];
  let last: readonly [V3, V3] | null = null;
  const heads = mv === 'two:heads', end = heads ? HEADS.length - 1 : stop ?? m.n;
  for (let f = start; f <= end; f++) { const p = heads ? poseAt(TWO[HEADS[f][0]], HEADS[f][1], { arms }) : poseAt(m, f, { arms }); last = edgeOf(p, what) ?? last; weapon.push(at((last as readonly [V3, V3])[1])); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  const c = contact - start, d = `${dir}/${mv.replace(':', '_')}`;
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(`${d}/force.json`, JSON.stringify({ move: `the Gladiator: ${name}`, class: cls, made: 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/heroes6_gladiator_force.ts', H, struckH: 35, gameHitFrame: c, beats: { start: 0, contact: c, end: end - start }, endsOn: 'through', weapon, chest, target: [r2(tiles * 32 / Math.SQRT2), r2(Math.max(-35, Math.min(0, weapon[c][1])))], ...more }));
}
console.log('H', H);
