// KEY POSES IN ROWS, bare of every effect: npx tsx tools/first/gunslinger_sheet.ts <out.png> <times> <side> <move:f,f,f> [<move:f,f>@<side> ...]     SHAPE=1: as flat shapes   BOX=w,h,left,up
import fs from 'node:fs';
import { paintGunslinger } from '../../src/art/first/gunslinger';
import { GF_CANVAS as C } from '../../src/art/first/gunslinger_bones';
import type { GfSide } from '../../src/art/first/gunslinger_bones';
import { GF_MOVES } from '../../src/art/first/gunslinger_moves';
import type { GfMove } from '../../src/art/first/gunslinger_moves';
import { GF_WAYS, play } from '../../src/art/first/gunslinger_ways';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, times, side0, ...rows] = process.argv.slice(2), k = Number(times), [w, h, left, up] = (process.env.BOX ?? '150,120,75,98').split(',').map(Number), BG = (process.env.FLOOR ?? '96,92,104').split(',').map(Number);
const all: Record<string, GfMove> = { ...GF_WAYS, ...GF_MOVES }, cells = rows.map((r) => { const [m, rest] = r.split(':'), [fs0, side = side0] = rest.split('@'), list = play(all[m]); return fs0.split(',').map(Number).map((i) => paintGunslinger(list[i].s, list[i].q, side as GfSide, { hang: list[i].hang, spin: all[m].spin?.(i / 30) }).drawn.px.d); });
const many = Math.max(...cells.map((r) => r.length)), W = many * w * k, H = cells.length * h * k, buf = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { buf[i * 4] = BG[0]; buf[i * 4 + 1] = BG[1]; buf[i * 4 + 2] = BG[2]; buf[i * 4 + 3] = 255; }
cells.forEach((row, r) => row.forEach((d, c) => { for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const a = ((C.ay - up + Math.floor(y / k)) * C.w + C.ax - left + Math.floor(x / k)) * 4; if (!d[a + 3]) continue; const al = d[a + 3] / 255, o = ((r * h * k + y) * W + c * w * k + x) * 4; for (let q = 0; q < 3; q++) buf[o + q] = process.env.SHAPE ? 12 : Math.round(d[a + q] * al + BG[q] * (1 - al)); } }));
fs.writeFileSync(out, encodePng(W, H, buf)); console.log(`${W} x ${H}`);
