// EVERYTHING AT ONE LOOK, in one run: a picture of a move from all eight sides; two sides large; the head and the hands larger.
//   node --import tsx tools/first/gunslinger_see.ts <folder> [stand:20] [floor r,g,b]     writes a.png, b.png, h.png, f.png
import fs from 'node:fs';
import { paintGunslinger } from '../../src/art/first/gunslinger';
import { GF_CANVAS as C, GF_SIDES } from '../../src/art/first/gunslinger_bones';
import type { GfSide } from '../../src/art/first/gunslinger_bones';
import { GF_WAYS, play } from '../../src/art/first/gunslinger_ways';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [dir, which = 'stand:20', floor = '96,92,104'] = process.argv.slice(2), [way, n = '0'] = which.split(':'), BG = floor.split(',').map(Number);
const m = play(GF_WAYS[way as keyof typeof GF_WAYS])[Number(n)], px = new Map(GF_SIDES.map((d) => [d, paintGunslinger(m.s, m.q, d, { hang: m.hang })]));
const sheet = (name: string, rows: readonly (readonly (readonly [GfSide, number, number])[])[], w: number, h: number, k: number): void => {
  const W = w * k * rows[0].length, H = h * k * rows.length, buf = Buffer.alloc(W * H * 4);
  rows.forEach((row, r) => row.forEach(([side, x0, y0], c) => { const d = (px.get(side) as { drawn: { px: { d: Uint8ClampedArray } } }).drawn.px.d;
    for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const a = ((y0 + Math.floor(y / k)) * C.w + x0 + Math.floor(x / k)) * 4, al = d[a + 3] / 255, o = ((r * h * k + y) * W + c * w * k + x) * 4; for (let q = 0; q < 3; q++) buf[o + q] = Math.round(d[a + q] * al + BG[q] * (1 - al)); buf[o + 3] = 255; } }));
  fs.writeFileSync(`${dir}/${name}.png`, encodePng(W, H, buf));
};
const at = (s: GfSide): readonly [GfSide, number, number] => [s, C.ax - 62, C.ay - 92];
sheet('a', [(['front', 'toward', 'frontL', 'sideL'] as const).map(at), (['backL', 'away', 'back', 'side'] as const).map(at)], 124, 114, 4);
sheet('b', [[['frontL', C.ax - 58, C.ay - 90], ['back', C.ax - 58, C.ay - 90]]], 110, 110, 9);
const near = (s: GfSide, p: readonly [number, number, number], w: number, h: number): readonly [GfSide, number, number] => { const f = px.get(s) as ReturnType<typeof paintGunslinger>, [x, y] = f.cam.at(p); return [s, Math.round(x - w / 2), Math.round(y - h / 2)]; };
sheet('h', [(['frontL', 'front', 'toward', 'sideL', 'side'] as const).map((s) => near(s, m.s.head, 40, 36))], 40, 36, 10);
sheet('f', [(['frontL', 'front', 'sideL', 'side', 'back'] as const).map((s) => near(s, m.s.handR, 24, 24)), (['frontL', 'front', 'sideL', 'side', 'backL'] as const).map((s) => near(s, m.s.handL, 24, 24))], 24, 24, 15);
