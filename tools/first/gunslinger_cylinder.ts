// The cylinder over his head, full to empty and turning.   node --import tsx tools/first/gunslinger_cylinder.ts <out.png> [times]
import fs from 'node:fs';
import { CYL, paintCylinder } from '../../src/art/first/gunslinger_cylinder';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, times = '8'] = process.argv.slice(2), k = Number(times), many = [[6, 0], [5, 0], [5, 0.5], [3, 0], [1, 0], [0, 0]] as const, W = CYL.w * k * many.length, H = CYL.h * k, buf = Buffer.alloc(W * H * 4);
many.forEach(([n, turn], c) => { const p = paintCylinder(Array.from({ length: 6 }, (_, i) => i < n), turn).px.d; for (let j = 0; j < H; j++) for (let i = 0; i < CYL.w * k; i++) { const a = (Math.floor(j / k) * CYL.w + Math.floor(i / k)) * 4, o = (j * W + c * CYL.w * k + i) * 4, on = p[a + 3] > 0; buf[o] = on ? p[a] : 60; buf[o + 1] = on ? p[a + 1] : 56; buf[o + 2] = on ? p[a + 2] : 72; buf[o + 3] = 255; } });
fs.writeFileSync(out, encodePng(W, H, buf));
