// A LOOK AT THE MOUNTAIN'S SECOND HALF while they are painted: node --import tsx tools/mountain2_peek.ts <who> <out.png> <zoom> <sides, as 0,3> <list:frame> ... (black=1 for the outline, look=n)
import fs from 'node:fs';
import { ALL, FOUR, LOOKS } from '../src/art/mountain2_all';
import { show } from '../src/art/mountain2_solid';
import { encodePng } from './png.mjs';
const [who, out, z0, sd, ...what] = process.argv.slice(2);
const Z = Number(z0), black = process.env.black === '1', P = LOOKS[who][Number(process.env.look ?? 0)], sides = sd.split(',').map(Number), bg = (process.env.bg ?? '92,82,92').split(',').map(Number);
const pics = sides.map((v) => what.map((w) => { const [l, f] = w.split(':'); const c = ALL[who][l]; return c.pic ? c.pic(Number(f), Math.max(0, FOUR.indexOf(v as 0))) : show(c.draw(Number(f), v), v); }));
const flat = pics.flat(), l = Math.max(...flat.map((p) => -p.x)) + 3, r = Math.max(...flat.map((p) => p.x + p.w)) + 3, t = Math.max(...flat.map((p) => -p.y)) + 3, b = Math.max(...flat.map((p) => p.y + p.h)) + 3;
const cw = l + r, ch = t + b, W = cw * what.length * Z, H = ch * sides.length * Z, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([bg[0], bg[1], bg[2], 255], i * 4);
let sum = 0, n = 0, strong = 0;
pics.forEach((row, j) => row.forEach((p, i) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.d[y * p.w + x]; if (!c) continue; let [R, G, B, A] = P[c]; if (!A) continue; if (c > 2) { const s = (Math.max(R, G, B) - Math.min(R, G, B)) / 255; sum += s; n++; if (s > 0.45) strong++; } if (black) { R = G = B = 12; A = 255; } const a = A / 255; for (let yy = 0; yy < Z; yy++) for (let xx = 0; xx < Z; xx++) { const q = (((j * ch + t + p.y + y) * Z + yy) * W + (i * cw + l + p.x + x) * Z + xx) * 4; d[q] = R * a + d[q] * (1 - a); d[q + 1] = G * a + d[q + 1] * (1 - a); d[q + 2] = B * a + d[q + 2] * (1 - a); } } }));
fs.writeFileSync(out, encodePng(W, H, d));
console.log(`${who}: ${W} x ${H}; strength of colour ${(sum / n).toFixed(3)}, strong ${((100 * strong) / n).toFixed(1)} in 100; largest ${Math.max(...flat.map((p) => p.w))} x ${Math.max(...flat.map((p) => p.h))}`);
