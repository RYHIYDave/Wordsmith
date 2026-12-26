// THE FORCE OF THE CENSOR'S BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/censor_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { bodyOf, brushAt } from '../src/art/censor_anew';
import { CA_MOVES, frameOf } from '../src/art/censor_anew_moves';
import { TILE3 } from '../src/art/new_mobs3';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const spun = (v: V3, deg: number): V3 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
// (the targets: where censor.gd strikes: the slash to 2.55 tiles; the thrust and, a frame after it, the head of its line; the stone his point goes into)
// (his blows: the stroke; the cross's two, the second from where he has crossed the floor)
for (const [name, list, from, hit, end, move, ends, target] of [
  ['stroke', 'attack', 0, 24, 48, "the Censor's stroke, from the ground up", 'through', [2.55 * TILE3, 0, 32]],
  ['cross1', 'cross', 0, 18, 26, "the first of the Censor's cross", 'through', [2.55 * TILE3, 0, 32]],
  ['cross2', 'cross', 27, 45, 66, "the second of the Censor's cross, driven down", 'buried', [2.55 * TILE3, -0.15 * TILE3, 3]],
  // (with the sculptures: the flat sweep over a row of busts, at the height of their necks; the brush driven into the stone before he rides it)
  ['sweep', 'sweep', 0, 31, 62, "the Censor's sweep that makes heads roll", 'through', [3.6 * TILE3, 0, 58]],
  ['brace', 'brace', 0, 21, 35, "the Censor's brush driven down, to ride on", 'buried', [2.5 * TILE3, 0, 3]],
] as const) {
  const fr = Array.from({ length: end - from + 1 }, (_, i) => frameOf(CA_MOVES[list], from + i));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/censor_anew_force.ts',
    H: 116, struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: ends, target: xy(target as unknown as V3),
    weapon: fr.map((g) => xy(spun(brushAt(g.p).tip, g.p.turn ?? 0))), chest: fr.map((g) => xy(spun(bodyOf(g.p).T([0, 0, 74]), g.p.turn ?? 0))),
  }));
}
