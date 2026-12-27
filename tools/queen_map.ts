// WHICH PART EACH DOT IS OF, in a window of a queen's picture, as letters (to lay a face by hand): npx tsx tools/queen_map.ts <who> <view> x0 y0 x1 y1
import { paint } from '../src/art/heroes6/queen_solid';
import type { PaintView } from '../src/art/skin';
import { QUEENS, SIZE, VIEWS } from './queen_who';
const [who, v, ...n] = process.argv.slice(2), [x0, y0, x1, y1] = n.map(Number);
const { clay, light } = (await QUEENS[who]())(v === 'swing' ? 'swing' : 'stand', v), p = paint(clay, { view: VIEWS[v] as PaintView, ...SIZE }, [], light);
const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', used = new Map<number, string>();
console.log('     ' + Array.from({ length: x1 - x0 }, (_, i) => String((x0 + i) % 10)).join(''));
for (let y = y0; y < y1; y++) {
  let r = '', t = '';
  for (let x = x0; x < x1; x++) { const k = y * SIZE.w + x, q = p.part[k]; if (q < 0) { r += '.'; t += '.'; continue; } if (!used.has(q)) used.set(q, letters[used.size]); r += used.get(q); t += p.tone[k]; }
  console.log(String(y).padStart(4), r, ' ', t);
}
console.log([...used].map(([q, l]) => `${l}=${p.names[q]}`).join(' '));
