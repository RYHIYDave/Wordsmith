// THE FORCE OF HER GREAT BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, in the picture's dots, seen from her side:
//   npx tsx tools/gqueen_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { SCALE, combIn } from '../src/art/gqueen_anew';
import { QA_MOVES, stoodAt } from '../src/art/gqueen_anew_moves';
import { TILE3 } from '../src/art/new_mobs3';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +(v * SCALE).toFixed(2)); };
const H = (stoodAt(QA_MOVES.idle, 0).s.head[2] + 9) * SCALE;
for (const [name, list, hit, end, move] of [['comb', 'attack', 24, 45, "the Queen's comb: the stab"], ['shatter', 'shatter', 41, 75, "the Queen's Shatter: both arms brought down"]] as const) {
  const fr = Array.from({ length: end + 1 }, (_, i) => stoodAt(QA_MOVES[list], i / 30));
  const weapon = fr.map((g) => xy(combIn(g.s).tip)), at = combIn(fr[hit].s).tip;
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (her side `side`)', points: 'from the sculpt: tools/gqueen_anew_force.ts',
    H: +H.toFixed(2), struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end }, endsOn: 'buried', target: list === 'attack' ? xy([(2.9 * TILE3) / SCALE, 0, at[2]]) : xy([at[0], at[1], at[2]]), weapon, chest: fr.map((g) => xy(g.s.neck)),
  }));
}
