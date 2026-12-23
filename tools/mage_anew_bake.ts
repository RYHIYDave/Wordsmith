// THE MAGE ANEW: A FEW OF HER LISTS BAKED, laid into a copy of her files (godot/assets/heroes_anew, not kept in the repository; the game reads it
// only with godot/scripts/baked_hero.gd MAGE_ANEW on): her guard, her run and her tap in a dungeon, from all eight sides. Every other
// list of the copy is today's, from today's sheets. Her braids' look (tails.json) beside them.
//   node --import tsx tools/mage_anew_bake.ts [lists=0,2,14]      then: godot --headless --path godot --import
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { bakeLists } from '../src/art/heroes3';
import { heroSides } from '../src/art/sides';
import { ANEW_TAILS, MAGE_ANEW } from '../src/art/mage_anew';
import { makeMageUpArt } from '../src/art/mage_up_art';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';

paintWithoutCanvas();
MAGE_ANEW.on = true;
const lists = (process.argv[2] ?? '0,2,14').split(',').map(Number);
const root = new URL('../godot/assets/', import.meta.url).pathname;
const file = JSON.parse(readFileSync(`${root}heroes/mage.json`, 'utf8'));
const today = file.sheets.length;
file.sheets = file.sheets.map((s: string) => `../heroes/${s}`);
const key = file.keys.find((k: { place: string }) => k.place === 'dungeon');
const where = new Map<string, number>();
for (let i = 0; i < key.at.length; i += 4) where.set(`${key.at[i]}:${key.at[i + 1]}:${key.at[i + 2]}`, i + 3);
const SIZE = 2048;
let sheet = new Px(SIZE, SIZE), n = 0, x = 0, y = 0, row = 0, count = 0;
mkdirSync(`${root}heroes_anew`, { recursive: true });
const close = (): void => {
  const out = new Px(SIZE, y + row);
  out.d.set(sheet.d.subarray(0, SIZE * (y + row) * 4));
  const png = pngRGBA(out);
  writeFileSync(`${root}heroes_anew/mage-anew-${n}.png`, png);
  console.log(`mage-anew-${n}.png ${SIZE}x${y + row}, ${(png.length / 1e6).toFixed(2)} MB`);
  file.sheets.push(`mage-anew-${n++}.png`);
  sheet = new Px(SIZE, SIZE);
  x = y = row = 0;
};
const t0 = performance.now();
heroSides(makeMageUpArt('dungeon')).forEach((set, v) => {
  const all = bakeLists(set);
  for (const l of lists) all[l].forEach((s, i) => {
    const p = paintingOf(s);
    if (x + p.w > SIZE) (x = 0), (y += row), (row = 0);
    if (y + p.h > SIZE) close();
    for (let j = 0; j < p.h; j++) sheet.d.set(p.d.subarray(j * p.w * 4, (j + 1) * p.w * 4), ((y + j) * SIZE + x) * 4);
    const { img: _img, ...rest } = s;
    file.parts.push(JSON.parse(JSON.stringify(rest)));
    file.frames.push([today + n, x, y, p.w, p.h, file.parts.length - 1]);
    key.at[where.get(`${v}:${l}:${i}`)!] = file.frames.length - 1;
    x += p.w;
    row = Math.max(row, p.h);
    count++;
  });
});
const took = performance.now() - t0;
close();
writeFileSync(`${root}heroes_anew/mage.json`, JSON.stringify(file));
writeFileSync(`${root}heroes_anew/tails.json`, JSON.stringify(ANEW_TAILS));
console.log(`${count} frames in ${(took / 1000).toFixed(1)} s, ${(took / count).toFixed(1)} ms each`);
