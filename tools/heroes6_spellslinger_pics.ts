// THE GUNSLINGER, looked at before he is baked: node --import tsx tools/heroes6_spellslinger_pics.ts <dir> <list>:<picture>:<side> ...
// A PNG each, on the wide canvas, and told.json (where his foot is on it).
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { RELOAD_CANVAS } from '../src/art/heroes6/spellslinger';
import type { SlSide } from '../src/art/heroes6/spellslinger';
import { GAME } from '../src/art/heroes6/spellslinger_moves';
import { LISTS, painted } from '../src/art/heroes6/spellslinger_lists';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [dir, ...what] = process.argv.slice(2), { w, h, ax, ay } = RELOAD_CANVAS;
mkdirSync(dir, { recursive: true });
GAME.on = true;
writeFileSync(`${dir}/told.json`, JSON.stringify(what.map((q, n) => {
  const [l, i, side] = q.split(':'), f = painted(LISTS.find((x) => x.name === l)!, side as SlSide, [Number(i)]).get(Number(i))!;
  writeFileSync(`${dir}/${String(n).padStart(3, '0')}.png`, encodePng(w, h, f.px.d));
  return { what: q, ax, ay };
})));
