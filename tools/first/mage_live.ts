// TODAY'S NOVA, BALL AND SPEAR of the Mage on the force card, measured as tools/mage_moves_force.ts measures the others: what the new ones may not be smaller than.
//   npx tsx tools/first/mage_live.ts <out dir>      (the same dir as that tool's)
import fs from 'node:fs';
import { MU_MOVES } from '../../src/art/mage_up_moves';
import { SWAP_MOVE_CLIPS } from '../../src/art/swap_moves_art';
import { muPosed } from '../../src/art/mage_up_art';
import { MM_BODY } from '../../src/art/mage_moves_anew';
import { STAFF_UP } from '../../src/art/moves3';
import { WU_SPIN, turnedStage } from '../../src/art/warrior_up';
import { stage } from '../../src/art/skin';
import { add, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const out = process.argv[2], st = turnedStage(stage('front', 0, 0), WU_SPIN.side.spin), r2 = (v: number): number => Math.round(v * 100) / 100, at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = muPosed(MU_MOVES.mstand, 0).s, H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s0.head[0], s0.head[1], s0.head[2] + MM_BODY.headR[2]])[1]);
// (Nova is seen in the slow attack's pictures, the staff slammed down: its foot is what strikes)
for (const [name, m, hit, foot] of [['nova', MU_MOVES.orb, 8, true], ['ball', SWAP_MOVE_CLIPS.ball, 5, false], ['spear', SWAP_MOVE_CLIPS.spear, 6, false]] as const) {
  const keys = (m as typeof MU_MOVES.orb).motion.keys, n = Math.round(keys[keys.length - 1].at * 30) + 1, weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < n; i++) { const { s } = muPosed(m as typeof MU_MOVES.orb, i / 30); weapon.push(at(add(s.handR, mul(s.point, foot ? -STAFF_UP : STAFF_UP + 1.2)))); chest.push(at(mul(add(s.ribs, s.neck), 0.5))); }
  fs.writeFileSync(`${out}/${name}.json`, JSON.stringify({ move: `the Mage's ${name} of today`, class: foot ? 'HEAVY' : 'CAST', made: 'new', view: 'side', points: 'from the sculpt: tools/first/mage_live.ts', H, struckH: 35, gameHitFrame: hit, beats: { start: 0, contact: hit, end: n - 1 }, endsOn: foot ? 'buried' : 'through', weapon, chest, target: weapon[hit], fx: { smear: 0, burst: 0, hold: 0, kick: 0, rocked: 0, flash: false } }));
  console.log(name, n, 'pictures');
}
