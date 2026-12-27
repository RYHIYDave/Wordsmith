// A BLOW OF HERS PAINTED, as a strip: pictures across, sides down.   npx tsx tools/first/tinkerer_pics.ts <out.png> <blow> <pictures> [sides] [times] [bare] [crop x0,y0,x1,y1]
import { writeFileSync } from 'node:fs';
import { TF_CANVAS as C } from '../../src/art/first/tinkerer';
import type { TfSide } from '../../src/art/first/tinkerer';
import { alongWith, herAt, sweepAt } from '../../src/art/first/tinkerer_blows';
import { BLOWS, turretAt } from '../../src/art/first/tinkerer_moves';
import { add, mul } from '../../src/art/skeleton';
import { Form, paint } from '../../src/art/first/tinkerer_paint';
import { turret } from './tinkerer_strip';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, name, pics, sides = 'frontL', times = '2', how = '', crop = '-105,-145,115,52'] = process.argv.slice(2), b = BLOWS[name], F = pics.split(',').map(Number), S = sides.split(',') as TfSide[], k = Number(times);
const cr = crop.split(',').map(Number), x0 = C.ax + cr[0], y0 = C.ay + cr[1], w = cr[2] - cr[0], h = cr[3] - cr[1], along = alongWith(b), W = w * k * F.length, H = h * k * S.length, o = Buffer.alloc(W * H * 4), t0 = Date.now();
S.forEach((side, r) => F.forEach((f, c) => {
  const she = herAt(b, f, side, along), sw = how === 'bare' ? null : sweepAt(b, f, side, she), form = new Form(); let t = turretAt(b, f); if (f > b.hit) t = add(b.meet, mul([26, 0, 3], f - b.hit)); if (t) turret(form, t, f * 70);
  const tp = paint(form, she.cam, { rim: null }), lays = [sw?.under.d, she.drawn.px.d, sw?.over.d];
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const xx = x0 + Math.floor(x / k), yy = y0 + Math.floor(y / k), i = (yy * C.w + xx) * 4, e = ((r * h * k + y) * W + c * w * k + x) * 4; let v = [82, 78, 92];
    for (const d of [tp.px.d, ...lays]) if (d && xx >= 0 && yy >= 0 && xx < C.w && yy < C.h) { const a = d[i + 3] / 255; if (a) v = [0, 1, 2].map((q) => d[i + q] * a + v[q] * (1 - a)); }
    o[e] = v[0]; o[e + 1] = v[1]; o[e + 2] = v[2]; o[e + 3] = 255;
  }
}));
writeFileSync(out, encodePng(W, H, o)); console.log(W, H, Date.now() - t0, 'ms');
