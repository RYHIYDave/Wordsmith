// THE CAMP'S FOLK IN MOTION, LOOKED AT (src/art/jungle_moves.ts): npx tsx tools/camp_folk_look.ts <out.png> <times> <kind>:<clip>:<side>[:<frame,frame,..>] ... (each word a row)
import { writeFileSync } from 'node:fs';
import { CAMPFOLK } from '../src/art/jungle_moves';
import { encodePng } from './png.mjs';
const [out, z0, ...rows] = process.argv.slice(2), z = Number(z0);
const R = rows.map((r) => { const [k, c, s, fs] = r.split(':'), F = CAMPFOLK[k], L = F.clips[c], f = fs ? fs.split(',').map(Number) : Array.from({ length: L.frames }, (_, i) => i); const P = f.map((i) => F.paint(c, i, Number(s), !!L.rim)); let x0 = 9e9, x1 = 0, y0 = 9e9, y1 = 0; for (const p of P) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { P, x0, y0, w: x1 - x0 + 5, h: y1 - y0 + 5 }; });
const W = Math.max(...R.map((r) => r.w * r.P.length)) * z, H = R.reduce((n, r) => n + r.h, 0) * z, d = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) d.set([112, 82, 72, 255], i * 4);
let Y = 0;
for (const r of R) { r.P.forEach((p, n) => { for (let y = 0; y < r.h * z; y++) for (let x = 0; x < r.w * z; x++) { const X = r.x0 + Math.floor(x / z), V = r.y0 + Math.floor(y / z); if (X >= p.w || V >= p.h) continue; const o = (V * p.w + X) * 4; if (p.d[o + 3]) d.set([p.d[o], p.d[o + 1], p.d[o + 2], 255], ((Y + y) * W + n * r.w * z + x) * 4); else if (V === p.oy && x % 4 === 0) d.set([90, 66, 60, 255], ((Y + y) * W + n * r.w * z + x) * 4); } }); Y += r.h * z; }
writeFileSync(out, encodePng(W, H, d)); console.log(W, H);
