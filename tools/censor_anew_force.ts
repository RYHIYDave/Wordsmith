// THE FORCE OF THE CENSOR'S TWO GREATEST BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/censor_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { bodyOf, brushAt } from '../src/art/censor_anew';
import { CA_MOVES, frameOf } from '../src/art/censor_anew_moves';
import { TILE3 } from '../src/art/new_mobs3';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
// (the targets: where censor.gd strikes: the slash to 2.55 tiles; the thrust and, a frame after it, the head of its line; the stone his point goes into)
for (const [name, list, hit, end, move, ends, target] of [
  ['slash', 'attack', 24, 48, "the Censor's cut from the ground up", 'through', [2.55 * TILE3, 0, 32]],
  ['strike', 'strike', 27, 52, "the Censor's thrust", 'buried', [3.0 * TILE3, -0.186 * TILE3, 44]],
  ['redact', 'redact', 30, 58, 'the Censor driving his brush into the floor', 'buried', [2.55 * TILE3, -0.15 * TILE3, 3]],
] as const) {
  const fr = Array.from({ length: end + 1 }, (_, i) => frameOf(CA_MOVES[list], i));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/censor_anew_force.ts',
    H: 116, struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end }, endsOn: ends, target: xy(target as unknown as V3),
    weapon: fr.map((g) => xy(brushAt(g.p).tip)), chest: fr.map((g) => xy(bodyOf(g.p).T([0, 0, 74]))),
  }));
}
