// THE MAGE ANEW, BAKED: every list of hers, from all eight sides, in every place, painted by art/mage_anew.ts and laid out just as today's
// files are (godot/assets/heroes): the same frames at the same places, her own sheets, into godot/assets/heroes_anew. The game reads them with
// godot/scripts/baked_hero.gd MAGE_ANEW on. Her braids' look (tails.json) beside them.
//   node --import tsx tools/mage_anew_bake.ts <group> ...     groups: mage, mage-crook, mage-ebb, mage-icicle, mage-resonance, mage-rod,
//                                                             mage-walkingstick, cards (of the class cards only hers)
//   then: godot --headless --path godot --import
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { bakeLists } from '../src/art/heroes3';
import { heroSides } from '../src/art/sides';
import { ANEW_TAILS, MAGE_ANEW } from '../src/art/mage_anew';
import { CALM_TAILS, MAGE_CALM } from '../src/art/mage_calm';
import { makeMageUpArt } from '../src/art/mage_up_art';
import { STAFF_SKIN_OF } from '../src/art/staff_skins';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { pngRGBA } from './mage_up_sheet';

paintWithoutCanvas();
gameSwitches();
MAGE_ANEW.on = true;
// (in the paint of the other ten: src/art/mage_calm.ts; PAINT=anew: as she was before that)
MAGE_CALM.on = process.env.PAINT !== 'anew';
const root = new URL('../godot/assets/', import.meta.url).pathname;
const SIZE = 2048;
mkdirSync(`${root}heroes_anew`, { recursive: true });
writeFileSync(`${root}heroes_anew/tails.json`, JSON.stringify(MAGE_CALM.on ? CALM_TAILS : ANEW_TAILS));
for (const group of process.argv.slice(2)) {
  const t0 = performance.now();
  const today = JSON.parse(readFileSync(`${root}heroes/${group}.json`, 'utf8'));
  const staff = group.startsWith('mage-') ? STAFF_SKIN_OF[group.slice(5) as keyof typeof STAFF_SKIN_OF] : undefined;
  const shared = new Map<string, Sprite[]>();
  const sheets: string[] = [], frames: number[][] = [], parts: unknown[] = [];
  const partAt = new Map<string, number>(), seen = new Map<string, number>(), done = new Map<Sprite, number>();
  let sheet = new Px(SIZE, SIZE), x = 0, y = 0, row = 0, bytes = 0, dots = 0;
  const close = (): void => {
    const out = new Px(SIZE, y + row);
    out.d.set(sheet.d.subarray(0, SIZE * (y + row) * 4));
    const png = pngRGBA(out);
    const name = `${group}-${sheets.length}.png`;
    writeFileSync(`${root}heroes_anew/${name}`, png);
    sheets.push(name);
    bytes += png.length;
    dots += SIZE * (y + row);
    sheet = new Px(SIZE, SIZE);
    x = y = row = 0;
  };
  const keys = [];
  for (const key of today.keys) {
    if (key.cls !== 'mage') continue;
    const place = key.place === 'card' ? 'card' : /town$/i.test(key.place) ? 'town' : 'dungeon';
    // (the painters' code has since put ten lists more before her idle things and her swapped moves; the game's file keeps the old numbers:
    // her lists that are not empty are the same ones in the same order, and each must be just as long)
    const lists = heroSides(makeMageUpArt(place, shared, staff)).map((set, v) => {
      const now = bakeLists(set).filter((l) => l.length > 0);
      const was = (key.lens[v] as number[]).map((n, i) => [n, i]).filter(([n]) => n > 0);
      if (now.length !== was.length || was.some(([n], k) => n !== now[k].length)) throw new Error(`${group} ${key.place} side ${v}: her lists are not today's`);
      return new Map(was.map(([, i], k) => [i, now[k]]));
    });
    const at: number[] = [];
    for (let i = 0; i < key.at.length; i += 4) {
      const [v, l, n] = [key.at[i], key.at[i + 1], key.at[i + 2]];
      const s = lists[v].get(l)![n];
      let fi = done.get(s);
      if (fi === undefined) {
        const p = paintingOf(s);
        const { img: _img, ...rest } = s;
        const pj = JSON.stringify(rest);
        const mark = createHash('md5').update(p.d).update(`${p.w}x${p.h}`).update(pj).digest('hex');
        fi = seen.get(mark);
        if (fi === undefined) {
          let pi = partAt.get(pj);
          if (pi === undefined) partAt.set(pj, (pi = parts.push(JSON.parse(pj)) - 1));
          if (x + p.w > SIZE) (x = 0), (y += row), (row = 0);
          if (y + p.h > SIZE) close();
          for (let j = 0; j < p.h; j++) sheet.d.set(p.d.subarray(j * p.w * 4, (j + 1) * p.w * 4), ((y + j) * SIZE + x) * 4);
          fi = frames.push([sheets.length, x, y, p.w, p.h, pi]) - 1;
          x += p.w;
          row = Math.max(row, p.h);
          seen.set(mark, fi);
        }
        done.set(s, fi);
      }
      at.push(v, l, n, fi);
    }
    keys.push({ ...key, at });
  }
  close();
  writeFileSync(`${root}heroes_anew/${group}.json`, JSON.stringify({ mark: 'anew', group, sheets, frames, parts, keys }));
  console.log(`${group}: ${frames.length} frames (today ${today.frames.length}), ${sheets.length} sheets, ${(bytes / 1e6).toFixed(2)} MB on disk, ${((dots * 4) / 1e6).toFixed(1)} MB in memory, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
}
