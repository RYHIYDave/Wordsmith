// A quick look at the mountain's small ones as they are painted: node --import tsx tools/mountain_sheet.ts <who> <out.png> [scale] [list:frame ...] (each from its sides, or `flat` for one colour)
import fs from 'node:fs';
import { ALL } from '../src/art/mountain_all';
import { PALETTE, paint } from '../src/art/mountain_solid';
import { encodePng } from './png.mjs';
const [who, out, zs = '3', ...what] = process.argv.slice(2), Z = Number(zs), flat = what.includes('flat'), sides = what.includes('one') ? [0] : what.includes('four') ? [0, 1, 3, 5] : [0, 2, 3, 4, 5, 6, 1, 7];
const dump = what.includes('raw');
const rows = what.filter((w) => w.includes(':'));
const pics = rows.map((r) => { const [l, fs0] = r.split(':'), F = fs0.split(',').map(Number); return F.flatMap((f) => sides.map((v0) => { const v = ALL[who][l].one ? 0 : v0; return paint(ALL[who][l].draw(f, v), v); })); });
const all = pics.flat(), x0 = Math.min(...all.map((p) => p.x)) - 2, y0 = Math.min(...all.map((p) => p.y)) - 2, cw = Math.max(...all.map((p) => p.x + p.w)) + 2 - x0, ch = Math.max(...all.map((p) => p.y + p.h)) + 2 - y0;
const cols = Math.max(...pics.map((p) => p.length)), W = cols * cw * Z, H = pics.length * ch * Z, d = Buffer.alloc(W * H * 4);
const BG = what.includes('pale') ? [168, 164, 166] : what.includes('green') ? [112, 128, 72] : what.includes('mud') ? [64, 56, 60] : what.includes('sand') ? [178, 124, 88] : [60, 56, 66];
for (let i = 0; i < W * H; i++) { const c = (Math.floor((i % W) / (cw * Z)) + Math.floor(i / W / (ch * Z))) % 2 ? 0 : 6; d[i * 4] = BG[0] + c; d[i * 4 + 1] = BG[1] + c; d[i * 4 + 2] = BG[2] + c; d[i * 4 + 3] = 255; }
pics.forEach((ps, r) => ps.forEach((p, c) => {
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const e = PALETTE[p.d[y * p.w + x]]; if (!e[3]) continue;
    const a = flat ? 1 : e[3] / 255;
    for (let j = 0; j < Z; j++) for (let i = 0; i < Z; i++) { const q = (((r * ch + p.y - y0 + y) * Z + j) * W + (c * cw + p.x - x0 + x) * Z + i) * 4; for (let n = 0; n < 3; n++) d[q + n] = flat ? 20 : d[q + n] * (1 - a) + e[n] * a; }
  }
}));
fs.writeFileSync(out, encodePng(W, H, d));
console.log(who, `${cw}x${ch} a cell`, `${W}x${H}`, 'bytes a picture', Math.round(all.reduce((a, p) => a + p.w * p.h, 0) / all.length));
// (raw: beside the sheet, each picture by itself: [w, h, x, y, its dots as RGBA in base64], for tools/mountain_stills.py)
if (dump) fs.writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify(pics.map((ps) => ps.map((p) => [p.w, p.h, p.x, p.y, Buffer.from([...p.d].flatMap((c) => [...PALETTE[c]])).toString('base64')]))));
