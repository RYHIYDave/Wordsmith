// THE CANNONEER DRAWN ANEW: cut-outs, one dot to a dot, on nothing.   npx tsx tools/first/cannoneer_cuts.ts <folder> <new|now>:<move>:<side>:<picture>[:kegs] ...
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from '../png.mjs';
import { poseCf } from '../../src/art/first/cannoneer_bones';
import { paintCf } from '../../src/art/first/cannoneer';
import { CF_MOVES, CF_REST } from '../../src/art/first/cannoneer_stands';
import { CF_BLOWS, posed } from '../../src/art/first/cannoneer_moves';
import { paintCannoneer } from '../../src/art/heroes6/cannoneer';
import { poseCannoneer } from '../../src/art/heroes6/cannoneer_rig';
import { CN_MOVES, CN_REST } from '../../src/art/heroes6/cannoneer_moves';
import { paintWithoutCanvas } from '../../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas();
const [dir, ...rows] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const r of rows) {
  const [who, move, side, f, kegs] = r.split(':'), n = kegs === undefined ? 3 : Number(kegs);
  const pic = who === 'new' ? paintCf(CF_BLOWS[move] ? posed(CF_BLOWS[move], Number(f)) : poseCf(CF_MOVES[move], CF_REST, Number(f)), side as never, n) : paintCannoneer({ ...poseCannoneer(CN_MOVES[move], CN_REST, Number(f)), worn: n }, side as never);
  const { w, h, d } = pic.px;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const W = x1 - x0 + 1, H = y1 - y0 + 1, o = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) o.set(d.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x1 + 1) * 4), y * W * 4);
  const file = `${dir}/${who}_${move}_${side}_${f}.png`;
  writeFileSync(file, encodePng(W, H, Buffer.from(o.buffer)));
  // (where his foot's place on the floor is in it)
  console.log(file, W, H, 'floor', pic.ax - x0, pic.ay - y0);
}
