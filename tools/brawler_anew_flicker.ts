// THE BRAWLER PAINTED ANEW: DOES A TONE JUMP WHILE HE HARDLY MOVES? As tools/warrior_anew_flicker.ts measures the Warrior: each part of him against itself a
// picture before. A FLICKER: a part of 12 dots or more, gone less than a dot, its size changed less than a fifth, 14 or more brighter or darker (of 255).
//   npx tsx tools/brawler_anew_flicker.ts <side> <move,move,...> [nocalm]     (nocalm: neither his light held nor his tones, to compare)
import { paintWithoutCanvas } from '../tests/helpers';
import { gone } from '../src/art/warrior_anew';
import { BRAWLER_ANEW, brawlerDrawn } from '../src/art/brawler_anew';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { PLAIN_WRAPS } from '../src/dev/sculpt_veteran';
import { motionById } from '../src/dev/veteran_moves';

declare const process: { argv: string[] };
paintWithoutCanvas();
const [side, moves, how] = process.argv.slice(2);
if (how) BRAWLER_ANEW.calm = false;
let still = 0, bad = 0, calm = 0, calmBad = 0;
const worst: [number, string][] = [], t0 = Date.now();
for (const id of moves.split(',')) {
  const m = motionById(id);
  let was: Map<string, { n: number; x: number; y: number; l: number }> | null = null, pose = null;
  for (let i = 0; i <= m.long - (m.loops ? 0 : 1); i++) {
    const d = brawlerDrawn(m, i, MORE_TURN[side as MoreSide], PLAIN_WRAPS), now = new Map<string, { n: number; x: number; y: number; l: number }>(), w = d.px.w;
    for (let k = 0; k < d.piece.length; k++) {
      if (d.stuff[k] < 0) continue;
      const name = d.names[d.piece[k]];
      let p = now.get(name);
      if (!p) now.set(name, (p = { n: 0, x: 0, y: 0, l: 0 }));
      p.n++; p.x += k % w; p.y += Math.floor(k / w); p.l += 0.299 * d.px.d[k * 4] + 0.587 * d.px.d[k * 4 + 1] + 0.114 * d.px.d[k * 4 + 2];
    }
    const quiet = !!pose && gone(d.s, pose) < 0.6;
    if (was) for (const [name, p] of now) {
      const o = was.get(name);
      if (!o || p.n < 12 || o.n < 12 || Math.hypot(p.x / p.n - o.x / o.n, p.y / p.n - o.y / o.n) >= 1 || Math.abs(p.n - o.n) > 0.2 * o.n) continue;
      still++;
      if (quiet) calm++;
      const change = Math.abs(p.l / p.n - o.l / o.n);
      if (change >= 14) { bad++; if (quiet) calmBad++; worst.push([change, `${id} ${name} at ${i}${quiet ? ' (quiet)' : ''} ${change.toFixed(0)}`]); }
    }
    was = now; pose = d.s;
  }
}
worst.sort((a, b) => b[0] - a[0]);
console.log(`${side} ${moves}${how ? ' ' + how : ''}: while he hardly moves ${calmBad} of ${calm} parts flickered; in all pictures ${bad} of ${still} (${((100 * bad) / Math.max(1, still)).toFixed(2)}%); worst: ${worst.slice(0, 4).map((w) => w[1]).join(', ')}; ${Math.round((Date.now() - t0) / 1000)} s`);
