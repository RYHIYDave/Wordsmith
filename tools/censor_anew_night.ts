// THE CENSOR'S COLOURS IN OTHER LIGHTS (src/art/censor_anew_lights.ts), after tools/censor_anew_bake.ts, whose list this one reads:  npx tsx tools/censor_anew_night.ts
// Makes godot/assets/monsters/censor_anew_lights.png, 256 by 3: a row for each light, for every number of his list of colours (censor_anew_ink.png) its colour there.
import { readFileSync, writeFileSync } from 'node:fs';
import { inLight } from '../src/art/censor_anew_lights';
import { encodePng } from './png.mjs';
import { decodePng } from './png_read';
const dir = 'godot/assets/monsters', d = decodePng(readFileSync(`${dir}/censor_anew_ink.png`)).rgba, out = Buffer.alloc(256 * 3 * 4);
let known = 0, plain = 0;
for (let i = 0; i < 256; i++) for (let row = 0; row < 3; row++) {
  const a = d[i * 4 + 3], q = inLight([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], row);
  if (a && !row) q.own ? known++ : plain++;
  out.set([...q.c, a], (row * 256 + i) * 4);
}
writeFileSync(`${dir}/censor_anew_lights.png`, encodePng(256, 3, out));
console.log(`censor_anew_lights.png: ${known} of his colours in three lights, ${plain} as they are`);
