// THE GLADIATOR'S NEW BLOWS: the points of the force cards, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4), as tools/heroes6_gladiator_force.ts took the old ones'.
//   npx tsx tools/first/gladiator_force.ts <folder> ; then node tools/force_card.mjs --body <folder>/<move>/force.json
import fs from 'node:fs';
import { FPS, MOVES, REST, poseAt } from '../../src/art/first/gladiator_moves';
import { BUILD, posed } from './gladiator_stand_in';
import { stage } from '../../src/art/skin';
import { add, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { turnedStage } from '../../src/art/warrior_up';
const st = turnedStage(stage('front', 0, 0), 45), r2 = (v: number): number => Math.round(v * 100) / 100, dir = process.argv[2];
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = posed(REST).s, H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s0.head[0], s0.head[1], s0.head[2] + BUILD.headR[2]])[1]);
type G = ReturnType<typeof posed>;
export const edgeOf = (p: G, what: 'R' | 'S'): readonly [V3, V3] => what === 'S' && p.shield ? [p.shield.c, add(p.shield.c, mul(p.shield.n, 1.6))] : [add(p.blades[0].hilt, mul(p.blades[0].way, 5)), add(p.blades[0].hilt, mul(p.blades[0].way, p.blades[0].long + 3))];
const old = (m: string): unknown => { try { return JSON.parse(fs.readFileSync(`${process.argv[3]}/${m}/numbers.json`, 'utf8')); } catch { return undefined; } };
void FPS;
for (const [mv, what, cls, name, tiles, more] of [
  ['tap1', 'R', 'NEW', 'the line: a lunge flat out from behind the shield', 1.75, { kind: 'thrust', whose: 'hero' }],
  ['tap2', 'S', 'NEW', 'the wall: the shield smashed out to his left', 1.05, { kind: 'shield', whose: 'hero' }],
  ['tap3', 'R', 'QUICK', "the wheel: once round, and the blade over the shield's rim", 1.75, {}],
] as const) {
  const m = MOVES[mv], weapon: number[][] = [], chest: number[][] = [];
  for (let f = 0; f <= m.n; f++) { const p = poseAt(m, f); weapon.push(at(edgeOf(p, what)[1])); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  const d = `${dir}/${mv}`, c = m.hit as number, was = old(mv);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(`${d}/force.json`, JSON.stringify({ move: `the Gladiator: ${name}`, class: cls, made: 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/first/gladiator_force.ts', H, struckH: 35, gameHitFrame: c,
    beats: { start: 0, contact: c, end: m.n }, endsOn: 'through', weapon, chest, target: [r2(tiles * 32 / Math.SQRT2), r2(Math.max(-35, Math.min(0, weapon[c][1])))], ...more, ...(was ? { replaces: was } : {}) }));
}
console.log('H', H);
