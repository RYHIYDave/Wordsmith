// THE ASSASSIN'S STAR ALONE, LAID ANEW on the sheet of his things (src/art/heroes6/assassin_fx.ts paintPaid): where the old one lay is cleared, the new one goes under all the rest, and every other
// picture of the sheet stays to the dot (it says so).      node --import tsx tools/heroes6_assassin_star.ts <raw file>, then python3 tools/heroes6_assassin_star.py <raw file>
// (the whole bake, tools/heroes6_assassin_bake.ts, paints the same star.)
// @ts-ignore - node typings are not part of this project
import { writeFileSync } from 'node:fs';
import { PAID, paintPaid } from '../src/art/heroes6/assassin_fx';
declare const process: { argv: string[] };
const all = new Uint8Array(PAID.w * PAID.h * 4 * PAID.frames);
for (let i = 0; i < PAID.frames; i++) all.set(paintPaid(i).d, i * PAID.w * PAID.h * 4);
writeFileSync(process.argv[2], all);
console.log(PAID.w, PAID.h, PAID.frames, PAID.ax, PAID.ay);
