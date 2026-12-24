// THE GUNSLINGER'S SHOTS AND SPARKS as pictures: <dir>/<name>.png with <dir>/fx.json (where the point each is told from is).
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { flash, path, shot, smoke, sparks, streak, strike } from '../src/art/heroes6/spellslinger_fx';
import type { FxPicture } from '../src/art/heroes6/spellslinger_fx';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const dir = process.argv[2], told: Record<string, [number, number]> = {};
mkdirSync(dir, { recursive: true });
const put = (n: string, f: FxPicture): void => { writeFileSync(`${dir}/${n}.png`, encodePng(f.px.w, f.px.h, new Uint8Array(f.px.d))); told[n] = [f.ax, f.ay]; };
for (const a of [...Array.from({ length: 24 }, (_, i) => i * 15), 27, 153, 207, 333]) {
  for (let i = 0; i < 3; i++) { put(`shot_${a}_${i}`, shot(a, i)); put(`flash_${a}_${i}`, flash(a, i)); }
  for (let i = 0; i < 6; i++) put(`path_${a}_${i}`, path(a, i));
  for (let i = 0; i < 5; i++) put(`strike_${a}_${i}`, strike(a, i));
}
for (let i = 0; i < 9; i++) put(`sparks_${i}`, sparks(i));
for (let i = 0; i < 8; i++) for (let s = 0; s < 2; s++) put(`smoke_${s}_${i}`, smoke(i, s * 3));
// (for the pages: streaks as long as they have to be there: <angle>:<length>:<picture>)
for (const w of process.argv.slice(3)) { const [a, l, i] = w.split(':').map(Number); put(`streak_${a}_${l}_${i}`, streak(a, i, l)); }
writeFileSync(`${dir}/fx.json`, JSON.stringify(told));
