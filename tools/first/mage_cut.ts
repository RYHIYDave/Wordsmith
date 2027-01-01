// THE MAGE CUT OUT, one dot to a dot: npx tsx tools/first/mage_cut.ts <dir> <name:MOVE:moment 0 to 1:side> ...   Only her own box of the canvas is kept; its floor point is told.
import { mkdirSync } from 'node:fs';
import * as BONES from '../../src/art/first/mage_bones';
import type { MageMove, SideName } from '../../src/art/first/mage_bones';
import { filmOf } from '../../src/art/first/mage_loose';
import type { MageFrame } from '../../src/art/first/mage_loose';
import { paintMage } from '../../src/art/first/mage';
import { png } from './mage_kit';
const [dir, ...what] = process.argv.slice(2), films = new Map<string, MageFrame[]>();
mkdirSync(dir, { recursive: true });
for (const w of what) {
  const [name, move, t, side] = w.split(':');
  if (!films.has(move)) films.set(move, filmOf((BONES as unknown as Record<string, MageMove>)[move]));
  const fr = films.get(move) as MageFrame[], p = paintMage(fr[Math.min(fr.length - 1, Math.round(Number(t) * fr.length))], side as SideName), b = p.px.bounds(1) as { x: number; y: number; w: number; h: number };
  png(p.px.crop(b.x, b.y, b.w, b.h), `${dir}/${name}.png`);
  console.log(`${name} ${b.w} x ${b.h}, her floor point at ${p.ax - b.x}, ${p.ay - b.y}`);
}
