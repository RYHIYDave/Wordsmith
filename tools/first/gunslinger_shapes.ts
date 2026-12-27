// THE GUNSLINGER'S STANDS AS FLAT BLACK SHAPES and as a bare jointed figure.      node --import tsx tools/first/gunslinger_shapes.ts <out.png> [times] [sides] [shape|bare]
import fs from 'node:fs';
import { GF_BODY, GF_CANVAS as C, GF_REST, GF_STANDS } from '../../src/art/first/gunslinger_bones';
import type { GfSide } from '../../src/art/first/gunslinger_bones';
import { paintBare } from '../../src/art/first/gunslinger_bare';
import { hangTails, tailsNow } from '../../src/art/first/gunslinger_hang';
import { solve } from '../../src/art/skeleton';
import type { Posed } from '../../src/art/skeleton';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out = 'shapes.png', times = '3', sides = 'frontL,front,side,back,backL', how = 'shape'] = process.argv.slice(2);
const k = Number(times), list = sides.split(',') as GfSide[], ALL = { rest: GF_REST, ...GF_STANDS }, names = Object.keys(ALL) as (keyof typeof ALL)[];
const [x0, y0, w, h] = [C.ax - 52, C.ay - 88, 104, 112], W = w * k * list.length, H = h * k * names.length, buf = Buffer.alloc(W * H * 4);
names.forEach((n, r) => {
  const q = ALL[n], s = solve(GF_BODY, q as Posed), hung = hangTails(s);
  for (let i = 0; i < 300; i++) { const now = tailsNow(s, [-60, -10, 0]); hung.forEach((g, j) => g.step(now[j], 1 / 240)); }
  const rows = hung.map((g) => g.rows());
  list.forEach((side, c) => {
    const p = paintBare(s, q, side, { tails: rows.slice(0, 2), scarf: rows[2] });
    for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
      const i = ((y0 + Math.floor(y / k)) * C.w + x0 + Math.floor(x / k)) * 4, on = p.px.d[i + 3] > 0, o = ((r * h * k + y) * W + c * w * k + x) * 4;
      const v = !on ? [168, 164, 172] : how === 'shape' ? [10, 8, 16] : [p.px.d[i], p.px.d[i + 1], p.px.d[i + 2]];
      buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255;
    }
  });
});
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(W, H);
