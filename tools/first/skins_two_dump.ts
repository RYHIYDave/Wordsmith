// The cells of the sheet of SKINS TWO, each a picture of its own, a dot a dot, clear round it (tools/first/skins_two_sheet.py lays them out).
//   npx tsx tools/first/skins_two_dump.ts <folder> <name>=<hero>:<skin>:<move|alone>:<picture>:<side> ...
import { writeFileSync } from 'node:fs';
import { paintWithoutCanvas } from '../../tests/helpers';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
import { aloneOf, cellOf } from './skins_two_cell';
paintWithoutCanvas();
const [to, ...rows] = process.argv.slice(2);
for (const r of rows) {
  const [name, what] = r.split('='), [hero, skin, move, f, side] = what.split(':'), c = move === 'alone' ? aloneOf(hero, skin) : cellOf(hero, skin === '-' ? '' : skin, move, Number(f), side), d = Buffer.from(c.d);
  for (let i = 3; i < d.length; i += 4) { if (d[i] < 128) d[i - 1] = d[i - 2] = d[i - 3] = d[i] = 0; else d[i] = 255; }
  writeFileSync(`${to}/${name}.png`, encodePng(c.w, c.h, d)); writeFileSync(`${to}/${name}.at`, `${c.ax} ${c.ay}`);
}
