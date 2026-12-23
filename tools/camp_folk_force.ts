// THE CAMP'S BLOWS, THEIR POINTS FOR THE FORCE CARD (docs/art/ATTACK_STANDARD.md 4.4), out of the poses themselves at the moments the game shows them
// (src/art/jungle_moves.ts TIMES, read by camp_folk.gd too), thirty to the second:
//   npx tsx tools/camp_folk_force.ts && node tools/force_card.mjs --body docs/art/attacks/camp/*/force.json
// and, for every picture of every man, whether his tool passes through him (camp_through.ts). Both hands are on the haft by how it is built: it is laid through them.
import fs from 'node:fs';
import { CAMPFOLK, LASH, STAMP, TIMES, hookPose, loggerPose } from '../src/art/jungle_moves';
import { posed } from '../src/art/herd_folk_kit';
import { bones, felledOne, logger, vine } from '../src/art/jungle_who';
import { pierced } from './camp_through';
import type { V3 } from '../src/art/skeleton';
const r2 = (v: number): number => Math.round(v * 100) / 100, a = Math.PI / 4;
/** Which picture (a number with a part) is shown `t` seconds into a move. */
export const at = (K: readonly (readonly [number, number])[], t: number): number => { let i = 0; while (i + 1 < K.length && K[i + 1][0] <= t) i++; if (i + 1 >= K.length) return K[K.length - 1][1]; const [t0, f0] = K[i], [t1, f1] = K[i + 1]; return f0 + ((f1 - f0) * (t - t0)) / (t1 - t0); };
const see = (p: V3, c: number): [number, number] => { const x = p[0] + c, X = Math.cos(a) * x + Math.sin(a) * p[1], Y = Math.sin(a) * x - Math.cos(a) * p[1]; return [r2(X), r2(Y * 0.5 - p[2] * 0.866)]; };
const MOVES: [string, string, number, string, (f: number) => void][] = [
  ['chop', 'the logger: his axe from behind his heels over his head into the ground', 60, 'buried', (f) => logger(0, { ...loggerPose('chop', f), tool: 'axe', hat: true, seed: 3 })],
  ['grab', "the hook man: the claw thrown round and out at the pole's full length", 70, 'buried', (f) => logger(0, { ...hookPose('grab', f), tool: 'hook', big: true, seed: 6 })],
  ['sweep', 'the hook man: the pole low and round, from behind him to behind him', 70, 'through', (f) => logger(0, { ...hookPose('sweep', f), tool: 'hook', big: true, seed: 6 })],
  ['lash', 'the vine spirit: a creeper from high behind it down along the ground', 72, 'buried', (f) => vine(posed(LASH, f))],
  ['stamp', 'the felled one: its own stump swung over its back and down', 118, 'buried', (f) => felledOne(posed(STAMP, f))],
];
for (const [name, say, H, ends, build] of MOVES) {
  const T = TIMES[name], N = Math.round(T.keys[T.keys.length - 1][0] * 30) + 1, weapon: [number, number][] = [], chest: [number, number][] = [], hit = Math.round(T.lands * 30);
  for (let i = 0; i < N; i++) { const t = i / 30, c = T.step * 45.255 * Math.min(1, Math.max(0, (t - T.lands + 2 / 30) / (2 / 30))); build(at(T.keys, t)); weapon.push(see(bones.tip, c)); chest.push(see(bones.chest, c)); }
  const dir = `docs/art/attacks/camp/${name}`; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: say, class: 'MONSTER', made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the poses: tools/camp_folk_force.ts', H: H * 0.866, struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end: N - 1 }, endsOn: ends, weapon, chest, target: weapon[hit] }));
}
let bad = 0, worst = 0, all = 0;
for (const [k, pose, tool] of [['logger', loggerPose, 'axe'], ['hookman', hookPose, 'hook']] as const) for (const [c, v] of Object.entries(CAMPFOLK[k].clips)) for (let f = 0; f < v.frames; f++) { all++; const q = pierced(logger(0, { ...pose(c, f), tool, big: tool === 'hook', hat: tool === 'axe', seed: tool === 'hook' ? 6 : 3 })); if (q.bad) { bad += q.bad; console.log('through', k, c, f, q.where); } if (!['die', 'run'].includes(c)) { worst = Math.max(worst, q.sole); if (q.sole > 1) console.log('sole', k, c, f, q.sole.toFixed(1)); } }
console.log(`THROUGH, ALL PICTURES: ${all} poses, places inside ${bad}; standing, the lower sole at most ${worst.toFixed(1)} off the floor`);
