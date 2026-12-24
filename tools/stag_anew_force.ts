// THE FORCE OF HIS TWO GREATEST BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side; and today's, the same way:
//   npx tsx tools/stag_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { LEFT, RIGHT, bullBones } from '../src/art/stag_bull';
import type { Bull } from '../src/art/stag_bull';
import { poseAt } from '../src/art/stag_bull_moves';
import { pose9 } from '../src/art/stag_action';
import { antlerTip, headFrame, worldOf } from '../src/art/hollow_stag';
import type { StagPose } from '../src/art/hollow_stag';
import { lerp3, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
// (the middle of his crown's upper edge; his breast, where his neck leaves it)
const tip = (P: Bull): V3 => { const H = bullBones(P).H; return lerp3(H.q(LEFT[0].p[5]), H.q(RIGHT[0].p[5]), 0.5); };
const chest = (P: Bull): V3 => bullBones(P).W([24, 0, 66]);
const tip0 = (P: StagPose): V3 => lerp3(antlerTip(P, 1), antlerTip(P, -1), 0.5), chest0 = (P: StagPose): V3 => worldOf(P, [24, 0, 56]);
const H = headFrame(pose9('attack', 0)).p([3, 0, 8])[2];
// (how high he carries his head as he stands: the brow)
const H1 = bullBones(poseAt('idle', 0)).H.p([3, 0, 8])[2];
for (const [name, list, hit, end, move] of [['gore', 'attack', 27, 60, 'the gore: his crown hooked up through the hero'], ['close', 'close', 42, 90, 'the wood closes in: he comes down out of his rear']] as const) {
  for (const old of [false, true]) {
    const at = Array.from({ length: end + 1 }, (_, i) => i / 30), P = at.map((t) => (old ? pose9(list, t) : poseAt(list, t))), h = old ? H : H1;
    const w = P.map((p) => xy(old ? tip0(p) : tip(p as Bull))), c = P.map((p) => xy(old ? chest0(p) : chest(p as Bull)));
    writeFileSync(`${out}/${name}${old ? '_today' : ''}.json`, JSON.stringify({ move: move + (old ? ' (TODAY)' : ''), class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/stag_anew_force.ts', H: +h.toFixed(2), struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end }, endsOn: name === 'gore' ? 'through' : 'buried', target: w[hit], weapon: w, chest: c }));
  }
}
