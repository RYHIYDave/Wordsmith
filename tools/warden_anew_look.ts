// THE WARDEN PAINTED ANEW (art/warden_anew.ts): pictures of him, each a file.   npx tsx tools/warden_anew_look.ts <out dir> <new|old> <pose> <side,side>
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { WD_CANVAS, WD_TURN, sculptWarden } from '../src/art/warden2_sculpt';
import { paintWarden } from '../src/art/warden_anew';
import { POSES } from '../src/art/warden_anew_poses';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir, which, names, sides] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const n of names.split(',')) for (const s of (sides ?? 'front').split(',')) {
  const p = POSES[n];
  if (!p) throw new Error(n);
  const px = which === 'old' ? sculptWarden(p, WD_TURN[s], WD_CANVAS).px : paintWarden(p, WD_TURN[s]).px;
  writeFileSync(`${dir}/${which}_${n}_${s}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
}
