// THE WARDEN'S MOVES (art/warden_prison_moves.ts) in a sheet to look at.   npx tsx tools/warden_prison_strip.ts <out.png> <list> <side> <f,f,f..|a-b/step> [columns]
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { WD_CANVAS as C, WD_TURN } from '../src/art/warden2_sculpt';
import { paintPrison } from '../src/art/warden_prison';
import { PRISON_STAND } from '../src/art/warden_prison_poses';
import { WP_MOVES, seenFrom } from '../src/art/warden_prison_moves';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [out, list, side, which, cols] = process.argv.slice(2), r = /^(\d+)-(\d+)\/(\d+)$/.exec(which);
const fs = r ? Array.from({ length: Math.floor((+r[2] - +r[1]) / +r[3]) + 1 }, (_, i) => +r[1] + i * +r[3]) : which.split(',').map(Number);
const n = Number(cols ?? 6), X = 130, Y = 60, w = 330, hh = 330, W = w * Math.min(n, fs.length), H = hh * Math.ceil(fs.length / n), o = new Uint8ClampedArray(W * H * 4);
for (let i = 0; i < o.length; i += 4) o.set([74, 70, 88, 255], i);
fs.forEach((f, i) => {
  const px = paintPrison(seenFrom(WP_MOVES[list].at[f], side), PRISON_STAND, WD_TURN[side], C).px, x0 = (i % n) * w, y0 = Math.floor(i / n) * hh;
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const k = ((y + Y) * C.w + x + X) * 4; if (px.d[k + 3] && x > 1) o.set(px.d.subarray(k, k + 4), ((y0 + y) * W + x0 + x) * 4); if (!x) o.set([110, 100, 130, 255], ((y0 + y) * W + x0) * 4); }
});
writeFileSync(out, Buffer.from(encodePng(W, H, o)));
