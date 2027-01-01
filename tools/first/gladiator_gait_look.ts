// THE GLADIATOR'S LOOPS, picture by picture: node --import tsx tools/first/gladiator_gait_look.ts <out.png> <stand|run|town> [sides] [pictures] [times] [floor]
import fs from 'node:fs';
import { GF_CANVAS as C } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { paintGladiator } from '../../src/art/first/gladiator';
import { GF_RUN, GF_STAND, GF_TOWN, gfLoop } from '../../src/art/first/gladiator_gait';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out = 'gait.png', which = 'run', sides0 = 'frontL', every = '6', times = '3', floor = 'dark'] = process.argv.slice(2);
const b = ({ dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [88, 86, 96] } as Record<string, number[]>)[floor], k = Number(times), n = Number(every), sides = sides0.split(',') as GfSide[];
const l = { stand: GF_STAND, run: GF_RUN, town: GF_TOWN }[which as 'run'], all = gfLoop(l), at = Array.from({ length: n }, (_, i) => Math.floor((i * l.n) / n));
const x0 = C.ax - 62, y0 = C.ay - 104, w = 124, h = 124, W = w * k * n, H = h * k * sides.length, buf = Buffer.alloc(W * H * 4, 255);
sides.forEach((s, r) => at.forEach((i, c) => {
  const d = paintGladiator(all[i].p, s, { loose: all[i].loose }).drawn.px.d;
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const q = ((y0 + Math.floor(y / k)) * C.w + x0 + Math.floor(x / k)) * 4, a = d[q + 3] / 255, o = ((r * h * k + y) * W + c * w * k + x) * 4; for (let v = 0; v < 3; v++) buf[o + v] = Math.round(d[q + v] * a + b[v] * (1 - a)); }
}));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}`);
