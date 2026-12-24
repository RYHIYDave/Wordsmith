// THE CANNONEER: the force cards' points, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3), as tools/warrior_moves_force.ts takes the Warrior's: the gun's mouth and
// the middle of his chest through the game's own view of him facing due east, game px.   npx tsx tools/heroes6_cannoneer_force.ts  -> docs/audit/2026-12-24/heroes6/cannoneer/force/<move>.json; then node tools/force_card.mjs --body <it>
import fs from 'node:fs';
import { GUN, gunAt } from '../src/art/heroes6/cannoneer';
import { poseCannoneer } from '../src/art/heroes6/cannoneer_rig';
import { CN_MOVES, CN_REST } from '../src/art/heroes6/cannoneer_moves';
import { mul, add } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { turnedStage } from '../src/art/warrior_up';
const st = turnedStage(stage('front', 0, 0), 45), r2 = (v: number): number => Math.round(v * 100) / 100, at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const dir = 'docs/audit/2026-12-24/heroes6/cannoneer/force'; fs.mkdirSync(dir, { recursive: true });
for (const [id, kind, tiles] of [['tap1', 'shot', 4], ['tap2', 'shot', 4], ['tap3', 'shot', 4], ['big_go', 'shot', 7]] as const) {
  const m = CN_MOVES[id], weapon: number[][] = [], chest: number[][] = [];
  for (let f = 0; f <= m.n; f++) { const p = poseCannoneer(m, CN_REST, f); weapon.push(at(gunAt(p.gun, GUN.mouth))); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  fs.writeFileSync(`${dir}/${id}.json`, JSON.stringify({ move: `the Cannoneer's ${id}`, class: 'NEW', kind, whose: 'hero', made: 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/heroes6_cannoneer_force.ts', H: 31, struckH: 35, gameHitFrame: m.hit, beats: { start: 0, contact: m.hit, end: m.n }, endsOn: 'through', weapon, chest, target: [tiles * 22.6, -14] }));
}
