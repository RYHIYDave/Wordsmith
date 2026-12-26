// THE GUARDIAN'S SWING, ITS PICTURES, for looking at and for measuring (docs/audit/2026-12-26/queue/guardians_swing.md): one side's, as RGBA on his whole canvas.
//   node --import tsx tools/guardian_swing_stills.ts <side 0..3> <first frame> <last> <out folder>: whole_<side>_<frame>.png, and bare_ (his body alone, every effect out)
import fs from 'node:fs';
import { BR_BARE, brPainted } from '../src/art/brute2_art';
import { encodePng } from './png.mjs';

const [v, a, b] = process.argv.slice(2, 5).map(Number);
const dir = process.argv[5];
fs.mkdirSync(dir, { recursive: true });
for (let f = a; f <= b; f++) for (const bare of [false, true]) {
  BR_BARE.on = bare;
  const { px } = brPainted('swing', f, v, 'guard');
  fs.writeFileSync(`${dir}/${bare ? 'bare' : 'whole'}_${v}_${f}.png`, encodePng(px.w, px.h, Buffer.from(px.d.buffer)));
}
