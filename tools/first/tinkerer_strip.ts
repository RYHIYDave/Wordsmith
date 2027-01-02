// A MOVE OF THE TINKERER'S, picture by picture, on one sheet.   node --import tsx tools/first/tinkerer_strip.ts <out.png> <run|stand|town|townrun> <n> <sides> [times] [floor] [crop]
import fs from 'node:fs';
import { TF_CANVAS as C, paintTinkerer } from '../../src/art/first/tinkerer';
import type { TfSide } from '../../src/art/first/tinkerer';
import { runLoop, standLoop, townLoop, townRunLoop } from '../../src/art/first/tinkerer_moves';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, move = 'run', n0 = '8', sides = 'frontL', times = '4', floor = 'grey', crop = '-50,-96,50,22'] = process.argv.slice(2);
const FLOOR: Record<string, number[]> = { dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [96, 92, 104] };
const n = Number(n0), k = Number(times), [x0, y0, x1, y1] = crop.split(',').map(Number), list = sides.split(',') as TfSide[], beats = { run: runLoop, stand: standLoop, town: townLoop, townrun: townRunLoop }[move as 'run'](n);
const w = x1 - x0, h = y1 - y0, W = w * k * n, H = h * k * list.length, buf = Buffer.alloc(W * H * 4), b = FLOOR[floor], t0 = Date.now();
list.forEach((sd, r) => beats.forEach((q, c) => {
  const p = paintTinkerer(q.s, sd, q).drawn.px;
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((C.ay + y0 + Math.floor(y / k)) * C.w + C.ax + x0 + Math.floor(x / k)) * 4, al = p.d[i + 3] / 255, o = ((r * h * k + y) * W + c * w * k + x) * 4;
    for (let z = 0; z < 3; z++) buf[o + z] = Math.round(p.d[i + z] * al + b[z] * (1 - al));
    buf[o + 3] = 255;
  }
}));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}, ${Date.now() - t0} ms`);
