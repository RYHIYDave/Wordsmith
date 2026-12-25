// The Fleshmancer's moments with one great arm (src/art/fleshmancer_onearm.ts), each a picture of its own, clear round him, and where its places are:
//   npx tsx tools/flesh_onearm_look.ts <out dir> <side,side> [name,name]
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintFa } from '../src/art/fleshmancer_anew';
import { MOMENTS, moment } from '../src/art/fleshmancer_onearm';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, sides, only] = process.argv.slice(2), C = { w: 900, h: 700, ax: 450, ay: 480 };
mkdirSync(out, { recursive: true });
for (const n of only ? only.split(',') : Object.keys(MOMENTS)) for (const side of sides.split(',')) {
  const { fr, o } = moment(MOMENTS[n]), p = paintFa(fr, EIGHT_VIEW[side as 'front'], { ...o, canvas: C }).px;
  writeFileSync(`${out}/${n}_${side}.png`, encodePng(C.w, C.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length)));
}
