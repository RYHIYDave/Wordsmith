// THE FOREMAN'S BLOWS, THEIR POINTS FOR THE FORCE CARD, out of his poses (src/art/jungle_foreman_anew.ts), thirty to the second; the pictures between two poses are only
// for the sum, his real motion is not drawn yet:   npx tsx tools/foreman_anew_force.ts && node tools/force_card.mjs --body docs/art/attacks/foreman_camp/*/force.json
import fs from 'node:fs';
import { posed } from '../src/art/herd_folk_kit';
import type { Key } from '../src/art/herd_folk_kit';
import { FORE, K, foremanAnew, marks } from '../src/art/jungle_foreman_anew';
import type { Fore } from '../src/art/jungle_foreman_anew';
import { pierced } from './camp_through';
import type { V3 } from '../src/art/skeleton';
type Bare = Omit<Fore, 'trunk'>;
const bare = (n: string): Bare => { const { trunk: _t, ...q } = FORE[n]; void _t; return q; }, r2 = (v: number): number => Math.round(v * 100) / 100, a = Math.PI / 4;
const see = (p: V3): [number, number] => { const X = Math.cos(a) * p[0] + Math.sin(a) * p[1], Y = Math.sin(a) * p[0] - Math.cos(a) * p[1]; return [r2(X), r2(Y * 0.5 - p[2] * 0.866)]; };
const MOVES: [string, string, number, readonly Key<Bare>[]][] = [
  ['swing', 'the Foreman: the saw alone, from behind him round and through', 34, [[0, bare('stands')], [20, bare('swing_wound')], [31, bare('swing_wound')], [32.5, bare('swing_mid'), 'line'], [34, bare('swing_lands'), 'line'], [40, bare('swing_on'), 'out'], [60, bare('stands')]]],
  ['whip', 'the Foreman: both grips drawn together, one let go, the blade comes round', 33, [[0, bare('stands')], [19, bare('whip_drawn')], [30, bare('whip_drawn')], [31.5, bare('whip_loose'), 'line'], [33, bare('whip_round'), 'line'], [40, { ...bare('whip_round'), ring: -7 }], [60, bare('stands')]]],
];
for (const [name, move, hit, keys] of MOVES) {
  const weapon: [number, number][] = [], chest: [number, number][] = [];
  for (let i = 0; i <= 60; i++) { foremanAnew({ ...posed(keys, i), trunk: null }); weapon.push(see(marks.tip)); chest.push(see(marks.chest)); }
  const dir = `docs/art/attacks/foreman_camp/${name}`; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move, class: 'BOSS', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the poses: tools/foreman_anew_force.ts', H: r2(67.5 * K * 0.866), struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end: 60 }, endsOn: name === 'swing' ? 'through' : 'buried', weapon, chest, target: weapon[hit] }));
}
let bad = 0; const long: number[] = []; for (const n of Object.keys(FORE)) { const q = pierced(foremanAnew(FORE[n], 1), /^(saw|tooth0|tooth1|peg0|peg1)$/); long.push(marks.long); if (q.bad) (bad += q.bad), console.log('through', n, q.where); if (q.sole > 1) console.log('sole', n, q.sole.toFixed(1)); }
console.log(`THE FOREMAN, THROUGH: ${Object.keys(FORE).length} poses, places of his saw inside his own body, head, hips or thighs ${bad}; the blade along its bend ${Math.min(...long).toFixed(1)} to ${Math.max(...long).toFixed(1)}`);
