// A STRIP OF ONE OF HIS MOVES to look at, nothing of the game: npx tsx tools/pharaoh2_strip.ts <clip> <side> <out.png> [grain] [every n-th picture] [bare]
import fs from 'node:fs';
import { CLIPS, shot, yawOf } from '../src/art/pharaoh2_moves';
import { paint } from '../src/art/pharaoh2_solid';
import { encodePng } from './png.mjs';
const [name, side, out, g = '0.5', n = '1', bare = ''] = process.argv.slice(2);
const c = CLIPS.find((q) => q.name === name)!, G = Number(g), list = c.pics.filter((_, i) => i % Number(n) === 0);
const P = list.map((t) => { const s = shot(c, t, yawOf(Number(side)), bare !== ''); return paint(s.o, { rim: true, g: G, ...s.L }); });
const x0 = Math.min(...P.map((p) => p.x)), y0 = Math.min(...P.map((p) => p.y)), w = Math.max(...P.map((p) => p.x + p.w)) - x0, h = Math.max(...P.map((p) => p.y + p.h)) - y0;
const cols = Math.max(1, Math.floor(1960 / w)), W = cols * w, H = Math.ceil(P.length / cols) * h, d = new Uint8Array(W * H * 4);
for (let i = 0; i < d.length; i += 4) d.set([40, 38, 74, 255], i);
P.forEach((p, i) => { const X = (i % cols) * w - x0 + p.x, Y = Math.floor(i / cols) * h - y0 + p.y; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const q = (y * p.w + x) * 4; if (p.d[q + 3] === 255) d.set(p.d.subarray(q, q + 4), ((Y + y) * W + X + x) * 4); } });
fs.writeFileSync(out, encodePng(W, H, d));
console.log(name, list.length, 'pictures,', w, 'x', h, 'mean', Math.round(P.reduce((a, p) => { let k = 0; for (let i = 3; i < p.d.length; i += 4) if (p.d[i]) k++; return a + k; }, 0) / P.length / G / G), 'dots');
