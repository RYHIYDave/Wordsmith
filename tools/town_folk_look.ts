// The town's four, looked at in time: npx tsx tools/town_folk_look.ts <out.png> <who> <list> [from] [to] [n] [k] [cold]: n pictures evenly from one frame to another, k times enlarged
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { FOLK_CANVAS, drawFolk } from '../src/art/townsfolk_anew';
import type { Folk } from '../src/art/townsfolk_anew';
import { lists } from '../src/art/townsfolk_anew_moves';
import { encodePng } from './png.mjs';
const [out, who, list, a0, b0, n0, k0, cold] = process.argv.slice(2), L = lists(who as Folk)[list], a = Number(a0 ?? 0), b = Number(b0 ?? L.n - 1), n = Number(n0 ?? 16), k = Number(k0 ?? 3);
const cw = 112, ch = 108, cols = Math.min(n, 8), o = new Uint8Array(cw * cols * ch * Math.ceil(n / cols) * 4);
for (let i = 0; i < n; i++) {
  const p = drawFolk(who as Folk, L.at(Math.round(a + ((b - a) * i) / Math.max(1, n - 1))), cold === 'cold').px;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const q = ((y + FOLK_CANVAS.ay - 94) * p.w + x + FOLK_CANVAS.ax - 56) * 4, on = p.d[q + 3]; o.set(on ? [p.d[q], p.d[q + 1], p.d[q + 2], 255] : (i & 1) !== (Math.floor(i / cols) & 1) ? [40, 44, 88, 255] : [48, 52, 98, 255], ((Math.floor(i / cols) * ch + y) * cw * cols + (i % cols) * cw + x) * 4); }
}
fs.writeFileSync(out, encodePng(cw * cols, ch * Math.ceil(n / cols), o));
execFileSync('python3', ['-c', `from PIL import Image;i=Image.open('${out}');i.resize((i.width*${k},i.height*${k}),0).save('${out}')`]);
