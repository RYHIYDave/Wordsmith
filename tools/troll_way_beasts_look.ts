// The four beasts of the way to the Troll Chieftain, standing (src/art/troll_way_beasts.ts):  node <bundle> <out dir> [names] [sides 0..3]    <name>_<side>.png, _shade.png and at_<name>.json (its foot in each)
import fs from 'node:fs';
import * as B from '../src/art/troll_way_beasts';
import { encodePng } from './png.mjs';
const [dir, only = 'monkey,finback,hunter,turtle', sides = '0,1,2,3'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
for (const n of only.split(',')) { const at: Record<string, number[]> = {}, t = Date.now(); for (const k of sides.split(',').map(Number)) { const o = B.beast(B.BEASTS[n](k), (k * Math.PI) / 2); fs.writeFileSync(`${dir}/${n}_${k}.png`, encodePng(o.w, o.h, o.d)); at[k] = [o.ax, o.ay]; const q = B.shade(B.BEASTS[n](k), (k * Math.PI) / 2), m = new Uint8Array(q.w * q.h * 4); q.d.forEach((v, i) => { if (v) m.set([0, 0, 0, 255], i * 4); }); fs.writeFileSync(`${dir}/${n}_${k}_shade.png`, encodePng(q.w, q.h, m)); at[`${k}s`] = [q.ax, q.ay]; } fs.writeFileSync(`${dir}/at_${n}.json`, JSON.stringify(at)); console.log(n, Date.now() - t, 'ms'); }
