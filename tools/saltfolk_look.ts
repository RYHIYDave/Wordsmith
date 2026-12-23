// THE SALT FLAT'S MONSTERS, pictures to look at: node --import tsx tools/saltfolk_look.ts <kind> <out.png> <move:frame,frame,...> [more...]
// [--sides=0,1] [--z=2] [--crop=x,y,w,h, from its foot]
import fs from 'node:fs';
import { SALTFOLK, saltFrame } from '../src/art/saltfolk_looks';
import { encodePng } from './png.mjs';

const args = process.argv.slice(2);
const opt = (n: string, d: string): string => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const [kind, out, ...rows] = args.filter((a) => !a.startsWith('--'));
const sides = opt('sides', '0,1').split(',').map(Number);
const z = Number(opt('z', '2'));
const [cx, cy, cw, ch] = opt('crop', '-80,-100,170,130').split(',').map(Number);
const C = SALTFOLK[kind].C;
const wide = Math.max(...rows.map((r) => r.split(':')[1].split(',').length));
const W = wide * cw * z;
const H = rows.length * sides.length * ch * z;
const d = new Uint8Array(W * H * 4);
for (let k = 0; k < W * H; k++) { const x = Math.floor((k % W) / (cw * z)); const y = Math.floor(Math.floor(k / W) / (ch * z)); d.set((x + y) % 2 ? [0x6c, 0x4c, 0x74, 255] : [0x5c, 0x42, 0x6c, 255], k * 4); }
rows.forEach((r, j) => sides.forEach((s, si) => {
  const [move, fs0] = r.split(':');
  fs0.split(',').map(Number).forEach((f, i) => {
    const p = saltFrame(kind, move, f, s);
    for (let y = 0; y < ch * z; y++) for (let x = 0; x < cw * z; x++) {
      const X = C.ax + cx + Math.floor(x / z);
      const Y = C.ay + cy + Math.floor(y / z);
      if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue;
      const q = (Y * p.w + X) * 4;
      const a = p.d[q + 3] / 255;
      if (!a) continue;
      const o = (((j * sides.length + si) * ch * z + y) * W + i * cw * z + x) * 4;
      for (let c = 0; c < 3; c++) d[o + c] = d[o + c] * (1 - a) + p.d[q + c] * a;
    }
  });
}));
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
