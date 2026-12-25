// THE CHAINED ONE'S NEW FIGHT, LOOKED AT:  node --import tsx tools/chained_fight_look.ts <out.png> <times> <free:list:side:frame[,frame...]> ...   (each word a row; `-` for the frames: all of them)
import { writeFileSync } from 'node:fs';
import { paintCo } from '../src/art/chained_anew';
import type { Free } from '../src/art/chained_anew';
import { cfFrame, cfMoves } from '../src/art/chained_fight_moves';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0);
const cells = rows.map((r) => { const [f, l, side, fr] = r.split(':'), free = Number(f) as Free, m = cfMoves(free).find((q) => q.list === l)!; const all = Array.from({ length: m.n }, (_, i) => i).filter((i) => !m.as || m.as(i) === i); return (fr === '-' ? all : fr.split(',').map(Number)).map((i) => paintCo(cfFrame(free, m, i), side as 'front')); });
const box = cells.map((r) => { let l = 0, rr = 0, u = 0, d = 0; for (const p of r) { const { w, h, d: q } = p.px; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (q[(y * w + x) * 4 + 3]) { l = Math.max(l, p.ax - x); rr = Math.max(rr, x - p.ax); u = Math.max(u, p.ay - y); d = Math.max(d, y - p.ay); } } return [l + 3, rr + 3, u + 3, d + 3]; });
const W = Math.max(...cells.map((r, i) => r.length * Math.ceil((box[i][0] + box[i][1]) * K))), H = box.reduce((s, b) => s + Math.ceil((b[2] + b[3]) * K), 0), o = Buffer.alloc(W * H * 4, 255);
for (let i = 0; i < W * H; i++) { o[i * 4] = 74; o[i * 4 + 1] = 58; o[i * 4 + 2] = 66; }
let Y = 0;
cells.forEach((r, ri) => { const [l, rr, u, d] = box[ri], cw = Math.ceil((l + rr) * K), ch = Math.ceil((u + d) * K); r.forEach((p, ci) => { for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const px = Math.floor(x / K) - l + p.ax, py = Math.floor(y / K) - u + p.ay; if (px < 0 || py < 0 || px >= p.px.w || py >= p.px.h) continue; const s = (py * p.px.w + px) * 4, a = p.px.d[s + 3] / 255, t = ((Y + y) * W + ci * cw + x) * 4; if (a) for (let q = 0; q < 3; q++) o[t + q] = p.px.d[s + q] * a + o[t + q] * (1 - a); } }); Y += ch; });
writeFileSync(out, encodePng(W, H, o)); console.log(W, H);
