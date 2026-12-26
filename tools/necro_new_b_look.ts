// THE NECROMANCER, DESIGNED NEW, B (art/necro_new_b.ts): her pictures, each a file, 1:1, cut out, transparent.
//   node --import tsx tools/necro_new_b_look.ts <out dir> [side,side]      (the page and the comparison: tools/necro_new_b_page.py)
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintB } from '../src/art/necro_new_b';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir, sides] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const s of (sides ?? 'front,back,toward,side').split(',') as WuSide[]) {
  const px = paintB(s).px, q = px.bounds(1) ?? { x: 0, y: 0, w: 1, h: 1 }, c = px.crop(q.x, q.y, q.w, q.h);
  writeFileSync(`${dir}/${s}.png`, Buffer.from(encodePng(c.w, c.h, c.d)));
}
