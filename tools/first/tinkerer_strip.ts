// A BLOW OF HERS AS A STRIP of bare figures (her partner's, tools/first/tinkerer_wire.ts).
//   npx tsx tools/first/tinkerer_strip.ts <out.png> <blow,...> <pictures> [sides] [bare|shape] [times]
import { writeFileSync } from 'node:fs';
import { BLOWS, reach, stateAt, turretAt } from '../../src/art/first/tinkerer_moves';
import { add, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { camera, paint, tones } from '../../src/art/first/tinkerer_paint';
import type { Form, Painted, Stuff } from '../../src/art/first/tinkerer_paint';
import { SIDES, bare } from './tinkerer_wire';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, names, pics, sides = 'frontL', how = 'bare', times = '1'] = process.argv.slice(2), F = pics.split(',').map(Number), k = Number(times);
const BRASS: Stuff = { tones: tones('#4a2a30', '#86501e', '#c88e2c', '#f0c858', '#fff2b0'), shade: (d) => 0.4 + 3.4 * d.nl * d.sun + 0.8 * (0.5 + 0.5 * d.ny), rim: 1, under: 1 };
/** The folded turret, rough: a fat ball, its barrel, three legs tucked. */
export function turret(f: Form, c: V3, a: number): void {
  const q = (d: number, r: number, y = 0): V3 => add(c, [Math.cos(((a + d) * Math.PI) / 180) * r, y, Math.sin(((a + d) * Math.PI) / 180) * r]);
  f.begin('turret', BRASS); f.ball(c, [6.4, 0, 0], [0, 6.4, 0], [0, 0, 6.4]); f.tube([q(0, 4), q(0, 12)], [3, 3], [0, 1, 0], 8);
  for (const d of [120, 180, 240]) f.tube([q(d, 5, (d - 180) / 20), q(d + 16, 11, (d - 180) / 14)], [1.8, 1.4], [0, 1, 0], 6);
}
export function picture(name: string, f: number, spin: number, cw = 250, ch = 210, ax = 125, ay = 158): Painted {
  const b = BLOWS[name], { s } = stateAt(b, f), form = bare(s); let t = turretAt(b, f);
  if (f > b.hit) t = add(b.meet, mul([26, 0, 3], f - b.hit));
  if (t) turret(form, t, f * 70);
  return paint(form, camera(spin, ax, ay, cw, ch), { rim: null });
}
if (process.argv[1]?.endsWith('tinkerer_strip.ts')) {
  const rows = names.split(',').flatMap((n) => sides.split(',').map((sd) => F.map((f) => picture(n, f, SIDES[sd]).px.d))), [x0, y0, x1, y1] = [20, 14, 230, 202], w = x1 - x0, h = y1 - y0, W = w * F.length * k, HH = h * rows.length * k, o = Buffer.alloc(W * HH * 4);
  rows.forEach((r, j) => r.forEach((d, c) => { for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((y0 + Math.floor(y / k)) * 250 + x0 + Math.floor(x / k)) * 4, e = ((j * h * k + y) * W + c * w * k + x) * 4, a = d[i + 3] > 0, g = how === 'shape' ? [206, 202, 194] : [96, 92, 104];
    for (let q = 0; q < 3; q++) o[e + q] = a ? (how === 'shape' ? 14 : d[i + q]) : g[q]; o[e + 3] = 255;
  } }));
  writeFileSync(out, encodePng(W, HH, o));
  for (const n of names.split(',')) console.log(n, F.map((f) => `${f}:` + reach(BLOWS[n], f).map((x) => x.toFixed(2)).join('/')).join('  '));
}
