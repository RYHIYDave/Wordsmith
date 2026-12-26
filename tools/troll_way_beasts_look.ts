// The four beasts of the way to the Troll Chieftain, standing (src/art/troll_way_beasts.ts):  node <bundle> <out dir> [names] [sides 0..3]    <name>_<side>.png and at_<name>.json (its foot in each)
import fs from 'node:fs';
import * as B from '../src/art/troll_way_beasts';
import { encodePng } from './png.mjs';
const [dir, only = 'monkey,finback,hunter,turtle', sides = '0,1,2,3'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
for (const n of only.split(',')) { const at: Record<string, number[]> = {}, t = Date.now(); for (const k of sides.split(',').map(Number)) { const o = B.beast(B.BEASTS[n](), (k * Math.PI) / 2); fs.writeFileSync(`${dir}/${n}_${k}.png`, encodePng(o.w, o.h, o.d)); at[k] = [o.ax, o.ay]; } fs.writeFileSync(`${dir}/at_${n}.json`, JSON.stringify(at)); console.log(n, Date.now() - t, 'ms'); }
