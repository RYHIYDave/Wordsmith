// THE RANGER'S NEW MOVES, pictures of them raw, each a PNG on his own canvas, and what they throw.
//   node --import tsx tools/ranger_moves_pics.ts <dir> <move:side:picture | was.<name>:side:picture | fx:shot:deg:i | fx:snap:deg:i | fx:strike:deg:i[:big] | fx:lane:deg:far:i[:k]> ...
//   -> <dir>/<n>.png and told.json (his foot, his bow hand, the arrow's head)
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import * as FX from '../src/art/ranger_moves_anew_fx';
import { paintRm } from '../src/art/ranger_moves_anew';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { ARROW_LONG } from '../src/art/moves3';
import { RU_BODY, RU_MOVES } from '../src/art/ranger_up_moves';
import { paintRuMove } from '../src/art/ranger_up_art';
import type { RuSide } from '../src/art/ranger_up';
import { add, mul } from '../src/art/skeleton';
import { turnedStage } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
paintWithoutCanvas();
RANGER_ANEW.on = true;
const [dir, ...what] = process.argv.slice(2), told: object[] = [];
mkdirSync(dir, { recursive: true });
what.forEach((w, n) => {
  const file = `${dir}/${String(n).padStart(3, '0')}.png`, [key, a, ...r] = w.split(':');
  if (key === 'fx') {
    const v = r.map(Number), p = a === 'shot' ? FX.shot(v[0], v[1]) : a === 'snap' ? FX.snap(v[0], v[1]) : a === 'strike' ? FX.strike(v[0], v[1], v[2] ?? 1) : FX.lane(v[0], v[1], v[2], v[3] ?? 1);
    writeFileSync(file, encodePng(p.px.w, p.px.h, new Uint8Array(p.px.d)));
    told.push({ w, ax: p.ax, ay: p.ay });
    return;
  }
  const t = Number(r[0]) / 30, p = key.startsWith('was.') ? paintRuMove(RU_MOVES[key.slice(4)], t, a as RuSide) : paintRm(key, t, a as RuSide);
  writeFileSync(file, encodePng(p.px.w, p.px.h, new Uint8Array(p.px.d)));
  const st = turnedStage(p.drawn.st, p.spin), at = (q: readonly [number, number, number]): number[] => { const [x, y] = st.at(q); return [Math.round(x - p.ax), Math.round(y - p.ay)]; };
  told.push({ w, ax: p.ax, ay: p.ay, bow: at(p.s.handL), tip: at(add(p.s.handR, mul(p.s.point, ARROW_LONG * RU_BODY.tall))), string: at(p.s.handR) });
});
writeFileSync(`${dir}/told.json`, JSON.stringify(told));
