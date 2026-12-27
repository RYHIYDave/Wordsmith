// LOOKING AT THE CLERIC DRAWN LARGE while she is drawn.    npx tsx tools/first/cleric_look.ts <out.png> [sides] [times] [floors] [x0,y0,x1,y1 round her feet]     PARTS=1: each part a colour of its own
import fs from 'node:fs';
import { CF_BODY, CF_REST } from '../../src/art/first/cleric_bones';
import { CF_CANVAS, CF_SIDES, paintCleric, settled } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { solve } from '../../src/art/skeleton';
import type { Posed } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out = 'look.png', sides = 'frontL', times = '6', floors = 'grey', crop = ''] = process.argv.slice(2);
const FLOOR: Record<string, [number, number, number] | null> = { clear: null, dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [88, 86, 96] };
const k = Number(times), list = (sides === '8' ? CF_SIDES : sides.split(',')) as CfSide[], on = floors.split(','), t0 = Date.now(), C = CF_CANVAS;
const s = solve(CF_BODY, CF_REST as Posed), cloth = settled(s), t1 = Date.now(), pics = list.map((side) => paintCleric(s, side, { cloth }));
if (process.env.PARTS) for (const p of pics) {
  const n = new Map<number, number>();
  for (let i = 0; i < C.w * C.h; i++) { const a = p.drawn.part[i]; if (a < 0) continue; n.set(a, (n.get(a) ?? 0) + 1); const h = (a * 137.5) % 360, f = (q: number): number => { const c = (q + h / 30) % 12; return Math.round(255 * (0.55 - 0.4 * Math.max(-1, Math.min(c - 3, 9 - c, 1)))); }; p.px.d.set([f(0), f(8), f(4), 255], i * 4); }
  console.log([...n].sort((a, b) => b[1] - a[1]).map(([a, c]) => `${p.drawn.names[a]} ${c}`).join(', '));
}
let [x0, y0, x1, y1] = [1e9, 1e9, 0, 0];
for (const p of pics) for (let i = 0; i < C.w * C.h; i++) if (p.px.d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
x0 -= 3; y0 -= 3; x1 += 4; y1 += 4;
if (crop) [x0, y0, x1, y1] = crop.split(',').map(Number).map((v, i) => v + (i % 2 ? C.ay : C.ax));
const w = x1 - x0, h = y1 - y0, wrap = Number(process.env.WRAP ?? list.length), R = Math.ceil(list.length / wrap), W = w * k * wrap, H = h * k * on.length * R, buf = Buffer.alloc(W * H * 4, 255);
on.forEach((fl, r) => pics.forEach((p, c) => {
  const b = FLOOR[fl], X0 = (c % wrap) * w * k, Y0 = (r * R + Math.floor(c / wrap)) * h * k;
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((y0 + Math.floor(y / k)) * C.w + x0 + Math.floor(x / k)) * 4, a = p.px.d[i + 3] / 255, o = ((Y0 + y) * W + X0 + x) * 4;
    for (let q = 0; q < 3; q++) buf[o + q] = b ? Math.round(p.px.d[i + q] * a + b[q] * (1 - a)) : p.px.d[i + q];
    buf[o + 3] = b ? 255 : p.px.d[i + 3];
  }
}));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}, cloth ${t1 - t0} ms, painted ${Date.now() - t1} ms, box ${w} x ${h}`);
