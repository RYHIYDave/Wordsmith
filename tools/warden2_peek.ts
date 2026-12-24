// THE WARDEN DRAWN ANEW, LOOKED AT (art/warden2_sculpt.ts): a pose of his by name from the sides named, each a picture of its own.
//   npx tsx tools/warden2_peek.ts <out dir> <pose,pose..|all> <side,side..|all>
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { WD_CANVAS, WD_TURN, sculptWarden } from '../src/art/warden2_sculpt';
import { WD_LOOKS } from '../src/art/warden2_looks';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir = '/tmp/wd', poses = 'stand', sides = 'all'] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const p of poses === 'all' ? Object.keys(WD_LOOKS) : poses.split(',')) for (const s of sides === 'all' ? Object.keys(WD_TURN) : sides.split(',')) {
  const t = Date.now();
  const d = sculptWarden(WD_LOOKS[p], WD_TURN[s], WD_CANVAS);
  writeFileSync(`${dir}/${p}_${s}.png`, Buffer.from(encodePng(d.px.w, d.px.h, d.px.d)));
  console.log(p, s, d.prims.length, 'solids', Date.now() - t, 'ms');
}
