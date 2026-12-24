// THE FORCE OF HIS TWO GREAT BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/fleshmancer_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { staffOfAnew } from '../src/art/fleshmancer_anew';
import { FA_MOVES, stoodAt } from '../src/art/fleshmancer_anew_moves';
import { TILE3 } from '../src/art/new_mobs3';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
const rest = stoodAt(FA_MOVES.idle, 0).s, top = rest.head[2] + 8;
for (const [name, list, from, hit, end, move] of [
  ['shards', 'attack', 0, 26, 40, "the Fleshmancer's hammer: his splinters flung"], ['shards2', 'attack', 34, 52, 80, "the Fleshmancer's hammer, the second"],
  ['rings', 'rings', 0, 36, 48, "the Fleshmancer's slam: his rings of hands"], ['rings2', 'rings', 44, 60, 92, "the Fleshmancer's slam, the second"],
] as const) {
  const fr = Array.from({ length: end - from + 1 }, (_, i) => stoodAt(FA_MOVES[list], (from + i) / 30));
  // (the slam's weapon is all of him come down on the staff's foot: its point is its foot; the hammer's is the skull)
  const weapon = fr.map((g) => { const s = staffOfAnew(g.s, g.x); return xy(list === 'attack' ? s.skull : s.foot); });
  // (the real target: the floor where his splinters hang, from 1.6 tiles before him; the floor under his staff)
  const hs = staffOfAnew(fr[hit - from].s, fr[hit - from].x), target = xy(list === 'attack' ? [1.75 * TILE3, 0, 6] : [hs.foot[0], hs.foot[1], 0]);
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/fleshmancer_anew_force.ts',
    H: +top.toFixed(2), struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: 'buried', target, weapon, chest: fr.map((g) => xy(g.s.neck)),
  }));
}
