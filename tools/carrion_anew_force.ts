// THE FORCE OF THE CARRION QUEEN'S TWO GREATEST BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, the new body's and today's, the same way:
//   npx tsx tools/carrion_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/<blow>.json      (<blow>_today.json: today's)
import { mkdirSync, writeFileSync } from 'node:fs';
import { carrionPose, DROP } from '../src/art/carrion_anew_moves';
import { queenActionPose } from '../src/art/carrion_queen_action';
import { project } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: readonly [number, number, number]): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((n) => +(n * 1.12).toFixed(2)); };
for (const [name, list, hit0, end0, move] of [['rake', 'attack', 32, 44, 'her rake: her claws'], ['drop', 'dive', 48, 56, 'her drop: her claws']] as const) for (const old of [false, true]) {
  // (her drop, painted anew, has pictures of its own; against it, today's dive)
  const [hit, end] = name === 'drop' && !old ? [Math.round(DROP.hit * 30), Math.round(DROP.free * 30) - 1] : [hit0, end0];
  const fr = Array.from({ length: end + 1 }, (_, i) => { const P = old ? queenActionPose(list, i / 30) : carrionPose(list, i / 30).P; return { w: [P.feet[0][0] + 34, P.feet[0][1], P.feet[0][2] + 3] as [number, number, number], c: P.body }; });
  writeFileSync(`${out}/${name}${old ? '_today' : ''}.json`, JSON.stringify({ move: move + (old ? ' (today)' : ''), class: 'BOSS', made: 'mend', replaces: {}, view: 'turn45', points: 'from the sculpt: tools/carrion_anew_force.ts', H: 150, struckH: 58, gameHitFrame: hit,
    beats: { start: 0, contact: hit, end }, endsOn: 'buried', target: xy(fr[hit].w), weapon: fr.map((f) => xy(f.w)), chest: fr.map((f) => xy(f.c)) }));
}
