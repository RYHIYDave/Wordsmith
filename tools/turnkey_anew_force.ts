// THE FORCE OF THE TURNKEY'S TWO BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/turnkey_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { TA_K, coshOf } from '../src/art/turnkey_anew';
import { TA_MOVES, frameOf } from '../src/art/turnkey_anew_moves';
import { TILE3 } from '../src/art/new_mobs3';
import { mul, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(mul(p, TA_K), 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
const first = frameOf(TA_MOVES.idle, 0);
type F = ReturnType<typeof frameOf>;
// (the irons' own end; before they are off the hook, and once they are flung, the hand that threw them; its target, the line of throw a tile and a half before him: they fly on along it by the game's own rule)
const cuff = (f: F): V3 => (f.t >= 0.26 && f.t <= 1.051 && f.x.irons ? f.x.irons.cuffs[0][0] : f.s.handL);
for (const [name, list, hit, end, move, of, target] of [
  ['cosh', 'attack', 24, 38, "the Turnkey's cosh brought down", (f: F): V3 => coshOf(f).tip, [1.2 * TILE3 / TA_K, 0, 14]],
  ['irons', 'irons', 32, 46, "the Turnkey's irons whirled and flung", cuff, [1.6 * TILE3 / TA_K, 0, 50]],
] as const) {
  const fr = Array.from({ length: end + 1 }, (_, i) => frameOf(TA_MOVES[list], i));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'MONSTER', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/turnkey_anew_force.ts',
    H: +(-xy([first.head.c[0], first.head.c[1], first.head.c[2] + 6])[1]).toFixed(2), struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end }, endsOn: name === 'cosh' ? 'buried' : 'through', target: xy(target as unknown as V3), weapon: fr.map((g) => xy(of(g))), chest: fr.map((g) => xy(g.s.neck)),
  }));
}
