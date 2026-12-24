// ONE PICTURE OF HIM ALONE, clear round him:  npx tsx tools/flesh_fight_alone.ts <out.png> <list:frame:side> [rim=0]
import { writeFileSync } from 'node:fs';
import { paintFa } from '../src/art/fleshmancer_anew';
import { FF_MOVES, fightFrame } from '../src/art/fleshmancer_fight_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [l, i, side] = process.argv[3].split(':'), C = { w: 640, h: 600, ax: 320, ay: 420 }, { fr, o } = fightFrame(FF_MOVES[l], Number(i)), p = paintFa(fr, EIGHT_VIEW[side as 'front'], { ...o, canvas: C }).px;
writeFileSync(process.argv[2], encodePng(C.w, C.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length)));
