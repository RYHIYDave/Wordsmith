// THE ASSASSIN'S PICTURES FOR HIS PAGES: single pictures of him and of his daggers as PNGs, to be laid into the running game's own picture.
//   node --import tsx tools/heroes6_assassin_shots.ts <dir> <name=move:side:frame[:marks[:arms]]> ... <name=dagger:x,y,z[:stuck[:arms]]> <name=pair:arms> <name=marks:n> <name=paid:i[:front]>
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { paintAssassin, paintDagger, paintPair, smiled } from '../src/art/heroes6/assassin';
import type { AsSide } from '../src/art/heroes6/assassin';
import type { V3 } from '../src/art/skeleton';
import { paintMarks, paintPaid } from '../src/art/heroes6/assassin_fx';
import { MOVES, frameOf } from '../src/art/heroes6/assassin_moves';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
const [dir, ...list] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const l of list) {
  const [name, what] = l.split('='), a = what.split(':');
  let px;
  if (a[0] === 'dagger') px = smiled(paintDagger(a[1].split(',').map(Number) as unknown as V3, Number(a[2] ?? 0)), 0, Number(a[3] ?? 0));
  else if (a[0] === 'pair') px = smiled(paintPair(), 0, Number(a[1]));
  else if (a[0] === 'marks') px = paintMarks(Number(a[1]));
  else if (a[0] === 'paid') px = paintPaid(Number(a[1]), a[2] === 'front');
  else { const f = frameOf(MOVES[a[0]], Number(a[2])); px = smiled(paintAssassin(f.s, f.q, a[1] as AsSide, f.around).px, Number(a[3] ?? 0), Number(a[4] ?? 0)); }
  writeFileSync(`${dir}/${name}.png`, encodePng(px.w, px.h, Buffer.from(px.d.buffer)));
}
console.log(`${list.length} pictures in ${dir}`);
