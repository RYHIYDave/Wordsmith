// A WALTZING PAIR as the game lays it, the two pictures at one spot: node --import tsx tools/dancers_pair.ts <out.png>
import fs from 'node:fs';
import { drawDance } from '../src/art/dancers_small';
import { encodePng } from './png.mjs';
const z = 3, cw = 130, ch = 130, F = [0, 2, 4, 6, 8, 10, 12, 14];
const W = cw * z * F.length, H = ch * z * 2, d = new Uint8Array(W * H * 4);
for (let k = 0; k < W * H; k++) d.set([0x5a, 0x4e, 0x62, 255], k * 4);
[['hare', 'heron'], ['moon', 'bull']].forEach((pair, j) => F.forEach((f, i) => pair.forEach((w) => {
  const q = drawDance(w, 'waltz', f, 0), p = q.px;
  for (let y = 0; y < ch * z; y++) for (let x = 0; x < cw * z; x++) {
    const k = ((q.C.ay - 105 + Math.floor(y / z)) * p.w + q.C.ax - 65 + Math.floor(x / z)) * 4, a = p.d[k + 3] / 255, o = ((j * ch * z + y) * W + i * cw * z + x) * 4;
    for (let n = 0; n < 3; n++) d[o + n] = d[o + n] * (1 - a) + p.d[k + n] * a;
  }
})));
fs.writeFileSync(process.argv[2], encodePng(W, H, Buffer.from(d.buffer)));
