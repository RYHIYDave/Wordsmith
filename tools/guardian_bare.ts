// THE BARE TEST (the dispatcher's of 19 Dec 2026: “Effects cannot carry a weak motion. The body has to hit.”): the red troll's slam,
// his charge (its wind-up, its run three times round and its stop) and his death, every frame from his four sides, with every
// effect left out (BR_BARE); written to a folder for make_pictures.py --bare-moves.
import fs from 'node:fs';
import { BR_BARE, brPainted } from '../src/art/brute2_art';
import { GD_CLIPS } from '../src/art/brute2_moves';
import { encodePng } from './png.mjs';

const dir = process.argv[2];
fs.mkdirSync(dir, { recursive: true });
BR_BARE.on = true;
const LISTS = ['attack', 'chargeWind', 'charge', 'chargeStop', 'die'];
const meta: Record<string, number> = {};
for (const l of LISTS) {
  const c = GD_CLIPS[l];
  const n = c.loop ? Math.round(c.long * c.fps) : c.frames;
  meta[l] = n;
  for (let v = 0; v < 4; v++) for (let i = 0; i < n; i++) {
    const px = brPainted(l, i, v, 'guard').px as unknown as { w: number; h: number; d: Uint8ClampedArray };
    fs.writeFileSync(`${dir}/${l}_s${v}_${String(i).padStart(2, '0')}.png`, encodePng(px.w, px.h, Buffer.from(px.d.buffer)));
  }
}
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify(meta));
console.log('bare frames', JSON.stringify(meta));
