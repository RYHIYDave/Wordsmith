// THE FORCE OF HIS TWO GREATEST BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side; and today's, the same way:
//   npx tsx tools/stag_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { bonesOf } from '../src/art/stag_anew';
import type { SaPose } from '../src/art/stag_anew';
import { poseAt } from '../src/art/stag_anew_moves';
import { pose9 } from '../src/art/stag_action';
import { antlerTip, headFrame, worldOf } from '../src/art/hollow_stag';
import type { StagPose } from '../src/art/hollow_stag';
import { lerp3, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
// (the middle of his crown's upper edge; his breast, where his neck leaves it)
const tip = (P: SaPose): V3 => { const H = bonesOf(P).H; return lerp3(H.q([6.5, 42.6, 66.4]), H.q([6.5, -42.6, 66.4]), 0.5); };
const chest = (P: SaPose): V3 => bonesOf(P).W([24, 0, 56]);
const tip0 = (P: StagPose): V3 => lerp3(antlerTip(P, 1), antlerTip(P, -1), 0.5), chest0 = (P: StagPose): V3 => worldOf(P, [24, 0, 56]);
const H = headFrame(pose9('attack', 0)).p([3, 0, 8])[2];
for (const [name, list, hit, end, move] of [['gore', 'attack', 27, 60, 'the gore: his crown hooked up through the hero'], ['close', 'close', 42, 90, 'the wood closes in: he comes down out of his rear']] as const) {
  for (const old of [false, true]) {
    const at = Array.from({ length: end + 1 }, (_, i) => i / 30), P = at.map((t) => (old ? pose9(list, t) : poseAt(list, t)));
    const w = P.map((p) => xy(old ? tip0(p) : tip(p as SaPose))), c = P.map((p) => xy(old ? chest0(p) : chest(p as SaPose)));
    writeFileSync(`${out}/${name}${old ? '_today' : ''}.json`, JSON.stringify({ move: move + (old ? ' (TODAY)' : ''), class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/stag_anew_force.ts', H: +H.toFixed(2), struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end }, endsOn: name === 'gore' ? 'through' : 'buried', target: w[hit], weapon: w, chest: c }));
  }
}
