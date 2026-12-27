// LOOKING AT THE GUNSLINGER DRAWN LARGE while he is being drawn.
//   node --import tsx tools/first/gunslinger_look.ts <out.png> [sides] [times] [floors] [pose] [crop x0,y0,x1,y1 round the floor point]      LOOK=parts|shape
import fs from 'node:fs';
import { paintGunslinger, settled } from '../../src/art/first/gunslinger';
import { GF_BODY, GF_CANVAS as C, GF_REST, GF_STANDS } from '../../src/art/first/gunslinger_bones';
import type { GfSide } from '../../src/art/first/gunslinger_bones';
import { GF_WAYS, play } from '../../src/art/first/gunslinger_ways';
import { solve } from '../../src/art/skeleton';
import type { Bones, Posed } from '../../src/art/skeleton';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';

const [out = 'look.png', sides = 'frontL', times = '6', floors = 'dark', pose = '', crop = ''] = process.argv.slice(2);
const FLOOR: Record<string, [number, number, number] | null> = { clear: null, dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [96, 92, 104] };
const k = Number(times), list = sides.split(',') as GfSide[], on = floors.split(','), t0 = Date.now();
// (a pose of its own by name, or a move and one of its pictures: stand:0, run:4, town:0)
const [way, pic] = (pose || 'stand:20').split(':'), shown = way in GF_WAYS && !process.env.POSE ? play(GF_WAYS[way as keyof typeof GF_WAYS])[Number(pic ?? 0)] : null;
const q = shown?.q ?? { ...((pose ? (GF_STANDS as Record<string, Bones>)[pose] : GF_REST)), ...JSON.parse(process.env.POSE ?? '{}') } as Bones, s = shown?.s ?? solve(GF_BODY, q as Posed);
const hang = shown?.hang ?? settled(s), pics = list.map((side) => paintGunslinger(s, q, side, { hang }).drawn);
if (process.env.LOOK === 'parts') for (const p of pics) for (let i = 0; i < C.w * C.h; i++) { const a = p.part[i]; if (a < 0) continue; const h = (a * 137.5) % 360, f = (n: number): number => { const c = (n + h / 30) % 12; return Math.round(255 * (0.55 - 0.4 * Math.max(-1, Math.min(c - 3, 9 - c, 1)))); }; p.px.d.set([f(0), f(8), f(4)], i * 4); }
if (process.env.LOOK === 'shape') for (const p of pics) for (let i = 0; i < C.w * C.h; i++) p.px.d.set([10, 8, 16], i * 4);
let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
for (const p of pics) for (let i = 0; i < C.w * C.h; i++) if (p.px.d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
x0 -= 3; y0 -= 3; x1 += 4; y1 += 4;
if (crop) [x0, y0, x1, y1] = crop.split(',').map(Number).map((v, i) => v + (i % 2 ? C.ay : C.ax));
const w = x1 - x0, h = y1 - y0, W = w * k * list.length, H = h * k * on.length, buf = Buffer.alloc(W * H * 4);
on.forEach((fl, r) => pics.forEach((p, c) => {
  const b = FLOOR[fl];
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((y0 + Math.floor(y / k)) * C.w + x0 + Math.floor(x / k)) * 4, al = p.px.d[i + 3] / 255, o = ((r * h * k + y) * W + c * w * k + x) * 4;
    for (let g = 0; g < 3; g++) buf[o + g] = b ? Math.round(p.px.d[i + g] * al + b[g] * (1 - al)) : p.px.d[i + g];
    buf[o + 3] = b ? 255 : p.px.d[i + 3];
  }
}));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}, ${Date.now() - t0} ms, box ${x0 - C.ax},${y0 - C.ay},${x1 - C.ax},${y1 - C.ay}`);
