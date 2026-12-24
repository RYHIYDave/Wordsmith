// HIS MOVES, PICTURE BY PICTURE: node --import tsx tools/golem_right_strip.ts <out.png> <zoom> <side> <list:f,f,f ...> (a row each); held=1 as the bake holds them
import fs from 'node:fs';
import { PALETTE, show } from '../src/art/golem_right';
import { GOLEM, M_GOLEM } from '../src/art/golem_right_poses';
import { encodePng } from './png.mjs';
const [out, z0, sd, ...rows] = process.argv.slice(2), Z = Number(z0), v = Number(sd), bg = (process.env.bg ?? '200,178,145').split(',').map(Number);
const R = rows.map((r) => { const [l, fs1] = r.split(':'), c = GOLEM[l] ?? M_GOLEM[l]; return fs1.split(',').map((f) => show(c.draw(c.hold ? c.hold(Number(f)) : Number(f), v), v)); }), all = R.flat();
const l = Math.max(...all.map((p) => -p.x)) + 2, r = Math.max(...all.map((p) => p.x + p.w)) + 2, tops = R.map((q) => Math.max(...q.map((p) => -p.y)) + 2), lows = R.map((q) => Math.max(...q.map((p) => p.y + p.h)) + 2), W = (l + r) * Math.max(...R.map((q) => q.length)) * Z, H = R.reduce((a, _, i) => a + tops[i] + lows[i], 0) * Z, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([bg[0], bg[1], bg[2], 255], i * 4);
let y0 = 0;
R.forEach((q, j) => { q.forEach((p, i) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.d[y * p.w + x]; if (!c) continue; const [a, b, e, A] = PALETTE[c], k = A / 255; for (let yy = 0; yy < Z; yy++) for (let xx = 0; xx < Z; xx++) { const n = (((y0 + tops[j] + p.y + y) * Z + yy) * W + (i * (l + r) + l + p.x + x) * Z + xx) * 4; d[n] = a * k + d[n] * (1 - k); d[n + 1] = b * k + d[n + 1] * (1 - k); d[n + 2] = e * k + d[n + 2] * (1 - k); } } }); y0 += tops[j] + lows[j]; });
fs.writeFileSync(out, encodePng(W, H, d));
console.log(W, H, 'largest', Math.max(...all.map((p) => p.w)), Math.max(...all.map((p) => p.h)));
