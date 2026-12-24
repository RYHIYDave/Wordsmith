// THE TROLLS AND THE CULT'S TWO ANEW, looked at: node --import tsx tools/troll_look.ts <out.png> <who>:<list>/<frame>,... [...] [--z=4] [--sides=0,1,2,3] [--crop=x,y,w,h] [--flat=1] [--bg=hex]
import fs from 'node:fs';
import { drawTroll } from '../src/art/troll_small';
import { encodePng } from './png.mjs';
const [out, ...rest] = process.argv.slice(2);
const opt = (n: string, d: string): string => rest.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const rows = rest.filter((a) => !a.startsWith('--'));
const sides = opt('sides', '0,1,2,3').split(',').map(Number), z = Number(opt('z', '3')), [cx, cy, cw, ch] = opt('crop', '-60,-100,120,130').split(',').map(Number), bg = parseInt(opt('bg', '4a4652'), 16), flat = opt('flat', '0') === '1';
const cells = rows.map((r) => { const [w, ps] = r.split(':'); return ps.split(',').flatMap((p) => sides.map((s) => ({ w, p, s }))); });
const W = Math.max(...cells.map((c) => c.length)) * cw * z, H = rows.length * ch * z, d = new Uint8Array(W * H * 4);
for (let k = 0; k < W * H; k++) d.set([bg >> 16, (bg >> 8) & 255, bg & 255, 255], k * 4);
const t0 = Date.now();
let sum = 0, n = 0, strong = 0;
cells.forEach((r, j) => r.forEach((c, i) => {
  const [list, f] = c.p.split('/'), q = drawTroll(c.w, list, Number(f), c.s), p = q.px;
  for (let k = 0; k < p.d.length; k += 4) if (p.d[k + 3] === 255) { const v = (Math.max(p.d[k], p.d[k + 1], p.d[k + 2]) - Math.min(p.d[k], p.d[k + 1], p.d[k + 2])) / 255; sum += v; n++; if (v > 0.45) strong++; }
  for (let y = 0; y < ch * z; y++) for (let x = 0; x < cw * z; x++) {
    const X = q.C.ax + cx + Math.floor(x / z), Y = q.C.ay + cy + Math.floor(y / z);
    if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue;
    const k = (Y * p.w + X) * 4, a = flat ? (p.d[k + 3] === 255 ? 1 : 0) : p.d[k + 3] / 255;
    if (!a) continue;
    const o = ((j * ch * z + y) * W + i * cw * z + x) * 4;
    for (let m = 0; m < 3; m++) d[o + m] = flat ? 20 : d[o + m] * (1 - a) + p.d[k + m] * a;
  }
}));
console.log(`${Date.now() - t0} ms, ${cells.flat().length} pictures, strength ${(sum / n).toFixed(3)}, over 0.45 ${((100 * strong) / n).toFixed(1)}%`);
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
