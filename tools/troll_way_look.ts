// A LOOK AT THE WAY TO THE TROLL CHIEFTAIN before it is baked (src/art/troll_way.ts), on four hands:
//   npx esbuild tools/troll_way_look.ts --bundle --platform=node --format=esm --outfile=<tmp>/look.mjs
//   node <tmp>/look.mjs <out.png> <x,y | all> [step] [wide] [high] [bare]     round a place of the game (tiles), every `step`th dot; `bare`: no forest; `all`: the whole map
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import * as C from '../src/art/troll_city';
import { cityJungle, cityLayout, cityWay } from './troll_city_files';
import { encodePng } from './png.mjs';

const [out, at, st = '1', wide = '1266', high = '584', how = '', hand] = process.argv.slice(2), HANDS = 4, STEP = Number(st);
export const ALL = { x0: -3900, y0: -640, x1: 1000, y1: 2360 };
const w = at === 'all' ? Math.floor((ALL.x1 - ALL.x0) / STEP) : Number(wide), h = at === 'all' ? Math.floor((ALL.y1 - ALL.y0) / STEP) : Number(high);
if (hand === undefined) {
  cityWay(); cityJungle();
  await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, ['--max-old-space-size=3000', process.argv[1], out, at, st, String(w), String(h), how || 'full', String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${k}`)) : ok())); })));
  const d = new Uint8Array(w * h * 4);
  for (let k = 0; k < HANDS; k++) { const a = fs.readFileSync(`${out}.${k}`); fs.rmSync(`${out}.${k}`); let r = 0; for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === k) { for (let i = 0; i < w; i++) d.set([a[(r * w + i) * 3], a[(r * w + i) * 3 + 1], a[(r * w + i) * 3 + 2], 255], (j * w + i) * 4); r++; } }
  fs.writeFileSync(out, encodePng(w, h, d));
} else {
  C.layCity(cityLayout(), cityJungle(), cityWay());
  let X0 = ALL.x0, Y0 = ALL.y0;
  if (at !== 'all') { const [x, y] = at.split(',').map(Number); X0 = Math.round((x - y) * 32 - (w * STEP) / 2); Y0 = Math.round((x + y - 92) * 16 - (h * STEP) / 2); }
  const b: number[] = [];
  for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === Number(hand)) for (let i = 0; i < w; i++) { const X = X0 + i * STEP, Y = Y0 + j * STEP + 92 * 16, o = how === 'bare' ? A.look(X, Y, false) : C.dot(X, Y, false), c = o.c ? A.NIGHT[o.c] : [14, 22, 34]; b.push(c[0], c[1], c[2]); }
  fs.writeFileSync(`${out}.${hand}`, Buffer.from(b));
}
