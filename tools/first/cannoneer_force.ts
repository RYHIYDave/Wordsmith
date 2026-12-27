// THE CANNONEER DRAWN LARGE: the force cards' points from his bones (docs/art/ATTACK_STANDARD.md 4.4): the gun's mouth and the middle of his chest in the game's own view of him facing due east,
// game px; beside each, today's shot measured the same way (what it replaces: none smaller).
//   npx tsx tools/first/cannoneer_force.ts <dir>      then node tools/force_card.mjs --body <dir>/<tap>.json
import fs from 'node:fs';
import { GUN, gunAt as oldGunAt } from '../../src/art/heroes6/cannoneer';
import { poseCannoneer } from '../../src/art/heroes6/cannoneer_rig';
import { CN_MOVES, CN_REST } from '../../src/art/heroes6/cannoneer_moves';
import { CF_GUN, gunAt, poseCf } from '../../src/art/first/cannoneer_bones';
import { CF_REST } from '../../src/art/first/cannoneer_stands';
import { CF_BLOWS } from '../../src/art/first/cannoneer_moves';
import { add, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
import { execFileSync } from 'node:child_process';
const st = turnedStage(stage('front', 0, 0), 45), r2 = (v: number): number => Math.round(v * 100) / 100, at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const dir = process.argv[2] ?? 'docs/audit/2026-12-26/heroes-first/cannoneer/force'; fs.mkdirSync(dir, { recursive: true });
for (const id of ['tap1', 'tap2', 'tap3'] as const) {
  const base = { class: 'NEW', kind: 'shot', whose: 'hero', view: 'facing the right of the screen, due east (his side `side`)', struckH: 35, endsOn: 'through', target: [144, -17] };
  const o = CN_MOVES[id], W: number[][] = [], C: number[][] = [];
  for (let f = 0; f <= o.n; f++) { const p = poseCannoneer(o, CN_REST, f); W.push(at(oldGunAt(p.gun, GUN.mouth))); C.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  fs.writeFileSync(`${dir}/${id}_today.json`, JSON.stringify({ move: `the Cannoneer's ${id} today`, made: 'new', points: 'from the sculpt: tools/first/cannoneer_force.ts', H: 31, gameHitFrame: o.hit, beats: { start: 0, contact: o.hit, end: o.n }, weapon: W, chest: C, ...base }));
  const said = execFileSync('node', ['tools/force_card.mjs', '--numbers', `${dir}/${id}_today.json`]).toString();
  const num = JSON.parse(said.slice(said.indexOf('{'), said.lastIndexOf('}') + 1)) as Record<string, number>;
  const m = CF_BLOWS[id], weapon: number[][] = [], chest: number[][] = [];
  for (let f = 0; f <= m.n; f++) { const p = poseCf(m, CF_REST, f); weapon.push(at(gunAt(p.gun, CF_GUN.mouth))); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  fs.writeFileSync(`${dir}/${id}.json`, JSON.stringify({ move: `the Cannoneer's ${id}, drawn large`, made: 'redrawn', points: 'from the bones: tools/first/cannoneer_force.ts', H: 38.5, gameHitFrame: m.hit, beats: { start: 0, contact: m.hit, end: m.n }, weapon, chest, replaces: num, ...base }));
}
