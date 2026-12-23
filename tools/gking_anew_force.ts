// THE FORCE OF HIS TWO GREAT BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/gking_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { SWORD, swordOf } from '../src/art/gking_anew';
import { KA_MOVES, frameOf } from '../src/art/gking_anew_moves';
import { lerp3, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
type F = ReturnType<typeof frameOf>;
// (the blade's end as it is seen: what is in the stones is not)
const seen = (f: F): V3 => { const w = swordOf(f); return lerp3(w.tip, w.guard, f.x.sword.sunk / SWORD.blade); };
const top = frameOf(KA_MOVES.idle, 0).head.c[2] + 20;
for (const [name, list, from, hit, end, move, of, target] of [
  ['decree', 'decree', 0, 40, 58, "the King's sword driven into the stones", seen, seen(frameOf(KA_MOVES.decree, 40))],
  ['weight', 'weight', 60, 123, 136, "the King's crown hauled down", (f: F): V3 => f.s.handL, frameOf(KA_MOVES.weight, 123).s.handL],
] as const) {
  const fr = Array.from({ length: end - from + 1 }, (_, i) => frameOf(KA_MOVES[list], from + i));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/gking_anew_force.ts',
    H: +top.toFixed(2), struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: 'buried', target: xy(target as unknown as V3), weapon: fr.map((g) => xy(of(g))), chest: fr.map((g) => xy(g.s.neck)),
  }));
}
