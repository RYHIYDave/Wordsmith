// THE FORCE OF HIS TWO GREAT BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
// (READY is where each wind-up begins: the rake with the move; the coals as the shovel comes out of his firebox. His burst is no blow of a weapon: not carded.)
//   npx tsx tools/stoker_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { SA_MOVES, bonesAt, spadeOn } from '../src/art/stoker_anew_moves';
import { project } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
const lip = (l: string) => (t: number, s: Skeleton): V3 => (spadeOn(SA_MOVES[l], t, s) as { lip: V3 }).lip;
for (const [name, from, hit, end, move, of] of [
  ['rake', 0, 31, 45, "the Stoker's shovel slammed down and dragged round", lip('rake')],
  ['attack', 26, 55, 64, "the Stoker's coals flung over the top", lip('attack')],
] as const) {
  const m = SA_MOVES[name], fr = Array.from({ length: end - from + 1 }, (_, i) => { const t = (from + i) / 30, s = bonesAt(m, t); return { t, s }; }), at = fr[hit - from];
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/stoker_anew_force.ts',
    H: 114, struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: 'through', target: xy(of(at.t, at.s)), weapon: fr.map((g) => xy(of(g.t, g.s))), chest: fr.map((g) => xy(g.s.neck)),
  }));
}
