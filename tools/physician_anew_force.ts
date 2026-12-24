// THE FORCE OF HIS GREAT BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/physician_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { caneOf, syringeOf } from '../src/art/physician_anew';
import { PA_MOVES, RAP_AT, ROUND_AT, frameOf } from '../src/art/physician_anew_moves';
import { TILE3 } from '../src/art/new_mobs3';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
const top = frameOf(PA_MOVES.idle, 0).head.c[2] + 14;
const mid = (f: ReturnType<typeof frameOf>): V3 => caneOf(f).tip;
for (const [name, list, from, hit, end, move, of, target] of [
  ['rap', 'attack', 0, 28, 50, "the Physician's cane brought down", mid, [RAP_AT[0], RAP_AT[1], 0]],
  ['operate', 'operate', 0, 42, 64, "the Physician's fan of steel slashed down", mid, [2.4 * TILE3, 0.7 * TILE3, 6]],
  ['draw', 'draw', 0, 32, 48, "the Physician's lunge", (f: ReturnType<typeof frameOf>) => syringeOf(f).tip, [2.5 * TILE3, 0, 30]],
  ['rounds', 'rounds', 50, 64, 72, "the Physician's third rap", mid, [ROUND_AT[0], ROUND_AT[1], 0]],
] as const) {
  const fr = Array.from({ length: end - from + 1 }, (_, i) => frameOf(PA_MOVES[list], from + i));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/physician_anew_force.ts',
    H: +top.toFixed(2), struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: 'buried', target: xy(target as unknown as V3), weapon: fr.map((g) => xy(of(g))), chest: fr.map((g) => xy(g.s.neck)),
  }));
}
