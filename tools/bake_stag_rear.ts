// THE HOLLOW STAG REARS, BAKED FOR GODOT (src/art/stag_rear.ts; played by godot/scripts/boss_cines/stag.gd, `REAR`). One side only: the other is its mirror.
//   npx tsx tools/bake_stag_rear.ts
// Makes godot/assets/monsters/stag_rear/<him|mist|light>.bin: width and height (32 bits each), then the dots (RGBA), deflated.
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import type { Px } from '../src/engine/px';
import * as R from '../src/art/stag_rear';

const DIR = 'godot/assets/monsters/stag_rear';
mkdirSync(DIR, { recursive: true });
let raw = 0;
const save = (name: string, p: Px): void => {
  const head = Buffer.alloc(8);
  head.writeUInt32LE(p.w, 0);
  head.writeUInt32LE(p.h, 4);
  raw += p.d.length;
  writeFileSync(`${DIR}/${name}.bin`, Buffer.concat([head, deflateSync(Buffer.from(p.d), { level: 9 })]));
};
const P = R.POSES.coiled;
save('him', R.rearPainted(P));
save('mist', R.mistPainted());
save('light', R.lightPainted(P));
console.log(`stag_rear: ${(raw / 1e6).toFixed(2)} MB in memory`);
