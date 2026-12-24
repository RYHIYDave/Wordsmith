// THE FORCE OF HIS TWO GREATEST BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/wsboss_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { WN_MOVES, boarHead, boarPt, frameOf } from '../src/art/wsboss_anew_moves';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
type F = ReturnType<typeof frameOf>;
const stone = (f: F): V3 => f.M.held.head;
const tusk = (f: F): V3 => boarHead(f.M.boar!).at(15, 5, 6);
const man = (f: F): V3 => f.M.s.neck, back = (f: F): V3 => boarPt(f.M.boar!, [14, 0, 30]);
for (const [name, list, from, hit, end, H, move, ends, of, chest] of [
  ['meld', 'hailstorm', 0, 38, 56, 73, "the meld: the Wordsmith's stone driven into the floor in his long tongs", 'buried', stone, man],
  ['gore', 'gore', 0, 22, 40, 73, "the gore: the boar's tusks torn up under you", 'through', tusk, back],
] as const) {
  const fr = Array.from({ length: end - from + 1 }, (_, i) => frameOf(WN_MOVES[list], from + i));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/wsboss_anew_force.ts',
    H, struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: ends, target: xy(of(frameOf(WN_MOVES[list], hit)) as V3), weapon: fr.map((g) => xy(of(g))), chest: fr.map((g) => xy(chest(g))),
  }));
}
