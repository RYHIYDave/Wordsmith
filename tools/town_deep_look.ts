// The town's outside (src/art/town_deep.ts) whole, half size, to choose where it lies: npx tsx tools/town_deep_look.ts <out.png>
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import * as D from '../src/art/solid/deep';
import { MIST, layTown } from '../src/art/town_anew';
import { TOWN_DEEP } from '../src/art/town_deep';
import { encodePng } from './png.mjs';
layTown(JSON.parse(fs.readFileSync('godot/assets/town/layout.json', 'utf8')));
D.layDeep(TOWN_DEEP, false, A.rowOf(MIST));
const w = D.PW / 2, h = D.PH / 2, o = new Uint8Array(w * h * 4);
for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o.set([...A.NIGHT[D.deepDot(i * 2, j * 2)], 255], (j * w + i) * 4);
fs.writeFileSync(process.argv[2], encodePng(w, h, o));
