// THE FROZEN ARMY'S TWO BLOWS, their points for the force card from the sculpt's own joints (docs/art/ATTACK_STANDARD.md 4.4):
//   node --import tsx tools/snow_force.ts && node tools/force_card.mjs --body docs/art/attacks/snow/*/force.json
import fs from 'node:fs';
import { man } from '../src/art/snow_army';
import { SOLDIERS, THRUST_HIT } from '../src/art/snow_soldier';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const r2 = (v: number): number => Math.round(v * 100) / 100;
for (const [name, k, cls, ends] of [['spearman', 'a', 'MONSTER', 'buried'], ['officer', 'o', 'MONSTER', 'through']] as const) {
  const { look, moves } = SOLDIERS[k], m = moves.attack;
  const weapon: number[][] = [], chest: number[][] = [];
  let foot = [0, 0];
  for (let f = 0; f < m.frames; f++) {
    const s = man(45, { ...m.pose(f), ...look, ice: 0 });
    const on = (p: V3): number[] => { const q = project(s.g.W(p), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
    weapon.push(on(s.tip)); chest.push(on(s.chest as V3));
    if (f === THRUST_HIT) foot = on([s.tip[0], 0, 0]);
  }
  const w = weapon[THRUST_HIT];
  const dir = `docs/art/attacks/snow/${name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: `the frozen army's ${name}`, class: cls, made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/snow_force.ts', H: 35, struckH: 31, gameHitFrame: THRUST_HIT,
    beats: { start: 0, contact: THRUST_HIT, end: m.frames - 1 }, endsOn: ends, weapon, chest, target: [foot[0], r2(Math.max(foot[1] - 31, Math.min(foot[1], w[1])))] }));
}
