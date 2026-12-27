// Which wind makes his coat stand best: node --import tsx tools/first/gunslinger_winds.ts <out.png> "[[x,y,spread],...]" [sides] [times]
import fs from 'node:fs';
import { paintGunslinger, settled } from '../../src/art/first/gunslinger';
import { TAILS } from '../../src/art/first/gunslinger_hang';
import { GF_BODY, GF_CANVAS as C, GF_REST } from '../../src/art/first/gunslinger_bones';
import type { GfSide } from '../../src/art/first/gunslinger_bones';
import { solve } from '../../src/art/skeleton';
import type { Posed } from '../../src/art/skeleton';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, winds, sides = 'frontL,back', times = '3'] = process.argv.slice(2), k = Number(times), W3 = JSON.parse(winds) as number[][], list = sides.split(',') as GfSide[];
const s = solve(GF_BODY, GF_REST as Posed), [x0, y0, w, h] = [C.ax - 62, C.ay - 92, 124, 114], W = w * k * W3.length, H = h * k * list.length, buf = Buffer.alloc(W * H * 4);
W3.forEach(([x, y, sp], c) => { (TAILS as { open: number }[]).forEach((o, i) => { if (i === 1 || i === 2) o.open = sp; }); const hang = settled(s, [x, y, 0]); list.forEach((side, r) => { const p = paintGunslinger(s, GF_REST, side, { hang }).drawn.px.d;
  for (let j = 0; j < h * k; j++) for (let i = 0; i < w * k; i++) { const a = ((y0 + Math.floor(j / k)) * C.w + x0 + Math.floor(i / k)) * 4, o = ((r * h * k + j) * W + c * w * k + i) * 4, on = p[a + 3] > 0; buf[o] = on ? p[a] : 96; buf[o + 1] = on ? p[a + 1] : 92; buf[o + 2] = on ? p[a + 2] : 104; buf[o + 3] = 255; } }); });
fs.writeFileSync(out, encodePng(W, H, buf));
