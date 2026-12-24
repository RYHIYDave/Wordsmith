// THE DANCERS AND THE SHADES ANEW, pictures to look at: node --import tsx tools/dancers_look.ts <out.png> <who:pose,...> ... [--sides=0,1,2,3] [--z=4]
// [--crop=x,y,w,h from the foot] [--bg=5a4e62] [--flat=1 one colour] [--c=0 its list of colours]. A pose: `rest`, or <list>/<frame>.
import fs from 'node:fs';
import { coloursOfDance, drawDance, restDance } from '../src/art/dancers_small';
import { rgb, word3 } from '../src/art/cult_light';
import { encodePng } from './png.mjs';
const args = process.argv.slice(2);
const opt = (n: string, d: string): string => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const [out, ...rows] = args.filter((a) => !a.startsWith('--'));
const sides = opt('sides', '0,1,2,3').split(',').map(Number);
const z = Number(opt('z', '4'));
const [cx, cy, cw, ch] = opt('crop', '-40,-88,80,104').split(',').map(Number);
const bg = parseInt(opt('bg', '5a4e62'), 16);
const flat = opt('flat', '0') === '1';
const col = Number(opt('c', '0'));
const cells = rows.map((r) => { const [w, ps] = r.split(':'); return ps.split(',').flatMap((p) => sides.map((s) => ({ w, p, s }))); });
const W = Math.max(...cells.map((c) => c.length)) * cw * z, H = rows.length * ch * z;
const d = new Uint8Array(W * H * 4);
for (let k = 0; k < W * H; k++) d.set([bg >> 16, (bg >> 8) & 255, bg & 255, 255], k * 4);
const t0 = Date.now();
let sat = 0, n0 = 0, strong = 0;
cells.forEach((row, j) => row.forEach((c, i) => {
  const [list, f] = c.p.split('/');
  const { ramps, swaps } = coloursOfDance(c.w);
  const to = new Map<number, readonly [number, number, number]>();
  for (const [a, b] of Object.entries(swaps[col % swaps.length])) ramps[a].forEach((q, k) => to.set(word3(rgb(q)), rgb(ramps[b][k])));
  const q = c.p === 'rest' ? restDance(c.w, c.s) : drawDance(c.w, list, Number(f), c.s);
  const p = q.px;
  for (let y = 0; y < ch * z; y++) for (let x = 0; x < cw * z; x++) {
    const X = q.C.ax + cx + Math.floor(x / z), Y = q.C.ay + cy + Math.floor(y / z);
    if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue;
    const k = (Y * p.w + X) * 4, a = flat ? (p.d[k + 3] === 255 ? 1 : 0) : p.d[k + 3] / 255;
    if (!a) continue;
    const o = ((j * ch * z + y) * W + i * cw * z + x) * 4;
    const v = to.get((p.d[k] << 16) | (p.d[k + 1] << 8) | p.d[k + 2]) ?? [p.d[k], p.d[k + 1], p.d[k + 2]];
    if (a === 1 && x % z === 0 && y % z === 0) { const s = (Math.max(...v) - Math.min(...v)) / 255; sat += s; n0++; if (s > 0.45) strong++; }
    for (let n = 0; n < 3; n++) d[o + n] = flat ? 20 : d[o + n] * (1 - a) + v[n] * a;
  }
}));
console.log(`${Date.now() - t0} ms, ${cells.flat().length} pictures; strength of colour ${(sat / n0).toFixed(3)}, ${((100 * strong) / n0).toFixed(1)} in a hundred over 0.45`);
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
