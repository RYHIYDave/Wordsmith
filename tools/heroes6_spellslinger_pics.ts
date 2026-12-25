// THE GUNSLINGER, looked at before he is baked: node --import tsx tools/heroes6_spellslinger_pics.ts <dir> <list>:<picture>:<side> ...
// A PNG each, on the wide canvas, and told.json (where his foot is on it).
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { RELOAD_CANVAS, SL_TURN, onCanvas, paintSl } from '../src/art/heroes6/spellslinger';
import type { SlSide } from '../src/art/heroes6/spellslinger';
import { GAME } from '../src/art/heroes6/spellslinger_moves';
import { LISTS, glowing } from './heroes6_spellslinger_bake';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [dir, ...what] = process.argv.slice(2), { w, h, ax, ay } = RELOAD_CANVAS;
mkdirSync(dir, { recursive: true });
onCanvas(true);
GAME.on = true;
writeFileSync(`${dir}/told.json`, JSON.stringify(what.map((q, n) => {
  const [l, i, side] = q.split(':'), f = paintSl(LISTS.find((x) => x.name === l)!.at(Number(i)), SL_TURN[side as SlSide]);
  writeFileSync(`${dir}/${String(n).padStart(3, '0')}.png`, encodePng(w, h, glowing(f.d.px.d as unknown as Uint8ClampedArray, w, h, f.halos)));
  return { what: q, ax, ay };
})));
