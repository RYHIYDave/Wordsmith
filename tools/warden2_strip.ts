// THE WARDEN DRAWN ANEW: frames of a move of his, each a picture (art/warden2_moves.ts).
//   npx tsx tools/warden2_strip.ts <out dir> <move> <side,side> [from] [to] [step] [bare]
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { WD_CANVAS, WD_TURN, sculptWarden } from '../src/art/warden2_sculpt';
import { WD_BARE } from '../src/art/warden2_moves';
import { ALL_MOVES } from '../src/art/warden2_holds';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir, name, sides, from = '0', to = '999', step = '1', bare = ''] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
WD_BARE.on = bare === 'bare';
const m = ALL_MOVES.find((q) => q.name === name);
if (!m) throw new Error(`no move ${name}`);
const t = Date.now();
for (const s of sides.split(',')) for (let f = Number(from); f < Math.min(m.n, Number(to) + 1); f += Number(step)) {
  const d = sculptWarden(m.at(f), WD_TURN[s], WD_CANVAS);
  writeFileSync(`${dir}/${name}_${s}_${String(f).padStart(2, '0')}.png`, Buffer.from(encodePng(d.px.w, d.px.h, d.px.d)));
}
console.log(name, sides, Date.now() - t, 'ms');
