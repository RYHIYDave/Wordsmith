// THE WARRIOR DRAWN LARGE, A MOVE AS A STRIP, for looking while he is drawn: rows sides, columns pictures, his scarf blown as in the game.
//   npx tsx tools/first/warrior_strip.ts <out.png> <stand|run|town|townrun|cut1 ..> <sides> <pictures> <times> [box on his canvas: x0,y0,x1,y1]
import fs from 'node:fs';
import { WF_CANVAS, paintFirst } from '../../src/art/warrior_first';
import { WF_MOVES, aroundAt, drape, skeletonAt } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';
import type { WuSide } from '../../src/art/warrior_up';
import { scarfAt } from './warrior_scarf';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const [out, name, sides, pics, k0 = '4', box0 = '92,70,268,236'] = process.argv.slice(2);
const m = (WF_MOVES as Record<string, WfMove>)[name], k = Number(k0), S = sides.split(',') as WuSide[], F = pics.split(',').map(Number), coat = drape(m);
const [x0, y0, x1, y1] = box0.split(',').map(Number), w = x1 - x0, h = y1 - y0, W = w * k * F.length, H = h * k * S.length, buf = Buffer.alloc(W * H * 4);
S.forEach((side, j) => F.forEach((f, c) => {
  const p = paintFirst(skeletonAt(m, f, m.fps), side, { ...aroundAt(m, f, coat), ends: scarfAt(m, f, side) }).drawn.px;
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((y0 + Math.floor(y / k)) * WF_CANVAS.w + x0 + Math.floor(x / k)) * 4, a = p.d[i + 3] / 255, o = ((j * h * k + y) * W + c * w * k + x) * 4;
    for (let q = 0; q < 3; q++) buf[o + q] = Math.round(p.d[i + q] * a + [88, 86, 96][q] * (1 - a));
    buf[o + 3] = 255;
  }
}));
fs.writeFileSync(out, encodePng(W, H, buf)); console.log(`${W} x ${H}`);
