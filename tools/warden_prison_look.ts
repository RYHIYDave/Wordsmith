// THE WARDEN WEARS THE PRISON (art/warden_prison.ts): pictures of him, each a file.   npx tsx tools/warden_prison_look.ts <out dir> <pose,pose> <side,side>
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { WD_CANVAS, WD_TURN } from '../src/art/warden2_sculpt';
import { paintPrison } from '../src/art/warden_prison';
import { PRISON_POSES, PRISON_STAND } from '../src/art/warden_prison_poses';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir, names, sides] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const n of names.split(',')) for (const s of (sides ?? 'front').split(',')) {
  if (!PRISON_POSES[n]) throw new Error(n);
  const px = paintPrison(PRISON_POSES[n], PRISON_STAND, WD_TURN[s], WD_CANVAS).px;
  writeFileSync(`${dir}/pri_${n}_${s}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
}
