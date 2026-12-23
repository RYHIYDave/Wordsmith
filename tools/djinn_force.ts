// THE FORCE CARDS' POINTS OF THE FIRE DJINN'S TWO BLOWS, from his own bones (docs/art/ATTACK_STANDARD.md 4.4): what the painted
// pictures show, thirtieth by thirtieth, facing you, turned right. npx tsx tools/djinn_force.ts -> docs/art/attacks/djinn/<move>/force.json
import fs from 'node:fs';
import { joints, project, turn, vec } from '../src/art/djinn_body';
import type { V } from '../src/art/djinn_body';
import { MOVES, poseAt } from '../src/art/djinn_moves';

const YAW = 0.45;
const dot = (v: V): [number, number] => { const [x, y] = project(v, YAW); return [Math.round(-x * 10) / 10, Math.round(y * 10) / 10]; };
/** What is on the screen at a thirtieth: the last picture begun. */
const seen = (m: string, at: number): ReturnType<typeof poseAt> => poseAt(MOVES[m], [...MOVES[m].show].reverse().find((s) => s <= at)!);
const P0 = poseAt(MOVES.stand, 0), skull = vec.add(P0.head, vec.mul(turn(...P0.headTurn)[2], 0.78 * 1.3)), H = -dot(skull)[1];
const card = (move: string, name: string, more: Record<string, unknown>, target: (w: number[][]) => number[], both: boolean, contact: number): void => {
  const n = MOVES[move].end, weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i <= n; i++) { const p = seen(move, i), J = joints(p), l = dot(J.kn[0]), r = dot(J.kn[1]); weapon.push(both ? [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2] : l); chest.push(dot(p.chest)); }
  const o = { move: name, made: 'new', view: 'facing you, turned right (his one painted side, turned over)', points: 'from the sculpt: tools/djinn_force.ts', H: Math.round(H * 10) / 10, struckH: 62, gameHitFrame: contact, beats: { start: 0, contact, end: n }, weapon, chest, target: target(weapon), ...more };
  fs.mkdirSync(`docs/art/attacks/djinn/${move}`, { recursive: true });
  fs.writeFileSync(`docs/art/attacks/djinn/${move}/force.json`, JSON.stringify(o));
};
// (the smears and the bursts: read off the film's own frames, dots; the smear of the fists leaves the screen, what is seen of it counts)
// (a man standing where the fists come down: the point of him nearest them)
card('fists', 'The fire djinn: both fists', { class: 'BOSS', endsOn: 'buried', fx: { smear: 330, burst: 560, hold: 0.1, kick: 7, thrown: 29, flash: true } }, (w) => { const [x, y] = w[MOVES.fists.marks!.land], floor = y + 30; return [x, Math.max(floor - 62, Math.min(floor, y))]; }, false, MOVES.fists.marks!.land);
card('throw', 'The fire djinn: the great throw', { class: 'NEW', kind: 'throw', whose: 'enemy', endsOn: 'through', fx: { smear: 230, burst: 263, hold: 0.1, kick: 6, thrown: 29, flash: true } }, (w) => w[MOVES.throw.marks!.loose], true, MOVES.throw.marks!.loose);
console.log(`his height, foot to skull: ${H.toFixed(0)} dots`);
