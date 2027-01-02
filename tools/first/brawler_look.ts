// LOOKING AT THE BRAWLER while he is being drawn: a sheet of him from the sides asked for, on the floors asked for, so many times enlarged.
//   npx tsx tools/first/brawler_look.ts <out.png> [sides] [times] [floors] [pose] [crop x0,y0,x1,y1 from the floor point] ; LOOK=parts, BAND=0
import fs from 'node:fs';
import { BR_CANVAS as C, blown, paintBrawler } from '../../src/art/first/brawler';
import type { BrSide } from '../../src/art/first/brawler';
import { posed } from '../../src/art/first/brawler_bones';
import { POSES } from '../../src/art/first/brawler_stand';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const [out = 'look.png', sides = 'frontL', times = '6', floors = 'dark', poses = 'guard', crop = ''] = process.argv.slice(2);
const FLOOR: Record<string, [number, number, number] | null> = { clear: null, dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [88, 86, 96] };
const k = Number(times), list = sides.split(','), on = floors.split(','), ps = poses.split(','), t0 = Date.now();
const pics = ps.map((name) => { const q = POSES[name], s = posed(q), ends = process.env.BAND === '0' ? undefined : blown(s, 2.6); return list.map((side) => paintBrawler(s, q, Number.isNaN(Number(side)) ? (side as BrSide) : Number(side), { ends })); });
if (process.env.LOOK === 'parts') for (const p of pics.flat()) {
  const n = new Map<number, number>();
  for (let i = 0; i < C.w * C.h; i++) { const a = p.drawn.part[i]; if (a < 0) continue; n.set(a, (n.get(a) ?? 0) + 1); const h = (a * 137.5) % 360, f = (q: number): number => { const c = (q + h / 30) % 12; return Math.round(255 * (0.55 - 0.4 * Math.max(-1, Math.min(c - 3, 9 - c, 1)))); }; p.drawn.px.d.set([f(0), f(8), f(4), 255], i * 4); }
  console.log([...n].sort((a, b) => b[1] - a[1]).map(([a, c]) => `${p.drawn.names[a]} ${c}`).join(', '));
}
let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
for (const p of pics.flat()) for (let i = 0; i < C.w * C.h; i++) if (p.drawn.px.d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
x0 -= 3; y0 -= 3; x1 += 4; y1 += 4;
if (crop) [x0, y0, x1, y1] = crop.split(',').map(Number).map((v, i) => v + (i % 2 ? C.ay : C.ax));
const w = x1 - x0, h = y1 - y0, W = w * k * list.length, H = h * k * on.length * ps.length, buf = Buffer.alloc(W * H * 4);
ps.forEach((_, pi) => on.forEach((fl, r) => pics[pi].forEach((p, c) => {
  const b = FLOOR[fl];
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((y0 + Math.floor(y / k)) * C.w + x0 + Math.floor(x / k)) * 4, a = p.drawn.px.d[i + 3] / 255, o = (((pi * on.length + r) * h * k + y) * W + c * w * k + x) * 4;
    for (let e = 0; e < 3; e++) buf[o + e] = b ? Math.round(p.drawn.px.d[i + e] * a + b[e] * (1 - a)) : p.drawn.px.d[i + e];
    buf[o + 3] = b ? 255 : p.drawn.px.d[i + 3];
  }
})));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}, ${Date.now() - t0} ms, box ${w} x ${h}`);
