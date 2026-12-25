// THE FORCE OF ITS TWO GREATEST BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from its side:
//   npx tsx tools/mist_wolf_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { K, foreOf, jointsOf } from '../src/art/mist_wolf_anew';
import type { WaPose } from '../src/art/mist_wolf_anew';
import { carryOf, frameOf } from '../src/art/mist_wolf_anew_moves';
import type { WaList } from '../src/art/mist_wolf_anew_moves';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
const stand = jointsOf(frameOf('idle', 0)).H([0, 0, 10]), top = stand[2];
// (over the ground, not over the point the rules carry it to)
const on = (p: V3, l: WaList, i: number): V3 => [p[0] + carryOf(l, i / 30) * K, p[1], p[2]];
const jaws = (p: WaPose): V3 => jointsOf(p).H([30, 0, -4]);
for (const [name, list, from, hit, end, move, of, target] of [
  ['bite', 'attack', 0, 20, 40, "the Mist Wolf's bite", jaws, [2.08 * 39.19, 0, 12]],
  ['claw', 'claw', 0, 30, 44, "the Mist Wolf's last stroke, both paws", (p: WaPose) => foreOf(jointsOf(p), p, 1).paw, [1.5 * 39.19, 16, 0]],
  ['rake', 'claw', 0, 20, 23, "the Mist Wolf's first rake", (p: WaPose) => foreOf(jointsOf(p), p, -1).paw, [1.6 * 39.19, 30, 8]],
] as const) {
  const fr = Array.from({ length: end - from + 1 }, (_, i) => frameOf(list, from + i));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (its side `side`)', points: 'from the sculpt: tools/mist_wolf_anew_force.ts',
    H: +top.toFixed(2), struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: 'buried', target: xy(target as unknown as V3),
    weapon: fr.map((g, i) => xy(on(of(g), list, from + i))), chest: fr.map((g, i) => xy(on(jointsOf(g).B([24, 0, 62]), list, from + i))),
  }));
}
