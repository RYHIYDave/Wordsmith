// THE NECROMANCER'S REAPS AND HER THROW: the force cards' points, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4): the blade's point and the middle of
// her chest, facing the right of the screen.   npx tsx tools/heroes6_necromancer_force.ts <dir>   -> <dir>/<move>.json; then node tools/force_card.mjs --body <file>
// @ts-ignore - node typings are not part of this project
import fs from 'node:fs';
import { MOVES, edgeAt, poseOf } from '../src/art/heroes6/necromancer_moves';
import { REST, SPIN, herBones } from '../src/art/heroes6/necromancer';
import { turnedStage } from '../src/art/warrior_up';
import { stage } from '../src/art/skin';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
const dir = process.argv[2], st = turnedStage(stage('front', 0, 0, { w: 8, h: 8 }), SPIN.side), r2 = (v: number): number => Math.round(v * 50) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x), r2(y)]; };
const h0 = herBones(REST), H = -at([h0.head[0], h0.head[1], h0.head[2] + 5.4])[1] + at([h0.head[0], h0.head[1], 0])[1];
fs.mkdirSync(dir, { recursive: true });
{
  // (the throw: from the last of its third step; its weapon is the blade's point while she has it, then the wheel's leading edge)
  const weapon: number[][] = [], chest: number[][] = [], B = 9;
  for (let f = 0; f < B + 18; f++) {
    const [m, g] = f < B ? (['big_3', f] as const) : (['big_go3', f - B] as const), h = herBones(poseOf(m, g)), e = edgeAt(m, g), t = g - 8;
    weapon.push(f >= B + 8 ? at([(1.5 + 5.7 * (1 - (1 - Math.min(1, Math.sin(((t + 1) / 41) * Math.PI) * 1.02)) ** 1.25)) * 45 * 0.707 + 40, 0, 45]) : at(e[e.length - 1])); chest.push(at(mul(add(h.ribs, h.neck), 0.5)));
  }
  fs.writeFileSync(`${dir}/throw.json`, JSON.stringify({ move: "the Necromancer's harvest, thrown", class: 'NEW', kind: 'shot', whose: 'hero', made: 'new', view: 'facing the right of the screen, due east (her side `side`)', points: 'from the sculpt: tools/heroes6_necromancer_force.ts', H, struckH: 35, gameHitFrame: B + 8, beats: { start: 0, contact: B + 8, end: B + 17 }, endsOn: 'through', weapon, chest, target: weapon[B + 8] }));
}
for (const [m, name, cls] of [['tap1', 'reap one', 'QUICK'], ['tap2', 'reap two', 'QUICK'], ['tap3', 'reap three', 'QUICK']] as const) {
  const q = MOVES[m], weapon: number[][] = [], chest: number[][] = [];
  for (let f = 0; f <= q.n; f++) { const e = edgeAt(m, f), h = herBones(poseOf(m, f)); weapon.push(at(e[e.length - 1])); chest.push(at(mul(add(h.ribs, h.neck), 0.5))); }
  const c = q.hit as number, x = Math.max(...weapon.map((w) => w[0]).slice(c, c + 1));
  fs.writeFileSync(`${dir}/${m}.json`, JSON.stringify({ move: `the Necromancer's ${name}`, class: cls, made: 'new', view: 'facing the right of the screen, due east (her side `side`)', points: 'from the sculpt: tools/heroes6_necromancer_force.ts', H, struckH: 35, gameHitFrame: c, beats: { start: 0, contact: c, end: q.n }, endsOn: 'through', weapon, chest, target: [x, Math.max(-35, Math.min(0, weapon[c][1]))] }));
}
