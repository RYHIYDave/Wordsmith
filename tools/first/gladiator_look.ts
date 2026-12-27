// LOOKING AT THE GLADIATOR while he is being drawn: a sheet of him from the sides asked for, on the floors asked for.
//   node --import tsx tools/first/gladiator_look.ts <out.png> [sides] [times] [floors] [pose] [crop x0,y0,x1,y1 from the floor point]       LOOK=parts: each part in its own colour
import fs from 'node:fs';
import { GF_CANVAS as C, GF_SIDES, gfPosed } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { GfLoose, paintGladiator } from '../../src/art/first/gladiator';
import type { GfAround } from '../../src/art/first/gladiator';
import { TRIED } from './gladiator_shapes';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const [out = 'look.png', sides0 = 'frontL', times = '6', floors = 'dark', pose = 'R', crop = ''] = process.argv.slice(2);
const FLOOR: Record<string, readonly [number, number, number] | null> = { clear: null, dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [88, 86, 96] };
const sides = (sides0 === 'all' ? Object.keys(GF_SIDES) : sides0.split(',')) as GfSide[], k = Number(times), on = floors.split(',');
const p = gfPosed(TRIED[pose]), around: GfAround = { loose: new GfLoose(p).now() }, t0 = Date.now();
const pics = sides.map((s) => paintGladiator(p, s, around));
if (process.env.LOOK === 'parts') for (const q of pics) {
  const n = new Map<number, number>();
  for (let i = 0; i < C.w * C.h; i++) { const a = q.drawn.part[i]; if (a < 0) continue; n.set(a, (n.get(a) ?? 0) + 1); const h = (a * 137.5) % 360, f = (v: number): number => { const c = (v + h / 30) % 12; return Math.round(255 * (0.55 - 0.4 * Math.max(-1, Math.min(c - 3, 9 - c, 1)))); }; q.drawn.px.d.set([f(0), f(8), f(4), 255], i * 4); }
  console.log([...n].sort((a, b) => b[1] - a[1]).map(([a, c]) => `${q.drawn.names[a]} ${c}`).join(', '));
}
let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
for (const q of pics) for (let i = 0; i < C.w * C.h; i++) if (q.drawn.px.d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
x0 -= 3; y0 -= 3; x1 += 4; y1 += 4;
if (crop) [x0, y0, x1, y1] = crop.split(',').map(Number).map((v, i) => v + (i % 2 ? C.ay : C.ax));
const w = x1 - x0, h = y1 - y0, W = w * k * sides.length, H = h * k * on.length, buf = Buffer.alloc(W * H * 4);
on.forEach((fl, r) => pics.forEach((q, c) => {
  const b = FLOOR[fl], d = q.drawn.px.d;
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((y0 + Math.floor(y / k)) * C.w + x0 + Math.floor(x / k)) * 4, a = d[i + 3] / 255, o = ((r * h * k + y) * W + c * w * k + x) * 4;
    for (let v = 0; v < 3; v++) buf[o + v] = b ? Math.round(d[i + v] * a + b[v] * (1 - a)) : d[i + v];
    buf[o + 3] = b ? 255 : d[i + 3];
  }
}));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}, ${Date.now() - t0} ms, box ${w} x ${h}`);
