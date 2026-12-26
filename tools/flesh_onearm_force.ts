// THE FORCE OF THE ONE ARM'S FOUR BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, facing you, turned right (his side `front`), thirty a second:
//   npx tsx tools/flesh_onearm_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LEAP, ONE_MOVES, SLAM, SWING, THROW, momentOf } from '../src/art/fleshmancer_onearm_moves';
import { moment } from '../src/art/fleshmancer_onearm';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { BIG } from '../src/art/fleshmancer_fight_moves';
import { stage } from '../src/art/skin';
import { add, lerp3, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2] ?? 'docs/art/attacks/fleshmancer/one_arm', st = stage(EIGHT_VIEW.front, 0, 0), xy = (p: V3): number[] => st.at(p).slice(0, 2).map((v) => +v.toFixed(2));
const rest = moment(momentOf(ONE_MOVES.idle, 0, 'front'), 'front').fr.s, H = rest.head[2] + 8;
for (const [name, list, hit, ends, say] of [['swing', 'swing', SWING.hit, 'through', "the Fleshmancer's one arm: THE SWING, level, all the way round him"], ['throw', 'throw', THROW.hit, 'buried', "the Fleshmancer's one arm: THE THROW, over the top, and he after it"], ['leap', 'leap', LEAP.hit, 'buried', "the Fleshmancer's one arm: THE LEAP, off the great hand he stands on, over, and he flat down after it"], ['slam', 'slam', SLAM.hit, 'buried', "the Fleshmancer's one arm: THE SLAM, up on his legs, the open hand straight down, and he after it"]] as const) {
  // (the thirtieths of a second counted so that the blow falls on one)
  const m = ONE_MOVES[list], at = Math.round(hit * 30), from = hit - at / 30, n = Math.floor((m.long - from) * 30), fr = Array.from({ length: n + 1 }, (_, i) => { const t = Math.max(0, from + i / 30), g = moment(momentOf(m, t, 'front'), 'front'), q = momentOf(m, t, 'front'); return { g, q }; });
  // (the weapon: the knuckles of the great hand; his chest: half way from his ribs to the root of his neck)
  const weapon = fr.map(({ q }) => xy(add(q.arm.w, mul(q.arm.d, 26)))), chest = fr.map(({ g }) => xy(lerp3(g.fr.s.ribs, g.fr.s.neck, 0.5)));
  const k = fr[at].q.arm, on = add(k.w, mul(k.d, 26)), target = xy([on[0], name === 'leap' ? on[1] : 0, on[2]]);
  // (whom it strikes stands dead ahead of him; a leap is moved as a whole so that the hand comes down on him: flesh_onearm_rules.gd _aims)
  // (the show and the game's answer, as the running game told them: `--only=onearm --what=force`, its lines FORCE ...; its dots are the sculpt's units BIG times over)
  const told = `${out}/${name}/game.json`, g = existsSync(told) ? JSON.parse(readFileSync(told, 'utf8')) : null, fx = g ? { smear: +(g.smearDots / BIG).toFixed(2), burst: +(g.burstDots / BIG).toFixed(2), hold: g.hold, kick: g.kick, thrown: g.thrown, flash: g.flash } : undefined;
  mkdirSync(`${out}/${name}`, { recursive: true });
  writeFileSync(`${out}/${name}/force.json`, JSON.stringify({ move: say, class: 'BOSS', made: 'new', view: 'facing you, turned right (his side `front`)', points: 'from the sculpt: tools/flesh_onearm_force.ts', H: +H.toFixed(2), struckH: +(58 / BIG).toFixed(2), gameHitFrame: at, beats: { start: 0, contact: at, end: n }, endsOn: ends, target, weapon, chest, fx, notes: { hit: 'godot/scripts/flesh_onearm_rules.gd its moments SWING, THROW, LEAP, from src/art/fleshmancer_onearm_moves.ts', H: 'the floor to the crown of his head under the hood, as he stands; he hangs bent over: upright he would be taller' } }));
}
