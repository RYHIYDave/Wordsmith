// THE FORCE OF HIS GREAT BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/crier_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { HANDBELL, rimOf, rodOf } from '../src/art/crier_anew';
import { CN_MOVES, frameOf } from '../src/art/crier_anew_moves';
import { TILE3 } from '../src/art/new_mobs3';
import { add, mul, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
type F = ReturnType<typeof frameOf>;
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
const top = frameOf(CN_MOVES.idle, 0).head.c[2] + 14;
// (the banner out of his hand: from there on, his hand and where its rod would be)
const rod = (f: F): V3 => { const r = rodOf(f); return add(r.c, mul(r.a, 20)); }, bell = (f: F): V3 => add(f.x.bell!.top, mul(f.x.bell!.way, HANDBELL.handle + HANDBELL.high)), rim = (f: F): V3 => rimOf(f.x);
for (const [name, list, from, hit, end, move, of] of [
  ['shout', 'shout', 0, 52, 74, "the Crier's shout", rim], ['proclaim', 'proclaim', 0, 42, 60, "the Crier's banner flung down", rod], ['toll', 'attack', 10, 29, 38, "the Crier's handbell rung", bell], ['crowd', 'crowd', 0, 48, 76, "the Crier's call flung up", rim],
] as const) {
  const fr = Array.from({ length: end - from + 1 }, (_, i) => frameOf(CN_MOVES[list], from + i)), at = xy(of(fr[hit - from]));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/crier_anew_force.ts',
    H: +top.toFixed(2), struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: 'buried', target: at, weapon: fr.map((g) => xy(of(g))), chest: fr.map((g) => xy(g.s.neck)),
  }));
}
void TILE3;
