// FRAMES OF THE PYRAMID'S FIVE side by side: node --import tsx tools/tomb_strip.ts <out.png> <kind> <x,y,w,h: the part of the picture> <z> <side> <move:frame,frame,...> [more rows; side/move: another side]
import fs from 'node:fs';
import { TOMB, tombFrame } from '../src/art/tomb_looks';
import { encodePng } from './png.mjs';

const [out, kind, crop, z0, side, ...rows] = process.argv.slice(2);
const z = Number(z0);
const [cx, cy, cw, ch] = crop.split(',').map(Number);
const list = rows.map((r) => { const [m, fs0] = r.split(':'); const [s, move] = m.includes('/') ? m.split('/') : [side, m]; return { s: Number(s), move, fr: fs0.split(',').map(Number) }; });
const W = Math.max(...list.map((r) => r.fr.length)) * cw * z;
const H = list.length * ch * z;
const d = Buffer.alloc(W * H * 4);
for (let k = 0; k < W * H; k++) { const t = (Math.floor((k % W) / (cw * z)) + Math.floor(Math.floor(k / W) / (ch * z))) % 2; d.set(t ? [0x4c, 0x3c, 0x40, 255] : [0x42, 0x33, 0x3a, 255], k * 4); }
const C = TOMB[kind].C;
list.forEach((r, j) => r.fr.forEach((f, i) => {
  const p = tombFrame(kind, r.move, f, r.s);
  for (let y = 0; y < ch * z; y++) for (let x = 0; x < cw * z; x++) {
    const sx = C.ax + cx + Math.floor(x / z);
    const sy = C.ay + cy + Math.floor(y / z);
    if (sx < 0 || sy < 0 || sx >= p.w || sy >= p.h) continue;
    const q = (sy * p.w + sx) * 4;
    const a = p.d[q + 3] / 255;
    if (!a) continue;
    const o = ((j * ch * z + y) * W + i * cw * z + x) * 4;
    for (let c = 0; c < 3; c++) d[o + c] = d[o + c] * (1 - a) + p.d[q + c] * a;
  }
}));
fs.writeFileSync(out, encodePng(W, H, d));
