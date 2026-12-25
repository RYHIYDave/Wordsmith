// The Fleshmancer's moments with one great arm (src/art/fleshmancer_onearm.ts), each a picture of its own, clear round him, and where its places are:
//   npx tsx tools/flesh_onearm_look.ts <out dir> <side,side> [name,name]
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintFa } from '../src/art/fleshmancer_anew';
import { EARLIER, HANDS, MOMENTS, inHisLight, moment } from '../src/art/fleshmancer_onearm';
import { endFrame } from '../src/art/fleshmancer_end';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { BIG, FF_MOVES, fightFrame } from '../src/art/fleshmancer_fight_moves';
import { stage } from '../src/art/skin';
import type { Solid7 } from '../src/art/anew_solid';
import { shade } from './flesh_shade';
import { encodePng } from './png.mjs';
const [out, sides, only] = process.argv.slice(2), C = { w: 1200, h: 700, ax: 450, ay: 480 };
mkdirSync(out, { recursive: true });
const ALL = { ...MOMENTS, ...EARLIER, ...HANDS };
for (const n of only ? only.split(',') : Object.keys(ALL)) for (const side of sides.split(',')) {
  // (`list:picture`: one of the lists his fight has already, the same way; `end:picture`: his end)
  const [l, i] = n.split(':'), old = !i ? null : l === 'end' ? endFrame(Number(i)) : fightFrame(FF_MOVES[l], Number(i)), { fr, o } = old ? { fr: old.fr, o: inHisLight(old.fr, old.o) } : moment(ALL[n], side); let b: Solid7 | null = null; const add = o.add;
  const p = paintFa(fr, EIGHT_VIEW[side as 'front'], { ...o, canvas: C, add: (q, m, s) => { b = q; add?.(q, m, s); } }).px, f = `${out}/${n.replace(':', '_')}_${side}`;
  writeFileSync(`${f}.png`, encodePng(C.w, C.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length)));
  writeFileSync(`${f}_sh.png`, encodePng(C.w, C.h, shade(b!, stage(EIGHT_VIEW[side as 'front'], C.ax, C.ay, C).at as never, C, BIG)));
}
