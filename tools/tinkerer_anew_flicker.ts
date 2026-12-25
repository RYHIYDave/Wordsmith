// THE TINKERER PAINTED ANEW: DOES A PART'S TONE JUMP WHILE SHE HARDLY MOVES? Measured as the Warrior's (tools/warrior_anew_flicker.ts): each part compared
// with itself a picture before. A FLICKER: a part of 12 dots or more, gone less than a dot, its size changed less than a fifth, and 14 of 255 or more
// brighter or darker. Counted over the pictures in which she hardly moves (`gone` under 0.6) and over all.
//   node --import tsx tools/tinkerer_anew_flicker.ts [side,side] [nocalm]
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { TINKERER_ANEW } from '../src/art/tinkerer_anew';
import type { Seen } from '../src/art/tinkerer_anew';
import { gone } from '../src/art/warrior_anew';
import { drawTinkerAt, tinkerMoves } from '../src/dev/tinkerer_moves';
import { tinkerReel } from '../src/dev/tinkerer_hits';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
TINKERER_ANEW.on = true;
const [which = 'front,back', how] = process.argv.slice(2);
if (how === 'nocalm') TINKERER_ANEW.calm = false;
type Part = { n: number; x: number; y: number; l: number };
const partsOf = (f: Seen): Map<string, Part> => {
  const d = f.seven, out = new Map<string, Part>(), w = f.px.w;
  for (let k = 0; k < d.piece.length; k++) {
    if (d.piece[k] < 0 || d.stuff[k] < 0 || d.stuff[k] >= 1000) continue;
    const name = d.names[d.piece[k]], p = out.get(name) ?? { n: 0, x: 0, y: 0, l: 0 };
    out.set(name, p);
    p.n++; p.x += k % w; p.y += Math.floor(k / w); p.l += 0.299 * f.px.d[k * 4] + 0.587 * f.px.d[k * 4 + 1] + 0.114 * f.px.d[k * 4 + 2];
  }
  return out;
};
const names = new Map<string, number>();
let all = 0, bad = 0, calm = 0, calmBad = 0;
const [stand, run, swipe, tap] = tinkerMoves();
for (const m of [stand, run, swipe, tap, tinkerReel()]) for (const side of which.split(',') as MoreSide[]) {
  // (her stand as the game shows it, 10 a second)
  const dt = m === stand ? 0.1 : 1 / 30, n = Math.round(m.long / dt);
  let was: Seen | null = null, before = new Map<string, Part>(), here = 0;
  for (let i = 0; i <= n; i++) {
    const f = drawTinkerAt('front', m, i * dt, MORE_TURN[side]) as Seen, now = partsOf(f), quiet = !!was && gone(f.s, was.s) < 0.6;
    for (const [name, p] of now) {
      const o = before.get(name);
      if (!o || p.n < 12 || o.n < 12 || Math.hypot(p.x / p.n - o.x / o.n, p.y / p.n - o.y / o.n) >= 1 || Math.abs(p.n - o.n) > 0.2 * o.n) continue;
      const jump = Math.abs(p.l / p.n - o.l / o.n) >= 14;
      all++; if (jump) bad++;
      if (quiet) { calm++; if (jump) { calmBad++; here++; names.set(name, (names.get(name) ?? 0) + 1); } }
    }
    was = f; before = now;
  }
  console.log(`${m.name} ${side}: ${n} pictures, ${here} flickers while she hardly moves`);
}
console.log([...names].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(', '));
console.log(`FLICKER${how ? ' ' + how : ''} ${which}: while she hardly moves ${calmBad} of ${calm} (${((100 * calmBad) / Math.max(1, calm)).toFixed(2)}%); in all ${bad} of ${all} (${((100 * bad) / Math.max(1, all)).toFixed(2)}%)`);
