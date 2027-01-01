// A MOVE OF THE GUNSLINGER AS A STRIP of its pictures.   node --import tsx tools/first/gunslinger_strip.ts <out.png> <stand|run|town> [sides] [every] [times] [floor] [across]
import fs from 'node:fs';
import { paintGunslinger } from '../../src/art/first/gunslinger';
import { GF_CANVAS as C } from '../../src/art/first/gunslinger_bones';
import type { GfSide } from '../../src/art/first/gunslinger_bones';
import { GF_WAYS, play } from '../../src/art/first/gunslinger_ways';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, name, sides = 'frontL', every = '2', times = '3', floor = '96,92,104', box = '-62,-92,62,24'] = process.argv.slice(2);
const k = Number(times), list = sides.split(',') as GfSide[], [b0, b1, b2] = floor.split(',').map(Number), all = play(GF_WAYS[name as keyof typeof GF_WAYS]), on = all.filter((_, i) => i % Number(every) === 0);
const [X0, Y0, X1, Y1] = box.split(',').map(Number), x0 = C.ax + X0, y0 = C.ay + Y0, w = X1 - X0, h = Y1 - Y0, W = w * k * on.length, H = h * k * list.length, buf = Buffer.alloc(W * H * 4);
list.forEach((side, r) => on.forEach((m, c) => {
  const p = paintGunslinger(m.s, m.q, side, { hang: m.hang }).drawn.px.d;
  for (let j = 0; j < h * k; j++) for (let i = 0; i < w * k; i++) { const a = ((y0 + Math.floor(j / k)) * C.w + x0 + Math.floor(i / k)) * 4, o = ((r * h * k + j) * W + c * w * k + i) * 4, v = p[a + 3] > 0; buf[o] = v ? p[a] : b0; buf[o + 1] = v ? p[a + 1] : b1; buf[o + 2] = v ? p[a + 2] : b2; buf[o + 3] = 255; }
}));
fs.writeFileSync(out, encodePng(W, H, buf)); console.log(W, H, all.length);
