// THE CANYON'S OWN, pictures to look at: node --import tsx tools/canyon_look.ts <kind> <out.png> <move:frame,frame,...> [more...] [--sides=0,1] [--z=2]
import fs from 'node:fs';
import { Px } from '../src/engine/px';
import { CANYON, canyonFrame } from '../src/art/canyon_looks';
import { encodePng } from './png.mjs';

const args = process.argv.slice(2);
const opt = (n: string, d: string): string => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const [kind, out, ...rows] = args.filter((a) => !a.startsWith('--'));
const sides = opt('sides', '0,1').split(',').map(Number);
const z = Number(opt('z', '1'));
const C = CANYON[kind].C;
const wide = Math.max(...rows.map((r) => r.split(':')[1].split(',').length));
const crop = opt('crop', `0,0,${C.w},${C.h}`).split(',').map(Number);
const [cx, cy, cw, ch] = crop;
const W = wide * cw * z;
const H = rows.length * sides.length * ch * z;
const d = new Uint8Array(W * H * 4);
for (let k = 0; k < W * H; k++) { const x = Math.floor((k % W) / (cw * z)); const y = Math.floor(Math.floor(k / W) / (ch * z)); d.set((x + y) % 2 ? [0x5a, 0x44, 0x60, 255] : [0x62, 0x4c, 0x66, 255], k * 4); }
rows.forEach((r, j) => sides.forEach((s, si) => {
  const [move, fs0] = r.split(':');
  fs0.split(',').map(Number).forEach((f, i) => {
    const p: Px = canyonFrame(kind, move, f, s);
    for (let y = 0; y < ch * z; y++) for (let x = 0; x < cw * z; x++) {
      const q = ((cy + Math.floor(y / z)) * p.w + cx + Math.floor(x / z)) * 4;
      const a = p.d[q + 3] / 255;
      if (!a) continue;
      const o = (((j * sides.length + si) * ch * z + y) * W + i * cw * z + x) * 4;
      for (let c = 0; c < 3; c++) d[o + c] = d[o + c] * (1 - a) + p.d[q + c] * a;
    }
  });
}));
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
