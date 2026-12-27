// LOOKING AT THE WARRIOR DRAWN LARGE while he is being drawn: a sheet of him from the sides asked for, large, on a pale floor and a dark one, and at the
// game's own size beside whatever pictures are given.      npx tsx tools/warrior_first_look.ts <out.png> [sides] [times] [floors]
import fs from 'node:fs';
import { WF_CANVAS, blownEnds, clothNow, hangCoat, paintFirst } from '../src/art/warrior_first';
import { WF_REST } from '../src/art/warrior_first_moves';
import { WF_BODY } from '../src/art/warrior_first';
import { solve } from '../src/art/skeleton';
import type { Posed } from '../src/art/skeleton';
import type { WuSide } from '../src/art/warrior_up';
// @ts-expect-error (plain JavaScript)
import { encodePng } from './png.mjs';

const [out = 'look.png', sides = 'frontL', times = '6', floors = 'dark', crop = ''] = process.argv.slice(2);
const FLOOR: Record<string, [number, number, number] | null> = { clear: null, dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [88, 86, 96] };
const k = Number(times), list = sides.split(',') as WuSide[], on = floors.split(',');
const t0 = Date.now();
const s = solve(WF_BODY, WF_REST as Posed);
// (his coat hung and let settle)
const hung = hangCoat(s), DT = 1 / 240;
for (let i = 0; i < 360; i++) { const g = 1 + 0.5 * Math.sin(i * 0.03), now = clothNow(s, [-14 * g, 3 * g, 0]); hung.forEach((h, n) => h.step(now[n], DT)); }
const coat = hung.map((h) => h.rows());
const ends = blownEnds(s, Number(process.env.SECS ?? 3));
const pics = list.map((side) => paintFirst(s, side, { coat, ends }));
// (LOOK=parts: each part in a colour of its own, its name told)
if (process.env.LOOK === 'parts') for (const p of pics) {
  const n = new Map<number, number>();
  for (let i = 0; i < WF_CANVAS.w * WF_CANVAS.h; i++) { const a = p.drawn.part[i]; if (a < 0) continue; n.set(a, (n.get(a) ?? 0) + 1); const h = (a * 137.5) % 360, f = (q: number): number => { const c = (q + h / 30) % 12; return Math.round(255 * (0.55 - 0.4 * Math.max(-1, Math.min(c - 3, 9 - c, 1)))); }; p.drawn.px.d.set([f(0), f(8), f(4), 255], i * 4); }
  console.log([...n].sort((a, b) => b[1] - a[1]).map(([a, c]) => `${p.drawn.names[a]} ${c}`).join(', '));
}
let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
for (const p of pics) for (let i = 0; i < WF_CANVAS.w * WF_CANVAS.h; i++) if (p.drawn.px.d[i * 4 + 3]) { const x = i % WF_CANVAS.w, y = Math.floor(i / WF_CANVAS.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
x0 -= 3; y0 -= 3; x1 += 4; y1 += 4;
if (crop) [x0, y0, x1, y1] = crop.split(',').map(Number).map((v, i) => v + (i % 2 ? WF_CANVAS.ay : WF_CANVAS.ax));
const w = x1 - x0, h = y1 - y0, W = w * k * list.length, H = h * k * on.length, buf = Buffer.alloc(W * H * 4);
on.forEach((fl, r) => pics.forEach((p, c) => {
  const b = FLOOR[fl];
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((y0 + Math.floor(y / k)) * WF_CANVAS.w + x0 + Math.floor(x / k)) * 4, a = p.drawn.px.d[i + 3] / 255, o = ((r * h * k + y) * W + c * w * k + x) * 4;
    for (let q = 0; q < 3; q++) buf[o + q] = b ? Math.round(p.drawn.px.d[i + q] * a + b[q] * (1 - a)) : p.drawn.px.d[i + q];
    buf[o + 3] = b ? 255 : p.drawn.px.d[i + 3];
  }
}));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}, ${Date.now() - t0} ms, box ${w} x ${h}`);
