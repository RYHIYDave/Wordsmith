// THE BEAST'S FORCE CARDS (docs/art/ATTACK_STANDARD.md 4.3, 4.4): points out of his own sculpture, facing due east, in game px (two of the picture's dots).
//   npx tsx tools/demon_beast_force.ts     -> docs/art/attacks/demon_beast/<move>.json; then node tools/force_card.mjs --body <it>
// What each takes the place of is the live move's own numbers (live_<move>.json there, made by tools/demon_moves_force.ts from the same points of the same sculpture).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { DEMON_ANEW } from '../src/art/demon_anew';
import { DAMN, DEMON_BEAST, HIT, THIRD } from '../src/art/demon_beast';
import { MORE_TURN } from '../src/art/sides_more';
import { stage } from '../src/art/skin';
import { add, mul, solve } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { DEMON_UP, WOLF_B } from '../src/dev/demon_new';
import { tipsAt } from './demon_moves_check';
paintWithoutCanvas(); gameSwitches(); DEMON_ANEW.on = true;
const dir = 'docs/art/attacks/demon_beast';
fs.mkdirSync(dir, { recursive: true });
const A = (MORE_TURN.side * Math.PI) / 180, st = stage('front', 0, 0), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at([p[0] * Math.cos(A) - p[1] * Math.sin(A), p[0] * Math.sin(A) + p[1] * Math.cos(A), p[2]]); return [r2(x / 2), r2(y / 2)]; };
const H = r2(-at([0, 0, solve(WOLF_B, DEMON_UP as never).head[2] + 13])[1]), TILES = 32 / Math.sqrt(2 / 3);
const middle = (ps: readonly V3[]): V3 => mul(ps.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / ps.length);
// id, its blow's picture, the claw, where the struck one stands, class, READY, what it replaces
const made: [string, string, number, 'L' | 'R', number, string, number, string][] = [
  ['tap1', 'tap1', HIT, 'L', TILES * 3.5, 'QUICK', 0, 'tap1'], ['tap2', 'tap2', HIT, 'R', TILES * 3.5, 'QUICK', 0, 'tap2'],
  // (the third tears two ways at once: a card for each claw)
  ['tap3', 'tap3', THIRD.hit, 'L', TILES * 3.5, 'QUICK', 0, 'tap3'], ['tap3_right', 'tap3', THIRD.hit, 'R', TILES * 3.5, 'QUICK', 0, 'tap3'],
  ['hold', 'hold', DAMN.rip, 'R', 60, 'HEAVY', 0, 'hold'],
];
for (const [id, list, hit, claw, far, cls, start, old] of made) {
  const m = DEMON_BEAST[list], weapon: number[][] = [], chest: number[][] = [], up = m.cut;
  for (let f = 0; f < m.n; f++) { const p = tipsAt(m, f / 30), low = (v: V3): V3 => [v[0], v[1], v[2] - up]; weapon.push(at(low(middle(p[claw])))); chest.push(at(low(mul(add(p.s.ribs, p.s.neck), 0.5)))); }
  const foot = at([far, 0, 0]), w = weapon[hit], target = [foot[0], r2(Math.max(foot[1] - 35, Math.min(foot[1], w[1])))];
  const got = JSON.parse(execFileSync('node', ['tools/force_card.mjs', '--numbers', `${dir}/live_${old}.json`]).toString().replace(/^[^{]*/, '').replace(/[^}]*$/, '')) as { numbers?: Record<string, number> } & Record<string, number>, of = got.numbers ?? got;
  fs.writeFileSync(`${dir}/${id}.json`, JSON.stringify({ move: `the Demon, a beast off its leash: ${id}`, class: cls, made: 'redrawn', view: 'facing the right of the screen, due east (his side `side`)', points: "from the sculpt: tools/demon_beast_force.ts (the middle of the claw's four talon points)", H, struckH: 35, gameHitFrame: hit, beats: { start, contact: hit, end: m.n - 1 }, endsOn: 'through', weapon, chest, target, replaces: Object.fromEntries(['strikePath', 'strikePeak', 'bodyRange', 'windupPath'].map((k) => [k, of[k]])) }));
}
// IN SPACE, the same for every way he faces: how far the claws go in the two pictures before the blow, of his height; one claw, and both where both strike.
for (const [id, hit, from, both] of [['tap1', HIT, 12, 'L'], ['tap2', HIT, 12, 'R'], ['tap3', THIRD.hit, THIRD.held, 'LR'], ['hold', DAMN.rip, DAMN.held, 'LR']] as const) {
  let sum = 0;
  const m = DEMON_BEAST[id], own: string[] = [];
  for (const c of both.split('') as ('L' | 'R')[]) { let l = 0, was: V3 | undefined; for (let f = from * 8; f <= hit * 8; f++) { const p = middle(tipsAt(m, f / 240)[c]); if (was) l += Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]); was = p; } sum += l; own.push((l / 2 / H).toFixed(2)); }
  console.log(`${id}: in space ${own.join(' and ')}${own.length > 1 ? `, together ${(sum / 2 / H).toFixed(2)}` : ''}`);
}
console.log(`H ${H}; ${made.length} cards`);
