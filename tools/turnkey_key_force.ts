// THE FORCE OF THE GREAT KEY'S BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/turnkey_key_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { TK_K, keyAt, KEY } from '../src/art/turnkey_key';
import { TILE3, TK_MOVES, stoodAt } from '../src/art/turnkey_key_moves';
import type { Stood } from '../src/art/turnkey_key_moves';
import { mul, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(mul(p, TK_K), 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
const first = stoodAt(TK_MOVES.idle, 0), bit = (g: Stood): V3 => keyAt(g.key, (KEY.bit0 + KEY.bit1) / 2), T = TILE3;
for (const [name, list, from, hit, end, move, ends, target] of [
  ['plain_right', 'right', 0, 22, 38, "the Turnkey's everyday blow, from his right", 'through', [1.6 * T, 0, 26]],
  ['plain_left', 'left', 0, 22, 38, "the Turnkey's everyday blow, from his left", 'through', [1.6 * T, 0, 26]],
  ['key_1', 'cut', 0, 24, 32, "the Turnkey's great key, swung", 'through', [1.6 * T, 0, 26]],
  ['key_2', 'cut', 24, 34, 48, "the Turnkey's great key, back again", 'through', [1.6 * T, 0, 26]],
  ['key_down', 'haul', 55, 74, 86, "the Turnkey's great key, brought down on the hauled", 'buried', [1.6 * T, 0, 6]],
  ['drive', 'lock', 0, 28, 44, "the Turnkey's great key, driven into the floor", 'buried', [24, 0, 14]],
] as const) {
  // (the drive: the bit goes out of sight under the floor; what is measured is the ring his hands drive down after it)
  const at = (g: Stood): V3 => (name === 'drive' ? keyAt(g.key, KEY.ring) : bit(g));
  const fr = Array.from({ length: end - from + 1 }, (_, i) => stoodAt(TK_MOVES[list], (from + i) / 30));
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move, class: 'MONSTER', made: 'new', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/turnkey_key_force.ts',
    H: +(-xy([first.head.c[0], first.head.c[1], first.head.c[2] + 6])[1]).toFixed(2), struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: ends, target: xy(target as unknown as V3),
    weapon: fr.map((g) => { const p = at(g); return xy(p[2] < 0 ? [p[0], p[1], 0] : p); }), chest: fr.map((g) => xy(g.s.neck)),
  }));
}
