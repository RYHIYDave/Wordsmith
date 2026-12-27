// THE FIRST THING OF A NEW QUEEN: her flat black shape, posed. Three tries for C, three for D, in clay without a face or a fold: which of them is known at a glance?
//   npx tsx tools/first/queen_shapes.ts <dir> [c1,c2,c3,d1,d2,d3] [front,rear,side]
import { mkdirSync } from 'node:fs';
import { png } from './queen_png';
import { paint } from '../../src/art/first/queen_solid';
import { fill } from './queen_tries';
import type { B } from './queen_tries';

const [dir, which = 'c1,c2,c3,d1,d2,d3', sides = 'front'] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const SPIN: Record<string, number> = { front: -90, rear: 90, side: -135, away: 180, right: 0 };
const SIZE = { w: 280, h: 230, ax: 130, ay: 185 };

const TRIES: Record<string, () => B> = {};
fill(TRIES);
for (const t of which.split(',')) for (const s of sides.split(',')) {
  const t0 = Date.now(), b = TRIES[t](), p = paint(b.c, { spin: SPIN[s], ...SIZE }, [], {}, null);
  png(`${dir}/${t}_${s}.png`, SIZE.w, SIZE.h, p.px.d);
  console.log(`${t} ${s}: ${b.c.count} pieces, ${Date.now() - t0} ms`);
}
